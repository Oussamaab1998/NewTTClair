/**
 * 4s-ln-ex3 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), the plan's typical wrong lines named at once
 * (docs/exercises/4S-LN-EX3.md), «ما نعرفش» to the third level, and every
 * node of a question's graph named in its own words.
 *
 * Every expected value comes from the engine, never typed by hand: a limit
 * line is the one the limit engine confirmed (`limitReveal`), a derivative,
 * a rewrite or a top is its node's goal or exact value, a chain of
 * equivalences starts on the graph's `start` and ends on its goals, an
 * inequality on the graph's claim. The other pieces of a line are his work.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: the 4s-exp-ex2 play test.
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

const ID = '4s-ln-ex3';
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
  'lg11a',
  'lg11b',
  'lg11c',
  'lg12a',
  'lg12b1',
  'lg12b2',
  'lg12b3',
  'lg12c1',
  'lg12c2',
  'lg12d',
  'lg12e',
  'lg12f',
  'lg12g',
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
/** start ⇔ his middle lines ⇔ every goal of the graph, in its order. */
const chain = (q: Q, frame: string, middle: string[] = []): string => {
  const e = equivOf(q, frame);
  return [e.start, ...middle, ...e.goals].join(IFF);
};
/** The top of a table: a ln, so its goal (its `value` is no fraction). */
const topOf = (q: Q, frame: string): string => goal(q, frame, 'top');
/** He has explored the plot (the extra after the last card). */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};

/** A count read on the curve: the number the engine counted. */
const countOf = (q: Q, frame: string, id: string): string =>
  valueOf(q, frame, id);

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
  lg11a: () => [
    pick('k_none'),
    line(chain('lg11a', 'c_solve', ['x^2-1=3'])),
    pick('k_25'),
  ],
  lg11b: () => [
    pick('k_none'),
    line(chain('lg11b', 'c_solve', ['3-x<=x+1'])),
    pick('k_25'),
  ],
  lg11c: () => [
    pick('k_none'),
    line(chain('lg11c', 'c_solve', ['ln(x)=-1 ou ln(x)=2'])),
    pick('k_25'),
  ],
  lg12a: () => [
    pick('k_terms'),
    line(limitLine('lg12a', 'c_limit')),
    pick('k_vert'),
  ],
  lg12b1: () => [
    line(limitLine('lg12b1', 'c_rewrite', 'limit_form')),
    line(limitLine('lg12b1', 'c_limit')),
    pick('k_para'),
  ],
  lg12b2: () => [
    line(limitLine('lg12b2', 'c_rewrite', 'limit_form')),
    line(limitLine('lg12b2', 'c_limit')),
    pick('k_para'),
  ],
  lg12b3: () => [
    line(limitLine('lg12b3', 'c_rewrite', 'limit_form')),
    line(limitLine('lg12b3', 'c_limit')),
    pick('k_para'),
    SEEN,
  ],
  lg12c1: () => {
    const inner = goal('lg12c1', 'c_inner', 'inner_d');
    return [
      pick('k_sum'),
      line(inner),
      line(`1-2(${inner})=${goal('lg12c1', 'c_derive', 'deriv')}`),
    ];
  },
  lg12c2: () => [
    pick('k_g'),
    line(topOf('lg12c2', 'c_top')),
    pick('k_ends'),
    pick('k_min'),
    SEEN,
  ],
  lg12d: () => [
    pick('k_min'),
    line(`2ln(x)=x-f(x)${LE}x-(2-2ln(2))<x`),
    pick('k_all'),
  ],
  lg12e: () => {
    const [s, v, l] = tangentLines(
      'lg12e',
      'c_line',
      '1-2/1',
      '1-2ln(1)',
      'x-1',
    );
    return [line(s!), line(v!), line(l!)];
  },
  lg12f: () => [pick('k_two'), pick('k_min'), pick('k_curve'), SEEN],
  lg12g: () => [
    pick('k_g'),
    SEEN,
    line(countOf('lg12g', 'c_read1', 'read1')),
    line(countOf('lg12g', 'c_read2', 'read2')),
    pick('k_min'),
  ],
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS: Record<Q, string[]> = {
  lg11a: ['pick_ok', 'credit', 'pick_ok'],
  lg11b: ['pick_ok', 'credit', 'pick_ok'],
  lg11c: ['pick_ok', 'credit', 'pick_ok'],
  lg12a: ['pick_ok', 'credit', 'pick_ok'],
  lg12b1: ['credit', 'credit', 'pick_ok'],
  lg12b2: ['credit', 'credit', 'pick_ok'],
  lg12b3: ['credit', 'credit', 'pick_ok', 'component_result'],
  lg12c1: ['pick_ok', 'credit', 'credit'],
  lg12c2: ['pick_ok', 'credit', 'pick_ok', 'pick_ok', 'component_result'],
  lg12d: ['pick_ok', 'credit', 'pick_ok'],
  lg12e: ['credit', 'credit', 'credit'],
  lg12f: ['pick_ok', 'pick_ok', 'pick_ok', 'component_result'],
  lg12g: ['pick_ok', 'component_result', 'credit', 'credit', 'pick_ok'],
};

