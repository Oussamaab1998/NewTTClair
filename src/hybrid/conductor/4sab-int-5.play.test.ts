/**
 * 4sab-int-5 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), the plan's typical wrong lines named at once
 * (docs/exercises/4SAB-INT-5.md), «ما نعرفش» to the third level, and every
 * node of a question's graph named in its own words.
 *
 * Every expected value comes from the engine, never typed by hand: a
 * primitive, u′, v, an equivalence are their node's goal; an integral, a
 * crochet, an area, a mean value are their node's exact value or goal; the
 * region of 3.b is its node's target (the four borders the engine checked).
 * The other pieces of a line (F(2) − F(0), the bounds) are his work.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: the 4s-primitives-ex1 play test.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import { encodeRegion } from '../../engine/area';
import { fractionToPlain } from '../../engine/format';
import type { Graph, GraphNode } from '../../method/graph';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '4sab-int-5';
const entry = CATALOG.find(e => e.id === ID)!;

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'i51a',
  'i51b',
  'i51c',
  'i51d',
  'i52a',
  'i52b',
  'i53a',
  'i53b',
  'i54',
] as const;
type Q = (typeof QUESTIONS)[number];
const Q1 = ['i51a', 'i51b', 'i51c', 'i51d'] as const;
const Q2 = ['i52a', 'i52b'] as const;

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
/** A value node: its expression's goal (an integral's exact form), else its exact value. */
const valueOf = (q: Q, frame: string, id: string): string => {
  const n = nodeAt(q, frame, id);
  return n.expr?.goals[0] ?? fractionToPlain(n.value!);
};
/** The region of an area node: the four borders the engine checked. */
const regionOf = (q: Q, frame: string): string =>
  encodeRegion(nodeAt(q, frame, 'region').area!.target);

/** Bounds as he writes them in F(b) − F(a), per question and similar question. */
const BOUNDS: Record<string, [string, string]> = {
  i51a: ['2', '0'],
  i51b: ['1', '0'],
  i51c: ['4', '0'],
  i51d: ['π/2', '0'],
  i53b: ['2', '0'],
  'i51a.sim_same': ['1', '0'],
  'i51a.sim_twist': ['1', '-1'],
  'i51b.sim_same': ['1', '0'],
  'i51b.sim_twist': ['1', '0'],
  'i51c.sim_same': ['3', '0'],
  'i51c.sim_twist': ['5', '1'],
  'i51d.sim_same': ['π/2', '0'],
  'i51d.sim_twist': ['π/3', '0'],
  'i53b.sim_same': ['3', '0'],
  'i53b.sim_twist': ['3', '-1'],
  i52a: ['π/2', '0'],
  i52b: ['π', '0'],
  'i52a.sim_same': ['π', '0'],
  'i52a.sim_twist': ['π/2', '0'],
  'i52b.sim_same': ['π/2', '0'],
  'i52b.sim_twist': ['π', '0'],
};
const FORM: Record<(typeof Q1)[number], string> = {
  i51a: 'k_poly',
  i51b: 'k_u2',
  i51c: 'k_half',
  i51d: 'k_mu',
};
const NAME: Record<(typeof Q2)[number], string> = { i52a: 'K', i52b: 'L' };

/** int_value: his primitive, then F(b) − F(a) = the integral. */
const valueLines = (q: Q, frame: string, key: string): string[] => {
  const [b, a] = BOUNDS[key]!;
  return [
    `F(x)=${goal(q, frame, 'primitive')}`,
    `F(${b})-F(${a})=${valueOf(q, frame, 'value')}`,
  ];
};
/** int_parts: u′, v, the crochet, the integral of u′v, the result. */
const partsLines = (
  q: Q,
  frame: string,
  key: string,
  name: string,
): string[] => {
  const [b, a] = BOUNDS[key]!;
  return [
    `u'(x)=${goal(q, frame, 'du')}`,
    `v(x)=${goal(q, frame, 'v')}`,
    `u(${b})v(${b})-u(${a})v(${a})=${valueOf(q, frame, 'boundary')}`,
    `G(${b})-G(${a})=${valueOf(q, frame, 'rest')}`,
    `${name}=${valueOf(q, frame, 'result')}`,
  ];
};
/** fn_equiv: the equation ⇔ his rewritten one ⇔ every goal of the chain (to its set). */
const equivLine = (q: Q, frame: string, middle: string): string => {
  const r = nodeAt(q, frame, 'equiv').relation!;
  if (r.kind !== 'equiv') {
    throw new Error(`${q}/${frame}: not a chain of equivalences`);
  }
  return [r.start, middle, ...r.goals].join('⇔');
};
/** 3.b: the primitive, the integral, the area in cm² (on the board, after the region). */
const areaLines = (q: Q, frame: string, key: string, cm2: string): string[] => [
  ...valueLines(q, frame, key),
  `I*${cm2}=${valueOf(q, frame, 'area')}`,
];
/** 4: 1/(b − a) as he writes it, times F(b) − F(0). */
const meanLine = (q: Q, frame: string, factor: string, b: string): string =>
  `(${factor})(F(${b})-F(0))=${valueOf(q, frame, 'mean')}`;

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  ...(Object.fromEntries(
    Q1.map(q => [
      q,
      () => [
        pick(FORM[q]),
        ...valueLines(q, 'c_value', q).map(line),
        pick('k_num'),
      ],
    ]),
  ) as Record<(typeof Q1)[number], () => StudentAct[]>),
  ...(Object.fromEntries(
    Q2.map(q => [
      q,
      () => [
        pick('k_ok'),
        ...partsLines(q, 'c_result', q, NAME[q]).map(line),
        pick('k_ok'),
      ],
    ]),
  ) as Record<(typeof Q2)[number], () => StudentAct[]>),
  i53a: () => [
    pick('k_ok'),
    line(equivLine('i53a', 'c_solve', '-x^2+2x=0')),
    pick('k_above'),
  ],
  i53b: () => {
    const [prim, value, area] = areaLines('i53b', 'c_area', 'i53b', '4');
    return [
      line(regionOf('i53b', 'c_area')),
      pick('k_diff'),
      line(prim!),
      line(value!),
      line(area!),
      pick('k_ok'),
    ];
  },
  i54: () => [
    pick('k_ok'),
    line(meanLine('i54', 'c_mean', '1/π', 'π')),
    pick('k_ok'),
  ],
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS: Record<Q, string[]> = {
  ...(Object.fromEntries(
    Q1.map(q => [q, ['pick_ok', 'credit', 'credit', 'pick_ok']]),
  ) as Record<(typeof Q1)[number], string[]>),
  ...(Object.fromEntries(
    Q2.map(q => [
      q,
      ['pick_ok', 'credit', 'credit', 'credit', 'credit', 'credit', 'pick_ok'],
    ]),
  ) as Record<(typeof Q2)[number], string[]>),
  i53a: ['pick_ok', 'credit', 'pick_ok'],
  i53b: ['credit', 'pick_ok', 'credit', 'credit', 'credit', 'pick_ok'],
  i54: ['pick_ok', 'credit', 'pick_ok'],
};

