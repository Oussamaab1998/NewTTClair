/**
 * bac2023p-si-ex4 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), the plan's typical wrong lines named at once
 * (docs/exercises/BAC2023P-SI-EX4.md), «ما نعرفش» to the third level, and
 * every node of a question's graph named in its own words.
 *
 * Every expected value comes from the engine, never typed by hand: a limit
 * line is the one the limit engine confirmed (`limitReveal`), a derivative,
 * a top, a point, a primitive or an integral is its node's goal or exact
 * value, a chain of equivalences starts on the graph's `start` and ends on
 * its goals, the region of 6 is its node's target. The other pieces of a
 * line (e⁰ − 0, the bounds, the encadrement) are his work.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Models: the 4s-exp-ex3 and
 * 4sab-int-5 play tests.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import { encodeRegion } from '../../engine/area';
import { fractionToPlain } from '../../engine/format';
import type { Graph, GraphNode } from '../../method/graph';
import { limitReveal } from '../../method/limitLine';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = 'bac2023p-si-ex4';
const entry = CATALOG.find(e => e.id === ID)!;
const IFF = '⇔';

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'b23si41a1',
  'b23si41a2',
  'b23si41a3',
  'b23si41b',
  'b23si42a1',
  'b23si42a2',
  'b23si42b',
  'b23si42c1',
  'b23si42c2',
  'b23si43a',
  'b23si43b',
  'b23si43c',
  'b23si44a',
  'b23si44b',
  'b23si45',
  'b23si46',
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
/** A value node: its expression's goal (an exact form with e), else its exact value. */
const valueOf = (q: Q, frame: string, id: string): string => {
  const n = nodeAt(q, frame, id);
  return n.expr?.goals[0] ?? fractionToPlain(n.value!);
};
/** The limit line the engine confirmed for a limit node. */
const limitLine = (q: Q, frame: string, id = 'limit'): string =>
  limitReveal(nodeAt(q, frame, id).limit!);
/** start ⇔ his middle lines ⇔ every goal of the graph, in its order. */
const chain = (q: Q, frame: string, middle: string[] = []): string => {
  const r = nodeAt(q, frame, 'equiv').relation!;
  if (r.kind !== 'equiv') {
    throw new Error(`${q}/${frame}: not a chain of equivalences`);
  }
  return [r.start, ...middle, ...r.goals].join(IFF);
};
/** The region of 6: the four borders the engine checked. */
const regionOf = (q: Q, frame: string): string =>
  encodeRegion(nodeAt(q, frame, 'region').area!.target);

/** A derivative: the inner derivative, then his rule line ending on the goal. */
function derive(q: Q, frame: string, work: string): string[] {
  return [goal(q, frame, 'inner_d'), `${work}=${goal(q, frame, 'deriv')}`];
}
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
    `(${s})(${shift})+${v}=${goal(q, frame, 'line')}`,
  ];
}
/** int_value: his primitive, then F(b) − F(a) = the integral. */
const valueLines = (q: Q, frame: string, b: string, a: string): string[] => [
  `F(x)=${goal(q, frame, 'primitive')}`,
  `F(${b})-F(${a})=${valueOf(q, frame, 'value')}`,
];