/**
 * Each similar question solved alone, his lines: the work is his, every
 * result is the similar graph's own (its goal, exact value, limit line).
 */
const SIMILAR: Partial<Record<Q, () => [string[], string[]]>> = {
  lg11a: () => [
    [chain('lg11a', 'sim_same', ['x^2-4=5'])],
    [chain('lg11a', 'sim_twist', ['x^2+3x-4=0'])],
  ],
  lg11b: () => [
    [chain('lg11b', 'sim_same', ['5-x<=x+3'])],
    [chain('lg11b', 'sim_twist', ['2x-1>x+2'])],
  ],
  lg11c: () => [
    [chain('lg11c', 'sim_same', ['ln(x)=1 ou ln(x)=2'])],
    [chain('lg11c', 'sim_twist', ['ln(x)=0 ou ln(x)=-1'])],
  ],
  lg12a: () => [
    [limitLine('lg12a', 'sim_same')],
    [limitLine('lg12a', 'sim_twist')],
  ],
  lg12b1: () => [
    [
      limitLine('lg12b1', 'sim_same', 'limit_form'),
      limitLine('lg12b1', 'sim_same'),
    ],
    [
      limitLine('lg12b1', 'sim_twist', 'limit_form'),
      limitLine('lg12b1', 'sim_twist'),
    ],
  ],
  lg12b2: () => [
    [
      limitLine('lg12b2', 'sim_same', 'limit_form'),
      limitLine('lg12b2', 'sim_same'),
    ],
    [
      limitLine('lg12b2', 'sim_twist', 'limit_form'),
      limitLine('lg12b2', 'sim_twist'),
    ],
  ],
  lg12b3: () => [
    [
      limitLine('lg12b3', 'sim_same', 'limit_form'),
      limitLine('lg12b3', 'sim_same'),
    ],
    [
      limitLine('lg12b3', 'sim_twist', 'limit_form'),
      limitLine('lg12b3', 'sim_twist'),
    ],
  ],
  lg12c1: () => {
    const si = goal('lg12c1', 'sim_same', 'inner_d');
    const ti = goal('lg12c1', 'sim_twist', 'inner_d');
    return [
      [si, `1-3(${si})=${goal('lg12c1', 'sim_same', 'deriv')}`],
      [ti, `2+4(${ti})=${goal('lg12c1', 'sim_twist', 'deriv')}`],
    ];
  },
  lg12c2: () => [[topOf('lg12c2', 'sim_same')], [topOf('lg12c2', 'sim_twist')]],
  lg12d: () => [
    [`3ln(x)=x-g(x)${LE}x-g(3)=x+3ln(3)-3`],
    [`ln(x)=x-h(x)${LE}x-h(1)=x-1`],
  ],
  lg12e: () => [
    tangentLines('lg12e', 'sim_same', '1-3/1', '1-3ln(1)', 'x-1'),
    tangentLines('lg12e', 'sim_twist', '1+4/1', '1+4ln(1)', 'x-1'),
  ],
  lg12g: () => [
    [
      countOf('lg12g', 'sim_same', 'read1'),
      countOf('lg12g', 'sim_same', 'read2'),
    ],
    [
      countOf('lg12g', 'sim_twist', 'read1'),
      countOf('lg12g', 'sim_twist', 'read2'),
    ],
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

  it('2.a and 2.b: the sign at 0, the forme indéterminée read as 0, the quotient and the difference read as 0', () => {
    const at0 = limitLine('lg12a', 'c_limit');
    expect(slipAt('lg12a', 1, at0.replace(/\+∞$/, '-∞'))).toEqual(
      named('inf_sign'),
    );
    const plus = limitLine('lg12b1', 'c_limit');
    expect(slipAt('lg12b1', 1, plus.replace(/\+∞$/, '0'))).toEqual(
      named('fi_as_value'),
    );
    const ratio = limitLine('lg12b2', 'c_limit');
    expect(slipAt('lg12b2', 1, ratio.replace(/[=]1$/, '=0'))).toEqual(
      named('lg1_ratio_zero'),
    );
    const diff = limitLine('lg12b3', 'c_limit');
    expect(slipAt('lg12b3', 1, diff.replace(/-∞$/, '0'))).toEqual(
      named('lg1_diff_zero'),
    );
  });

  it('3.a: ln x kept in the derivative, the minus lost, ln 2 read as 1', () => {
    expect(slipAt('lg12c1', 2, '1-2ln(x)')).toEqual(named('lg1_ln_kept'));
    expect(slipAt('lg12c1', 2, '(x+2)/x')).toEqual(named('lg1_minus_lost'));
    expect(slipAt('lg12c2', 1, '0')).toEqual(named('lg1_ln2_one'));
  });

  it('4.a: f(1) forgotten in the tangent', () => {
    expect(slipAt('lg12e', 2, '-x')).toEqual(named('lg1_tangent_value'));
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'lg11a', [pick('k_5'), pick('k_none')]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('mlg11a.c_solve');
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['lg11a', 1],
    ['lg11c', 1],
    ['lg12a', 1],
    ['lg12b1', 0],
    ['lg12c1', 2],
    ['lg12c2', 1],
    ['lg12d', 1],
    ['lg12e', 2],
    ['lg12g', 2],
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