/** Each similar question solved alone, his lines: every result is the similar graph's own. */
const SIMILAR: Record<Q, () => [string[], string[]]> = {
  ...(Object.fromEntries(
    Q1.map(q => [
      q,
      () => [
        valueLines(q, 'sim_same', `${q}.sim_same`),
        valueLines(q, 'sim_twist', `${q}.sim_twist`),
      ],
    ]),
  ) as Record<(typeof Q1)[number], () => [string[], string[]]>),
  ...(Object.fromEntries(
    Q2.map(q => [
      q,
      () => [
        partsLines(q, 'sim_same', `${q}.sim_same`, 'J'),
        partsLines(q, 'sim_twist', `${q}.sim_twist`, 'J'),
      ],
    ]),
  ) as Record<(typeof Q2)[number], () => [string[], string[]]>),
  i53a: () => [
    [equivLine('i53a', 'sim_same', '-x^2+3x=0')],
    [equivLine('i53a', 'sim_twist', 'x^2-2x-3=0')],
  ],
  // The similar questions say which curve is on top: no region step, the integral and the area.
  i53b: () => [
    areaLines('i53b', 'sim_same', 'i53b.sim_same', '9'),
    areaLines('i53b', 'sim_twist', 'i53b.sim_twist', '4'),
  ],
  i54: () => [
    [meanLine('i54', 'sim_same', '1/3', '3')],
    [meanLine('i54', 'sim_twist', '3/π', 'π/3')],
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
    const missing: Record<string, string[]> = {};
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
        const left = a.graph.nodes.map(n => n.id).filter(n => !credited.has(n));
        if (left.length > 0) {
          missing[id] = left;
        }
      });
    }
    expect(missing).toEqual({});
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

  it('3.b: the region is chosen on the AreaUnderCurve screen (its line is his four borders)', () => {
    const region = regionOf('i53b', 'c_area');
    expect(region).toBe('haut=P; bas=D; x=0..2');
    const r = playOn(ID, 'i53b', [line('haut=D; bas=P; x=0..2')]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe('mi53b.c_region');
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

  it('1: the derivative instead, the power not divided, the lost minus, the lost 1/u′, the sign of cos', () => {
    expect(slipAt('i51a', 1, 'F(x)=6x-2')).toEqual(named('i5_derive_instead'));
    expect(slipAt('i51a', 1, 'F(x)=3x^3-2x^2+x')).toEqual(
      named('i5_power_no_divide'),
    );
    expect(slipAt('i51b', 1, 'F(x)=1/(x^2+1)')).toEqual(
      named('i5_sign_inverse'),
    );
    expect(slipAt('i51c', 1, 'F(x)=(2/3)(2x+1)^(3/2)')).toEqual(
      named('i5_inner_factor'),
    );
    expect(slipAt('i51d', 1, 'F(x)=cos(x)^3/3')).toEqual(named('i5_cos_sign'));
  });

  it('1.a: the bounds swapped', () => {
    expect(slipAt('i51a', 2, 'F(0)-F(2)=-6')).toEqual(
      named('i5_bounds_swapped'),
    );
  });

  it('2: the sign of a primitive of cos or sin', () => {
    expect(slipAt('i52a', 2, 'v(x)=-sin(x)')).toEqual(
      named('i5_cos_primitive_sign'),
    );
    expect(slipAt('i52b', 2, 'v(x)=cos(x)')).toEqual(
      named('i5_cos_primitive_sign'),
    );
  });

  it('3.b: the side of the unit instead of its area', () => {
    expect(slipAt('i53b', 4, 'I*2=8/3')).toEqual(named('i5_unit_side'));
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'i53a', [pick('k_div'), pick('k_ok')]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('mi53a.c_solve');
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['i51a', 0],
    ['i51b', 1],
    ['i51d', 2],
    ['i52a', 0],
    ['i52a', 3],
    ['i52b', 6],
    ['i53a', 1],
    ['i53b', 0],
    ['i53b', 4],
    ['i53b', 5],
    ['i54', 1],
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
