/**
 * The hybrid conductor (plan v2 A2): walks a method question frame by frame
 * in the student's own order, judges every act with the engine, and returns
 * the prepared reply (src/method/replies.ts, the content's hints) plus the
 * tier that should answer: instant (no AI call), light (Haiku) or deep
 * (Sonnet), with the reason. Pure: (context, state, act) -> (state, out).
 * Only an engine credit, a right pick or a finished stage moves the route;
 * an AI move can change what he reads, never where he is.
 *
 * A card that has a prepared small example (src/ai/move/prepared.ts, a
 * probability tree counted whole) opens it by itself on the second «ما
 * نعرفش», free, before any AI call (fix list S1); its lines are judged on
 * the example first, and the bridge (bridge.ts) brings him back.
 *
 * Not used by design (excluded from the hybrid lesson, plan v2): the old
 * variants (sim-1-total-1/2, alt-1-s4-boxes), the deep dive dd_count_draws,
 * the c_total walkthrough, the third hint of each frame (it gives the
 * formula), and the planner's self-report / offer / escalate machinery.
 */
import {
  autoCheck,
  recordLine,
  type StudentAct,
} from '../../ai/checks/autoCheck';
import { judgeLine } from '../../ai/tools/compute';
import { mathSegments } from '../../ai/checks/freeText';
import type { GraphVerdict } from '../../ai/checks/lines';
import { preparedFor, preparedForCard } from '../../ai/move/prepared';
import type { QuestionPack } from '../../ai/packs/build';
import {
  credit,
  newSession,
  restoreRuntime,
  workedSet,
  type CaseSpec,
  type SessionRuntime,
} from '../../ai/session/state';
import { exercisePack } from '../../ai/tutor';
import { ladderFor } from '../../content/help/help';
import {
  stepKey,
  type LoadedExercise,
  type ResolvedAnswer,
} from '../../content/loader';
import type { MethodFrameStep, Rich, Step } from '../../content/schema';
import { buildContent, type LessonContent } from '../../lesson/session/lesson';
import {
  evaluateLine,
  type LineEvaluation,
  type LineOutcome,
} from '../../method/frame';
import { isLineNode, type Graph } from '../../method/graph';
import { copyOf } from '../../proof/copy';
import { stepsOf, type ProofSpec } from '../../proof/schema';
import { soloCheck, weakOutcome } from '../../proof/solo';
import {
  EMPTY_PROOF,
  applyProofAct,
  proofComplete,
  type ProofAct,
  type ProofState,
} from '../../proof/state';
import { evalChain, isLiteralValue, lineLatex } from '../../method/lineChain';
import { recap } from '../../method/narration';
import {
  replyForCards,
  replyForLine,
  replyForPlan,
  replyForRead,
  replyForRecipe,
  replyForRepairStage,
  reviewSimilar,
  withMistakePicture,
  type ReplyPart,
} from '../../method/replies';
import {
  methodRevealRich,
  nextShortFor,
  stepOrderFor,
} from '../../method/route';
import { treeCaseView } from '../figure';
import type { Move } from '../mover';
import {
  isTouring,
  newTour,
  tourAct,
  tourFor,
  tourReplaces,
  type Carried,
  type Trip,
} from '../tour/tour';
import {
  tierOf,
  type ActOut,
  type ConductorState,
  type FrameProgress,
  type FrameView,
  type ProofRecord,
  type Reason,
  type SoloPart,
  type SoloProgress,
} from './types';
import { caseBridge, treeBridge, treeOpening } from './bridge';

/** The longest line kept (as in the lesson). */
const LINE_MAX = 200;
/** Hints of the ladder the conductor gives (the third one gives the formula). */
const HINTS_USED = 2;
/** Wrong plans before the plan is shown. */
const PLAN_SHOWN_AFTER = 3;

/** Everything the conductor reads but never stores (rebuilt from the content). */
export interface QuestionCtx {
  exerciseId: string;
  questionId: string;
  loaded: LoadedExercise;
  content: LessonContent;
  pack: QuestionPack;
  /** The method frames by id. */
  frames: Map<string, MethodFrameStep>;
  /** The steps of the method group (for his order). */
  groupSteps: readonly Step[];
  /** The question trip (src/content/trips.*.json), or null. */
  tour: Trip | null;
}

export function questionCtx(
  loaded: LoadedExercise,
  raw: Parameters<typeof exercisePack>[1],
  questionId: string,
): QuestionCtx {
  const content = buildContent(loaded, questionId);
  const pack = exercisePack(loaded, raw).questions.get(questionId);
  if (!pack) {
    throw new Error(`no question ${questionId}`);
  }
  const frames = new Map<string, MethodFrameStep>();
  let groupSteps: readonly Step[] = [];
  for (const g of content.question.groups) {
    for (const s of g.steps) {
      if (s.kind === 'mframe') {
        frames.set(s.id, s);
        groupSteps = g.steps;
      }
    }
  }
  const hasPlan = [...frames.values()].some(st => st.frame.type === 'plan');
  return {
    exerciseId: loaded.exercise.id,
    questionId,
    loaded,
    content,
    pack,
    frames,
    groupSteps,
    tour: hasPlan ? tourFor(loaded.exercise.id, questionId) : null,
  };
}

const emptyProgress = (): FrameProgress => ({
  attempts: 0,
  dontKnows: 0,
  hints: 0,
  slips: {},
  shown: [],
  lines: [],
  stage: 0,
  listFails: 0,
});

/**
 * A new question. With a trip, the trip is shown first and the plan and the
 * word to read leave the route (the trip shows them); `carried` are his
 * results of earlier questions (from the records), for the road and reuse.
 */
export function startQuestion(
  ctx: QuestionCtx,
  opts: { carried?: Carried } = {},
): ConductorState {
  const rt = newSession(
    ctx.exerciseId,
    ctx.questionId,
    ctx.pack.main,
    ctx.pack.given,
  );
  return {
    v: 1,
    exerciseId: ctx.exerciseId,
    questionId: ctx.questionId,
    route: [...ctx.frames.keys()].filter(
      id => !ctx.tour || !tourReplaces(ctx.frames.get(id)!),
    ),
    at: 0,
    progress: emptyProgress(),
    planOrder: null,
    facts: {},
    picks: {},
    nodeLines: {},
    session: rt.state,
    turn: 0,
    done: ctx.frames.size === 0,
    onCase: null,
    tour: ctx.tour ? newTour() : null,
    carried: opts.carried ?? {},
  };
}

const frameOf = (ctx: QuestionCtx, s: ConductorState) => {
  const id = s.route[s.at];
  return id === undefined ? undefined : ctx.frames.get(id);
};

const answerOf = (ctx: QuestionCtx, step: MethodFrameStep) =>
  ctx.loaded.answers.get(stepKey.main(ctx.questionId, step.id)) as
    | ResolvedAnswer
    | undefined;

