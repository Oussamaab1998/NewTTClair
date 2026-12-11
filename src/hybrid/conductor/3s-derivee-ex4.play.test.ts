/**
 * 3s-derivee-ex4 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), the plan's typical wrong lines named at once
 * (docs/exercises/3S-DERIVEE-EX4.md), «ما نعرفش» to the third level, and
 * every node of a question's graph named in its own words.
 *
 * Every expected value comes from the engine, never typed by hand: a reading
 * or a count is its node's first form, a value its node's exact value, a
 * derivative or a rewrite ends on its node's goals, a letter line starts on
 * the graph's ref, an inequality ends on the 4.a / 5.b form (the graph's own
 * rewrite goal) and the claim's sign. The other pieces of a line are his work.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Models: 3s-derivee-ex3 and
 * 3s-etude-ex3 play tests.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import { fractionToPlain } from '../../engine/format';
import type { Graph, GraphNode } from '../../method/graph';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '3s-derivee-ex4';
const entry = CATALOG.find(e => e.id === ID)!;

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'fd4Q1',
  'fd4Q2a',
  'fd4Q2b',
  'fd4Q2c',
  'fd4Q2d',
  'fd4Q3a',
  'fd4Q3b',
  'fd4Q4a1',
  'fd4Q4a2',
  'fd4Q4b1',
  'fd4Q4b2',
  'fd4Q5a',
  'fd4Q5b',
  'fd4Q5c1',
  'fd4Q5c2',
  'fd4Q6a',
  'fd4Q6b',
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
const exact = (q: Q, frame: string, id: string): string =>
  fractionToPlain(nodeAt(q, frame, id).value);
/** A reading or a count on the curve: the node's first form. */
const form = (q: Q, frame: string, id: string, i = 0): string =>
  (nodeAt(q, frame, id) as { forms?: string[] }).forms![i]!;
/** His line from the graph's ref through the given goals (by index), in order. */
const from = (q: Q, frame: string, id: string, goals: number[]): string =>
  [ref(q, frame, id), ...goals.map(i => goal(q, frame, id, i))].join('=');

function claimOf(q: Q, frame: string): { rel: string } {
  const r = nodeAt(q, frame, 'relation').relation!;
  if (r.kind !== 'claim') {
    throw new Error(`${q}/${frame}: not a claim`);
  }
  return { rel: r.rel };
}
/** The relation line: the earlier question's form (its graph's goal), the claim's sign, 0. */
const compare = (q: Q, frame: string, formQ: Q): string =>
  `${goal(formQ, frame === 'c_compare' ? 'c_rewrite' : frame, 'rewrite_line')}${
    claimOf(q, frame).rel
  }0`;

/** A tangent's three lines: f′(a), f(a), then the line. */
function tangentLines(q: Q, frame: string, shift: string): string[] {
  const s = exact(q, frame, 'slope');
  const v = exact(q, frame, 'value');
  return [s, v, `(${s})(${shift})+(${v})=${goal(q, frame, 'line')}`];
}

