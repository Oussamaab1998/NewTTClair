/**
 * The help call (D110, docs/AI_HELP_PLAN.md §2): one stateless request per
 * press of «Un autre exemple» / «Explique autrement», on the teacher's
 * pattern (src/ai/teacher/teacher.ts):
 *   tools [help_answer, component_schema] -> system: the rules and the
 *   component menu (1-hour cache) -> user: his exercise, the level he read,
 *   his tries, his errors and warm-up, earlier presses, the press.
 * Sonnet answers every press (route.ts). The answer is checked (verify.ts);
 * a refused one is asked again, from a fresh conversation with the reasons,
 * up to three answers. Every call is charged to
 * the month's budget (src/ai/budget/monthly.ts); spent: no call. Never
 * throws.
 */
import {
  AI_MODELS,
  aiCostUsd,
  aiWorstCaseUsd,
  hasServerFallback,
} from '../config';
import type { AiBudget } from '../budget/monthly';
import type { MessagesTransport } from '../transport/messagesApi';
import { createMessagesTransport } from '../transport/messagesApi';
import {
  isToolUse,
  type AiUsage,
  type ApiMessage,
  type Effort,
  type MessagesRequest,
  type ToolResultBlock,
} from '../transport/wire';
import { cannedHelp } from './canned';
import { helpSystem, helpUserText } from './prompt';
import type { HelpModel } from './route';
import {
  HELP_TOOL,
  HelpAnswerSchema,
  helpToolDefinitions,
  SCHEMA_TOOL,
  SchemaRequestSchema,
} from './tool';
import type { HelpAi, HelpFailure, HelpRequest, HelpResult } from './types';
import { verifyHelp } from './verify';

export interface HelpConfig {
  effort: Effort;
  maxTokens: number;
  timeoutMs: number;
  /**
   * Answers at most: the first and retries with the reasons (Haiku's
   * refused answer goes to Sonnet). Three since the live measurement of
   * 2026-11-23: one retry left about 40% of the presses with no answer.
   */
  maxAnswers: number;
  /** component_schema steps at most within one answer. */
  maxSchemaHops: number;
}

/** First guesses, to be measured (plan stage 6). */
export const DEFAULT_HELP_CONFIG: HelpConfig = {
  effort: 'low',
  maxTokens: 4_000,
  timeoutMs: 45_000,
  maxAnswers: 3,
  maxSchemaHops: 1,
};

/**
 * A typical press, in tokens (first guesses): the cached prefix is the tools,
 * the rules and the domain's menu (about 6,000 tokens); his exercise, the
 * level, his errors and warm-up are not cached (about 2,500); the thinking
 * and an answer of eight blocks stay near 1,300 output tokens.
 */
export const TYPICAL_HELP_CALL: AiUsage = {
  input: 2_500,
  cacheRead: 6_000,
  cacheWrite5m: 0,
  cacheWrite1h: 0,
  output: 1_300,
};

/** What one press is expected to cost, by model (Sonnet about $0.019, Haiku about $0.001). */
export const HELP_EXPECTED_USD: Readonly<Record<HelpModel, number>> = {
  haiku: aiCostUsd(AI_MODELS.haiku, TYPICAL_HELP_CALL),
  sonnet: aiCostUsd(AI_MODELS.sonnet, TYPICAL_HELP_CALL),
};

/** One model call, for the dev overlay and the harness. */
export interface HelpCallLog {
  model: HelpModel;
  call: number;
  stopReason: string;
  latencyMs: number;
  usage: AiUsage;
  costUsd: number;
  rejected: string[];
}

export interface HelpOptions {
  transport: MessagesTransport;
  budget: AiBudget;
  config?: Partial<HelpConfig>;
  /** The props schema of a component listed by name (component_schema). */
  schemaOf?: (name: string) => string | null;
  onCall?: (log: HelpCallLog) => void;
  now?: () => number;
}

