/**
 * The AI through our Supabase Edge Function `ai` (docs/BACKEND_PLAN.md §5,
 * §6.12): the same `MessagesTransport` as the direct one (messagesApi.ts), so
 * the help, the teacher, the board's moves and the AI-led tutor do not change.
 * No AI key in the app (CLAUDE.md rule 3): it sends the student's Supabase
 * access token; the server holds the key, checks the request and his caps,
 * makes one model call and counts what it cost.
 *
 * Retries (at most `maxRetries`): network errors, and 408, 429, 5xx, 529 from
 * Anthropic or the gateway, with ~1 s then ~3 s backoff (retry-after
 * honoured, at most 10 s). Never retried: timeouts, a cap reached (402),
 * a refused request (400), not signed in. An expired token gets one more try
 * with a fresh token. Like messagesApi.ts it never throws and keeps only
 * short codes, never a message from the server or the provider.
 */
import {
  AI_SERVER_ALLOWED_HOSTS,
  AI_SERVER_URL,
  checkEndpoint,
} from '../../config/llm';
import type { LlmErrorKind } from '../../planner/llm/client';
import {
  errorKind,
  readAnthropicErrorCodes,
  type ProviderErrorInfo,
} from '../../planner/llm/providerErrors';
import type { MessagesTransport, SendOptions, SendResult } from './messagesApi';
import { aiPhoneKey } from './serverAuth';
import { readResponse } from './messagesApi';
import { isObject, type MessagesRequest } from './wire';

/** What the server says he has spent (amounts in USD, periods in Tunisia time). */
export interface ServerSpend {
  guest: boolean;
  /** 'YYYY-MM' */
  month: string;
  /** 'YYYY-MM-DD' */
  day: string;
  monthUsd: number;
  dayUsd: number;
  monthlyUsd: number;
  dayCapUsd: number;
}

export interface ServerTransportOptions {
  /** The student's Supabase access token (null: not signed in). */
  token: () => Promise<string | null>;
  /** This phone's key, sent as `x-phone-key` (default: serverAuth's source). */
  phoneKey?: () => string | null;
  /** Every spend the server reports (after a call, or with a cap refusal). */
  onSpend?: (spend: ServerSpend) => void;
  maxRetries?: number;
  fetchImpl?: typeof fetch;
  now?: () => number;
  sleep?: (ms: number) => Promise<void>;
  random?: () => number;
  /** Tests only: the URL is still checked against `allowedHosts`. */
  url?: string;
  allowedHosts?: readonly string[];
}

const RETRY_STATUS = new Set([408, 429, 500, 502, 503, 504, 529]);
const BACKOFF_MS = [1000, 3000];
const MAX_RETRY_AFTER_MS = 10_000;
const CODE = /^[a-z_:]{1,60}$/;
const REQUEST_ID = /^[A-Za-z0-9_-]{1,80}$/;

const fin = (v: unknown): number =>
  typeof v === 'number' && Number.isFinite(v) ? v : Number.NaN;

/** The server's `spend`, or null when it is not one. */
export function readServerSpend(v: unknown): ServerSpend | null {
  if (!isObject(v)) {
    return null;
  }
  const s: ServerSpend = {
    guest: v.guest === true,
    month: typeof v.month === 'string' ? v.month : '',
    day: typeof v.day === 'string' ? v.day : '',
    monthUsd: fin(v.month_usd),
    dayUsd: fin(v.day_usd),
    monthlyUsd: fin(v.monthly_usd),
    dayCapUsd: fin(v.day_cap_usd),
  };
  return /^\d{4}-\d{2}$/.test(s.month) &&
    /^\d{4}-\d{2}-\d{2}$/.test(s.day) &&
    [s.monthUsd, s.dayUsd, s.monthlyUsd, s.dayCapUsd].every(Number.isFinite)
    ? s
    : null;
}

type Attempt =
  | { kind: 'ok'; json: unknown; requestId?: string }
  | {
      kind: 'fail';
      error: LlmErrorKind;
      status?: number;
      detail?: string;
      provider?: ProviderErrorInfo;
      retryAfterMs?: number;
      requestId?: string;
      retry: boolean;
      /** The server refused the token: one more try with a fresh one. */
      reauth?: boolean;
    };

/** A failed answer of the function (or of the gateway in front of it). */
function readFailure(status: number, json: unknown): Attempt {
  const err = isObject(json) && isObject(json.error) ? json.error : null;
  const rid =
    isObject(json) &&
    typeof json.request_id === 'string' &&
    REQUEST_ID.test(json.request_id)
      ? { requestId: json.request_id }
      : {};
  const ra =
    isObject(json) && typeof json.retry_after === 'number'
      ? { retryAfterMs: Math.min(json.retry_after * 1000, MAX_RETRY_AFTER_MS) }
      : {};
  const reason =
    err && typeof err.reason === 'string' && CODE.test(err.reason)
      ? { detail: err.reason }
      : {};
  if (err && err.source === 'server') {
    switch (err.kind) {
      case 'cap':
        return {
          kind: 'fail',
          error: 'spend_limit',
          status,
          ...reason,
          retry: false,
        };
      case 'auth':
        return {
          kind: 'fail',
          error: 'auth',
          status,
          ...reason,
          retry: false,
          reauth: true,
        };
      case 'bad_request':
        return {
          kind: 'fail',
          error: 'config',
          status,
          ...reason,
          retry: false,
        };
      case 'not_configured':
        return {
          kind: 'fail',
          error: 'disabled',
          status,
          detail: 'server_no_key',
          retry: false,
        };
      case 'timeout':
        return {
          kind: 'fail',
          error: 'timeout',
          status,
          detail: 'server_timeout',
          retry: false,
        };
      default:
        return {
          kind: 'fail',
          error: 'provider',
          status,
          ...reason,
          retry: RETRY_STATUS.has(status),
        };
    }
  }
  if (err && err.source === 'anthropic') {
    const codes = readAnthropicErrorCodes({
      error: {
        type: err.type,
        ...(typeof err.code === 'string' && {
          details: { error_code: err.code },
        }),
      },
    });
    const error = errorKind(status, codes);
    return {
      kind: 'fail',
      error,
      status,
      provider: codes,
      ...ra,
      ...rid,
      retry:
        RETRY_STATUS.has(status) &&
        error !== 'no_credit' &&
        error !== 'spend_limit' &&
        error !== 'auth',
    };
  }
  // The gateway or a crashed function: no body of ours.
  return {
    kind: 'fail',
    error: status === 401 || status === 403 ? 'auth' : 'provider',
    status,
    detail: 'gateway',
    retry: RETRY_STATUS.has(status) || status === 546,
  };
}

