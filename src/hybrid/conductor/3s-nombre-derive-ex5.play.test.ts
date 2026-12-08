/**
 * 3s-nombre-derive-ex5 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), the plan's typical wrong lines named at once
 * (docs/exercises/3S-NOMBRE-DERIVE-EX5.md), «ما نعرفش» to the third level, and
 * every node of a question's graph named in its own words.
 *
 * Every expected value comes from the engine, never typed by hand: a limit
 * line is the one the limit engine confirmed (`limitReveal`), a derivative or
 * a rewritten form is its node's goal, f′(6) and f(6) are the graph's exact
 * nodes, a chain of equivalences starts on the graph's `start` and ends on its
 * goals. The other pieces of a line are his work (the steps of a calculation).
 *
 * Known limit (see the plan's «Open questions»): on 4, the line
 * «f′(x) = (2x − 2)/(2√(x² − 2x − 8)) = (x − 1)/√(…)» starts on a goal form of
 * the graph and gets only a line_note today; a line that starts one step
 * earlier, «2(x − 1)/(2√(…)) = …», is credited. The help's line to fill and
 * this test start there. Likewise a slip inside a chain from the printed side
 * gets only a line_note, so the slips below are written alone.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 3s-derivee-ex3.play.test.ts.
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

const ID = '3s-nombre-derive-ex5';
const entry = CATALOG.find(e => e.id === ID)!;
const IFF = '⇔';

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'nd5Q1',
  'nd5Q2',
  'nd5Q3a',
  'nd5Q3b',
  'nd5Q4',
  'nd5Q5a',
  'nd5Q5b1',
  'nd5Q5b2',
  'nd5Q6a',
  'nd5Q6b',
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

/** start ⇔ his middle lines ⇔ every goal of the graph, in its order. */
const chain = (q: Q, frame: string, middle: string[] = []): string => {
  const r = nodeAt(q, frame, 'equiv').relation!;
  if (r.kind !== 'equiv') {
    throw new Error(`${q}/${frame}: not a chain of equivalences`);
  }
  return [r.start, ...middle, ...r.goals].join(IFF);
};
/** A rewrite: the reference worked, then every goal (the target last). */
const rewrite = (q: Q, frame: string, ref: string): string =>
  [ref, goal(q, frame, 'rewrite_line', 1), goal(q, frame, 'rewrite_line')].join(
    '=',
  );
/** A tangent's three lines: f′(a) worked, f(a) worked, then the line. */
function tangentLines(
  q: Q,
  frame: string,
  slopeWork: string,
  valueWork: string,
  shift: string,
): string[] {
  const s = exact(q, frame, 'slope');
  const v = exact(q, frame, 'value');
  return [
    `${slopeWork}=${s}`,
    `${valueWork}=${v}`,
    `(${s})(${shift})+(${v})=${goal(q, frame, 'line')}`,
  ];
}
/** A value computed from its reference, ending on the graph's goal. */
const approx = (q: Q, frame: string, ref: string): string =>
  `${ref}=${goal(q, frame, 'value')}`;

