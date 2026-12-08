/**
 * 3s-asymptotes-ex5 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, the curve,
 * recipe, the two similar questions), the plan's typical wrong lines named at
 * once (docs/exercises/3S-ASYMPTOTES-EX5.md), «ما نعرفش» to the third level,
 * and every node of a question's graph named in its own words.
 *
 * Every expected value comes from the engine, never typed by hand: a limit
 * line is the one the limit engine confirmed (`limitReveal`), f(0) is the
 * graph's value goal, a rewrite ends on its node's goal, a chain of
 * equivalences starts on the graph's `start` and ends on its goals, a sign on
 * the graph's claim. The other pieces of a line are his work.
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

const ID = '3s-asymptotes-ex5';
const entry = CATALOG.find(e => e.id === ID)!;
const IFF = '⇔';

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'as5Q1a1',
  'as5Q1a2',
  'as5Q1a3',
  'as5Q1b',
  'as5Q2a',
  'as5Q2b1',
  'as5Q2b2',
  'as5Q3a',
  'as5Q3b',
  'as5Q3c1',
  'as5Q3c2',
  'as5Q4a1',
  'as5Q4a2',
  'as5Q4a3',
  'as5Q4a4',
  'as5Q4b',
  'as5Q5a',
  'as5Q5b',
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
/** The limit line the engine confirmed for a limit node. */
const limitLine = (q: Q, frame: string, id = 'limit'): string =>
  limitReveal(nodeAt(q, frame, id).limit!);

function equivOf(q: Q, frame: string): { start: string; goals: string[] } {
  const r = nodeAt(q, frame, 'equiv').relation!;
  if (r.kind !== 'equiv') {
    throw new Error(`${q}/${frame}: not a chain of equivalences`);
  }
  return { start: r.start, goals: [...r.goals] };
}
/** The claim, its left side written with the function's expression (as he writes it). */
function claimOf(q: Q, frame: string): { lhs: string; rel: string; rhs: string } {
  const r = nodeAt(q, frame, 'relation').relation!;
  if (r.kind !== 'claim') {
    throw new Error(`${q}/${frame}: not a claim`);
  }
  const names = (r as { names?: Record<string, string> }).names ?? {};
  const lhs = Object.entries(names).reduce(
    (s, [n, e]) => s.replace(`${n}(x)`, e),
    r.lhs,
  );
  return { lhs, rel: r.rel, rhs: r.rhs };
}
/** start ⇔ every goal of the graph, in its order. */
const chain = (q: Q, frame: string): string => {
  const e = equivOf(q, frame);
  return [e.start, ...e.goals].join(IFF);
};
/** The two lines of a position: the difference rewritten, then its sign. */
function signLines(q: Q, frame: string): string[] {
  const c = claimOf(q, frame);
  const d = goal(q, frame, 'relation_rewrite');
  return [`${c.lhs}=${d}`, `${d}${c.rel}${c.rhs}`];
}
/** The two lines of a limit with a new writing: the form, then the limit. */
const formAndLimit = (q: Q, frame: string): string[] => [
  limitLine(q, frame, 'limit_form'),
  limitLine(q, frame),
];

/** He looks at the curve (the extras frame after the last card). */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};

