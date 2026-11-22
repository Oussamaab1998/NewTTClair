/**
 * The errors one act of his shows, read from the board's own verdicts
 * (docs/MISTAKES_PLAN.md, "What counts as an error"):
 * - a line of his on the question (a step or the solo sheet) the engine
 *   matched to a named slip by its calculation (`confirmed`), or to a known
 *   wrong value of the content (`known_wrong`);
 * - a card he picked that carries a misconception;
 * - a line of a similar question whose review names a slip, confirmed.
 * Never a line with no match, an ambiguous one, a slip known by its value
 * only, a small case's line, an AI guess, or «ما نعرفش». A right line on a
 * node is his fix of the errors made there. Pure.
 */
import type { StudentAct } from '../ai/checks/autoCheck';
import { stepKey, type ResolvedAnswer } from '../content/loader';
import type { QuestionCtx } from '../hybrid/conductor/conductor';
import { view } from '../hybrid/conductor/conductor';
import type { ActOut, ConductorState } from '../hybrid/conductor/types';
import { reviewSimilar } from '../method/replies';
import type { EventDraft } from '../telemetry/events';
import { noteError, noteFix, type ErrorLog, type ErrorNote } from './log';

export type FoundError = Omit<ErrorNote, 'at'> & {
  source: 'line' | 'pick' | 'similar';
};

export interface ActErrors {
  errors: FoundError[];
  fixes: { node: string; line: string }[];
}

const NONE: ActErrors = { errors: [], fixes: [] };

/** The line step that settles a node of the question's main graph. */
function frameOfNode(ctx: QuestionCtx, node: string): string | null {
  const card = ctx.pack.main?.graph.nodes.find(n => n.id === node)?.planCard;
  if (!card) {
    return null;
  }
  for (const [id, st] of ctx.frames) {
    if (st.frame.type === 'lines' && st.frame.key === card) {
      return id;
    }
  }
  return null;
}

export function errorsOfAct(
  ctx: QuestionCtx,
  before: ConductorState,
  a: StudentAct,
  r: { state: ConductorState; out: ActOut },
): ActErrors {
  const at = view(ctx, before);
  const where = {
    exerciseId: ctx.exerciseId,
    questionId: ctx.questionId,
  };
  const out: ActErrors = { errors: [], fixes: [] };

  // His lines judged on the question (a step, the solo sheet).
  for (const l of r.state.session.lines.slice(before.session.lines.length)) {
    const m = l.match;
    if (l.graph !== 'main' || !m) {
      continue;
    }
    if (m.verdict === 'slip' && m.strength === 'confirmed') {
      out.errors.push({
        ...where,
        id: `mut.${m.slip}`,
        frameId: frameOfNode(ctx, m.node) ?? at?.frameId ?? null,
        node: m.node,
        kind: 'line',
        line: l.raw,
        source: 'line',
      });
    } else if (m.verdict === 'known_wrong') {
      out.errors.push({
        ...where,
        id: m.misconception,
        frameId: at?.frameId ?? null,
        node: null,
        kind: 'line',
        line: l.raw,
        source: 'line',
      });
    } else if (m.verdict === 'credit') {
      out.fixes.push({ node: m.node, line: l.raw });
    }
  }

  // A card he picked that carries a misconception (on a step, or a sentence
  // of « Ma copie »: its own pick, D100).
  const picked =
    a.kind === 'choice' && r.out.reason === 'solo_pick_wrong'
      ? a.frame ?? null
      : a.kind === 'choice' &&
        (r.out.reason === 'pick_wrong' || r.out.reason === 'pick_again')
      ? at?.frameId ?? null
      : null;
  if (a.kind === 'choice' && picked !== null) {
    const frame = ctx.frames.get(picked)?.frame;
    const card =
      frame && 'cards' in frame
        ? (
            frame.cards as readonly { id: string; misconceptionId?: string }[]
          ).find(c => c.id === a.optionId)
        : undefined;
    if (card?.misconceptionId) {
      out.errors.push({
        ...where,
        id: card.misconceptionId,
        frameId: picked,
        node: null,
        kind: 'pick',
        line: card.id,
        source: 'pick',
      });
    }
  }

  // A similar question, reviewed when he submits it.
  if (
    a.kind === 'continue' &&
    at &&
    (r.out.reason === 'similar_review' || r.out.reason === 'similar_other')
  ) {
    const answer = ctx.loaded.answers.get(
      stepKey.main(ctx.questionId, at.frameId),
    ) as ResolvedAnswer | undefined;
    if (answer?.kind === 'method' && answer.frame === 'similar') {
      const review = reviewSimilar(
        answer.graph,
        answer.table,
        before.progress.lines,
      );
      for (const rv of review.reviews) {
        if (rv.outcome === 'slip' && rv.id && rv.strength === 'confirmed') {
          out.errors.push({
            ...where,
            id: `mut.${rv.id}`,
            frameId: at.frameId,
            node: rv.nodeId ?? null,
            kind: 'line',
            line: rv.raw,
            source: 'similar',
          });
        }
      }
    }
  }
  return out.errors.length === 0 && out.fixes.length === 0 ? NONE : out;
}

/** The log after an act: its errors noted, its right lines as fixes. */
export function withActErrors(
  log: ErrorLog,
  found: ActErrors,
  where: { exerciseId: string; questionId: string },
  now: number,
): ErrorLog {
  let next = log;
  for (const e of found.errors) {
    next = noteError(next, {
      id: e.id,
      at: now,
      exerciseId: e.exerciseId,
      questionId: e.questionId,
      frameId: e.frameId,
      node: e.node,
      kind: e.kind,
      line: e.line,
    });
  }
  for (const f of found.fixes) {
    next = noteFix(next, { ...where, ...f });
  }
  return next;
}

/** The `error_noted` events of an act (no line text in them). */
export function errorEvents(
  found: ActErrors,
  questionId: string,
): EventDraft[] {
  return found.errors.map(e => ({
    t: 'error_noted' as const,
    questionId,
    stepId: e.frameId ?? 'solo',
    misconceptionId: e.id,
    ...(e.node !== null && { node: e.node }),
    source: e.source,
  }));
}