/** He has explored the plot (the extra after its card). */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  b23si41a1: () => [
    pick('k_sum'),
    ...derive('b23si41a1', 'c_derive', '2e^(2x)-2*1').map(line),
  ],
  b23si41a2: () => [
    pick('k_ok'),
    line(chain('b23si41a2', 'c_solve', ['e^(2x)>1', '2x>0'])),
    pick('k_ok'),
  ],
  b23si41a3: () => [
    pick('k_ok'),
    line(`e^0-0=${valueOf('b23si41a3', 'c_top', 'top')}`),
    pick('k_bar'),
    pick('k_min'),
    SEEN,
  ],
  b23si41b: () => [pick('k_min'), line('g(x)>=1>0'), pick('k_ok')],
  b23si42a1: () => [
    pick('k_terms'),
    line(limitLine('b23si42a1', 'c_limit')),
    pick('k_none'),
  ],
  b23si42a2: () => [
    line(limitLine('b23si42a2', 'c_rewrite', 'limit_form')),
    line(limitLine('b23si42a2', 'c_limit')),
    pick('k_vert'),
    SEEN,
  ],
  b23si42b: () => [
    pick('k_dev'),
    line(`x^2*((1/2)*(e^x/x)^2-1)+1/2=${goal('b23si42b', 'c_rewrite', 'rewrite_line')}`),
    pick('k_ok'),
  ],
  b23si42c1: () => [
    line(limitLine('b23si42c1', 'c_rewrite', 'limit_form')),
    line(limitLine('b23si42c1', 'c_limit')),
    pick('k_none'),
  ],
  b23si42c2: () => [
    line(limitLine('b23si42c2', 'c_rewrite', 'limit_form')),
    line(limitLine('b23si42c2', 'c_limit')),
    pick('k_vert'),
    SEEN,
  ],
  b23si43a: () => [
    pick('k_sum'),
    ...derive('b23si43a', 'c_derive', "f'(x)=(1/2)*2e^(2x)-2x").map(line),
  ],
  b23si43b: () => [pick('k_pos'), pick('k_ends'), pick('k_up'), SEEN],
  b23si43c: () => [
    pick('k_ok'),
    line('f(-0,8)<0<f(-0,7)'),
    line('-0,8<α<-0,7'),
    pick('k_one'),
  ],
  b23si44a: () => [
    pick('k_all'),
    line(`e^0/2-0+1/2=${valueOf('b23si44a', 'c_point', 'point')}`),
    pick('k_sign'),
    SEEN,
  ],
  b23si44b: () =>
    tangentLines('b23si44b', 'c_line', 'e^0-0', 'e^0/2-0+1/2', 'x-0').map(line),
  b23si45: () => [pick('k_two'), pick('k_pts'), pick('k_curve'), SEEN],
  b23si46: () => {
    const [prim, value] = valueLines('b23si46', 'c_value', '1', '0');
    return [
      line(regionOf('b23si46', 'c_value')),
      pick('k_pos'),
      line(prim!),
      line(value!),
      pick('k_ok'),
    ];
  },
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS: Record<Q, string[]> = {
  b23si41a1: ['pick_ok', 'credit', 'credit'],
  b23si41a2: ['pick_ok', 'credit', 'pick_ok'],
  b23si41a3: ['pick_ok', 'credit', 'pick_ok', 'pick_ok', 'component_result'],
  b23si41b: ['pick_ok', 'credit', 'pick_ok'],
  b23si42a1: ['pick_ok', 'credit', 'pick_ok'],
  b23si42a2: ['credit', 'credit', 'pick_ok', 'component_result'],
  b23si42b: ['pick_ok', 'credit', 'pick_ok'],
  b23si42c1: ['credit', 'credit', 'pick_ok'],
  b23si42c2: ['credit', 'credit', 'pick_ok', 'component_result'],
  b23si43a: ['pick_ok', 'credit', 'credit'],
  b23si43b: ['pick_ok', 'pick_ok', 'pick_ok', 'component_result'],
  b23si43c: ['pick_ok', 'credit', 'credit', 'pick_ok'],
  b23si44a: ['pick_ok', 'credit', 'pick_ok', 'component_result'],
  b23si44b: ['credit', 'credit', 'credit'],
  b23si45: ['pick_ok', 'pick_ok', 'pick_ok', 'component_result'],
  b23si46: ['credit', 'pick_ok', 'credit', 'credit', 'pick_ok'],
};

const limits = (q: Q): [string[], string[]] => {
  const two = (s: string) => [limitLine(q, s, 'limit_form'), limitLine(q, s)];
  return [two('sim_same'), two('sim_twist')];
};

/**
 * Each similar question solved alone, his lines: the work is his, every
 * result is the similar graph's own (its goal, exact value, limit line).
 */