/** The frame he is on; null after the end and while the trip is shown (see roadView). */
export function view(ctx: QuestionCtx, s: ConductorState): FrameView | null {
  const step = s.done || isTouring(ctx, s) ? undefined : frameOf(ctx, s);
  if (!step) {
    return null;
  }
  return {
    frameId: step.id,
    type: step.frame.type,
    prompt: 'prompt' in step ? (step.prompt as Rich) : null,
    header: 'header' in step ? (step.header as FrameView['header']) : null,
    hintsLeft: hintsLeft(step, s.progress),
    ladder: ladderOf(ctx, step) ? s.progress.ladder ?? 0 : null,
    ...proofViewOf(ctx, s, step),
  };
}

/**
 * A proof frame's record, its line steps filled from his credited lines: a
 * line step is done when its plan card's main node is credited (he wrote it
 * in that card's lines frame before the proof).
 */
function proofRecordOf(
  s: ConductorState,
  frameId: string,
  spec: ProofSpec,
  graph: Graph,
): ProofRecord {
  const rec = s.proofs?.[frameId] ?? { state: EMPTY_PROOF, last: null };
  const credited = new Set(s.session.credited.main ?? []);
  const claims = { ...rec.state.claims };
  for (const st of stepsOf(spec)) {
    const claim = st.claim;
    if (claim.kind !== 'line') {
      continue;
    }
    const node = graph.nodes.find(n => n.planCard === claim.card && n.main);
    if (node && credited.has(node.id)) {
      claims[st.id] = { ok: true, value: s.nodeLines[node.id] ?? '' };
    }
  }
  return { ...rec, state: { ...rec.state, claims } };
}

function proofViewOf(
  ctx: QuestionCtx,
  s: ConductorState,
  step: MethodFrameStep,
): Pick<FrameView, 'proof'> {
  if (step.frame.type !== 'proof') {
    return {};
  }
  const answer = answerOf(ctx, step);
  if (answer?.kind !== 'method' || answer.frame !== 'proof') {
    return {};
  }
  return {
    proof: {
      spec: step.frame.spec,
      record: proofRecordOf(s, step.id, step.frame.spec, answer.graph),
    },
  };
}

/** The help ladder of a step (src/content/help), or null: the old hints. */
const ladderOf = (ctx: QuestionCtx, step: MethodFrameStep) =>
  step.frame.type === 'lines' ||
  step.frame.type === 'cards' ||
  step.frame.type === 'proof'
    ? ladderFor(ctx.exerciseId, ctx.questionId, step.id)
    : null;

/** The ladder's levels: the idea, a solved example, the method on our numbers. */
export const LADDER_LEVELS = 3;

function hintsLeft(step: MethodFrameStep, p: FrameProgress): number {
  const hints = 'hints' in step ? (step.hints as Rich[] | undefined) ?? [] : [];
  return Math.max(0, Math.min(HINTS_USED, hints.length) - p.hints);
}

/**
 * The next hint of the old ladder (not counted yet); null when none is left,
 * and always on a step with a help ladder (its levels replace the hints:
 * an AI reply or a chat message never uses one up).
 */
function nextHint(
  step: MethodFrameStep,
  p: FrameProgress,
  ctx?: QuestionCtx,
): ReplyPart | null {
  if (ctx && ladderOf(ctx, step)) {
    return null;
  }
  if (hintsLeft(step, p) === 0) {
    return null;
  }
  const rich = ((step as { hints?: Rich[] }).hints ?? [])[p.hints];
  return rich ? { kind: 'feedback', tone: 'info', rich } : null;
}

/**
 * A prepared reply for an AI tier ending with the next hint: the hint counts
 * only if the prepared reply is shown (applyFallback), an AI move keeps it.
 */
const withHint = (o: ActOut, hint: ReplyPart | null): ActOut =>
  hint ? { ...o, reply: [...o.reply, hint], hintPending: true } : o;

/**
 * An AI move was shown. It never moves the route; a move on a small case
 * keeps the case (his next lines may be about it).
 */
export function applyMove(prev: ConductorState, move: Move): ConductorState {
  if (!move.case) {
    return prev;
  }
  const s = JSON.parse(JSON.stringify(prev)) as ConductorState;
  s.session.cases[move.case.id] = move.case.spec;
  s.onCase = move.case.id;
  return s;
}

/** The prepared reply was shown instead of an AI move: its hint is used up. */
export function applyFallback(prev: ConductorState, o: ActOut): ConductorState {
  if (!o.hintPending || o.tier === 'instant') {
    return prev;
  }
  const s = JSON.parse(JSON.stringify(prev)) as ConductorState;
  s.progress.hints += 1;
  return s;
}

function advance(s: ConductorState): void {
  s.at += 1;
  // Steps he finished alone on the solo sheet are not asked again.
  const done = s.solo?.done ?? [];
  while (s.at < s.route.length && done.includes(s.route[s.at]!)) {
    s.at += 1;
  }
  s.progress = emptyProgress();
  if (s.at >= s.route.length) {
    s.done = true;
  }
}

const out = (
  reason: Reason,
  reply: ReplyPart[],
  advanced = false,
  extra: Partial<ActOut> = {},
): ActOut => ({ tier: tierOf(reason), reason, reply, advanced, ...extra });

