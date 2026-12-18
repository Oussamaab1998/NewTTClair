/**
 * The app's one push wiring (docs/PUSH_PLAN.md §4): the Firebase module, the
 * Supabase functions, the settings store, the decision events. Started once
 * by MainTabs (`startPush`); the tabs listen for taps (`onPushTap`).
 */
import { AppState, Settings } from 'react-native';

import { classKey as classKeyOf } from '../account/state';
import { noteAppEvent } from '../app/appEventsLive';
import { appDoneRecord } from '../app/appDoneRecord';
import { appEventStore } from '../app/appEventStore';
import { CATALOG, summaryOf } from '../app/exercises';
import { loadStudentClass, onStudentClassChange } from '../app/screens/chapters/studentClass';
import { currentUserId, onUserIdChange, supabaseClient } from '../backend';
import { doneParts, partKey } from '../state/doneParts';
import { appStore } from '../storage/appStore';
import type { PushTap } from './data';
import { nativePush } from './native';
import { createPush, type Push } from './push';

let live: Push | null = null;
let started = false;
const listeners = new Set<(tap: PushTap) => void>();
let pending: PushTap | null = null;

export function appPush(): Push {
  live ??= createPush({
    native: nativePush(),
    kv: appStore(),
    rpc: async (fn, args) => {
      const client = supabaseClient();
      if (!client) {
        return false;
      }
      const { data, error } = await client.rpc(fn, args);
      return !error && (data as { ok?: unknown } | null)?.ok === true;
    },
    userId: currentUserId,
    classKey: () => {
      const cls = loadStudentClass(appStore());
      return cls ? classKeyOf(cls) : null;
    },
    now: () => Date.now(),
    note: e => noteAppEvent(e),
  });
  return live;
}

function emit(tap: PushTap) {
  if (listeners.size === 0) {
    pending = tap;
    return;
  }
  for (const fn of listeners) {
    fn(tap);
  }
}

/** A tapped push to open; a tap that came before the listener is given at once. */
export function onPushTap(fn: (tap: PushTap) => void): () => void {
  listeners.add(fn);
  if (pending) {
    const tap = pending;
    pending = null;
    fn(tap);
  }
  return () => {
    listeners.delete(fn);
  };
}

/**
 * Debug builds only: `-devPushAsk on` counts one finished exercise, so the
 * push sheet shows on the simulator without playing a whole exercise.
 */
function devFinished(): number {
  if (!__DEV__) {
    return 0;
  }
  try {
    return Settings.get('devPushAsk') === 'on' ? 1 : 0;
  } catch {
    return 0; // no native Settings module (Jest)
  }
}

/** His exercises finished to the end (every question done). */
export function finishedExercises(): number {
  const dev = devFinished();
  if (dev > 0) {
    return dev;
  }
  try {
    const done = doneParts(appEventStore().load(), appDoneRecord());
    let n = 0;
    for (const e of CATALOG) {
      const s = summaryOf(e);
      if (s.ok && s.parts.length > 0 && s.parts.every(p => done.has(partKey(e.id, p)))) {
        n += 1;
      }
    }
    return n;
  } catch {
    return 0;
  }
}

/** Once (MainTabs). Never throws; without the native module it does nothing. */
export function startPush(): void {
  if (started) {
    return;
  }
  started = true;
  try {
    const native = nativePush();
    if (!native) {
      return;
    }
    const push = appPush();
    const tapped = (data: unknown) => {
      const tap = push.tap(data);
      if (tap) {
        emit(tap);
      }
    };
    native
      .initialTap()
      .then(t => t && tapped(t.data))
      .catch(() => {});
    native.onTap(t => tapped(t.data));
    native.onTokenRefresh(() => {
      push.register(true).catch(() => {});
    });
    const again = () => {
      push.register().catch(() => {});
      push.flushOpened().catch(() => {});
    };
    again();
    AppState.addEventListener('change', s => {
      if (s === 'active') {
        again();
      }
    });
    onUserIdChange(id => {
      if (id) {
        push.register(true).catch(() => {});
        push.flushOpened().catch(() => {});
      }
    });
    onStudentClassChange(() => {
      push.register().catch(() => {});
    });
  } catch {
    // No pushes this run; the app is unchanged.
  }
}
