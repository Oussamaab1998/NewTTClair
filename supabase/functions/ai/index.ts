/**
 * `ai`: the app's only way to the model (CLAUDE.md rule 3; docs/BACKEND_PLAN.md
 * §5, §6.12). The Anthropic key lives in the function's secret
 * `ANTHROPIC_API_KEY` and never leaves the server.
 *
 * POST { body: <Messages API request as the app builds it> }
 * Authorization: Bearer <the user's Supabase access token> (guests too)
 * x-phone-key: <this phone's key> (optional; a guest's caps then also count
 *   his phone, so a reinstall gives no new allowance: `ai_spend_phone`)
 *
 * 1. the caller is a signed-in Supabase user (anonymous allowed);
 * 2. the request passes `checkRequest` (models, tools, max_tokens, size);
 * 3. his month and day, and all guests' day, are under the caps;
 * 4. ONE model call, at most 90 s (Edge Functions must answer within 150 s);
 *    a retry, when needed, is a new call from the app;
 * 5. its real cost, from the usage, is added in one transaction (`ai_charge`);
 * 6. the answer goes back with his spend.
 *
 * 200 { message, cost_usd, spend }
 * 4xx/5xx { error: { source: 'server' | 'anthropic', kind, reason?, type?, code? }, spend? }
 * Never sends back the provider's error message, the key or the prompt.
 */
import { createClient } from 'npm:@supabase/supabase-js@2.120.1';
import {
  ANTHROPIC_VERSION,
  checkCaps,
  checkRequest,
  costUsd,
  daysLeftInMonth,
  guestSpendWithPhone,
  periodsOf,
  phoneKeyOf,
  providerCodes,
} from './logic.ts';

const MODEL_TIMEOUT_MS = 90_000;
const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages';

const json = (status: number, body: unknown): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });

const fail = (
  status: number,
  error: Record<string, unknown>,
  extra: Record<string, unknown> = {},
) => json(status, { error, ...extra });

function secretKey(): string {
  const keys = Deno.env.get('SUPABASE_SECRET_KEYS');
  if (keys) {
    try {
      const k = JSON.parse(keys)?.default;
      if (typeof k === 'string' && k.length > 0) {
        return k;
      }
    } catch {
      // fall through to the legacy key
    }
  }
  return Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
}

const admin = createClient(Deno.env.get('SUPABASE_URL') ?? '', secretKey(), {
  auth: { persistSession: false, autoRefreshToken: false },
});

const usd = (v: unknown): number => {
  const n = typeof v === 'string' ? Number(v) : typeof v === 'number' ? v : 0;
  return Number.isFinite(n) ? n : 0;
};

