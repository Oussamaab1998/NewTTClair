/**
 * `push-send`: delivers the due push notifications (docs/PUSH_PLAN.md §2).
 *
 * Called every 5 minutes by pg_cron (`private.push_tick`, header
 * `x-push-cron: <Vault token>`) when something is due, or by the admin
 * dashboard right after a test send (`Authorization: Bearer <secret key>`).
 * Deployed with verify_jwt off: it checks the caller itself.
 *
 * Secret `FCM_SERVICE_ACCOUNT` (set by the owner, docs/PUSH_SETUP_OWNER.md):
 * the Firebase service-account JSON. Missing → nothing is consumed, the sends
 * stay planned.
 *
 * Loop (at most ~100 s): push_next (lease, starts due sends, hands out ≤500
 * phones) → FCM HTTP v1, 25 at a time → push_report (sent / failed per
 * student) → delete dead tokens. Then push_done frees the lease.
 *
 * 200 { ok, phones, students, sent, dead, failed } | { ok: false, reason }
 * Never returns a token, a key or a student id.
 */
import { createClient } from 'npm:@supabase/supabase-js@2.120.1';
import {
  classifyFcm,
  deadTokens,
  fcmMessage,
  jwtSigningInput,
  mapLimit,
  parseServiceAccount,
  pemToPkcs8,
  b64url,
  studentResults,
  TOKEN_URL,
  type PushItem,
  type SendOutcome,
  type ServiceAccount,
} from './logic.ts';

const BATCH = 500;
const PARALLEL = 25;
const RUN_BUDGET_MS = 100_000;
const FCM_TIMEOUT_MS = 10_000;

const json = (status: number, body: unknown): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });

function secretKeys(): string[] {
  const out: string[] = [];
  const keys = Deno.env.get('SUPABASE_SECRET_KEYS');
  if (keys) {
    try {
      for (const v of Object.values(JSON.parse(keys) ?? {})) {
        if (typeof v === 'string' && v.length > 0) out.push(v);
      }
    } catch {
      // fall through to the legacy key
    }
  }
  const legacy = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (legacy) out.push(legacy);
  return out;
}

const admin = createClient(Deno.env.get('SUPABASE_URL') ?? '', secretKeys()[0] ?? '', {
  auth: { persistSession: false, autoRefreshToken: false },
});

/** Constant-time string compare. */
function same(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

async function callerAllowed(req: Request): Promise<boolean> {
  const cron = req.headers.get('x-push-cron');
  if (cron) {
    const { data, error } = await admin.rpc('push_cron_ok', { p_token: cron });
    return !error && data === true;
  }
  const auth = req.headers.get('authorization') ?? '';
  const bearer = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  return bearer.length > 0 && secretKeys().some(k => same(k, bearer));
}

async function accessToken(sa: ServiceAccount): Promise<string> {
  const input = jwtSigningInput(sa, Math.floor(Date.now() / 1000));
  const key = await crypto.subtle.importKey(
    'pkcs8',
    pemToPkcs8(sa.private_key),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = new Uint8Array(
    await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(input)),
  );
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${input}.${b64url(sig)}`,
    }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || typeof body?.access_token !== 'string') {
    throw new Error('oauth');
  }
  return body.access_token;
}

async function sendOne(url: string, token: string, item: PushItem): Promise<SendOutcome> {
  for (let attempt = 0; attempt < 2; attempt++) {
    let outcome: SendOutcome;
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
        body: JSON.stringify(fcmMessage(item, Date.now())),
        signal: AbortSignal.timeout(FCM_TIMEOUT_MS),
      });
      outcome = classifyFcm(res.status, await res.json().catch(() => null));
    } catch {
      outcome = 'retry';
    }
    if (outcome !== 'retry') return outcome;
    await new Promise(r => setTimeout(r, 1000));
  }
  return 'fail';
}

Deno.serve(async req => {
  if (req.method !== 'POST') {
    return json(405, { ok: false, reason: 'method' });
  }
  if (!(await callerAllowed(req))) {
    return json(401, { ok: false, reason: 'caller' });
  }
  const sa = parseServiceAccount(Deno.env.get('FCM_SERVICE_ACCOUNT'));
  if (!sa) {
    return json(200, { ok: false, reason: 'no_fcm_secret' });
  }

  const started = Date.now();
  const run = crypto.randomUUID();
  const totals = { phones: 0, students: 0, sent: 0, dead: 0, failed: 0 };
  let token: string | null = null;
  try {
    while (Date.now() - started < RUN_BUDGET_MS) {
      const { data, error } = await admin.rpc('push_next', { p_run: run, p_limit: BATCH });
      if (error) throw new Error('push_next');
      if (data?.busy) {
        return json(200, { ok: true, busy: true });
      }
      const items = (data?.items ?? []) as PushItem[];
      if (items.length === 0) break;
      token ??= await accessToken(sa);
      const url = `https://fcm.googleapis.com/v1/projects/${sa.project_id}/messages:send`;
      const outcomes = await mapLimit(items, PARALLEL, it => sendOne(url, token as string, it));
      const results = studentResults(items, outcomes);
      const rep = await admin.rpc('push_report', { p_run: run, p_results: results });
      if (rep.error) throw new Error('push_report');
      const dead = deadTokens(items, outcomes);
      if (dead.length > 0) {
        await admin.from('push_tokens').delete().in('token', dead);
      }
      totals.phones += items.length;
      totals.students += results.length;
      totals.sent += results.filter(r => r.ok_tokens > 0).length;
      totals.dead += dead.length;
      totals.failed += outcomes.filter(o => o === 'fail').length;
    }
    return json(200, { ok: true, ...totals });
  } catch (e) {
    return json(500, { ok: false, reason: e instanceof Error ? e.message : 'error', ...totals });
  } finally {
    await admin.rpc('push_done', { p_run: run });
  }
});
