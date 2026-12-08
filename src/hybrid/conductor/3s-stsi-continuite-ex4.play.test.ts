/**
 * 3s-stsi-continuite-ex4 on the board, every question with no AI
 * (docs/NEW_EXERCISE.md, stage 4): the right picks and lines to the end (trip,
 * steps, picture, recipe, the two similar questions), the plan's typical slips
 * named at once (docs/exercises/3S-STSI-CONTINUITE-EX4.md), «ما نعرفش» on a
 * first step, and every node of a question's graph named in its own words.
 *
 * Every expected value comes from the engine, never typed by hand: a limit
 * line is the one the limit engine confirmed when the graph was built (read
 * back with `limitReveal`), a rewrite line ends on its graph's goal, the chain
 * of equivalences starts on the graph's `start` and ends on its goals. A slip
 * inside a chain gets only a `line_note`, so slips are tested on lines written
 * alone.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 3s-asymptotes-ex4.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import type { Graph, GraphNode } from '../../method/graph';
import { limitReveal } from '../../method/limitLine';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

/** He looks at the curve (the extras frame after the last card). */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};

const ID = '3s-stsi-continuite-ex4';
const entry = CATALOG.find(e => e.id === ID)!;
const IFF = '⇔';

const QUESTIONS = ['ct4Q1', 'ct4Q2r', 'ct4Q2l', 'ct4Q3', 'ct4Q4'] as const;
type Q = (typeof QUESTIONS)[number];

const methodOf = (q: string): string => `m${q}`;

function graphAt(ctx: QuestionCtx, frameId: string): Graph {
  const a = ctx.loaded.answers.get(stepKey.main(ctx.questionId, frameId)) as
    | ResolvedAnswer
    | undefined;
  if (a?.kind !== 'method' || !('graph' in a)) {
    throw new Error(`${ctx.questionId}/${frameId} has no graph`);
  }
  return a.graph;
}

function nodeOf(q: Q, frame: string, id: string): GraphNode {
  const n = graphAt(ctxFor(ID, q), `${methodOf(q)}.${frame}`).nodes.find(
    x => x.id === id,
  );
  if (!n) {
    throw new Error(`${q}/${frame}: no node ${id}`);
  }
  return n;
}

/** The whole limit line the engine confirmed. */
const limitLine = (q: Q): string =>
  limitReveal(nodeOf(q, 'c_limit', 'limit').limit!);
/** The rewriting alone, for the rewrite card (a forme indéterminée). */
const rewriteLine = (q: Q): string =>
  limitReveal(nodeOf(q, 'c_rewrite', 'limit_form').limit!);
/** The engine's limit value as he writes it. */
const limitValue = (q: Q): string =>
  nodeOf(q, 'c_limit', 'limit').limit!.value;
/** The rewrite card's goal (the expression on the right side of the point). */
const rewriteGoal = (q: Q): string =>
  nodeOf(q, 'c_rewrite', 'limit_form').limit!.goals[0]!;
/** start ⇔ every goal of the chain. */
function chain(q: Q, frame: string): string {
  const r = nodeOf(q, frame, 'equiv').relation!;
  if (r.kind !== 'equiv') {
    throw new Error(`${q}/${frame}: not a chain of equivalences`);
  }
  return [r.start, ...r.goals].join(IFF);
}

/** A forme indéterminée: rewrite line, the value, the QCM pick. */
const fi = (q: Q, answer: string): StudentAct[] => [
  line(rewriteLine(q)),
  line(limitValue(q)),
  pick(answer),
];

/** His acts to the recipe, the curve looked at after the last card. */
const STEPS: Record<Q, () => StudentAct[]> = {
  ct4Q1: () => [...fi('ct4Q1', 'k_cont'), SEEN],
  ct4Q2r: () => [...fi('ct4Q2r', 'k_cont'), SEEN],
  ct4Q2l: () => [...fi('ct4Q2l', 'k_b'), SEEN],
  ct4Q3: () => [
    pick('k_both'),
    line(chain('ct4Q3', 'c_solve')),
    pick('k_c'),
    SEEN,
  ],
  ct4Q4: () => [pick('k_right'), line(limitLine('ct4Q4')), pick('k_a'), SEEN],
};

