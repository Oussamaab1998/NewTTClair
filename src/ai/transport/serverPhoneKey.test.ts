/**
 * The phone key on the way to the `ai` function (docs/BACKEND_PLAN.md §4,
 * §6.12 «Phone key»): the app sends it as `x-phone-key`; the function
 * counts a guest's month and day as the larger of his own and his phone's.
 */
import {
  guestSpendWithPhone,
  phoneKeyOf,
} from '../../../supabase/functions/ai/logic';
import { aiPhoneKey, setAiPhoneKeySource } from './serverAuth';
import { createServerTransport } from './serverTransport';
import type { MessagesRequest } from './wire';

const KEY = `p1-${'ab'.repeat(32)}`;

const request: MessagesRequest = {
  model: 'claude-sonnet-5-5',
  max_tokens: 100,
  system: [{ type: 'text', text: 'core' }],
  messages: [{ role: 'user', content: 'start' }],
  tools: [],
  thinking: { type: 'adaptive' },
  output_config: { effort: 'low' },
};

function headersSent(phoneKey?: () => string | null) {
  const fetchImpl = jest.fn(async () => {
    throw new Error('offline');
  });
  const t = createServerTransport({
    token: async () => 'test-token',
    fetchImpl: fetchImpl as unknown as typeof fetch,
    maxRetries: 0,
    sleep: async () => undefined,
    ...(phoneKey && { phoneKey }),
  });
  return t.send(request, { timeoutMs: 1000 }).then(() => {
    const init = (fetchImpl.mock.calls[0] as unknown as [string, RequestInit])[1];
    return init.headers as Record<string, string>;
  });
}

afterEach(() => setAiPhoneKeySource(null));

describe('the app sends its phone key', () => {
  it('as x-phone-key, from the registered source', async () => {
    setAiPhoneKeySource(() => KEY);
    expect((await headersSent())['x-phone-key']).toBe(KEY);
  });

  it('an old install sends its own random id', async () => {
    expect(
      (await headersSent(() => 'd-mj3k2-abc123de'))['x-phone-key'],
    ).toBe('d-mj3k2-abc123de');
  });

  it('no source, a bad key or a throw: no header, the call still goes', async () => {
    expect(await headersSent()).not.toHaveProperty('x-phone-key');
    expect(await headersSent(() => 'bad key!')).not.toHaveProperty(
      'x-phone-key',
    );
    expect(
      await headersSent(() => {
        throw new Error('native');
      }),
    ).not.toHaveProperty('x-phone-key');
    setAiPhoneKeySource(() => {
      throw new Error('native');
    });
    expect(aiPhoneKey()).toBeNull();
  });
});

describe('the function reads it', () => {
  it('takes 8 to 128 of [A-Za-z0-9_-], nothing else', () => {
    expect(phoneKeyOf(KEY)).toBe(KEY);
    expect(phoneKeyOf(` ${KEY} `)).toBe(KEY);
    expect(phoneKeyOf(null)).toBeNull();
    expect(phoneKeyOf('short')).toBeNull();
    expect(phoneKeyOf('x'.repeat(129))).toBeNull();
    expect(phoneKeyOf("p1-'; drop table")).toBeNull();
  });

  it("a reinstalled guest (new user, same phone) is counted with his phone's spend", () => {
    const fresh = { monthUsd: 0, dayUsd: 0 };
    const phone = { monthUsd: 0.9, dayUsd: 0.2 };
    expect(guestSpendWithPhone(fresh, phone)).toEqual(phone);
    expect(guestSpendWithPhone({ monthUsd: 1, dayUsd: 0.1 }, phone)).toEqual({
      monthUsd: 1,
      dayUsd: 0.2,
    });
    expect(guestSpendWithPhone(fresh, null)).toEqual(fresh);
  });
});