/** One student act: the new state and what to answer. */
export function act(
  ctx: QuestionCtx,
  prev: ConductorState,
  a: StudentAct,
): { state: ConductorState; out: ActOut } {
  const s = JSON.parse(JSON.stringify(prev)) as ConductorState;
  if (isTouring(ctx, s)) {
    s.turn += 1;
    s.session.turn = s.turn;
    // «نكتب الحل وحدي» on the paper: the trip ends as with «نبداو», the sheet opens.
    if (a.kind === 'solo') {
      tourAct(ctx, s, { kind: 'continue' });
      return { state: s, out: soloStart(ctx, s) };
    }
    return { state: s, out: tourAct(ctx, s, a) ?? out('not_now', []) };
  }
  const step = s.done ? undefined : frameOf(ctx, s);
  if (!step) {
    return { state: s, out: out('not_now', []) };
  }
  s.turn += 1;
  s.session.turn = s.turn;
  const rt = restoreRuntime(s.session, ctx.pack.main);
  const p = s.progress;

  if (a.kind === 'solo') {
    return {
      state: s,
      out: s.solo?.on ? out('not_now', []) : soloStart(ctx, s),
    };
  }
  if (s.solo?.on) {
    return soloAct(ctx, s, a);
  }
  if (a.kind === 'steps') {
    return { state: s, out: out('not_now', []) };
  }

  if (a.kind === 'dont_know') {
    p.dontKnows += 1;
    s.session.dontKnows += 1;
    // A step with a help ladder: each press opens the next level, then the
    // solution; no AI call, nothing that asks him a question.
    if (ladderOf(ctx, step)) {
      const level = p.ladder ?? 0;
      if (level < LADDER_LEVELS) {
        p.ladder = level + 1;
        return { state: s, out: out('ladder', []) };
      }
      const answer = answerOf(ctx, step);
      return {
        state: s,
        out: out(
          'reveal',
          answer
            ? [
                {
                  kind: 'feedback',
                  tone: 'info',
                  rich: methodRevealRich(step, answer),
                },
              ]
            : [],
        ),
      };
    }
    // On a small tree example he is stuck on the example: its own hint, once.
    const caseHint = treeCaseHint(ctx, s);
    if (caseHint) {
      return { state: s, out: out('case_note', [caseHint]) };
    }
    const hint = nextHint(step, p, ctx);
    if (p.dontKnows === 1 && hint) {
      p.hints += 1;
      return { state: s, out: out('hint', [hint]) };
    }
    // Stuck again on a card that has a prepared small example: it opens by
    // itself, free, before any AI call (S1). Its counts are on screen from
    // now on (known numbers).
    const example =
      step.frame.type === 'lines'
        ? preparedForCard(ctx.exerciseId, ctx.questionId, step.frame.key)
        : null;
    const counts = example ? treeCaseView(example) : null;
    if (example && counts && s.session.cases[example.id] === undefined) {
      s.session.cases[example.id] = example.spec;
      s.onCase = example.id;
      for (const n of counts.visible) {
        if (!s.session.known.includes(String(n))) {
          s.session.known.push(String(n));
        }
      }
      return { state: s, out: out('case_open', [treeOpening()]) };
    }
    // Stuck again: the deep tier finds a smaller step; the prepared reply is
    // the next hint, else what "show me" gives (he still writes it himself).
    const answer = answerOf(ctx, step);
    if (hint || !answer) {
      return { state: s, out: withHint(out('stuck_again', []), hint) };
    }
    return {
      state: s,
      out: out('stuck_again', [
        {
          kind: 'feedback',
          tone: 'info',
          rich: methodRevealRich(step, answer),
        },
      ]),
    };
  }
  if (a.kind === 'free') {
    // A sentence with a calculation in it is his own claim: the deep tier tests it.
    const claim = mathSegments(a.text).length > 0;
    return {
      state: s,
      out: withHint(
        out(claim ? 'claim' : 'free_text', [
          { kind: 'student', content: { kind: 'typed', raw: a.text } },
        ]),
        nextHint(step, p, ctx),
      ),
    };
  }

  const f = step.frame;
  // On a small case an AI move proposed: he lists its groups, or comes back.
  if (s.onCase) {
    const spec = s.session.cases[s.onCase];
    if (a.kind === 'continue') {
      s.onCase = null;
      return { state: s, out: out('case_back', []) };
    }
    if (a.kind === 'list' && spec && spec.kind !== 'tree') {
      const r = autoCheck(
        a,
        { kind: 'list', case_id: s.onCase, size: spec.k },
        rt,
        ctx.pack,
      );
      const complete =
        (r.result.engine as { complete?: boolean } | undefined)?.complete ===
        true;
      // A box listed whole: the case closes, the bridge leads to the question.
      if (complete && spec.kind === 'box') {
        s.onCase = null;
        return { state: s, out: out('case_done', caseBridge(ctx, rt, spec)) };
      }
      return {
        state: s,
        out: out('case_line', [
          complete
            ? { kind: 'message', tone: 'success', message: 'correct' }
            : { kind: 'message', tone: 'info', message: 'wrong' },
        ]),
      };
    }
  }
  // He used a component an AI move showed («كمّلت»): worth a remark; the
  // route stays. The tap carries no answer, so it never spends or shows a
  // hint: the prepared reply only sends him back to his step.
  if (a.kind === 'component' && f.type !== 'repair') {
    const prompt = view(ctx, s)?.prompt;
    return {
      state: s,
      out: out(
        'component_result',
        prompt ? [{ kind: 'feedback', tone: 'info', rich: prompt }] : [],
      ),
    };
  }
  switch (f.type) {
    case 'plan': {
      if (a.kind !== 'order') {
        break;
      }
      const order = a.ids.slice(0, 8);
      const { verdict, parts } = replyForPlan(f.cards, order);
      if (verdict.ok) {
        s.planOrder = order;
        s.session.planOrder = order;
        const route = stepOrderFor(ctx.groupSteps, order).filter(id =>
          ctx.frames.has(id),
        );
        s.route = route;
        s.at = route.indexOf(step.id);
        advance(s);
        return { state: s, out: out('plan_ok', parts, true) };
      }
      p.attempts += 1;
      const answer = answerOf(ctx, step);
      if (p.attempts >= PLAN_SHOWN_AFTER && answer) {
        return {
          state: s,
          out: out('plan_shown', [
            ...parts,
            {
              kind: 'feedback',
              tone: 'info',
              rich: methodRevealRich(step, answer),
            },
          ]),
        };
      }
      return { state: s, out: out('plan_wrong', parts) };
    }
    case 'read': {
      if (a.kind !== 'tap_word') {
        break;
      }
      const { verdict, parts } = replyForRead(f, a.token.slice(0, 40));
      if (verdict.ok) {
        s.facts = { ...s.facts, ...verdict.effect };
        advance(s);
        return { state: s, out: out('read_ok', parts, true) };
      }
      p.attempts += 1;
      return { state: s, out: out('read_wrong', parts) };
    }
    case 'lines':
      if (a.kind === 'line') {
        return { state: s, out: onLine(ctx, s, rt, step, a) };
      }
      break;
    case 'cards': {
      if (a.kind !== 'choice') {
        break;
      }
      const answer = answerOf(ctx, step);
      if (answer?.kind !== 'method' || answer.frame !== 'cards') {
        break;
      }
      const reply = replyForCards(f, a.optionId, {
        graph: answer.graph,
        lines: s.nodeLines,
        misconceptions: ctx.loaded.misconceptions,
        shown: p.shown,
      });
      if (!reply) {
        break;
      }
      if (reply.verdict.correct) {
        s.picks[step.id] = a.optionId;
        advance(s);
        return { state: s, out: out('pick_ok', reply.parts, true) };
      }
      p.attempts += 1;
      if (reply.verdict.explained !== undefined) {
        p.shown.push(reply.verdict.explained);
      }
      return {
        state: s,
        out: out(
          p.attempts === 1 ? 'pick_wrong' : 'pick_again',
          withMistakePicture(step, reply.verdict.explained, reply.parts),
        ),
      };
    }
    case 'proof': {
      if (a.kind !== 'proof') {
        break;
      }
      const answer = answerOf(ctx, step);
      if (answer?.kind !== 'method' || answer.frame !== 'proof') {
        break;
      }
      const before = proofRecordOf(s, step.id, f.spec, answer.graph);
      const r = applyProofAct(f.spec, before.state, a.act, true);
      s.proofs = { ...(s.proofs ?? {}), [step.id]: { state: r.state, last: r.outcome } };
      switch (r.outcome.result) {
        case 'ok':
          if (proofComplete(f.spec, r.state)) {
            advance(s);
            return { state: s, out: out('proof_done', [], true) };
          }
          return { state: s, out: out('proof_ok', []) };
        case 'wrong':
          p.attempts += 1;
          return { state: s, out: out('proof_wrong', []) };
        case 'not_enough':
          return { state: s, out: out('proof_not_enough', []) };
        default:
          return { state: s, out: out('not_now', []) };
      }
    }
    case 'repair': {
      const answer = answerOf(ctx, step);
      const st = f.stages[p.stage];
      const rs =
        answer?.kind === 'method' && answer.frame === 'repair'
          ? answer.stages[p.stage]
          : undefined;
      const value =
        a.kind === 'component'
          ? ({ explored: true } as const)
          : a.kind === 'continue'
          ? ({ ack: true } as const)
          : a.kind === 'list'
          ? { list: a.groups }
          : a.kind === 'line'
          ? { mline: a.raw }
          : a.kind === 'choice'
          ? { card: a.optionId }
          : null;
      if (!st || !rs || !value) {
        break;
      }
      const reply = replyForRepairStage(st, rs, value, {
        listFails: p.listFails,
        misconceptions: ctx.loaded.misconceptions,
        lines: s.nodeLines,
        lineMax: LINE_MAX,
      });
      if (reply.listFailed) {
        p.listFails += 1;
      }
      let advanced = false;
      if (reply.done) {
        p.stage += 1;
        p.listFails = 0;
        if (p.stage >= f.stages.length) {
          advance(s);
          advanced = true;
        }
      }
      // What he saw in a component is worth a remark; the stage moves without it.
      return {
        state: s,
        out: out(
          a.kind === 'component' ? 'component_result' : 'stage',
          reply.parts,
          advanced,
        ),
      };
    }
    case 'recipe': {
      if (a.kind !== 'order') {
        break;
      }
      const reply = replyForRecipe(f, a.ids);
      if (!reply) {
        break;
      }
      if (reply.wrong) {
        return { state: s, out: out('recipe_wrong', reply.parts) };
      }
      advance(s);
      return { state: s, out: out('recipe', reply.parts, true) };
    }
    case 'similar': {
      if (a.kind === 'line') {
        const raw = a.raw.slice(0, LINE_MAX);
        p.lines.push(raw);
        // Nothing is said while he writes; the review comes on submit.
        return {
          state: s,
          out: out('similar_line', [
            { kind: 'student', content: { kind: 'typed', raw } },
          ]),
        };
      }
      const answer = answerOf(ctx, step);
      if (
        a.kind !== 'continue' ||
        p.lines.length === 0 ||
        answer?.kind !== 'method' ||
        answer.frame !== 'similar'
      ) {
        break;
      }
      const review = reviewSimilar(answer.graph, answer.table, p.lines);
      const other = review.reviews.some(r => r.outcome === 'other');
      advance(s);
      return {
        state: s,
        out: out(
          other ? 'similar_other' : 'similar_review',
          review.parts,
          true,
        ),
      };
    }
  }
  return { state: s, out: out('not_now', []) };
}

