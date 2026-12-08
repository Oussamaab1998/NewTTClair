/**
 * 3s-derivee-ex3 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), the plan's typical wrong lines named at once
 * (docs/exercises/3S-DERIVEE-EX3.md), «ما نعرفش» to the third level, and
 * every node of a question's graph named in its own words.
 *
 * Every expected value comes from the engine, never typed by hand: a limit
 * line is the one the limit engine confirmed (`limitReveal`), a derivative
 * is its node's goal, f(−1), f(3), f′(0), f(0)… are the graph's exact nodes,
 * a chain of equivalences starts on the graph's `start` and ends on its goals,
 * an inequality on the graph's claim. The other pieces of a line are his work
 * (the steps of a calculation), ending on the graph's value.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 4s-ln-ex2.play.test.ts.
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

const ID = '3s-derivee-ex3';
const entry = CATALOG.find(e => e.id === ID)!;
const GE = '≥';
const LE = '≤';
const IFF = '⇔';

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'fd3Q1a',
  'fd3Q1b1',
  'fd3Q1b2',
  'fd3Q1b3',
  'fd3Q1b4',
  'fd3Q2a',
  'fd3Q2b',
  'fd3Q3a',
  'fd3Q3b1',
  'fd3Q3b2',
  'fd3Q3c',
  'fd3Q4a',
  'fd3Q4b1',
  'fd3Q4b2',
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
/** A value node: its exact value, or its expression's goal. */
const valueOf = (q: Q, frame: string, id: string): string => {
  const n = nodeAt(q, frame, id);
  return n.value !== undefined ? fractionToPlain(n.value) : n.expr!.goals[0]!;
};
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
function claimOf(q: Q, frame: string): { lhs: string; rhs: string } {
  const r = nodeAt(q, frame, 'relation').relation!;
  if (r.kind !== 'claim') {
    throw new Error(`${q}/${frame}: not a claim`);
  }
  return { lhs: r.lhs, rhs: r.rhs };
}
/** start ⇔ his middle lines ⇔ every goal of the graph, in its order. */
const chain = (q: Q, frame: string, middle: string[] = []): string => {
  const e = equivOf(q, frame);
  return [e.start, ...middle, ...e.goals].join(IFF);
};
/** A tangent's three lines: f′(a) worked, f(a) worked, then the line. */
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
  fd3Q1a: () => [pick('k_den'), line(chain('fd3Q1a', 'c_solve')), pick('k_D')],
  fd3Q1b1: () => [
    line(limitLine('fd3Q1b1', 'c_rewrite', 'limit_form')),
    line(limitLine('fd3Q1b1', 'c_limit')),
    pick('k_go'),
  ],
  fd3Q1b2: () => [
    line(limitLine('fd3Q1b2', 'c_rewrite', 'limit_form')),
    line(limitLine('fd3Q1b2', 'c_limit')),
    pick('k_go'),
  ],
  fd3Q1b3: () => [
    pick('k_side'),
    line(limitLine('fd3Q1b3', 'c_limit')),
    pick('k_go'),
  ],
  fd3Q1b4: () => [
    pick('k_side'),
    line(limitLine('fd3Q1b4', 'c_limit')),
    pick('k_go'),
  ],
  fd3Q2a: () => [
    pick('k_quot'),
    line(goal('fd3Q2a', 'c_inner', 'inner_d')),
    line(
      `(2x(x-1)-(x^2+3)*1)/(x-1)^2=${goal(
        'fd3Q2a',
        'c_derive',
        'deriv',
        1,
      )}=${goal('fd3Q2a', 'c_derive', 'deriv')}`,
    ),
  ],
  fd3Q2b: () => [
    pick('k_sign'),
    line(`((-1)^2+3)/(-1-1)=${exact('fd3Q2b', 'c_top', 'top')}`),
    line(`(3^2+3)/(3-1)=${exact('fd3Q2b', 'c_top2', 'top2')}`),
    pick('k_four'),
    pick('k_table'),
  ],
  fd3Q3a: () => {
    const [s, v, l] = tangentLines(
      'fd3Q3a',
      'c_line',
      '(0-3)(0+1)/(0-1)^2',
      '(0^2+3)/(0-1)',
      'x-0',
    );
    return [line(s!), line(v!), line(l!)];
  },
  fd3Q3b1: () => [
    pick('k_slope'),
    line(chain('fd3Q3b1', 'c_solve', ['(x-3)(x+1)=-3(x-1)^2'])),
    pick('k_AB'),
  ],
  fd3Q3b2: () => {
    const [s, v, l] = tangentLines(
      'fd3Q3b2',
      'c_line',
      '(2-3)(2+1)/(2-1)^2',
      '(2^2+3)/(2-1)',
      'x-2',
    );
    return [line(s!), pick('k_par'), line(v!), line(l!)];
  },
  fd3Q3c: () => [
    pick('k_slope'),
    line(chain('fd3Q3c', 'c_solve')),
    pick('k_AB'),
  ],
  fd3Q4a: () => {
    const c = claimOf('fd3Q4a', 'c_compare');
    return [pick('k_min'), line(`${c.lhs}${GE}f(3)=${c.rhs}`), pick('k_all')];
  },
  fd3Q4b1: () => {
    const c = claimOf('fd3Q4b1', 'c_compare');
    return [
      pick('k_min'),
      line(`${c.lhs}=f(x)(x-1)${GE}${c.rhs}`),
      pick('k_all'),
    ];
  },
  fd3Q4b2: () => {
    const c = claimOf('fd3Q4b2', 'c_compare');
    const sq = goal('fd3Q4b2', 'c_rewrite', 'relation_rewrite');
    return [
      line(`${c.lhs}=x^2+3-6x+6=x^2-6x+9=${sq}`),
      line(`${sq}${GE}${c.rhs}`),
      pick('k_above'),
    ];
  },
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS: Record<Q, string[]> = {
  fd3Q1a: ['pick_ok', 'credit', 'pick_ok'],
  fd3Q1b1: ['credit', 'credit', 'pick_ok'],
  fd3Q1b2: ['credit', 'credit', 'pick_ok'],
  fd3Q1b3: ['pick_ok', 'credit', 'pick_ok'],
  fd3Q1b4: ['pick_ok', 'credit', 'pick_ok'],
  fd3Q2a: ['pick_ok', 'credit', 'credit'],
  fd3Q2b: ['pick_ok', 'credit', 'credit', 'pick_ok', 'pick_ok'],
  fd3Q3a: ['credit', 'credit', 'credit'],
  fd3Q3b1: ['pick_ok', 'credit', 'pick_ok'],
  fd3Q3b2: ['credit', 'pick_ok', 'credit', 'credit'],
  fd3Q3c: ['pick_ok', 'credit', 'pick_ok'],
  fd3Q4a: ['pick_ok', 'credit', 'pick_ok'],
  fd3Q4b1: ['pick_ok', 'credit', 'pick_ok'],
  fd3Q4b2: ['credit', 'credit', 'pick_ok'],
};

