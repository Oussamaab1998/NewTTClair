/**
 * 3s-si-derivabilite-ex6 on the board, every question with no AI
 * (docs/NEW_EXERCISE.md, stage 4): the right picks and lines to the end
 * (trip, steps, recipe, the two similar questions), the plan's typical wrong
 * lines named at once (docs/exercises/3S-SI-DERIVABILITE-EX6.md), «ما نعرفش»
 * to the third level, and every node of a question's graph named.
 *
 * Every expected value comes from the engine, never typed by hand: a limit
 * line is the one the limit engine confirmed (`limitReveal`), a tangent's
 * slope and value are the graph's exact nodes, a rewrite starts on the
 * graph's printed side and ends on its goal, an inequality on its claim.
 * The other pieces of a line are his work, ending on the graph's value.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 3s-m-asymptotes-ex6.play.test.ts.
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

const ID = '3s-si-derivabilite-ex6';
const entry = CATALOG.find(e => e.id === ID)!;

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'nd6Q1',
  'nd6Q2a',
  'nd6Q2b',
  'nd6Q2c1',
  'nd6Q2c2',
  'nd6Q3a',
  'nd6Q3b1',
  'nd6Q3b2',
  'nd6Q3b3',
  'nd6Q4a1',
  'nd6Q4a2',
  'nd6Q4a3',
  'nd6Q5a',
  'nd6Q5b',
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
/** The start of a rewrite: the printed side. */
const refOf = (q: Q, frame: string, id: string): string =>
  (nodeAt(q, frame, id).expr as unknown as { ref: string }).ref;
/** A value node: its exact value, or its expression's goal. */
const valueOf = (q: Q, frame: string, id: string): string => {
  const n = nodeAt(q, frame, id);
  return n.value !== undefined ? fractionToPlain(n.value) : n.expr!.goals[0]!;
};
/** The limit line the engine confirmed for a limit node. */
const limitLine = (q: Q, frame: string, id = 'limit'): string =>
  limitReveal(nodeAt(q, frame, id).limit!);
/** The two lines of a limit with a new writing: the form, then the limit. */
const formAndLimit = (q: Q, frame: string): string[] => [
  limitLine(q, frame, 'limit_form'),
  limitLine(q, frame),
];

function claimOf(
  q: Q,
  frame: string,
): { lhs: string; rel: string; rhs: string } {
  const r = nodeAt(q, frame, 'relation').relation!;
  if (r.kind !== 'claim') {
    throw new Error(`${q}/${frame}: not a claim`);
  }
  return { lhs: r.lhs, rel: r.rel, rhs: r.rhs };
}
/** The difference written simply, then its sign. */
function signLines(q: Q, frame: string): string[] {
  const c = claimOf(q, frame);
  const d = goal(q, frame, 'relation_rewrite');
  return [`${c.lhs}=${d}`, `${d}${c.rel}${c.rhs}`];
}
/** printed side = his middle line = the graph's target. */
const rewrite = (q: Q, frame: string, middle: string[] = []): string =>
  [
    refOf(q, frame, 'rewrite_line'),
    ...middle,
    goal(q, frame, 'rewrite_line'),
  ].join('=');
/** A tangent's three lines: the slope worked, the value worked, then the line. */
function tangentLines(
  q: Q,
  frame: string,
  slopeWork: string,
  valueWork: string,
  shift: string,
): string[] {
  const s = valueOf(q, frame, 'slope');
  const v = valueOf(q, frame, 'value');
  return [
    `${slopeWork}=${s}`,
    `${valueWork}=${v}`,
    `(${s})(${shift})+(${v})=${goal(q, frame, 'line')}`,
  ];
}

/** He looks at the curve (the extras frame after the last card). */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};
const hasPlot = (q: Q): boolean =>
  ctxFor(ID, q).frames.has(`${methodOf(q)}.x_plot`);

