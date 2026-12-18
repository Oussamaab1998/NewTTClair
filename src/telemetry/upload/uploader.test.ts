import { memoryStore } from '../../storage/kv';
import { createKvEventStore } from '../eventStore';
import type { Event } from '../events';
import type { UploadEvent } from './filter';
import {
  BACKOFF_MS,
  RATE_WAIT_MS,
  createUploader,
  type SendOutcome,
  type UploadHeader,
} from './uploader';

const T0 = 1_760_000_000_000;

function hints(n: number, from = 0, t = 'hint'): Event[] {
  return Array.from(
    { length: n },
    (_, i) =>
      ({
        id: `e${from + i}`,
        ts: T0 + from + i,
        sessionId: 's1',
        studentId: 'local-anon',
        exerciseId: 'ex',
        contentVersion: 'v',
        questionId: '1a',
        stepId: 's1',
        t,
        level: 1,
      }) as unknown as Event,
  );
}

function setup(o: { chunkEvents?: number; maxChunks?: number } = {}) {
  let now = T0 + 1000;
  const kv = memoryStore();
  const store = createKvEventStore(kv, { now: () => now, ...o });
  const sent: { header: UploadHeader; events: readonly UploadEvent[] }[] = [];
  let answers: SendOutcome[] = [];
  let enabled = true;
  const send = jest.fn(async (header: UploadHeader, events: readonly UploadEvent[]) => {
    const a = answers.shift() ?? 'ok';
    if (a === 'ok') {
      sent.push({ header, events });
    }
    return a;
  });
  const up = createUploader({
    store,
    state: kv,
    send,
    header: () => ({ appVersion: '1', platform: 'ios', osVersion: '26', language: 'fr' }),
    enabled: () => enabled,
    now: () => now,
  });
  const ids = () => sent.flatMap(b => b.events.map(e => e.id));
  return {
    kv,
    store,
    up,
    send,
    sent,
    ids,
    answer: (...a: SendOutcome[]) => {
      answers = a;
    },
    later: (ms: number) => {
      now += ms;
    },
    off: () => {
      enabled = false;
    },
  };
}

