/**
 * 3s-nombre-derive-ex4 on the board, every question with no AI
 * (docs/NEW_EXERCISE.md, stage 4): the right picks and lines to the end
 * (trip, steps, recipe, the two similar questions), the plan's typical wrong
 * lines named at once (docs/exercises/3S-NOMBRE-DERIVE-EX4.md), «ما نعرفش»
 * to the third level, and every node of a question's graph named.
 *
 * Every expected value comes from the engine, never typed by hand: a limit
 * line is the one the limit engine confirmed (`limitReveal`), a tangent's
 * slope and value are the graph's exact nodes, a letter computation starts on
 * the graph's printed side and ends on its goal, an equivalence chain is the
 * graph's start and goals. The worked pieces of a line are his work.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 3s-si-derivabilite-ex6.play.test.ts.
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

const ID = '3s-nombre-derive-ex4';
const entry = CATALOG.find(e => e.id === ID)!;
const IFF = '⇔';

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'nd4Q1',
  'nd4Q2a',
  'nd4Q2c',
  'nd4Q2d1',
  'nd4Q2d2',
  'nd4Q3a',
  'nd4Q3b1',
  'nd4Q3b2',
  'nd4Q4',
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
/** The letter computation: printed side = his middle line = the graph's goal. */
const letters = (q: Q, frame: string, middle: string): string =>
  [
    (nodeAt(q, frame, 'lines').expr as unknown as { ref: string }).ref,
    middle,
    goal(q, frame, 'lines'),
  ].join('=');
/** start ⇔ every goal of the graph's equivalence. */
function chain(q: Q, frame: string): string {
  const r = nodeAt(q, frame, 'equiv').relation!;
  if (r.kind !== 'equiv') {
    throw new Error(`${q}/${frame}: not a chain of equivalences`);
  }
  return [r.start, ...r.goals].join(IFF);
}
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

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  nd4Q1: () => [
    pick('k_right'),
    line(limitLine('nd4Q1', 'c_limit')),
    pick('k_cont'),
  ],
  nd4Q2a: () => [...formAndLimit('nd4Q2a', 'c_limit').map(line), pick('k_ok')],
  nd4Q2c: () => [...formAndLimit('nd4Q2c', 'c_limit').map(line), pick('k_ok')],
  nd4Q2d1: () => [
    ...tangentLines('nd4Q2d1', 'c_line', '2/sqrt(2^2+5)', 'sqrt(2^2+5)-3', 'x-2').map(line),
    pick('k_corner'),
  ],
  nd4Q2d2: () => [
    ...tangentLines('nd4Q2d2', 'c_line', '2*2-3', '2^2-3*2+2', 'x-2').map(line),
    pick('k_two'),
  ],
  nd4Q3a: () => [
    pick('k_rate'),
    line(letters('nd4Q3a', 'c_compute', '(2ah+h^2-3h)/h')),
    pick('k_lim'),
  ],
  nd4Q3b1: () => [
    pick('k_cond'),
    line(chain('nd4Q3b1', 'c_solve')),
    pick('k_b'),
  ],
  nd4Q3b2: () => {
    const [s, v, l] = tangentLines('nd4Q3b2', 'c_line', '2*1-3', '1^2-3*1+2', 'x-1');
    return [line(s!), pick('k_par'), line(v!), line(l!)];
  },
  nd4Q4: () => [...formAndLimit('nd4Q4', 'c_limit').map(line), pick('k_prod')],
};

const PLP = ['pick_ok', 'credit', 'pick_ok'];
const LLP = ['credit', 'credit', 'pick_ok'];
const LLLP = ['credit', 'credit', 'credit', 'pick_ok'];
/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS: Record<Q, string[]> = {
  nd4Q1: PLP,
  nd4Q2a: LLP,
  nd4Q2c: LLP,
  nd4Q2d1: LLLP,
  nd4Q2d2: LLLP,
  nd4Q3a: PLP,
  nd4Q3b1: PLP,
  nd4Q3b2: ['credit', 'pick_ok', 'credit', 'credit'],
  nd4Q4: LLP,
};