/**
 * The hint of the small tree example he is on, the first time he says «ما
 * نعرفش» there (null: no tree open, no hint authored, or given already).
 */
function treeCaseHint(ctx: QuestionCtx, s: ConductorState): ReplyPart | null {
  const id = s.onCase;
  if (id === null || s.session.cases[id]?.kind !== 'tree') {
    return null;
  }
  const given = s.progress.caseHints ?? [];
  const hint = preparedFor(ctx.exerciseId, ctx.questionId).find(
    e => e.id === id,
  )?.hint;
  if (!hint || given.includes(id)) {
    return null;
  }
  s.progress.caseHints = [...given, id];
  return { kind: 'feedback', tone: 'info', rich: hint };
}

/**
 * A line while a small tree example is open, judged on the example first
 * (the node it rehearses). Right: the example closes with the bridge to the
 * question. A known slip: its prepared text, at once. Null: the line is the
 * question's (it credits it, so he is back there), or it is not a finished
 * line (the usual notes). Anything else is about the example: nothing is
 * counted against him on the question's step.
 */
function treeCaseLine(
  ctx: QuestionCtx,
  s: ConductorState,
  rt: SessionRuntime,
  caseId: string,
  spec: Extract<CaseSpec, { kind: 'tree' }>,
  raw: string,
  ev: LineEvaluation,
): ActOut | null {
  const expect = { kind: 'node' as const, graph: caseId, node: spec.node };
  const typed: ReplyPart = { kind: 'student', content: { kind: 'typed', raw } };
  const wrong: ReplyPart = { kind: 'message', tone: 'info', message: 'wrong' };
  const match = judgeLine(rt, raw, expect).match;
  if (match?.verdict === 'credit') {
    // Built before his line joins the session (see treeBridge).
    const bridge = treeBridge(ctx, rt, spec, raw);
    recordLine(rt, raw, expect);
    s.onCase = null;
    return out('case_done', [typed, ...bridge]);
  }
  if (match?.verdict === 'slip') {
    recordLine(rt, raw, expect);
    const lib = ctx.loaded.misconceptions.get(`mut.${match.slip}`);
    const text = lib?.feedbackConfirmed ?? lib?.feedback;
    return text
      ? out('case_note', [
          typed,
          { kind: 'feedback', tone: 'warning', rich: text },
        ])
      : out('case_line', [typed, wrong]);
  }
  const o = ev.outcome.kind;
  if (
    o === 'credit' ||
    o === 'support' ||
    o === 'unreadable' ||
    o === 'unfinished' ||
    o === 'mismatch'
  ) {
    return null;
  }
  recordLine(rt, raw, expect);
  return out('case_line', [typed, wrong]);
}

/**
 * His line of a node he finished in two lines: the earlier calculation,
 * then this line. When this line starts where the earlier one stopped
 * (`3/12 = 1/4` after `… = 3/12`) that side is written once; a line that is
 * only values continues the earlier one; a line with a calculation of its
 * own stands alone. The line just written is the session's last.
 */
function joinedLine(s: ConductorState, node: string, raw: string): string {
  const earlier = s.session.lines
    .slice(0, -1)
    .filter(
      l =>
        l.graph === 'main' &&
        l.match?.verdict === 'credit' &&
        l.match.node === node,
    )
    .at(-1)?.raw;
  if (earlier === undefined) {
    return raw;
  }
  const tidy = (side: string | undefined) => (side ?? '').replace(/\s+/g, '');
  const sides = raw.split('=');
  const chain = evalChain(raw);
  const onlyValues =
    chain.kind === 'bare' ||
    (chain.kind === 'chain' && chain.sides.every(x => isLiteralValue(x.ast)));
  const rest =
    tidy(earlier.split('=').at(-1)) === tidy(sides[0])
      ? sides.slice(1)
      : onlyValues
      ? sides
      : [];
  const joined = rest.length > 0 ? [earlier, ...rest].join('=') : raw;
  return joined.length <= LINE_MAX ? joined : raw;
}

