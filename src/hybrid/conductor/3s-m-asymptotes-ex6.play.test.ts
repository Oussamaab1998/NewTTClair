/**
 * 3s-m-asymptotes-ex6 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), the plan's typical wrong lines named at once
 * (docs/exercises/3S-M-ASYMPTOTES-EX6.md), «ما نعرفش» to the third level, and
 * every node of a question's graph named in its own words.
 *
 * Every expected value comes from the engine, never typed by hand: a limit
 * line is the one the limit engine confirmed (`limitReveal`), a rewritten
 * expression is its node's goal, an inequality its graph's claim. The other
 * pieces of a line are his work, ending on the graph's value.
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

const ID = '3s-m-asymptotes-ex6';
const entry = CATALOG.find(e => e.id === ID)!;
const GE = '≥';

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'as6Q1a',
  'as6Q1b',
  'as6Q2a',
  'as6Q2b',
  'as6Q2c',
  'as6Q3a',
  'as6Q3b',
  'as6Q3c',
  'as6Q4a',
  'as6Q4b',
  'as6Q4c',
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

/** A rewritten expression's goal (the first is the printed target). */
const goal = (q: Q, frame: string, id: string, i = 0): string =>
  nodeAt(q, frame, id).expr!.goals[i]!;
/** The start of a rewrite: the printed side. */
const refOf = (q: Q, frame: string, id: string): string =>
  (nodeAt(q, frame, id).expr as unknown as { ref: string }).ref;
/** The limit line the engine confirmed for a limit node. */
const limitLine = (q: Q, frame: string, id = 'limit'): string =>
  limitReveal(nodeAt(q, frame, id).limit!);

function claimOf(q: Q, frame: string): { lhs: string; rel: string; rhs: string } {
  const r = nodeAt(q, frame, 'relation').relation!;
  if (r.kind !== 'claim') {
    throw new Error(`${q}/${frame}: not a claim`);
  }
  return { lhs: r.lhs, rel: r.rel, rhs: r.rhs };
}

/** ref = his middle lines = the graph's target, for a conjugate rewrite. */
function rewriteLine(q: Q, frame: string, middle: number[]): string {
  return [
    refOf(q, frame, 'rewrite_line'),
    ...middle.map(i => goal(q, frame, 'rewrite_line', i)),
    goal(q, frame, 'rewrite_line'),
  ].join('=');
}

/** The two limit lines of a step: the rewritten form, then the value. */
const limitLines = (q: Q, frame: string): string[] => [
  limitLine(q, frame, 'limit_form'),
  limitLine(q, frame),
];

