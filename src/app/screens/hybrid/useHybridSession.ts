/**
 * One hybrid question on screen (plan v2, track B): runs the conductor
 * (src/hybrid/conductor) on each of his acts. A question opens with its
 * trip (src/hybrid/tour: the map, then «نبداو»), started with his results
 * of the earlier questions (their records); the same map is «الطريق» and
 * the strip afterwards. An instant act shows the prepared reply at once (or
 * the Templates' version with his numbers). An act for the AI (light or
 * deep) shows his act at once, then asks the Mover for a move: its blocks
 * are shown, or, with no move, the prepared reply (and applyFallback counts
 * the hint it carries). Only the engine moves the route. After each act the question's record and its resume state are
 * saved; at the end the question counts as done, like the AI-led one.
 */
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { Rich } from '../../../content/schema';

import type { StudentAct } from '../../../ai/checks/autoCheck';
import {
  applySession,
  emptyProfile,
  levelOf as levelOfRecord,
  loadProfile,
  nodeSkill,
  type SkillLevel,
  saveProfile,
} from '../../../ai/profile/profile';
import type { RenderBlock } from '../../../ai/verify/message';
import type {
  ComponentEvent,
  ComponentHandle,
  ComponentResult,
  ComponentSpec,
  JsonObject,
} from '../../../components/contract';
import {
  stepKey,
  type LoadedExercise,
  type ResolvedAnswer,
} from '../../../content/loader';
import { fractionToPlain } from '../../../engine/format';
import { appPaperQuestions } from '../../../content/paper';
import {
  boardSteps,
  carriedOf,
  exerciseSheet,
  foundInputOf,
  foundSheet,
  reusedSteps,
  roadSheet,
  stripOf,
  tappedWords,
  type BoardStep,
  type ComponentUse,
  type ExerciseSheet,
  type FoundQuestion,
  type ReusedStep,
  type RoadSheet,
  type Strip,
} from '../../../hybrid/board';
import {
  act,
  applyFallback,
  applyMove,
  questionCtx,
  soloParts,
  soloPossible,
  startQuestion,
  view,
  type QuestionCtx,
} from '../../../hybrid/conductor/conductor';
import type {
  ActOut,
  ConductorState,
  FrameView,
  Reason,
  SoloPart,
  Tier,
} from '../../../hybrid/conductor/types';
import {
  foundFigure,
  stepFigure,
  type LiveFigure,
} from '../../../hybrid/figure';
import {
  noMover,
  noTemplates,
  type Move,
  type Mover,
  type Templates,
} from '../../../hybrid/mover';
import { isTouring, roadView, type RoadView } from '../../../hybrid/tour/tour';
import {
  clearResume,
  earlierRecords,
  foundInputOfRecord,
  loadRecord,
  loadResume,
  noExtras,
  recordFrom,
  saveRecord,
  saveResume,
  type RecordExtras,
} from '../../../hybrid/records';
import {
  graphNotationOf,
  isLineNode,
  lettersOfNode,
  stepNotationOf,
  type StepNotation,
} from '../../../method/graph';
import type { ReplyPart } from '../../../method/replies';
import type { StudentContent } from '../../../lesson/session/types';
import { appDoneRecord } from '../../appDoneRecord';
import { activeNow } from '../../activeClock';
import { appEventStore } from '../../appEventStore';
import { requestEventsUpload } from '../../eventsUpload';
import { actEvents, type StepSoFar } from './boardEvents';
import {
  errorEvents,
  proofEvents,
  errorsOfAct,
  withActErrors,
} from '../../../mistakes/fromBoard';
import { loadErrors, saveErrors } from '../../../mistakes/log';
import type { Event, EventDraft } from '../../../telemetry/events';
import { defaultClock, EventLog } from '../../../telemetry/log';
import { partKey, type DoneRecord } from '../../../state/doneParts';
import { appStore } from '../../../storage/appStore';
import type { KeyValueStore } from '../../../storage/kv';
import { noteActiveDay } from '../home/activeDays';
import { aiPartDone } from '../tutor/done';
import type { ThreadComponent } from '../tutor/useTutorSession';

/** What the tutor said: the prepared reply, or blocks (a move, or a template with his numbers). */
export type Said =
  | { kind: 'parts'; parts: ReplyPart[] }
  | {
      kind: 'blocks';
      blocks: RenderBlock[];
      component: ThreadComponent | null;
      /** Written by the AI (a move), not prepared. */
      ai: boolean;
    };