/** His lines on a step written with a letter that the board accepted (a step on the way, or its end), oldest first. */
function exprLinesOf(s: ConductorState, node: string): string[] {
  return s.session.lines
    .filter(
      l =>
        l.graph === 'main' &&
        (l.match?.verdict === 'support' || l.match?.verdict === 'credit') &&
        l.match.node === node,
    )
    .map(l => l.raw);
}

/** The board's verdict on a line with a letter, in the shared session's words. */
function exprMatch(o: LineOutcome, node: string): GraphVerdict {
  switch (o.kind) {
    case 'credit':
      return {
        verdict: 'credit',
        node,
        derivation: 'exact',
        unsimplified: false,
        completes: o.completes,
      };
    case 'support':
    case 'limit_form':
      return { verdict: 'support', node, derivation: 'exact' };
    case 'repeat':
      return { verdict: 'repeat', node };
    case 'mutation':
      return { verdict: 'slip', slip: o.id, node, strength: o.strength };
    case 'skipped':
      // A goal he knew, with no calculation: right, not credited, no mistake.
      return { verdict: 'unexplained', node };
    default:
      return { verdict: 'no_match' };
  }
}

function onLine(
  ctx: QuestionCtx,
  s: ConductorState,
  rt: SessionRuntime,
  step: MethodFrameStep,
  a: Extract<StudentAct, { kind: 'line' }>,
): ActOut {
  const f = step.frame;
  const answer = answerOf(ctx, step);
  if (
    f.type !== 'lines' ||
    answer?.kind !== 'method' ||
    answer.frame !== 'lines'
  ) {
    return out('not_now', []);
  }
  const p = s.progress;
  let raw = a.raw.slice(0, LINE_MAX);
  const credited = new Set(s.session.credited.main ?? []);
  const worked = workedSet(s.session, 'main');
  // A step written with a letter or relations: his accepted lines on it, oldest first.
  const exprMain = answer.graph.nodes.find(
    n => n.planCard === f.key && n.main && isLineNode(n),
  );
  const accepted = exprMain ? exprLinesOf(s, exprMain.id) : [];
  // A limit's value after its rewriting: the rewriting's lines are its work (D99).
  const earlier = (exprMain?.limit?.workFrom ?? []).flatMap(id =>
    exprLinesOf(s, id),
  );
  let ev = evaluateLine({
    raw,
    graph: answer.graph,
    table: answer.table,
    card: f.key,
    credited,
    extra: answer.extra,
    worked,
    accepted,
    earlier,
  });
  // An ambiguous division ("720/3*2*1"): he says how he meant it first.
  if (ev.readback && !a.readback) {
    return out('readback', [], false, {
      readback: { literal: raw, grouped: ev.readback.grouped },
    });
  }
  if (ev.readback && a.readback === 'grouped') {
    raw = ev.readback.grouped;
    ev = evaluateLine({
      raw,
      graph: answer.graph,
      table: answer.table,
      card: f.key,
      credited,
      extra: answer.extra,
      worked,
    });
  }
  // On a small case an AI move proposed, the case judges first: a line it
  // reads (right or a slip) is about the case (its right lines often look
  // like steps of the exam's urn: 6 on a box of four is also 3!). A box's
  // groups found close the case with the bridge to the question. Anything
  // else is judged on the question, and a line the question credits brings
  // him back.
  const spec = s.onCase ? s.session.cases[s.onCase] : undefined;
  if (s.onCase && spec?.kind === 'tree') {
    const onCase = treeCaseLine(ctx, s, rt, s.onCase, spec, raw, ev);
    if (onCase) {
      return onCase;
    }
  } else if (s.onCase && spec) {
    const expect = {
      kind: 'node' as const,
      graph: s.onCase,
      node:
        spec.kind === 'box' ? 'groups' : f.key === 'ratio' ? 'result' : f.key,
    };
    const peek = judgeLine(rt, raw, expect).match?.verdict;
    if (peek && peek !== 'no_match') {
      const { line } = recordLine(rt, raw, expect);
      const right = line.match?.verdict === 'credit';
      const typed: ReplyPart = {
        kind: 'student',
        content: { kind: 'typed', raw },
      };
      if (right && spec.kind === 'box') {
        s.onCase = null;
        return out('case_done', [typed, ...caseBridge(ctx, rt, spec)]);
      }
      return out('case_line', [
        typed,
        right
          ? { kind: 'message', tone: 'success', message: 'correct' }
          : { kind: 'message', tone: 'info', message: 'wrong' },
      ]);
    }
  }
  if (
    s.onCase &&
    (ev.outcome.kind === 'credit' || ev.outcome.kind === 'support')
  ) {
    s.onCase = null;
  }
  const main = answer.graph.nodes.find(n => n.planCard === f.key && n.main);
  // The line goes into the shared session (his L1.., the values he wrote),
  // but only the conductor credits: the recorder's own credit is undone
  // (an unsimplified 60/120 is not the result yet).
  const before = [...(s.session.credited.main ?? [])];
  const recorded = recordLine(
    rt,
    raw,
    main ? { kind: 'node', graph: 'main', node: main.id } : null,
  );
  s.session.credited.main = before;
  if (exprMain) {
    // The recorder reads numbers only: the board's verdict is the line's.
    recorded.line.graph = 'main';
    recorded.line.match = exprMatch(ev.outcome, exprMain.id);
  } else if (
    ev.outcome.kind === 'mutation' &&
    (recorded.line.match?.verdict === 'credit' ||
      recorded.line.match?.verdict === 'support')
  ) {
    // A trap (the right value by a road the question forbids: C(10,4)
    // computed on the Pascal card) is a slip on the board; the recorder,
    // which matches values only, would keep it as a credit for the AI
    // digest and «Mes erreurs». The board's slip is the line's verdict.
    recorded.line.graph = 'main';
    recorded.line.match = exprMatch(ev.outcome, ev.outcome.nodeId);
  }
  const replied = replyForLine(ev.outcome, {
    raw,
    misconceptions: ctx.loaded.misconceptions,
    shown: p.shown,
    target:
      step.target &&
      answer.graph.nodes.some(n => n.planCard === f.key && n.role === 'result')
        ? step.target
        : null,
    recap: () =>
      recap(
        step.short ?? { ar: [{ ar: '?' }] },
        nextShortFor(step, f.cardId, s.planOrder ?? undefined),
        raw,
      ),
  });
  // A right line named by a formula (f(−x), p(A ∩ F)) is read back with its
  // name, «f(−x) = …», when he wrote the value alone; the note then only says
  // it is right (owner, 2026-11-22: «هذا السطر يحسب» was not clear).
  const named = replied.parts.find(
    x => x.kind === 'note' && x.note.kind === 'credit',
  );
  const readBack =
    named?.kind === 'note' &&
    named.note.kind === 'credit' &&
    named.note.label !== undefined &&
    !/[=<>\u2264\u2265\u21D4\u21D2]/.test(raw)
      ? named.note.label
      : undefined;
  // A line written with a letter is shown as math (his own writing, drawn).
  const reply =
    exprMain || readBack !== undefined
      ? {
          ...replied,
          parts: replied.parts.map(
            (x): ReplyPart =>
              x.kind === 'student' && x.content.kind === 'typed'
                ? {
                    kind: 'student',
                    content: {
                      kind: 'rich',
                      rich: {
                        math:
                          readBack !== undefined
                            ? `${readBack} = ${lineLatex(raw)}`
                            : lineLatex(raw),
                      },
                    },
                  }
                : x,
          ),
        }
      : replied;
  const v = reply.verdict;
  if (v.kind === 'unreadable') {
    return out('unreadable', reply.parts);
  }
  if (v.kind === 'ungraded') {
    return out('line_note', reply.parts);
  }
  if (v.kind === 'credit') {
    if (!v.unsimplified) {
      credit(s.session, 'main', v.node);
      // A node that asks for its calculation (`proof`), written on an
      // earlier line and finished now (`… = 3/12`, then `3/12 = 1/4`): the
      // two lines together are his line of the node.
      const proof =
        answer.graph.nodes.find(n => n.id === v.node)?.proof === true;
      s.nodeLines[v.node] = exprMain
        ? [...accepted, raw].join('\n')
        : proof && worked.has(v.node)
        ? joinedLine(s, v.node, raw)
        : raw;
    }
    if (v.completes) {
      advance(s);
      return out('credit', reply.parts, true);
    }
    return out('line_note', reply.parts);
  }
  // A wrong line.
  p.attempts += 1;
  if (v.explained !== undefined) {
    p.shown.push(v.explained);
  }
  let reason: Reason;
  if (v.misconceptionId === undefined) {
    reason = 'undiagnosed';
  } else {
    const seen = (p.slips[v.misconceptionId] ?? 0) + 1;
    p.slips[v.misconceptionId] = seen;
    reason =
      seen === 1
        ? v.explained !== undefined
          ? 'slip_first'
          : 'slip_no_reply'
        : seen === 2
        ? 'slip_again'
        : 'slip_third';
  }
  // A prepared reply never ends with nothing new: when it explains nothing,
  // the next hint goes with it. A mistake explained now brings its picture.
  const explains = reply.parts.some(x => x.kind === 'feedback');
  const parts = withMistakePicture(step, v.explained, reply.parts);
  return tierOf(reason) !== 'instant' && !explains
    ? withHint(out(reason, parts), nextHint(step, p, ctx))
    : out(reason, parts);
}

