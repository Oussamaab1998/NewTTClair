/**
 * The `ai` Edge Function's rules, with no Deno or network code, so Jest
 * tests them (src/ai/transport/serverLogic.test.ts) and the app's tsc
 * checks them (docs/BACKEND_PLAN.md §5, §6.12).
 *
 * - What a request may contain: our models, our tool names, a max_tokens
 *   cap, a size cap, known top-level fields only, no streaming, no beta
 *   other than the refusal fallback (added by the server, never by the app).
 * - What a call costs, from the usage Anthropic returns (the app's price
 *   table, src/ai/config.ts AI_PRICES, copied: the server's copy decides).
 * - The caps (src/ai/budget/monthly.ts, same rules): $8 a month and $1 a
 *   day per account, $1 a month per guest, days paced past 75% of the month,
 *   $20 a day for all guests together. Periods are Tunisia's (UTC+1).
 *
 * Keep it free of imports: Deno needs `.ts` paths, Metro does not.
 */

export const ALLOWED_MODELS = [
  'claude-sonnet-5-5',
  'claude-haiku-5-5',
] as const;

/** Every tool name the app sends (help, teacher, board, AI-led tutor). */
export const ALLOWED_TOOLS: readonly string[] = [
  'ask_student',
  'check_line',
  'component_schema',
  'end_question',
  'engine_call',
  'evaluate',
  'help_answer',
  'list_outcomes',
  'make_case',
  'record_observation',
  'request_component',
  'set_roadmap',
  'teacher_answer',
  'test_rule',
  'tutor_move',
  'write_paper',
];

/** The AI-led tutor's re-send after max_tokens asks 16,000 (src/ai/config.ts). */
export const MAX_TOKENS_CAP = 16_000;
/** The request body as the app sends it (prompt, history, tools). */
export const MAX_BODY_BYTES = 1_000_000;
export const MAX_MESSAGES = 200;
export const MAX_TOOLS = 24;

export const FALLBACK_BETA = 'server-side-fallback-2026-07-01';
export const ANTHROPIC_VERSION = '2026-10-21';

const TOP_LEVEL = new Set([
  'model',
  'max_tokens',
  'system',
  'messages',
  'tools',
  'thinking',
  'output_config',
  'tool_choice',
  'cache_control',
  'fallbacks',
]);
const OUTPUT_CONFIG = new Set(['effort', 'format']);
const EFFORTS = new Set(['low', 'medium', 'high', 'xhigh', 'max']);

type Json = { [key: string]: unknown };
const isObj = (v: unknown): v is Json =>
  v !== null && typeof v === 'object' && !Array.isArray(v);

export type RequestCheck =
  | { ok: true; body: Json; model: string; maxTokens: number; betas: string[] }
  | { ok: false; reason: string };