/** Each similar question solved alone: his lines end on the similar graph's own results. */
const both = (f: (s: string) => string[]) => (): [string[], string[]] =>
  [f('sim_same'), f('sim_twist')];
const SIMILAR: Record<Q, () => [string[], string[]]> = {
  nd4Q1: both(s => [limitLine('nd4Q1', s)]),
  nd4Q2a: both(s => formAndLimit('nd4Q2a', s)),
  nd4Q2c: both(s => formAndLimit('nd4Q2c', s)),
  nd4Q2d1: () => [
    tangentLines('nd4Q2d1', 'sim_same', '2/sqrt(2^2+12)', 'sqrt(2^2+12)-4', 'x-2'),
    tangentLines('nd4Q2d1', 'sim_twist', '1/sqrt(1^2+8)', 'sqrt(1^2+8)-3', 'x-1'),
  ],
  nd4Q2d2: () => [
    tangentLines('nd4Q2d2', 'sim_same', '2*2-5', '2^2-5*2+6', 'x-2'),
    tangentLines('nd4Q2d2', 'sim_twist', '2*1+1', '1^2+1-2', 'x-1'),
  ],
  nd4Q3a: () => [
    [letters('nd4Q3a', 'sim_same', '(2ah+h^2+4h)/h')],
    [letters('nd4Q3a', 'sim_twist', '(4at+2t^2-t)/t')],
  ],
  nd4Q3b1: both(s => [chain('nd4Q3b1', s)]),
  nd4Q3b2: () => [
    tangentLines('nd4Q3b2', 'sim_same', '2*(-1)+4', '(-1)^2+4*(-1)-1', 'x+1'),
    tangentLines('nd4Q3b2', 'sim_twist', '4*2-1', '2*2^2-2', 'x-2'),
  ],
  nd4Q4: both(s => formAndLimit('nd4Q4', s)),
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

  it('2: the value for the nombre dérivé, half the conjugate, the conjugate sign', () => {
    expect(slipAt('nd4Q2a', 1, limitTo('nd4Q2a', '0'))).toEqual(
      named('nd4_rate_is_value'),
    );
    expect(slipAt('nd4Q2a', 1, limitTo('nd4Q2a', '4/3'))).toEqual(
      named('nd4_conj_half'),
    );
    expect(slipAt('nd4Q2a', 0, '(x+2)/(sqrt(x^2+5)-3)')).toEqual(
      named('nd4_conj_sign'),
    );
    expect(slipAt('nd4Q2c', 1, limitTo('nd4Q2c', '0'))).toEqual(
      named('nd4_rate_is_value'),
    );
  });

  it('2.d and 3.b: the half-tangents swapped, the sign lost', () => {
    expect(slipAt('nd4Q2d1', 2, '2x/3+4/3')).toEqual(named('tangent_sign'));
    expect(slipAt('nd4Q2d1', 2, 'x-2')).toEqual(named('nd4_side_swapped'));
    expect(slipAt('nd4Q2d2', 2, '2x/3-4/3')).toEqual(named('nd4_side_swapped'));
    expect(slipAt('nd4Q2d2', 2, 'x+2')).toEqual(named('tangent_sign'));
    expect(slipAt('nd4Q3b2', 3, '-x-1')).toEqual(named('tangent_sign'));
  });

  it('3.a and 4: h dropped before the limit, the rate of 2.a given as the limit', () => {
    expect(slipAt('nd4Q3a', 1, '2a-3')).toEqual(named('nd4_h_dropped'));
    expect(slipAt('nd4Q4', 1, limitTo('nd4Q4', '2/3'))).toEqual(
      named('nd4_q4_rate_only'),
    );
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'nd4Q2d1', [
      ...STEPS.nd4Q2d1().slice(0, 3),
      pick('k_cont'),
      pick('k_corner'),
    ]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('mnd4Q2d1.recipe');
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['nd4Q1', 1],
    ['nd4Q2a', 0],
    ['nd4Q2d1', 3],
    ['nd4Q3a', 1],
    ['nd4Q3b1', 1],
    ['nd4Q3b2', 1],
    ['nd4Q4', 2],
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
