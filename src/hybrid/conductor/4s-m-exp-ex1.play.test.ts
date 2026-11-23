/**
 * 4s-m-exp-ex1 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), the plan's typical wrong lines named (the strict
 * «>» of eˣ ≥ x + 1 caught at x = 0), «ما نعرفش» to the third level, and
 * every node of a question's graph named in its own words.
 *
 * Every expected value comes from the engine, never typed by hand: a limit's
 * value and rewritten form are the graph's (checked by the limit engine when
 * it is built, read back with `limitReveal`), g(0) is the graph's top value,
 * α's bounds are the encadrement the engine confirmed, and the signs of f at
 * them are evaluated by the safe parser. The other parts of a line are his
 * work (the steps of a calculation), ending on the graph's goal.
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
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';
import type { ActOut } from './types';

const ID = '4s-m-exp-ex1';
const entry = CATALOG.find(e => e.id === ID)!;

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'exp1A1a1',
  'exp1A1a2',
  'exp1A1b',
  'exp1A1c',
  'exp1B1a',
  'exp1B1b1',
  'exp1B1b2',
  'exp1B2a',
  'exp1B2b',
  'exp1B2c',
  'exp1B2d',
  'exp1B2e1',
  'exp1B2e2',
  'exp1B2e3',
  'exp1B3a',
  'exp1B3b',
  'exp1B4',
  'exp1B5',
] as const;
type Q = (typeof QUESTIONS)[number];

const methodOf = (q: string): string => `m${q.slice('exp1'.length)}`;

function graphAt(ctx: QuestionCtx, frameId: string): Graph {
  const a = ctx.loaded.answers.get(stepKey.main(ctx.questionId, frameId)) as
    | ResolvedAnswer
    | undefined;
  if (a?.kind !== 'method' || !('graph' in a)) {
    throw new Error(`${ctx.questionId}/${frameId} has no graph`);
  }
  return a.graph;
}

/** A node of a question's graph (the graph of its first lines or card frame). */
function nodeOf(q: Q, frame: string, id: string): GraphNode {
  const n = graphAt(ctxFor(ID, q), `${methodOf(q)}.${frame}`).nodes.find(
    x => x.id === id,
  );
  if (!n) {
    throw new Error(`${q}: no node ${id}`);
  }
  return n;
}

/** The limit line the engine confirmed for a limit node (its body, its rewritten form, its value). */
const limitLine = (q: Q, frame: string, id: string): string =>
  limitReveal(nodeOf(q, frame, id).limit!);
/** The rewriting alone, for the rewrite card (the value comes on the limit card). */
const rewriteLine = (q: Q): string =>
  limitReveal(nodeOf(q, 'c_rewrite', 'limit_form').limit!);
/** The engine's limit value as he writes it (+∞, −∞, 0). */
const limitValue = (q: Q): string => {
  const v = nodeOf(q, 'c_limit', 'limit').limit!.value;
  return v === '+inf' ? '+∞' : v === '-inf' ? '-∞' : v;
};
/** The first goal of an expression node (the form the question prints). */
const goalOf = (q: Q, frame: string, id: string): string =>
  nodeOf(q, frame, id).expr!.goals[0]!;