const SQ = 'sqrt(x^2+2x+4)';
const CONJ = `${SQ}+x+1`;

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  as5Q1a1: () => [
    pick('k_first'),
    line(`0+1+2/(0-1)=1+(-2)=${goal('as5Q1a1', 'c_value', 'value')}`),
    pick('k_point'),
    SEEN,
  ],
  as5Q1a2: () => [
    pick('k_side'),
    line(limitLine('as5Q1a2', 'c_limit')),
    pick('k_res'),
    SEEN,
  ],
  as5Q1a3: () => [
    pick('k_side'),
    line(limitLine('as5Q1a3', 'c_limit')),
    pick('k_res'),
    SEEN,
  ],
  as5Q1b: () => [pick('k_same'), pick('k_lim'), pick('k_join'), SEEN],
  as5Q2a: () => [
    pick('k_none'),
    line(limitLine('as5Q2a', 'c_limit')),
    pick('k_go'),
    SEEN,
  ],
  as5Q2b1: () => [
    ...formAndLimit('as5Q2b1', 'c_limit').map(line),
    pick('k_obl'),
    SEEN,
  ],
  as5Q2b2: () => [
    ...signLines('as5Q2b2', 'c_compare').map(line),
    pick('k_below'),
    SEEN,
  ],
  as5Q3a: () => [
    pick('k_none'),
    line(limitLine('as5Q3a', 'c_limit')),
    pick('k_go'),
    SEEN,
  ],
  as5Q3b: () => [
    pick('k_conj'),
    line(
      `${SQ}-3-(x-2)=${SQ}-(x+1)=(x^2+2x+4-(x+1)^2)/(${CONJ})=${goal(
        'as5Q3b',
        'c_rewrite',
        'rewrite_line',
      )}`,
    ),
    pick('k_all'),
  ],
  as5Q3c1: () => [
    ...formAndLimit('as5Q3c1', 'c_limit').map(line),
    pick('k_obl'),
    SEEN,
  ],
  as5Q3c2: () => [
    ...signLines('as5Q3c2', 'c_compare').map(line),
    pick('k_above'),
    SEEN,
  ],
  as5Q4a1: () => [...formAndLimit('as5Q4a1', 'c_limit').map(line), pick('k_dir')],
  as5Q4a2: () => [...formAndLimit('as5Q4a2', 'c_limit').map(line), pick('k_b')],
  as5Q4a3: () => [...formAndLimit('as5Q4a3', 'c_limit').map(line), pick('k_dir')],
  as5Q4a4: () => [...formAndLimit('as5Q4a4', 'c_limit').map(line), pick('k_b')],
  as5Q4b: () => [pick('k_same_a'), pick('k_b'), pick('k_par'), SEEN],
  as5Q5a: () => [
    pick('k_den'),
    line(chain('as5Q5a', 'c_solve')),
    pick('k_none'),
    SEEN,
  ],
  as5Q5b: () => [
    pick('k_pos'),
    line(chain('as5Q5b', 'c_solve')),
    pick('k_keep'),
    SEEN,
  ],
};

const PLC = ['pick_ok', 'credit', 'pick_ok', 'component_result'];
const LLP = ['credit', 'credit', 'pick_ok'];
/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS: Record<Q, string[]> = {
  as5Q1a1: PLC,
  as5Q1a2: PLC,
  as5Q1a3: PLC,
  as5Q1b: ['pick_ok', 'pick_ok', 'pick_ok', 'component_result'],
  as5Q2a: PLC,
  as5Q2b1: [...LLP, 'component_result'],
  as5Q2b2: [...LLP, 'component_result'],
  as5Q3a: PLC,
  as5Q3b: ['pick_ok', 'credit', 'pick_ok'],
  as5Q3c1: [...LLP, 'component_result'],
  as5Q3c2: [...LLP, 'component_result'],
  as5Q4a1: LLP,
  as5Q4a2: LLP,
  as5Q4a3: LLP,
  as5Q4a4: LLP,
  as5Q4b: ['pick_ok', 'pick_ok', 'pick_ok', 'component_result'],
  as5Q5a: PLC,
  as5Q5b: PLC,
};

/**
 * Each similar question solved alone, his lines: the work is his, every
 * result is the similar graph's own (its goal, limit line, claim, chain).
 */