/** One act of his and the answer to it (null while the AI is asked). */
export interface Exchange {
  id: string;
  his: StudentContent[];
  /** Null: nothing said (he wrote a line of a similar question, the review comes later). */
  said: Said | null;
  /** The AI is asked; the answer replaces this exchange. */
  pending: boolean;
  tier: Tier;
  reason: Reason;
}

/** One line of the dev overlay: who answered an act, why, and what it cost. */
export interface DevEntry {
  id: string;
  frameId: string;
  tier: Tier;
  reason: Reason;
  by: 'instant' | 'move' | 'prepared';
  costUsd: number;
  ms: number;
}

export interface LiveComponent {
  onEvent: (e: ComponentEvent) => void;
  onResult: (r: ComponentResult) => void;
  handle: React.RefObject<ComponentHandle | null>;
}

export interface SimilarKeys {
  letters: 'x' | 'n' | null;
  printed: readonly string[];
  /** Its own special keys (lim ∞, ≤ ≥ ⇔, α, g(x)…), as on the question's steps (K1). */
  notation: StepNotation | null;
}

export interface HybridView {
  ctx: QuestionCtx;
  state: ConductorState;
  /** The trip is shown (the question's map, before «نبداو»). */
  touring: boolean;
  /** The question's map with where he is (the trip, «الطريق», the strip). */
  road: RoadView;
  /** The steps he has from an earlier question (its label, his line), by card id. */
  reused: Record<string, ReusedStep>;
  /** The frame he is on (null during the trip and after the end). */
  frame: FrameView | null;
  /** The exercise's figure as the step card draws it (null: none, the trip, the end). */
  figure: LiveFigure | null;
  /** Numbers the figure gives (its printed branches), for the worksheet's tiles. */
  givens: readonly string[];
  /** Expressions the statement prints (the function's definition): the piece chips. */
  printed: readonly string[];
  /** What the statement asks to show (« Montrer que … »), pinned over his lines; null: nothing printed. */
  target: Rich | null;
  /** The letter a plan card's lines are written with (x, n), or null. */
  lettersOf: (cardKey: string | null) => 'x' | 'n' | null;
  /** The keys a plan card's lines need beyond their letters (relations, α, lim), or null. */
  notationOf: (cardKey: string | null) => StepNotation | null;
  /**
   * A similar question's own keys: the letter its lines are written with and
   * the expressions its statement prints (g, not the question's f); null on
   * any other frame (UX test 2026-11-24, B1).
   */
  similarKeys: SimilarKeys | null;
  /** The question asks a count: every line step gets the dénombrement keys (!, C, A, powers). */
  countingKeys: boolean;
  steps: BoardStep[];
  strip: Strip;
  /** Exchanges on the step now (a step he just finished keeps its own; see `kept`). */
  card: Exchange[];
  /**
   * The exchanges of each step he finished here, by step key (owner,
   * 2026-11-22: a finished step folds above, the new step starts alone; he
   * opens a folded step to read them again). Not kept across launches.
   */
  kept: Readonly<Record<string, readonly Exchange[]>>;
  /** Free text and its answers (the chat drawer). */
  chat: Exchange[];
  /** He writes the question alone: the solo sheet is the screen. */
  solo: boolean;
  /** «نكتب الحل وحدي» is offered (a line step is left). */
  soloPossible: boolean;
  /** His lines on the solo sheet and their marks, oldest first. */
  sheet: Exchange[];
  /** « Ma copie » in its parts (D100); empty: the sheet is lines only. */
  soloParts: SoloPart[];
  /** An ambiguous division: both readings, he says which he meant. */
  readback: { literal: string; grouped: string } | null;
  waiting: boolean;
  ended: boolean;
  dev: DevEntry[];
  send: (a: StudentAct) => void;
  chooseReadback: (choice: 'grouped' | 'literal') => void;
  /** His level on a node's skill when the question opened. */
  levelOf: (node: string | null) => SkillLevel;
  /** The errors the engine named in this question, since it opened (ids, first first; «Mes erreurs»). */
  errorsHere: readonly string[];
  /** Logs an event of the board's screen (the dock's fold, D121) in the board's session. */
  note: (draft: EventDraft) => void;
  live: LiveComponent;
  /** «كمّلت» under a live component: a move's (by exchange id) or the step's own picture. */
  finishComponent: (
    from: { exchangeId: string } | { spec: ComponentSpec },
  ) => void;
  /** The sheets, computed when one opens. */
  sheets: {
    exercise: () => ExerciseSheet;
    road: () => RoadSheet;
    found: () => FoundQuestion[];
    /** The figure with what he found so far (null: the exercise has none). */
    foundFigure: () => LiveFigure | null;
  };
}

