/**
 * Debug builds only (via src/app/dev/index.ts): launch arguments for checks
 * without tap automation.
 *   -devMode on        dev mode on at start, for that run (README "Test mode")
 *   -devTab analyse    dev tools on, open this tab (lesson|demo|proba|analyse|bidi)
 *   -devComponent X    dev tools on, open the demo tab holding component X,
 *                      showing only X's demo cases (screenshots);
 *                      X#n shows only X's n-th case (from 0)
 *   -devScroll 600     demo screens and the exam paper screen start scrolled
 *                      by this many points
 *   -devPart A1        the lesson opens on this part (1b, 2a, A1), in normal mode
 *   -devActions notSure  the opened lesson plays these actions at start
 *                      (comma-separated), e.g. a deep dive in the real lesson
 *   -devActions answerAll  the opened part is played to its done line with the
 *                      content's right answers (a real stored part_done)
 *   -devUntil sum      with answerAll: stop when this main step's card is open
 *                      (screenshots of a card mid-part, e.g. 2.a's sum)
 *   -devThen type:720,notSure  once answerAll stopped at -devUntil: type this
 *                      value on the open card / open «ما نعرفش» (comma-separated);
 *                      `line:10*9*8=720` writes a line on a method frame
 *   -devDemo paperSheet  the opened lesson starts with «الورقة» open
 *   -devReset bac2022c-ex4  "start from scratch" for this exercise at launch
 *                      (the real reset: an exercise_reset event, its done
 *                      marks cleared, the lesson board's saved questions and
 *                      resume points removed; other exercises untouched)
 *   -devDemo methodSheet  the opened method lesson starts with the route sheet open
 *   -devDemo resetDialog  the picker starts with exercise 4's reset dialog open
 *   -devPaperScreen bac2022c-ex4  the exam paper screen of this exercise
 *                      opens at launch (normal mode)
 *   -devPaper grid     the paper behind the feed, picker and «الورقة» sheet
 *                      (flat | grid | ruled) instead of theme.layout.paperStyle
 *   -devDemo cardMenu  the Composants tab opens with a question card's "⋯"
 *                      menu shown (screenshots of the open sheet)
 *   -devDemo longPressMenu | longPressMenuPlain  the tutor long-press menu
 *                      open, with / without its trust label and Report
 *   -devBench events   time 1,000 single-event appends + a reload in a
 *                      throwaway MMKV instance (deleted afterwards)
 *   -aiEveryMistake on  the AI tutor pilot flag on for this run (D22)
 *   -devLlm fake|fakeSlow  a scripted, free AI planner instead of the live
 *                      one (trace panel, provisional answer, fallback)
 *   -devScript real1b  the real 1.b session, played live (rules only with -devLlm off)
 *   -devStopAt walkthrough|walkthroughDone|fresh  where -devScript pauses
 *   -devLlm off        no AI client at all: rules only, never a model call
 *                      (screenshots of rules-only rounds)
 *   -devTutorMode hybrid|ai|old  which lesson leads a tutored question: the
 *                      lesson board (default), the AI-led chat, or the old
 *                      lesson (src/config/tutorMode.ts)
 *   -devMover slow     the lesson board's AI side waits about 5 s, then gives
 *                      no move: the waiting state, then the prepared reply
 *                      (no model call, nothing spent; src/hybrid/live.ts)
 *   -devTeacher canned  the teacher's screen answers every question with
 *                      its fixed, checked example after a moment (no model
 *                      call, nothing spent; src/ai/teacher/canned.ts)
 *   -devHelp canned|slow|off  «Demande au prof» under the help levels
 *                      (D110): a fixed, checked answer at once or after
 *                      4 s (the wait), no model call; `off` hides the
 *                      buttons (src/ai/help/canned.ts)
 *   -devHybridActs "start,dontKnow,dontKnow,line:(2/3)*(1/4)=1/6,back"
 *                      the lesson board plays these acts once it is open, one
 *                      per answer, through the path its buttons use: `start`
 *                      («نبداو» on the trip), `dontKnow`, `line:<raw>`,
 *                      `choice:<optionId>`, `back` («نرجعو للسؤال» on a small
 *                      example), and `sheet:exercise|road|found` to open that
 *                      sheet (screenshots without tap automation)
 *   -devErrors seed|open  «Mes erreurs» holds 11 errors on the 4 exercises
 *                      (the log is replaced); `open` also opens it at launch
 *                      (src/mistakes/seed.ts)
 *   -devAccount guest|full|reset  the account on this phone at launch (the
 *                      lock is on in debug builds, on the fake server):
 *                      `guest` signs out here (3 open exercises); `full`
 *                      writes a full access until 31 July 2027 with a fake
 *                      session (everything open: screenshot passes of
 *                      locked exercises); `reset` clears the kept account
 *                      and the fake server (its codes are good again)
 *   -devAccountScreen code|create|signin|forgot|profile  this account
 *                      screen opens at launch (screenshots)
 *   -devAccountServer fake|supabase  the account server: Supabase by
 *                      default, the fake one with `-devAccount full|guest`
 *                      (docs/BACKEND_PLAN.md §6.12, accounts)
 */