// ---------------------------------------------------------------------------
// Written alone (student test 2026-11-18): the solo sheet, « Ma copie ».

/** A pick that is a part of the exam copy (D100): its French name, or null. */
function copyTitle(step: MethodFrameStep | undefined): string | null {
  const f = step?.frame;
  if (f?.type === 'proof') {
    return f.copy.title;
  }
  return f?.type === 'cards' && f.copy ? f.copy.title : null;
}

/** A step he writes on the sheet: a line step, or a sentence of the copy. */
function onSheet(ctx: QuestionCtx, id: string): boolean {
  const step = ctx.frames.get(id);
  return step?.frame.type === 'lines' || copyTitle(step) !== null;
}

/** The steps he still has to write alone (lines, sentences of the copy), in his route's order. */
function soloLeft(
  ctx: QuestionCtx,
  s: ConductorState,
  solo: SoloProgress,
): string[] {
  return s.route.filter(
    (id, i) => i >= solo.from && onSheet(ctx, id) && !solo.done.includes(id),
  );
}

/** The line steps among them: each line he writes is judged on these. */
function soloLinesLeft(
  ctx: QuestionCtx,
  s: ConductorState,
  solo: SoloProgress,
): string[] {
  return soloLeft(ctx, s, solo).filter(
    id => ctx.frames.get(id)?.frame.type === 'lines',
  );
}

/** Can he write this question alone from where he is (a line or a sentence of the copy is left)? */
export function soloPossible(ctx: QuestionCtx, s: ConductorState): boolean {
  if (s.done) {
    return false;
  }
  const from = isTouring(ctx, s) ? 0 : s.at;
  const route = isTouring(ctx, s)
    ? [...ctx.frames.keys()].filter(id => onSheet(ctx, id))
    : s.route;
  return route.some(
    (id, i) =>
      (isTouring(ctx, s) || i >= from) &&
      onSheet(ctx, id) &&
      !(s.solo?.done ?? []).includes(id),
  );
}

/**
 * Where the steps go on after «تعطّلت؟»: the first step not done. A line
 * step or a sentence of the copy is done when he finished it on the sheet;
 * another card step (a reason to pick) is behind him when he finished a step
 * after it alone.
 */
export function soloAt(
  ctx: QuestionCtx,
  s: ConductorState,
  solo: SoloProgress,
): number {
  const done = new Set(solo.done);
  let last = solo.from - 1;
  s.route.forEach((id, i) => {
    if (done.has(id)) {
      last = Math.max(last, i);
    }
  });
  for (let i = solo.from; i < s.route.length; i++) {
    const id = s.route[i]!;
    if (onSheet(ctx, id)) {
      if (!done.has(id)) {
        return i;
      }
    } else if (i > last) {
      return i;
    }
  }
  return s.route.length;
}

/** The main node a line step settles (its credited line is in `nodeLines`). */
function mainNodeOf(ctx: QuestionCtx, step: MethodFrameStep): string | null {
  const f = step.frame;
  const answer = answerOf(ctx, step);
  if (
    f.type !== 'lines' ||
    answer?.kind !== 'method' ||
    answer.frame !== 'lines'
  ) {
    return null;
  }
  return (
    answer.graph.nodes.find(n => n.planCard === f.key && n.main)?.id ?? null
  );
}

/**
 * The parts of « Ma copie » (D100), in the copy's order: each sentence of
 * the copy (a pick with `copy`), and one calculation part where the first
 * line step is (all the line steps, one worksheet). A sentence after a line
 * step not done is locked: the conclusion comes after its calculation. Empty
 * when the question has no sentence of the copy (the sheet is lines only).
 */