/** Exchanges kept on the step card (older ones scroll off; the sheets keep his work). */
const CARD_MAX = 6;
/** Lines kept on the solo sheet (a question is a few lines; this is a guard). */
const SHEET_MAX = 40;
/** Acts answered on the solo sheet. */
const SOLO_REASONS: ReadonlySet<Reason> = new Set([
  'solo_credit',
  'solo_note',
  'solo_wrong',
  'solo_pick',
  'solo_pick_wrong',
  'solo_proof_ok',
  'solo_proof_weak',
]);

const ctxCache = new WeakMap<LoadedExercise, Map<string, QuestionCtx | null>>();

/** The conductor's context of a question, built once (null when it has none). */
export function hybridCtx(
  loaded: LoadedExercise,
  raw: unknown,
  questionId: string,
): QuestionCtx | null {
  let byQuestion = ctxCache.get(loaded);
  if (!byQuestion) {
    byQuestion = new Map();
    ctxCache.set(loaded, byQuestion);
  }
  if (!byQuestion.has(questionId)) {
    let ctx: QuestionCtx | null = null;
    try {
      ctx = questionCtx(loaded, raw as never, questionId);
    } catch {
      ctx = null;
    }
    byQuestion.set(questionId, ctx);
  }
  return byQuestion.get(questionId) ?? null;
}

/** Can the hybrid board lead this question (its method frames exist)? */
export const hasConductorFrames = (
  loaded: LoadedExercise,
  raw: unknown,
  questionId: string,
): boolean => (hybridCtx(loaded, raw, questionId)?.frames.size ?? 0) > 0;

let seq = 0;
const nextId = () => `h${++seq}`;

/**
 * His act as he sees it again: his own words, a «ما نعرفش» chip, else what
 * the prepared reply quotes.
 */
function hisOf(a: StudentAct, out: ActOut): StudentContent[] {
  if (a.kind === 'free') {
    return [{ kind: 'text', text: a.text }];
  }
  if (a.kind === 'dont_know') {
    // A help level is its own answer on the card: no «ما نعرفش» chip.
    return out.reason === 'ladder'
      ? []
      : [{ kind: 'message', message: 'notSure' }];
  }
  return out.reply.flatMap(p => (p.kind === 'student' ? [p.content] : []));
}

/** The prepared reply (without his act, shown apart), or the Templates' version of it. */
function prepared(
  ctx: QuestionCtx,
  state: ConductorState,
  out: ActOut,
  templates: Templates,
): Said | null {
  let blocks: RenderBlock[] | null = null;
  try {
    // A mistake's picture (F1) comes with the content's own words.
    blocks = out.reply.some(p => p.kind === 'picture')
      ? null
      : templates(ctx, state, out);
  } catch {
    blocks = null;
  }
  if (blocks) {
    return { kind: 'blocks', blocks, component: null, ai: false };
  }
  const parts = out.reply.filter(p => p.kind !== 'student');
  return parts.length > 0 ? { kind: 'parts', parts } : null;
}

const saidOfMove = (m: Move): Said => ({
  kind: 'blocks',
  blocks: m.blocks,
  component: m.component
    ? { view: m.component, done: false, snapshot: null }
    : null,
  ai: true,
});

