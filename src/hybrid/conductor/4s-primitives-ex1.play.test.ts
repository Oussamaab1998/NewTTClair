/**
 * 4s-primitives-ex1 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), the plan's typical wrong lines named at once
 * (docs/exercises/4S-PRIMITIVES-EX1.md), «ما نعرفش» to the third level, and
 * every node of a question's graph named in its own words.
 *
 * Every expected value comes from the engine, never typed by hand: a
 * primitive is its node's goal (the content's F₀, checked by F₀′ = f when
 * the graph is built), a constant is its node's exact value, a result or a
 * derivative is its node's goal. The other pieces of a line are his work.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: the 4s-exp-ex2 play test.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import { fractionToPlain } from '../../engine/format';
import type { Graph, GraphNode } from '../../method/graph';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '4s-primitives-ex1';
const entry = CATALOG.find(e => e.id === ID)!;

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'pr11a',
  'pr11b',
  'pr11c',
  'pr11d',
  'pr11e',
  'pr11f',
  'pr12',
  'pr13a',
  'pr13b',
] as const;
type Q = (typeof QUESTIONS)[number];
const Q1 = ['pr11a', 'pr11b', 'pr11c', 'pr11d', 'pr11e', 'pr11f'] as const;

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

/** Question 1: the rule, a primitive (his + k), the conclusion. */
const FORM: Record<(typeof Q1)[number], string> = {
  pr11a: 'k_poly',
  pr11b: 'k_un',
  pr11c: 'k_u2',
  pr11d: 'k_sqrt',
  pr11e: 'k_half',
  pr11f: 'k_terms',
};
const LETTER: Record<(typeof Q1)[number], string> = {
  pr11a: 'F',
  pr11b: 'G',
  pr11c: 'H',
  pr11d: 'P',
  pr11e: 'Q',
  pr11f: 'R',
};

/** Question 2 and 3.b: k from the condition, then the primitive asked. */
const resultLine = (q: Q, frame: string, name: string, F0: string): string =>
  `${name}(x)=${F0}+(${valueOf(q, frame, 'constant')})=${goal(
    q,
    frame,
    'result',
  )}`;

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  ...(Object.fromEntries(
    Q1.map(q => [
      q,
      () => [
        pick(FORM[q]),
        line(`${LETTER[q]}(x)=${goal(q, 'c_primitive', 'primitive')}+k`),
        pick('k_one'),
      ],
    ]),
  ) as Record<(typeof Q1)[number], () => StudentAct[]>),
  pr12: () => {
    const F0 = goal('pr12', 'c_primitive', 'primitive');
    return [
      pick('k_family'),
      line(`G(x)=${F0}+k`),
      line(valueOf('pr12', 'c_constant', 'constant')),
      line(resultLine('pr12', 'c_result', 'G', F0)),
      pick('k_unique'),
    ];
  },
  pr13a: () => {
    const inner = goal('pr13a', 'c_inner', 'inner_d');
    return [
      pick('k_prod'),
      line(inner),
      line(
        `g'(x)=sqrt(2x+1)+(x-1)(${inner})=${goal(
          'pr13a',
          'c_derive',
          'deriv',
        )}`,
      ),
    ];
  },
  pr13b: () => [
    pick('k_plus'),
    line(valueOf('pr13b', 'c_constant', 'constant')),
    line(resultLine('pr13b', 'c_result', 'F', '(x-1)sqrt(2x+1)')),
    pick('k_unique'),
  ],
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS: Record<Q, string[]> = {
  ...(Object.fromEntries(
    Q1.map(q => [q, ['pick_ok', 'credit', 'pick_ok']]),
  ) as Record<(typeof Q1)[number], string[]>),
  pr12: ['pick_ok', 'credit', 'credit', 'credit', 'pick_ok'],
  pr13a: ['pick_ok', 'credit', 'credit'],
  pr13b: ['pick_ok', 'credit', 'credit', 'pick_ok'],
};

/**
 * Each similar question solved alone, his lines: the work is his, every
 * result is the similar graph's own (its goal or exact value).
 */
