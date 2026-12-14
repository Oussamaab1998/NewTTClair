/**
 * 3s-etude-ex2 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), the plan's typical wrong lines named at once
 * (docs/exercises/3S-ETUDE-EX2.md), «ما نعرفش» to the third level, and
 * every node of a question's graph named in its own words.
 *
 * Every expected value comes from the engine, never typed by hand: a limit
 * line is the one the limit engine confirmed (`limitReveal`), a rewrite ends
 * on its node's goals, a derivative is its node's goal, ΩM is the value
 * node's goal, a chain of equivalences starts on the graph's `start` and ends
 * on its goals. The other pieces of a line are his work.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 3s-etude-ex4.play.test.ts.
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

const ID = '3s-etude-ex2';
const entry = CATALOG.find(e => e.id === ID)!;
const IFF = '⇔';

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'et2Q1a',
  'et2Q1b',
  'et2Q2a',
  'et2Q2b',
  'et2Q3a',
  'et2Q3b',
  'et2Q4a',
  'et2Q4b1',
  'et2Q4b2',
  'et2Q4b3',
  'et2Q5a',
  'et2Q5b',
  'et2Q5c',
  'et2Q5d1',
  'et2Q5d2',
  'et2Q6',
  'et2Q7a',
  'et2Q7b',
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
/** His rewrite line: the printed side, his middle step, then the graph's own goal. */
const rewrite = (q: Q, frame: string, middle: string): string =>
  [ref(q, frame, 'rewrite_line'), middle, goal(q, frame, 'rewrite_line')].join('=');

/** start ⇔ his middle lines ⇔ every goal of the graph, in its order. */
function chain(q: Q, frame: string, middle: string[] = []): string {
  const r = nodeAt(q, frame, 'equiv').relation!;
  if (r.kind !== 'equiv') {
    throw new Error(`${q}/${frame}: not a chain of equivalences`);
  }
  return [r.start, ...middle, ...r.goals].join(IFF);
}

/** He has explored the picture. */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};