/** `x-phone-key` when there is a usable key; never throws. */
function phoneHeader(read: () => string | null): Record<string, string> {
  try {
    const k = read();
    return typeof k === 'string' && /^[A-Za-z0-9_-]{8,128}$/.test(k)
      ? { 'x-phone-key': k }
      : {};
  } catch {
    return {};
  }
}

export function createServerTransport(
  o: ServerTransportOptions,
): MessagesTransport {
  const endpoint = checkEndpoint(
    o.url ?? AI_SERVER_URL,
    o.allowedHosts ?? AI_SERVER_ALLOWED_HOSTS,
  );
  const doFetch = o.fetchImpl ?? fetch;
  const now = o.now ?? (() => Date.now());
  const sleep =
    o.sleep ?? ((ms: number) => new Promise(r => setTimeout(r, ms)));
  const random = o.random ?? Math.random;
  const maxRetries = o.maxRetries ?? 2;
  const phoneKey = o.phoneKey ?? aiPhoneKey;

  async function attempt(
    payload: string,
    token: string,
    s: SendOptions,
  ): Promise<Attempt> {
    const ac = new AbortController();
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      ac.abort();
    }, s.timeoutMs);
    const onOuter = () => ac.abort();
    s.signal?.addEventListener('abort', onOuter);
    try {
      let res: Response;
      try {
        res = await doFetch((endpoint as { baseUrl: string }).baseUrl, {
          method: 'POST',
          headers: {
            authorization: `Bearer ${token}`,
            'content-type': 'application/json',
            ...phoneHeader(phoneKey),
          },
          body: payload,
          signal: ac.signal,
        });
      } catch {
        const aborted = timedOut || s.signal?.aborted === true;
        return {
          kind: 'fail',
          error: aborted ? 'timeout' : 'network',
          retry: !aborted,
        };
      }
      let json: unknown = null;
      try {
        json = await res.json();
      } catch {
        json = null;
      }
      if (isObject(json)) {
        const spend = readServerSpend(json.spend);
        if (spend) {
          o.onSpend?.(spend);
        }
      }
      if (!res.ok) {
        return readFailure(res.status, json);
      }
      if (!isObject(json) || !('message' in json)) {
        return {
          kind: 'fail',
          error: timedOut ? 'timeout' : 'invalid',
          status: res.status,
          detail: 'no_message',
          retry: false,
        };
      }
      const rid =
        typeof json.request_id === 'string' && REQUEST_ID.test(json.request_id)
          ? { requestId: json.request_id }
          : {};
      return { kind: 'ok', json: json.message, ...rid };
    } finally {
      clearTimeout(timer);
      s.signal?.removeEventListener('abort', onOuter);
    }
  }

  async function send(
    body: MessagesRequest,
    s: SendOptions,
  ): Promise<SendResult> {
    const t0 = now();
    if (!endpoint.ok) {
      return {
        ok: false,
        error: 'config',
        retryable: false,
        detail: endpoint.reason,
        latencyMs: 0,
        attempts: 0,
      };
    }
    let token = await o.token();
    if (token === null) {
      return {
        ok: false,
        error: 'disabled',
        retryable: false,
        detail: 'no_session',
        latencyMs: 0,
        attempts: 0,
      };
    }
    // The server adds the refusal-fallback beta itself when `fallbacks` is set.
    const payload = JSON.stringify({ body });
    let attempts = 0;
    let reauthed = false;
    for (;;) {
      attempts += 1;
      const a = await attempt(payload, token, s);
      const base = {
        latencyMs: now() - t0,
        attempts,
        ...(a.requestId !== undefined && { providerRequestId: a.requestId }),
      };
      if (a.kind === 'ok') {
        const read = readResponse(a.json);
        return read.ok
          ? { ...base, ok: true, response: read.response }
          : {
              ...base,
              ok: false,
              error: 'invalid',
              retryable: false,
              detail: read.detail,
            };
      }
      if (a.reauth && !reauthed && s.signal?.aborted !== true) {
        reauthed = true;
        const fresh = await o.token();
        if (fresh !== null && fresh !== token) {
          token = fresh;
          continue;
        }
      }
      if (a.retry && attempts <= maxRetries && s.signal?.aborted !== true) {
        const wait =
          a.retryAfterMs ??
          (BACKOFF_MS[attempts - 1] ?? 3000) + Math.floor(random() * 250);
        await sleep(wait);
        continue;
      }
      return {
        ...base,
        ok: false,
        error: a.error,
        retryable:
          a.retry ||
          a.error === 'timeout' ||
          a.error === 'network' ||
          a.error === 'rate_limited',
        ...(a.status !== undefined && { status: a.status }),
        ...(a.provider !== undefined && { provider: a.provider }),
        ...(a.detail !== undefined && { detail: a.detail }),
      };
    }
  }

  return { send };
}