import { Settings } from 'react-native';

import { FAKE_SERVER_KEY } from '../../account/fakeService';
import { maskIdentifier } from '../../account/identifier';
import {
  ACCOUNT_KEY,
  loadAccount,
  saveAccount,
  signedIn,
  signedOut,
} from '../../account/state';
import type { KeyValueStore } from '../../storage/kv';
import { isTutorMode, type TutorMode } from '../../config/tutorMode';
import type { Mover } from '../../hybrid/mover';
import { appStore } from '../../storage/appStore';
import { createKvEventStore } from '../../telemetry/eventStore';
import type { Event } from '../../telemetry/events';
import { scenarioLog } from './scenario';
import type { WarmupAct } from '../../warmup/warmup';

const arg = (name: string): unknown => {
  try {
    return Settings.get(name);
  } catch {
    return undefined; // no native Settings module (Jest)
  }
};

export const devModeAtLaunch = () => String(arg('devMode')) === 'on';
export const aiEveryMistakeAtLaunch = () =>
  String(arg('aiEveryMistake')) === 'on';
/** `-devLlm fake|fakeSlow|off`: known names only. */
export const devLlmAtLaunch = (): 'fake' | 'fakeSlow' | 'off' | null => {
  const v = String(arg('devLlm'));
  return v === 'fake' || v === 'fakeSlow' || v === 'off' ? v : null;
};

const stringArg = (name: string): string | null => {
  const v = arg(name);
  return typeof v === 'string' && v.length > 0 ? v : null;
};
export const devTabAtLaunch = () => stringArg('devTab');
/**
 * `-devVoiceFile /path/line.aiff`: «Dis ta ligne» reads this audio file
 * instead of the microphone (simulator checks: `say -v Thomas -o …`).
 */
export const devVoiceFileAtLaunch = () => stringArg('devVoiceFile');
/** `-devVoice server`: allow the recognizer's server (a simulator without on-device French). */
export const devVoiceServerAtLaunch = () => stringArg('devVoice') === 'server';
/** `-devVoiceHints off`: no exercise hints for the recognizer (measurements). */
export const devVoiceNoHintsAtLaunch = () =>
  stringArg('devVoiceHints') === 'off';
/**
 * `-devOnboarding on|off`: the onboarding even when it was done (on), or never
 * (off: screenshot passes of the other screens on a fresh install).
 */
export const devOnboardingAtLaunch = (): 'on' | 'off' | null => {
  const v = stringArg('devOnboarding');
  return v === 'on' || v === 'off' ? v : null;
};
/**
 * `-devContent remote`: the Bac Mathématiques lessons are taken only from a
 * download, never from the app's files (docs/BACKEND_PLAN.md §6.10).
 */
