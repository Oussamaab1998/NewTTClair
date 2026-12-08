/**
 * 3s-etude-ex4 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), the plan's typical wrong lines named at once
 * (docs/exercises/3S-ETUDE-EX4.md), «ما نعرفش» to the third level, and
 * every node of a question's graph named in its own words.
 *
 * Every expected value comes from the engine, never typed by hand: a limit
 * line is the one the limit engine confirmed (`limitReveal`), a rewrite ends
 * on its node's goal, a derivative is its node's goal, f(0) is the value
 * node's goal, a chain of equivalences starts on the graph's `start` and ends
 * on its goals. The other pieces of a line are his work.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 3s-derivee-ex3.play.test.ts.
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

const ID = '3s-etude-ex4';
const entry = CATALOG.find(e => e.id === ID)!;
const IFF = '⇔';

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'et4A1',
  'et4A2',
  'et4A3',
  'et4B1a',
  'et4B1b',
  'et4B2a1',
  'et4B2a2',
  'et4B2a3',
  'et4B2a4',
  'et4B3a1',
  'et4B3a2',
  'et4B3b',
  'et4B4a1',
  'et4B4a2',
  'et4B4b',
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
/** The limit line the engine confirmed for a limit node. */
const limitLine = (q: Q, frame: string, id = 'limit'): string =>
  limitReveal(nodeAt(q, frame, id).limit!);
/** His rewrite line: the printed side, then the graph's own goal. */
const rewrite = (q: Q, frame: string): string =>
  `${ref(q, frame, 'rewrite_line')}=${goal(q, frame, 'rewrite_line')}`;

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

const limInf = (q: Q): StudentAct[] => [
  line(limitLine(q, 'c_rewrite', 'limit_form')),
  line(limitLine(q, 'c_limit')),
  pick('k_go'),
];
const limPole = (q: Q): StudentAct[] => [
  pick('k_side'),
  line(limitLine(q, 'c_limit')),
  pick('k_go'),
];

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  et4A1: () => [pick('k_rule'), line(rewrite('et4A1', 'c_rewrite')), pick('k_axis')],
  et4A2: () => [pick('k_rule'), line(rewrite('et4A2', 'c_rewrite')), pick('k_center')],
  et4A3: () => [pick('k_neg'), pick('k_ends'), pick('k_dec'), SEEN],
  et4B1a: () => [pick('k_den'), line(chain('et4B1a', 'c_solve')), pick('k_D')],
  et4B1b: () => [
    pick('k_ident'),
    line(`f(x)=(2x+2+1)/(x+1)=${goal('et4B1b', 'c_rewrite', 'rewrite_line')}`),
    pick('k_abc'),
  ],
  et4B2a1: () => limInf('et4B2a1'),
  et4B2a2: () => limInf('et4B2a2'),
  et4B2a3: () => limPole('et4B2a3'),
  et4B2a4: () => limPole('et4B2a4'),
  et4B3a1: () => [
    pick('k_quot'),
    line(goal('et4B3a1', 'c_inner', 'inner_d')),
    line(`(2(x+1)-(2x+3)*1)/(x+1)^2=${goal('et4B3a1', 'c_derive', 'deriv')}`),
  ],
  et4B3a2: () => [pick('k_neg'), pick('k_ends'), pick('k_dec2'), SEEN],
  et4B3b: () => [pick('k_rule'), line(rewrite('et4B3b', 'c_rewrite')), pick('k_center')],
  et4B4a1: () => [
    pick('k_in'),
    line(`${ref('et4B4a1', 'c_value', 'value')}=${goal('et4B4a1', 'c_value', 'value')}`),
    pick('k_pt'),
    SEEN,
  ],
  et4B4a2: () => [pick('k_num'), line(chain('et4B4a2', 'c_solve')), pick('k_pt'), SEEN],
  et4B4b: () => [pick('k_two'), pick('k_I'), pick('k_curve'), SEEN],
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS: Record<Q, string[]> = {
  et4A1: ['pick_ok', 'credit', 'pick_ok'],
  et4A2: ['pick_ok', 'credit', 'pick_ok'],
  et4A3: ['pick_ok', 'pick_ok', 'pick_ok', 'component_result'],
  et4B1a: ['pick_ok', 'credit', 'pick_ok'],
  et4B1b: ['pick_ok', 'credit', 'pick_ok'],
  et4B2a1: ['credit', 'credit', 'pick_ok'],
  et4B2a2: ['credit', 'credit', 'pick_ok'],
  et4B2a3: ['pick_ok', 'credit', 'pick_ok'],
  et4B2a4: ['pick_ok', 'credit', 'pick_ok'],
  et4B3a1: ['pick_ok', 'credit', 'credit'],
  et4B3a2: ['pick_ok', 'pick_ok', 'pick_ok', 'component_result'],
  et4B3b: ['pick_ok', 'credit', 'pick_ok'],
  et4B4a1: ['pick_ok', 'credit', 'pick_ok', 'component_result'],
  et4B4a2: ['pick_ok', 'credit', 'pick_ok', 'component_result'],
  et4B4b: ['pick_ok', 'pick_ok', 'pick_ok', 'component_result'],
};

