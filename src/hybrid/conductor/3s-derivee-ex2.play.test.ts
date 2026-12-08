/**
 * 3s-derivee-ex2 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), the plan's typical wrong lines named at once
 * (docs/exercises/3S-DERIVEE-EX2.md), «ما نعرفش» to the third level, and
 * every node of a question's graph named in its own words.
 *
 * Every expected value comes from the engine, never typed by hand: a chain of
 * equivalences starts on the graph's `start` and ends on its goals, a
 * rewrite or a derivative ends on its node's goal, f(2), g(1), g(2)… are the
 * graph's nodes. The other pieces of a line are his work (the steps of a
 * calculation), ending on the graph's value.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 3s-derivee-ex3.play.test.ts.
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

const ID = '3s-derivee-ex2';
const entry = CATALOG.find(e => e.id === ID)!;
const IFF = '⇔';
/** He looks at the curve the board draws after the table (the FunctionPlot extra). */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'fd2Q1a',
  'fd2Q1b1',
  'fd2Q1b2',
  'fd2Q2a1',
  'fd2Q2a2',
  'fd2Q2b',
  'fd2Q3a1',
  'fd2Q3a2',
  'fd2Q3b',
  'fd2Q3c',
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
const exact = (q: Q, frame: string, id: string): string =>
  fractionToPlain(nodeAt(q, frame, id).value);

/** start ⇔ every goal of the graph, in its order. */
const chain = (q: Q, frame: string): string => {
  const r = nodeAt(q, frame, 'equiv').relation!;
  if (r.kind !== 'equiv') {
    throw new Error(`${q}/${frame}: not a chain of equivalences`);
  }
  return [r.start, ...r.goals].join(IFF);
};

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  fd2Q1a: () => [pick('k_y0'), line(chain('fd2Q1a', 'c_solve')), pick('k_two')],
  fd2Q1b1: () => [
    pick('k_prod'),
    line(`2x(12-x^2)=${goal('fd2Q1b1', 'c_rewrite', 'rewrite_line')}`),
    pick('k_ok'),
  ],
  fd2Q1b2: () => [
    pick('k_per'),
    line(`2(2x+12-x^2)=${goal('fd2Q1b2', 'c_rewrite', 'rewrite_line')}`),
    pick('k_ok'),
  ],
  fd2Q2a1: () => [
    pick('k_sum'),
    line(goal('fd2Q2a1', 'c_inner', 'inner_d')),
    line(
      `24-2*3x^2=${goal('fd2Q2a1', 'c_derive', 'deriv', 1)}=${goal(
        'fd2Q2a1',
        'c_derive',
        'deriv',
      )}`,
    ),
  ],
  fd2Q2a2: () => [
    pick('k_sign'),
    line(`24*2-2*2^3=${exact('fd2Q2a2', 'c_top', 'top')}`),
    pick('k_ends'),
    pick('k_up'),
    SEEN,
  ],
  fd2Q2b: () => [
    pick('k_all'),
    line(`48-16=${goal('fd2Q2b', 'c_value', 'value')}`),
    pick('k_ok'),
  ],
  fd2Q3a1: () => [
    pick('k_sum'),
    line(goal('fd2Q3a1', 'c_inner', 'inner_d')),
    line(
      `-2*2x+4=${goal('fd2Q3a1', 'c_derive', 'deriv', 1)}=${goal(
        'fd2Q3a1',
        'c_derive',
        'deriv',
      )}`,
    ),
  ],
  fd2Q3a2: () => [
    pick('k_sign'),
    line(`-2*1^2+4*1+24=${exact('fd2Q3a2', 'c_top', 'top')}`),
    pick('k_ends'),
    pick('k_up'),
    SEEN,
  ],
  fd2Q3b: () => [
    pick('k_all'),
    line(`-2+4+24=${goal('fd2Q3b', 'c_value', 'value')}`),
    pick('k_ok'),
  ],
  fd2Q3c: () => [
    pick('k_g2'),
    line(`-8+8+24=${goal('fd2Q3c', 'c_value', 'value')}`),
    pick('k_no'),
  ],
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS: Record<Q, string[]> = {
  fd2Q1a: ['pick_ok', 'credit', 'pick_ok'],
  fd2Q1b1: ['pick_ok', 'credit', 'pick_ok'],
  fd2Q1b2: ['pick_ok', 'credit', 'pick_ok'],
  fd2Q2a1: ['pick_ok', 'credit', 'credit'],
  fd2Q2a2: ['pick_ok', 'credit', 'pick_ok', 'pick_ok', 'component_result'],
  fd2Q2b: ['pick_ok', 'credit', 'pick_ok'],
  fd2Q3a1: ['pick_ok', 'credit', 'credit'],
  fd2Q3a2: ['pick_ok', 'credit', 'pick_ok', 'pick_ok', 'component_result'],
  fd2Q3b: ['pick_ok', 'credit', 'pick_ok'],
  fd2Q3c: ['pick_ok', 'credit', 'pick_ok'],
};

/**
 * Each similar question solved alone, his lines: the work is his, every
 * result is the similar graph's own (its goal or exact value).
 */