export const devContentAtLaunch = (): 'remote' | null =>
  stringArg('devContent') === 'remote' ? 'remote' : null;
/**
 * `-devContentUrl http://localhost:8765`: download lesson packages from here
 * instead of the Supabase project (`npm run content:pack` writes them).
 */
export const devContentUrlAtLaunch = () => stringArg('devContentUrl');
/**
 * `-devBackend off|unreachable`: no Supabase client at all (off), or one whose
 * server never answers (unreachable: the guest's offline path, retries).
 * docs/BACKEND_PLAN.md §6.12.
 */
export const devBackendAtLaunch = (): 'off' | 'unreachable' | null => {
  const v = stringArg('devBackend');
  return v === 'off' || v === 'unreachable' ? v : null;
};
/** `-devSplash off`: no launch splash (screenshot passes start on the app at once). */
export const devSplashOffAtLaunch = () => stringArg('devSplash') === 'off';
/** `-devLesson old`: the scripted lesson instead of the AI tutor (comparison, screenshots). */
export const devOldLessonAtLaunch = () => String(arg('devLesson')) === 'old';
/** `-devTutorMode hybrid|ai|old`: known names only; anything else is ignored. */
export const devTutorModeAtLaunch = (): TutorMode | null => {
  const v = stringArg('devTutorMode');
  return isTutorMode(v) ? v : null;
};
export const devComponentAtLaunch = () => stringArg('devComponent');
export const devPartAtLaunch = () => stringArg('devPart');
export const devDemoAtLaunch = () => stringArg('devDemo');
export const devUntilAtLaunch = () => stringArg('devUntil');
export type DevThen =
  | { type: 'type'; raw: string }
  /** A written line of a method frame (`line:10*9*8/(3*2*1)=120`). */
  | { type: 'line'; raw: string }
  | { type: 'notSure' };
/** `-devThen type:720,notSure`: known forms only; anything else is ignored. */
export const devThenAtLaunch = (): DevThen[] =>
  (stringArg('devThen') ?? '').split(',').flatMap((a): DevThen[] => {
    const t = a.trim();
    if (t === 'notSure') {
      return [{ type: 'notSure' }];
    }
    return t.startsWith('type:') && t.length > 5
      ? [{ type: 'type', raw: t.slice(5) }]
      : t.startsWith('line:') && t.length > 5
      ? [{ type: 'line', raw: t.slice(5) }]
      : [];
  });
/** `-devScript real1b` (screenshots): the real 1.b session played live by the scripted student. */
export const devScriptAtLaunch = (): 'real1b' | null =>
  stringArg('devScript') === 'real1b' ? 'real1b' : null;
/** `-devStopAt walkthrough|walkthroughDone|fresh`: where `-devScript` pauses. */
export const devStopAtLaunch = ():
  | 'walkthrough'
  | 'walkthroughDone'
  | 'fresh'
  | null => {
  const v = stringArg('devStopAt');
  return v === 'walkthrough' || v === 'walkthroughDone' || v === 'fresh'
    ? v
    : null;
};
/** `-devLongPress blockId:mode` (screenshots): that tutor block's ask, as a long-press would send it. */
export const devLongPressAtLaunch = (): {
  blockId: string;
  mode: 'explain' | 'why' | 'example';
} | null => {
  const [blockId, mode] = (stringArg('devLongPress') ?? '').split(':');
  return blockId && (mode === 'explain' || mode === 'why' || mode === 'example')
    ? { blockId, mode }
    : null;
};
export const devPaperScreenAtLaunch = () => stringArg('devPaperScreen');
/** `-devHelpLayout chips|choice`: the help layout under the active question (screenshots). */
export const devHelpLayoutAtLaunch = (): 'chips' | 'choice' | null => {
  const v = stringArg('devHelpLayout');
  return v === 'chips' || v === 'choice' ? v : null;
};
/** `-devHelpChoiceOpen on`: the «ما نعرفش» choice starts open (screenshots). */
export const devHelpChoiceOpenAtLaunch = () =>
  String(arg('devHelpChoiceOpen')) === 'on';