async function readSpend(
  userId: string,
  guest: boolean,
  phone: string | null,
  day: string,
  month: string,
) {
  const { data, error } = await admin
    .from('ai_spend')
    .select('period, usd')
    .eq('user_id', userId)
    .in('period', [day, month]);
  if (error) {
    throw new Error('spend_read');
  }
  let monthUsd = 0;
  let dayUsd = 0;
  for (const r of data ?? []) {
    if (r.period === month) monthUsd = usd(r.usd);
    if (r.period === day) dayUsd = usd(r.usd);
  }
  let guestsDayUsd = 0;
  if (guest) {
    const t = await admin
      .from('ai_spend_total')
      .select('usd')
      .eq('scope', 'guests')
      .eq('period', day)
      .maybeSingle();
    if (t.error) {
      throw new Error('spend_read');
    }
    guestsDayUsd = usd(t.data?.usd);
  }
  if (guest && phone) {
    const p = await admin
      .from('ai_spend_phone')
      .select('period, usd')
      .eq('phone_key', phone)
      .in('period', [day, month]);
    if (p.error) {
      throw new Error('spend_read');
    }
    let phoneMonth = 0;
    let phoneDay = 0;
    for (const r of p.data ?? []) {
      if (r.period === month) phoneMonth = usd(r.usd);
      if (r.period === day) phoneDay = usd(r.usd);
    }
    const both = guestSpendWithPhone(
      { monthUsd, dayUsd },
      { monthUsd: phoneMonth, dayUsd: phoneDay },
    );
    return { ...both, guestsDayUsd };
  }
  return { monthUsd, dayUsd, guestsDayUsd };
}

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') {
    return fail(405, {
      source: 'server',
      kind: 'bad_request',
      reason: 'method',
    });
  }

  // 1. Who is calling.
  const auth = req.headers.get('authorization') ?? '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (token.length === 0) {
    return fail(401, { source: 'server', kind: 'auth', reason: 'no_token' });
  }
  const { data: who, error: whoError } = await admin.auth.getUser(token);
  const user = who?.user;
  if (whoError || !user) {
    return fail(401, { source: 'server', kind: 'auth', reason: 'bad_token' });
  }
  const guest = user.is_anonymous === true;
  const phone = phoneKeyOf(req.headers.get('x-phone-key'));

  // 2. What he asks.
  const raw = await req.text();
  let envelope: unknown;
  try {
    envelope = JSON.parse(raw);
  } catch {
    return fail(400, { source: 'server', kind: 'bad_request', reason: 'json' });
  }
  const checked = checkRequest(envelope, new TextEncoder().encode(raw).length);
  if (!checked.ok) {
    return fail(400, {
      source: 'server',
      kind: 'bad_request',
      reason: checked.reason,
    });
  }

  const apiKey = Deno.env.get('ANTHROPIC_API_KEY') ?? '';
  if (apiKey.length === 0) {
    return fail(503, { source: 'server', kind: 'not_configured' });
  }

  // 3. His caps.
  const now = Date.now();
  const { day, month } = periodsOf(now);
  let spent;
  try {
    spent = await readSpend(user.id, guest, phone, day, month);
  } catch {
    return fail(503, {
      source: 'server',
      kind: 'server',
      reason: 'spend_read',
    });
  }
  const caps = checkCaps(guest, spent, daysLeftInMonth(now));
  const spendOut = (extraUsd = 0) => ({
    guest,
    month: month.slice(2),
    day: day.slice(2),
    month_usd: spent.monthUsd + extraUsd,
    day_usd: spent.dayUsd + extraUsd,
    monthly_usd: caps.monthlyUsd,
    day_cap_usd: caps.dayCapUsd,
  });
  if (!caps.ok) {
    return fail(
      402,
      { source: 'server', kind: 'cap', reason: caps.reason },
      { spend: spendOut() },
    );
  }

  // 4. One model call.
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), MODEL_TIMEOUT_MS);
  let res: Response;
  try {
    res = await fetch(ANTHROPIC_URL, {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': ANTHROPIC_VERSION,
        'content-type': 'application/json',
        ...(checked.betas.length > 0 && {
          'anthropic-beta': checked.betas.join(','),
        }),
      },
      body: JSON.stringify(checked.body),
      signal: ac.signal,
    });
  } catch {
    clearTimeout(timer);
    const timedOut = ac.signal.aborted;
    return fail(timedOut ? 504 : 502, {
      source: 'server',
      kind: timedOut ? 'timeout' : 'network',
    });
  }
  let body: unknown = null;
  try {
    body = await res.json();
  } catch {
    body = null;
  } finally {
    clearTimeout(timer);
  }
  const requestId = res.headers.get('request-id') ?? '';
  const ridOut = /^[A-Za-z0-9_-]{1,80}$/.test(requestId)
    ? { request_id: requestId }
    : {};
  const retryAfter = res.headers.get('retry-after');
  const retryOut =
    retryAfter && /^\d{1,4}$/.test(retryAfter)
      ? { retry_after: Number(retryAfter) }
      : {};

  if (!res.ok || body === null || typeof body !== 'object') {
    return fail(
      res.ok ? 502 : res.status,
      { source: 'anthropic', kind: 'provider', ...providerCodes(body) },
      { ...ridOut, ...retryOut },
    );
  }

  // 5. What it cost, counted once.
  const msg = body as { model?: unknown; usage?: unknown };
  const answeredModel =
    typeof msg.model === 'string' ? msg.model : checked.model;
  const cost = Math.max(
    costUsd(checked.model, msg.usage),
    costUsd(answeredModel, msg.usage),
  );
  const charged = await admin.rpc('ai_charge', {
    p_user: user.id,
    p_guest: guest,
    p_day: day,
    p_month: month,
    p_usd: Number(cost.toFixed(6)),
    p_phone: guest ? phone : null,
  });
  if (charged.error) {
    // The answer is paid for: give it, and log that the charge failed.
    console.error('ai_charge failed', charged.error.code ?? 'unknown');
  }

  // 6. The answer and his spend.
  return json(200, {
    message: body,
    cost_usd: cost,
    spend: spendOut(cost),
    ...ridOut,
  });
});