const FI_REASONS = ['credit', 'credit', 'pick_ok', 'component_result'];
const PICK_LINE_PICK = ['pick_ok', 'credit', 'pick_ok', 'component_result'];
const REASONS: Record<Q, string[]> = {
  ct4Q1: FI_REASONS,
  ct4Q2r: FI_REASONS,
  ct4Q2l: FI_REASONS,
  ct4Q3: PICK_LINE_PICK,
  ct4Q4: PICK_LINE_PICK,
};

function recipeAct(ctx: QuestionCtx, q: Q): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

/** Similar questions of the domain step: his chain, from its start to its goal. */
const SIMILAR_LINES: Record<string, string[]> = {
  'mct4Q3.sim_same': [`x-3>=0${IFF}x>=3`],
  'mct4Q3.sim_twist': [`4-x>=0${IFF}-x>=-4${IFF}x<=4`],
};

/** Limit similar questions: every limit the engine confirmed, in order. */
function similarLines(ctx: QuestionCtx, frameId: string): string[] {
  const hand = SIMILAR_LINES[frameId];
  if (hand) {
    return hand;
  }
  return graphAt(ctx, frameId).nodes.flatMap(n =>
    n.limit && n.limit.stage === 'value' ? [limitReveal(n.limit)] : [],
  );
}

const similarsOf = (ctx: QuestionCtx, q: Q): string[] =>
  ['sim_same', 'sim_twist']
    .map(s => `${methodOf(q)}.${s}`)
    .filter(id => ctx.frames.has(id));

/** The reasons the board answers at once, with no AI. */
const INSTANT = new Set([
  'tour_done',
  'component_result',
  'dont_know',
  'pick_ok',
  'credit',
  'line_note',
  'recipe',
  'similar_line',
  'similar_review',
]);

describe(`${ID} on the board, no AI`, () => {
  it('loads, with its warm-up, every part in order, not reviewed', () => {
    expect(entry.result.ok).toBe(true);
    if (!entry.result.ok) {
      return;
    }
    expect(entry.result.loaded.exercise.parts.map(p => p.id)).toEqual([
      ...QUESTIONS,
    ]);
    expect(
      entry.result.loaded.exercise.warmup?.start.length,
    ).toBeGreaterThanOrEqual(3);
    expect(entry.result.loaded.exercise.reviewed).toBe(false);
  });

  it.each(QUESTIONS)(
    '%s: the trip, every step, the recipe and the similar questions',
    q => {
      const ctx = ctxFor(ID, q);
      const m = methodOf(q);
      const steps = STEPS[q]();
      const toRecipe = playOn(ID, q, steps);
      expect(toRecipe.reasons).toEqual(['tour_done', ...REASONS[q]]);
      expect(toRecipe.at).toBe(`${m}.recipe`);
      const road = roadView(toRecipe.ctx, toRecipe.state);
      expect(road.steps.map(s => s.status)).toEqual(
        road.steps.map(() => 'done'),
      );

      const sims = similarsOf(ctx, q);
      expect(sims).toHaveLength(2);
      const all = playOn(ID, q, [
        ...steps,
        recipeAct(ctx, q),
        ...sims.flatMap((id): StudentAct[] => [
          ...similarLines(ctx, id).map(line),
          { kind: 'continue' },
        ]),
      ]);
      expect(all.state.done).toBe(true);
      expect(all.at).toBeNull();
      const tail = all.reasons.slice(toRecipe.reasons.length);
      expect(tail[0]).toBe('recipe');
      expect(tail.filter(r => r === 'similar_review')).toHaveLength(
        sims.length,
      );
      expect(all.reasons.filter(r => !INSTANT.has(r))).toEqual([]);
    },
  );

  it('each similar question: his lines credit every node of its graph', () => {
    for (const q of QUESTIONS) {
      const ctx = ctxFor(ID, q);
      for (const id of similarsOf(ctx, q)) {
        const a = ctx.loaded.answers.get(stepKey.main(q, id)) as ResolvedAnswer;
        if (a.kind !== 'method' || !('table' in a)) {
          throw new Error(`${id}: no graph`);
        }
        const r = reviewSimilar(a.graph, a.table, similarLines(ctx, id));
        const credited = new Set(
          r.reviews.flatMap(x => [
            ...(x.outcome === 'credit' && x.nodeId ? [x.nodeId] : []),
            ...((x as { also?: string[] }).also ?? []),
          ]),
        );
        expect({
          id,
          missing: a.graph.nodes.map(n => n.id).filter(n => !credited.has(n)),
        }).toEqual({ id, missing: [] });
      }
    }
  });

  it("every node of a question's graph is named in the exercise's words", () => {
    for (const q of QUESTIONS) {
      const ctx = ctxFor(ID, q);
      const graph = ctx.frames.get(`${methodOf(q)}.plan`)!.graph!;
      const nodes = buildGraphFor(graph, { inputs: {} }).nodes.map(n => n.id);
      expect({ q, named: Object.keys(graph.names ?? {}).sort() }).toEqual({
        q,
        named: [...nodes].sort(),
      });
    }
  });

  it('«ما نعرفش» on the first step gives help with no AI, and the step still plays', () => {
    for (const q of ['ct4Q1', 'ct4Q3', 'ct4Q4'] as const) {
      const r = playOn(ID, q, [dontKnow, ...STEPS[q]()]);
      expect(r.at).toBe(`${methodOf(q)}.recipe`);
    }
  });
});