/** `-devScrollEnd on`: the lesson feed stays at its end (screenshots of the footer). */
export const devScrollEndAtLaunch = () => String(arg('devScrollEnd')) === 'on';
/** `-devWidth 360`: clamps the lesson column (screenshots of a narrow phone; not a real device). */
export const devWidthAtLaunch = (): number | null => {
  const v = Number(arg('devWidth'));
  return Number.isFinite(v) && v >= 280 && v <= 600 ? v : null;
};
export const devResetAtLaunch = () => stringArg('devReset');
/** `-devErrors seed|open`: «Mes erreurs» seeded (and opened at launch). */
export const devErrorsAtLaunch = (): 'seed' | 'open' | null => {
  const v = stringArg('devErrors');
  return v === 'seed' || v === 'open' ? v : null;
};
/** `-devAccount guest|full|reset`: known names only; anything else is ignored. */
export const devAccountAtLaunch = (): 'guest' | 'full' | 'reset' | null => {
  const v = stringArg('devAccount');
  return v === 'guest' || v === 'full' || v === 'reset' ? v : null;
};
const ACCOUNT_SCREENS = [
  'code',
  'create',
  'signin',
  'forgot',
  'profile',
] as const;
/** `-devAccountScreen code|create|signin|forgot|profile`: known names only. */
export const devAccountScreenAtLaunch = ():
  | (typeof ACCOUNT_SCREENS)[number]
  | null => {
  const v = stringArg('devAccountScreen');
  return ACCOUNT_SCREENS.find(s => s === v) ?? null;
};
/**
 * `-devAccountServer fake|supabase`: which account server the debug app
 * talks to. Default: Supabase (the real one, docs/BACKEND_PLAN.md §2), but
 * the fake server (its codes in clear, src/account/fakeService.ts) when
 * `-devAccount full|guest` sets the phone's account by hand, as screenshot
 * passes do: Supabase would not know that made-up account and sign it out.
 */
export const devAccountServerAtLaunch = (): 'fake' | 'supabase' => {
  const v = stringArg('devAccountServer');
  if (v === 'fake' || v === 'supabase') {
    return v;
  }
  const account = devAccountAtLaunch();
  return account === 'full' || account === 'guest' ? 'fake' : 'supabase';
};
/** End of the dev full access: 31 July 2027, as the fake server's codes. */
const DEV_FULL_UNTIL = new Date(2027, 6, 31, 23, 59, 59).getTime();
/**
 * `-devAccount` applied to the store, before the account provider reads it
 * (App, debug builds only).
 */
export function applyDevAccountAtLaunch(store: KeyValueStore): void {
  const what = devAccountAtLaunch();
  if (what === 'reset') {
    store.remove(ACCOUNT_KEY);
    store.remove(FAKE_SERVER_KEY);
  } else if (what === 'guest') {
    saveAccount(store, signedOut(loadAccount(store)));
  } else if (what === 'full') {
    saveAccount(
      store,
      signedIn(
        loadAccount(store),
        {
          uid: 'dev-full',
          kind: 'email',
          display: maskIdentifier({ kind: 'email', email: 'dev@example.com' }),
        },
        { plan: 'full', validUntil: DEV_FULL_UNTIL },
      ),
    );
  }
}
/**
 * `-devExplain fr|ar`: the explanations' language at launch, as if he chose
 * it (D114). This shell cannot tap the board's «Derja | FR» chip, so it is
 * needed to screenshot «Français simple».
 */
export const devExplainAtLaunch = (): 'fr' | 'ar' | null => {
  const v = stringArg('devExplain');
  return v === 'fr' || v === 'ar' ? v : null;
};
/** `-devWarmup off`: the exercise opens without its warm-up (screenshots of the board). */
export const devWarmupAtLaunch = (): 'off' | null =>
  stringArg('devWarmup') === 'off' ? 'off' : null;