const simPrim = (q: Q, s: string): string[] => [
  `F(x)=${goal(q, s, 'primitive')}+k`,
];
const simCond = (q: Q, s: string, F0: string, name = 'F'): string[] => [
  valueOf(q, s, 'constant'),
  `${name}(x)=${F0}+(${valueOf(q, s, 'constant')})=${goal(q, s, 'result')}`,
];
const SIMILAR: Record<Q, () => [string[], string[]]> = {
  ...(Object.fromEntries(
    Q1.map(q => [q, () => [simPrim(q, 'sim_same'), simPrim(q, 'sim_twist')]]),
  ) as Record<(typeof Q1)[number], () => [string[], string[]]>),
  pr12: () => {
    const s = goal('pr12', 'sim_same', 'primitive');
    const t = goal('pr12', 'sim_twist', 'primitive');
    return [
      [`G(x)=${s}+k`, ...simCond('pr12', 'sim_same', s, 'G')],
      [`G(x)=${t}+k`, ...simCond('pr12', 'sim_twist', t, 'G')],
    ];
  },
  pr13a: () => {
    const si = goal('pr13a', 'sim_same', 'inner_d');
    const ti = goal('pr13a', 'sim_twist', 'inner_d');
    return [
      [
        si,
        `g'(x)=sqrt(2x+1)+(x+1)(${si})=${goal('pr13a', 'sim_same', 'deriv')}`,
      ],
      [
        ti,
        `g'(x)=sqrt(x+1)+(x+2)(${ti})=${goal('pr13a', 'sim_twist', 'deriv')}`,
      ],
    ];
  },
  pr13b: () => [
    simCond('pr13b', 'sim_same', '(x+1)sqrt(2x+1)'),
    simCond('pr13b', 'sim_twist', '(x+2)sqrt(x+1)'),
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
    // Known gap in shared code, not in this exercise: in a similar question
    // with no step, reviewLine (src/method/frame.ts) tries the primitive node
    // first and never skips it once credited; a primitive is right up to a
    // constant, so the last line G(x) = … (the primitive asked) is credited
    // to «les primitives» again and «la primitive G» stays open. The board
    // still ends the question (the play above). Reported to the coordinator.
    expect(missing).toEqual({
      'mpr12.sim_same': ['result'],
      'mpr12.sim_twist': ['result'],
    });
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

  it('any primitive is right: another constant, or no constant at all', () => {
    const F0 = goal('pr11a', 'c_primitive', 'primitive');
    for (const raw of [`F(x)=${F0}+5`, F0]) {
      const r = playOn(ID, 'pr11a', [pick('k_poly'), line(raw)]);
      expect(r.reasons.at(-1)).toBe('credit');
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

  it('1: the power not divided, the derivative instead, the lost 1/4, the lost minus, the lost 1/2', () => {
    expect(slipAt('pr11a', 1, '3x^3-4x^2+x')).toEqual(
      named('pr1_power_no_divide'),
    );
    expect(slipAt('pr11a', 1, '6x-4')).toEqual(named('pr1_derive_instead'));
    expect(slipAt('pr11b', 1, '(x^2+x+3)^4')).toEqual(
      named('pr1_lost_quarter'),
    );
    expect(slipAt('pr11c', 1, '1/(x-2)')).toEqual(named('pr1_sign_inverse'));
    expect(slipAt('pr11d', 1, '2sqrt(x^2+5)')).toEqual(
      named('pr1_sqrt_double'),
    );
    expect(slipAt('pr11e', 1, '-1/(x^2+2x+3)')).toEqual(named('pr1_lost_half'));
  });

  it('2: the constant with the wrong sign', () => {
    expect(slipAt('pr12', 3, 'G(x)=(x^2+x+3)^4/4+81/4')).toEqual(
      named('pr1_constant_sign'),
    );
  });

  it("3.a: u' lost in the derivative of the root", () => {
    expect(slipAt('pr13a', 1, '1/(2sqrt(2x+1))')).toEqual(
      named('pr1_sqrt_inner'),
    );
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'pr12', [pick('k_same'), pick('k_family')]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('mpr12.c_primitive');
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['pr11a', 0],
    ['pr11b', 1],
    ['pr11f', 2],
    ['pr12', 2],
    ['pr12', 3],
    ['pr13a', 2],
    ['pr13b', 1],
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
