import { outcomeOf, rpcSender } from './send';

const header = {
  appVersion: '1',
  platform: 'ios',
  osVersion: '26',
  language: 'fr',
  dropped: 0,
  expired: 0,
};

describe('the answer of ingest_events', () => {
  it('ok, rate, and a strange answer', () => {
    expect(outcomeOf({ data: { ok: true, accepted: 2 }, error: null, status: 200 })).toBe('ok');
    expect(outcomeOf({ data: { ok: false, reason: 'rate' }, error: null, status: 200 })).toBe('rate');
    expect(outcomeOf({ data: null, error: null, status: 200 })).toBe('retry');
  });

  it('no network, server down, expired token: try again; a bad batch: refused', () => {
    for (const status of [0, 401, 408, 429, 500, 503]) {
      expect(outcomeOf({ data: null, error: { code: 'x' }, status })).toBe('retry');
    }
    expect(outcomeOf({ data: null, error: { code: 'x' } })).toBe('retry');
    for (const status of [400, 403, 404]) {
      expect(outcomeOf({ data: null, error: { code: '22023' }, status })).toBe('refused');
    }
  });

  it('never throws: no client, or a client that throws', async () => {
    await expect(rpcSender(() => null)(header, [])).resolves.toBe('retry');
    const broken = {
      rpc: () => {
        throw new Error('boom');
      },
    };
    await expect(rpcSender(() => broken)(header, [])).resolves.toBe('retry');
  });

  it('calls ingest_events with the header and the events', async () => {
    const rpc = jest.fn(async () => ({ data: { ok: true }, error: null, status: 200 }));
    await expect(rpcSender(() => ({ rpc }))(header, [{ id: 'a' }])).resolves.toBe('ok');
    expect(rpc).toHaveBeenCalledWith('ingest_events', { header, events: [{ id: 'a' }] });
  });
});