export function soloParts(ctx: QuestionCtx, s: ConductorState): SoloPart[] {
  const solo = s.solo;
  if (!solo || !s.route.some(id => copyTitle(ctx.frames.get(id)) !== null)) {
    return [];
  }
  const doneAt = (id: string, i: number) =>
    i < solo.from || solo.done.includes(id);
  const parts: SoloPart[] = [];
  let calc: Extract<SoloPart, { kind: 'calc' }> | null = null;
  let linesLeft = false;
  for (let i = 0; i < s.route.length; i++) {
    const id = s.route[i]!;
    const step = ctx.frames.get(id);
    if (!step) {
      continue;
    }
    const f = step.frame;
    if (f.type === 'lines') {
      if (!calc) {
        calc = { kind: 'calc', steps: [], status: 'done', lines: [] };
        parts.push(calc);
      }
      calc.steps.push(id);
      if (!doneAt(id, i)) {
        calc.status = 'open';
        linesLeft = true;
        continue;
      }
      const node = mainNodeOf(ctx, step);
      const line = node !== null ? s.nodeLines[node] : undefined;
      if (line !== undefined) {
        calc.lines.push(...line.split('\n'));
      }
      continue;
    }
    if (f.type === 'proof') {
      const answer = answerOf(ctx, step);
      if (answer?.kind !== 'method' || answer.frame !== 'proof') {
        continue;
      }
      const done = doneAt(id, i);
      const record = proofRecordOf(s, id, f.spec, answer.graph);
      parts.push({
        kind: 'proof',
        frameId: id,
        title: f.copy.title,
        status: done ? 'done' : linesLeft ? 'locked' : 'open',
        spec: f.spec,
        record,
        written: done ? proofCopyText(f.spec, record.state) : null,
      });
      continue;
    }
    const title = copyTitle(step);
    if (f.type !== 'cards' || title === null) {
      continue;
    }
    const done = doneAt(id, i);
    const picked = s.picks[id];
    parts.push({
      kind: 'sentence',
      frameId: id,
      title,
      status: done ? 'done' : linesLeft ? 'locked' : 'open',
      options: f.cards.map(c => ({ id: c.id, copy: c.copy ?? '' })),
      written: done ? f.cards.find(c => c.id === picked)?.copy ?? null : null,
    });
  }
  return parts;
}

/** «نكتب الحل وحدي»: the sheet opens where he is (steps behind him stay done). */
function soloStart(ctx: QuestionCtx, s: ConductorState): ActOut {
  const solo: SoloProgress = {
    on: true,
    from: s.at,
    done: s.solo?.done ?? [],
  };
  if (soloLeft(ctx, s, solo).length === 0) {
    return out('not_now', []);
  }
  s.solo = solo;
  s.onCase = null;
  s.progress = emptyProgress();
  return out('solo_start', [], true);
}

/**
 * A line on the solo sheet: each line step he has not finished judges it,
 * in his route's order, and the first one it is right for takes it (a step
 * finished, or a right line on the way). Not right for any: what the first
 * step left says about it (a known slip's own text), never an AI call; he
 * fixes it, or hands over to the steps. A sentence chosen for a part of the
 * copy is judged as its pick is in the steps. «نكمّلو خطوة بخطوة»: the
 * steps go on from the first one not done (soloAt), the solo work stays his.
 */
function soloAct(
  ctx: QuestionCtx,
  s: ConductorState,
  a: StudentAct,
): { state: ConductorState; out: ActOut } {
  const solo = s.solo!;
  if (a.kind === 'steps') {
    solo.on = false;
    s.at = soloAt(ctx, s, solo);
    s.progress = emptyProgress();
    s.onCase = null;
    s.done = s.at >= s.route.length;
    return { state: s, out: out('handoff', [], true) };
  }
  if (a.kind === 'choice' && a.frame !== undefined) {
    return soloPick(ctx, s, a.frame, a.optionId);
  }
  if (a.kind === 'proof' && a.frame !== undefined) {
    return soloProof(ctx, s, a.frame, a.act);
  }
  if (a.kind === 'proof_check') {
    return soloProofCheck(ctx, s, a.frame);
  }
  if (a.kind !== 'line') {
    return { state: s, out: out('not_now', []) };
  }
  const left = soloLinesLeft(ctx, s, solo);
  let first: { state: ConductorState; out: ActOut } | null = null;
  for (const id of left) {
    const step = ctx.frames.get(id);
    if (!step) {
      continue;
    }
    const trial = JSON.parse(JSON.stringify(s)) as ConductorState;
    trial.at = trial.route.indexOf(id);
    trial.progress = emptyProgress();
    trial.onCase = null;
    const rt = restoreRuntime(trial.session, ctx.pack.main);
    const before = (trial.session.credited.main ?? []).length;
    const o = onLine(ctx, trial, rt, step, a);
    // An ambiguous division: he says how he meant it, then the line comes again.
    if (o.reason === 'readback') {
      return { state: s, out: o };
    }
    const credited = (trial.session.credited.main ?? []).length > before;
    const verdict = trial.session.lines.at(-1)?.match?.verdict;
    if (
      o.advanced ||
      credited ||
      verdict === 'support' ||
      verdict === 'credit'
    ) {
      // One line on paper may end a limit's rewriting and its value.
      const both = credited ? limitValueToo(ctx, trial, id, a) : null;
      if (both) {
        if (!both.state.solo!.done.includes(id)) {
          both.state.solo!.done.push(id);
        }
        return soloSettle(ctx, both.state, both.id, both.out, 'solo_credit');
      }
      return soloSettle(
        ctx,
        trial,
        id,
        o,
        o.advanced ? 'solo_credit' : 'solo_note',
      );
    }
    first ??= { state: trial, out: o };
  }
  if (!first) {
    return { state: s, out: out('not_now', []) };
  }
  const o = first.out;
  // No step accepts it: never "right". A note on it (its two sides differ,
  // nothing to judge yet) is shown with the "does not count" word.
  return soloSettle(
    ctx,
    first.state,
    null,
    o,
    o.reason === 'unreadable' ? 'unreadable' : 'solo_wrong',
  );
}

/**
 * On the solo sheet, a line that ended a limit's rewriting step
 * (`lim A = lim B = value`) is tried on the value step whose work it is
 * (`LimitSpec.workFrom`): when it ends it too, both are his (one line on
 * the copy). Null when there is no such step or the line does not end it.
 */