const both = (f: (s: string) => string[]) => (): [string[], string[]] => [
  f('sim_same'),
  f('sim_twist'),
];
const SIMILAR: Partial<Record<Q, () => [string[], string[]]>> = {
  as5Q1a1: () => [
    [`0-2+3/(0-1)=${goal('as5Q1a1', 'sim_same', 'value')}`],
    [`2*1+3-4/(1+2)=${goal('as5Q1a1', 'sim_twist', 'value')}`],
  ],
  as5Q1a2: both(s => [limitLine('as5Q1a2', s)]),
  as5Q1a3: both(s => [limitLine('as5Q1a3', s)]),
  as5Q2a: both(s => [limitLine('as5Q2a', s)]),
  as5Q2b1: both(s => formAndLimit('as5Q2b1', s)),
  as5Q2b2: both(s => signLines('as5Q2b2', s)),
  as5Q3a: both(s => [limitLine('as5Q3a', s)]),
  as5Q3b: () => [
    [
      `sqrt(x^2+4x+9)-1-(x+1)=sqrt(x^2+4x+9)-(x+2)=(x^2+4x+9-(x+2)^2)/(sqrt(x^2+4x+9)+x+2)=${goal(
        'as5Q3b',
        'sim_same',
        'rewrite_line',
      )}`,
    ],
    [
      `sqrt(x^2+6x+10)-1-(x+2)=sqrt(x^2+6x+10)-(x+3)=(x^2+6x+10-(x+3)^2)/(sqrt(x^2+6x+10)+x+3)=${goal(
        'as5Q3b',
        'sim_twist',
        'rewrite_line',
      )}`,
    ],
  ],
  as5Q3c1: both(s => formAndLimit('as5Q3c1', s)),
  as5Q3c2: both(s => signLines('as5Q3c2', s)),
  as5Q4a1: both(s => formAndLimit('as5Q4a1', s)),
  as5Q4a2: both(s => formAndLimit('as5Q4a2', s)),
  as5Q4a3: both(s => formAndLimit('as5Q4a3', s)),
  as5Q4a4: both(s => formAndLimit('as5Q4a4', s)),
  as5Q5a: both(s => [chain('as5Q5a', s)]),
  as5Q5b: both(s => [chain('as5Q5b', s)]),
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
  /** The engine's limit line with its value swapped for a wrong one. */
  const swapEnd = (l: string, wrong: string): string =>
    l.replace(/[=][^=]+$/, `=${wrong}`);

  it('1.a: the denominator 0 − 1 read as 1, √4 − 3 read as −5', () => {
    expect(slipAt('as5Q1a1', 1, 'f(0)=3')).toEqual(named('as5_den_sign'));
    expect(slipAt('as5Q1a2', 1, swapEnd(limitLine('as5Q1a2', 'c_limit'), '3'))).toEqual(
      named('as5_den_sign'),
    );
    expect(slipAt('as5Q1a3', 1, swapEnd(limitLine('as5Q1a3', 'c_limit'), '-5'))).toEqual(
      named('as5_sqrt_minus'),
    );
  });

  it('2.a: the sign of the infinity swapped, the limit read as 0', () => {
    const l = limitLine('as5Q2a', 'c_limit');
    expect(nodeAt('as5Q2a', 'c_limit', 'limit').limit!.value).toBe('-inf');
    expect(slipAt('as5Q2a', 1, swapEnd(l, '+∞'))).toEqual(named('inf_sign'));
    expect(slipAt('as5Q2a', 1, swapEnd(l, '0'))).toEqual(named('la2_limit_zero'));
  });

  it('2.b and 3.c: the numerator taken for the limit of the difference', () => {
    expect(slipAt('as5Q2b1', 1, swapEnd(limitLine('as5Q2b1', 'c_limit'), '2'))).toEqual(
      named('as5_numerator_limit'),
    );
    expect(slipAt('as5Q3c1', 1, swapEnd(limitLine('as5Q3c1', 'c_limit'), '3'))).toEqual(
      named('as5_numerator_limit'),
    );
  });

  it('3.b: (x + 1)² expanded as x² + 1', () => {
    // Named when he writes the wrong line alone (inside a chain from the
    // printed side it is only a note today).
    expect(slipAt('as5Q3b', 1, `(x^2+2x+4-x^2-1)/(${CONJ})`)).toEqual(
      named('as5_square_sum'),
    );
    expect(slipAt('as5Q3b', 1, `(2x+3)/(${CONJ})`)).toEqual(
      named('as5_square_sum'),
    );
  });

  it('4.a: f(x)/x read as infinite, the constant of f(x) − x lost', () => {
    expect(slipAt('as5Q4a1', 1, swapEnd(limitLine('as5Q4a1', 'c_limit'), '+∞'))).toEqual(
      named('as5_ratio_inf'),
    );
    expect(slipAt('as5Q4a2', 1, swapEnd(limitLine('as5Q4a2', 'c_limit'), '0'))).toEqual(
      named('as5_constant_lost'),
    );
    expect(slipAt('as5Q4a3', 1, swapEnd(limitLine('as5Q4a3', 'c_limit'), '-∞'))).toEqual(
      named('as5_ratio_inf'),
    );
    expect(slipAt('as5Q4a4', 1, swapEnd(limitLine('as5Q4a4', 'c_limit'), '0'))).toEqual(
      named('as5_constant_lost'),
    );
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'as5Q5b', [
      pick('k_pos'),
      line(chain('as5Q5b', 'c_solve')),
      pick('k_both'),
      pick('k_keep'),
    ]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['as5Q1a1', 1],
    ['as5Q1a3', 0],
    ['as5Q2b1', 0],
    ['as5Q2b2', 1],
    ['as5Q3b', 1],
    ['as5Q4a2', 1],
    ['as5Q4b', 2],
    ['as5Q5a', 1],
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