describe('the events uploader', () => {
  it('off (switch off or not signed in): sends nothing', async () => {
    const t = setup();
    t.store.append(hints(3));
    t.off();
    expect(await t.up.run()).toBe('off');
    expect(t.send).not.toHaveBeenCalled();
  });

  it('sends every stored event once, then only the new ones', async () => {
    const t = setup({ chunkEvents: 3 });
    t.store.append(hints(5));
    expect(await t.up.run()).toBe('sent');
    expect(t.ids()).toEqual(['e0', 'e1', 'e2', 'e3', 'e4']);
    expect(await t.up.run()).toBe('nothing');
    t.store.append(hints(2, 5));
    expect(await t.up.run()).toBe('sent');
    expect(t.ids()).toEqual(['e0', 'e1', 'e2', 'e3', 'e4', 'e5', 'e6']);
    expect(t.sent[0]!.header).toEqual({
      appVersion: '1',
      platform: 'ios',
      osVersion: '26',
      language: 'fr',
      dropped: 0,
      expired: 0,
    });
  });

  it('a new uploader over the same storage (app relaunch) goes on where it stopped', async () => {
    const t = setup({ chunkEvents: 3 });
    t.store.append(hints(4));
    await t.up.run();
    const again = createUploader({
      store: t.store,
      state: t.kv,
      send: t.send,
      header: () => ({ appVersion: '1', platform: 'ios', osVersion: '26', language: 'fr' }),
      enabled: () => true,
      now: () => T0 + 1000,
    });
    expect(await again.run()).toBe('nothing');
    t.store.append(hints(1, 4));
    expect(await again.run()).toBe('sent');
    expect(t.ids()).toEqual(['e0', 'e1', 'e2', 'e3', 'e4']);
  });

  it('batches of 500, at most 4 per run', async () => {
    const t = setup({ chunkEvents: 50, maxChunks: 60 });
    t.store.append(hints(2_300));
    expect(await t.up.run()).toBe('sent');
    expect(t.sent.map(b => b.events.length)).toEqual([500, 500, 500, 500]);
    await t.up.run();
    expect(t.sent.map(b => b.events.length)).toEqual([500, 500, 500, 500, 300]);
    expect(new Set(t.ids()).size).toBe(2_300);
  });

  it('no network: keeps its place, waits longer each time, then sends the same events', async () => {
    const t = setup();
    t.store.append(hints(3));
    t.answer('retry', 'retry');
    expect(await t.up.run()).toBe('failed');
    expect(await t.up.run()).toBe('waiting');
    t.later(BACKOFF_MS[0]!);
    expect(await t.up.run()).toBe('failed');
    t.later(BACKOFF_MS[1]! - 1);
    expect(await t.up.run()).toBe('waiting');
    t.later(1);
    expect(await t.up.run()).toBe('sent');
    expect(t.ids()).toEqual(['e0', 'e1', 'e2']);
    expect(t.up.state().failures).toBe(0);
  });

  it('a send that throws is a failure to retry, never a crash', async () => {
    const t = setup();
    t.store.append(hints(2));
    t.send.mockImplementationOnce(async () => {
      throw new Error('boom');
    });
    expect(await t.up.run()).toBe('failed');
    t.later(BACKOFF_MS[0]!);
    expect(await t.up.run()).toBe('sent');
  });

  it('a batch refused 3 times is passed over and counted; the next ones go', async () => {
    const t = setup({ chunkEvents: 50, maxChunks: 60 });
    t.store.append(hints(600));
    t.answer('refused', 'refused', 'refused');
    expect(await t.up.run()).toBe('failed');
    t.later(BACKOFF_MS[0]!);
    expect(await t.up.run()).toBe('failed');
    t.later(BACKOFF_MS[1]!);
    expect(await t.up.run()).toBe('sent');
    expect(t.up.state().passedOver).toBe(500);
    expect(t.ids()).toEqual(hints(100, 500).map(e => e.id));
  });

  it('the server says "too many today": waits 6 hours', async () => {
    const t = setup();
    t.store.append(hints(1));
    t.answer('rate');
    expect(await t.up.run()).toBe('failed');
    t.later(RATE_WAIT_MS - 1);
    expect(await t.up.run()).toBe('waiting');
    t.later(1);
    expect(await t.up.run()).toBe('sent');
  });

  it('events of types never sent only move the cursor', async () => {
    const t = setup({ chunkEvents: 3 });
    t.store.append(hints(4, 0, 'plan'));
    expect(await t.up.run()).toBe('nothing');
    expect(t.send).not.toHaveBeenCalled();
    t.store.append(hints(1, 4));
    expect(await t.up.run()).toBe('sent');
    expect(t.ids()).toEqual(['e4']);
  });

  it('one run at a time', async () => {
    const t = setup();
    t.store.append(hints(1));
    let release: () => void = () => {};
    t.send.mockImplementationOnce(
      () =>
        new Promise<SendOutcome>(resolve => {
          release = () => resolve('ok');
        }),
    );
    const first = t.up.run();
    expect(await t.up.run()).toBe('busy');
    release();
    expect(await first).toBe('sent');
  });

  it('tells the server how many events the phone lost while offline', async () => {
    const t = setup({ chunkEvents: 2, maxChunks: 2 });
    t.store.append(hints(1));
    t.answer('retry');
    await t.up.run();
    t.store.append(hints(6, 1));
    t.later(BACKOFF_MS[0]!);
    await t.up.run();
    expect(t.sent[0]!.header.dropped).toBe(4);
    expect(t.ids()).toEqual(['e4', 'e5', 'e6']);
  });

  it('never throws, even with a broken store', async () => {
    const up = createUploader({
      store: {
        since: () => {
          throw new Error('broken');
        },
        stats: () => ({ events: 0, chunks: 0, chars: 0, dropped: 0, expired: 0 }),
      },
      state: memoryStore(),
      send: async () => 'ok',
      header: () => ({ appVersion: '1', platform: 'ios', osVersion: '26', language: 'fr' }),
      enabled: () => true,
      now: () => T0,
    });
    await expect(up.run()).resolves.toBe('failed');
  });
});
