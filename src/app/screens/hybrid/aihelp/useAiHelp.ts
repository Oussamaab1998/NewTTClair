/**
 * «Demande au prof» on the board (D110, docs/AI_HELP_PLAN.md §1): the state
 * of the help answers of this question, kept in memory like the D106
 * exchanges (gone after a relaunch), and the press itself: the request is
 * built from the board (the step, the levels he read, his tries, the
 * profile digest with the warm-up, «Mes erreurs» on the question's skills),
 * answered by the help AI, logged (`ai_help` events, no text).
 * HybridLessonScreen calls the hook (its `pending` dims the board, B9) and
 * gives the value to the panels through AiHelpContext.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';

import type { AiBudget, BudgetState } from '../../../../ai/budget/monthly';
import {
  helpRequest,
  questionSkills,
  HELP_PRESSES_MAX,
  type HelpAi,
  type HelpAnswer,
  type HelpBlock,
  type HelpFailure,
  type HelpKind,
  type HelpLevel,
  type MenuEntry,
} from '../../../../ai/help';
import { profileDigest } from '../../../../ai/profile/digest';
import {
  applyKindOutcome,
  kindOrder as orderOf,
  kindOutcome,
  type KindOrder,
} from '../../../../ai/profile/kinds';
import {
  emptyProfile,
  loadProfile,
  saveProfile,
} from '../../../../ai/profile/profile';
import type { ExplanationKind, Ladder } from '../../../../content/help/schema';
import type { QuestionCtx } from '../../../../hybrid/conductor/conductor';
import type { ConductorState } from '../../../../hybrid/conductor/types';
import { errorsDigest, type ErrorFacts } from '../../../../mistakes/aiDigest';
import { loadErrors } from '../../../../mistakes/log';
import type { KeyValueStore } from '../../../../storage/kv';
import { appEventStore } from '../../../appEventStore';
import { defaultClock, EventLog } from '../../../../telemetry/log';
import type { Event, EventDraft } from '../../../../telemetry/events';
import type { ComponentEvent } from '../../../../components/contract';
import { CATALOG } from '../../../exercises';

export interface HelpEntry {
  id: string;
  frameId: string;
  level: HelpLevel;
  kind: HelpKind;
  press: number;
  status: 'pending' | 'ok' | 'failed';
  answer: HelpAnswer | null;
  reason: HelpFailure | null;
  /** The answer card is open (false: folded to its title line). */
  open: boolean;
  /** His «Ça t'a aidé ?» (null: not said). */
  helped: boolean | null;
  /** What the chips say the answer took into account. */
  basedOn: { warmup: boolean; errors: boolean };
}

export interface AskHelp {
  frameId: string;
  level: HelpLevel;
  kind: HelpKind;
  ladder: Ladder;
  /** The step's solution as plain text once revealed (null: not yet). */
  solution: string | null;
  /** A prepared question and its answer, as text, when he asks about it (D111). */
  about?: string;
}

export interface AiHelpValue {
  /** There is a help AI on this board (a key, or the dev stand-in). */
  enabled: boolean;
  pending: boolean;
  budget: () => BudgetState;
  entries: (frameId: string, level: HelpLevel) => HelpEntry[];
  /** Presses left on this level of this step. */
  pressesLeft: (frameId: string, level: HelpLevel) => number;
  ask: (a: AskHelp) => void;
  cancel: () => void;
  /** Opens or folds an answer card. */
  toggle: (entryId: string) => void;
  feedback: (entryId: string, helped: boolean) => void;
  /** A component of an answer did something (logged in the help session). */
  componentEvent: (entry: HelpEntry, e: ComponentEvent) => void;
  /** «Des questions ?» (D111): its events, in the help session. */
  questionEvent: (
    frameId: string,
    action: 'open' | 'tap' | 'explain' | 'feedback',
    extra?: { questionId?: string; helped?: boolean },
  ) => void;
  /** A help level in three kinds (D125): which kind he saw, and his switches. */
  kindEvent: (k: KindEventInput) => void;
  /** The order levels 1 and 2 open in for him, from his profile (D125). */
  kindOrder: () => KindOrder;
}