const toolResult = (
  id: string,
  content: string,
  isError = false,
): ToolResultBlock => ({
  type: 'tool_result',
  tool_use_id: id,
  content,
  ...(isError && { is_error: true }),
});

/** The request body of one help call (byte-stable prefix: tools, then the system). */
export function helpBody(
  cfg: HelpConfig,
  model: HelpModel,
  req: HelpRequest,
  messages: ApiMessage[],
): MessagesRequest {
  const id = AI_MODELS[model];
  return {
    model: id,
    max_tokens: cfg.maxTokens,
    system: [
      {
        type: 'text',
        text: helpSystem(req.menu),
        cache_control: { type: 'ephemeral', ttl: '1h' },
      },
    ],
    messages: [...messages],
    tools: helpToolDefinitions(),
    thinking: { type: 'adaptive' },
    output_config: { effort: cfg.effort },
    tool_choice: { type: 'auto' },
    ...(hasServerFallback(id) && { fallbacks: 'default' as const }),
  };
}

const firstMessage = (req: HelpRequest, refused: string[]): ApiMessage => ({
  role: 'user',
  content: [
    {
      type: 'text',
      text:
        refused.length === 0
          ? helpUserText(req)
          : `${helpUserText(
              req,
            )}\n\nAn earlier answer to this press was not shown to him, because: ${refused
              .slice(0, 8)
              .join(' | ')}. Write a new one that avoids all of that.`,
    },
  ],
});

/** A model that sent its blocks (or component) as a JSON string: read it. */
function lenient(input: unknown): unknown {
  if (!input || typeof input !== 'object') {
    return input;
  }
  const o = { ...(input as Record<string, unknown>) };
  for (const k of ['blocks', 'component'] as const) {
    if (typeof o[k] === 'string') {
      try {
        o[k] = JSON.parse(o[k] as string);
      } catch {
        // Left as it is: the schema says what is wrong.
      }
    }
  }
  return o;
}

