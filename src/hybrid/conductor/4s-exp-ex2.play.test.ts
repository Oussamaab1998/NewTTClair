/**
 * 4s-exp-ex2 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), the plan's typical wrong lines named at once
 * (docs/exercises/4S-EXP-EX2.md), «ما نعرفش» to the third level, and every
 * node of a question's graph named in its own words.
 *
 * Every expected value comes from the engine, never typed by hand: a limit
 * line is the one the limit engine confirmed (`limitReveal`), a derivative,
 * a rewrite or a top is its node's goal or exact value, a chain of
 * equivalences starts on the graph's `start` and ends on its goals, an
 * inequality on the graph's claim. The other pieces of a line are his work.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Models: 3s-derivee-ex3 and
 * 4s-ln-ex2 play tests.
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

const ID = '4s-exp-ex2';
const entry = CATALOG.find(e => e.id === ID)!;
const GE = '≥';
const IFF = '⇔';

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'xp11a',
  'xp11b',
  'xp12a1',
  'xp12a2',
  'xp12a3',
  'xp12b1',
  'xp12b2',
  'xp12c',
  'xp12d1',
  'xp12d2',
  'xp12d3',
  'xp12e',
  'xp12f',
  'xp12g',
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

function equivOf(q: Q, frame: string): { start: string; goals: string[] } {
  const r = nodeAt(q, frame, 'equiv').relation!;
  if (r.kind !== 'equiv') {
    throw new Error(`${q}/${frame}: not a chain of equivalences`);
  }
  return { start: r.start, goals: [...r.goals] };
}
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
/** start ⇔ his middle lines ⇔ every goal of the graph, in its order. */
const chain = (q: Q, frame: string, middle: string[] = []): string => {
  const e = equivOf(q, frame);
  return [e.start, ...middle, ...e.goals].join(IFF);
};
/** The top of a table: a ln, so its goal (its `value` is no fraction). */
const topOf = (q: Q, frame: string): string => goal(q, frame, 'top');
/** The rewrite node's target, as the graph writes it. */
const rewriteOf = (q: Q, frame: string, id = 'rewrite_line'): string =>
  goal(q, frame, id);

/** He has explored the plot (the extra after the last card). */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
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
  xp11a: () => [
    pick('k_none'),
    line(chain('xp11a', 'c_solve', ['e^x=1 ou e^x=2'])),
    pick('k_25'),
  ],
  xp11b: () => [
    pick('k_none'),
    line(chain('xp11b', 'c_solve', ['e^(2x)<=3'])),
    pick('k_25'),
  ],
  xp12a1: () => [
    pick('k_terms'),
    line(limitLine('xp12a1', 'c_limit')),
    pick('k_up'),
  ],
  xp12a2: () => [
    line(limitLine('xp12a2', 'c_rewrite', 'limit_form')),
    line(limitLine('xp12a2', 'c_limit')),
    pick('k_obl'),
  ],
  xp12a3: () => {
    const d = goal('xp12a3', 'c_rewrite', 'relation_rewrite');
    const c = claimOf('xp12a3', 'c_compare');
    return [
      line(`x-1+2e^(-x)-(x-1)=${d}`),
      line(`${d}${c.rel}${c.rhs}`),
      pick('k_above'),
      SEEN,
    ];
  },
  xp12b1: () => [
    pick('k_split'),
    line(`x-1+2e^(-x)=e^(-x)((x-1)e^x+2)=${rewriteOf('xp12b1', 'c_rewrite')}`),
    pick('k_all'),
  ],
  xp12b2: () => [
    line(limitLine('xp12b2', 'c_rewrite', 'limit_form')),
    line(limitLine('xp12b2', 'c_limit')),
    pick('k_wins'),
  ],
  xp12c: () => [
    line(limitLine('xp12c', 'c_rewrite', 'limit_form')),
    line(limitLine('xp12c', 'c_limit')),
    pick('k_para'),
    SEEN,
  ],
  xp12d1: () => {
    const inner = goal('xp12d1', 'c_inner', 'inner_d');
    return [
      pick('k_sum'),
      line(inner),
      line(`1-0+2(${inner})=${goal('xp12d1', 'c_derive', 'deriv')}`),
    ];
  },
  xp12d2: () => [
    pick('k_num'),
    line(chain('xp12d2', 'c_solve', ['e^x>2'])),
    pick('k_pos'),
  ],
  xp12d3: () => [
    pick('k_g'),
    line(`ln(2)-1+2e^(-ln(2))=ln(2)-1+1=${topOf('xp12d3', 'c_top')}`),
    pick('k_ends'),
    pick('k_min'),
    SEEN,
  ],
  xp12e: () => {
    const c = claimOf('xp12e', 'c_compare');
    return [
      pick('k_min'),
      line(`${c.lhs}=f(x)${GE}f(ln(2))=${c.rhs}`),
      pick('k_all'),
    ];
  },
  xp12f: () => {
    const [s, v, l] = tangentLines(
      'xp12f',
      'c_line',
      '1-2e^(-0)',
      '0-1+2e^(-0)',
      'x-0',
    );
    return [line(s!), line(v!), line(l!)];
  },
  xp12g: () => [pick('k_two'), pick('k_min'), pick('k_curve'), SEEN],
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS: Record<Q, string[]> = {
  xp11a: ['pick_ok', 'credit', 'pick_ok'],
  xp11b: ['pick_ok', 'credit', 'pick_ok'],
  xp12a1: ['pick_ok', 'credit', 'pick_ok'],
  xp12a2: ['credit', 'credit', 'pick_ok'],
  xp12a3: ['credit', 'credit', 'pick_ok', 'component_result'],
  xp12b1: ['pick_ok', 'credit', 'pick_ok'],
  xp12b2: ['credit', 'credit', 'pick_ok'],
  xp12c: ['credit', 'credit', 'pick_ok', 'component_result'],
  xp12d1: ['pick_ok', 'credit', 'credit'],
  xp12d2: ['pick_ok', 'credit', 'pick_ok'],
  xp12d3: ['pick_ok', 'credit', 'pick_ok', 'pick_ok', 'component_result'],
  xp12e: ['pick_ok', 'credit', 'pick_ok'],
  xp12f: ['credit', 'credit', 'credit'],
  xp12g: ['pick_ok', 'pick_ok', 'pick_ok', 'component_result'],
};

