/**
 * 3s-stsi-etude-ex4 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), the plan's typical wrong lines named at once
 * (docs/exercises/3S-STSI-ETUDE-EX4.md), «ما نعرفش» to the third level, and
 * every node of a question's graph named in its own words.
 *
 * Every expected value comes from the engine, never typed by hand: a limit
 * line is the one the limit engine confirmed (`limitReveal`), a rewrite ends
 * on its node's goal, a derivative is its node's goal, a top is its node's
 * value, a count is its node's form, a chain of equivalences starts on the
 * graph's `start` and ends on its goals. The other pieces of a line are his
 * work (the rule applied, the number put in place of x).
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Models: 3s-etude-ex4, 3s-etude-ex3.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import { fractionToPlain } from '../../engine/format';
import type { Graph, GraphNode } from '../../method/graph';
import { limitReveal } from '../../method/limitLine';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '3s-stsi-etude-ex4';
const entry = CATALOG.find(e => e.id === ID)!;
const IFF = '⇔';

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'sf4Q1a',
  'sf4Q1b1',
  'sf4Q1b2',
  'sf4Q2a',
  'sf4Q2b1',
  'sf4Q2b2',
  'sf4Q2b3',
  'sf4Q2b4',
  'sf4Q2c1',
  'sf4Q2c2',
  'sf4Q2d',
  'sf4Q3a',
  'sf4Q3b',
  'sf4Q4',
  'sf4Q5a1',
  'sf4Q5a2',
  'sf4Q5b',
] as const;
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

/** A node of a frame's graph (a step's frame or a similar question). */
function nodeAt(q: Q, frame: string, id: string): GraphNode {
  const n = graphAt(ctxFor(ID, q), `${methodOf(q)}.${frame}`).nodes.find(
    x => x.id === id,
  );
  if (!n) {
    throw new Error(`${q}/${frame}: no node ${id}`);
  }
  return n;
}

const goal = (q: Q, frame: string, id: string, i = 0): string =>
  nodeAt(q, frame, id).expr!.goals[i]!;
const ref = (q: Q, frame: string, id: string): string =>
  nodeAt(q, frame, id).expr!.ref;
/** A value node: its exact value. */
const valueOf = (q: Q, frame: string, id: string): string =>
  fractionToPlain(nodeAt(q, frame, id).value!);
/** The limit line the engine confirmed for a limit node. */
const limitLine = (q: Q, frame: string, id = 'limit'): string =>
  limitReveal(nodeAt(q, frame, id).limit!);
/** His rewrite line: the printed side, then the graph's own goal. */
const rewrite = (q: Q, frame: string): string =>
  `${ref(q, frame, 'rewrite_line')}=${goal(q, frame, 'rewrite_line')}`;
/** His derivative in the letters: the graph's own goal. */
const letters = (q: Q, frame: string): string => `f'(x)=${goal(q, frame, 'lines')}`;
/** His derivative line: the rule applied (his work), then the factored goal. */
const derive = (q: Q, frame: string, work: string): string =>
  `${work}=${goal(q, frame, 'deriv')}`;
/** A count read on the curve: the node's first form. */
const count = (q: Q, frame: string, id: string): string =>
  (nodeAt(q, frame, id) as { forms?: string[] }).forms![0]!;
/** The two lines of a limit with a new writing: the form, then the limit. */
const formAndLimit = (q: Q, frame: string): string[] => [
  limitLine(q, frame, 'limit_form'),
  limitLine(q, frame),
];

/** start ⇔ every goal of the graph, in its order. */
function chain(q: Q, frame: string): string {
  const r = nodeAt(q, frame, 'equiv').relation!;
  if (r.kind !== 'equiv') {
    throw new Error(`${q}/${frame}: not a chain of equivalences`);
  }
  return [r.start, ...r.goals].join(IFF);
}

