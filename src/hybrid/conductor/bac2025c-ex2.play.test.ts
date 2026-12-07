/**
 * bac2025c-ex2 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), the plan's typical wrong lines named at once,
 * «ما نعرفش» to the third level, and every node of a question's graph named
 * in the exercise's words.
 *
 * Every expected value comes from the engine, never typed by hand: a limit's
 * value and rewritten form are the graph's (checked by the limit engine when
 * it is built, read back with `limitReveal`), f′(x) and f′'s inner derivative
 * are the derivative nodes' goals, f′(0), f(0) and the tangent are the
 * tangent's exact nodes, and the relation and the chain of ⇔ are read from
 * their nodes. The other parts of a line are his work (the steps of a
 * calculation), ending on the graph's goal.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Models: 4s-m-exp-ex1 and
 * 4s-m-ln-ex1.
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

const ID = 'bac2025c-ex2';
const entry = CATALOG.find(e => e.id === ID)!;
const IFF = '⇔';

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'b25c2I1a',
  'b25c2I1b1',
  'b25c2I1b2',
  'b25c2I2a',
  'b25c2I2b',
  'b25c2I3a',
  'b25c2I3b',
  'b25c2I3c',
] as const;
type Q = (typeof QUESTIONS)[number];

const methodOf = (q: string): string => `m${q.slice('b25c2'.length)}`;

function graphAt(ctx: QuestionCtx, frameId: string): Graph {
  const a = ctx.loaded.answers.get(stepKey.main(ctx.questionId, frameId)) as
    | ResolvedAnswer
    | undefined;
  if (a?.kind !== 'method' || !('graph' in a)) {
    throw new Error(`${ctx.questionId}/${frameId} has no graph`);
  }
  return a.graph;
}

function nodeOf(q: Q, frame: string, id: string): GraphNode {
  const n = graphAt(ctxFor(ID, q), `${methodOf(q)}.${frame}`).nodes.find(
    x => x.id === id,
  );
  if (!n) {
    throw new Error(`${q}: no node ${id}`);
  }
  return n;
}

/** The limit line the engine confirmed for a limit node. */
const limitLine = (q: Q): string =>
  limitReveal(nodeOf(q, 'c_limit', 'limit').limit!);
/** The rewriting alone, for the rewrite card. */
const rewriteLine = (q: Q): string =>
  limitReveal(nodeOf(q, 'c_rewrite', 'limit_form').limit!);
/** The engine's limit value as he writes it. */
const limitValue = (q: Q): string => {
  const v = nodeOf(q, 'c_limit', 'limit').limit!.value;
  return v === '+inf' ? '+∞' : v === '-inf' ? '-∞' : v;
};
const goalOf = (q: Q, frame: string, id: string): string =>
  nodeOf(q, frame, id).expr!.goals[0]!;
/** f′(0) and f(0), exact, from the tangent's nodes. */
const slope = (): string =>
  fractionToPlain(nodeOf('b25c2I3a', 'c_slope', 'slope').value);
const value = (): string =>
  fractionToPlain(nodeOf('b25c2I3a', 'c_value', 'value').value);

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  b25c2I1a: () => [pick('k_side'), line(limitLine('b25c2I1a')), pick('k_vertical')],
  b25c2I1b1: () => [
    line(rewriteLine('b25c2I1b1')),
    line(limitValue('b25c2I1b1')),
    pick('k_up'),
  ],
  b25c2I1b2: () => [
    line(rewriteLine('b25c2I1b2')),
    line(limitValue('b25c2I1b2')),
    pick('k_j'),
  ],
  b25c2I2a: () => [
    pick('k_rule'),
    line(goalOf('b25c2I2a', 'c_inner', 'inner_d')),
    // The rule with u′ = (x + 1)eˣ and v′ = 1, expanded, then the printed f′(x)
    // (the printed forms alone are a copy: «unexplained», D99).
    line(
      `((x+1)*e^x*(1+x)-x*e^x*1)/(1+x)^2=e^x*(x^2+2x+1-x)/(1+x)^2=${
        nodeOf('b25c2I2a', 'c_derive', 'deriv').expr!.ref
      }`,
    ),
  ],
  b25c2I2b: () => [pick('k_pos'), pick('k_two'), pick('k_table')],
  b25c2I3a: () => {
    const target = nodeOf('b25c2I3a', 'c_line', 'line').expr!.goals[0]!;
    return [
      line(`(0^2+0+1)*e^0/(1+0)^2=${slope()}`),
      line(`0*e^0/(1+0)=${value()}`),
      line(`${slope()}(x-0)+${value()}=${target}`),
      pick('k_origin'),
    ];
  },
  b25c2I3b: () => {
    const c = nodeOf('b25c2I3b', 'c_compare', 'relation').relation!;
    if (c.kind !== 'claim') {
      throw new Error('not a claim');
    }
    // eˣ = g(x) + 1 + x ≥ 0 + 1 + x, g(x) ≥ 0 read on its table.
    return [
      pick('k_min'),
      line(`${c.lhs}=(e^x-1-x)+1+x${c.rel}0+1+x=${c.rhs}`),
      pick('k_all'),
    ];
  },
  b25c2I3c: () => {
    const e = nodeOf('b25c2I3c', 'c_solve', 'equiv').relation!;
    if (e.kind !== 'equiv') {
      throw new Error('not a chain of equivalences');
    }
    return [pick('k_x'), line(`${e.start}${IFF}${e.goals[0]!}`), pick('k_pos')];
  },
};