/** The right acts of each question, from his first step to the recipe. */
const STEPS_RAW: Record<Q, () => StudentAct[]> = {
  as6Q1a: () => {
    const c = claimOf('as6Q1a', 'c_compare');
    const sq = goal('as6Q1a', 'c_rewrite', 'relation_rewrite');
    return [
      line(`${c.lhs}=x^2+x+1/4+3/4=${sq}`),
      line(`${sq}${GE}3/4${c.rel}${c.rhs}`),
      pick('k_both'),
    ];
  },
  as6Q1b: () => {
    const c = claimOf('as6Q1b', 'c_compare');
    return [
      pick('k_root'),
      line(`${c.lhs}=sqrt((x+1/2)^2+3/4)${c.rel}sqrt((x+1/2)^2)=${c.rhs}`),
      pick('k_strict'),
    ];
  },
  as6Q2a: () => [
    pick('k_no_fi'),
    line(limitLine('as6Q2a', 'c_limit')),
    pick('k_far'),
  ],
  as6Q2b: () => [
    pick('k_conj'),
    line(rewriteLine('as6Q2b', 'c_rewrite', [1, 2])),
    pick('k_all'),
  ],
  as6Q2c: () => [
    ...limitLines('as6Q2c', 'c_rewrite').map(line),
    pick('k_oblique'),
    pick('k_above'),
  ],
  as6Q3a: () => [
    pick('k_conj'),
    line(rewriteLine('as6Q3a', 'c_rewrite', [1])),
    pick('k_all'),
  ],
  as6Q3b: () => [...limitLines('as6Q3b', 'c_rewrite').map(line), pick('k_hor')],
  as6Q3c: () => {
    const sq = goal('as6Q3c', 'c_rewrite', 'relation_rewrite');
    return [
      line(`sqrt(x^2+x+1)+x+1/2=${sq}`),
      line(`${sq}>abs(x+1/2)+x+1/2${GE}0`),
      pick('k_both'),
    ];
  },
  as6Q4a: () => [...limitLines('as6Q4a', 'c_rewrite').map(line), pick('k_far')],
  as6Q4b: () => [
    pick('k_conj'),
    line(rewriteLine('as6Q4b', 'c_rewrite', [1, 2])),
    pick('k_all'),
  ],
  as6Q4c: () => [
    ...limitLines('as6Q4c', 'c_rewrite').map(line),
    pick('k_oblique'),
  ],
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS_RAW: Record<Q, string[]> = {
  as6Q1a: ['credit', 'credit', 'pick_ok'],
  as6Q1b: ['pick_ok', 'credit', 'pick_ok'],
  as6Q2a: ['pick_ok', 'credit', 'pick_ok'],
  as6Q2b: ['pick_ok', 'credit', 'pick_ok'],
  as6Q2c: ['credit', 'credit', 'pick_ok', 'pick_ok'],
  as6Q3a: ['pick_ok', 'credit', 'pick_ok'],
  as6Q3b: ['credit', 'credit', 'pick_ok'],
  as6Q3c: ['credit', 'credit', 'pick_ok'],
  as6Q4a: ['credit', 'credit', 'pick_ok'],
  as6Q4b: ['pick_ok', 'credit', 'pick_ok'],
  as6Q4c: ['credit', 'credit', 'pick_ok'],
};

/** He looks at the curve (the extras frame after the last card). */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};
const hasPlot = (q: Q): boolean =>
  ctxFor(ID, q).frames.has(`${methodOf(q)}.x_plot`);
const STEPS: Record<Q, () => StudentAct[]> = Object.fromEntries(
  QUESTIONS.map(q => [
    q,
    () => [...STEPS_RAW[q](), ...(hasPlot(q) ? [SEEN] : [])],
  ]),
) as Record<Q, () => StudentAct[]>;
const REASONS: Record<Q, string[]> = Object.fromEntries(
  QUESTIONS.map(q => [
    q,
    [...REASONS_RAW[q], ...(hasPlot(q) ? ['component_result'] : [])],
  ]),
) as Record<Q, string[]>;

/** Each similar question solved alone: his lines end on the similar graph's own results. */
function relationSim(q: Q, frame: string, work: (lhs: string) => string[]): string[] {
  return work(claimOf(q, frame).lhs);
}
const simRewrite = (q: Q, frame: string): string =>
  `${refOf(q, frame, 'rewrite_line')}=${goal(q, frame, 'rewrite_line')}`;