/** The rate's two lines (its rewritten form, then its limit). */
const rate = (q: Q, frame: string): string[] => [
  limitLine(q, frame, 'limit_form'),
  limitLine(q, frame),
];

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  et2Q1a: () => [
    pick('k_ok'),
    line(chain('et2Q1a', 'c_solve', ['x+1<=-3 ou x+1>=3', 'x<=-4 ou x>=2'])),
    pick('k_ok'),
  ],
  et2Q1b: () => [
    pick('k_root'),
    line(rewrite('et2Q1b', 'c_rewrite', 'sqrt(x^2+2x+1-9)')),
    pick('k_all'),
  ],
  et2Q2a: () => [pick('k_ok'), line(chain('et2Q2a', 'c_solve')), pick('k_ok')],
  et2Q2b: () => [
    pick('k_ok'),
    line(rewrite('et2Q2b', 'c_rewrite', goal('et2Q2b', 'c_rewrite', 'rewrite_line', 1))),
    pick('k_ok'),
  ],
  et2Q3a: () => [...rate('et2Q3a', 'c_limit').map(line), pick('k_ok')],
  et2Q3b: () => [...rate('et2Q3b', 'c_limit').map(line), pick('k_ok')],
  et2Q4a: () => [
    pick('k_ok'),
    line(goal('et2Q4a', 'c_inner', 'inner_d')),
    line(`2(x+1)/(2sqrt(x^2+2x-8))=${goal('et2Q4a', 'c_derive', 'deriv')}`),
  ],
  et2Q4b1: () => [pick('k_no_fi'), line(limitLine('et2Q4b1', 'c_limit')), pick('k_far'), SEEN],
  et2Q4b2: () => [...rate('et2Q4b2', 'c_limit').map(line), pick('k_far'), SEEN],
  et2Q4b3: () => [pick('k_neg'), pick('k_ends'), pick('k_dec2'), SEEN],
  et2Q5a: () => [
    pick('k_rule'),
    line(rewrite('et2Q5a', 'c_rewrite', goal('et2Q5a', 'c_rewrite', 'rewrite_line', 1))),
    pick('k_center'),
  ],
  et2Q5b: () => [
    pick('k_conj'),
    line(rewrite('et2Q5b', 'c_rewrite', goal('et2Q5b', 'c_rewrite', 'rewrite_line', 2))),
    pick('k_all'),
  ],
  et2Q5c: () => [
    ...rate('et2Q5c', 'c_limit').map(line),
    pick('k_oblique'),
    pick('k_above'),
    SEEN,
  ],
  et2Q5d1: () => [
    ...rate('et2Q5d1', 'c_limit').map(line),
    pick('k_oblique'),
    pick('k_sym'),
    SEEN,
  ],
  et2Q5d2: () => [...rate('et2Q5d2', 'c_limit').map(line), pick('k_oblique'), SEEN],
  et2Q6: () => [pick('k_two'), pick('k_I'), pick('k_curve'), SEEN],
  et2Q7a: () => [pick('k_slope'), line(chain('et2Q7a', 'c_solve')), pick('k_AB')],
  et2Q7b: () => [
    pick('k_ok'),
    line(`${ref('et2Q7b', 'c_value', 'value')}=${goal('et2Q7b', 'c_value', 'value')}`),
    pick('k_ok'),
  ],
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS: Record<Q, string[]> = {
  et2Q1a: ['pick_ok', 'credit', 'pick_ok'],
  et2Q1b: ['pick_ok', 'credit', 'pick_ok'],
  et2Q2a: ['pick_ok', 'credit', 'pick_ok'],
  et2Q2b: ['pick_ok', 'credit', 'pick_ok'],
  et2Q3a: ['credit', 'credit', 'pick_ok'],
  et2Q3b: ['credit', 'credit', 'pick_ok'],
  et2Q4a: ['pick_ok', 'credit', 'credit'],
  et2Q4b1: ['pick_ok', 'credit', 'pick_ok', 'component_result'],
  et2Q4b2: ['credit', 'credit', 'pick_ok', 'component_result'],
  et2Q4b3: ['pick_ok', 'pick_ok', 'pick_ok', 'component_result'],
  et2Q5a: ['pick_ok', 'credit', 'pick_ok'],
  et2Q5b: ['pick_ok', 'credit', 'pick_ok'],
  et2Q5c: ['credit', 'credit', 'pick_ok', 'pick_ok', 'component_result'],
  et2Q5d1: ['credit', 'credit', 'pick_ok', 'pick_ok', 'component_result'],
  et2Q5d2: ['credit', 'credit', 'pick_ok', 'component_result'],
  et2Q6: ['pick_ok', 'pick_ok', 'pick_ok', 'component_result'],
  et2Q7a: ['pick_ok', 'credit', 'pick_ok'],
  et2Q7b: ['pick_ok', 'credit', 'pick_ok'],
};

/**
 * Each similar question solved alone, his lines: the work is his, every
 * result is the similar graph's own (its goal, value, limit line, chain).
 * The questions led by picks only (4b3, 6) and 5d2 have no similar question.
 */
