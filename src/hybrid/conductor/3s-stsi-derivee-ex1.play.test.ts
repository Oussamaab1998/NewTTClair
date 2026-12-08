/**
 * 3s-stsi-derivee-ex1 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, the QCM answer,
 * recipe, the similar questions), the plan's typical wrong lines named at once
 * (docs/exercises/3S-STSI-DERIVEE-EX1.md), «ما نعرفش» to the third level, and
 * every node of a question's graph named in its own words.
 *
 * Every expected value comes from the engine, never typed by hand: a
 * derivative is its node's goal, f(−1), f(2), f′(0), f(0), g′(1), g(1)… are
 * the graph's exact nodes, a limit line is the one the limit engine confirmed
 * (`limitReveal`), a chain of equivalences starts on the graph's `start` and
 * ends on its goals. The other pieces of a line are his work (the steps of a
 * calculation), ending on the graph's value.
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

const ID = '3s-stsi-derivee-ex1';
const entry = CATALOG.find(e => e.id === ID)!;
const IFF = '⇔';

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'sf1A1',
  'sf1A2',
  'sf1A3',
  'sf1A4',
  'sf1B1a',
  'sf1B1b',
  'sf1B2a',
  'sf1B2b',
  'sf1B3a',
  'sf1B3b',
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

/** start ⇔ every goal of the graph's chain of equivalences. */
function chain(q: Q, frame: string): string {
  const r = nodeAt(q, frame, 'equiv').relation!;
  if (r.kind !== 'equiv') {
    throw new Error(`${q}/${frame}: not a chain of equivalences`);
  }
  return [r.start, ...r.goals].join(IFF);
}

/** A tangent's three lines: g′(a) worked, g(a) worked, then the line. */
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
  sf1A1: () => [
    pick('k_sqrt'),
    line(goal('sf1A1', 'c_inner', 'inner_d')),
    line(`2/(2sqrt(2x+5))=${goal('sf1A1', 'c_derive', 'deriv')}`),
    pick('k_b'),
  ],
  // g is never given: g′(1) and g(1) are read in the question.
  sf1A2: () => [
    line(exact('sf1A2', 'c_slope', 'slope')),
    line(exact('sf1A2', 'c_value', 'value')),
    line(
      `(${exact('sf1A2', 'c_line', 'slope')})(x-1)+(${exact(
        'sf1A2',
        'c_line',
        'value',
      )})=${goal('sf1A2', 'c_line', 'line')}`,
    ),
    pick('k_a'),
  ],
  sf1A3: () => [
    pick('k_prod'),
    line(goal('sf1A3', 'c_inner', 'inner_d')),
    line(`(x^2-1)+(x+2)*2x=${goal('sf1A3', 'c_derive', 'deriv')}`),
    pick('k_b'),
  ],
  sf1A4: () => [
    pick('k_quot'),
    line(goal('sf1A4', 'c_inner', 'inner_d')),
    line(`(3(x+2)-(3x-1)*1)/(x+2)^2=${goal('sf1A4', 'c_derive', 'deriv')}`),
    pick('k_a'),
  ],
  sf1B1a: () => [
    line(limitLine('sf1B1a', 'c_rewrite', 'limit_form')),
    line(limitLine('sf1B1a', 'c_limit')),
    pick('k_far'),
  ],
  sf1B1b: () => [
    line(limitLine('sf1B1b', 'c_rewrite', 'limit_form')),
    line(limitLine('sf1B1b', 'c_limit')),
    pick('k_far'),
  ],
  sf1B2a: () => [
    pick('k_poly'),
    line(goal('sf1B2a', 'c_inner', 'inner_d')),
    line(
      `3*2x^2-2*3x-12=${goal('sf1B2a', 'c_derive', 'deriv', 1)}=${goal(
        'sf1B2a',
        'c_derive',
        'deriv',
      )}`,
    ),
  ],
  sf1B2b: () => [
    pick('k_sign'),
    line(`2(-1)^3-3(-1)^2-12(-1)+1=${exact('sf1B2b', 'c_top', 'top')}`),
    line(`2*2^3-3*2^2-12*2+1=${exact('sf1B2b', 'c_top2', 'top2')}`),
    pick('k_four'),
    pick('k_table'),
  ],
  sf1B3a: () =>
    tangentLines(
      'sf1B3a',
      'c_line',
      '6(0-2)(0+1)',
      '2*0^3-3*0^2-12*0+1',
      'x-0',
    ).map(line),
  sf1B3b: () => [
    pick('k_slope'),
    line(chain('sf1B3b', 'c_solve')),
    pick('k_AB'),
  ],
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS: Record<Q, string[]> = {
  sf1A1: ['pick_ok', 'credit', 'credit', 'pick_ok'],
  sf1A2: ['credit', 'credit', 'credit', 'pick_ok'],
  sf1A3: ['pick_ok', 'credit', 'credit', 'pick_ok'],
  sf1A4: ['pick_ok', 'credit', 'credit', 'pick_ok'],
  sf1B1a: ['credit', 'credit', 'pick_ok'],
  sf1B1b: ['credit', 'credit', 'pick_ok'],
  sf1B2a: ['pick_ok', 'credit', 'credit'],
  sf1B2b: ['pick_ok', 'credit', 'credit', 'pick_ok', 'pick_ok'],
  sf1B3a: ['credit', 'credit', 'credit'],
  sf1B3b: ['pick_ok', 'credit', 'pick_ok'],
};

/**
 * Each similar question solved alone, his lines: the work is his, every
 * result is the similar graph's own (its goal, exact value, limit line).
 */