const reads = (q: Q, frame: string, n: number): string[] =>
  Array.from({ length: n }, (_, i) => form(q, frame, `read${i + 1}`));

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  fd4Q1: () => [pick('k_ok'), ...reads('fd4Q1', 'c_read1', 2).map(line), pick('k_ok')],
  fd4Q2a: () => [pick('k_ok'), ...reads('fd4Q2a', 'c_read1', 2).map(line), pick('k_ok')],
  fd4Q2b: () => [
    pick('k_quot'),
    line(from('fd4Q2b', 'c_compute', 'lines', [1, 0])),
    pick('k_ok'),
  ],
  fd4Q2c: () => [
    pick('k_ok'),
    line(from('fd4Q2c', 'c_compute', 'lines', [0])),
    pick('k_ok'),
  ],
  fd4Q2d: () => [
    pick('k_ok'),
    line(from('fd4Q2d', 'c_value', 'value', [1, 0])),
    pick('k_ok'),
  ],
  fd4Q3a: () => [
    pick('k_quot'),
    line(goal('fd4Q3a', 'c_inner', 'inner_d')),
    line(
      `(4(x^2+1)-2x(4x-3))/(x^2+1)^2=${goal('fd4Q3a', 'c_derive', 'deriv', 1)}=${goal(
        'fd4Q3a',
        'c_derive',
        'deriv',
      )}`,
    ),
  ],
  fd4Q3b: () => [
    pick('k_sign'),
    line(`${form('fd4Q3b', 'c_top', 'top')}=${exact('fd4Q3b', 'c_top', 'top')}`),
    line(`${form('fd4Q3b', 'c_top2', 'top2')}=${exact('fd4Q3b', 'c_top2', 'top2')}`),
    pick('k_zero'),
    pick('k_table'),
  ],
  fd4Q4a1: () => [
    pick('k_same'),
    line(from('fd4Q4a1', 'c_rewrite', 'rewrite_line', [1, 2, 0])),
    pick('k_ok'),
  ],
  fd4Q4a2: () => [
    pick('k_same'),
    line(from('fd4Q4a2', 'c_rewrite', 'rewrite_line', [1, 2, 0])),
    pick('k_ok'),
  ],
  fd4Q4b1: () => [
    pick('k_form'),
    line(compare('fd4Q4b1', 'c_compare', 'fd4Q4a1')),
    pick('k_ok'),
  ],
  fd4Q4b2: () => [
    pick('k_form'),
    line(compare('fd4Q4b2', 'c_compare', 'fd4Q4a2')),
    pick('k_ok'),
  ],
  fd4Q5a: () => {
    const [s, v, l] = tangentLines('fd4Q5a', 'c_line', 'x-0');
    return [
      line(`${form('fd4Q5a', 'c_slope', 'slope')}=${s}`),
      line(`${form('fd4Q5a', 'c_value', 'value')}=${v}`),
      line(l!),
    ];
  },
  fd4Q5b: () => [
    pick('k_fact'),
    line(from('fd4Q5b', 'c_rewrite', 'rewrite_line', [1, 0])),
    pick('k_ok'),
  ],
  fd4Q5c1: () => [
    pick('k_sign'),
    line(compare('fd4Q5c1', 'c_compare', 'fd4Q5b')),
    pick('k_ok'),
  ],
  fd4Q5c2: () => [
    pick('k_sign'),
    line(compare('fd4Q5c2', 'c_compare', 'fd4Q5b')),
    pick('k_ok'),
  ],
  fd4Q6a: () => [pick('k_ok'), ...reads('fd4Q6a', 'c_read1', 3).map(line), pick('k_ok')],
  fd4Q6b: () => [pick('k_ok'), ...reads('fd4Q6b', 'c_read1', 3).map(line), pick('k_ok')],
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const P = 'pick_ok';
const C = 'credit';
const REASONS: Record<Q, string[]> = {
  fd4Q1: [P, C, C, P],
  fd4Q2a: [P, C, C, P],
  fd4Q2b: [P, C, P],
  fd4Q2c: [P, C, P],
  fd4Q2d: [P, C, P],
  fd4Q3a: [P, C, C],
  fd4Q3b: [P, C, C, P, P],
  fd4Q4a1: [P, C, P],
  fd4Q4a2: [P, C, P],
  fd4Q4b1: [P, C, P],
  fd4Q4b2: [P, C, P],
  fd4Q5a: [C, C, C],
  fd4Q5b: [P, C, P],
  fd4Q5c1: [P, C, P],
  fd4Q5c2: [P, C, P],
  fd4Q6a: [P, C, C, C, P],
  fd4Q6b: [P, C, C, C, P],
};

/** The same lines on both similar questions (g, then h). */
const twice = (f: (s: string) => string[]): [string[], string[]] => [
  f('sim_same'),
  f('sim_twist'),
];

/**
 * Each similar question solved alone, his lines: the work is his, every
 * result is the similar graph's own (its goal, exact value, form).
 * g(x) = (3x + 4)/(x² + 1), h(x) = 2x/(x² + 1).
 */