/** The app's envelope `{ body }`, checked; `bytes` is the raw request size. */
export function checkRequest(envelope: unknown, bytes: number): RequestCheck {
  if (bytes > MAX_BODY_BYTES) {
    return { ok: false, reason: 'too_large' };
  }
  if (!isObj(envelope) || !isObj(envelope.body)) {
    return { ok: false, reason: 'no_body' };
  }
  const body = envelope.body;
  for (const k of Object.keys(body)) {
    if (!TOP_LEVEL.has(k)) {
      return { ok: false, reason: `field_not_allowed:${k.slice(0, 40)}` };
    }
  }
  const model = body.model;
  if (
    typeof model !== 'string' ||
    !(ALLOWED_MODELS as readonly string[]).includes(model)
  ) {
    return { ok: false, reason: 'model_not_allowed' };
  }
  const maxTokens = body.max_tokens;
  if (
    typeof maxTokens !== 'number' ||
    !Number.isInteger(maxTokens) ||
    maxTokens < 1 ||
    maxTokens > MAX_TOKENS_CAP
  ) {
    return { ok: false, reason: 'max_tokens' };
  }
  if (
    !Array.isArray(body.messages) ||
    body.messages.length === 0 ||
    body.messages.length > MAX_MESSAGES
  ) {
    return { ok: false, reason: 'messages' };
  }
  if (body.tools !== undefined) {
    if (!Array.isArray(body.tools) || body.tools.length > MAX_TOOLS) {
      return { ok: false, reason: 'tools' };
    }
    for (const t of body.tools) {
      // Only custom tools with our names (no server tools such as web search).
      if (
        !isObj(t) ||
        typeof t.name !== 'string' ||
        !ALLOWED_TOOLS.includes(t.name) ||
        (t.type !== undefined && t.type !== 'custom')
      ) {
        return { ok: false, reason: 'tool_not_allowed' };
      }
    }
  }
  const choice = body.tool_choice;
  if (choice !== undefined) {
    if (
      !isObj(choice) ||
      (choice.type !== 'auto' &&
        !(
          choice.type === 'tool' &&
          typeof choice.name === 'string' &&
          ALLOWED_TOOLS.includes(choice.name)
        ))
    ) {
      return { ok: false, reason: 'tool_choice' };
    }
  }
  const oc = body.output_config;
  if (oc !== undefined) {
    if (!isObj(oc) || Object.keys(oc).some(k => !OUTPUT_CONFIG.has(k))) {
      return { ok: false, reason: 'output_config' };
    }
    if (oc.effort !== undefined && !EFFORTS.has(oc.effort as string)) {
      return { ok: false, reason: 'effort' };
    }
  }
  if (body.fallbacks !== undefined && body.fallbacks !== 'default') {
    return { ok: false, reason: 'fallbacks' };
  }
  const betas = body.fallbacks === 'default' ? [FALLBACK_BETA] : [];
  return { ok: true, body, model, maxTokens, betas };
}

/** USD per million tokens (src/ai/config.ts AI_PRICES). */
export const PRICES: Record<
  string,
  {
    input: number;
    cacheWrite5m: number;
    cacheWrite1h: number;
    cacheRead: number;
    output: number;
    long?: { tokens: number; factor: number };
  }
> = {
  'claude-sonnet-5-5': {
    input: 2,
    cacheWrite5m: 2.5,
    cacheWrite1h: 4,
    cacheRead: 0.2,
    output: 10,
  },
  'claude-haiku-5-5': {
    input: 0.1,
    cacheWrite5m: 0.125,
    cacheWrite1h: 0.2,
    cacheRead: 0.01,
    output: 0.5,
    long: { tokens: 100_000, factor: 5 },
  },
};

const num = (v: unknown): number =>
  typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : 0;

/**
 * The real cost of one response from its `usage`. A model that is not in the
 * table (a fallback model the server routed to) is priced as Sonnet, our
 * dearest, so that it is never free.
 */
export function costUsd(model: string, usage: unknown): number {
  const p = PRICES[model] ?? PRICES['claude-sonnet-5-5']!;
  const u = isObj(usage) ? usage : {};
  const creation = isObj(u.cache_creation) ? u.cache_creation : null;
  const write = num(u.cache_creation_input_tokens);
  const write1h = creation ? num(creation.ephemeral_1h_input_tokens) : 0;
  const write5m = creation
    ? num(creation.ephemeral_5m_input_tokens)
    : Math.max(0, write - write1h);
  const input = num(u.input_tokens);
  const read = num(u.cache_read_input_tokens);
  const output = num(u.output_tokens);
  const prompt = input + read + write5m + write1h;
  const factor = p.long && prompt > p.long.tokens ? p.long.factor : 1;
  return (
    (factor *
      (input * p.input +
        read * p.cacheRead +
        write5m * p.cacheWrite5m +
        write1h * p.cacheWrite1h +
        output * p.output)) /
    1_000_000
  );
}

/** Amounts (src/ai/budget/monthly.ts; docs/BACKEND_PLAN.md §4). */
export const LIMITS = {
  accountMonthlyUsd: 8,
  guestMonthlyUsd: 1,
  dailyUsd: 1,
  paceFrom: 0.75,
  paceMinDayUsd: 0.05,
  guestsDailyUsd: 20,
} as const;

