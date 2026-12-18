import { z } from 'zod';

import { checkRequest } from '../../../supabase/functions/ai/logic';
import { createServerTransport } from '../../ai/transport/serverTransport';
import { AI_SERVER_URL, LLM_CONFIG } from '../../config/llm';
import { anthropicBody } from './anthropic';
import type { LlmRequest, StructuredFormat } from './client';
import { plannerFormat } from './plannerFormat';
import { createServerPlannerTransport, plannerUsage } from './serverPlanner';
import { toStrictSchema, zodToJsonSchema } from './strictSchema';
import { tutorFormat } from './tutorFormat';
import { plannerWire } from './wireFormat';

// No network: every test passes its own fetch. A fake token, never a real one.
const TOKEN = 'test-session-token';

const Tiny = z.strictObject({
  kind: z.enum(['hint', 'continue']),
  note: z.string().min(3),
});
const tinyOriginal = zodToJsonSchema(Tiny);
const tinyFormat: StructuredFormat<z.infer<typeof Tiny>> = {
  name: 'tiny',
  original: tinyOriginal,
  strict: toStrictSchema(tinyOriginal),
  zod: Tiny,
};

const req = (
  over: Partial<LlmRequest<unknown>> = {},
): LlmRequest<z.infer<typeof Tiny>> => ({
  requestId: 'r1',
  model: LLM_CONFIG.plannerModel,
  instructions: 'sys',
  inputPrefix: 'static pack',
  input: '{"x":1}',
  format: tinyFormat,
  maxOutputTokens: LLM_CONFIG.maxOutputTokens.plan,
  timeoutMs: 5000,
  ...(over as object),
});

const message = (text: string, extra: Record<string, unknown> = {}) => ({
  id: 'msg_1',
  type: 'message',
  role: 'assistant',
  model: 'claude-haiku-5-5',
  content: [{ type: 'text', text }],
  stop_reason: 'end_turn',
  usage: {
    input_tokens: 50,
    cache_creation_input_tokens: 1000,
    cache_read_input_tokens: 2000,
    output_tokens: 40,
  },
  ...extra,
});

const spend = {
  guest: true,
  month: '2026-12',
  day: '2026-12-18',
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
    json: jest.fn(async () => body),
  } as unknown as Response;
}

function setup(
  answer: Response | (() => Response),
  token: string | null = TOKEN,
) {
  const fetchImpl = jest.fn(async () =>
    typeof answer === 'function' ? answer() : answer,
  );
  const onSpend = jest.fn();
  const messages = createServerTransport({
    token: async () => token,
    onSpend,
    maxRetries: 0,
    fetchImpl: fetchImpl as unknown as typeof fetch,
    sleep: async () => undefined,
    random: () => 0,
  });
  const transport = createServerPlannerTransport({ messages });
  return { fetchImpl, onSpend, transport };
}

const sentInit = (f: jest.Mock): RequestInit =>
  (f.mock.calls[0] as unknown as [string, RequestInit])[1];