const REASONS: Record<Q, string[]> = {
  b25c2I1a: ['pick_ok', 'credit', 'pick_ok'],
  b25c2I1b1: ['credit', 'credit', 'pick_ok'],
  b25c2I1b2: ['credit', 'credit', 'pick_ok'],
  b25c2I2a: ['pick_ok', 'credit', 'credit'],
  b25c2I2b: ['pick_ok', 'pick_ok', 'pick_ok'],
  b25c2I3a: ['credit', 'credit', 'credit', 'pick_ok'],
  b25c2I3b: ['pick_ok', 'credit', 'pick_ok'],
  b25c2I3c: ['pick_ok', 'credit', 'pick_ok'],
};

function recipeAct(ctx: QuestionCtx, q: Q): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

/** Similar questions whose lines are his work (a calculation, not a limit). */
const SIMILAR_LINES: Record<string, string[]> = {
  'mI2a.sim_same': [
    '(x+1)*e^x',
    '((x+1)*e^x*(x+2)-x*e^x)/(x+2)^2=(x^2+2x+2)*e^x/(x+2)^2',
  ],
  'mI2a.sim_twist': ['e^x', '(e^x*(1+x)-e^x)/(1+x)^2=x*e^x/(1+x)^2'],
  'mI3a.sim_same': [
    '(0+0+2)*e^0/(0+2)^2=1/2',
    '0*e^0/(0+2)=0',
    '1/2(x-0)+0=x/2',
  ],
  'mI3a.sim_twist': [
    '(0+0+1)*e^0/(1+0)^2=1',
    '(0+2)*e^0/(1+0)=2',
    '1(x-0)+2=x+2',
  ],
  'mI3b.sim_same': ['e^(x-1)=(e^(x-1)-x)+x≥0+x=x'],
  'mI3b.sim_twist': ['e^(-x)=(e^(-x)-1+x)+1-x≥0+1-x=1-x'],
  'mI3c.sim_same': [`h(x)-x>0${IFF}x>0`],
  'mI3c.sim_twist': [`h(x)+x≥0${IFF}x≤0`],
};

function similarLines(ctx: QuestionCtx, frameId: string): string[] {
  const hand = SIMILAR_LINES[frameId];
  if (hand) {
    return hand;
  }
  return graphAt(ctx, frameId).nodes.flatMap(n =>
    n.limit && n.limit.stage === 'value' ? [limitReveal(n.limit)] : [],
  );
}