/**
 * Each similar question solved alone, his lines: the work is his, every
 * result is the similar graph's own (its goal, exact value, limit line).
 */
const SIMILAR: Partial<Record<Q, () => [string[], string[]]>> = {
  xp11a: () => [
    [chain('xp11a', 'sim_same', ['e^x=1 ou e^x=3'])],
    [chain('xp11a', 'sim_twist', ['e^x=1'])],
  ],
  xp11b: () => [
    [chain('xp11b', 'sim_same', ['e^(2x)<=5'])],
    [chain('xp11b', 'sim_twist', ['e^(2x)>7'])],
  ],
  xp12a1: () => [
    [limitLine('xp12a1', 'sim_same')],
    [limitLine('xp12a1', 'sim_twist')],
  ],
  xp12a2: () => [
    [
      limitLine('xp12a2', 'sim_same', 'limit_form'),
      limitLine('xp12a2', 'sim_same'),
    ],
    [
      limitLine('xp12a2', 'sim_twist', 'limit_form'),
      limitLine('xp12a2', 'sim_twist'),
    ],
  ],
  xp12a3: () => {
    const s = claimOf('xp12a3', 'sim_same');
    const t = claimOf('xp12a3', 'sim_twist');
    const sd = goal('xp12a3', 'sim_same', 'relation_rewrite');
    const td = goal('xp12a3', 'sim_twist', 'relation_rewrite');
    return [
      [`2x+1+3e^(-x)-(2x+1)=${sd}`, `${sd}${s.rel}${s.rhs}`],
      [`x+4-e^(-x)-(x+4)=${td}`, `${td}${t.rel}${t.rhs}`],
    ];
  },
  xp12b1: () => [
    [`x+3+e^(-x)=e^(-x)((x+3)e^x+1)=${rewriteOf('xp12b1', 'sim_same')}`],
    [`1-x-e^(-x)=${rewriteOf('xp12b1', 'sim_twist')}`],
  ],
  xp12b2: () => [
    [
      limitLine('xp12b2', 'sim_same', 'limit_form'),
      limitLine('xp12b2', 'sim_same'),
    ],
    [
      limitLine('xp12b2', 'sim_twist', 'limit_form'),
      limitLine('xp12b2', 'sim_twist'),
    ],
  ],
  xp12c: () => [
    [
      limitLine('xp12c', 'sim_same', 'limit_form'),
      limitLine('xp12c', 'sim_same'),
    ],
    [
      limitLine('xp12c', 'sim_twist', 'limit_form'),
      limitLine('xp12c', 'sim_twist'),
    ],
  ],
  xp12d1: () => {
    const si = goal('xp12d1', 'sim_same', 'inner_d');
    const ti = goal('xp12d1', 'sim_twist', 'inner_d');
    return [
      [si, `2-0+5(${si})=${goal('xp12d1', 'sim_same', 'deriv')}`],
      [ti, `1+(${ti})=${goal('xp12d1', 'sim_twist', 'deriv')}`],
    ];
  },
  xp12d2: () => [
    [chain('xp12d2', 'sim_same', ['e^x>5/2'])],
    [chain('xp12d2', 'sim_twist', ['e^x<3'])],
  ],
  xp12d3: () => [
    [`ln(3)+3e^(-ln(3))=ln(3)+3/3=${topOf('xp12d3', 'sim_same')}`],
    [`e^(ln(2))-2ln(2)=${topOf('xp12d3', 'sim_twist')}`],
  ],
  xp12e: () => {
    const s = claimOf('xp12e', 'sim_same');
    const t = claimOf('xp12e', 'sim_twist');
    return [
      [`${s.lhs}=g(x)${GE}g(ln(3))=${s.rhs}`],
      [`${t.lhs}=h(x)+2x${GE}h(ln(2))+2x=${t.rhs}`],
    ];
  },
  xp12f: () => [
    tangentLines('xp12f', 'sim_same', '1-3e^(-0)', '0+3e^(-0)', 'x-0'),
    tangentLines('xp12f', 'sim_twist', '2+e^(-0)', '0-e^(-0)', 'x-0'),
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

  it('2.a: the limit read as minus infinity, the coefficient taken for the limit, the sign of the difference', () => {
    const plus = limitLine('xp12a1', 'c_limit');
    expect(slipAt('xp12a1', 1, plus.replace(/\+∞$/, '-∞'))).toEqual(
      named('inf_sign'),
    );
    const zero = limitLine('xp12a2', 'c_limit');
    expect(slipAt('xp12a2', 1, zero.replace(/[=]0$/, '=2'))).toEqual(
      named('xp1_remainder_as_limit'),
    );
    expect(slipAt('xp12a3', 0, '-2e^(-x)')).toEqual(named('xp1_diff_sign'));
  });

  it('2.b: the factor lost, the forme indéterminée read as 0, the first term taken as winner', () => {
    expect(slipAt('xp12b1', 1, 'e^(-x)(2+x-1)')).toEqual(
      named('xp1_factor_lost'),
    );
    const lim = limitLine('xp12b2', 'c_limit');
    expect(nodeAt('xp12b2', 'c_limit', 'limit').limit!.value).toBe('+inf');
    expect(slipAt('xp12b2', 1, lim.replace(/\+∞$/, '0'))).toEqual(
      named('fi_as_value'),
    );
    expect(slipAt('xp12b2', 1, lim.replace(/\+∞$/, '-∞'))).toEqual(
      named('xp1_dominant_x'),
    );
  });

  it('2.c: the quotient read as 1, its sign lost', () => {
    const lim = limitLine('xp12c', 'c_limit');
    expect(slipAt('xp12c', 1, lim.replace(/-∞$/, '1'))).toEqual(
      named('xp1_ratio_one'),
    );
    expect(slipAt('xp12c', 1, lim.replace(/-∞$/, '+∞'))).toEqual(
      named('xp1_ratio_sign'),
    );
  });

  it("2.d: u' forgotten, e^(-x) derived like a power, e^(-ln 2) read as 2", () => {
    expect(slipAt('xp12d1', 2, '1+2e^(-x)')).toEqual(named('xp1_inner_sign'));
    expect(slipAt('xp12d1', 2, '1-2xe^(-x-1)')).toEqual(
      named('xp1_exp_as_power'),
    );
    expect(slipAt('xp12d3', 1, 'ln(2)-1+4')).toEqual(named('xp1_exp_ln_sign'));
  });

  it('2.f: the sign inside the tangent', () => {
    expect(slipAt('xp12f', 2, '-x-1')).toEqual(named('xp1_tangent_sign'));
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'xp12e', [pick('k_max'), pick('k_min')]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('mxp12e.c_compare');
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['xp11a', 1],
    ['xp12a2', 0],
    ['xp12b1', 1],
    ['xp12c', 1],
    ['xp12d1', 2],
    ['xp12d3', 1],
    ['xp12e', 1],
    ['xp12f', 2],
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