describe('the planner through our server', () => {
  it('sends the planner body to our function with the session token, never a key', async () => {
    const { fetchImpl, transport } = setup(
      response(200, { message: message('{"kind":"hint","note":"abc"}') }),
    );
    await transport.respond(req());
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    const [url] = fetchImpl.mock.calls[0] as unknown as [string];
    expect(url).toBe(AI_SERVER_URL);
    const init = sentInit(fetchImpl);
    const headers = init.headers as Record<string, string>;
    expect(headers.authorization).toBe(`Bearer ${TOKEN}`);
    expect(Object.keys(headers).map(h => h.toLowerCase())).not.toContain(
      'x-api-key',
    );
    expect(JSON.parse(init.body as string)).toEqual({
      body: JSON.parse(JSON.stringify(anthropicBody(req()))),
    });
  });

  it('reads a good answer: the value, the usage, the spend', async () => {
    const { transport, onSpend } = setup(
      response(200, {
        message: message('{"kind":"hint","note":"abc"}'),
        spend,
      }),
    );
    const r = await transport.respond(req());
    expect(r).toMatchObject({
      ok: true,
      value: { kind: 'hint', note: 'abc' },
      model: 'claude-haiku-5-5',
      usage: {
        inputTokens: 3050,
        cachedInputTokens: 2000,
        cacheWriteInputTokens: 1000,
        outputTokens: 40,
      },
    });
    expect(onSpend).toHaveBeenCalledWith(
      expect.objectContaining({ monthUsd: 0.02, dayUsd: 0.01 }),
    );
  });

  it('a cap reached is spend_limit, with one call and no retry', async () => {
    const { fetchImpl, transport } = setup(
      response(402, {
        error: { source: 'server', kind: 'cap', reason: 'guests' },
        spend,
      }),
    );
    const r = await transport.respond(req());
    expect(r).toMatchObject({
      ok: false,
      error: 'spend_limit',
      status: 402,
      detail: 'guests',
    });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it('does not retry a server error (the planner has 5 s)', async () => {
    const { fetchImpl, transport } = setup(
      response(503, { error: { source: 'server', kind: 'server' } }),
    );
    const r = await transport.respond(req());
    expect(r.ok).toBe(false);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it('no session: disabled, no call', async () => {
    const { fetchImpl, transport } = setup(response(200, {}), null);
    const r = await transport.respond(req());
    expect(r).toMatchObject({
      ok: false,
      error: 'disabled',
      detail: 'no_session',
    });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it.each([
    [
      'refusal',
      message('', { stop_reason: 'refusal' }),
      { error: 'refused' },
    ],
    [
      'max_tokens',
      message('{"kind"', { stop_reason: 'max_tokens' }),
      { error: 'incomplete', detail: 'max_tokens' },
    ],
    ['not JSON', message('hello'), { error: 'invalid', detail: 'json_parse' }],
    [
      'off the schema',
      message('{"kind":"other","note":"abc"}'),
      { error: 'invalid' },
    ],
  ])('a %s answer is a failure with its usage', async (_, m, want) => {
    const { transport } = setup(response(200, { message: m }));
    const r = await transport.respond(req());
    expect(r).toMatchObject({ ok: false, ...want });
    expect(r.usage).not.toBeNull();
  });

  it('checks the model without a call (the server pins the models)', async () => {
    const { fetchImpl, transport } = setup(response(200, {}));
    await expect(
      transport.checkModel(LLM_CONFIG.plannerModel, 1000),
    ).resolves.toEqual({ ok: true, id: LLM_CONFIG.plannerModel });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('plannerUsage counts both cache writes', () => {
    expect(
      plannerUsage({
        input: 1,
        cacheRead: 2,
        cacheWrite5m: 3,
        cacheWrite1h: 4,
        output: 5,
      }),
    ).toEqual({
      inputTokens: 10,
      cachedInputTokens: 2,
      cacheWriteInputTokens: 7,
      outputTokens: 5,
      reasoningTokens: 0,
    });
  });
});

describe("the server's allow-list takes the planner's real requests", () => {
  const envelope = (r: LlmRequest<unknown>) => {
    const raw = JSON.stringify({ body: anthropicBody(r) });
    return checkRequest(JSON.parse(raw), new TextEncoder().encode(raw).length);
  };

  it('the plan request (planner format, wire variant)', () => {
    const format = { ...plannerFormat(), wire: plannerWire() };
    expect(
      envelope({
        ...req(),
        format: format as StructuredFormat<unknown>,
      }),
    ).toMatchObject({ ok: true, model: LLM_CONFIG.plannerModel, betas: [] });
  });

  it('the tutor request', () => {
    const rest: LlmRequest<unknown> = { ...req() };
    delete rest.inputPrefix;
    expect(
      envelope({
        ...rest,
        format: tutorFormat() as StructuredFormat<unknown>,
        maxOutputTokens: LLM_CONFIG.maxOutputTokens.tutor,
      }),
    ).toMatchObject({ ok: true });
  });
});