export interface KindEventInput {
  frameId: string;
  level: 1 | 2;
  action: 'shown' | 'switched';
  kind: ExplanationKind;
  from?: ExplanationKind;
  why?: 'default' | 'profile' | 'warmup' | 'chosen';
}

/** His first kind for «Explique autrement», when his profile knows one (D125). */
const startWithOf = (
  p: ReturnType<typeof loadProfile>,
): { startWith?: ExplanationKind } => {
  const o = orderOf(p);
  return o.why === 'default' || o.order[0] === undefined
    ? {}
    : { startWith: o.order[0] };
};

export const AiHelpContext = createContext<AiHelpValue | null>(null);

/** The board's help, or null (no provider: the panels draw nothing). */
export const useAiHelpContext = (): AiHelpValue | null =>
  useContext(AiHelpContext);

const levelKey = (l: HelpLevel): '1' | '2' | '3' | 'solution' =>
  l === 'solution' ? 'solution' : (String(l) as '1' | '2' | '3');

/** What a misconception is to the AI, from the exercise it was made in. */
function factsOf(ctx: QuestionCtx) {
  return (id: string, exerciseId: string): ErrorFacts | null => {
    const loaded =
      exerciseId === ctx.exerciseId
        ? ctx.loaded
        : (() => {
            const e = CATALOG.find(x => x.id === exerciseId);
            return e?.result.ok ? e.result.loaded : null;
          })();
    const m = loaded?.misconceptions.get(id);
    return m ? { title: m.title ?? id, skillId: m.skillId } : null;
  };
}

