import { memoryStore } from '../../storage/kv';
import { dayOf, monthOf } from '../budget/monthly';
import {
  AI_SERVER_SPEND_KEY,
  saveServerSpend,
  serverBudget,
} from '../budget/serverBudget';
import {
  aiAccessToken,
  hasAiAccessTokenSource,
  setAiAccessTokenSource,
} from './serverAuth';
import {
  createServerTransport,
  readServerSpend,
  type ServerSpend,
} from './serverTransport';
import type { MessagesRequest } from './wire';

// No network: every test passes its own fetch. A fake token, never a real one.
const TOKEN = 'test-session-token';
const URL_ = 'https://erxzwnepinaynqsugwpw.supabase.co/functions/v1/ai';

const request = (over: Partial<MessagesRequest> = {}): MessagesRequest => ({
  model: 'claude-sonnet-5-5',
  max_tokens: 100,
  system: [{ type: 'text', text: 'core' }],
  messages: [{ role: 'user', content: 'start' }],
  tools: [
    { name: 'help_answer', description: 'd', input_schema: { type: 'object' } },
  ],
  thinking: { type: 'adaptive' },
  output_config: { effort: 'medium' },
  ...over,
});

const message = {
  id: 'msg_1',
  type: 'message',
  role: 'assistant',
  model: 'claude-sonnet-5-5',
  content: [{ type: 'text', text: 'ok' }],
  stop_reason: 'end_turn',
  usage: { input_tokens: 10, output_tokens: 5 },
};

const spend = {
  guest: true,
  month: '2026-12',
  day: '2026-12-17',
  month_usd: 0.02,
  day_usd: 0.01,
  monthly_usd: 1,
  day_cap_usd: 1,
};

function response(status: number, body: unknown) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: () => null },
    json: jest.fn(async () => {
      if (typeof body === 'string') {
        throw new SyntaxError('not json');
      }
      return body;
    }),
  } as unknown as Response;
}

function setup(
  replies: Response[],
  o: { token?: () => Promise<string | null> } = {},
) {
  const fetchImpl = jest.fn(async () => {
    const r = replies.shift();
    if (!r) {
      throw new Error('no more replies');
    }
    return r;
  });
  const spends: ServerSpend[] = [];
  const sleep = jest.fn(async () => undefined);
  const t = createServerTransport({
    token: o.token ?? (async () => TOKEN),
    onSpend: s => spends.push(s),
    fetchImpl: fetchImpl as unknown as typeof fetch,
    sleep,
    random: () => 0,
  });
  return { t, fetchImpl, spends, sleep };
}

