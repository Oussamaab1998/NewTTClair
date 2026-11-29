/**
 * 3s-se-fonction-derivee-ex1 on the board, every question with no AI
 * (docs/NEW_EXERCISE.md, stage 4): the right picks and lines to the end
 * (trip, steps, recipe, the two similar questions), the plan's typical wrong
 * lines named at once, and every node of a question's graph named in its
 * own words.
 *
 * Every expected value comes from the engine, never typed by hand: a
 * derivative's result is the graph's goal (checked against the numeric
 * derivative when the graph is built), the small derivative its inner goal,
 * a limit's value and rewritten form are the graph's (read back with
 * `limitReveal`), f(1) and f(2) are the graph's top values. The other parts
 * of a line are his work (the rule's line), ending on the graph's goal.
 *
 * Helpers: src/hybrid/conductor/playKit.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import { evaluateReal, parseExpression } from '../../engine/expression';
import { fractionToPlain } from '../../engine/format';
import type { Graph, GraphNode } from '../../method/graph';
import { limitReveal } from '../../method/limitLine';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import { passTour } from '../tour/passTour';
import { roadView } from '../tour/tour';
import {
  act,
  applyFallback,
  startQuestion,
  type QuestionCtx,
} from './conductor';
import { ctxFor, line, order, pick, playOn } from './playKit';

/** He looks at the curve (the extras frame after the last card). */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};
import type { ActOut } from './types';

const ID = '3s-se-fonction-derivee-ex1';
const entry = CATALOG.find(e => e.id === ID)!;

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'fd1A1a',
  'fd1A1b',
  'fd1A1c',
  'fd1A1d',
  'fd1A1e',
  'fd1A1f',
  'fd1A2a',
  'fd1A2b',
  'fd1B2',
  'fd1B3a1',
  'fd1B3a2',
  'fd1B3b',
  'fd1B4a1',
  'fd1B4a2',
  'fd1B4a3',
  'fd1B4b1',
  'fd1B4b2',
  'fd1B4b3',
  'fd1B5a1',
  'fd1B5a2',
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

function nodeOf(q: Q, frame: string, id: string): GraphNode {
  const n = graphAt(ctxFor(ID, q), `${methodOf(q)}.${frame}`).nodes.find(
    x => x.id === id,
  );
  if (!n) {
    throw new Error(`${q}: no node ${id}`);
  }
  return n;
}

const goalOf = (q: Q, frame: string, id: string): string =>
  nodeOf(q, frame, id).expr!.goals[0]!;
const innerOf = (q: Q): string => goalOf(q, 'c_inner', 'inner_d');
const derive = (q: Q, work: string): string =>
  `${work}=${goalOf(q, 'c_derive', 'deriv')}`;
const limitLine = (q: Q): string =>
  limitReveal(nodeOf(q, 'c_limit', 'limit').limit!);
const rewriteLine = (q: Q): string =>
  limitReveal(nodeOf(q, 'c_rewrite', 'limit_form').limit!);
const limitValue = (q: Q): string => {
  const v = nodeOf(q, 'c_limit', 'limit').limit!.value;
  return v === '+inf' ? '+∞' : v === '-inf' ? '-∞' : v;
};
const topLine = (q: Q): string => {
  const top = nodeOf(q, 'c_top', 'top');
  return `${top.forms[0]}=${fractionToPlain(top.value)}`;
};

/** f at a number, by the safe parser. */
function valueAt(g: string, x: number): number {
  const p = parseExpression(g, { variables: ['x'] });
  if (!p.ok) {
    throw new Error(`${g} does not read`);
  }
  return evaluateReal(p.ast, { x });
}

