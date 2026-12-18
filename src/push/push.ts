/**
 * Push notifications on the phone (docs/PUSH_PLAN.md §4), without React and
 * without the native module (both injected), so Jest can drive it:
 *
 *   - `register()`: saves this phone's token with his class through
 *     `push_register` (guests too), at most once an hour unless the token,
 *     the user, the class or the permission changed;
 *   - `offer…` / `answer…`: the permission question comes after his first
 *     finished exercise (never at first launch), at most twice;
 *   - `tap()`: a tapped push → event `notif_open`, `push_opened` on the
 *     server, then the app opens its target (listeners).
 *
 * Every function here is quiet: a failure only means no push this time.
 */
import type { KeyValueStore } from '../storage/kv';
import { parsePushData, type PushTap } from './data';
import type { NativePush, PushPermission } from './native';

export const REG_KEY = 'push.reg.v1';
export const ASK_KEY = 'push.ask.v1';
export const OPENED_KEY = 'push.opened.v1';

/** Again to the server at most this often (its `last_open_at`, «stopped 14 days»). */
export const REGISTER_EVERY_MS = 60 * 60 * 1000;
/** «Plus tard»: the sheet comes back once, after 7 days and another finished exercise. */
export const OFFER_AGAIN_AFTER_MS = 7 * 24 * 60 * 60 * 1000;
export const MAX_OFFERS = 2;

export type Rpc = (
  fn: 'push_register' | 'push_opened',
  args: Record<string, unknown>,
) => Promise<boolean>;

export type PushEvent =
  | { t: 'notif_permission'; action: 'offer' | 'later' | 'asked' | 'answered'; granted?: boolean }
  | { t: 'notif_open'; notificationId: string; target: PushTap['target'] };

export interface PushDeps {
  native: NativePush | null;
  kv: KeyValueStore;
  rpc: Rpc;
  userId: () => string | null;
  /** His class key (`4s:mathematiques`), or null before the onboarding. */
  classKey: () => string | null;
  now: () => number;
  note: (e: PushEvent) => void;
}

interface RegState {
  token: string;
  userId: string;
  classKey: string | null;
  allowed: boolean;
  at: number;
}

export interface AskState {
  /** How many times the sheet was shown. */
  offers: number;
  lastOfferAt: number;
  /** His finished exercises when it was last shown. */
  finishedAtOffer: number;
  /** The system's answer, once asked. */
  answer?: 'granted' | 'denied';
}

const read = <T>(kv: KeyValueStore, key: string): T | null => {
  try {
    const s = kv.getString(key);
    return s ? (JSON.parse(s) as T) : null;
  } catch {
    return null;
  }
};
const write = (kv: KeyValueStore, key: string, v: unknown) => {
  try {
    kv.set(key, JSON.stringify(v));
  } catch {
    // A full store: asked again next time.
  }
};

export function askState(kv: KeyValueStore): AskState {
  return read<AskState>(kv, ASK_KEY) ?? { offers: 0, lastOfferAt: 0, finishedAtOffer: 0 };
}

/**
 * Should the sheet show now? Only while the system has not decided
 * (`undetermined`): after his first finished exercise, and once more after
 * «Plus tard» when 7 days passed and he finished another one.
 */
export function shouldOffer(
  s: AskState,
  finished: number,
  permission: PushPermission,
  now: number,
): boolean {
  if (permission !== 'undetermined' || s.answer || finished < 1 || s.offers >= MAX_OFFERS) {
    return false;
  }
  if (s.offers === 0) {
    return true;
  }
  return finished > s.finishedAtOffer && now - s.lastOfferAt >= OFFER_AGAIN_AFTER_MS;
}

export interface Push {
  register(force?: boolean): Promise<boolean>;
  /** Whether to show the sheet now (and the system has not decided yet). */
  wantsOffer(finished: number): Promise<boolean>;
  /** The sheet was shown. */
  offered(finished: number): void;
  /**
   * Show the sheet now? Yes: it is counted as shown (`offered`) and `first`
   * says whether it is the first time. `finished` is read only when the phone
   * can get pushes and the system has not decided yet.
   */
  offerNow(finished: () => number): Promise<{ first: boolean } | null>;
  /** «Plus tard». */
  later(): void;
  /** «Oui, préviens-moi»: the system question, then the token. */
  accept(): Promise<PushPermission>;
  /** A tapped push (raw data from the native module). Null: not ours. */
  tap(data: unknown): PushTap | null;
  /** Sends the `push_opened` the server has not taken yet. */
  flushOpened(): Promise<void>;
}