const SIMILAR: Partial<Record<Q, () => [string[], string[]]>> = {
  fd4Q1: () => twice(s => reads('fd4Q1', s, 2)),
  fd4Q2a: () => twice(s => reads('fd4Q2a', s, 2)),
  fd4Q2b: () => twice(s => [from('fd4Q2b', s, 'lines', [0])]),
  fd4Q2c: () => twice(s => [from('fd4Q2c', s, 'lines', [0])]),
  fd4Q2d: () => twice(s => [from('fd4Q2d', s, 'value', [0])]),
  fd4Q3a: () => [
    [
      goal('fd4Q3a', 'sim_same', 'inner_d'),
      `(3(x^2+1)-2x(3x+4))/(x^2+1)^2=${goal('fd4Q3a', 'sim_same', 'deriv', 1)}=${goal(
        'fd4Q3a',
        'sim_same',
        'deriv',
      )}`,
    ],
    [
      goal('fd4Q3a', 'sim_twist', 'inner_d'),
      `(2(x^2+1)-2x*2x)/(x^2+1)^2=${goal('fd4Q3a', 'sim_twist', 'deriv', 1)}=${goal(
        'fd4Q3a',
        'sim_twist',
        'deriv',
      )}`,
    ],
  ],
  fd4Q4a1: () => twice(s => [from('fd4Q4a1', s, 'rewrite_line', [0])]),
  fd4Q4a2: () => twice(s => [from('fd4Q4a2', s, 'rewrite_line', [0])]),
  fd4Q4b1: () => twice(s => [compare('fd4Q4b1', s, 'fd4Q4a1')]),
  fd4Q4b2: () => twice(s => [compare('fd4Q4b2', s, 'fd4Q4a2')]),
  // g at 0: y = 3x + 4; h at 1 (its maximum): y = 1.
  fd4Q5a: () => [
    tangentLines('fd4Q5a', 'sim_same', 'x-0'),
    tangentLines('fd4Q5a', 'sim_twist', 'x-1'),
  ],
  fd4Q5b: () => twice(s => [from('fd4Q5b', s, 'rewrite_line', [0])]),
  fd4Q5c1: () => twice(s => [compare('fd4Q5c1', s, 'fd4Q5b')]),
  fd4Q5c2: () => twice(s => [compare('fd4Q5c2', s, 'fd4Q5b')]),
  fd4Q6a: () => twice(s => reads('fd4Q6a', s, 3)),
  fd4Q6b: () => twice(s => reads('fd4Q6b', s, 3)),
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
      const all = playOn(ID, q, [
        ...steps,
        recipeAct(ctx, q),
        ...similarActs(q),
      ]);
      expect(all.state.done).toBe(true);
      expect(all.at).toBeNull();
      const tail = all.reasons.slice(toRecipe.reasons.length);
      expect(tail[0]).toBe('recipe');
      expect(tail.filter(r => r === 'similar_review')).toHaveLength(
        sims.length,
      );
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

  it('2.b and 3.a: the denominator not squared, the quotient rule upside down', () => {
    expect(
      slipAt('fd4Q2b', 1, '(ax^2+a-2ax^2-2bx)/(x^2+1)'),
    ).toEqual(named('den_not_squared'));
    expect(slipAt('fd4Q3a', 2, '(4x^2-6x-4)/(x^2+1)^2')).toEqual(
      named('quotient_sign'),
    );
  });

  it('2.c: a times zero kept', () => {
    expect(
      slipAt('fd4Q2c', 1, 'a+b'),
    ).toEqual(named('fd4_zero_times'));
  });

  it('4.a and 5.b: the number on the numerator only, the minus kept on one term', () => {
    expect(slipAt('fd4Q4a1', 1, '(4x-4)/(x^2+1)')).toEqual(
      named('fd4_number_on_top'),
    );
    expect(slipAt('fd4Q5b', 1, 'x^2(4x-3)/(x^2+1)')).toEqual(
      named('fd4_minus_bracket'),
    );
  });

  it('5.a: the sign of f(0) lost, slope and value swapped', () => {
    expect(slipAt('fd4Q5a', 2, '4x+3')).toEqual(named('tangent_sign'));
    expect(slipAt('fd4Q5a', 2, '-3x+4')).toEqual(
      named('fd4_value_slope_swapped'),
    );
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'fd4Q1', [pick('k_high'), pick('k_ok')]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('mfd4Q1.c_read1');
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['fd4Q1', 1],
    ['fd4Q2b', 1],
    ['fd4Q2c', 1],
    ['fd4Q3a', 2],
    ['fd4Q3b', 1],
    ['fd4Q4a1', 1],
    ['fd4Q4b1', 1],
    ['fd4Q5a', 2],
    ['fd4Q5c1', 1],
    ['fd4Q6a', 2],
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
