/**
 * `push-send`'s pure rules (no Deno, no network), checked in Jest by
 * src/push/pushSendLogic.test.ts: the FCM message, how Firebase's answers are
 * read, how phones add up to students. Contract: docs/PUSH_PLAN.md.
 */

/** One phone handed out by `push_next`. */
export interface PushItem {
  n: string;
  u: string;
  token: string;
  platform: 'ios' | 'android';
  title: string;
  body: string;
  target: 'resume' | 'home' | 'chapter' | 'exercise' | 'code';
  tid: string | null;
}

/** The fields of a Firebase service-account key that the function uses. */
export interface ServiceAccount {
  project_id: string;
  client_email: string;
  private_key: string;
}

/** What one FCM call came to. */
export type SendOutcome = 'ok' | 'dead' | 'retry' | 'fail';

export const FCM_SCOPE = 'https://www.googleapis.com/auth/firebase.messaging';
export const TOKEN_URL = 'https://oauth2.googleapis.com/token';
/** A push older than a day is not worth showing ("tonight at 19:00"). */
export const TTL_SECONDS = 86_400;

/**
 * The secret `FCM_SERVICE_ACCOUNT`: the downloaded JSON pasted as is, or the
 * same in base64. Null when missing or not a service-account key.
 */
export function parseServiceAccount(raw: string | undefined | null): ServiceAccount | null {
  if (!raw || raw.trim().length === 0) {
    return null;
  }
  const tryJson = (s: string): unknown => {
    try {
      return JSON.parse(s);
    } catch {
      return null;
    }
  };
  let v = tryJson(raw.trim());
  if (v === null) {
    try {
      v = tryJson(atob(raw.trim()));
    } catch {
      v = null;
    }
  }
  if (typeof v !== 'object' || v === null) {
    return null;
  }
  const o = v as Record<string, unknown>;
  const { project_id, client_email, private_key } = o;
  if (
    typeof project_id !== 'string' ||
    typeof client_email !== 'string' ||
    typeof private_key !== 'string' ||
    !private_key.includes('PRIVATE KEY')
  ) {
    return null;
  }
  return { project_id, client_email, private_key };
}

/** The FCM HTTP v1 body for one phone. Only ids in `data`. */
export function fcmMessage(item: PushItem, nowMs: number): Record<string, unknown> {
  const data: Record<string, string> = { nid: item.n, target: item.target };
  if (item.tid) {
    data.tid = item.tid;
  }
  return {
    message: {
      token: item.token,
      notification: { title: item.title, body: item.body },
      data,
      android: {
        priority: 'HIGH',
        ttl: `${TTL_SECONDS}s`,
        notification: { tag: item.n },
      },
      apns: {
        headers: {
          'apns-priority': '10',
          'apns-push-type': 'alert',
          'apns-expiration': String(Math.floor(nowMs / 1000) + TTL_SECONDS),
          'apns-collapse-id': item.n.slice(0, 64),
        },
        payload: { aps: { sound: 'default' } },
      },
    },
  };
}

/**
 * Firebase's answer for one phone. `dead`: the token will never work again
 * (app removed, token replaced): delete it. `retry`: Firebase is busy or
 * down; the function tries that phone once more in the same run, then counts
 * it failed (a student is never sent twice, so there is no later run for him).
 */
export function classifyFcm(status: number, body: unknown): SendOutcome {
  if (status >= 200 && status < 300) {
    return 'ok';
  }
  const err = (body as { error?: { status?: string; details?: unknown[]; message?: string } })
    ?.error;
  const codes = new Set<string>();
  if (typeof err?.status === 'string') {
    codes.add(err.status);
  }
  for (const d of Array.isArray(err?.details) ? err.details : []) {
    const code = (d as { errorCode?: unknown })?.errorCode;
    if (typeof code === 'string') {
      codes.add(code);
    }
  }
  if (status === 404 || codes.has('UNREGISTERED')) {
    return 'dead';
  }
  if (
    status === 400 &&
    codes.has('INVALID_ARGUMENT') &&
    /registration token|token is not a valid/i.test(err?.message ?? '')
  ) {
    return 'dead';
  }
  if (status === 429 || status >= 500 || codes.has('UNAVAILABLE') || codes.has('QUOTA_EXCEEDED')) {
    return 'retry';
  }
  return 'fail';
}

/** Phones' outcomes → one line per student for `push_report`. */
export function studentResults(
  items: readonly PushItem[],
  outcomes: readonly SendOutcome[],
): { n: string; u: string; ok_tokens: number }[] {
  const byStudent = new Map<string, { n: string; u: string; ok_tokens: number }>();
  items.forEach((it, i) => {
    const key = `${it.n}/${it.u}`;
    const row = byStudent.get(key) ?? { n: it.n, u: it.u, ok_tokens: 0 };
    if (outcomes[i] === 'ok') {
      row.ok_tokens += 1;
    }
    byStudent.set(key, row);
  });
  return [...byStudent.values()];
}

/** The tokens to delete. */
export function deadTokens(items: readonly PushItem[], outcomes: readonly SendOutcome[]): string[] {
  return items.filter((_, i) => outcomes[i] === 'dead').map(it => it.token);
}

/** base64url of bytes or a string (JWT parts). */
export function b64url(input: Uint8Array | string): string {
  const bytes = typeof input === 'string' ? new TextEncoder().encode(input) : input;
  let s = '';
  for (const b of bytes) {
    s += String.fromCharCode(b);
  }
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** The unsigned part of the OAuth JWT (RS256) for Google's token endpoint. */
export function jwtSigningInput(sa: ServiceAccount, nowSec: number): string {
  const header = { alg: 'RS256', typ: 'JWT' };
  const claims = {
    iss: sa.client_email,
    scope: FCM_SCOPE,
    aud: TOKEN_URL,
    iat: nowSec,
    exp: nowSec + 3600,
  };
  return `${b64url(JSON.stringify(header))}.${b64url(JSON.stringify(claims))}`;
}

/** PEM "-----BEGIN PRIVATE KEY-----" → PKCS#8 bytes. */
export function pemToPkcs8(pem: string): Uint8Array {
  const b64 = pem
    .replace(/-----BEGIN PRIVATE KEY-----/, '')
    .replace(/-----END PRIVATE KEY-----/, '')
    .replace(/\\n/g, '')
    .replace(/\s+/g, '');
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}

/** Runs `fn` over `items`, at most `limit` at a time, keeping the order. */
export async function mapLimit<T, R>(
  items: readonly T[],
  limit: number,
  fn: (item: T) => Promise<R>,
): Promise<R[]> {
  const out = new Array<R>(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i] as T);
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(limit, items.length)) }, worker));
  return out;
}