export function createHelp(o: HelpOptions): HelpAi {
  const cfg: HelpConfig = { ...DEFAULT_HELP_CONFIG, ...o.config };
  const now = o.now ?? Date.now;
  return async (req, signal) => {
    const fail = (
      reason: HelpFailure,
      costUsd = 0,
      refusals = 0,
    ): HelpResult => ({ ok: false, reason, costUsd, refusals });
    const state = o.budget.state();
    const model: HelpModel = req.model;
    if (state.kind === 'spent' || !o.budget.permits(HELP_EXPECTED_USD[model])) {
      return fail('spent');
    }
    const started = now();
    let cost = 0;
    let call = 0;
    let answered = false;
    const refused: string[] = [];
    let refusals = 0;
    try {
      for (let answer = 1; answer <= cfg.maxAnswers; answer++) {
        const messages: ApiMessage[] = [firstMessage(req, refused)];
        for (let hop = 0; hop <= cfg.maxSchemaHops; hop++) {
          if (signal?.aborted) {
            return fail('cancelled', cost, refusals);
          }
          call += 1;
          const body = helpBody(cfg, model, req, messages);
          const r = await o.transport.send(body, {
            timeoutMs: cfg.timeoutMs,
            ...(signal && { signal }),
          });
          if (!r.ok) {
            return fail(
              signal?.aborted ? 'cancelled' : answered ? 'refused' : 'offline',
              cost,
              refusals,
            );
          }
          answered = true;
          const res = r.response;
          const id = AI_MODELS[model];
          let c = aiCostUsd(res.model || id, res.usage);
          if (!Number.isFinite(c)) {
            c = aiCostUsd(id, res.usage);
          }
          if (!Number.isFinite(c)) {
            c = aiWorstCaseUsd(id, JSON.stringify(body).length, cfg.maxTokens);
          }
          cost += c;
          o.budget.add(c);
          const log: HelpCallLog = {
            model,
            call,
            stopReason: res.stopReason,
            latencyMs: r.latencyMs,
            usage: res.usage,
            costUsd: c,
            rejected: [],
          };
          if (res.stopReason !== 'tool_use' && res.stopReason !== 'end_turn') {
            log.rejected.push(`stop_${res.stopReason}`);
            o.onCall?.(log);
            refused.push('the answer was cut off: keep it shorter');
            break;
          }
          const calls = res.content.filter(isToolUse);
          const ask = calls.find(t => t.name.toLowerCase() === SCHEMA_TOOL);
          const given = calls.find(t => t.name.toLowerCase() === HELP_TOOL);
          if (!given && ask && hop < cfg.maxSchemaHops) {
            // The props of a component of another chapter, then the answer.
            const q = SchemaRequestSchema.safeParse(ask.input);
            const schema = q.success ? o.schemaOf?.(q.data.name) ?? null : null;
            o.onCall?.(log);
            messages.push({ role: 'assistant', content: res.content });
            messages.push({
              role: 'user',
              content: calls.map(t =>
                t.id === ask.id
                  ? schema
                    ? toolResult(t.id, `props: ${schema}`)
                    : toolResult(t.id, 'No such component in the menu.', true)
                  : toolResult(t.id, `Call ${HELP_TOOL} after this.`, true),
              ),
            });
            continue;
          }
          if (!given) {
            log.rejected.push('plain_text');
            o.onCall?.(log);
            refused.push(`no ${HELP_TOOL} call: answer only through it`);
            break;
          }
          const parsed = HelpAnswerSchema.safeParse(lenient(given.input));
          const verdict = parsed.success
            ? verifyHelp(parsed.data, req)
            : {
                ok: false as const,
                reasons: parsed.error.issues
                  .slice(0, 6)
                  .map(
                    i =>
                      `${i.path.map(String).join('.') || '(root)'}: ${
                        i.message
                      }`,
                  ),
              };
          if (verdict.ok) {
            o.onCall?.(log);
            return {
              ok: true,
              answer: {
                blocks: verdict.blocks,
                component: verdict.component,
                model,
                source: 'ai',
                costUsd: cost,
                refusals,
                ms: now() - started,
              },
            };
          }
          log.rejected.push(...verdict.reasons.map(x => x.slice(0, 120)));
          o.onCall?.(log);
          refused.push(...verdict.reasons);
          break;
        }
        refusals += 1;
        // A retry is asked only while one more answer fits the day and the month.
        if (!o.budget.permits(HELP_EXPECTED_USD[model])) {
          break;
        }
      }
    } catch {
      // A transport that throws (it should not): no answer.
      return fail(answered ? 'refused' : 'offline', cost, refusals);
    }
    return fail('refused', cost, refusals);
  };
}

/** No help (no key, tests): every press fails as offline, never calls. */
export const noHelp: HelpAi = async () => ({
  ok: false,
  reason: 'offline',
  costUsd: 0,
  refusals: 0,
});

/**
 * The live help of the app: the month's budget and the Messages API
 * transport. `devHelp` (debug builds, `-devHelp canned|slow|off`):
 * `canned` answers at once with a fixed, checked answer, `slow` after a
 * few seconds (the wait), never calling; `off` hides the buttons (the
 * caller checks it). No key: noHelp.
 */
export function liveHelp(o: {
  budget: AiBudget;
  apiKey: string;
  devHelp?: 'canned' | 'slow' | 'off' | null;
  schemaOf?: (name: string) => string | null;
  /** Tests inject a transport (never a real call). */
  transport?: MessagesTransport;
  onCall?: (log: HelpCallLog) => void;
}): HelpAi {
  if (o.devHelp === 'canned' || o.devHelp === 'slow') {
    return cannedHelp({ delayMs: o.devHelp === 'slow' ? 4_000 : 400 });
  }
  if (!o.transport && o.apiKey.length === 0) {
    return noHelp;
  }
  return createHelp({
    transport: o.transport ?? createMessagesTransport({ apiKey: o.apiKey }),
    budget: o.budget,
    ...(o.schemaOf && { schemaOf: o.schemaOf }),
    ...(o.onCall && { onCall: o.onCall }),
  });
}