export function useAiHelp(o: {
  ai: HelpAi | null;
  budget: AiBudget | null;
  store: KeyValueStore;
  ctx: QuestionCtx;
  state: ConductorState;
  /** The components an answer may show (stage 3; empty: text only). */
  menu?: (ctx: QuestionCtx) => MenuEntry[];
  eventSink?: { append(events: readonly Event[]): void };
}): AiHelpValue {
  const [list, setList] = useState<readonly HelpEntry[]>([]);
  const [pending, setPending] = useState(false);
  const abort = useRef<AbortController | null>(null);
  const log = useRef<EventLog | null>(null);
  const latest = useRef(o);
  latest.current = o;
  const listRef = useRef(list);
  listRef.current = list;
  const seq = useRef(0);

  const append = useCallback((draft: EventDraft) => {
    const { ctx, eventSink } = latest.current;
    try {
      log.current ??= new EventLog(
        {
          sessionId: `help-${ctx.exerciseId}-${
            ctx.questionId
          }-${Date.now().toString(36)}`,
          studentId: 'local-anon',
          exerciseId: ctx.exerciseId,
          contentVersion: ctx.loaded.exercise.contentVersion,
        },
        defaultClock,
        eventSink ?? appEventStore(),
      );
      log.current.append([draft]);
    } catch {
      // The board never stops for its notes.
    }
  }, []);

  const emit = useCallback(
    (
      e: HelpEntry,
      action: 'asked' | 'shown' | 'failed' | 'cancelled' | 'feedback',
      extra: Record<string, unknown> = {},
    ) =>
      append({
        t: 'ai_help',
        questionId: latest.current.ctx.questionId,
        stepId: e.frameId,
        action,
        kind: e.kind,
        level: levelKey(e.level),
        press: e.press,
        ...extra,
      } as EventDraft),
    [append],
  );

  const componentEvent = useCallback(
    (e: HelpEntry, c: ComponentEvent) =>
      append({
        t: 'component_event',
        questionId: latest.current.ctx.questionId,
        stepId: e.frameId,
        component: c.component,
        name: c.name,
        payload: c.payload,
      }),
    [append],
  );

  const questionEvent = useCallback(
    (
      frameId: string,
      action: 'open' | 'tap' | 'explain' | 'feedback',
      extra: { questionId?: string; helped?: boolean } = {},
    ) =>
      append({
        t: 'help_question',
        questionId: latest.current.ctx.questionId,
        stepId: frameId,
        action,
        ...(extra.questionId !== undefined && {
          helpQuestionId: extra.questionId,
        }),
        ...(extra.helped !== undefined && { helped: extra.helped }),
      } as EventDraft),
    [append],
  );

  // D125: the kind he is reading on each level of a step, until his next
  // act on the step says whether it helped (src/ai/profile/kinds.ts).
  const reading = useRef(new Map<string, ExplanationKind>());
  const readingKey = (frameId: string, level: number) => `${frameId}#${level}`;
  const prevState = useRef(o.state);
  useEffect(() => {
    const prev = prevState.current;
    const next = o.state;
    prevState.current = next;
    if (prev === next) {
      return;
    }
    const outcome = kindOutcome(prev, next);
    const frameId = prev.route[prev.at];
    if (outcome === null || frameId === undefined) {
      return;
    }
    const level = prev.progress.ladder as 1 | 2;
    const key = readingKey(frameId, level);
    const kind = reading.current.get(key);
    reading.current.delete(key);
    if (outcome === 'helped') {
      // The step is behind him: no reading of it goes on.
      for (const k of [...reading.current.keys()]) {
        if (k.startsWith(`${frameId}#`)) {
          reading.current.delete(k);
        }
      }
    }
    if (kind === undefined) {
      return;
    }
    const { store } = latest.current;
    try {
      const now = Date.now();
      const profile = loadProfile(store) ?? emptyProfile(now);
      saveProfile(store, applyKindOutcome(profile, kind, outcome === 'helped'));
    } catch {
      // The board never stops for its notes.
    }
    append({
      t: 'help_kind',
      questionId: latest.current.ctx.questionId,
      stepId: frameId,
      action: outcome,
      level,
      kind,
    } as EventDraft);
  }, [o.state, append]);

  const kindOrder = useCallback(
    (): KindOrder => orderOf(loadProfile(latest.current.store)),
    [],
  );

  const kindEvent = useCallback(
    (k: KindEventInput) => {
      reading.current.set(readingKey(k.frameId, k.level), k.kind);
      append({
        t: 'help_kind',
        questionId: latest.current.ctx.questionId,
        stepId: k.frameId,
        action: k.action,
        level: k.level,
        kind: k.kind,
        ...(k.from !== undefined && { from: k.from }),
        ...(k.why !== undefined && { why: k.why }),
      } as EventDraft);
    },
    [append],
  );

  const update = useCallback(
    (id: string, f: (e: HelpEntry) => HelpEntry) =>
      setList(l => l.map(e => (e.id === id ? f(e) : e))),
    [],
  );

  const entries = useCallback(
    (frameId: string, level: HelpLevel) =>
      list.filter(e => e.frameId === frameId && e.level === level),
    [list],
  );

  /** Presses that count: answers shown and answers refused. */
  const used = (all: readonly HelpEntry[], frameId: string, level: HelpLevel) =>
    all.filter(
      e =>
        e.frameId === frameId &&
        e.level === level &&
        (e.status === 'ok' || e.reason === 'refused'),
    ).length;

  const pressesLeft = useCallback(
    (frameId: string, level: HelpLevel) =>
      Math.max(0, HELP_PRESSES_MAX - used(list, frameId, level)),
    [list],
  );

  const budgetState = useCallback(
    (): BudgetState =>
      latest.current.budget?.state() ?? { kind: 'ok', paced: false },
    [],
  );

  const ask = useCallback(
    (a: AskHelp) => {
      const { ai, store, ctx, state, menu } = latest.current;
      if (!ai || abort.current) {
        return;
      }
      const all = listRef.current;
      const press = used(all, a.frameId, a.level) + 1;
      if (press > HELP_PRESSES_MAX) {
        return;
      }
      seq.current += 1;
      const profile = loadProfile(store);
      const errors = errorsDigest(loadErrors(store), {
        skills: questionSkills(ctx),
        exerciseId: ctx.exerciseId,
        facts: factsOf(ctx),
      });
      const entry: HelpEntry = {
        id: `help-${seq.current}`,
        frameId: a.frameId,
        level: a.level,
        kind: a.kind,
        press,
        status: 'pending',
        answer: null,
        reason: null,
        open: true,
        helped: null,
        basedOn: {
          warmup: profile?.warmups?.[ctx.exerciseId] !== undefined,
          errors: errors.ids.length > 0,
        },
      };
      const b = budgetState();
      if (b.kind === 'spent') {
        // No call: the line says when Le prof is back.
        setList(l => [
          ...l.map(e => ({ ...e, open: false })),
          { ...entry, status: 'failed', reason: 'spent' },
        ]);
        emit(entry, 'failed', { reason: 'spent' });
        return;
      }
      const req = helpRequest({
        ctx,
        state,
        ladder: a.ladder,
        level: a.level,
        kind: a.kind,
        press,
        solution: a.solution,
        ...(a.about !== undefined && { about: a.about }),
        earlier: all
          .filter(e => e.frameId === a.frameId && e.answer)
          .map(e => e.answer!.blocks as HelpBlock[]),
        profile: profileDigest(profile, ctx.pack.notes, ctx.exerciseId),
        errors,
        ...startWithOf(profile),
        menu: menu?.(ctx) ?? [],
      });
      // Earlier answers on this level fold; the new one opens.
      setList(l => [
        ...l.map(e =>
          e.frameId === a.frameId && e.level === a.level
            ? { ...e, open: false }
            : e,
        ),
        entry,
      ]);
      setPending(true);
      emit(entry, 'asked', { model: req.model });
      const controller = new AbortController();
      abort.current = controller;
      ai(req, controller.signal)
        .then(r => {
          if (r.ok) {
            update(entry.id, e => ({ ...e, status: 'ok', answer: r.answer }));
            emit(entry, 'shown', {
              model: r.answer.model,
              ms: r.answer.ms,
              usd: r.answer.costUsd,
              refusals: r.answer.refusals,
              ...(r.answer.component && {
                component: r.answer.component.component,
              }),
            });
          } else {
            update(entry.id, e => ({
              ...e,
              status: 'failed',
              reason: r.reason,
            }));
            emit(
              entry,
              r.reason === 'cancelled' ? 'cancelled' : 'failed',
              r.reason === 'cancelled'
                ? { usd: r.costUsd }
                : { reason: r.reason, usd: r.costUsd, refusals: r.refusals },
            );
          }
        })
        .catch(() => {
          update(entry.id, e => ({
            ...e,
            status: 'failed',
            reason: 'offline',
          }));
        })
        .finally(() => {
          abort.current = null;
          setPending(false);
        });
    },
    [budgetState, emit, update],
  );

  const cancel = useCallback(() => abort.current?.abort(), []);

  const toggle = useCallback(
    (entryId: string) => update(entryId, e => ({ ...e, open: !e.open })),
    [update],
  );

  const feedback = useCallback(
    (entryId: string, helped: boolean) => {
      const e = listRef.current.find(x => x.id === entryId);
      if (!e || e.helped === helped) {
        return;
      }
      update(entryId, x => ({ ...x, helped }));
      emit(e, 'feedback', { helped });
    },
    [emit, update],
  );

  return {
    enabled: o.ai !== null,
    pending,
    budget: budgetState,
    entries,
    pressesLeft,
    ask,
    cancel,
    toggle,
    feedback,
    componentEvent,
    questionEvent,
    kindEvent,
    kindOrder,
  };
}
