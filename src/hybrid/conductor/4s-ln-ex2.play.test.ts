/**
 * 4s-ln-ex2 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, pictures,
 * recipe, the two similar questions), the plan's typical wrong lines named
 * at once (docs/exercises/4S-LN-EX2.md), «ما نعرفش» to the third level, and
 * every node of a question's graph named in its own words.
 *
 * Every expected value comes from the engine, never typed by hand: a limit
 * line is the one the limit engine confirmed (`limitReveal`), a derivative
 * or a value is its node's goal, g(1), f(1) and f′(e) are the graph's exact
 * nodes, a chain of equivalences starts and ends on the graph's `start` and
 * goal, and an inequality on the graph's claim. The other pieces of a line
 * are his work (the steps of a calculation), ending on the graph's goal.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: bac2025p-ex4.play.test.ts.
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

const ID = '4s-ln-ex2';
const entry = CATALOG.find(e => e.id === ID)!;
const LE = '≤';
const IFF = '⇔';

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'lxA1a',
  'lxA1b',
  'lxA2',
  'lxB1a',
  'lxB1b',
  'lxB1c',
  'lxB1d',
  'lxB2a',
  'lxB2b',
  'lxB2c',
  'lxB3a',
  'lxB3b',
  'lxB4',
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
/** The limit line the engine confirmed for a limit node. */
const limitLine = (q: Q, frame: string, id = 'limit'): string =>
  limitReveal(nodeAt(q, frame, id).limit!);

function equivOf(q: Q, frame: string): { start: string; goal: string } {
  const r = nodeAt(q, frame, 'equiv').relation!;
  if (r.kind !== 'equiv') {
    throw new Error(`${q}/${frame}: not a chain of equivalences`);
  }
  return { start: r.start, goal: r.goals[0]! };
}
function claimOf(q: Q, frame: string): { lhs: string; rhs: string } {
  const r = nodeAt(q, frame, 'relation').relation!;
  if (r.kind !== 'claim') {
    throw new Error(`${q}/${frame}: not a claim`);
  }
  return { lhs: r.lhs, rhs: r.rhs };
}

/** He has explored the plot (the extra after the last card). */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  lxA1a: () => [
    pick('k_sum'),
    line(goal('lxA1a', 'c_inner', 'inner_d')),
    // The derivative with its step shown: the constant's derivative written as 0.
    line(
      `2x-0+${goal('lxA1a', 'c_inner', 'inner_d')}=${goal('lxA1a', 'c_derive', 'deriv')}`,
    ),
  ],
  lxA1b: () => [pick('k_pos'), pick('k_bar'), pick('k_up'), SEEN],
  lxA2: () => [
    pick('k_all'),
    line(`1^2-1+ln(1)=1-1+0=${goal('lxA2', 'c_value', 'value')}`),
    pick('k_sign'),
    SEEN,
  ],
  lxB1a: () => [pick('k_terms'), line(limitLine('lxB1a', 'c_limit')), pick('k_vert')],
  lxB1b: () => [pick('k_terms'), line(limitLine('lxB1b', 'c_limit')), pick('k_up')],
  lxB1c: () => [
    line(limitLine('lxB1c', 'c_rewrite', 'limit_form')),
    line(limitLine('lxB1c', 'c_limit')),
    pick('k_obl'),
  ],
  lxB1d: () => {
    const e = equivOf('lxB1d', 'c_solve');
    return [pick('k_num'), line(`${e.start}${IFF}ln(x)<0${IFF}${e.goal}`), pick('k_pos')];
  },
  lxB2a: () => [
    pick('k_quot'),
    line(`((1/x)*x-ln(x)*1)/x^2=${goal('lxB2a', 'c_inner', 'inner_d')}`),
    // From the derivative of each term to the statement's form g(x)/x².
    line(
      `${goal('lxB2a', 'c_derive', 'deriv', 1)}=(x^2-(1-ln(x)))/x^2=${goal('lxB2a', 'c_derive', 'deriv')}`,
    ),
  ],
  lxB2b: () => [
    pick('k_g'),
    line(`1-1-ln(1)/1=${exact('lxB2b', 'c_top', 'top')}`),
    pick('k_ends'),
    pick('k_min'),
    SEEN,
  ],
  lxB2c: () => {
    const c = claimOf('lxB2c', 'c_compare');
    return [
      pick('k_min'),
      // ln x − x² + x = −x f(x) ≤ 0 on ]0, +∞[.
      line(`${c.lhs}=ln(x)-x^2+x+x^2-x${LE}0+x^2-x=${c.rhs}`),
      pick('k_all'),
    ];
  },
  lxB3a: () => {
    const e = equivOf('lxB3a', 'c_solve');
    return [
      pick('k_eq'),
      line(`${e.start}${IFF}1-ln(x)=0${IFF}ln(x)=1${IFF}${e.goal}`),
      pick('k_one'),
    ];
  },
  lxB3b: () => {
    const slope = exact('lxB3b', 'c_slope', 'slope');
    const value = goal('lxB3b', 'c_value', 'value');
    return [
      line(`1-(1-ln(e))/e^2=${slope}`),
      pick('k_same'),
      line(`e-1-ln(e)/e=${value}`),
      line(`${slope}(x-e)+${value}=${goal('lxB3b', 'c_line', 'line')}`),
      pick('k_below'),
    ];
  },
  lxB4: () => [pick('k_two'), pick('k_min'), pick('k_curve'), SEEN],
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS: Record<Q, string[]> = {
  lxA1a: ['pick_ok', 'credit', 'credit'],
  lxA1b: ['pick_ok', 'pick_ok', 'pick_ok', 'component_result'],
  lxA2: ['pick_ok', 'credit', 'pick_ok', 'component_result'],
  lxB1a: ['pick_ok', 'credit', 'pick_ok'],
  lxB1b: ['pick_ok', 'credit', 'pick_ok'],
  lxB1c: ['credit', 'credit', 'pick_ok'],
  lxB1d: ['pick_ok', 'credit', 'pick_ok'],
  lxB2a: ['pick_ok', 'credit', 'credit'],
  lxB2b: ['pick_ok', 'credit', 'pick_ok', 'pick_ok', 'component_result'],
  lxB2c: ['pick_ok', 'credit', 'pick_ok'],
  lxB3a: ['pick_ok', 'credit', 'pick_ok'],
  lxB3b: ['credit', 'pick_ok', 'credit', 'credit', 'pick_ok'],
  lxB4: ['pick_ok', 'pick_ok', 'pick_ok', 'component_result'],
};

