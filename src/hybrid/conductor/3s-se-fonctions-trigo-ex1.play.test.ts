/**
 * 3s-se-fonctions-trigo-ex1 on the board, every question with no AI
 * (docs/NEW_EXERCISE.md, stage 4): the right picks and lines to the end
 * (trip, steps, recipe, the two similar questions), the plan's typical wrong
 * lines named, «ما نعرفش» to the third level, and every node of a question's
 * graph named in its own words.
 *
 * Every expected value comes from the engine, never typed by hand: a limit
 * line is the one the limit engine confirmed for its node (`limitReveal`),
 * the top values are the graph's (its form and its value), the equivalences
 * end on the graph's goals, an expression line ends on its node's first goal.
 * The other parts of a line are his work (the steps of a calculation).
 *
 * Helpers: src/hybrid/conductor/playKit.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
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

const ID = '3s-se-fonctions-trigo-ex1';
const entry = CATALOG.find(e => e.id === ID)!;

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'tr1a1',
  'tr1a2a',
  'tr1a2b',
  'tr1a3a',
  'tr1a3b',
  'tr1a4a',
  'tr1a4b',
  'tr1a5a',
  'tr1a5b',
  'tr1a6',
  'tr1b1',
  'tr1b2a1',
  'tr1b2a2',
  'tr1b2b',
  'tr1b3a',
  'tr1b3b',
] as const;
type Q = (typeof QUESTIONS)[number];

const methodOf = (q: string): string => `m${q}`;

/** He has looked at the curve the board shows after a card (its extras frame). */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};

function graphAt(ctx: QuestionCtx, frameId: string): Graph {
  const a = ctx.loaded.answers.get(stepKey.main(ctx.questionId, frameId)) as
    | ResolvedAnswer
    | undefined;
  if (a?.kind !== 'method' || !('graph' in a)) {
    throw new Error(`${ctx.questionId}/${frameId} has no graph`);
  }
  return a.graph;
}

/** A node of a question's graph (the graph of its line or card frame). */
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
/** The first goal of an expression node (the form the question prints). */
const goalOf = (q: Q, frame: string, id: string): string =>
  nodeOf(q, frame, id).expr!.goals[0]!;