/** Tunisia is UTC+1 all year. */
const TUNIS_OFFSET_MS = 60 * 60 * 1000;
const tunis = (ms: number) => new Date(ms + TUNIS_OFFSET_MS);

export function periodsOf(ms: number): { day: string; month: string } {
  const iso = tunis(ms).toISOString();
  return { day: `d:${iso.slice(0, 10)}`, month: `m:${iso.slice(0, 7)}` };
}

export function daysLeftInMonth(ms: number): number {
  const d = tunis(ms);
  const last = new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0),
  ).getUTCDate();
  return last - d.getUTCDate() + 1;
}

export interface Spend {
  monthUsd: number;
  dayUsd: number;
  /** All guests together today (guests only; 0 for an account). */
  guestsDayUsd: number;
}

export type CapCheck =
  | { ok: true; monthlyUsd: number; dayCapUsd: number; paced: boolean }
  | {
      ok: false;
      reason: 'month' | 'day' | 'guests';
      monthlyUsd: number;
      dayCapUsd: number;
    };

/**
 * May one more call start? Same rules as the phone's budget: the day's cap is
 * $1, or past 75% of the month what is left shared over the days left (at
 * least $0.05, at most $1). A call is let through while under the caps; its
 * own cost may pass them a little (it is not known before the answer).
 */
export function checkCaps(
  guest: boolean,
  s: Spend,
  daysLeft: number,
): CapCheck {
  const monthly = guest ? LIMITS.guestMonthlyUsd : LIMITS.accountMonthlyUsd;
  const paced = s.monthUsd >= monthly * LIMITS.paceFrom;
  let dayCap: number = LIMITS.dailyUsd;
  if (paced) {
    const before = Math.max(0, s.monthUsd - s.dayUsd);
    const share = (monthly - before) / Math.max(1, daysLeft);
    dayCap = Math.min(LIMITS.dailyUsd, Math.max(LIMITS.paceMinDayUsd, share));
  }
  const base = { monthlyUsd: monthly, dayCapUsd: dayCap };
  if (s.monthUsd >= monthly) {
    return { ok: false, reason: 'month', ...base };
  }
  if (s.dayUsd >= dayCap) {
    return { ok: false, reason: 'day', ...base };
  }
  if (guest && s.guestsDayUsd >= LIMITS.guestsDailyUsd) {
    return { ok: false, reason: 'guests', ...base };
  }
  return { ok: true, paced, ...base };
}

/**
 * The phone key the app sends in `x-phone-key` (src/account/phoneKey.ts:
 * `p1-` + a salted SHA-256; an old install's own random id `d-…`), or null
 * when missing or not that shape. Never a raw device id.
 */
export function phoneKeyOf(header: string | null | undefined): string | null {
  const v = (header ?? '').trim();
  return /^[A-Za-z0-9_-]{8,128}$/.test(v) ? v : null;
}

/**
 * A guest's month and day: the larger of his own spending and his phone's.
 * A reinstall makes a new anonymous user but sends the same phone key, so
 * it gives no new guest allowance (docs/BACKEND_PLAN.md §4).
 */
export function guestSpendWithPhone(
  own: { monthUsd: number; dayUsd: number },
  phone: { monthUsd: number; dayUsd: number } | null,
): { monthUsd: number; dayUsd: number } {
  if (!phone) {
    return own;
  }
  return {
    monthUsd: Math.max(own.monthUsd, phone.monthUsd),
    dayUsd: Math.max(own.dayUsd, phone.dayUsd),
  };
}

/** Anthropic error types and codes kept for the app (never the message). */
export function providerCodes(body: unknown): {
  type?: string;
  code?: string;
} {
  if (!isObj(body) || !isObj(body.error)) {
    return {};
  }
  const e = body.error;
  const out: { type?: string; code?: string } = {};
  if (typeof e.type === 'string' && /^[a-z_]{1,40}$/.test(e.type)) {
    out.type = e.type;
  }
  const d = isObj(e.details) ? e.details : null;
  if (
    d &&
    typeof d.error_code === 'string' &&
    /^[a-z_]{1,60}$/.test(d.error_code)
  ) {
    out.code = d.error_code;
  }
  return out;
}