/**
 * Each similar question solved alone, his lines: the work is his, every
 * result is the similar graph's own (its goal, exact value, limit line).
 */
const SIMILAR: Partial<Record<Q, () => [string[], string[]]>> = {
  lxA1a: () => [
    [
      goal('lxA1a', 'sim_same', 'inner_d'),
      `6x-0+1/x=${goal('lxA1a', 'sim_same', 'deriv')}`,
    ],
    [
      goal('lxA1a', 'sim_twist', 'inner_d'),
      `2x-2*(1/x)=${goal('lxA1a', 'sim_twist', 'deriv')}`,
    ],
  ],
  lxA2: () => [
    [`2^2-4+ln(2)=${goal('lxA2', 'sim_same', 'value')}`],
    [`2e-1+2ln(e)=${goal('lxA2', 'sim_twist', 'value')}`],
  ],
  lxB1a: () => [[limitLine('lxB1a', 'sim_same')], [limitLine('lxB1a', 'sim_twist')]],
  lxB1b: () => [[limitLine('lxB1b', 'sim_same')], [limitLine('lxB1b', 'sim_twist')]],
  lxB1c: () => [[limitLine('lxB1c', 'sim_same')], [limitLine('lxB1c', 'sim_twist')]],
  lxB1d: () => {
    const s = equivOf('lxB1d', 'sim_same');
    const t = equivOf('lxB1d', 'sim_twist');
    return [
      [`${s.start}${IFF}2-ln(x)>0${IFF}ln(x)<2${IFF}${s.goal}`],
      [`${t.start}${IFF}1+ln(x)>0${IFF}ln(x)>-1${IFF}${t.goal}`],
    ];
  },
  lxB2a: () => [
    [
      `((1/x)*x-ln(x)*1)/x^2=${goal('lxB2a', 'sim_same', 'inner_d')}`,
      `2-(1-ln(x))/x^2=(2x^2-(1-ln(x)))/x^2=${goal('lxB2a', 'sim_same', 'deriv')}`,
    ],
    [
      `((1/x)*x-(2+ln(x))*1)/x^2=${goal('lxB2a', 'sim_twist', 'inner_d')}`,
      `1-(-1-ln(x))/x^2=(x^2-(-1-ln(x)))/x^2=${goal('lxB2a', 'sim_twist', 'deriv')}`,
    ],
  ],
  lxB2b: () => [
    [`1-2-ln(1)/1=${exact('lxB2b', 'sim_same', 'top')}`],
    [`1^2-2ln(1)=${exact('lxB2b', 'sim_twist', 'top')}`],
  ],
  lxB2c: () => {
    const s = claimOf('lxB2c', 'sim_same');
    const t = claimOf('lxB2c', 'sim_twist');
    return [
      [`${s.lhs}=ln(x)-x^2+x+x^2${LE}0+x^2=${s.rhs}`],
      [`${t.lhs}=ln(x)/x-x+1+x-1${LE}0+x-1=${t.rhs}`],
    ];
  },
  lxB3a: () => {
    const s = equivOf('lxB3a', 'sim_same');
    const t = equivOf('lxB3a', 'sim_twist');
    return [
      [`${s.start}${IFF}2-ln(x)=0${IFF}ln(x)=2${IFF}${s.goal}`],
      [`${t.start}${IFF}1+ln(x)=0${IFF}ln(x)=-1${IFF}${t.goal}`],
    ];
  },
  lxB3b: () => {
    const sameSlope = exact('lxB3b', 'sim_same', 'slope');
    const sameValue = goal('lxB3b', 'sim_same', 'value');
    const twistSlope = exact('lxB3b', 'sim_twist', 'slope');
    const twistValue = goal('lxB3b', 'sim_twist', 'value');
    return [
      [
        `2-(1-ln(e))/e^2=${sameSlope}`,
        `2e-ln(e)/e=${sameValue}`,
        `${sameSlope}(x-e)+${sameValue}=${goal('lxB3b', 'sim_same', 'line')}`,
      ],
      [
        `ln(e)+1=${twistSlope}`,
        `e*ln(e)=${twistValue}`,
        `${twistSlope}(x-e)+${twistValue}=${goal('lxB3b', 'sim_twist', 'line')}`,
      ],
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
  // He looked at the plot after the last card: no AI call.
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

  it("A.1.a: ln x not derived, the constant's derivative kept", () => {
    expect(slipAt('lxA1a', 2, '2x+ln(x)')).toEqual(named('ln_not_derived'));
    expect(slipAt('lxA1a', 2, '2x-1+1/x')).toEqual(
      named('constant_derivative_kept'),
    );
  });

  it('A.2 and B.2.b: ln 1 taken as 1', () => {
    expect(slipAt('lxA2', 1, '1-1+1=1')).toEqual(
      named('ln_one_is_one'),
    );
    expect(slipAt('lxB2b', 1, '1-1-1/1')).toEqual(named('ln_one_is_one'));
  });

  it('B.1.a: the sign of ∞ lost', () => {
    const l = nodeAt('lxB1a', 'c_limit', 'limit').limit!;
    expect(l.value).toBe('+inf');
    expect(slipAt('lxB1a', 1, limitLine('lxB1a', 'c_limit').replace('+∞', '-∞'))).toEqual(
      named('inf_sign'),
    );
  });

  it('B.2.a: the quotient rule with a plus, the denominator not squared', () => {
    expect(slipAt('lxB2a', 2, '1-(1+ln(x))/x^2')).toEqual(named('quotient_sign'));
    expect(slipAt('lxB2a', 2, '1-(1-ln(x))/x')).toEqual(named('den_not_squared'));
  });

  it('B.3.b: the tangent with −e, and f(e) as the decimal 1,35 is not the exact value', () => {
    expect(slipAt('lxB3b', 3, 'x-2e+1+1/e')).toEqual(named('tangent_sign'));
    // f(e) = e − 1 − 1/e ≈ 1,35: a decimal is never credited as the exact value.
    const exactValue = goal('lxB3b', 'c_value', 'value');
    expect(Number.isNaN(Number(exactValue))).toBe(true);
    const r = playOn(ID, 'lxB3b', [...STEPS.lxB3b().slice(0, 2), line('f(e)=1,35')]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.state.session.credited.main ?? []).not.toContain('value');
    expect(r.at).toBe('mlxB3b.c_value');
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'lxB1a', [
      ...STEPS.lxB1a().slice(0, 2),
      pick('k_hor'),
      pick('k_vert'),
    ]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('mlxB1a.recipe');
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['lxA1a', 1],
    ['lxA2', 1],
    ['lxB1c', 0],
    ['lxB1d', 1],
    ['lxB2b', 1],
    ['lxB2c', 1],
    ['lxB3b', 3],
    ['lxB4', 2],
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