const twice = (f: (frame: string) => string[]): [string[], string[]] => [
  f('sim_same'),
  f('sim_twist'),
];
const limits = (q: Q) => () => twice(s => rate(q, s));
const SIMILAR: Record<Q, (() => [string[], string[]]) | null> = {
  et2Q1a: () => [
    [chain('et2Q1a', 'sim_same', ['x-4<=-2 ou x-4>=2', 'x<=2 ou x>=6'])],
    [chain('et2Q1a', 'sim_twist', ['2x+1<-5 ou 2x+1>5', 'x<-3 ou x>2'])],
  ],
  et2Q1b: () => [
    [rewrite('et2Q1b', 'sim_same', 'sqrt(x^2-4x+4-1)')],
    [rewrite('et2Q1b', 'sim_twist', 'sqrt(x^2+6x+9-4)')],
  ],
  et2Q2a: () => twice(s => [chain('et2Q2a', s)]),
  et2Q2b: () =>
    twice(s => [rewrite('et2Q2b', s, goal('et2Q2b', s, 'rewrite_line', 1))]),
  et2Q3a: limits('et2Q3a'),
  et2Q3b: limits('et2Q3b'),
  et2Q4a: () => [
    [
      goal('et2Q4a', 'sim_same', 'inner_d'),
      `(2x-4)/(2sqrt(x^2-4x-5))=${goal('et2Q4a', 'sim_same', 'deriv')}`,
    ],
    [
      goal('et2Q4a', 'sim_twist', 'inner_d'),
      `(2x+4)/(2sqrt(x^2+4x+13))=${goal('et2Q4a', 'sim_twist', 'deriv')}`,
    ],
  ],
  et2Q4b1: () => twice(s => [limitLine('et2Q4b1', s)]),
  et2Q4b2: limits('et2Q4b2'),
  et2Q4b3: null,
  et2Q5a: () =>
    twice(s => [rewrite('et2Q5a', s, goal('et2Q5a', s, 'rewrite_line', 1))]),
  et2Q5b: () =>
    twice(s => [rewrite('et2Q5b', s, goal('et2Q5b', s, 'rewrite_line', 1))]),
  et2Q5c: limits('et2Q5c'),
  et2Q5d1: limits('et2Q5d1'),
  et2Q5d2: null,
  et2Q6: null,
  et2Q7a: () => twice(s => [chain('et2Q7a', s)]),
  et2Q7b: () =>
    twice(s => [`${ref('et2Q7b', s, 'value')}=${goal('et2Q7b', s, 'value')}`]),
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

  it('1.b: MT taken for the hypotenuse, (x + 1)² read as x² + 1', () => {
    expect(slipAt('et2Q1b', 1, 'sqrt((x+1)^2+9)')).toEqual(
      named('et2_pyth_hypotenuse'),
    );
    expect(slipAt('et2Q1b', 1, 'sqrt(x^2+1-9)')).toEqual(named('et2_square_of_sum'));
  });

  it('2.b: the minus sign lost in 2(−2 − x)', () => {
    expect(slipAt('et2Q2b', 1, 'sqrt(x^2+6x-8)')).toEqual(named('et2_minus_bracket'));
  });

  it('4.a: u′ forgotten, the 2 of 2√u forgotten', () => {
    expect(slipAt('et2Q4a', 2, '1/(2sqrt(x^2+2x-8))')).toEqual(
      named('et2_inner_forgotten'),
    );
    expect(slipAt('et2Q4a', 2, '(2x+2)/sqrt(x^2+2x-8)')).toEqual(
      named('et2_half_forgotten'),
    );
  });

  it('5.a: (x + 1)² read as x² + 1', () => {
    expect(slipAt('et2Q5a', 1, 'x^2+1-9')).toEqual(named('et2_square_of_sum'));
  });

  it('5.b: the conjugate written with a plus', () => {
    expect(
      slipAt('et2Q5b', 1, '(x^2+2x-8+(x+1)^2)/(sqrt(x^2+2x-8)+x+1)'),
    ).toEqual(named('et2_conj_plus'));
  });

  it('3.a: the limit of the rate read as finite', () => {
    const right = limitLine('et2Q3a', 'c_limit');
    expect(nodeAt('et2Q3a', 'c_limit', 'limit').limit!.value).toBe('+inf');
    expect(slipAt('et2Q3a', 1, right.replace(/\+∞$/, '0')).reason).not.toBe('credit');
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'et2Q4b3', [
      pick('k_neg'),
      pick('k_ends'),
      pick('k_decD'),
      pick('k_dec2'),
    ]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    const p = playOn(ID, 'et2Q5c', [
      ...STEPS.et2Q5c().slice(0, 3),
      pick('k_below'),
      pick('k_above'),
    ]);
    expect(p.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['et2Q1a', 1],
    ['et2Q1b', 1],
    ['et2Q2b', 1],
    ['et2Q3a', 0],
    ['et2Q4a', 2],
    ['et2Q4b3', 2],
    ['et2Q5b', 1],
    ['et2Q5c', 1],
    ['et2Q5d2', 0],
    ['et2Q6', 0],
    ['et2Q7a', 1],
    ['et2Q7b', 1],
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