const tangent = (
  q: Q,
  slopeWork: string,
  valueWork: string,
  shift: string,
  conclude?: string,
): StudentAct[] => [
  ...tangentLines(q, 'c_line', slopeWork, valueWork, shift).map(line),
  ...(conclude ? [pick(conclude)] : []),
];

/** The right acts of each question, from his first step to the recipe. */
const STEPS_RAW: Record<Q, () => StudentAct[]> = {
  nd6Q1: () => [
    pick('k_right'),
    line(limitLine('nd6Q1', 'c_limit')),
    pick('k_cont'),
  ],
  nd6Q2a: () => [...formAndLimit('nd6Q2a', 'c_limit').map(line), pick('k_ok')],
  nd6Q2b: () => [...formAndLimit('nd6Q2b', 'c_limit').map(line), pick('k_ok')],
  nd6Q2c1: () =>
    tangent('nd6Q2c1', '(0^2+2*0-2)/(0+1)^2', '(0^2+2)/(0+1)', 'x-0', 'k_ok'),
  nd6Q2c2: () =>
    tangent('nd6Q2c2', '-1/sqrt(4-2*0)', 'sqrt(4-2*0)', 'x-0', 'k_ok'),
  nd6Q3a: () => [
    pick('k_split'),
    line(rewrite('nd6Q3a', 'c_rewrite', ['((x-1)(x+1)+3)/(x+1)'])),
    pick('k_ok'),
  ],
  nd6Q3b1: () => [
    ...formAndLimit('nd6Q3b1', 'c_limit').map(line),
    pick('k_ok'),
  ],
  nd6Q3b2: () => [
    ...formAndLimit('nd6Q3b2', 'c_limit').map(line),
    pick('k_obl'),
  ],
  nd6Q3b3: () => [
    ...signLines('nd6Q3b3', 'c_compare').map(line),
    pick('k_above'),
  ],
  nd6Q4a1: () => [
    pick('k_ok'),
    line(limitLine('nd6Q4a1', 'c_limit')),
    pick('k_ok'),
  ],
  nd6Q4a2: () => [
    pick('k_ok'),
    line(rewrite('nd6Q4a2', 'c_rewrite')),
    pick('k_all'),
  ],
  nd6Q4a3: () => [
    pick('k_ok'),
    line(limitLine('nd6Q4a3', 'c_limit')),
    pick('k_ok'),
  ],
  nd6Q5a: () => [...formAndLimit('nd6Q5a', 'c_limit').map(line), pick('k_ok')],
  nd6Q5b: () =>
    tangent('nd6Q5b', '(1^2+2*1-2)/(1+1)^2', '(1^2+2)/(1+1)', 'x-1'),
};
const STEPS: Record<Q, () => StudentAct[]> = Object.fromEntries(
  QUESTIONS.map(q => [
    q,
    () => [...STEPS_RAW[q](), ...(hasPlot(q) ? [SEEN] : [])],
  ]),
) as Record<Q, () => StudentAct[]>;

const PLP = ['pick_ok', 'credit', 'pick_ok'];
const LLP = ['credit', 'credit', 'pick_ok'];
const LLLP = ['credit', 'credit', 'credit', 'pick_ok'];
/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS_RAW: Record<Q, string[]> = {
  nd6Q1: PLP,
  nd6Q2a: LLP,
  nd6Q2b: LLP,
  nd6Q2c1: LLLP,
  nd6Q2c2: LLLP,
  nd6Q3a: PLP,
  nd6Q3b1: LLP,
  nd6Q3b2: LLP,
  nd6Q3b3: LLP,
  nd6Q4a1: PLP,
  nd6Q4a2: PLP,
  nd6Q4a3: PLP,
  nd6Q5a: LLP,
  nd6Q5b: ['credit', 'credit', 'credit'],
};
const REASONS: Record<Q, string[]> = Object.fromEntries(
  QUESTIONS.map(q => [
    q,
    [...REASONS_RAW[q], ...(hasPlot(q) ? ['component_result'] : [])],
  ]),
) as Record<Q, string[]>;