export function createPush(deps: PushDeps): Push {
  const { kv, native } = deps;

  const permission = async (): Promise<PushPermission> => {
    try {
      return native ? await native.permission() : 'denied';
    } catch {
      return 'denied';
    }
  };

  const register = async (force = false): Promise<boolean> => {
    if (!native) {
      return false;
    }
    try {
      const user = deps.userId();
      if (!user) {
        return false;
      }
      const allowed = (await permission()) === 'granted';
      const before = read<RegState>(kv, REG_KEY);
      // No permission ever given and nothing saved: nothing to tell the server.
      if (!allowed && !before) {
        return false;
      }
      const token = await native.token();
      if (!token) {
        return false;
      }
      const next: RegState = {
        token,
        userId: user,
        classKey: deps.classKey(),
        allowed,
        at: deps.now(),
      };
      const same =
        before !== null &&
        before.token === next.token &&
        before.userId === next.userId &&
        before.classKey === next.classKey &&
        before.allowed === next.allowed &&
        next.at - before.at < REGISTER_EVERY_MS;
      if (same && !force) {
        return true;
      }
      const ok = await deps.rpc('push_register', {
        p_token: token,
        p_platform: native.platform,
        p_class: next.classKey,
        p_allowed: allowed,
      });
      if (ok) {
        write(kv, REG_KEY, next);
      }
      return ok;
    } catch {
      return false;
    }
  };

  const flushOpened = async () => {
    const ids = read<string[]>(kv, OPENED_KEY) ?? [];
    if (ids.length === 0 || !deps.userId()) {
      return;
    }
    const left: string[] = [];
    for (const id of ids) {
      try {
        if (!(await deps.rpc('push_opened', { p_notification: id }))) {
          left.push(id);
        }
      } catch {
        left.push(id);
      }
    }
    write(kv, OPENED_KEY, left.slice(-20));
  };

  const offered = (finished: number) => {
    const s = askState(kv);
    write(kv, ASK_KEY, {
      ...s,
      offers: s.offers + 1,
      lastOfferAt: deps.now(),
      finishedAtOffer: finished,
    });
    deps.note({ t: 'notif_permission', action: 'offer' });
  };

  return {
    register,
    async wantsOffer(finished) {
      if (!native) {
        return false;
      }
      return shouldOffer(askState(kv), finished, await permission(), deps.now());
    },
    offered,
    async offerNow(finished) {
      if (!native || (await permission()) !== 'undetermined') {
        return null;
      }
      const n = finished();
      const s = askState(kv);
      if (!shouldOffer(s, n, 'undetermined', deps.now())) {
        return null;
      }
      offered(n);
      return { first: s.offers === 0 };
    },
    later() {
      deps.note({ t: 'notif_permission', action: 'later' });
    },
    async accept() {
      if (!native) {
        return 'denied';
      }
      deps.note({ t: 'notif_permission', action: 'asked' });
      let answer: PushPermission;
      try {
        answer = await native.requestPermission();
      } catch {
        answer = 'denied';
      }
      const granted = answer === 'granted';
      write(kv, ASK_KEY, { ...askState(kv), answer: granted ? 'granted' : 'denied' });
      deps.note({ t: 'notif_permission', action: 'answered', granted });
      if (granted) {
        await register(true);
      }
      return answer;
    },
    tap(data) {
      const tap = parsePushData(data);
      if (!tap) {
        return null;
      }
      deps.note({ t: 'notif_open', notificationId: tap.notificationId, target: tap.target });
      const ids = read<string[]>(kv, OPENED_KEY) ?? [];
      if (!ids.includes(tap.notificationId)) {
        write(kv, OPENED_KEY, [...ids, tap.notificationId].slice(-20));
      }
      flushOpened().catch(() => {});
      return tap;
    },
    flushOpened,
  };
}
