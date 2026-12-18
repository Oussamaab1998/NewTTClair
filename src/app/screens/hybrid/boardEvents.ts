/**
 * The lesson board's decision-data events (docs/EVENTS_PLAN.md §5.2): what
 * one act of his did, read from the engine's answer (its reason) and the
 * state before and after. Ids, verdicts and counts only: never his line.
 * Pure; useHybridSession appends the drafts to the board's session.
 */
import type { StudentAct } from '../../../ai/checks/autoCheck';
import type {
  ActOut,
  ConductorState,
  FrameView,
  Reason,
} from '../../../hybrid/conductor/types';
import type { EventDraft } from '../../../telemetry/events';

type LineResult = 'right' | 'partial' | 'wrong' | 'invalid';
type LineAct = Extract<EventDraft, { t: 'line' }>['act'];
type StepHow = NonNullable<Extract<EventDraft, { t: 'step' }>['how']>;

/** The engine's verdict on an answer, by its reason; null: the act was no answer (help, a move, the trip…). */
const RESULT_OF: Partial<Record<Reason, LineResult>> = {
  plan_ok: 'right',
  plan_wrong: 'wrong',
  read_ok: 'right',
  read_wrong: 'wrong',
  unreadable: 'invalid',
  credit: 'right',
  line_note: 'partial',
  slip_first: 'wrong',
  slip_no_reply: 'wrong',
  slip_again: 'wrong',
  slip_third: 'wrong',
  undiagnosed: 'wrong',
  pick_ok: 'right',
  pick_wrong: 'wrong',
  pick_again: 'wrong',
  stage: 'partial',
  recipe: 'right',
  recipe_wrong: 'wrong',
  case_note: 'partial',
  case_done: 'right',
  solo_credit: 'right',
  solo_note: 'partial',
  solo_wrong: 'wrong',
  solo_pick: 'right',
  solo_pick_wrong: 'wrong',
  proof_ok: 'partial',
  proof_not_enough: 'partial',
  proof_wrong: 'wrong',
  proof_done: 'right',
};

const SOLO_REASONS: ReadonlySet<Reason> = new Set([
  'solo_credit',
  'solo_note',
  'solo_wrong',
  'solo_pick',
  'solo_pick_wrong',
]);

function actOf(a: StudentAct): LineAct | null {
  switch (a.kind) {
    case 'line':
    case 'formula':
    case 'choice':
    case 'order':
    case 'list':
    case 'tap_word':
    case 'proof':
    case 'component':
      return a.kind;
    case 'proof_check':
      return 'proof';
    default:
      return null;
  }
}

/** The verdict of an answer (a component says it itself), or null. */
export function lineResult(a: StudentAct, out: ActOut): LineResult | null {
  if (actOf(a) === null) {
    return null;
  }
  if (out.reason === 'component_result') {
    const c = a.kind === 'component' ? a.result?.correct : null;
    return c === true ? 'right' : c === false ? 'wrong' : null;
  }
  return RESULT_OF[out.reason] ?? null;
}

/** What the step he was on saw before it settled. */
export interface StepSoFar {
  /** Active ms on the step (activeClock). */
  ms: number;
  /** An AI move answered him on this step. */
  ai: boolean;
  /** The ladder's end showed its answer. */
  revealed: boolean;
}

export interface ActInput {
  questionId: string;
  a: StudentAct;
  out: ActOut;
  before: ConductorState;
  after: ConductorState;
  /** view() before and after the act. */
  frameBefore: FrameView | null;
  frameAfter: FrameView | null;
  touringBefore: boolean;
  touringAfter: boolean;
  /** The first mistake the engine named in this act, if any. */
  misconceptionId: string | null;
  step: StepSoFar;
}

const howOf = (before: ConductorState, step: StepSoFar): StepHow => {
  const p = before.progress;
  return step.revealed
    ? 'after_reveal'
    : step.ai
      ? 'after_ai'
      : (p.ladder ?? 0) > 0 || p.hints > 0 || p.dontKnows > 0
        ? 'after_help'
        : p.attempts > 0
          ? 'after_wrong'
          : 'first_try';
};