/**
 * Each similar question solved alone, his lines: the work is his, every
 * result is the similar graph's own (its goal, exact value, limit line).
 */
const SIMILAR: Partial<Record<Q, () => [string[], string[]]>> = {
  fd3Q1a: () => [[chain('fd3Q1a', 'sim_same')], [chain('fd3Q1a', 'sim_twist')]],
  fd3Q1b1: () => [
    [
      limitLine('fd3Q1b1', 'sim_same', 'limit_form'),
      limitLine('fd3Q1b1', 'sim_same'),
    ],
    [
      limitLine('fd3Q1b1', 'sim_twist', 'limit_form'),
      limitLine('fd3Q1b1', 'sim_twist'),
    ],
  ],
  fd3Q1b2: () => [
    [
      limitLine('fd3Q1b2', 'sim_same', 'limit_form'),
      limitLine('fd3Q1b2', 'sim_same'),
    ],
    [
      limitLine('fd3Q1b2', 'sim_twist', 'limit_form'),
      limitLine('fd3Q1b2', 'sim_twist'),
    ],
  ],
  fd3Q1b3: () => [
    [limitLine('fd3Q1b3', 'sim_same')],
    [limitLine('fd3Q1b3', 'sim_twist')],
  ],
  fd3Q1b4: () => [
    [limitLine('fd3Q1b4', 'sim_same')],
    [limitLine('fd3Q1b4', 'sim_twist')],
  ],
  fd3Q2a: () => [
    [
      goal('fd3Q2a', 'sim_same', 'inner_d'),
      `(2x(x-2)-(x^2+5)*1)/(x-2)^2=${goal(
        'fd3Q2a',
        'sim_same',
        'deriv',
        1,
      )}=${goal('fd3Q2a', 'sim_same', 'deriv')}`,
    ],
    [
      goal('fd3Q2a', 'sim_twist', 'inner_d'),
      `(2x(x+1)-(x^2+8)*1)/(x+1)^2=${goal(
        'fd3Q2a',
        'sim_twist',
        'deriv',
        1,
      )}=${goal('fd3Q2a', 'sim_twist', 'deriv')}`,
    ],
  ],
  fd3Q3a: () => [
    tangentLines(
      'fd3Q3a',
      'sim_same',
      '(0-5)(0+1)/(0-2)^2',
      '(0^2+5)/(0-2)',
      'x-0',
    ),
    tangentLines(
      'fd3Q3a',
      'sim_twist',
      '(0+4)(0-2)/(0+1)^2',
      '(0^2+8)/(0+1)',
      'x-0',
    ),
  ],
  fd3Q3b1: () => [
    [chain('fd3Q3b1', 'sim_same', ['4(x-5)(x+1)=-5(x-2)^2'])],
    [chain('fd3Q3b1', 'sim_twist', ['(x+4)(x-2)=-8(x+1)^2'])],
  ],
  fd3Q3b2: () => [
    tangentLines(
      'fd3Q3b2',
      'sim_same',
      '(4-5)(4+1)/(4-2)^2',
      '(4^2+5)/(4-2)',
      'x-4',
    ),
    tangentLines(
      'fd3Q3b2',
      'sim_twist',
      '(-2+4)(-2-2)/(-2+1)^2',
      '((-2)^2+8)/(-2+1)',
      'x+2',
    ),
  ],
  fd3Q3c: () => [[chain('fd3Q3c', 'sim_same')], [chain('fd3Q3c', 'sim_twist')]],
  fd3Q4a: () => {
    const s = claimOf('fd3Q4a', 'sim_same');
    const t = claimOf('fd3Q4a', 'sim_twist');
    // g has its minimum at 5 on ]2, +∞[, h its maximum at −4 on ]−∞, −1[.
    return [[`${s.lhs}${GE}g(5)=${s.rhs}`], [`${t.lhs}${LE}h(-4)=${t.rhs}`]];
  },
  fd3Q4b1: () => {
    const s = claimOf('fd3Q4b1', 'sim_same');
    const t = claimOf('fd3Q4b1', 'sim_twist');
    // A chain from the left side to the right side, through a square.
    return [
      [`${s.lhs}=(x-5)^2+10x-20${GE}10x-20=${s.rhs}`],
      [`${t.lhs}=(x+4)^2-8x-8${GE}-8x-8=${t.rhs}`],
    ];
  },
  fd3Q4b2: () => {
    const s = claimOf('fd3Q4b2', 'sim_same');
    const t = claimOf('fd3Q4b2', 'sim_twist');
    const ss = goal('fd3Q4b2', 'sim_same', 'relation_rewrite');
    const ts = goal('fd3Q4b2', 'sim_twist', 'relation_rewrite');
    return [
      [`${s.lhs}=x^2+5-10x+20=${ss}`, `${ss}${GE}${s.rhs}`],
      [`${t.lhs}=x^2+8+8x+8=${ts}`, `${ts}${GE}${t.rhs}`],
    ];
  },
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

  it('1.b: the sign at the end swapped, ∞/∞ read as 1, the side of 1 swapped', () => {
    const atMinus = limitLine('fd3Q1b1', 'c_limit');
    expect(nodeAt('fd3Q1b1', 'c_limit', 'limit').limit!.value).toBe('-inf');
    expect(slipAt('fd3Q1b1', 1, atMinus.replace(/-∞$/, '+∞'))).toEqual(
      named('dominant_sign'),
    );
    expect(slipAt('fd3Q1b1', 1, atMinus.replace(/-∞$/, '1'))).toEqual(
      named('fi_as_one'),
    );
    const left = limitLine('fd3Q1b3', 'c_limit');
    expect(slipAt('fd3Q1b3', 1, left.replace(/-∞$/, '+∞'))).toEqual(
      named('pole_side'),
    );
  });

  it('2.a: the denominator not squared, the quotient rule upside down', () => {
    expect(slipAt('fd3Q2a', 2, '(x^2-2x-3)/(x-1)')).toEqual(
      named('den_not_squared'),
    );
    expect(slipAt('fd3Q2a', 2, '(-x^2+2x+3)/(x-1)^2')).toEqual(
      named('quotient_sign'),
    );
  });

  it('2.b: f(−1) with x left in the denominator', () => {
    expect(slipAt('fd3Q2b', 1, '(1+3)/2')).toEqual(named('den_value_slip'));
  });

  it('3.a and 3.b: the sign inside x − a lost in the tangent', () => {
    expect(slipAt('fd3Q3a', 2, '-3x+3')).toEqual(named('tangent_sign'));
    expect(slipAt('fd3Q3b2', 3, '-3x+1')).toEqual(named('tangent_sign'));
  });

  it('4.b: the minus in front of the bracket kept on one term only', () => {
    // Named when he writes his expanded line alone (a chain from the printed
    // side, «… = x² + 3 − 6x − 6», is not matched to the slip today).
    expect(slipAt('fd3Q4b2', 0, 'x^2+3-6x-6')).toEqual(
      named('fd3_minus_bracket'),
    );
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'fd3Q4a', [pick('k_max'), pick('k_min')]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('mfd3Q4a.c_compare');
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['fd3Q1a', 1],
    ['fd3Q1b1', 0],
    ['fd3Q2a', 2],
    ['fd3Q2b', 2],
    ['fd3Q3b1', 1],
    ['fd3Q3b2', 3],
    ['fd3Q4b1', 1],
    ['fd3Q4b2', 0],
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