/** He has explored the picture. */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  sf4Q1a: () => [pick('k_rate'), line(letters('sf4Q1a', 'c_compute')), pick('k_lim')],
  sf4Q1b1: () => [pick('k_ok'), line(chain('sf4Q1b1', 'c_solve')), pick('k_ok')],
  sf4Q1b2: () => [pick('k_ok'), line(chain('sf4Q1b2', 'c_solve')), pick('k_ok')],
  sf4Q2a: () => [pick('k_ident'), line(rewrite('sf4Q2a', 'c_rewrite')), pick('k_abc')],
  sf4Q2b1: () => [pick('k_none'), line(limitLine('sf4Q2b1', 'c_limit')), pick('k_go'), SEEN],
  sf4Q2b2: () => [pick('k_none'), line(limitLine('sf4Q2b2', 'c_limit')), pick('k_go'), SEEN],
  sf4Q2b3: () => [pick('k_side'), line(limitLine('sf4Q2b3', 'c_limit')), pick('k_go')],
  sf4Q2b4: () => [pick('k_side'), line(limitLine('sf4Q2b4', 'c_limit')), pick('k_go')],
  sf4Q2c1: () => [...formAndLimit('sf4Q2c1', 'c_limit').map(line), pick('k_obl'), SEEN],
  sf4Q2c2: () => [...formAndLimit('sf4Q2c2', 'c_limit').map(line), pick('k_obl'), SEEN],
  sf4Q2d: () => [pick('k_x'), line(chain('sf4Q2d', 'c_solve')), pick('k_pos')],
  sf4Q3a: () => [
    pick('k_quot'),
    line(goal('sf4Q3a', 'c_inner', 'inner_d')),
    line(derive('sf4Q3a', 'c_derive', '1-4*1/(x-2)^2')),
  ],
  sf4Q3b: () => [
    pick('k_sign'),
    line(`0+1+4/(0-2)=${valueOf('sf4Q3b', 'c_top', 'top')}`),
    line(`4+1+4/(4-2)=${valueOf('sf4Q3b', 'c_top2', 'top2')}`),
    pick('k_four'),
    pick('k_table'),
  ],
  sf4Q4: () => [pick('k_rule'), line(rewrite('sf4Q4', 'c_rewrite')), pick('k_center')],
  sf4Q5a1: () => [
    pick('k_h'),
    SEEN,
    line(count('sf4Q5a1', 'c_read1', 'read1')),
    line(count('sf4Q5a1', 'c_read2', 'read2')),
    line(count('sf4Q5a1', 'c_read3', 'read3')),
    pick('k_ok'),
  ],
  sf4Q5a2: () => [
    pick('k_h'),
    SEEN,
    line(count('sf4Q5a2', 'c_read1', 'read1')),
    line(count('sf4Q5a2', 'c_read2', 'read2')),
    pick('k_ok'),
  ],
  sf4Q5b: () => [pick('k_two'), pick('k_I'), pick('k_curve'), SEEN],
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const PLP = ['pick_ok', 'credit', 'pick_ok'];
const REASONS: Record<Q, string[]> = {
  sf4Q1a: PLP,
  sf4Q1b1: PLP,
  sf4Q1b2: PLP,
  sf4Q2a: PLP,
  sf4Q2b1: [...PLP, 'component_result'],
  sf4Q2b2: [...PLP, 'component_result'],
  sf4Q2b3: PLP,
  sf4Q2b4: PLP,
  sf4Q2c1: ['credit', 'credit', 'pick_ok', 'component_result'],
  sf4Q2c2: ['credit', 'credit', 'pick_ok', 'component_result'],
  sf4Q2d: PLP,
  sf4Q3a: ['pick_ok', 'credit', 'credit'],
  sf4Q3b: ['pick_ok', 'credit', 'credit', 'pick_ok', 'pick_ok'],
  sf4Q4: PLP,
  sf4Q5a1: ['pick_ok', 'component_result', 'credit', 'credit', 'credit', 'pick_ok'],
  sf4Q5a2: ['pick_ok', 'component_result', 'credit', 'credit', 'pick_ok'],
  sf4Q5b: ['pick_ok', 'pick_ok', 'pick_ok', 'component_result'],
};

/**
 * Each similar question solved alone, his lines: the work is his, every
 * result is the similar graph's own. The questions led by picks only
 * (3.b, 5.b) have no similar question.
 */
const twice = (f: (frame: string) => string[]): [string[], string[]] => [
  f('sim_same'),
  f('sim_twist'),
];
const SIMILAR: Record<Q, (() => [string[], string[]]) | null> = {
  sf4Q1a: () => twice(s => [letters('sf4Q1a', s)]),
  sf4Q1b1: () => twice(s => [chain('sf4Q1b1', s)]),
  sf4Q1b2: () => twice(s => [chain('sf4Q1b2', s)]),
  sf4Q2a: () => twice(s => [rewrite('sf4Q2a', s)]),
  sf4Q2b1: () => twice(s => [limitLine('sf4Q2b1', s)]),
  sf4Q2b2: () => twice(s => [limitLine('sf4Q2b2', s)]),
  sf4Q2b3: () => twice(s => [limitLine('sf4Q2b3', s)]),
  sf4Q2b4: () => twice(s => [limitLine('sf4Q2b4', s)]),
  sf4Q2c1: () => twice(s => formAndLimit('sf4Q2c1', s)),
  sf4Q2c2: () => twice(s => formAndLimit('sf4Q2c2', s)),
  sf4Q2d: () => twice(s => [chain('sf4Q2d', s)]),
  sf4Q3a: () => [
    [goal('sf4Q3a', 'sim_same', 'inner_d'), derive('sf4Q3a', 'sim_same', '1-1*1/(x+1)^2')],
    [goal('sf4Q3a', 'sim_twist', 'inner_d'), derive('sf4Q3a', 'sim_twist', '-1-3*1/(x-1)^2')],
  ],
  sf4Q3b: null,
  sf4Q4: () => twice(s => [rewrite('sf4Q4', s)]),
  sf4Q5a1: () => twice(s => ['read1', 'read2', 'read3'].map(n => count('sf4Q5a1', s, n))),
  sf4Q5a2: () => twice(s => ['read1', 'read2'].map(n => count('sf4Q5a2', s, n))),
  sf4Q5b: null,
};