const helpLevelOf = (s: ConductorState) =>
  Math.min(3, Math.max(s.progress.ladder ?? 0, s.progress.hints));

/**
 * The events of one act. `settled` / `shown`: whether the step he was on
 * settled and whether a new step became his (the hook resets its step
 * timing on `shown`).
 */
export function actEvents(i: ActInput): {
  drafts: EventDraft[];
  settled: number;
  revealed: boolean;
  shown: boolean;
} {
  const { a, out, before, after, questionId } = i;
  const drafts: EventDraft[] = [];
  const onStep = i.frameBefore?.frameId ?? null;
  const solo = before.solo?.on === true || SOLO_REASONS.has(out.reason);

  const result = lineResult(a, out);
  const act = actOf(a);
  if (result !== null && act !== null) {
    const named = result === 'wrong' ? i.misconceptionId : null;
    drafts.push({
      t: 'line',
      questionId,
      stepId: solo ? 'solo' : (onStep ?? 'trip'),
      result,
      act,
      ...(named !== null && { misconceptionId: named }),
      ...(result === 'wrong' && named === null && { unknown: true as const }),
      ...(solo && { solo: true as const }),
    });
  }

  if (out.reason === 'ladder' || out.reason === 'hint') {
    const level =
      out.reason === 'ladder' ? (after.progress.ladder ?? 1) : after.progress.hints;
    drafts.push({
      t: 'help',
      questionId,
      stepId: onStep ?? 'trip',
      action: 'level',
      level: Math.min(3, Math.max(1, level)),
    });
  }

  let revealed = false;
  if (out.reason === 'reveal' && onStep !== null) {
    revealed = true;
    drafts.push({
      t: 'step',
      questionId,
      stepId: onStep,
      action: 'revealed',
      wrong: before.progress.attempts,
      durationMs: i.step.ms,
    });
  }

  if (out.reason === 'solo_start') {
    drafts.push({ t: 'solo', questionId, stepId: 'solo', action: 'open' });
  } else if (out.reason === 'handoff') {
    drafts.push({ t: 'solo', questionId, stepId: 'solo', action: 'close' });
  } else if (
    out.reason === 'solo_proof_ok' ||
    out.reason === 'solo_proof_weak'
  ) {
    drafts.push({
      t: 'solo',
      questionId,
      stepId: a.kind === 'proof_check' ? a.frame : 'solo',
      action: 'check',
      result: out.reason === 'solo_proof_ok' ? 'ok' : 'weak',
    });
  }

  let settled = 0;
  // Steps his solo lines finished.
  const soloBefore = new Set(before.solo?.done ?? []);
  for (const id of after.solo?.done ?? []) {
    if (!soloBefore.has(id)) {
      settled += 1;
      drafts.push({
        t: 'step',
        questionId,
        stepId: id,
        action: 'settled',
        how: 'solo',
      });
    }
  }
  // The step he was on, credited (the route moved on, or the question ended).
  const moved =
    !i.touringBefore &&
    before.solo?.on !== true &&
    out.reason !== 'handoff' &&
    (after.at > before.at || (after.done && !before.done));
  if (moved && onStep !== null) {
    settled += 1;
    drafts.push({
      t: 'step',
      questionId,
      stepId: onStep,
      action: 'settled',
      how: howOf(before, i.step),
      wrong: before.progress.attempts,
      helpLevel: i.step.revealed ? 3 : helpLevelOf(before),
      durationMs: i.step.ms,
    });
  }

  // A new step is his: after a credit, at the end of the trip, back from the sheet.
  const shown =
    !after.done &&
    !i.touringAfter &&
    after.solo?.on !== true &&
    i.frameAfter !== null &&
    (after.at !== before.at ||
      i.touringBefore ||
      (before.solo?.on === true && out.reason === 'handoff'));
  if (shown && i.frameAfter) {
    drafts.push({
      t: 'step',
      questionId,
      stepId: i.frameAfter.frameId,
      action: 'shown',
      kind: i.frameAfter.type,
    });
  }
  return { drafts, settled, revealed, shown };
}