const SIMILAR: Record<Q, () => [string[], string[]]> = {
  as6Q1a: () => [
    relationSim('as6Q1a', 'sim_same', l => {
      const sq = goal('as6Q1a', 'sim_same', 'relation_rewrite');
      return [`${l}=x^2+2x+1+1=${sq}`, `${sq}${GE}1>0`];
    }),
    relationSim('as6Q1a', 'sim_twist', l => {
      const sq = goal('as6Q1a', 'sim_twist', 'relation_rewrite');
      return [`${l}=x^2-3x+9/4+7/4=${sq}`, `${sq}${GE}7/4>0`];
    }),
  ],
  as6Q1b: () => {
    const s = claimOf('as6Q1b', 'sim_same');
    const t = claimOf('as6Q1b', 'sim_twist');
    return [
      [`${s.lhs}=sqrt((x+1)^2+1)>sqrt((x+1)^2)=${s.rhs}`],
      [`${t.lhs}=sqrt((x-3/2)^2+7/4)>sqrt((x-3/2)^2)=${t.rhs}`],
    ];
  },
  as6Q2a: () => [
    [limitLine('as6Q2a', 'sim_same')],
    [limitLine('as6Q2a', 'sim_twist')],
  ],
  as6Q2b: () => [
    [simRewrite('as6Q2b', 'sim_same')],
    [simRewrite('as6Q2b', 'sim_twist')],
  ],
  as6Q2c: () => [limitLines('as6Q2c', 'sim_same'), limitLines('as6Q2c', 'sim_twist')],
  as6Q3a: () => [
    [simRewrite('as6Q3a', 'sim_same')],
    [simRewrite('as6Q3a', 'sim_twist')],
  ],
  as6Q3b: () => [limitLines('as6Q3b', 'sim_same'), limitLines('as6Q3b', 'sim_twist')],
  as6Q3c: () => {
    const ss = goal('as6Q3c', 'sim_same', 'relation_rewrite');
    const ts = goal('as6Q3c', 'sim_twist', 'relation_rewrite');
    return [
      [`sqrt(x^2+2x+2)+x+1=${ss}`, `${ss}>abs(x+1)+x+1${GE}0`],
      [`sqrt(x^2-3x+4)+x-3/2=${ts}`, `${ts}>abs(x-3/2)+x-3/2${GE}0`],
    ];
  },
  as6Q4a: () => [limitLines('as6Q4a', 'sim_same'), limitLines('as6Q4a', 'sim_twist')],
  as6Q4b: () => [
    [simRewrite('as6Q4b', 'sim_same')],
    [simRewrite('as6Q4b', 'sim_twist')],
  ],
  as6Q4c: () => [limitLines('as6Q4c', 'sim_same'), limitLines('as6Q4c', 'sim_twist')],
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
      const all = playOn(ID, q, [...steps, recipeAct(ctx, q), ...similarActs(q)]);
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

  it('1.a: the 1/4 inside the square forgotten', () => {
    // Named when he writes the wrong line alone (inside a chain from the
    // printed side it is only a note today).
    expect(slipAt('as6Q1a', 0, '(x+1/2)^2+1')).toEqual(
      named('as6_square_constant'),
    );
  });

  it('2.b: a plus between the squares', () => {
    // Named when he writes the wrong line alone (inside a chain from the
    // printed side it is only a note today).
    expect(
      slipAt('as6Q2b', 1, '(x^2+x+1+(x+1/2)^2)/(sqrt(x^2+x+1)+x+1/2)'),
    ).toEqual(named('as6_conj_plus'));
  });

  it('3.a: √(x²) taken as x for x < 0', () => {
    // Named when he writes the wrong line alone (inside a chain from the
    // printed side it is only a note today).
    expect(
      slipAt('as6Q3a', 1, '(1+1/x)/(sqrt(1+1/x+1/x^2)-1)'),
    ).toEqual(named('as6_abs_forgotten'));
  });

  it('3.b and 4.c: the minus sign of the limit lost', () => {
    const b = limitLine('as6Q3b', 'c_rewrite');
    expect(nodeAt('as6Q3b', 'c_rewrite', 'limit').limit!.value).toBe('-1/2');
    expect(slipAt('as6Q3b', 1, b.replace(/[=]-1\/2$/, '=1/2'))).toEqual(
      named('as6_half_sign'),
    );
    const c = limitLine('as6Q4c', 'c_rewrite');
    expect(slipAt('as6Q4c', 1, c.replace(/[=]-3\/8$/, '=3/8'))).toEqual(
      named('as6_half_sign'),
    );
  });

  it('2.c: the numerator kept as the limit', () => {
    const l = limitLine('as6Q2c', 'c_rewrite');
    expect(slipAt('as6Q2c', 1, l.replace(/[=]0$/, '=3/4'))).toEqual(
      named('as6_numerator_limit'),
    );
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'as6Q3b', [
      ...STEPS_RAW.as6Q3b().slice(0, 2),
      pick('k_both'),
      pick('k_hor'),
      SEEN,
    ]);
    expect(r.reasons.slice(-3)).toEqual(['pick_wrong', 'pick_ok', 'component_result']);
    expect(r.at).toBe('mas6Q3b.recipe');
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['as6Q1a', 0],
    ['as6Q2b', 1],
    ['as6Q3b', 1],
    ['as6Q3c', 1],
    ['as6Q4a', 0],
    ['as6Q4c', 0],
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