/**
 * Each similar question solved alone, his lines: the work is his, every
 * result is the similar graph's own (its goal, value, limit line, chain).
 * The questions led by picks only (A3, B3a2, B4b) have no similar
 * question (as fd1A2a and ef1Q6).
 */
const twice = (f: (frame: string) => string[]): [string[], string[]] => [
  f('sim_same'),
  f('sim_twist'),
];
const SIMILAR: Record<Q, (() => [string[], string[]]) | null> = {
  et4A1: () => twice(s => [rewrite('et4A1', s)]),
  et4A2: () => twice(s => [rewrite('et4A2', s)]),
  et4A3: null,
  et4B1a: () => twice(s => [chain('et4B1a', s)]),
  et4B1b: () => twice(s => [rewrite('et4B1b', s)]),
  et4B2a1: () =>
    twice(s => [limitLine('et4B2a1', s, 'limit_form'), limitLine('et4B2a1', s)]),
  et4B2a2: () =>
    twice(s => [limitLine('et4B2a2', s, 'limit_form'), limitLine('et4B2a2', s)]),
  et4B2a3: () => twice(s => [limitLine('et4B2a3', s)]),
  et4B2a4: () => twice(s => [limitLine('et4B2a4', s)]),
  et4B3a1: () => [
    [
      goal('et4B3a1', 'sim_same', 'inner_d'),
      `((x+2)-(x+4)*1)/(x+2)^2=${goal('et4B3a1', 'sim_same', 'deriv')}`,
    ],
    [
      goal('et4B3a1', 'sim_twist', 'inner_d'),
      `((x-1)-(x-5)*1)/(x-1)^2=${goal('et4B3a1', 'sim_twist', 'deriv')}`,
    ],
  ],
  et4B3a2: null,
  et4B3b: () => twice(s => [rewrite('et4B3b', s)]),
  et4B4a1: () =>
    twice(s => [`${ref('et4B4a1', s, 'value')}=${goal('et4B4a1', s, 'value')}`]),
  et4B4a2: () => twice(s => [chain('et4B4a2', s)]),
  et4B4b: null,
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

  it('1.b: the rest kept above x', () => {
    expect(slipAt('et4B1b', 1, '2+3/(x+1)')).toEqual(named('et4_rest_kept'));
  });

  it('2.a: ∞/∞ read as the ratio of the constants, or as 1; the side of −1 swapped', () => {
    const inf = limitLine('et4B2a2', 'c_limit');
    expect(nodeAt('et4B2a2', 'c_limit', 'limit').limit!.value).toBe('2');
    expect(slipAt('et4B2a2', 1, inf.replace(/[=]2$/, '=3'))).toEqual(
      named('et4_const_ratio'),
    );
    expect(slipAt('et4B2a2', 1, inf.replace(/[=]2$/, '=1'))).toEqual(
      named('fi_as_one'),
    );
    const left = limitLine('et4B2a3', 'c_limit');
    expect(slipAt('et4B2a3', 1, left.replace(/-∞$/, '+∞'))).toEqual(
      named('pole_side'),
    );
  });

  it('3.a: the denominator not squared, the quotient rule upside down', () => {
    expect(slipAt('et4B3a1', 2, '-1/(x+1)')).toEqual(named('den_not_squared'));
    expect(slipAt('et4B3a1', 2, '1/(x+1)^2')).toEqual(named('quotient_sign'));
  });

  it('4.a: f(0) left as the number without the fraction', () => {
    expect(slipAt('et4B4a1', 1, '2')).toEqual(named('et4_value_rest'));
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'et4B3a2', [pick('k_neg'), pick('k_ends'), pick('k_decD'), pick('k_dec2')]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['et4A1', 1],
    ['et4A3', 0],
    ['et4B1b', 1],
    ['et4B2a1', 0],
    ['et4B2a4', 1],
    ['et4B3a1', 2],
    ['et4B3b', 1],
    ['et4B4a2', 1],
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
