/**
 * The planner through our Supabase function `ai` (docs/BACKEND_PLAN.md §5,
 * §6.12): the same request as the direct Anthropic transport (anthropic.ts,
 * `anthropicBody`), sent with the student's session token through the
 * server `MessagesTransport` (src/ai/transport/serverTransport.ts). No AI key
 * in the app (CLAUDE.md rule 3); the server checks the request against its
 * allow-list, checks his money caps, and counts what the call cost.
 *
 * The answer is read as anthropic.ts reads it (stop reason, text, JSON, the
 * format's zod check). There is no model check endpoint on our server: the
 * server's allow-list pins the models, and a Jest test checks that the
 * planner's model is on it (serverLogic.test.ts), so `checkModel` answers ok
 * without a call.
 */
import type { MessagesTransport } from '../../ai/transport/messagesApi';
import type { AiUsage, MessagesRequest } from '../../ai/transport/wire';
import { anthropicBody, shapeOf } from './anthropic';
import type {
  LlmErrorKind,
  LlmRequest,
  LlmResult,
  LlmTransport,
  LlmUsage,
} from './client';
import { issueCodes } from './openai';
import type { ProviderErrorInfo } from './providerErrors';
import { parseAnswer } from './strictSchema';

export interface ServerPlannerOptions {
  /** The server transport (give it `maxRetries: 0`: the planner has 5 s). */
  messages: MessagesTransport;
  /** Monotonic ms. */
  now?: () => number;
  /** Keep the model's output text on results (dev screen; debug builds only). */
  captureRaw?: boolean;
}

const RAW_MAX = 6000;

/** The server transport's usage, as the planner counts it. */
export function plannerUsage(u: AiUsage): LlmUsage {
  const write = u.cacheWrite5m + u.cacheWrite1h;
  return {
    inputTokens: u.input + u.cacheRead + write,
    cachedInputTokens: u.cacheRead,
    cacheWriteInputTokens: write,
    outputTokens: u.output,
    reasoningTokens: 0,
  };
}

export function createServerPlannerTransport(
  o: ServerPlannerOptions,
): LlmTransport {
  const now = o.now ?? (() => Date.now());

  async function respond<T>(req: LlmRequest<T>): Promise<LlmResult<T>> {
    const t0 = now();
    const base = { requestId: req.requestId, model: req.model };
    let rid: { providerRequestId?: string } = {};
    const fail = (
      error: LlmErrorKind,
      extra: {
        status?: number;
        detail?: string;
        usage?: LlmUsage | null;
        provider?: ProviderErrorInfo;
      } = {},
    ): LlmResult<T> => ({
      ...base,
      ...rid,
      ok: false,
      error,
      latencyMs: now() - t0,
      usage: extra.usage ?? null,
      ...(extra.status !== undefined && { status: extra.status }),
      ...(extra.detail !== undefined && { detail: extra.detail }),
      ...(extra.provider !== undefined && { provider: extra.provider }),
    });
    let shape: ReturnType<typeof shapeOf<T>>;
    let body: ReturnType<typeof anthropicBody<T>>;
    try {
      shape = shapeOf(req.format);
      body = anthropicBody(req);
    } catch {
      return fail('config', { detail: 'schema_unsupported' });
    }
    // The planner's body is a structured-output request (no tools), which
    // the server's allow-list accepts; the tutor's type is only the envelope.
    const sent = await o.messages.send(body as unknown as MessagesRequest, {
      timeoutMs: req.timeoutMs,
      ...(req.signal && { signal: req.signal }),
    });
    if (sent.providerRequestId !== undefined) {
      rid = { providerRequestId: sent.providerRequestId };
    }
    if (!sent.ok) {
      return fail(sent.error, {
        ...(sent.status !== undefined && { status: sent.status }),
        ...(sent.detail !== undefined && { detail: sent.detail }),
        ...(sent.provider !== undefined && { provider: sent.provider }),
      });
    }
    const r = sent.response;
    const usage = plannerUsage(r.usage);
    if (r.stopReason === 'refusal') {
      return fail('refused', { usage });
    }
    if (r.stopReason === 'max_tokens') {
      return fail('incomplete', { usage, detail: 'max_tokens' });
    }
    let text: string | undefined;
    for (const b of r.content) {
      if (b.type === 'text' && typeof b.text === 'string') {
        text = (text ?? '') + b.text;
      }
    }
    const raw =
      o.captureRaw && text !== undefined
        ? { raw: text.slice(0, RAW_MAX) }
        : {};
    if (r.stopReason !== 'end_turn' || text === undefined) {
      return fail('invalid', {
        usage,
        detail: `stop_${r.stopReason.slice(0, 20)}`,
      });
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      return { ...fail('invalid', { usage, detail: 'json_parse' }), ...raw };
    }
    const checked = parseAnswer(shape, parsed);
    if (!checked.success) {
      return {
        ...fail('invalid', {
          usage,
          detail: issueCodes(checked.error.issues),
        }),
        ...raw,
      };
    }
    return {
      ...base,
      ...rid,
      model: r.model.length > 0 ? r.model : req.model,
      ok: true,
      value: checked.data,
      usage,
      latencyMs: now() - t0,
      ...raw,
    };
  }

  return {
    provider: 'anthropic-server',
    respond,
    checkModel: async id => ({ ok: true, id }),
  };
}