/** The encadrement the engine confirmed, and the sign of f at each bound (one line each). */
function rootLines(q: Q): string[] {
  const signs = nodeOf(q, 'c_signs', 'signs').relation as unknown as {
    g: string;
    bounds: [string, string];
  };
  const [lo, hi] = signs.bounds;
  const sign = (b: string) => (valueAt(signs.g, Number(b)) > 0 ? '>' : '<');
  return [`f(${lo})${sign(lo)}0`, `f(${hi})${sign(hi)}0`, `${lo}<α<${hi}`];
}

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  fd1A1a: () => [
    pick('k_poly'),
    line(innerOf('fd1A1a')),
    line(derive('fd1A1a', '4x^3-2*3x^2+5')),
  ],
  fd1A1b: () => [
    pick('k_chain'),
    line(innerOf('fd1A1b')),
    line(derive('fd1A1b', '4*3(3x-1)^3')),
  ],
  fd1A1c: () => [
    pick('k_quot'),
    line(innerOf('fd1A1c')),
    line(derive('fd1A1c', '(2(x-3)-(2x+1)*1)/(x-3)^2')),
  ],
  fd1A1d: () => [
    pick('k_sqrt'),
    line(innerOf('fd1A1d')),
    line(derive('fd1A1d', '(2x-2)/(2sqrt(x^2-2x+5))')),
  ],
  fd1A1e: () => [
    pick('k_prod'),
    line(innerOf('fd1A1e')),
    line(derive('fd1A1e', 'sqrt(x)+x/(2sqrt(x))')),
  ],
  fd1A1f: () => [
    pick('k_inv'),
    line(innerOf('fd1A1f')),
    line(derive('fd1A1f', '-2*2x/(x^2+1)^3')),
  ],
  // A question with a curve after its last pick: he looks at the curve.
  fd1A2a: () => [pick('k_neg'), pick('k_ends'), pick('k_dec'), SEEN],
  fd1A2b: () => [pick('k_sign'), line(topLine('fd1A2b')), pick('k_min'), SEEN],
  fd1B2: () => [
    pick('k_factor'),
    line(`3x^2-6x=${goalOf('fd1B2', 'c_rewrite', 'rewrite_line')}`),
    pick('k_sign'),
    SEEN,
  ],
  fd1B3a1: () => [pick('k_no_fi'), line(limitLine('fd1B3a1')), pick('k_far')],
  fd1B3a2: () => [
    line(rewriteLine('fd1B3a2')),
    line(limitValue('fd1B3a2')),
    pick('k_far'),
  ],
  fd1B3b: () => [
    pick('k_sign'),
    line(topLine('fd1B3b')),
    pick('k_ends'),
    pick('k_table'),
    SEEN,
  ],
  fd1B4a1: () => [pick('k_in_f'), line(topLine('fd1B4a1')), pick('k_sign')],
  fd1B4a2: () => [pick('k_in_f'), line(topLine('fd1B4a2')), pick('k_sign')],
  fd1B4a3: () => [pick('k_in_f'), line(topLine('fd1B4a3')), pick('k_sign')],
  fd1B4b1: () => [pick('k_tvi'), ...rootLines('fd1B4b1').map(line), pick('k_conc')],
  fd1B4b2: () => [pick('k_tvi'), ...rootLines('fd1B4b2').map(line), pick('k_conc')],
  fd1B4b3: () => [pick('k_tvi'), ...rootLines('fd1B4b3').map(line), pick('k_conc')],
  fd1B5a1: () => [
    pick('k_from_f'),
    line(
      `x^3-3x^2+1+3=x^3-3x^2+4=(x^2-4x+4)(x+1)=${goalOf('fd1B5a1', 'c_rewrite', 'rewrite_line')}`,
    ),
    pick('k_roots'),
  ],
  fd1B5a2: () => [
    pick('k_from_f'),
    line(`x^3-3x^2+1-1=x^3-3x^2=${goalOf('fd1B5a2', 'c_rewrite', 'rewrite_line')}`),
    pick('k_roots'),
  ],
};

