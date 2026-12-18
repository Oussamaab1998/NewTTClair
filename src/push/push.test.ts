/**
 * Push notifications on the phone (src/push/push.ts, data.ts): when the
 * token goes to the server, when the permission sheet shows, what a tap does.
 */
import { memoryStore } from '../storage/kv';
import { EventSchema } from '../telemetry/events';
import { parsePushData } from './data';
import type { NativePush, PushPermission } from './native';
import {
  ASK_KEY,
  createPush,
  OFFER_AGAIN_AFTER_MS,
  REGISTER_EVERY_MS,
  shouldOffer,
  type PushEvent,
} from './push';

const NID = '0b8f6a3e-2c4d-4e5f-9a1b-2c3d4e5f6a7b';

function fakeNative(perm: PushPermission = 'undetermined') {
  const state = { perm, token: 'fcm-token-000000000000000001', asked: 0 };
  const native: NativePush = {
    platform: 'android',
    permission: async () => state.perm,
    requestPermission: async () => {
      state.asked += 1;
      state.perm = 'granted';
      return state.perm;
    },
    token: async () => state.token,
    onTokenRefresh: () => () => {},
    initialTap: async () => null,
    onTap: () => () => {},
  };
  return { native, state };
}

function setup(o: { perm?: PushPermission; user?: string | null; rpcOk?: boolean } = {}) {
  const { native, state } = fakeNative(o.perm);
  const kv = memoryStore();
  const calls: { fn: string; args: Record<string, unknown> }[] = [];
  const events: PushEvent[] = [];
  let now = 1_000_000;
  let cls: string | null = '4s:mathematiques';
  const push = createPush({
    native,
    kv,
    rpc: async (fn, args) => {
      calls.push({ fn, args });
      return o.rpcOk ?? true;
    },
    userId: () => (o.user === undefined ? 'user-1' : o.user),
    classKey: () => cls,
    now: () => now,
    note: e => events.push(e),
  });
  return {
    push,
    kv,
    calls,
    events,
    state,
    tick: (ms: number) => {
      now += ms;
    },
    setClass: (c: string | null) => {
      cls = c;
    },
  };
}

describe('the push data', () => {
  it('takes only our ids', () => {
    expect(parsePushData({ nid: NID, target: 'chapter', tid: '4s-m-ln' })).toEqual({
      notificationId: NID,
      target: 'chapter',
      targetId: '4s-m-ln',
    });
    expect(parsePushData({ nid: NID, target: 'home' })?.targetId).toBeNull();
    expect(parsePushData({ nid: NID, target: 'chapter' })).toBeNull();
    expect(parsePushData({ nid: NID, target: 'home', tid: 'x' })).toBeNull();
    expect(parsePushData({ nid: 'not-a-uuid', target: 'home' })).toBeNull();
    expect(parsePushData({ nid: NID, target: 'admin' })).toBeNull();
    expect(parsePushData({ nid: NID, target: 'exercise', tid: '../x y' })).toBeNull();
    expect(parsePushData(null)).toBeNull();
  });
});

describe('shouldOffer', () => {
  const fresh = { offers: 0, lastOfferAt: 0, finishedAtOffer: 0 };
  it('waits for his first finished exercise', () => {
    expect(shouldOffer(fresh, 0, 'undetermined', 0)).toBe(false);
    expect(shouldOffer(fresh, 1, 'undetermined', 0)).toBe(true);
  });
  it('never when the system has decided', () => {
    expect(shouldOffer(fresh, 3, 'granted', 0)).toBe(false);
    expect(shouldOffer(fresh, 3, 'denied', 0)).toBe(false);
  });
  it('once more after «Plus tard»: 7 days and another exercise', () => {
    const once = { offers: 1, lastOfferAt: 0, finishedAtOffer: 1 };
    expect(shouldOffer(once, 2, 'undetermined', OFFER_AGAIN_AFTER_MS - 1)).toBe(false);
    expect(shouldOffer(once, 1, 'undetermined', OFFER_AGAIN_AFTER_MS)).toBe(false);
    expect(shouldOffer(once, 2, 'undetermined', OFFER_AGAIN_AFTER_MS)).toBe(true);
    expect(shouldOffer({ ...once, offers: 2 }, 9, 'undetermined', 1e12)).toBe(false);
  });
});

describe('the sheet and the system question', () => {
  it('«Oui» asks the system once, then saves the token', async () => {
    const s = setup();
    expect(await s.push.wantsOffer(1)).toBe(true);
    s.push.offered(1);
    expect(await s.push.accept()).toBe('granted');
    expect(s.state.asked).toBe(1);
    expect(s.calls).toEqual([
      {
        fn: 'push_register',
        args: {
          p_token: 'fcm-token-000000000000000001',
          p_platform: 'android',
          p_class: '4s:mathematiques',
          p_allowed: true,
        },
      },
    ]);
    expect(s.events.map(e => ('action' in e ? e.action : e.t))).toEqual([
      'offer',
      'asked',
      'answered',
    ]);
    expect(await s.push.wantsOffer(5)).toBe(false);
  });
  it('«Plus tard» keeps the system question for later', async () => {
    const s = setup();
    s.push.offered(1);
    s.push.later();
    expect(s.state.asked).toBe(0);
    expect(await s.push.wantsOffer(1)).toBe(false);
    expect(JSON.parse(s.kv.getString(ASK_KEY)!).offers).toBe(1);
  });
});