const similarsOf = (ctx: QuestionCtx, q: Q): string[] =>
  ['sim_same', 'sim_twist']
    .map(s => `${methodOf(q)}.${s}`)
    .filter(id => ctx.frames.has(id));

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
      const road = roadView(toRecipe.ctx, toRecipe.state);
      expect(road.steps.map(s => s.status)).toEqual(
        road.steps.map(() => 'done'),
      );
      const sims = similarsOf(ctx, q);
      expect(sims).toHaveLength(q === 'b25c2I2b' ? 0 : 2);
      const all = playOn(ID, q, [
        ...steps,
        recipeAct(ctx, q),
        ...sims.flatMap((id): StudentAct[] => [
          ...similarLines(ctx, id).map(line),
          { kind: 'continue' },
        ]),
      ]);
      expect(all.state.done).toBe(true);
      expect(all.at).toBeNull();
      const tail = all.reasons.slice(toRecipe.reasons.length);
      expect(tail[0]).toBe('recipe');
      expect(tail.filter(r => r === 'similar_review')).toHaveLength(
        sims.length,
      );
      expect(all.reasons.filter(r => !INSTANT.has(r))).toEqual([]);
    },
  );

  it('each similar question: his lines credit every node of its graph', () => {
    for (const q of QUESTIONS) {
      const ctx = ctxFor(ID, q);
      for (const id of similarsOf(ctx, q)) {
        const a = ctx.loaded.answers.get(stepKey.main(q, id)) as ResolvedAnswer;
        if (a.kind !== 'method' || !('table' in a)) {
          throw new Error(`${id}: no graph`);
        }
        const r = reviewSimilar(a.graph, a.table, similarLines(ctx, id));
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
      }
    }
  });

  it("every node of a question's graph is named in the exercise's words", () => {
    for (const q of QUESTIONS) {
      const ctx = ctxFor(ID, q);
      const plan = ctx.frames.get(`${methodOf(q)}.plan`)!;
      const graph = plan.graph!;
      const nodes = buildGraphFor(graph, { inputs: {} }).nodes.map(n => n.id);
      expect({ q, named: Object.keys(graph.names ?? {}).sort() }).toEqual({
        q,
        named: [...nodes].sort(),
      });
    }
  });
});

describe(`${ID}: the numbers come from the engine`, () => {
  it('f(0) and f′(0) are the named values; the limits are the limit engine’s', () => {
    expect(nodeOf('b25c2I3a', 'c_value', 'value').value).toEqual(
      loaded().values.get('f0'),
    );
    expect(slope()).toBe('1');
    expect(
      (['b25c2I1a', 'b25c2I1b1', 'b25c2I1b2'] as const).map(limitValue),
    ).toEqual(['-∞', '+∞', '+∞']);
    expect(
      (['b25c2I1b1', 'b25c2I1b2'] as const).map(
        q => nodeOf(q, 'c_limit', 'limit').limit!.needsWork,
      ),
    ).toEqual([true, true]);
    expect(nodeOf('b25c2I1a', 'c_limit', 'limit').limit!.needsWork).toBe(false);
  });
});

describe(`${ID}: the plan's wrong lines are named at once`, () => {
  /** His line on a step, everything before it done right. */
  const slipAt = (q: Q, before: number, raw: string) => {
    const r = playOn(ID, q, [...STEPS[q]().slice(0, before), line(raw)]);
    const match = r.state.session.lines.at(-1)?.match as
      | { verdict?: string; slip?: string }
      | undefined;
    return { reason: r.reasons.at(-1), slip: match?.slip };
  };
  const named = (slip: string) => ({ reason: 'slip_first', slip });

  it('1.b: «∞/∞ = 1», and eˣ/x taken as 0', () => {
    expect(slipAt('b25c2I1b1', 1, '1')).toEqual(named('fi_ratio_one'));
    expect(slipAt('b25c2I1b2', 1, 'lim(x→+∞)e^x/x=0')).toEqual(
      named('exp_over_x_zero'),
    );
  });

  it('2.a: (x eˣ)′ = eˣ, the quotient rule with +, the denominator not squared', () => {
    expect(slipAt('b25c2I2a', 1, 'e^x')).toEqual(
      named('product_rule_apart'),
    );
    expect(
      slipAt('b25c2I2a', 2, '((x+1)*e^x*(1+x)+x*e^x)/(1+x)^2'),
    ).toEqual(named('quotient_sign'));
    expect(slipAt('b25c2I2a', 2, '((x+1)*e^x*(1+x)-x*e^x)/(1+x)')).toEqual(
      named('den_not_squared'),
    );
  });

  it('3.a: e⁰ taken as 0, the slope and the value swapped', () => {
    expect(slipAt('b25c2I3a', 0, '(0+0+1)*0/1')).toEqual(
      named('exp_zero_is_zero'),
    );
    expect(slipAt('b25c2I3a', 2, 'x+1')).toEqual(
      named('tangent_value_slope_swapped'),
    );
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'b25c2I1a', [
      ...STEPS.b25c2I1a().slice(0, 2),
      pick('k_horizontal'),
      pick('k_vertical'),
    ]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('mI1a.recipe');
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['b25c2I1a', 1],
    ['b25c2I1b2', 0],
    ['b25c2I2a', 2],
    ['b25c2I2b', 0],
    ['b25c2I3a', 2],
    ['b25c2I3b', 1],
    ['b25c2I3c', 1],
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