const DERIV = ['pick_ok', 'credit', 'credit'];
const ROOT = ['pick_ok', 'line_note', 'credit', 'credit', 'pick_ok'];
/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS: Record<Q, string[]> = {
  fd1A1a: DERIV,
  fd1A1b: DERIV,
  fd1A1c: DERIV,
  fd1A1d: DERIV,
  fd1A1e: DERIV,
  fd1A1f: DERIV,
  fd1A2a: ['pick_ok', 'pick_ok', 'pick_ok', 'component_result'],
  fd1A2b: ['pick_ok', 'credit', 'pick_ok', 'component_result'],
  fd1B2: ['pick_ok', 'credit', 'pick_ok', 'component_result'],
  fd1B3a1: ['pick_ok', 'credit', 'pick_ok'],
  fd1B3a2: ['credit', 'credit', 'pick_ok'],
  fd1B3b: ['pick_ok', 'credit', 'pick_ok', 'pick_ok', 'component_result'],
  fd1B4a1: ['pick_ok', 'credit', 'pick_ok'],
  fd1B4a2: ['pick_ok', 'credit', 'pick_ok'],
  fd1B4a3: ['pick_ok', 'credit', 'pick_ok'],
  fd1B4b1: ROOT,
  fd1B4b2: ROOT,
  fd1B4b3: ROOT,
  fd1B5a1: ['pick_ok', 'credit', 'pick_ok'],
  fd1B5a2: ['pick_ok', 'credit', 'pick_ok'],
};

function recipeAct(ctx: QuestionCtx, q: Q): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

/** A similar question's lines written by hand: the small derivative, then the rule's line to the goal. */
const SIMILAR_LINES: Record<string, string[]> = {
  'mfd1A1a.sim_same': ['4x^3', '4x^3+3*2x-2=4x^3+6x-2'],
  'mfd1A1a.sim_twist': ['10x^4', '2*5x^4-3x^2=10x^4-3x^2'],
  'mfd1A1b.sim_same': ['2', '3*2(2x+5)^2=6(2x+5)^2'],
  'mfd1A1b.sim_twist': ['-4', '5*(-4)(1-4x)^4=-20(1-4x)^4'],
  'mfd1A1c.sim_same': ['1', '(3(x+1)-(3x-2)*1)/(x+1)^2=5/(x+1)^2'],
  'mfd1A1c.sim_twist': ['2', '(1*(2x-1)-(x+4)*2)/(2x-1)^2=-9/(2x-1)^2'],
  'mfd1A1d.sim_same': [
    '2x+4',
    '(2x+4)/(2sqrt(x^2+4x+8))=(x+2)/sqrt(x^2+4x+8)',
  ],
  'mfd1A1d.sim_twist': ['4x', '4x/(2sqrt(2x^2+1))=2x/sqrt(2x^2+1)'],
  'mfd1A1e.sim_same': [
    '1/(2sqrt(x))',
    '2x*sqrt(x)+x^2/(2sqrt(x))=(5/2)*x*sqrt(x)',
  ],
  'mfd1A1e.sim_twist': [
    '1/(2sqrt(x))',
    'sqrt(x)+(x+1)/(2sqrt(x))=(3x+1)/(2sqrt(x))',
  ],
  'mfd1A1f.sim_same': ['2x', '-2*2x/(x^2+3)^3=-4x/(x^2+3)^3'],
  'mfd1A1f.sim_twist': ['2x', '-3*2x/(x^2+2)^4=-6x/(x^2+2)^4'],
  'mfd1B2.sim_same': ['6x^2-18x=6x(x-3)'],
  'mfd1B2.sim_twist': ['-3x^2+12x=-3x(x-4)'],
  'mfd1B5a1.sim_same': ['x^3-3x-2+4=x^3-3x+2=(x^2-2x+1)(x+2)=(x-1)^2(x+2)'],
  'mfd1B5a1.sim_twist': ['x^3+6x^2-5+5=x^3+6x^2=x^2(x+6)'],
  'mfd1B5a2.sim_same': ['x^3-3x-2+4=x^3-3x+2=(x^2-2x+1)(x+2)=(x-1)^2(x+2)'],
  'mfd1B5a2.sim_twist': ['x^3+6x^2-5+5=x^3+6x^2=x^2(x+6)'],
};