/** Each similar question solved alone: his lines end on the similar graph's own results. */
const both = (f: (s: string) => string[]) => (): [string[], string[]] =>
  [f('sim_same'), f('sim_twist')];
const SIMILAR: Record<Q, () => [string[], string[]]> = {
  nd6Q1: both(s => [limitLine('nd6Q1', s)]),
  nd6Q2a: both(s => formAndLimit('nd6Q2a', s)),
  nd6Q2b: both(s => formAndLimit('nd6Q2b', s)),
  nd6Q2c1: () => [
    tangentLines(
      'nd6Q2c1',
      'sim_same',
      '(0^2+2*0-3)/(0+1)^2',
      '(0^2+3)/(0+1)',
      'x-0',
    ),
    tangentLines(
      'nd6Q2c1',
      'sim_twist',
      '(0^2+4*0-5)/(0+2)^2',
      '(0^2+5)/(0+2)',
      'x-0',
    ),
  ],
  nd6Q2c2: () => [
    tangentLines('nd6Q2c2', 'sim_same', '-3/sqrt(9-6*0)', 'sqrt(9-6*0)', 'x-0'),
    tangentLines(
      'nd6Q2c2',
      'sim_twist',
      '-1/sqrt(16-2*0)',
      'sqrt(16-2*0)',
      'x-0',
    ),
  ],
  nd6Q3a: () => [
    [rewrite('nd6Q3a', 'sim_same', ['((x-1)(x+1)+5)/(x+1)'])],
    [rewrite('nd6Q3a', 'sim_twist', ['((2x-3)(x+2)+9)/(x+2)'])],
  ],
  nd6Q3b1: both(s => formAndLimit('nd6Q3b1', s)),
  nd6Q3b2: both(s => formAndLimit('nd6Q3b2', s)),
  nd6Q3b3: both(s => signLines('nd6Q3b3', s)),
  nd6Q4a1: both(s => [limitLine('nd6Q4a1', s)]),
  nd6Q4a2: both(s => [rewrite('nd6Q4a2', s)]),
  nd6Q4a3: both(s => [limitLine('nd6Q4a3', s)]),
  nd6Q5a: both(s => formAndLimit('nd6Q5a', s)),
  nd6Q5b: () => [
    tangentLines(
      'nd6Q5b',
      'sim_same',
      '(1^2+2*1-4)/(1+1)^2',
      '(1^2+4)/(1+1)',
      'x-1',
    ),
    tangentLines(
      'nd6Q5b',
      'sim_twist',
      '(2^2+4*2-5)/(2+2)^2',
      '(2^2+5)/(2+2)',
      'x-2',
    ),
  ],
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
  const s = SIMILAR[q]();
  return [...s[0].map(line), next(), ...s[1].map(line), next()];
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
      const road = roadView(toRecipe.ctx, toRecipe.state).steps;
      expect(road.map(s => s.status)).toEqual(road.map(() => 'done'));
      const sims = similarsOf(ctx, q);
      expect(sims).toHaveLength(2);
      const all = playOn(ID, q, [
        ...steps,
        recipeAct(ctx, q),
        ...similarActs(q),
      ]);
      expect(all.state.done).toBe(true);
      expect(all.at).toBeNull();
      const tail = all.reasons.slice(toRecipe.reasons.length);
      expect(tail[0]).toBe('recipe');
      expect(tail.filter(r => r === 'similar_review')).toHaveLength(2);
      const s = SIMILAR[q]();
      expect(tail.filter(r => r === 'similar_line')).toHaveLength(
        s[0].length + s[1].length,
      );
      expect(all.reasons.filter(r => !INSTANT.has(r))).toEqual([]);
    },
  );

  it('each similar question: his lines credit every node of its graph', () => {
    for (const q of QUESTIONS) {
      const ctx = ctxFor(ID, q);
      const s = SIMILAR[q]();
      similarsOf(ctx, q).forEach((id, i) => {
        const a = ctx.loaded.answers.get(stepKey.main(q, id)) as ResolvedAnswer;
        if (a.kind !== 'method' || !('table' in a)) {
          throw new Error(`${id}: no graph`);
        }
        const r = reviewSimilar(a.graph, a.table, s[i]!);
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
  /** The confirmed limit line with another value at its end. */
  const limitTo = (q: Q, v: string, id = 'limit'): string =>
    limitLine(q, 'c_limit', id).replace(/[=][^=]*$/, `=${v}`);

  it('1 and 2: the root forgotten, the value for the nombre dérivé, the side swapped', () => {
    expect(slipAt('nd6Q1', 1, limitTo('nd6Q1', '4'))).toEqual(
      named('nd6_sqrt_forgotten'),
    );
    expect(slipAt('nd6Q2a', 1, limitTo('nd6Q2a', '2'))).toEqual(
      named('nd6_rate_is_value'),
    );
    expect(slipAt('nd6Q2b', 1, limitTo('nd6Q2b', '-1/3'))).toEqual(
      named('nd6_sqrt_forgotten'),
    );
    expect(slipAt('nd6Q2b', 1, limitTo('nd6Q2b', '-2'))).toEqual(
      named('nd6_side_swapped'),
    );
  });

  it('2.c and 5.b: the half-tangents swapped, the sign lost, the value forgotten', () => {
    expect(slipAt('nd6Q2c1', 2, '-2x-2')).toEqual(named('tangent_sign'));
    expect(slipAt('nd6Q2c1', 2, '-x/2+2')).toEqual(named('nd6_side_swapped'));
    expect(slipAt('nd6Q2c2', 2, '-2x+2')).toEqual(named('nd6_side_swapped'));
    expect(slipAt('nd6Q5b', 2, 'x/4+7/4')).toEqual(named('tangent_sign'));
    expect(slipAt('nd6Q5b', 2, 'x/4+3/2')).toEqual(
      named('nd6_point_forgotten'),
    );
  });

  it('3: the remainder with the wrong sign, ∞/∞ read as 1, the remainder as the limit', () => {
    expect(slipAt('nd6Q3a', 1, 'x-1-3/(x+1)')).toEqual(named('remainder_sign'));
    expect(slipAt('nd6Q3b1', 1, limitTo('nd6Q3b1', '1'))).toEqual(
      named('fi_as_one'),
    );
    expect(slipAt('nd6Q3b2', 1, limitTo('nd6Q3b2', '3'))).toEqual(
      named('remainder_as_limit'),
    );
  });

  it('4 and 5: the sign at −∞, |x| forgotten, the limit of f for the quotient', () => {
    expect(slipAt('nd6Q4a1', 1, limitTo('nd6Q4a1', '-∞'))).toEqual(
      named('inf_sign'),
    );
    expect(slipAt('nd6Q4a2', 1, 'sqrt(4/x^2-2/x)')).toEqual(
      named('nd6_abs_forgotten'),
    );
    expect(slipAt('nd6Q4a3', 1, limitTo('nd6Q4a3', '-∞'))).toEqual(
      named('nd6_ratio_inf'),
    );
    expect(slipAt('nd6Q5a', 1, limitTo('nd6Q5a', '3/2'))).toEqual(
      named('nd6_rate_is_value'),
    );
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'nd6Q2c1', [
      ...STEPS.nd6Q2c1().slice(0, 3),
      pick('k_cont'),
      pick('k_ok'),
    ]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('mnd6Q2c1.recipe');
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['nd6Q1', 1],
    ['nd6Q2b', 0],
    ['nd6Q2c1', 3],
    ['nd6Q3a', 1],
    ['nd6Q3b3', 1],
    ['nd6Q4a2', 1],
    ['nd6Q5b', 2],
  ] as const)('%s: on a step after %i acts', (q, before) => {
    const r = playOn(ID, q, [
      ...STEPS[q]().slice(0, before),
      dontKnow,
      dontKnow,
      dontKnow,
      dontKnow,
    ]);
    expect(r.reasons.slice(-4)).toEqual([
      'ladder',
      'ladder',
      'ladder',
      'reveal',
    ]);
  });
});