describe('offerNow', () => {
  it('first time after one finished exercise, then not until 7 days and another one', async () => {
    const s = setup();
    let reads = 0;
    const finished = (n: number) => () => {
      reads += 1;
      return n;
    };
    expect(await s.push.offerNow(finished(0))).toBeNull();
    expect(await s.push.offerNow(finished(1))).toEqual({ first: true });
    expect(await s.push.offerNow(finished(2))).toBeNull();
    s.tick(OFFER_AGAIN_AFTER_MS);
    expect(await s.push.offerNow(finished(2))).toEqual({ first: false });
    s.tick(OFFER_AGAIN_AFTER_MS);
    expect(await s.push.offerNow(finished(9))).toBeNull();
    expect(reads).toBe(5);
    expect(s.events.filter(e => 'action' in e && e.action === 'offer')).toHaveLength(2);
  });
  it('never reads the count once the system has answered', async () => {
    const s = setup({ perm: 'denied' });
    const finished = jest.fn(() => 3);
    expect(await s.push.offerNow(finished)).toBeNull();
    expect(finished).not.toHaveBeenCalled();
  });
});

describe('register', () => {
  it('sends nothing before any permission', async () => {
    const s = setup();
    expect(await s.push.register()).toBe(false);
    expect(s.calls).toHaveLength(0);
  });
  it('once an hour, or at once when the class changes', async () => {
    const s = setup({ perm: 'granted' });
    await s.push.register();
    await s.push.register();
    expect(s.calls).toHaveLength(1);
    s.setClass('3s:sciences');
    await s.push.register();
    expect(s.calls).toHaveLength(2);
    expect(s.calls[1]!.args.p_class).toBe('3s:sciences');
    s.tick(REGISTER_EVERY_MS);
    await s.push.register();
    expect(s.calls).toHaveLength(3);
  });
  it('tells the server when he turned notifications off', async () => {
    const s = setup({ perm: 'granted' });
    await s.push.register();
    s.state.perm = 'denied';
    await s.push.register();
    expect(s.calls[1]!.args.p_allowed).toBe(false);
  });
  it('waits for a signed-in user', async () => {
    const s = setup({ perm: 'granted', user: null });
    expect(await s.push.register()).toBe(false);
    expect(s.calls).toHaveLength(0);
  });
  it('tries again when the server did not take it', async () => {
    const s = setup({ perm: 'granted', rpcOk: false });
    await s.push.register();
    await s.push.register();
    expect(s.calls).toHaveLength(2);
  });
});

describe('a tap', () => {
  it('logs notif_open with ids only and tells the server', async () => {
    const s = setup({ perm: 'granted' });
    const tap = s.push.tap({ nid: NID, target: 'exercise', tid: '4s-ln-ex1' });
    expect(tap).toEqual({ notificationId: NID, target: 'exercise', targetId: '4s-ln-ex1' });
    expect(s.events).toEqual([{ t: 'notif_open', notificationId: NID, target: 'exercise' }]);
    await new Promise(r => setTimeout(r, 0));
    expect(s.calls).toEqual([{ fn: 'push_opened', args: { p_notification: NID } }]);
  });
  it('a push that is not ours opens nothing', () => {
    const s = setup();
    expect(s.push.tap({ hello: 'x' })).toBeNull();
    expect(s.events).toHaveLength(0);
  });
  it('keeps the opened id when offline, sends it later', async () => {
    const s = setup({ perm: 'granted', rpcOk: false });
    s.push.tap({ nid: NID, target: 'home' });
    await new Promise(r => setTimeout(r, 0));
    expect(s.kv.getString('push.opened.v1')).toContain(NID);
  });
});

describe('the events fit the schema', () => {
  const base = {
    id: 'ev-1',
    ts: 1,
    sessionId: 'app-1',
    studentId: 'local-anon',
    exerciseId: 'app',
    contentVersion: 'app',
    questionId: 'app',
    stepId: 'app',
  };
  it('notif_open and notif_permission', () => {
    expect(
      EventSchema.safeParse({ ...base, t: 'notif_open', notificationId: NID, target: 'home' })
        .success,
    ).toBe(true);
    expect(
      EventSchema.safeParse({ ...base, t: 'notif_open', notificationId: 'x', target: 'home' })
        .success,
    ).toBe(false);
    expect(
      EventSchema.safeParse({ ...base, t: 'notif_permission', action: 'answered', granted: true })
        .success,
    ).toBe(true);
    expect(
      EventSchema.safeParse({ ...base, t: 'notif_permission', action: 'answered', token: 'x' })
        .success,
    ).toBe(false);
  });
});