function similarLines(ctx: QuestionCtx, frameId: string): string[] {
  const hand = SIMILAR_LINES[frameId];
  if (hand) {
    return hand;
  }
  const g = graphAt(ctx, frameId);
  if (g.template === 'fn_encadrement') {
    const signs = g.nodes.find(n => n.id === 'signs')!.relation as unknown as {
      g: string;
      bounds: [string, string];
    };
    const [lo, hi] = signs.bounds;
    const neg = valueAt(signs.g, Number(lo)) < 0 ? lo : hi;
    const pos = neg === lo ? hi : lo;
    // One line for both signs, as on the copy: h(a) < 0 < h(b).
    return [`h(${neg})<0<h(${pos})`, `${lo}<α<${hi}`];
  }
  return g.nodes.flatMap(n =>
    n.limit
      ? n.limit.stage === 'value'
        ? [limitReveal(n.limit)]
        : []
      : n.forms.length > 0
      ? [`${n.forms[0]}=${fractionToPlain(n.value)}`]
      : [],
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
      const road = roadView(toRecipe.ctx, toRecipe.state);
      expect(road.steps.map(s => s.status)).toEqual(
        road.steps.map(() => 'done'),
      );
      const sims = similarsOf(ctx, q);
      expect(sims).toHaveLength(q === 'fd1A2a' || q.startsWith('fd1B4a') ? 0 : 2);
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

/** His acts on a question, everything before them right: the board's last answer. */
function playOut(q: Q, acts: StudentAct[]): { out: ActOut; slip?: string } {
  const ctx = ctxFor(ID, q);
  let s = startQuestion(ctx);
  let out: ActOut | null = null;
  for (const a of [...passTour(ctx), ...acts]) {
    const r = act(ctx, s, a);
    s = applyFallback(r.state, r.out);
    out = r.out;
  }
  const match = s.session.lines.at(-1)?.match as { slip?: string } | undefined;
  return { out: out!, ...(match?.slip !== undefined && { slip: match.slip }) };
}

describe(`${ID}: the plan's wrong lines are named at once`, () => {
  const slipAt = (q: Q, before: number, raw: string) => {
    const r = playOut(q, [...STEPS[q]().slice(0, before), line(raw)]);
    return { reason: r.out.reason, slip: r.slip };
  };
  const named = (slip: string) => ({ reason: 'slip_first', slip });

  it('1.a: the exponent kept', () => {
    expect(slipAt('fd1A1a', 1, '4x^4')).toEqual(named('power_keeps_exponent'));
  });
  it("1.b: u' forgotten", () => {
    expect(slipAt('fd1A1b', 2, '4(3x-1)^3')).toEqual(
      named('chain_factor_forgotten'),
    );
  });
  it('1.c: the quotient rule with a plus, the denominator not squared', () => {
    expect(slipAt('fd1A1c', 2, '7/(x-3)^2')).toEqual(named('quotient_sign'));
    expect(slipAt('fd1A1c', 2, '-7/(x-3)')).toEqual(named('den_not_squared'));
  });
  it('1.d: the 2 of the square root forgotten', () => {
    expect(slipAt('fd1A1d', 2, '(2x-2)/sqrt(x^2-2x+5)')).toEqual(
      named('sqrt_two_forgotten'),
    );
  });
  it("1.e: the product rule taken as u'v'", () => {
    expect(slipAt('fd1A1e', 2, '1/(2sqrt(x))')).toEqual(
      named('product_rule_as_product'),
    );
  });
  it('1.f: the minus sign dropped', () => {
    expect(slipAt('fd1A1f', 2, '4x/(x^2+1)^3')).toEqual(
      named('inverse_sign_dropped'),
    );
  });
  it('B.4.a: (−1)³ taken as positive, 3³ taken as a square', () => {
    expect(slipAt('fd1B4a1', 1, '1-3+1')).toEqual(named('cube_of_negative'));
    expect(slipAt('fd1B4a3', 1, '9-27+1')).toEqual(named('cube_as_square'));
  });
  it('B.3.a: the sign at −∞, the forme indéterminée taken as 0', () => {
    expect(slipAt('fd1B3a1', 1, 'lim(x→-∞)(x^3-3x^2+1)=+∞')).toEqual(
      named('inf_sign'),
    );
    expect(slipAt('fd1B3a2', 1, '0')).toEqual(named('fi_as_value'));
  });
});