const Q5B2 = tangentLines(
  'nd5Q5b2',
  'c_line',
  '(6-1)/sqrt(36-12-8)',
  'sqrt(36-12-8)',
  'x-6',
);

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  nd5Q1: () => [pick('k_ok'), line(chain('nd5Q1', 'c_solve')), pick('k_ok')],
  nd5Q2: () => [
    pick('k_ok'),
    line(rewrite('nd5Q2', 'c_rewrite', 'sqrt((2-x)^2-2(2-x)-8)')),
    pick('k_ok'),
  ],
  nd5Q3a: () => [
    line(limitLine('nd5Q3a', 'c_rewrite', 'limit_form')),
    line(limitLine('nd5Q3a', 'c_limit')),
    pick('k_ok'),
  ],
  nd5Q3b: () => [
    line(limitLine('nd5Q3b', 'c_rewrite', 'limit_form')),
    line(limitLine('nd5Q3b', 'c_limit')),
    pick('k_ok'),
  ],
  nd5Q4: () => [
    pick('k_ok'),
    line(goal('nd5Q4', 'c_inner', 'inner_d')),
    line(`2(x-1)/(2sqrt(x^2-2x-8))=${goal('nd5Q4', 'c_derive', 'deriv')}`),
  ],
  nd5Q5a: () => [pick('k_ok'), line(chain('nd5Q5a', 'c_solve')), pick('k_ok')],
  nd5Q5b1: () => [
    pick('k_ok'),
    line(chain('nd5Q5b1', 'c_solve')),
    pick('k_ok'),
  ],
  nd5Q5b2: () => [line(Q5B2[0]!), pick('k_ok'), line(Q5B2[1]!), line(Q5B2[2]!)],
  nd5Q6a: () => [
    line(limitLine('nd5Q6a', 'c_rewrite', 'limit_form')),
    line(limitLine('nd5Q6a', 'c_limit')),
    pick('k_ok'),
  ],
  nd5Q6b: () => [
    pick('k_ok'),
    line(approx('nd5Q6b', 'c_compute', '4+5/4*0.02')),
    pick('k_ok'),
  ],
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS: Record<Q, string[]> = {
  nd5Q1: ['pick_ok', 'credit', 'pick_ok'],
  nd5Q2: ['pick_ok', 'credit', 'pick_ok'],
  nd5Q3a: ['credit', 'credit', 'pick_ok'],
  nd5Q3b: ['credit', 'credit', 'pick_ok'],
  nd5Q4: ['pick_ok', 'credit', 'credit'],
  nd5Q5a: ['pick_ok', 'credit', 'pick_ok'],
  nd5Q5b1: ['pick_ok', 'credit', 'pick_ok'],
  nd5Q5b2: ['credit', 'pick_ok', 'credit', 'credit'],
  nd5Q6a: ['credit', 'credit', 'pick_ok'],
  nd5Q6b: ['pick_ok', 'credit', 'pick_ok'],
};

/**
 * Each similar question solved alone, his lines: the work is his, every
 * result is the similar graph's own (its goal, exact value, limit line).
 */