const SIMILAR: Partial<Record<Q, () => [string[], string[]]>> = {
  sf1A1: () => [
    [
      goal('sf1A1', 'sim_same', 'inner_d'),
      `3*1/(2sqrt(3x+4))=${goal('sf1A1', 'sim_same', 'deriv')}`,
    ],
    [
      goal('sf1A1', 'sim_twist', 'inner_d'),
      `-4/(2sqrt(7-4x))=${goal('sf1A1', 'sim_twist', 'deriv')}`,
    ],
  ],
  // h(x) = x² − 6x + 12 at 2; h(x) = x² + 7x + 8 at −1.
  sf1A2: () => [
    tangentLines('sf1A2', 'sim_same', '2*2-6', '2^2-6*2+12', 'x-2'),
    tangentLines('sf1A2', 'sim_twist', '2(-1)+7', '(-1)^2+7(-1)+8', 'x+1'),
  ],
  sf1A3: () => [
    [
      goal('sf1A3', 'sim_same', 'inner_d'),
      `2x(x-1)+(x^2+3)=${goal('sf1A3', 'sim_same', 'deriv')}`,
    ],
    [
      goal('sf1A3', 'sim_twist', 'inner_d'),
      `2(x^2-4)+(2x+1)*2x=${goal('sf1A3', 'sim_twist', 'deriv')}`,
    ],
  ],
  sf1A4: () => [
    [
      goal('sf1A4', 'sim_same', 'inner_d'),
      `(2(x+3)-(2x+5)*1)/(x+3)^2=${goal('sf1A4', 'sim_same', 'deriv')}`,
    ],
    [
      goal('sf1A4', 'sim_twist', 'inner_d'),
      `(1*(2x-1)-(x+4)*2)/(2x-1)^2=${goal('sf1A4', 'sim_twist', 'deriv')}`,
    ],
  ],
  // At −∞, x³ − 6x² + 2 is no forme indéterminée: the limit line alone.
  sf1B1a: () => [
    [limitLine('sf1B1a', 'sim_same')],
    [
      limitLine('sf1B1a', 'sim_twist', 'limit_form'),
      limitLine('sf1B1a', 'sim_twist'),
    ],
  ],
  sf1B1b: () => [
    [
      limitLine('sf1B1b', 'sim_same', 'limit_form'),
      limitLine('sf1B1b', 'sim_same'),
    ],
    [
      limitLine('sf1B1b', 'sim_twist', 'limit_form'),
      limitLine('sf1B1b', 'sim_twist'),
    ],
  ],
  sf1B2a: () => [
    [
      goal('sf1B2a', 'sim_same', 'inner_d'),
      `3*2x^2+2*3x-36=${goal('sf1B2a', 'sim_same', 'deriv', 1)}=${goal(
        'sf1B2a',
        'sim_same',
        'deriv',
      )}`,
    ],
    [
      goal('sf1B2a', 'sim_twist', 'inner_d'),
      `-3x^2+2*6x-9=${goal('sf1B2a', 'sim_twist', 'deriv', 1)}=${goal(
        'sf1B2a',
        'sim_twist',
        'deriv',
      )}`,
    ],
  ],
  // g(x) = 2x³ + 3x² − 36x + 5 at 0; h(x) = −x³ + 6x² − 9x + 4 at 2.
  sf1B3a: () => [
    tangentLines('sf1B3a', 'sim_same', '6*0^2+6*0-36', '2*0^3+3*0^2-36*0+5', 'x-0'),
    tangentLines(
      'sf1B3a',
      'sim_twist',
      '-3*2^2+12*2-9',
      '-2^3+6*2^2-9*2+4',
      'x-2',
    ),
  ],
  sf1B3b: () => [[chain('sf1B3b', 'sim_same')], [chain('sf1B3b', 'sim_twist')]],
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

  // Each slip is written alone (a slip inside a chain from the printed side
  // gets only a line_note today).
  it('A.1: u′ forgotten, the 2 of the root forgotten', () => {
    expect(slipAt('sf1A1', 2, '1/(2sqrt(2x+5))')).toEqual(
      named('chain_factor_forgotten'),
    );
    expect(slipAt('sf1A1', 2, '2/sqrt(2x+5)')).toEqual(
      named('sqrt_two_forgotten'),
    );
  });

  it('A.2: slope and value swapped, x − 1 forgotten', () => {
    expect(slipAt('sf1A2', 2, '3x-2')).toEqual(
      named('sf1_slope_value_swapped'),
    );
    expect(slipAt('sf1A2', 2, '-2x+3')).toEqual(named('sf1_tangent_no_shift'));
  });

  it('A.3: the derivatives multiplied, the −1 turned into +1', () => {
    expect(slipAt('sf1A3', 2, '2x')).toEqual(named('product_rule_as_product'));
    expect(slipAt('sf1A3', 2, '3x^2+4x+1')).toEqual(
      named('sf1_minus_one_sign'),
    );
  });

  it('A.4: the quotient rule upside down', () => {
    expect(slipAt('sf1A4', 2, '-7/(x+2)^2')).toEqual(named('quotient_sign'));
  });

  it('B.2.a: x kept on the linear term', () => {
    expect(slipAt('sf1B2a', 2, '6x^2-6x-12x')).toEqual(
      named('linear_term_kept_x'),
    );
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'sf1B2b', [pick('k_inv'), pick('k_sign')]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('msf1B2b.c_top');
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['sf1A1', 2],
    ['sf1A2', 0],
    ['sf1A3', 3],
    ['sf1B1a', 0],
    ['sf1B2a', 2],
    ['sf1B2b', 1],
    ['sf1B3a', 2],
    ['sf1B3b', 1],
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
