/**
 * The app's own events for the decision data (docs/EVENTS_PLAN.md §5.1):
 * open / front / background, the first open, a run that ended while in
 * front (killed or crashed), the screen shown, the class chosen, settings,
 * JavaScript errors. Written to the event store like every event; the
 * uploader sends them.
 *
 * Never throws and never waits: a problem here must not touch a screen.
 * One session per app run (`app-…`), questionId `app`.
 */
import { AppState } from 'react-native';

import type { KeyValueStore } from '../storage/kv';
import {
  EventSchema,
  ScreenNameSchema,
  type Event,
  type ScreenName,
} from '../telemetry/events';

/** A run "open" while in front; cleared on background (unclean exit check). */
export const RUN_KEY = 'app.run.v1';
export const FIRST_OPEN_KEY = 'app.firstOpen.v1';

/**
 * An event's own fields (checked against EventSchema when written: a wrong
 * one is dropped, never thrown). `exerciseId` and `stepId` default to `app`
 * and the action.
 */
export type AppDraft = { t: string; exerciseId?: string; stepId?: string } & Record<
  string,
  unknown
>;
type Draft = AppDraft;

export interface AppEventsDeps {
  /** Settings store (MMKV `tteclair`). */
  kv: KeyValueStore;
  sink: { append(events: readonly Event[]): void };
  now: () => number;
  newId: () => string;
}

export interface AppEvents {
  open(): void;
  foreground(): void;
  background(): void;
  /** A screen shown; the same screen again is not repeated. */
  screen(
    name: ScreenName,
    o?: { exerciseId?: string | null; part?: string | null; chapter?: string | null },
  ): void;
  /** The tabs: «Accueil» shows again the home stack's last screen. */
  tab(tab: 'home' | 'formulas' | 'bac' | 'mistakes'): void;
  /** A screen of the home stack (LessonScreen), remembered for the tab. */
  homeScreen(
    name: ScreenName,
    o?: { exerciseId?: string | null; part?: string | null; chapter?: string | null },
  ): void;
  record(draft: Draft): void;
  error(e: unknown, fatal: boolean): void;
  /** The app closes itself on purpose (night mode's restart): not an unclean exit. */
  closing(): void;
  lastScreen(): ScreenName | null;
}

/** A short, stable hash of a text (to count the same error message together without keeping it). */
export function shortHash(s: string): string {
  /* eslint-disable no-bitwise -- djb2: 32-bit integer arithmetic */
  let h = 5381;
  for (let i = 0; i < s.length; i += 1) {
    h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  }
  return (h >>> 0).toString(16).padStart(8, '0');
  /* eslint-enable no-bitwise */
}

/**
 * The error's signature: its class, a hash of its message, its first frame
 * in our code (file:line) or of the bundle (line:column in release builds).
 */
export function errorSignature(e: unknown): string {
  const err = e instanceof Error ? e : null;
  const name = (err?.name || typeof e).replace(/[^A-Za-z0-9_]/g, '').slice(0, 30) || 'Error';
  const message = err ? err.message : String(e);
  const lines = (err?.stack ?? '').split('\n');
  let frame = '';
  for (const l of lines) {
    const ours = /(?:^|[/(@\s])((?:src|App)[^\s():]*\.[jt]sx?):(\d+)/.exec(l);
    if (ours) {
      frame = `${ours[1]!.split('/').pop()}:${ours[2]}`;
      break;
    }
  }
  if (!frame) {
    const any = lines.map(l => /:(\d+):(\d+)\)?\s*$/.exec(l)).find(Boolean);
    if (any) {
      frame = `bundle:${any[1]}:${any[2]}`;
    }
  }
  return `${name}:${shortHash(message)}${frame ? `@${frame}` : ''}`.slice(0, 120);
}

export function createAppEvents(deps: AppEventsDeps): AppEvents {
  const session = `app-${deps.now().toString(36)}`;
  let shown: string | null = null;
  let last: ScreenName | null = null;
  let home: { name: ScreenName; o?: Parameters<AppEvents['screen']>[1] } | null = null;
  let frontSince = deps.now();

  const record = (draft: Draft) => {
    try {
      const { exerciseId, stepId, ...rest } = draft;
      const r = EventSchema.safeParse({
        ...rest,
        id: deps.newId(),
        ts: deps.now(),
        sessionId: session,
        studentId: 'local-anon',
        exerciseId: exerciseId || 'app',
        contentVersion: 'app',
        questionId: 'app',
        stepId:
          stepId ||
          (typeof rest.action === 'string' ? rest.action : rest.t),
      });
      if (r.success) {
        deps.sink.append([r.data]);
      }
    } catch {
      // Never in the way.
    }
  };
  const setRun = (open: boolean) => {
    try {
      deps.kv.set(RUN_KEY, JSON.stringify({ open, screen: last }));
    } catch {
      // The next start may miss an unclean exit: no harm.
    }
  };
  const screen: AppEvents['screen'] = (name, o) => {
    const key = `${name}|${o?.exerciseId ?? ''}|${o?.part ?? ''}|${o?.chapter ?? ''}`;
    if (key === shown) {
      return;
    }
    shown = key;
    last = name;
    record({
      t: 'screen',
      name,
      stepId: name,
      ...(o?.exerciseId && { exerciseId: o.exerciseId }),
      ...(o?.part && { part: o.part.slice(0, 40) }),
      ...(o?.chapter && { chapter: o.chapter.slice(0, 80) }),
    });
    setRun(AppState.currentState !== 'background');
  };

  return {
    open() {
      try {
        const raw = deps.kv.getString(RUN_KEY);
        const prev = raw ? (JSON.parse(raw) as { open?: unknown; screen?: unknown }) : null;
        if (prev?.open === true) {
          const s = ScreenNameSchema.safeParse(prev.screen);
          record({
            t: 'app',
            action: 'unclean_exit',
            ...(s.success && { lastScreen: s.data }),
          });
        }
      } catch {
        // A damaged record: no unclean exit noted.
      }
      try {
        if (deps.kv.getString(FIRST_OPEN_KEY) === undefined) {
          deps.kv.set(FIRST_OPEN_KEY, String(deps.now()));
          record({ t: 'app', action: 'first_open' });
        }
      } catch {
        // Not noted.
      }
      frontSince = deps.now();
      record({ t: 'app', action: 'open' });
      setRun(true);
    },
    foreground() {
      frontSince = deps.now();
      record({ t: 'app', action: 'foreground' });
      setRun(true);
    },
    background() {
      record({
        t: 'app',
        action: 'background',
        ms: Math.max(0, deps.now() - frontSince),
        ...(last && { lastScreen: last }),
      });
      setRun(false);
    },
    screen,
    tab(tab) {
      if (tab === 'home') {
        if (home) {
          screen(home.name, home.o);
        }
        return;
      }
      screen(tab);
    },
    homeScreen(name, o) {
      home = { name, ...(o && { o }) };
      screen(name, o);
    },
    record,
    error(e, fatal) {
      record({
        t: 'app_error',
        kind: fatal ? 'fatal' : 'js',
        sig: errorSignature(e),
        ...(last && { where: last }),
      });
      if (fatal) {
        setRun(false); // the exit is counted by this error, not again at the next start
      }
    },
    closing() {
      setRun(false);
    },
    lastScreen: () => last,
  };
}