describe('server transport', () => {
  it('posts {body} with the session token, no AI key, and reads the answer and spend', async () => {
    const { t, fetchImpl, spends } = setup([
      response(200, { message, cost_usd: 0.00007, spend, request_id: 'req_1' }),
    ]);
    const r = await t.send(request(), { timeoutMs: 5000 });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.response.content).toEqual([{ type: 'text', text: 'ok' }]);
      expect(r.response.usage.input).toBe(10);
      expect(r.providerRequestId).toBe('req_1');
    }
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url).toBe(URL_);
    const headers = init.headers as Record<string, string>;
    expect(headers.authorization).toBe(`Bearer ${TOKEN}`);
    expect(Object.keys(headers).sort()).toEqual([
      'authorization',
      'content-type',
    ]);
    expect(JSON.parse(String(init.body))).toEqual({ body: request() });
    expect(spends).toEqual([readServerSpend(spend)]);
  });

  it('makes no call without a session', async () => {
    const { t, fetchImpl } = setup([], { token: async () => null });
    const r = await t.send(request(), { timeoutMs: 5000 });
    expect(r).toMatchObject({
      ok: false,
      error: 'disabled',
      detail: 'no_session',
    });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('a cap reached is spend_limit, not retried, and still reports the spend', async () => {
    const { t, fetchImpl, spends } = setup([
      response(402, {
        error: { source: 'server', kind: 'cap', reason: 'month' },
        spend: { ...spend, month_usd: 1 },
      }),
    ]);
    const r = await t.send(request(), { timeoutMs: 5000 });
    expect(r).toMatchObject({
      ok: false,
      error: 'spend_limit',
      retryable: false,
      detail: 'month',
      status: 402,
    });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(spends[0]?.monthUsd).toBe(1);
  });

  it('a refused request is config with the server reason', async () => {
    const { t } = setup([
      response(400, {
        error: {
          source: 'server',
          kind: 'bad_request',
          reason: 'tool_not_allowed',
        },
      }),
    ]);
    const r = await t.send(request(), { timeoutMs: 5000 });
    expect(r).toMatchObject({
      ok: false,
      error: 'config',
      detail: 'tool_not_allowed',
    });
  });

  it('retries Anthropic overload, then succeeds', async () => {
    const { t, fetchImpl, sleep } = setup([
      response(529, {
        error: {
          source: 'anthropic',
          kind: 'provider',
          type: 'overloaded_error',
        },
      }),
      response(200, { message, spend }),
    ]);
    const r = await t.send(request(), { timeoutMs: 5000 });
    expect(r.ok).toBe(true);
    expect(r.attempts).toBe(2);
    expect(fetchImpl).toHaveBeenCalledTimes(2);
    expect(sleep).toHaveBeenCalledWith(1000);
  });

  it('maps Anthropic no-credit without retrying', async () => {
    const { t, fetchImpl } = setup([
      response(402, {
        error: { source: 'anthropic', kind: 'provider', type: 'billing_error' },
      }),
    ]);
    const r = await t.send(request(), { timeoutMs: 5000 });
    expect(r).toMatchObject({
      ok: false,
      error: 'no_credit',
      retryable: false,
    });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it('an expired token gets one more try with a fresh one', async () => {
    const tokens = ['old', 'new'];
    const { t, fetchImpl } = setup(
      [
        response(401, {
          error: { source: 'server', kind: 'auth', reason: 'bad_token' },
        }),
        response(200, { message, spend }),
      ],
      { token: async () => tokens.shift() ?? 'new' },
    );
    const r = await t.send(request(), { timeoutMs: 5000 });
    expect(r.ok).toBe(true);
    const auth = fetchImpl.mock.calls.map(
      c =>
        (
          (c as unknown as [string, RequestInit])[1].headers as Record<
            string,
            string
          >
        ).authorization,
    );
    expect(auth).toEqual(['Bearer old', 'Bearer new']);
  });

  it('a gateway error with no JSON is retried as provider', async () => {
    const { t } = setup([
      response(503, 'Service Unavailable'),
      response(503, 'Service Unavailable'),
      response(503, 'Service Unavailable'),
    ]);
    const r = await t.send(request(), { timeoutMs: 5000 });
    expect(r).toMatchObject({
      ok: false,
      error: 'provider',
      detail: 'gateway',
      retryable: true,
      attempts: 3,
    });
  });

  it('a network failure is retried, never thrown', async () => {
    const fetchImpl = jest
      .fn()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce(response(200, { message, spend }));
    const t = createServerTransport({
      token: async () => TOKEN,
      fetchImpl: fetchImpl as unknown as typeof fetch,
      sleep: async () => undefined,
    });
    const r = await t.send(request(), { timeoutMs: 5000 });
    expect(r.ok).toBe(true);
    expect(r.attempts).toBe(2);
  });

  it('refuses a host that is not ours', async () => {
    const fetchImpl = jest.fn();
    const t = createServerTransport({
      token: async () => TOKEN,
      fetchImpl: fetchImpl as unknown as typeof fetch,
      url: 'https://example.com/functions/v1/ai',
    });
    const r = await t.send(request(), { timeoutMs: 5000 });
    expect(r).toMatchObject({ ok: false, error: 'config' });
    expect(fetchImpl).not.toHaveBeenCalled();
  });
});

describe('server spend view', () => {
  const at = Date.UTC(2026, 11, 17, 10);
  const s = (over: Partial<ServerSpend> = {}): ServerSpend => ({
    guest: false,
    month: monthOf(at),
    day: dayOf(at),
    monthUsd: 0.5,
    dayUsd: 0.2,
    monthlyUsd: 8,
    dayCapUsd: 1,
    ...over,
  });

  it('is open before the server has said anything', () => {
    const b = serverBudget(memoryStore(), { now: () => at });
    expect(b.state()).toEqual({ kind: 'ok', paced: false });
    expect(b.permits(0.05)).toBe(true);
  });

  it('follows the server: day spent, month spent, add does nothing', () => {
    const store = memoryStore();
    const b = serverBudget(store, { now: () => at });
    saveServerSpend(store, s({ dayUsd: 1 }));
    expect(b.state()).toEqual({ kind: 'spent', until: 'day' });
    expect(b.permits(0.01)).toBe(false);
    saveServerSpend(store, s({ monthUsd: 8 }));
    expect(b.state()).toEqual({ kind: 'spent', until: 'month' });
    b.add(5);
    expect(b.monthUsd()).toBe(8);
    expect(store.getString(AI_SERVER_SPEND_KEY)).toContain('"monthUsd":8');
  });

  it('a past day or month no longer counts', () => {
    const store = memoryStore();
    saveServerSpend(store, s({ day: '2026-12-16', dayUsd: 1 }));
    const b = serverBudget(store, { now: () => at });
    expect(b.state()).toEqual({ kind: 'ok', paced: false });
    saveServerSpend(store, s({ month: '2026-11', monthUsd: 8 }));
    expect(b.monthUsd()).toBe(0);
  });

  it('is paced when the server lowered the day cap', () => {
    const store = memoryStore();
    saveServerSpend(store, s({ monthUsd: 6.5, dayCapUsd: 0.1, dayUsd: 0.02 }));
    expect(serverBudget(store, { now: () => at }).state()).toEqual({
      kind: 'ok',
      paced: true,
    });
  });
});

describe('access token seam', () => {
  afterEach(() => setAiAccessTokenSource(null));

  it('no source: no token', async () => {
    expect(hasAiAccessTokenSource()).toBe(false);
    expect(await aiAccessToken()).toBeNull();
  });

  it('a source that throws or returns empty gives null', async () => {
    setAiAccessTokenSource(async () => {
      throw new Error('offline');
    });
    expect(await aiAccessToken()).toBeNull();
    setAiAccessTokenSource(async () => '');
    expect(await aiAccessToken()).toBeNull();
    setAiAccessTokenSource(async () => TOKEN);
    expect(await aiAccessToken()).toBe(TOKEN);
  });
});