function limitValueToo(
  ctx: QuestionCtx,
  s: ConductorState,
  id: string,
  a: Extract<StudentAct, { kind: 'line' }>,
): { state: ConductorState; id: string; out: ActOut } | null {
  const step = ctx.frames.get(id);
  const answer = step ? answerOf(ctx, step) : undefined;
  if (
    step?.frame.type !== 'lines' ||
    answer?.kind !== 'method' ||
    answer.frame !== 'lines'
  ) {
    return null;
  }
  const key = step.frame.key;
  const rewrite = answer.graph.nodes.find(
    n => n.planCard === key && n.main && n.limit?.stage === 'rewrite',
  );
  if (!rewrite) {
    return null;
  }
  for (const next of soloLinesLeft(ctx, s, s.solo!)) {
    const ns = ctx.frames.get(next);
    if (next === id || !ns || ns.frame.type !== 'lines') {
      continue;
    }
    const nextKey = ns.frame.key;
    const value = answer.graph.nodes.find(
      n =>
        n.planCard === nextKey &&
        n.main &&
        n.limit?.workFrom?.includes(rewrite.id),
    );
    if (!value) {
      continue;
    }
    const trial = JSON.parse(JSON.stringify(s)) as ConductorState;
    trial.at = trial.route.indexOf(next);
    trial.progress = emptyProgress();
    trial.onCase = null;
    const rt = restoreRuntime(trial.session, ctx.pack.main);
    const before = (trial.session.credited.main ?? []).length;
    const o = onLine(ctx, trial, rt, ns, a);
    if ((trial.session.credited.main ?? []).length > before) {
      return { state: trial, id: next, out: o };
    }
  }
  return null;
}

/**
 * A sentence chosen for a part of the copy (D100): judged as its pick is in
 * the steps (the same cards, traps and explanations). Right: the part is
 * written. A locked part (the conclusion before its calculation) or a part
 * done already takes nothing.
 */
function soloPick(
  ctx: QuestionCtx,
  s: ConductorState,
  frameId: string,
  optionId: string,
): { state: ConductorState; out: ActOut } {
  const open = soloParts(ctx, s).some(
    x => x.kind === 'sentence' && x.frameId === frameId && x.status === 'open',
  );
  const step = ctx.frames.get(frameId);
  const f = step?.frame;
  const answer = step ? answerOf(ctx, step) : undefined;
  if (
    !open ||
    f?.type !== 'cards' ||
    answer?.kind !== 'method' ||
    answer.frame !== 'cards'
  ) {
    return { state: s, out: out('not_now', []) };
  }
  const reply = replyForCards(f, optionId, {
    graph: answer.graph,
    lines: s.nodeLines,
    misconceptions: ctx.loaded.misconceptions,
    shown: [],
  });
  if (!reply) {
    return { state: s, out: out('not_now', []) };
  }
  // His sentence as the copy writes it (French), not the card's derja.
  const copy = f.cards.find(c => c.id === optionId)?.copy;
  const parts = reply.parts.map(
    (x): ReplyPart =>
      x.kind === 'student' && copy !== undefined
        ? { kind: 'student', content: { kind: 'rich', rich: { fr: copy } } }
        : x,
  );
  if (reply.verdict.correct) {
    s.picks[frameId] = optionId;
    return soloSettle(ctx, s, frameId, out('solo_pick', parts), 'solo_pick');
  }
  return soloSettle(
    ctx,
    s,
    null,
    out('solo_pick_wrong', parts),
    'solo_pick_wrong',
  );
}

/** His proof as « Ma copie » writes it: its numbered sentences, then the conclusion. */
export function proofCopyText(spec: ProofSpec, state: ProofState): string[] {
  const c = copyOf(spec, state);
  return [
    ...c.lines.map(l => (l.n > 0 ? `${l.n}. ${l.text}` : l.text)),
    ...(c.conclusion !== null ? [c.conclusion] : []),
  ];
}

/** The open proof part of the solo sheet, with its spec and record (null: none, or not open). */
function openProofPart(
  ctx: QuestionCtx,
  s: ConductorState,
  frameId: string,
): Extract<SoloPart, { kind: 'proof' }> | null {
  const part = soloParts(ctx, s).find(
    x => x.kind === 'proof' && x.frameId === frameId && x.status === 'open',
  );
  return part?.kind === 'proof' ? part : null;
}

/**
 * An act on a proof of the solo sheet (D115 choice 5): every slot is open,
 * the act is kept and nothing is said until « Vérifier ma preuve ».
 */
function soloProof(
  ctx: QuestionCtx,
  s: ConductorState,
  frameId: string,
  pa: ProofAct,
): { state: ConductorState; out: ActOut } {
  const part = openProofPart(ctx, s, frameId);
  if (!part) {
    return { state: s, out: out('not_now', []) };
  }
  const r = applyProofAct(part.spec, part.record.state, pa, false);
  s.proofs = { ...(s.proofs ?? {}), [frameId]: { state: r.state, last: null } };
  return { state: s, out: out('solo_proof', []) };
}

/** « Vérifier ma preuve »: right, the part is written; else only its first weak slot is marked. */
function soloProofCheck(
  ctx: QuestionCtx,
  s: ConductorState,
  frameId: string,
): { state: ConductorState; out: ActOut } {
  const part = openProofPart(ctx, s, frameId);
  if (!part) {
    return { state: s, out: out('not_now', []) };
  }
  const state = part.record.state;
  const check = soloCheck(part.spec, state);
  if (check.ok) {
    s.proofs = { ...(s.proofs ?? {}), [frameId]: { state, last: null } };
    return soloSettle(
      ctx,
      s,
      frameId,
      out('solo_proof_ok', []),
      'solo_proof_ok',
    );
  }
  const last = weakOutcome(part.spec, state, check);
  s.proofs = { ...(s.proofs ?? {}), [frameId]: { state, last } };
  return soloSettle(
    ctx,
    s,
    null,
    out('solo_proof_weak', []),
    'solo_proof_weak',
  );
}

/** The sheet after a solo act: the step it finished, where a hand-over would go, the end. */
function soloSettle(
  ctx: QuestionCtx,
  s: ConductorState,
  finished: string | null,
  o: ActOut,
  reason: Reason,
): { state: ConductorState; out: ActOut } {
  const solo = s.solo!;
  const right =
    reason === 'solo_credit' ||
    reason === 'solo_note' ||
    reason === 'solo_pick' ||
    reason === 'solo_proof_ok';
  if (
    finished &&
    (reason === 'solo_credit' ||
      reason === 'solo_pick' ||
      reason === 'solo_proof_ok') &&
    !solo.done.includes(finished)
  ) {
    solo.done.push(finished);
  }
  solo.on = true;
  s.progress = emptyProgress();
  s.onCase = null;
  s.at = soloAt(ctx, s, solo);
  const left = soloLeft(ctx, s, solo);
  s.done = left.length === 0;
  const typed = o.reply.filter(x => x.kind === 'student');
  // What the board says about a line or a sentence that does not count: its
  // notes and explanations (a bare "wrong" is replaced by the sheet's own word).
  const explained = o.reply.filter(
    x => x.kind === 'feedback' || x.kind === 'note',
  );
  const reply: ReplyPart[] = right
    ? [...typed, { kind: 'message', tone: 'success', message: 'correct' }]
    : reason === 'unreadable'
    ? o.reply
    : [
        ...typed,
        ...(explained.length > 0
          ? explained
          : [{ kind: 'message', tone: 'info', message: 'wrong' } as const]),
      ];
  return { state: s, out: out(reason, reply, s.done) };
}