/**
 * `-devWarmupActs "line:C(4,2)=6,dontKnow,pick:k_one,skip"`: acts played on
 * the warm-up at once (screenshots; this shell cannot tap the simulator).
 */
export const devWarmupActsAtLaunch = (): WarmupAct[] | null => {
  const v = stringArg('devWarmupActs');
  if (!v) {
    return null;
  }
  const acts: WarmupAct[] = [];
  // Split on commas outside brackets (C(4,2) keeps its comma).
  let depth = 0;
  let cur = '';
  const parts: string[] = [];
  for (const ch of v) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ',' && depth === 0) {
      parts.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  parts.push(cur);
  for (const part of parts.map(x => x.trim()).filter(Boolean)) {
    if (part === 'dontKnow') acts.push({ kind: 'dont_know' });
    else if (part === 'skip') acts.push({ kind: 'skip' });
    else if (part.startsWith('line:'))
      acts.push({ kind: 'line', raw: part.slice(5) });
    else if (part.startsWith('pick:'))
      acts.push({ kind: 'pick', cardId: part.slice(5) });
  }
  return acts.length > 0 ? acts : null;
};
/** `-devMarkDone <exerciseId>/<questionId>`: mark a question done (testing the next one). */
export const devMarkDoneAtLaunch = () => stringArg('devMarkDone');
/** `-devPaper flat|grid|ruled`: known names only; anything else is ignored. */
export const devPaperAtLaunch = (): 'flat' | 'grid' | 'ruled' | null => {
  const v = stringArg('devPaper');
  return v === 'flat' || v === 'grid' || v === 'ruled' ? v : null;
};
type DevAction =
  | 'notSure'
  | 'answerAll'
  | 'wrong'
  | 'declineOffer'
  | 'acceptOffer'
  | 'back';
/** `-devActions notSure|answerAll[,…]`: known names only; anything else is ignored. */
export const devActionsAtLaunch = (): DevAction[] =>
  (stringArg('devActions') ?? '')
    .split(',')
    .map(a => a.trim())
    .filter(
      (a): a is DevAction =>
        a === 'notSure' ||
        a === 'answerAll' ||
        a === 'wrong' ||
        a === 'declineOffer' ||
        a === 'acceptOffer' ||
        a === 'back',
    );
export const devScrollAtLaunch = (): number => {
  const v = Number(arg('devScroll'));
  return Number.isFinite(v) && v > 0 ? v : 0;
};

/** One act the lesson board plays at launch (`-devHybridActs`). */
export type DevHybridAct =
  | { type: 'start' }
  | { type: 'dontKnow' }
  | { type: 'back' }
  | { type: 'line'; raw: string }
  | { type: 'choice'; optionId: string }
  | { type: 'sheet'; tab: 'exercise' | 'road' | 'found' };

/** A comma starts a new act only before a known token (a line keeps its own commas: `C(10,3)`, `0,5`). */
const HYBRID_ACT_BREAK = /,(?=\s*(?:start|dontKnow|back|line:|choice:|sheet:))/;

/** `start,dontKnow,line:10*9*8=720,sheet:road`: known forms only; anything else is ignored. */
export function parseDevHybridActs(value: string | null): DevHybridAct[] {
  return (
    (value ?? '')
      .split(HYBRID_ACT_BREAK)
      .map(a => a.trim())
      // Only a line holds commas of its own.
      .flatMap(a => (a.startsWith('line:') ? [a] : a.split(',')))
      .flatMap((a): DevHybridAct[] => {
        const t = a.trim();
        if (t === 'start' || t === 'dontKnow' || t === 'back') {
          return [{ type: t }];
        }
        if (t.startsWith('line:') && t.length > 5) {
          return [{ type: 'line', raw: t.slice(5).trim() }];
        }
        if (t.startsWith('choice:') && t.length > 7) {
          return [{ type: 'choice', optionId: t.slice(7).trim() }];
        }
        const tab = t.startsWith('sheet:') ? t.slice(6).trim() : null;
        return tab === 'exercise' || tab === 'road' || tab === 'found'
          ? [{ type: 'sheet', tab }]
          : [];
      })
  );
}