describe(`${ID}: the plan's slips are named at once`, () => {
  /** His line on a step, everything before it right: the board's reason and the slip it names. */
  const slipAt = (q: Q, before: number, raw: string) => {
    const r = playOn(ID, q, [...STEPS[q]().slice(0, before), line(raw)]);
    const match = r.state.session.lines.at(-1)?.match as
      | { verdict?: string; slip?: string }
      | undefined;
    return { reason: r.reasons.at(-1), slip: match?.slip };
  };
  const named = (slip: string) => ({ reason: 'slip_first', slip });
  /** The rewrite line with the graph's goal swapped for the slip's expression. */
  const swapGoal = (q: Q, wrong: string): string => {
    const l = rewriteLine(q);
    const goal = rewriteGoal(q);
    expect(l.includes(goal)).toBe(true);
    return l.split(goal).join(wrong);
  };

  it("the limits are the engine's", () => {
    expect(QUESTIONS.filter(q => q !== 'ct4Q3').map(limitValue)).toEqual([
      '2',
      '1',
      '-1',
      '2',
    ]);
  });

  it('1: x² − 1 factorised as (x − 1)², and 0/0 read as 0', () => {
    expect(slipAt('ct4Q1', 0, swapGoal('ct4Q1', 'x-1'))).toEqual(
      named('ct4_square_factor'),
    );
    expect(slipAt('ct4Q1', 1, '0')).toEqual(named('fi_as_value'));
  });

  it("2: the other side's formula (|x| read with the wrong sign)", () => {
    expect(slipAt('ct4Q2r', 0, swapGoal('ct4Q2r', 'x-1'))).toEqual(
      named('side_swapped'),
    );
    expect(slipAt('ct4Q2r', 1, '-1')).toEqual(named('side_swapped'));
    expect(slipAt('ct4Q2l', 0, swapGoal('ct4Q2l', 'x+1'))).toEqual(
      named('side_swapped'),
    );
    expect(slipAt('ct4Q2l', 1, '1')).toEqual(named('side_swapped'));
  });

  it('4: the − 1 of 3x − 1 dropped', () => {
    expect(slipAt('ct4Q4', 1, '3')).toEqual(named('ct4_constant_dropped'));
  });

  it('a wrong QCM pick is answered at once, and the right one moves on', () => {
    for (const [q, before, wrong] of [
      ['ct4Q1', 2, 'k_nolim'],
      ['ct4Q2l', 2, 'k_a'],
      ['ct4Q3', 2, 'k_a'],
      ['ct4Q4', 2, 'k_b'],
    ] as const) {
      const right = STEPS[q]()[before]!;
      const r = playOn(ID, q, [
        ...STEPS[q]().slice(0, before),
        pick(wrong),
        right,
      ]);
      expect([q, r.reasons.slice(-2)]).toEqual([q, ['pick_wrong', 'pick_ok']]);
    }
  });
});