const SIMILAR: Record<Q, () => [string[], string[]]> = {
  nd5Q1: () => [[chain('nd5Q1', 'sim_same')], [chain('nd5Q1', 'sim_twist')]],
  nd5Q2: () => [
    [rewrite('nd5Q2', 'sim_same', 'sqrt((4-x)^2-4(4-x)-5)')],
    [rewrite('nd5Q2', 'sim_twist', '(-6-x)^2+6(-6-x)')],
  ],
  nd5Q3a: () => [
    [
      limitLine('nd5Q3a', 'sim_same', 'limit_form'),
      limitLine('nd5Q3a', 'sim_same'),
    ],
    [
      limitLine('nd5Q3a', 'sim_twist', 'limit_form'),
      limitLine('nd5Q3a', 'sim_twist'),
    ],
  ],
  nd5Q3b: () => [
    [
      limitLine('nd5Q3b', 'sim_same', 'limit_form'),
      limitLine('nd5Q3b', 'sim_same'),
    ],
    [
      limitLine('nd5Q3b', 'sim_twist', 'limit_form'),
      limitLine('nd5Q3b', 'sim_twist'),
    ],
  ],
  nd5Q4: () => [
    [
      goal('nd5Q4', 'sim_same', 'inner_d'),
      `2(x-2)/(2sqrt(x^2-4x-5))=${goal('nd5Q4', 'sim_same', 'deriv')}`,
    ],
    [
      goal('nd5Q4', 'sim_twist', 'inner_d'),
      `2(x+1)/(2sqrt(x^2+2x+5))=${goal('nd5Q4', 'sim_twist', 'deriv')}`,
    ],
  ],
  nd5Q5a: () => [[chain('nd5Q5a', 'sim_same')], [chain('nd5Q5a', 'sim_twist')]],
  nd5Q5b1: () => [
    [chain('nd5Q5b1', 'sim_same')],
    [chain('nd5Q5b1', 'sim_twist')],
  ],
  nd5Q5b2: () => [
    // g(x) = √(x² − 16) at 5, h(x) = √(x² + 9) at 4.
    tangentLines('nd5Q5b2', 'sim_same', '5/sqrt(25-16)', 'sqrt(25-16)', 'x-5'),
    tangentLines('nd5Q5b2', 'sim_twist', '4/sqrt(16+9)', 'sqrt(16+9)', 'x-4'),
  ],
  nd5Q6a: () => [
    [
      limitLine('nd5Q6a', 'sim_same', 'limit_form'),
      limitLine('nd5Q6a', 'sim_same'),
    ],
    [
      limitLine('nd5Q6a', 'sim_twist', 'limit_form'),
      limitLine('nd5Q6a', 'sim_twist'),
    ],
  ],
  nd5Q6b: () => [
    [approx('nd5Q6b', 'sim_same', '3+5/3*0.03')],
    [approx('nd5Q6b', 'sim_twist', '5+4/5*(-0.02)')],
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

  it('2: the minus in front of the bracket given to one term only', () => {
    expect(slipAt('nd5Q2', 1, 'sqrt(x^2-6x-8)')).toEqual(
      named('nd5_minus_bracket'),
    );
  });

  it('3.a and 3.b: the rate read as 0, the sign of the infinity swapped', () => {
    const right = limitLine('nd5Q3a', 'c_limit');
    expect(nodeAt('nd5Q3a', 'c_limit', 'limit').limit!.value).toBe('+inf');
    expect(slipAt('nd5Q3a', 1, right.replace(/\+∞$/, '-∞'))).toEqual(
      named('nd5_inf_sign'),
    );
    expect(slipAt('nd5Q3a', 1, right.replace(/\+∞$/, '0'))).toEqual(
      named('nd5_rate_is_value'),
    );
    const left = limitLine('nd5Q3b', 'c_limit');
    expect(slipAt('nd5Q3b', 1, left.replace(/-∞$/, '+∞'))).toEqual(
      named('nd5_sym_same_sign'),
    );
  });

  it('4: v′ forgotten, the 2 of 2√v forgotten', () => {
    expect(slipAt('nd5Q4', 2, '1/(2sqrt(x^2-2x-8))')).toEqual(
      named('nd5_inner_forgotten'),
    );
    expect(slipAt('nd5Q4', 2, '(2x-2)/sqrt(x^2-2x-8)')).toEqual(
      named('nd5_half_forgotten'),
    );
  });

  it('5.b: the sign inside x − 6 lost, f(6) forgotten in the tangent', () => {
    expect(slipAt('nd5Q5b2', 3, '5x/4+23/2')).toEqual(
      named('nd5_tangent_sign'),
    );
    expect(slipAt('nd5Q5b2', 3, '5x/4+4')).toEqual(
      named('nd5_point_forgotten'),
    );
  });

  it('6.a: 0/0 read as 0, the limit read as f(6)', () => {
    const l = limitLine('nd5Q6a', 'c_limit');
    const v = nodeAt('nd5Q6a', 'c_limit', 'limit').limit!.value;
    expect(v).toBe('5/4');
    expect(slipAt('nd5Q6a', 1, l.replace(/5\/4$/, '0'))).toEqual(
      named('nd5_fi_as_zero'),
    );
    expect(slipAt('nd5Q6a', 1, l.replace(/5\/4$/, '4'))).toEqual(
      named('nd5_rate_is_value'),
    );
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'nd5Q6b', [pick('k_h'), pick('k_ok')]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('mnd5Q6b.c_compute');
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['nd5Q1', 1],
    ['nd5Q2', 1],
    ['nd5Q3a', 0],
    ['nd5Q4', 2],
    ['nd5Q5a', 1],
    ['nd5Q5b2', 3],
    ['nd5Q6a', 0],
    ['nd5Q6b', 1],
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