/** `-devHybridActs …`: the acts the lesson board plays once it is open. */
export const devHybridActsAtLaunch = (): DevHybridAct[] =>
  parseDevHybridActs(stringArg('devHybridActs'));

/** How long the `-devMover slow` stand-in waits. */
export const SLOW_MOVER_MS = 5_000;

/**
 * A free stand-in for the lesson board's AI side: waits `ms` (or until the
 * screen aborts), then gives no move, so the prepared reply is shown.
 */
export function slowMover(ms = SLOW_MOVER_MS): Mover {
  return (_ctx, _req, signal) =>
    new Promise(resolve => {
      if (signal?.aborted) {
        resolve(null);
        return;
      }
      const done = () => {
        clearTimeout(timer);
        signal?.removeEventListener('abort', done);
        resolve(null);
      };
      const timer = setTimeout(done, ms);
      signal?.addEventListener('abort', done);
    });
}

/** `-devMover slow`: the slow stand-in (src/hybrid/live.ts); anything else is ignored. */
export const devMoverAtLaunch = (): Mover | null =>
  stringArg('devMover') === 'slow' ? slowMover() : null;

/** `-devTeacher canned`: the teacher's free stand-in (src/ai/teacher); anything else is ignored. */
export const devTeacherAtLaunch = (): 'canned' | null =>
  stringArg('devTeacher') === 'canned' ? 'canned' : null;

/**
 * `-devHelp canned|slow|off` (D110): «Demande au prof» answers with a fixed
 * answer at once (`canned`) or after a few seconds (`slow`, the wait),
 * never calling; `off` hides the buttons.
 */
export const devHelpAtLaunch = (): 'canned' | 'slow' | 'off' | null => {
  const v = stringArg('devHelp');
  return v === 'canned' || v === 'slow' || v === 'off' ? v : null;
};

/**
 * `-devAi server`: the AI goes through our Supabase function, as in a
 * release build (docs/BACKEND_PLAN.md §6.12); default: the local key.
 */
export const devAiAtLaunch = (): 'server' | null =>
  stringArg('devAi') === 'server' ? 'server' : null;

export function runDevBench() {
  if (arg('devBench') !== 'events') {
    return;
  }
  const kv = appStore('tteclair-bench');
  const store = createKvEventStore(kv);
  store.clear();
  const base = {
    sessionId: 'bench',
    studentId: 'bench',
    exerciseId: 'bac2022c-ex2',
    contentVersion: 'ex2-0.5.0',
    questionId: '2a',
    stepId: 's10',
  };
  const n = 1000;
  const times: number[] = [];
  for (let i = 0; i < n; i += 1) {
    const e: Event = {
      ...base,
      id: `b${i}`,
      ts: Date.now(),
      t: 'component_event',
      component: 'EventPicker',
      name: 'toggle',
      payload: { instanceId: 'q2a-s10', outcomeId: 'a-b', selected: true },
    };
    const t0 = Date.now();
    store.append([e]);
    times.push(Date.now() - t0);
  }
  const t1 = Date.now();
  const loaded = store.load().length;
  const loadMs = Date.now() - t1;
  times.sort((a, b) => a - b);
  scenarioLog('bench', {
    appends: n,
    totalMs: times.reduce((s, x) => s + x, 0),
    p50Ms: times[Math.floor(n * 0.5)],
    p99Ms: times[Math.floor(n * 0.99)],
    maxMs: times[n - 1],
    loadMs,
    loaded,
    stats: store.stats(),
  });
  store.clear();
}