const SIMILAR: Record<Q, () => [string[], string[]]> = {
  fd2Q1a: () => [[chain('fd2Q1a', 'sim_same')], [chain('fd2Q1a', 'sim_twist')]],
  fd2Q1b1: () => [
    [`2x(9-x^2)=${goal('fd2Q1b1', 'sim_same', 'rewrite_line')}`],
    [`2x(8-2x^2)=${goal('fd2Q1b1', 'sim_twist', 'rewrite_line')}`],
  ],
  fd2Q1b2: () => [
    [`2(2x+9-x^2)=${goal('fd2Q1b2', 'sim_same', 'rewrite_line')}`],
    [`2(2x+8-2x^2)=${goal('fd2Q1b2', 'sim_twist', 'rewrite_line')}`],
  ],
  fd2Q2a1: () => [
    [
      goal('fd2Q2a1', 'sim_same', 'inner_d'),
      `54-2*3x^2=${goal('fd2Q2a1', 'sim_same', 'deriv', 1)}=${goal(
        'fd2Q2a1',
        'sim_same',
        'deriv',
      )}`,
    ],
    [
      goal('fd2Q2a1', 'sim_twist', 'inner_d'),
      `3x^2-27*1=${goal('fd2Q2a1', 'sim_twist', 'deriv', 1)}=${goal(
        'fd2Q2a1',
        'sim_twist',
        'deriv',
      )}`,
    ],
  ],
  fd2Q2a2: () => [
    [`54*3-2*3^3=${exact('fd2Q2a2', 'sim_same', 'top')}`],
    [`3^3-27*3=${exact('fd2Q2a2', 'sim_twist', 'top')}`],
  ],
  fd2Q2b: () => [
    [`54*3-2*3^3=${goal('fd2Q2b', 'sim_same', 'value')}`],
    [`3^3-27*3=${goal('fd2Q2b', 'sim_twist', 'value')}`],
  ],
  fd2Q3a1: () => [
    [
      goal('fd2Q3a1', 'sim_same', 'inner_d'),
      `-2*2x+8=${goal('fd2Q3a1', 'sim_same', 'deriv', 1)}=${goal(
        'fd2Q3a1',
        'sim_same',
        'deriv',
      )}`,
    ],
    [
      goal('fd2Q3a1', 'sim_twist', 'inner_d'),
      `3*2x-6=${goal('fd2Q3a1', 'sim_twist', 'deriv', 1)}=${goal(
        'fd2Q3a1',
        'sim_twist',
        'deriv',
      )}`,
    ],
  ],
  fd2Q3a2: () => [
    [`-2*2^2+8*2+10=${exact('fd2Q3a2', 'sim_same', 'top')}`],
    [`3*1^2-6*1+1=${exact('fd2Q3a2', 'sim_twist', 'top')}`],
  ],
  fd2Q3b: () => [
    [`-8+16+10=${goal('fd2Q3b', 'sim_same', 'value')}`],
    [`3-6+1=${goal('fd2Q3b', 'sim_twist', 'value')}`],
  ],
  fd2Q3c: () => [
    [`-18+24+10=${goal('fd2Q3c', 'sim_same', 'value')}`],
    [`27-18+1=${goal('fd2Q3c', 'sim_twist', 'value')}`],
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
      // Every step of the map is done, with his own line or pick.
      const road = roadView(toRecipe.ctx, toRecipe.state).steps;
      expect(road.map(s => s.status)).toEqual(road.map(() => 'done'));
      // Then the recipe and the similar questions, alone.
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

  it('1.b: the cube lost, the width written x, the perimeter halved', () => {
    expect(slipAt('fd2Q1b1', 1, '24x-2x^2')).toEqual(named('fd2_power_lost'));
    expect(slipAt('fd2Q1b1', 1, '12x-x^3')).toEqual(named('fd2_half_width'));
    expect(slipAt('fd2Q1b2', 1, '-x^2+2x+12')).toEqual(
      named('fd2_half_perimeter'),
    );
    expect(slipAt('fd2Q1b2', 1, '-2x^2+2x+24')).toEqual(
      named('fd2_width_once'),
    );
  });

  it('2.a and 3.a: the power kept, the linear term kept, the constant kept', () => {
    expect(slipAt('fd2Q2a1', 2, '24-6x^3')).toEqual(named('fd2_power_keeps'));
    expect(slipAt('fd2Q2a1', 2, '24x-6x^2')).toEqual(named('fd2_linear_kept'));
    expect(slipAt('fd2Q3a1', 2, '-4x+28')).toEqual(named('fd2_constant_kept'));
    expect(slipAt('fd2Q3a1', 2, '-2x+4')).toEqual(
      named('fd2_square_derivative'),
    );
  });

  it('the values: the cube read as a square, the minus squared', () => {
    expect(slipAt('fd2Q2a2', 1, '48-12')).toEqual(named('fd2_cube_as_square'));
    expect(slipAt('fd2Q2b', 1, '36')).toEqual(named('fd2_cube_as_square'));
    expect(slipAt('fd2Q3a2', 1, '2+4+24')).toEqual(
      named('fd2_square_of_negative'),
    );
    expect(slipAt('fd2Q3b', 1, '30')).toEqual(named('fd2_square_of_negative'));
    expect(slipAt('fd2Q3c', 1, '40')).toEqual(named('fd2_square_of_negative'));
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'fd2Q3c', [pick('k_g1'), pick('k_g2')]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('mfd2Q3c.c_value');
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['fd2Q1a', 1],
    ['fd2Q1b1', 1],
    ['fd2Q2a1', 2],
    ['fd2Q2a2', 1],
    ['fd2Q2b', 0],
    ['fd2Q3a1', 2],
    ['fd2Q3c', 2],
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