/** α's encadrement as the engine confirmed it, and the sign of f at each bound. */
function alphaBounds(q: Q, name: string) {
  const signs = nodeOf(q, 'c_signs', 'signs').relation as unknown as {
    g: string;
    bounds: [string, string];
  };
  const [lo, hi] = signs.bounds;
  const p = parseExpression(signs.g, { variables: ['x'] });
  if (!p.ok) {
    throw new Error('g does not read');
  }
  const at = (b: string) =>
    evaluateReal(p.ast, { x: Number(b.replace(',', '.')) });
  const sign = (b: string) => (at(b) > 0 ? '>' : '<');
  return {
    lo,
    hi,
    signLines: [`${name}(${lo})${sign(lo)}0`, `${name}(${hi})${sign(hi)}0`],
  };
}

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  exp1A1a1: () => [
    pick('k_no_fi'),
    line(limitLine('exp1A1a1', 'c_limit', 'limit')),
    pick('k_big'),
  ],
  exp1A1a2: () => [
    line(rewriteLine('exp1A1a2')),
    line(limitValue('exp1A1a2')),
    pick('k_wins'),
  ],
  exp1A1b: () => {
    const top = nodeOf('exp1A1b', 'c_top', 'top');
    return [
      pick('k_sign'),
      line(`${top.forms[0]}=${fractionToPlain(top.value)}`),
      pick('k_both'),
      pick('k_table'),
    ];
  },
  exp1A1c: () => {
    const rel = nodeOf('exp1A1c', 'c_compare', 'relation')
      .relation as unknown as {
      lhs: string;
      rel: string;
      rhs: string;
    };
    // g(x) ≥ 0 (its minimum, read on the table), then eˣ alone on one side.
    return [
      pick('k_min'),
      line(`e^x-x-1${rel.rel}0`),
      line(`${rel.lhs}${rel.rel}${rel.rhs}`),
      pick('k_all'),
    ];
  },
  exp1B1a: () => [
    pick('k_sym'),
    line(
      `(e^(-x)+1)/(e^(-x)-1)+x=(1+e^x)/(1-e^x)+x=${goalOf(
        'exp1B1a',
        'c_rewrite',
        'parity_line',
      )}`,
    ),
    pick('k_odd'),
  ],
  exp1B1b1: () => [
    pick('k_side'),
    line(limitLine('exp1B1b1', 'c_limit', 'limit')),
    pick('k_vertical'),
  ],
  exp1B1b2: () => [
    pick('k_side'),
    line(limitLine('exp1B1b2', 'c_limit', 'limit')),
    pick('k_vertical'),
  ],
  exp1B2a: () => [
    pick('k_split'),
    line(
      `(e^x-1+2)/(e^x-1)-x=1+2/(e^x-1)-x=${goalOf(
        'exp1B2a',
        'c_rewrite',
        'rewrite_line',
      )}`,
    ),
    pick('k_all'),
  ],
  exp1B2b: () => [
    line(rewriteLine('exp1B2b')),
    line(limitValue('exp1B2b')),
    pick('k_down'),
  ],
  exp1B2c: () => [
    line(
      `(e^x+1)/(e^x-1)-x+x-1=(e^x+1)/(e^x-1)-1=${goalOf(
        'exp1B2c',
        'c_rewrite',
        'relation_rewrite',
      )}`,
    ),
    pick('k_order'),
    line(`${goalOf('exp1B2c', 'c_rewrite', 'relation_rewrite')}≤2/x`),
    pick('k_positive'),
  ],
  exp1B2d: () => [
    line(rewriteLine('exp1B2d')),
    line(limitValue('exp1B2d')),
    pick('k_above'),
  ],
  exp1B2e1: () => [
    pick('k_odd'),
    line(limitLine('exp1B2e1', 'c_limit', 'limit')),
    pick('k_up'),
  ],
  exp1B2e2: () => [
    line(rewriteLine('exp1B2e2')),
    line(limitValue('exp1B2e2')),
    pick('k_oblique'),
  ],
  exp1B2e3: () => {
    const form = goalOf('exp1B2e3', 'c_rewrite', 'relation_rewrite');
    return [
      line(`(e^x+1)/(e^x-1)-x+x+1=2+2/(e^x-1)=${form}`),
      line(`${form}<0`),
      pick('k_below'),
    ];
  },
  exp1B3a: () => [
    pick('k_rule'),
    line(nodeOf('exp1B3a', 'c_inner', 'inner_d').expr!.goals[0]!),
    line(
      `(e^x(e^x-1)-(e^x+1)e^x)/(e^x-1)^2-1=-2e^x/(e^x-1)^2-1=${goalOf(
        'exp1B3a',
        'c_derive',
        'deriv',
      )}`,
    ),
  ],
  exp1B3b: () => [pick('k_neg'), pick('k_four'), pick('k_table')],
  exp1B4: () => {
    const a = alphaBounds('exp1B4', 'f');
    return [
      pick('k_interval'),
      line(a.signLines[0]!),
      line(a.signLines[1]!),
      line(`${a.lo}<α<${a.hi}`),
      pick('k_two'),
    ];
  },
  exp1B5: () => [pick('k_origin'), pick('k_three'), pick('k_alpha')],
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS: Record<Q, string[]> = {
  exp1A1a1: ['pick_ok', 'credit', 'pick_ok'],
  exp1A1a2: ['credit', 'credit', 'pick_ok'],
  exp1A1b: ['pick_ok', 'credit', 'pick_ok', 'pick_ok'],
  exp1A1c: ['pick_ok', 'line_note', 'credit', 'pick_ok'],
  exp1B1a: ['pick_ok', 'credit', 'pick_ok'],
  exp1B1b1: ['pick_ok', 'credit', 'pick_ok'],
  exp1B1b2: ['pick_ok', 'credit', 'pick_ok'],
  exp1B2a: ['pick_ok', 'credit', 'pick_ok'],
  exp1B2b: ['credit', 'credit', 'pick_ok'],
  exp1B2c: ['credit', 'pick_ok', 'credit', 'pick_ok'],
  exp1B2d: ['credit', 'credit', 'pick_ok'],
  exp1B2e1: ['pick_ok', 'credit', 'pick_ok'],
  exp1B2e2: ['credit', 'credit', 'pick_ok'],
  exp1B2e3: ['credit', 'credit', 'pick_ok'],
  exp1B3a: ['pick_ok', 'credit', 'credit'],
  exp1B3b: ['pick_ok', 'pick_ok', 'pick_ok'],
  exp1B4: ['pick_ok', 'line_note', 'credit', 'credit', 'pick_ok'],
  exp1B5: ['pick_ok', 'pick_ok', 'pick_ok'],
};