export function useHybridSession(o: {
  loaded: LoadedExercise;
  raw: unknown;
  questionId: string;
  mover?: Mover;
  templates?: Templates;
  store?: KeyValueStore;
  doneRecord?: DoneRecord;
  /** Where the board's events go (default: the app's event log). */
  eventSink?: { append(events: readonly Event[]): void };
}): HybridView {
  const ctx = hybridCtx(o.loaded, o.raw, o.questionId);
  if (!ctx) {
    throw new Error(`no hybrid question ${o.questionId}`);
  }
  const mover = o.mover ?? noMover;
  const templates = o.templates ?? noTemplates;
  const [store] = useState(() => o.store ?? appStore());
  // His profile as the question opened (the worksheet's scaffold fading).
  const [profileAtStart] = useState(() => loadProfile(store));
  const levelOf = useCallback(
    (node: string | null): SkillLevel => {
      const skill = node === null ? undefined : nodeSkill(node);
      const rec = skill ? profileAtStart?.skills[skill] : undefined;
      return rec ? levelOfRecord(rec) : 'unknown';
    },
    [profileAtStart],
  );
  const [doneRecord] = useState(() => o.doneRecord ?? appDoneRecord());
  // Resume an unfinished question where he left it (after «نبداو» the trip
  // is not shown again); a new one starts with his results of the earlier questions.
  const [start] = useState(() => loadResume(store, ctx));
  const [state, setState] = useState<ConductorState>(() =>
    start
      ? start.state
      : startQuestion(ctx, {
          carried: carriedOf(
            earlierRecords(
              store,
              ctx.exerciseId,
              appPaperQuestions(ctx.loaded.exercise).map(q => q.id),
              ctx.questionId,
            ),
          ),
        }),
  );
  const stateRef = useRef(state);
  const extras = useRef<RecordExtras>(start?.extras ?? noExtras());
  const [components, setComponents] = useState<ComponentUse[]>(
    () => extras.current.components,
  );
  const [card, setCard] = useState<Exchange[]>([]);
  const cardNow = useRef<Exchange[]>([]);
  cardNow.current = card;
  const [kept, setKept] = useState<
    Readonly<Record<string, readonly Exchange[]>>
  >({});
  const [chat, setChat] = useState<Exchange[]>([]);
  const [sheet, setSheet] = useState<Exchange[]>([]);
  const [readback, setReadback] = useState<HybridView['readback']>(null);
  const [waiting, setWaiting] = useState(false);
  const [dev, setDev] = useState<DevEntry[]>([]);
  const busy = useRef(false);
  const alive = useRef(true);
  const abort = useRef<AbortController | null>(null);
  const events = useRef<{ name: string; payload: unknown }[]>([]);
  const result = useRef<{ correct: boolean | null; details: unknown } | null>(
    null,
  );
  const handle = useRef<ComponentHandle | null>(null);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      abort.current?.abort();
    };
  }, []);

  /** The question's `done` events (set below, with the board's log). */
  const questionEnd = useRef<(answered: number) => void>(() => {});
  /** The record and the resume state after an act; the end of the question once. */
  const persist = useCallback(
    (prev: ConductorState, next: ConductorState) => {
      const now = Date.now();
      saveRecord(store, recordFrom(ctx, next, extras.current, now));
      noteActiveDay(store, now);
      if (!next.done) {
        saveResume(store, ctx, next, extras.current);
        return;
      }
      clearResume(store, ctx.exerciseId, ctx.questionId);
      if (prev.done) {
        return;
      }
      // Finished with his own lines: the question counts as done in the picker.
      const answered = (next.session.credited.main ?? []).length;
      questionEnd.current(answered);
      if (answered > 0) {
        doneRecord.note(
          aiPartDone({
            exerciseId: ctx.exerciseId,
            contentVersion: ctx.loaded.exercise.contentVersion,
            questionId: ctx.questionId,
            answered,
            now,
          }),
        );
      }
      const profile = loadProfile(store) ?? emptyProfile(now);
      saveProfile(
        store,
        applySession(profile, {
          state: next.session,
          outcome: 'solved',
          summary: '',
          nextTime: '',
          now,
        }),
      );
    },
    [store, doneRecord, ctx],
  );

  // «Mes erreurs»: the errors the engine named in an act, and his fixes
  // (docs/MISTAKES_PLAN.md), with an `error_noted` event each.
  const eventSink = o.eventSink;
  const errorEventLog = useRef<EventLog | null>(null);
  /** The board's own session (`board-…`), made on its first event. */
  const boardLog = useCallback(
    (): EventLog =>
      (errorEventLog.current ??= new EventLog(
        {
          sessionId: `board-${ctx.exerciseId}-${
            ctx.questionId
          }-${Date.now().toString(36)}`,
          studentId: 'local-anon',
          exerciseId: ctx.exerciseId,
          contentVersion: ctx.loaded.exercise.contentVersion,
        },
        defaultClock,
        eventSink ?? appEventStore(),
      )),
    [ctx, eventSink],
  );
  /** An event of the board's screen (the dock's fold, D121), in the same session. */
  const note = useCallback(
    (draft: EventDraft) => {
      try {
        boardLog().append([draft]);
      } catch {
        // The board never stops for its notes.
      }
    },
    [boardLog],
  );
  const [errorsHere, setErrorsHere] = useState<readonly string[]>([]);
  const noteErrors = useCallback(
    (
      before: ConductorState,
      a: StudentAct,
      r: { state: ConductorState; out: ActOut },
    ) => {
      const found = errorsOfAct(ctx, before, a, r);
      const proofDrafts = proofEvents(ctx, before, a, r);
      const named = found.errors[0]?.id ?? null;
      if (
        found.errors.length === 0 &&
        found.fixes.length === 0 &&
        proofDrafts.length === 0
      ) {
        return named;
      }
      const where = { exerciseId: ctx.exerciseId, questionId: ctx.questionId };
      try {
        saveErrors(
          store,
          withActErrors(loadErrors(store), found, where, Date.now()),
        );
        const ids = found.errors.map(e => e.id);
        if (ids.length > 0) {
          setErrorsHere(prev => [
            ...prev,
            ...ids.filter(
              (id, i) => !prev.includes(id) && ids.indexOf(id) === i,
            ),
          ]);
        }
        const drafts = [...errorEvents(found, ctx.questionId), ...proofDrafts];
        if (drafts.length > 0) {
          boardLog().append(drafts);
        }
      } catch {
        // The board never stops for its notes.
      }
      return named;
    },
    [ctx, store, boardLog],
  );

  // Decision data (docs/EVENTS_PLAN.md §5.2): the question's and its steps'
  // events, with their active time (activeClock).
  const qClock = useRef({ start: activeNow(), settled: 0, revealed: 0 });
  const stepClock = useRef<{ start: number } & Omit<StepSoFar, 'ms'>>({
    start: activeNow(),
    ai: false,
    revealed: false,
  });
  const noteQuestionEnd = useCallback(
    (answered: number) => {
      const q = qClock.current;
      note({
        t: 'question',
        questionId: ctx.questionId,
        stepId: 'q',
        action: 'done',
        settled: q.settled,
        revealed: q.revealed,
        durationMs: activeNow() - q.start,
      });
      // The progress record's `part_done`, in the log too (the server counts done questions).
      note({
        t: 'part_done',
        questionId: ctx.questionId,
        stepId: 'board',
        counted: answered,
        answered,
        revealed: q.revealed,
      });
    },
    [ctx, note],
  );
  questionEnd.current = noteQuestionEnd;
  const noteAct = useCallback(
    (
      before: ConductorState,
      a: StudentAct,
      r: { state: ConductorState; out: ActOut },
      misconceptionId: string | null,
    ) => {
      try {
        const sc = stepClock.current;
        const e = actEvents({
          questionId: ctx.questionId,
          a,
          out: r.out,
          before,
          after: r.state,
          frameBefore: view(ctx, before),
          frameAfter: view(ctx, r.state),
          touringBefore: isTouring(ctx, before),
          touringAfter: isTouring(ctx, r.state),
          misconceptionId,
          step: { ms: activeNow() - sc.start, ai: sc.ai, revealed: sc.revealed },
        });
        qClock.current.settled += e.settled;
        if (e.revealed) {
          qClock.current.revealed += 1;
          sc.revealed = true;
        }
        if (e.shown) {
          stepClock.current = { start: activeNow(), ai: false, revealed: false };
        }
        if (e.drafts.length > 0) {
          boardLog().append(e.drafts);
        }
      } catch {
        // The board never stops for its notes.
      }
    },
    [ctx, boardLog],
  );
  // Opened (fresh or resumed) and left: once per board.
  useEffect(() => {
    const s0 = stateRef.current;
    note({
      t: 'question',
      questionId: ctx.questionId,
      stepId: 'q',
      action: start ? 'resume' : 'start',
    });
    const f0 = view(ctx, s0);
    if (f0 && !s0.done && !isTouring(ctx, s0) && s0.solo?.on !== true) {
      note({
        t: 'step',
        questionId: ctx.questionId,
        stepId: f0.frameId,
        action: 'shown',
        kind: f0.type,
      });
    }
    // The question's counts live in this object for the whole board.
    const q = qClock.current;
    return () => {
      const s = stateRef.current;
      if (!s.done) {
        note({
          t: 'question',
          questionId: ctx.questionId,
          stepId: 'q',
          action: 'leave',
          settled: q.settled,
          revealed: q.revealed,
          lastStep: s.solo?.on
            ? 'solo'
            : isTouring(ctx, s)
              ? 'trip'
              : (view(ctx, s)?.frameId ?? 'q'),
          durationMs: activeNow() - q.start,
        });
      }
      requestEventsUpload();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per board
  }, []);

  /**
   * Puts an exchange on the card (or in the chat). A step he finished
   * (`finished`: its key) keeps its card with this last exchange, and the
   * next step starts empty; any other move starts its card with it.
   */
  const show = useCallback(
    (
      x: Exchange,
      toChat: boolean,
      moved: boolean,
      finished: string | null = null,
    ) => {
      const put = (list: readonly Exchange[]) => {
        const i = list.findIndex(e => e.id === x.id);
        if (i >= 0) {
          const copy = [...list];
          copy[i] = x;
          return copy;
        }
        return [...list, x].slice(-CARD_MAX);
      };
      const visible = x.said !== null || x.his.length > 0 || x.pending;
      if (toChat) {
        setChat(put);
        if (moved) {
          setCard([]);
        }
      } else if (finished !== null) {
        const all = visible ? put(cardNow.current) : [...cardNow.current];
        setKept(k => ({ ...k, [finished]: all }));
        setCard([]);
      } else if (moved) {
        setCard(visible ? [x] : []);
      } else if (visible) {
        setCard(put);
      }
    },
    [],
  );

  // A mistake's picture (F1) he could try: kept with what he did with it,
  // like a picture of the content, when he acts again.
  const pictured = useRef(new Set<string>());
  const notePicture = useCallback((frameId: string) => {
    const x = cardNow.current[cardNow.current.length - 1];
    const pic =
      x?.said?.kind === 'parts'
        ? x.said.parts.find(p => p.kind === 'picture')
        : undefined;
    if (!x || pic?.kind !== 'picture' || pictured.current.has(x.id)) {
      return;
    }
    pictured.current.add(x.id);
    let snapshot: JsonObject | null = null;
    try {
      snapshot = handle.current?.getStateSnapshot() ?? null;
    } catch {
      snapshot = null;
    }
    const use: ComponentUse = {
      id: nextId(),
      frameId,
      name: pic.component.component,
      props: pic.component.props as Record<string, unknown>,
      experiment: null,
      caseId: null,
      snapshot,
      source: 'content',
    };
    const list = [...extras.current.components, use];
    extras.current = { ...extras.current, components: list };
    setComponents(list);
    events.current = [];
    result.current = null;
  }, []);

  const send = useCallback(
    async (a: StudentAct) => {
      if (busy.current || stateRef.current.done) {
        return;
      }
      const before = stateRef.current;
      const frameId =
        view(ctx, before)?.frameId ?? (isTouring(ctx, before) ? 'trip' : '');
      notePicture(frameId);
      const t0 = Date.now();
      const r = act(ctx, before, a);
      noteAct(before, a, r, noteErrors(before, a, r));
      const id = nextId();
      const toChat = a.kind === 'free';
      // The solo sheet keeps every line he writes there, with its mark.
      if (r.out.reason === 'solo_start') {
        setSheet([]);
      }
      // A proof act on the sheet is kept, unjudged (D115 choice 5): no line under the copy.
      if (r.out.reason === 'solo_proof') {
        stateRef.current = r.state;
        setState(r.state);
        persist(before, r.state);
        return;
      }
      if (
        SOLO_REASONS.has(r.out.reason) ||
        (before.solo?.on === true && r.out.reason === 'unreadable')
      ) {
        stateRef.current = r.state;
        setState(r.state);
        const x: Exchange = {
          id,
          his: hisOf(a, r.out),
          said: prepared(ctx, r.state, r.out, noTemplates),
          pending: false,
          tier: r.out.tier,
          reason: r.out.reason,
        };
        setSheet(list => [...list, x].slice(-SHEET_MAX));
        setReadback(null);
        persist(before, r.state);
        return;
      }
      // «نبداو» starts his first step's card, as a step that moved.
      const moved =
        r.out.advanced || isTouring(ctx, before) !== isTouring(ctx, r.state);
      // The step this act finished (its key), to fold it with its exchanges.
      const was = isTouring(ctx, before)
        ? undefined
        : boardSteps(ctx, before).find(b => b.frameIds.includes(frameId));
      const finished =
        r.out.advanced &&
        was !== undefined &&
        was.status !== 'done' &&
        boardSteps(ctx, r.state).find(b => b.key === was.key)?.status === 'done'
          ? was.key
          : null;
      const his = hisOf(a, r.out);
      const base = {
        id,
        his,
        pending: false,
        tier: r.out.tier,
        reason: r.out.reason,
      };
      const log = (by: DevEntry['by'], costUsd: number) =>
        setDev(d =>
          [
            ...d,
            {
              id,
              frameId,
              tier: r.out.tier,
              reason: r.out.reason,
              by,
              costUsd,
              ms: Date.now() - t0,
            },
          ].slice(-50),
        );
      setReadback(r.out.readback ?? null);
      if (r.out.tier === 'instant') {
        stateRef.current = r.state;
        setState(r.state);
        show(
          { ...base, said: prepared(ctx, r.state, r.out, templates) },
          toChat,
          moved,
          finished,
        );
        log('instant', 0);
        persist(before, r.state);
        return;
      }
      // For the AI: his act shows now, the answer when the move (or the prepared reply) is here.
      busy.current = true;
      setWaiting(true);
      show({ ...base, said: null, pending: true }, toChat, false);
      const controller = new AbortController();
      abort.current = controller;
      let move: Move | null = null;
      try {
        move = await mover(
          ctx,
          { act: a, out: r.out, state: r.state },
          controller.signal,
        );
      } catch {
        move = null;
      }
      if (!alive.current) {
        return;
      }
      if (move) {
        stepClock.current.ai = true;
      }
      // An AI move never moves the route (a move on a small case keeps the
      // case); with none, the prepared reply's hint counts.
      const next = move
        ? applyMove(r.state, move)
        : applyFallback(r.state, r.out);
      stateRef.current = next;
      setState(next);
      show(
        {
          ...base,
          said: move ? saidOfMove(move) : prepared(ctx, next, r.out, templates),
        },
        toChat,
        moved,
        finished,
      );
      log(move ? 'move' : 'prepared', move?.costUsd ?? 0);
      persist(before, next);
      busy.current = false;
      setWaiting(false);
    },
    [ctx, mover, templates, show, persist, noteErrors, noteAct, notePicture],
  );

  const chooseReadback = useCallback(
    (choice: 'grouped' | 'literal') => {
      const rb = readback;
      if (rb) {
        send({ kind: 'line', raw: rb.literal, readback: choice });
      }
    },
    [readback, send],
  );

  const finishComponent = useCallback(
    (from: { exchangeId: string } | { spec: ComponentSpec }) => {
      let snapshot: JsonObject | null = null;
      try {
        snapshot = handle.current?.getStateSnapshot() ?? null;
      } catch {
        snapshot = null;
      }
      const frameId = view(ctx, stateRef.current)?.frameId ?? '';
      let use: ComponentUse | null = null;
      if ('spec' in from) {
        use = {
          id: nextId(),
          frameId,
          name: from.spec.component,
          props: from.spec.props as Record<string, unknown>,
          experiment: null,
          caseId: null,
          snapshot,
          source: 'content',
        };
      } else {
        const x = card.find(e => e.id === from.exchangeId);
        const c = x?.said?.kind === 'blocks' ? x.said.component : null;
        if (x && c && x.said?.kind === 'blocks') {
          use = {
            id: nextId(),
            frameId,
            name: c.view.name,
            props: c.view.props,
            experiment: c.view.experiment,
            caseId: c.view.caseId,
            snapshot,
            source: 'move',
          };
          // The live component becomes the replay of what he did.
          show(
            {
              ...x,
              said: { ...x.said, component: { ...c, done: true, snapshot } },
            },
            false,
            false,
          );
        }
      }
      if (use) {
        const list = [...extras.current.components, use];
        extras.current = { ...extras.current, components: list };
        setComponents(list);
      }
      const done = { events: [...events.current], result: result.current };
      events.current = [];
      result.current = null;
      send({ kind: 'component', ...done });
    },
    [ctx, card, show, send],
  );

  // The recipe he built is his (records; the found sheet).
  const sendAct = useCallback(
    (a: StudentAct) => {
      if (
        a.kind === 'order' &&
        view(ctx, stateRef.current)?.type === 'recipe'
      ) {
        extras.current = { ...extras.current, recipe: [...a.ids] };
      }
      send(a);
    },
    [ctx, send],
  );

  const steps = useMemo(() => boardSteps(ctx, state), [ctx, state]);
  const road = useMemo(() => roadView(ctx, state), [ctx, state]);
  const touring = isTouring(ctx, state);
  const reused = useMemo(() => reusedSteps(ctx, state), [ctx, state]);
  const strip = useMemo(() => stripOf(steps, road), [steps, road]);
  const frame = useMemo(() => view(ctx, state), [ctx, state]);
  const parts = useMemo(() => soloParts(ctx, state), [ctx, state]);
  const figure = useMemo(() => stepFigure(ctx, state), [ctx, state]);
  // The numbers the figure shows: what the statement prints on it, then what
  // he found in earlier questions (the live tree writes them on its branches).
  const carriedKey = Object.values(state.carried ?? {})
    .map(c => c.value)
    .join(' ');
  const givens = useMemo(() => {
    const printed = (ctx.pack.main?.graph.givens ?? []).map(fractionToPlain);
    const earlier =
      printed.length > 0 && carriedKey ? carriedKey.split(' ') : [];
    return [...new Set([...printed, ...earlier])];
  }, [ctx, carriedKey]);

  // The step's `target` is, by its definition, printed in the statement.
  const target = useMemo(
    () =>
      [...ctx.frames.values()].find(f => f.target !== undefined)?.target ??
      null,
    [ctx],
  );
  const statementExprs = useMemo(
    () => ctx.pack.main?.graph.printed ?? [],
    [ctx],
  );

  const lineNodeOf = useCallback(
    (cardKey: string | null) =>
      cardKey === null
        ? undefined
        : ctx.pack.main?.graph.nodes.find(
            n => n.planCard === cardKey && n.main && isLineNode(n),
          ),
    [ctx],
  );
  const lettersOf = useCallback(
    (cardKey: string | null) => lettersOfNode(lineNodeOf(cardKey)),
    [lineNodeOf],
  );
  const notationOf = useCallback(
    (cardKey: string | null) => stepNotationOf(ctx.pack.main?.graph, cardKey),
    [ctx],
  );
  const similarKeys = useMemo((): SimilarKeys | null => {
    if (frame?.type !== 'similar') {
      return null;
    }
    const answer = ctx.loaded.answers.get(
      stepKey.main(ctx.questionId, frame.frameId),
    ) as ResolvedAnswer | undefined;
    if (answer?.kind !== 'method' || answer.frame !== 'similar') {
      return null;
    }
    const letters =
      answer.graph.nodes
        .filter(n => n.main)
        .map(lettersOfNode)
        .find(l => l !== null) ?? null;
    return {
      letters,
      printed: answer.graph.printed ?? [],
      notation: graphNotationOf(answer.graph),
    };
  }, [ctx, frame]);
  const countingKeys = ctx.pack.main?.graph.countingKeys === true;

  const sheets = useMemo(
    () => ({
      exercise: () => {
        const done = new Set(
          appPaperQuestions(ctx.loaded.exercise)
            .map(q => q.id)
            .filter(
              id =>
                id !== ctx.questionId &&
                (loadRecord(store, ctx.exerciseId, id)?.done === true ||
                  doneRecord.all()[partKey(ctx.exerciseId, id)] !== undefined),
            ),
        );
        const earlierTaps = earlierRecords(
          store,
          ctx.exerciseId,
          appPaperQuestions(ctx.loaded.exercise).map(q => q.id),
          ctx.questionId,
        ).flatMap(r => r.taps);
        return exerciseSheet(ctx.loaded, ctx.questionId, done, [
          ...earlierTaps,
          ...tappedWords(ctx, state),
        ]);
      },
      road: () => roadSheet(ctx, state, road, steps, components),
      found: () =>
        foundSheet(
          ctx.loaded,
          earlierRecords(
            store,
            ctx.exerciseId,
            appPaperQuestions(ctx.loaded.exercise).map(q => q.id),
            ctx.questionId,
          ).map(foundInputOfRecord),
          foundInputOf(ctx, state, extras.current.rules),
        ),
      foundFigure: () => foundFigure(ctx, state),
    }),
    [ctx, state, road, steps, components, store, doneRecord],
  );

  return {
    ctx,
    state,
    touring,
    road,
    reused,
    frame,
    figure,
    givens,
    printed: statementExprs,
    target,
    lettersOf,
    notationOf,
    similarKeys,
    countingKeys,
    steps,
    strip,
    card,
    kept,
    chat,
    solo: state.solo?.on === true,
    soloPossible: soloPossible(ctx, state),
    sheet,
    soloParts: parts,
    readback,
    waiting,
    ended: state.done,
    dev,
    send: sendAct,
    chooseReadback,
    levelOf,
    errorsHere,
    note,
    live: {
      onEvent: e => {
        events.current.push({ name: e.name, payload: e.payload });
      },
      onResult: r => {
        result.current = { correct: r.correct, details: r.details };
      },
      handle,
    },
    finishComponent,
    sheets,
  };
}
