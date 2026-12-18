/**
 * The planner's way to the model (docs/BACKEND_PLAN.md §6.12): our server on
 * its route (release builds), with no phone money cap (the server's caps);
 * the local key otherwise. No network: the server transport is a fake.
 */
import type { MessagesTransport } from '../ai/transport/messagesApi';

type Route = 'server' | 'local';

function load(route: Route, transport: MessagesTransport | null) {
  let mod: typeof import('./appLlm') | undefined;
  jest.isolateModules(() => {
    jest.doMock('./aiConnection', () => ({
      aiRoute: () => route,
      plannerServerTransport: () => transport,
    }));
    mod = require('./appLlm') as typeof import('./appLlm');
  });
  return mod!;
}

const fakeTransport = () => {
  const send = jest.fn(async () => ({
    ok: true as const,
    latencyMs: 1,
    attempts: 1,
    response: {
      id: 'msg_1',
      model: 'claude-haiku-5-5',
      content: [{ type: 'text', text: 'not json' }],
      stopReason: 'end_turn',
      refusalCategory: null,
      usage: {
        input: 1,
        cacheRead: 0,
        cacheWrite5m: 0,
        cacheWrite1h: 0,
        output: 1,
      },
    },
  }));
  return { send } satisfies MessagesTransport;
};

afterEach(() => {
  jest.dontMock('./aiConnection');
});

describe('appLlmRuntime', () => {
  it('server route: the planner calls our function, with no phone money cap', async () => {
    const t = fakeTransport();
    const rt = load('server', t).appLlmRuntime();
    expect(rt.client?.id).toBe('direct:anthropic-server:claude-haiku-5-5');
    // withCostCap would add "+cap" to the id and a spend line.
    expect(rt.client?.id).not.toContain('+cap');
    const pack = { dynamic: { situation: { step: { skills: [] } } } };
    await rt.client!.tutor(pack as never, {
      requestId: 'r1',
      timeoutMs: 1000,
    });
    expect(t.send).toHaveBeenCalledTimes(1);
    const [body] = t.send.mock.calls[0] as unknown as [{ model: string }];
    expect(body.model).toBe('claude-haiku-5-5');
  });

  it('server route without a session source: rules only', () => {
    expect(load('server', null).appLlmRuntime().client).toBeNull();
    expect(load('server', null).appLessonLlm()).toBeUndefined();
  });

  it('local route with no key (tests load the blank key): rules only', () => {
    expect(load('local', fakeTransport()).appLlmRuntime().client).toBeNull();
  });
});