/** A value line: the node's own form, then the engine's value. */
const valueLine = (q: Q, frame: string, id: string): string => {
  const n = nodeOf(q, frame, id);
  return `${n.forms[0]}=${fractionToPlain(n.value)}`;
};
/** An equivalence line from the graph's start to its first goal. */
const equivLine = (q: Q): string => {
  const spec = nodeOf(q, 'c_solve', 'equiv').relation as unknown as {
    start: string;
    goals: string[];
  };
  return `${spec.start}⇔${spec.goals[0]}`;
};

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  tr1a1: () => [
    pick('k_formula'),
    line(
      `2cos(2x-π/3)=2(cos(2x)*1/2+sin(2x)*sqrt(3)/2)=${goalOf('tr1a1', 'c_rewrite', 'rewrite_line')}`,
    ),
    pick('k_all'),
  ],
  tr1a2a: () => [
    pick('k_period'),
    line(
      `2cos(2(x+π)-π/3)=2cos(2x-π/3+2π)=${goalOf('tr1a2a', 'c_rewrite', 'rewrite_line')}`,
    ),
    pick('k_pi'),
  ],
  tr1a2b: () => [
    pick('k_sym'),
    line(
      `2cos(2(π/3-x)-π/3)=2cos(π/3-2x)=${goalOf('tr1a2b', 'c_rewrite', 'rewrite_line')}`,
    ),
    pick('k_axis'),
  ],
  tr1a3a: () => [
    pick('k_chain'),
    line(goalOf('tr1a3a', 'c_inner', 'inner_d')),
    line(`2*(-2sin(2x-π/3))=${goalOf('tr1a3a', 'c_derive', 'deriv')}`),
  ],
  tr1a3b: () => [
    pick('k_sign'),
    line(valueLine('tr1a3b', 'c_top', 'top')),
    pick('k_ends'),
    pick('k_table'),
  ],
  tr1a4a: () => [pick('k_cos'), line(equivLine('tr1a4a')), pick('k_sol')],
  tr1a4b: () => [pick('k_u'), line(equivLine('tr1a4b')), pick('k_sol')],
  tr1a5a: () => [
    line('-4sin(-π/3)=2sqrt(3)'),
    line(valueLine('tr1a5a', 'c_value', 'value')),
    line(`2sqrt(3)(x-0)+1=${goalOf('tr1a5a', 'c_line', 'line')}`),
  ],
  tr1a5b: () => [pick('k_rate'), line(limitLine('tr1a5b')), pick('k_fp')],
  // The curve on [−π, 2π] comes after the last card: he looks, then goes on.
  tr1a6: () => [pick('k_pts'), pick('k_axis'), pick('k_pi'), SEEN],
  tr1b1: () => [
    pick('k_sum'),
    line(goalOf('tr1b1', 'c_inner', 'inner_d')),
    line(`1+tan(x)^2-1=${goalOf('tr1b1', 'c_derive', 'deriv')}`),
  ],
  tr1b2a1: () => [pick('k_terms'), line(limitLine('tr1b2a1')), pick('k_vert')],
  tr1b2a2: () => [
    pick('k_pos'),
    line(valueLine('tr1b2a2', 'c_top', 'top')),
    pick('k_ends'),
    pick('k_up'),
  ],
  tr1b2b: () => [
    pick('k_diff'),
    line('tan(x)=tan(x)-x+x≥0+x=x'),
    pick('k_all'),
  ],
  tr1b3a: () => [
    line('1+tan(0)^2=1'),
    line(valueLine('tr1b3a', 'c_value', 'value')),
    line(`1(x-0)+0=${goalOf('tr1b3a', 'c_line', 'line')}`),
  ],
  tr1b3b: () => [
    pick('k_odd'),
    line('tan(x)-x=-(tan(-x)-(-x))≤0'),
    pick('k_cross'),
    SEEN,
  ],
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS: Record<Q, string[]> = {
  tr1a1: ['pick_ok', 'credit', 'pick_ok'],
  tr1a2a: ['pick_ok', 'credit', 'pick_ok'],
  tr1a2b: ['pick_ok', 'credit', 'pick_ok'],
  tr1a3a: ['pick_ok', 'credit', 'credit'],
  tr1a3b: ['pick_ok', 'credit', 'pick_ok', 'pick_ok'],
  tr1a4a: ['pick_ok', 'credit', 'pick_ok'],
  tr1a4b: ['pick_ok', 'credit', 'pick_ok'],
  tr1a5a: ['credit', 'credit', 'credit'],
  tr1a5b: ['pick_ok', 'credit', 'pick_ok'],
  tr1a6: ['pick_ok', 'pick_ok', 'pick_ok', 'component_result'],
  tr1b1: ['pick_ok', 'credit', 'credit'],
  tr1b2a1: ['pick_ok', 'credit', 'pick_ok'],
  tr1b2a2: ['pick_ok', 'credit', 'pick_ok', 'pick_ok'],
  tr1b2b: ['pick_ok', 'credit', 'pick_ok'],
  tr1b3a: ['credit', 'credit', 'credit'],
  tr1b3b: ['pick_ok', 'credit', 'pick_ok', 'component_result'],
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
 * it, a value line from the node's own form and value; the other lines are
 * his work, written by hand below.
 */
const SIMILAR_LINES: Record<string, string[]> = {
  'mtr1a1.sim_same': ['2cos(2x+π/3)=2(cos(2x)*1/2-sin(2x)*sqrt(3)/2)=cos(2x)-sqrt(3)*sin(2x)'],
  'mtr1a1.sim_twist': ['2cos(x-π/6)=2(cos(x)*sqrt(3)/2+sin(x)*1/2)=sqrt(3)*cos(x)+sin(x)'],
  'mtr1a2a.sim_same': ['3cos(4(x+π/2)+π/6)=3cos(4x+π/6+2π)=3cos(4x+π/6)'],
  'mtr1a2a.sim_twist': ['sin(3(x+2π/3))+1=sin(3x+2π)+1=sin(3x)+1'],
  'mtr1a2b.sim_same': ['2cos(2(π/2-x)-π/2)=2cos(π/2-2x)=2cos(2x-π/2)'],
  'mtr1a2b.sim_twist': ['3cos((π/2-x)-π/4)=3cos(π/4-x)=3cos(x-π/4)'],
  'mtr1a3a.sim_same': ['4', '3*(-4sin(4x+π/6))=-12sin(4x+π/6)'],
  'mtr1a3a.sim_twist': ['3', '5*3cos(3x-π/4)=15cos(3x-π/4)'],
  'mtr1a3b.sim_same': ['2cos(2*π/4-π/2)=2'],
  'mtr1a3b.sim_twist': ['3cos(-π/4+π/4)=3'],
  'mtr1a4a.sim_same': ['2cos(2x+π/4)=sqrt(2)⇔cos(2x+π/4)=sqrt(2)/2'],
  'mtr1a4a.sim_twist': ['4cos(x-π/6)=-2⇔cos(x-π/6)=-1/2'],
  'mtr1a4b.sim_same': ['2cos(x-π/4)≥sqrt(2)⇔cos(x-π/4)≥sqrt(2)/2'],
  'mtr1a4b.sim_twist': ['4cos(2x)≤-2⇔cos(2x)≤-1/2'],
  'mtr1a5a.sim_same': ['2cos(0)=2', '2sin(0)+3=3', '2(x-0)+3=2x+3'],
  'mtr1a5a.sim_twist': ['-2sin(π/3)=-sqrt(3)', '2cos(π/3)=1', '-sqrt(3)(x-0)+1=-sqrt(3)x+1'],
  'mtr1a6.sim_same': ['2cos(2*π/4-π/2)=2'],
  'mtr1a6.sim_twist': ['3sin(π/2)=3'],
  'mtr1b1.sim_same': ['1+tan(x)^2', '1+tan(x)^2-2=tan(x)^2-1'],
  'mtr1b1.sim_twist': ['1+tan(x)^2', '1+tan(x)^2+1=2+tan(x)^2'],
  'mtr1b2a2.sim_same': ['tan(0)+0=0'],
  'mtr1b2a2.sim_twist': ['tan(π/4)-π/4+π/4=1'],
  'mtr1b2b.sim_same': ['sin(x)=sin(x)-x+x≤0+x=x'],
  'mtr1b2b.sim_twist': ['tan(x)=tan(x)-2x+1+2x-1≥0+2x-1=2x-1'],
  'mtr1b3a.sim_same': ['cos(0)=1', 'sin(0)=0', '1(x-0)+0=x'],
  'mtr1b3a.sim_twist': ['1+tan(0)^2=1', 'tan(0)+1=1', '1(x-0)+1=x+1'],
  'mtr1b3b.sim_same': ['sin(x)-x=-(sin(-x)-(-x))≥0'],
  'mtr1b3b.sim_twist': ['tan(x)-x-x^3/3=-(tan(-x)-(-x)-(-x)^3/3)≤0'],
};

function similarLines(ctx: QuestionCtx, frameId: string): string[] {
  const hand = SIMILAR_LINES[frameId];
  if (hand) {
    return hand;
  }
  const g = graphAt(ctx, frameId);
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
      expect(sims).toHaveLength(2);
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
      const named = Object.keys(graph.names ?? {});
      // Value, derivative and tangent nodes are named by the app's own words.
      expect({ q, unknown: named.filter(n => !nodes.includes(n)) }).toEqual({
        q,
        unknown: [],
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

  it('1 and 2.a: the sign of cos(a − b), π shifted only once', () => {
    expect(slipAt('tr1a1', 1, 'cos(2x)-sqrt(3)*sin(2x)')).toEqual(
      named('cos_diff_sign'),
    );
    expect(slipAt('tr1a2a', 1, '2cos(2x+π-π/3)')).toEqual(
      named('period_shift_once'),
    );
  });

  it("3.a: the factor u' forgotten, the minus sign of (cos)' lost", () => {
    expect(slipAt('tr1a3a', 2, '-2sin(2x-π/3)')).toEqual(
      named('chain_factor_missing'),
    );
    expect(slipAt('tr1a3a', 2, '4sin(2x-π/3)')).toEqual(
      named('cos_derivative_sign'),
    );
  });

  it('3.b: the 2 in front of the cosine forgotten', () => {
    expect(slipAt('tr1a3b', 1, 'cos(0)=1').reason).toBe('slip_first');
  });

  it("B.1: the −1 of (−x)' forgotten, (tan)' = tan²", () => {
    expect(slipAt('tr1b1', 2, '1+tan(x)^2')).toEqual(
      named('minus_x_derivative_lost'),
    );
    expect(slipAt('tr1b1', 1, 'tan(x)^2')).toEqual(
      named('tan_derivative_square'),
    );
  });

  it('B.2.a: tan 0 taken as 1', () => {
    expect(slipAt('tr1b2a2', 1, '1')).toEqual(named('g_zero_value'));
  });

  it('a wrong card is answered with its trap, and counts as a pick error', () => {
    const r = playOut('tr1a4a', [pick('k_cos'), line(equivLine('tr1a4a')), pick('k_one')]);
    expect(r.out.reason).not.toBe('pick_ok');
    expect(r.out.reply).toContainEqual(
      expect.objectContaining({ kind: 'feedback', tone: 'warning' }),
    );
  });
});

describe(`${ID}: «ما نعرفش» to the third level, then the solution`, () => {
  it.each([
    ['tr1a1', 1],
    ['tr1a3b', 0],
    ['tr1a4b', 1],
    ['tr1a5a', 0],
    ['tr1b2a1', 1],
    ['tr1b3b', 0],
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