/** The recipe he orders: the clean card of the question. */
function recipeAct(ctx: QuestionCtx, q: Q): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

/**
 * A similar question solved alone: a limit is written as the engine confirms
 * it (its body, its rewritten form, its value), a value line from the node's
 * own form and value; the other lines are his work, written by hand below.
 */
const SIMILAR_LINES: Record<string, string[]> = {
  'mA1c.sim_same': ['e^(-x)=(e^(-x)+x-1)+1-x≥0+1-x=1-x'],
  'mA1c.sim_twist': ['e^(x-1)=(e^(x-1)-x)+x≥0+x=x'],
  'mB1a.sim_same': ['(e^(-x)-1)/(e^(-x)+1)=(1-e^x)/(1+e^x)=-((e^x-1)/(e^x+1))'],
  'mB1a.sim_twist': [
    '-x(e^(-x)+1)/(e^(-x)-1)=-x(1+e^x)/(1-e^x)=x(e^x+1)/(e^x-1)',
  ],
  'mB2a.sim_same': ['(e^x-1+4)/(e^x-1)-x=1+4/(e^x-1)-x=1-x+4/(e^x-1)'],
  'mB2a.sim_twist': ['(2(e^x-1)+3)/(e^x-1)+x=2+3/(e^x-1)+x=2+x+3/(e^x-1)'],
  'mB2c.sim_same': [
    '(e^x+3)/(e^x-1)-x+x-1=(e^x+3)/(e^x-1)-1=4/(e^x-1)',
    '4/(e^x-1)≤4/x',
  ],
  'mB2c.sim_twist': ['e^x/(e^x-1)-1=1/(e^x-1)', '1/(e^x-1)≤1/x'],
  'mB2e3.sim_same': [
    '(e^x+3)/(e^x-1)-x+x+3=(e^x+3)/(e^x-1)+3=4e^x/(e^x-1)',
    '4e^x/(e^x-1)<0',
  ],
  'mB2e3.sim_twist': [
    '(2e^x+1)/(e^x-1)+x-x+1=(2e^x+1)/(e^x-1)+1=3e^x/(e^x-1)',
    '3e^x/(e^x-1)<0',
  ],
  'mB3a.sim_same': [
    'e^x',
    '(e^x(e^x-1)-(e^x+3)e^x)/(e^x-1)^2-1=-4e^x/(e^x-1)^2-1=-(e^x+1)^2/(e^x-1)^2',
  ],
  'mB3a.sim_twist': [
    'e^x',
    '(2e^x(e^x-1)-(2e^x+1)e^x)/(e^x-1)^2+1=-3e^x/(e^x-1)^2+1=(e^(2x)-5e^x+1)/(e^x-1)^2',
  ],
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
    const p = parseExpression(signs.g, { variables: ['x'] });
    const at = (b: string) =>
      p.ok ? evaluateReal(p.ast, { x: Number(b.replace(',', '.')) }) : NaN;
    // One line for both signs, as on the copy: h(hi) < 0 < h(lo).
    expect(at(lo) > 0 && at(hi) < 0).toBe(true);
    return [`h(${hi})<0<h(${lo})`, `${lo}<α<${hi}`];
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
      const road = roadView(toRecipe.ctx, toRecipe.state);
      expect(road.steps.map(s => s.status)).toEqual(
        road.steps.map(() => 'done'),
      );
      // Then the recipe and the similar questions, alone.
      const sims = similarsOf(ctx, q);
      expect(sims).toHaveLength(q === 'exp1B3b' || q === 'exp1B5' ? 0 : 2);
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
      // No AI on the way.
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
  /** The x the board names for a claim false somewhere (its own line). */
  const tryX = (q: Q, before: number, raw: string): string | undefined => {
    const r = playOut(q, [...STEPS[q]().slice(0, before), line(raw)]);
    const n = r.out.reply.find(
      x =>
        x.kind === 'note' &&
        x.note.kind === 'neutral' &&
        x.note.code === 'rel_try_x',
    );
    return n && n.kind === 'note' && 'line' in n.note
      ? (n.note as { line?: string }).line
      : undefined;
  };

  it('A.1.a: the sign of −x at −∞, the wrong point, «+∞ − ∞» taken as 0, −x taken as the winner, eˣ/x → 0', () => {
    expect(slipAt('exp1A1a1', 1, 'lim(x→-∞)(e^x-x-1)=-∞')).toEqual(
      named('inf_sign'),
    );
    expect(slipAt('exp1A1a1', 1, 'lim(x→+∞)(e^x-x-1)=+∞')).toEqual(
      named('lim_wrong_point'),
    );
    expect(slipAt('exp1A1a2', 0, 'lim(x→+∞)(e^x-x-1)=0')).toEqual(
      named('fi_as_value'),
    );
    expect(slipAt('exp1A1a2', 1, '-∞')).toEqual(named('dominant_term_wrong'));
    expect(slipAt('exp1A1a2', 1, 'lim(x→+∞)e^x/x=0')).toEqual(
      named('exp_over_x_zero'),
    );
  });

  it('A.1.b: e⁰ taken as 0', () => {
    expect(slipAt('exp1A1b', 1, '0-0-1=-1')).toEqual(named('exp_zero_is_zero'));
  });

  it('A.1.c: the strict «>» caught at x = 0, the reversed claim at x = 1', () => {
    expect(slipAt('exp1A1c', 1, 'e^x>x+1')).toEqual(
      named('ineq_false_somewhere'),
    );
    expect(tryX('exp1A1c', 1, 'e^x>x+1')).toBe('x=0');
    expect(slipAt('exp1A1c', 1, 'e^x≤x+1')).toEqual(
      named('ineq_false_somewhere'),
    );
    expect(tryX('exp1A1c', 1, 'e^x≤x+1')).toBe('x=1');
  });

  it('B.1.a: e⁻ˣ read as −eˣ, one part multiplied, x not replaced in −x', () => {
    expect(slipAt('exp1B1a', 1, '(e^x-1)/(e^x+1)+x')).toEqual(
      named('exp_negative_sign'),
    );
    expect(slipAt('exp1B1a', 1, '(1+e^x)/(e^(-x)-1)+x')).toEqual(
      named('multiplies_one_part'),
    );
    expect(slipAt('exp1B1a', 1, '(e^(-x)+1)/(e^(-x)-1)-x')).toEqual(
      named('x_not_replaced'),
    );
  });

  it('B.1.b: the sign of eˣ − 1 near 0 swapped, the other side written', () => {
    expect(slipAt('exp1B1b1', 1, 'lim(x→0⁻)f(x)=+∞')).toEqual(
      named('inf_sign'),
    );
    expect(slipAt('exp1B1b1', 1, 'lim(x→0⁺)f(x)=-∞')).toEqual(
      named('lim_wrong_point'),
    );
    expect(slipAt('exp1B1b2', 1, 'lim(x→0⁺)f(x)=-∞')).toEqual(
      named('inf_sign'),
    );
  });

  it('B.2.a and B.2.b: the remainder 1, the fraction alone (1), the wrong infinity', () => {
    expect(slipAt('exp1B2a', 1, '1-x+1/(e^x-1)')).toEqual(
      named('remainder_wrong'),
    );
    expect(slipAt('exp1B2b', 1, '1')).toEqual(named('term_dropped'));
    expect(slipAt('exp1B2b', 1, '+∞')).toEqual(named('inf_sign'));
  });

  it('B.2.c: the inverses kept in order, caught at x = 1', () => {
    expect(slipAt('exp1B2c', 2, '2/(e^x-1)≥2/x')).toEqual(
      named('ineq_false_somewhere'),
    );
    expect(tryX('exp1B2c', 2, '2/(e^x-1)≥2/x')).toBe('x=1');
  });

  it('B.2.d and B.2.e: Δ without its +1 and Δ′ by an axial symmetry are never credited', () => {
    const delta = playOut('exp1B2d', [line('lim(x→+∞)(f(x)+x)=1')]);
    expect(delta.out.reason).not.toBe('credit');
    const delta2 = playOut('exp1B2e2', [line('lim(x→-∞)(f(x)-(x+1))=+∞')]);
    expect(delta2.out.reason).not.toBe('credit');
    expect(slipAt('exp1B2e1', 1, 'lim(x→-∞)f(x)=-∞')).toEqual(
      named('inf_sign'),
    );
  });

  it('B.2.e: the side kept by the symmetry, caught at x = −1; a large sign', () => {
    expect(slipAt('exp1B2e3', 1, '2e^x/(e^x-1)>0')).toEqual(
      named('ineq_false_somewhere'),
    );
    expect(tryX('exp1B2e3', 1, '2e^x/(e^x-1)>0')).toBe('x=-1');
    expect(slipAt('exp1B2e3', 1, '2e^x/(e^x-1)≤0')).toEqual(
      named('strict_needed'),
    );
  });

  it('B.3.a: the derivative of −x dropped or signed +1, a plus in the rule, the denominator not squared', () => {
    expect(slipAt('exp1B3a', 2, '-2e^x/(e^x-1)^2')).toEqual(
      named('linear_term_dropped'),
    );
    expect(slipAt('exp1B3a', 2, '-2e^x/(e^x-1)^2+1')).toEqual(
      named('linear_term_sign'),
    );
    expect(slipAt('exp1B3a', 2, '2e^(2x)/(e^x-1)^2-1')).toEqual(
      named('quotient_sign'),
    );
    expect(slipAt('exp1B3a', 2, '-2e^x/(e^x-1)-1')).toEqual(
      named('den_not_squared'),
    );
  });

  it('B.4: f taken as increasing is not credited; one step off is named; to 10⁻¹ is too wide', () => {
    const a = alphaBounds('exp1B4', 'f');
    const wrongSign = playOut('exp1B4', [
      ...STEPS.exp1B4().slice(0, 1),
      line(`f(${a.lo})<0`),
    ]);
    expect(wrongSign.out.reason).not.toBe('credit');
    expect(slipAt('exp1B4', 3, '1,53<α<1,54')).toEqual(named('alpha_outside'));
    expect(slipAt('exp1B4', 3, '1,55<α<1,56')).toEqual(named('alpha_outside'));
    const wide = playOut('exp1B4', [
      ...STEPS.exp1B4().slice(0, 3),
      line('1,5<α<1,6'),
    ]);
    expect(wide.out.reason).toBe('line_note');
  });

  it('a wrong card is answered with its trap, and counts as a pick error', () => {
    const r = playOut('exp1B5', [pick('k_axis')]);
    expect(r.out.reason).not.toBe('pick_ok');
    expect(r.out.reply).toContainEqual(
      expect.objectContaining({ kind: 'feedback', tone: 'warning' }),
    );
  });
});

describe(`${ID}: «ما نعرفش» to the third level, then the solution`, () => {
  it.each([
    ['exp1A1a2', 0],
    ['exp1A1c', 1],
    ['exp1B1a', 0],
    ['exp1B2c', 2],
    ['exp1B3a', 2],
    ['exp1B4', 1],
    ['exp1B5', 0],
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