function recipeAct(ctx: QuestionCtx, q: Q): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

const next = (): StudentAct => ({ kind: 'continue' });
function similarActs(q: Q): StudentAct[] {
  const s = SIMILAR[q]?.();
  return s ? [...s[0].map(line), next(), ...s[1].map(line), next()] : [];
}

const similarsOf = (ctx: QuestionCtx, q: Q): string[] =>
  ['sim_same', 'sim_twist']
    .map(s => `${methodOf(q)}.${s}`)
    .filter(id => ctx.frames.has(id));

/** The reasons the board answers at once, with no AI. */
const INSTANT = new Set([
  'tour_done',
  'pick_ok',
  'credit',
  'line_note',
  'recipe',
  'similar_line',
  'similar_review',
  'component_result',
]);

describe(`${ID} on the board, no AI`, () => {
  it('loads, with its trips, its help and its warm-up', () => {
    expect(entry.result.ok).toBe(true);
    expect(loaded().exercise.parts.map(p => p.id)).toEqual([...QUESTIONS]);
    expect(loaded().exercise.warmup?.start.length).toBeGreaterThanOrEqual(3);
    expect(loaded().exercise.reviewed).toBe(false);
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
      // Every step of the map is done, with his own line or pick.
      const road = roadView(toRecipe.ctx, toRecipe.state).steps;
      expect(road.map(s => s.status)).toEqual(road.map(() => 'done'));
      // Then the recipe and the similar questions, alone.
      const sims = similarsOf(ctx, q);
      expect(sims).toHaveLength(SIMILAR[q] ? 2 : 0);
      const all = playOn(ID, q, [...steps, recipeAct(ctx, q), ...similarActs(q)]);
      expect(all.state.done).toBe(true);
      expect(all.at).toBeNull();
      const tail = all.reasons.slice(toRecipe.reasons.length);
      expect(tail[0]).toBe('recipe');
      expect(tail.filter(r => r === 'similar_review')).toHaveLength(sims.length);
      const s = SIMILAR[q]?.();
      expect(tail.filter(r => r === 'similar_line')).toHaveLength(
        s ? s[0].length + s[1].length : 0,
      );
      expect(all.reasons.filter(r => !INSTANT.has(r))).toEqual([]);
    },
  );

  it('each similar question: his lines credit every node of its graph', () => {
    for (const q of QUESTIONS) {
      const ctx = ctxFor(ID, q);
      const s = SIMILAR[q]?.();
      similarsOf(ctx, q).forEach((id, i) => {
        const a = ctx.loaded.answers.get(stepKey.main(q, id)) as ResolvedAnswer;
        if (a.kind !== 'method' || !('table' in a)) {
          throw new Error(`${id}: no graph`);
        }
        const r = reviewSimilar(a.graph, a.table, s![i]!);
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
      });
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
});

describe(`${ID}: the plan's wrong lines are named at once`, () => {
  /** His line on a step, everything before it right: the board's reason and the slip it names. */
  const slipAt = (q: Q, before: number, raw: string) => {
    const r = playOn(ID, q, [...STEPS[q]().slice(0, before), line(raw)]);
    const match = r.state.session.lines.at(-1)?.match as
      | { verdict?: string; slip?: string }
      | undefined;
    return { reason: r.reasons.at(-1), slip: match?.slip };
  };
  const named = (slip: string) => ({ reason: 'slip_first', slip });

  it('1.a: the minus sign lost, the denominator not squared, the constant a kept', () => {
    expect(slipAt('sf4Q1a', 1, "f'(x)=1+b/(x-2)^2")).toEqual(named('quotient_sign'));
    expect(slipAt('sf4Q1a', 1, "f'(x)=1-b/(x-2)")).toEqual(named('den_not_squared'));
    expect(slipAt('sf4Q1a', 1, "f'(x)=1+a-b/(x-2)^2")).toEqual(named('sf4_constant_kept'));
  });

  it('3.a: the denominator not squared, the sign of the fraction lost', () => {
    expect(slipAt('sf4Q3a', 2, '1-4/(x-2)')).toEqual(named('den_not_squared'));
    expect(slipAt('sf4Q3a', 2, '1+4/(x-2)^2')).toEqual(named('quotient_sign'));
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'sf4Q5a1', [...STEPS.sf4Q5a1().slice(0, 5), pick('k_out'), pick('k_ok')]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['sf4Q1a', 1],
    ['sf4Q1b1', 1],
    ['sf4Q2a', 1],
    ['sf4Q2b1', 0],
    ['sf4Q2c1', 1],
    ['sf4Q3a', 2],
    ['sf4Q3b', 1],
    ['sf4Q4', 1],
    ['sf4Q5a1', 2],
    ['sf4Q5a2', 3],
  ] as const)('%s: on a step after %i acts', (q, before) => {
    const r = playOn(ID, q, [
      ...STEPS[q]().slice(0, before),
      dontKnow,
      dontKnow,
      dontKnow,
      dontKnow,
    ]);
    expect(r.reasons.slice(-4)).toEqual(['ladder', 'ladder', 'ladder', 'reveal']);
  });
});