const SIMILAR: Partial<Record<Q, () => [string[], string[]]>> = {
  b23si41a1: () => [
    derive('b23si41a1', 'sim_same', '3e^(3x)-3*1'),
    derive('b23si41a1', 'sim_twist', '-e^(-x)+1-0'),
  ],
  b23si41a2: () => [
    [chain('b23si41a2', 'sim_same', ['e^(3x)>1', '3x>0'])],
    [chain('b23si41a2', 'sim_twist', ['e^(-2x)<1', '-2x<0'])],
  ],
  b23si41a3: () => [
    [`e^0-0=${valueOf('b23si41a3', 'sim_same', 'top')}`],
    [`e^0-0+3=${valueOf('b23si41a3', 'sim_twist', 'top')}`],
  ],
  b23si41b: () => [['u(x)>=1>0'], ['h(x)>=h(0)=4']],
  b23si42a1: () => [
    [limitLine('b23si42a1', 'sim_same')],
    [limitLine('b23si42a1', 'sim_twist')],
  ],
  b23si42a2: () => limits('b23si42a2'),
  b23si42b: () => [
    [`x^2*((e^x/x)^2+1)=${goal('b23si42b', 'sim_same', 'rewrite_line')}`],
    [`x*(e^x/x-2)+3=${goal('b23si42b', 'sim_twist', 'rewrite_line')}`],
  ],
  b23si42c1: () => limits('b23si42c1'),
  b23si42c2: () => limits('b23si42c2'),
  b23si43a: () => [
    derive('b23si43a', 'sim_same', '(1/3)*3e^(3x)-2x'),
    derive('b23si43a', 'sim_twist', '2*(-e^(-x))+2x'),
  ],
  b23si43c: () => [
    ['h(-0,6)<0<h(-0,5)', '-0,6<α<-0,5'],
    ['u(0,2)<0<u(0,3)', '0,2<α<0,3'],
  ],
  b23si44a: () => [
    [`1-3+1=${valueOf('b23si44a', 'sim_same', 'point')}`],
    [`e^0/2-0-0=${valueOf('b23si44a', 'sim_twist', 'point')}`],
  ],
  b23si44b: () => [
    tangentLines('b23si44b', 'sim_same', '2e^0-0', 'e^0-0', 'x-0'),
    tangentLines('b23si44b', 'sim_twist', 'e^0-0', 'e^0-0', 'x-0'),
  ],
  b23si46: () => [
    valueLines('b23si46', 'sim_same', '1', '0'),
    valueLines('b23si46', 'sim_twist', '2', '0'),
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
      // 3.b and 5 are picks only, with no similar question (as 4s-exp-ex3).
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
    const missing: Record<string, string[]> = {};
    for (const q of QUESTIONS) {
      const ctx = ctxFor(ID, q);
      const s = SIMILAR[q]?.();
      if (!s) {
        continue;
      }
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

  it('6: the region is chosen on the AreaUnderCurve screen (its line is his four borders)', () => {
    expect(regionOf('b23si46', 'c_value')).toBe('haut=C; bas=axe; x=0..1');
    const r = playOn(ID, 'b23si46', [line('haut=C; bas=axe; x=-1..1')]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe('mb23si46.c_region');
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

  it('1.a: the factor of (e^(2x))′ forgotten', () => {
    expect(slipAt('b23si41a1', 2, 'e^(2x)-2')).toEqual(
      named('b23si4_chain_forgotten'),
    );
  });

  it('6: the bounds swapped', () => {
    expect(slipAt('b23si46', 3, 'F(0)-F(1)=1/12-e^2/4')).toEqual(
      named('b23si4_bounds_swapped'),
    );
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'b23si42a2', [
      ...STEPS.b23si42a2().slice(0, 2),
      pick('k_hor'),
      pick('k_vert'),
    ]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['b23si41a1', 1],
    ['b23si41a2', 1],
    ['b23si41a3', 1],
    ['b23si42a2', 0],
    ['b23si42b', 1],
    ['b23si43c', 1],
    ['b23si44b', 2],
    ['b23si45', 1],
    ['b23si46', 0],
    ['b23si46', 2],
    ['b23si46', 4],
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
