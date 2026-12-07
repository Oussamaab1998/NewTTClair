/**
 * bac2023p-ex4 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * similar questions), a few typical wrong lines named, and every node of a
 * question's graph named in its own words.
 *
 * Every expected value comes from the engine, never typed by hand: a limit's
 * value and rewritten form are the graph's (checked by the limit engine when
 * it is built, read back with `limitReveal`), and f′(x) is the derivative
 * node's goal (checked against the numeric derivative when it is built). The
 * other parts of a line are his work (the steps of a calculation), ending on
 * the graph's goal.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: bac2025p-ex4.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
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
import type { ActOut } from './types';

const ID = 'bac2023p-ex4';
const entry = CATALOG.find(e => e.id === ID)!;

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'b23p4A1a',
  'b23p4A1b',
  'b23p4A2a',
  'b23p4A2b',
  'b23p4A3a',
  'b23p4A3b',
  'b23p4A4a',
  'b23p4A4b',
  'b23p4A5b',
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

/** The limit line the engine confirmed for a limit node. */
const limitLine = (q: Q, id: string): string =>
  limitReveal(nodeOf(q, 'c_limit', id).limit!);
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

/** He looks at the plot of ξ and T (the extra after the last card). */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  // ln x = 2 ln √x is his work; the line ends on the graph's goal.
  b23p4A1a: () => [
    pick('k_lim'),
    line(`sqrt(x)*(1-2ln(sqrt(x)))=${goalOf('b23p4A1a', 'c_rewrite', 'rewrite_line')}`),
    pick('k_ok'),
  ],
  b23p4A1b: () => [
    line(rewriteLine('b23p4A1b')),
    line(limitValue('b23p4A1b')),
    pick('k_half'),
  ],
  b23p4A2a: () => [pick('k_ok'), line(limitLine('b23p4A2a', 'limit')), pick('k_next')],
  b23p4A2b: () => [
    pick('k_dir'),
    line(`(1-2ln(sqrt(x)))/sqrt(x)=${goalOf('b23p4A2b', 'c_rewrite', 'rewrite_line')}`),
    pick('k_ok'),
  ],
  b23p4A3a: () => [
    pick('k_right'),
    line(goalOf('b23p4A3a', 'c_inner', 'inner_d')),
    // The product rule written out first, then f′(x).
    line(
      `(1/(2sqrt(x)))*(1-ln(x))+sqrt(x)*(-1/x)=${goalOf('b23p4A3a', 'c_derive', 'deriv')}`,
    ),
  ],
  b23p4A3b: () => [pick('k_change'), pick('k_ok'), pick('k_ok'), pick('k_ok')],
  // f(e) = 0 and f′(e) = −(1 + 1)/(2√e) put in the formula, then T.
  b23p4A4a: () => [
    pick('k_ok'),
    line(`-(1+1)/(2sqrt(e))*(x-e)+sqrt(e)*0=${goalOf('b23p4A4a', 'c_rewrite', 'rewrite_line')}`),
    pick('k_ok'),
  ],
  b23p4A4b: () => [pick('k_ok'), pick('k_ok'), pick('k_ok')],
  // The plot of ξ with T comes after the last card: he looks, then goes on.
  b23p4A5b: () => [pick('k_ok'), pick('k_ok'), pick('k_ok'), SEEN],
};

const REASONS: Record<Q, string[]> = {
  b23p4A1a: ['pick_ok', 'credit', 'pick_ok'],
  b23p4A1b: ['credit', 'credit', 'pick_ok'],
  b23p4A2a: ['pick_ok', 'credit', 'pick_ok'],
  b23p4A2b: ['pick_ok', 'credit', 'pick_ok'],
  b23p4A3a: ['pick_ok', 'credit', 'credit'],
  b23p4A3b: ['pick_ok', 'pick_ok', 'pick_ok', 'pick_ok'],
  b23p4A4a: ['pick_ok', 'credit', 'pick_ok'],
  b23p4A4b: ['pick_ok', 'pick_ok', 'pick_ok'],
  b23p4A5b: ['pick_ok', 'pick_ok', 'pick_ok', 'component_result'],
};

function recipeAct(ctx: QuestionCtx, q: Q): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

/** Similar questions whose lines are his work (a rewriting, a derivative's calculation). */
const SIMILAR_LINES: Record<string, string[]> = {
  'mb23p4A1a.sim_same': ['sqrt(x)*(2-2ln(sqrt(x)))=2sqrt(x)-2sqrt(x)ln(sqrt(x))'],
  'mb23p4A1a.sim_twist': ['sqrt(x)*(2ln(sqrt(x))+3)=2sqrt(x)ln(sqrt(x))+3sqrt(x)'],
  'mb23p4A2b.sim_same': ['(2-2ln(sqrt(x)))/sqrt(x)=2/sqrt(x)-2ln(sqrt(x))/sqrt(x)'],
  'mb23p4A2b.sim_twist': ['(2ln(sqrt(x))+1)/sqrt(x)=2ln(sqrt(x))/sqrt(x)+1/sqrt(x)'],
  'mb23p4A3a.sim_same': [
    '-1/x',
    '(1/(2sqrt(x)))*(2-ln(x))+sqrt(x)*(-1/x)=-ln(x)/(2sqrt(x))',
  ],
  'mb23p4A3a.sim_twist': [
    '1/x',
    '(1/(2sqrt(x)))*(ln(x)+1)+sqrt(x)*(1/x)=(ln(x)+3)/(2sqrt(x))',
  ],
  'mb23p4A4a.sim_same': ['-2/(2e)*(x-e^2)+e*0=-(x-e^2)/e'],
  'mb23p4A4a.sim_twist': ['(1+1)/(2sqrt(e))*(x-e)+sqrt(e)*0=(x-e)/sqrt(e)'],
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
  // He looked at the plot of ξ: no AI call.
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
      expect(sims).toHaveLength(
        q === 'b23p4A3b' || q === 'b23p4A4b' || q === 'b23p4A5b' ? 0 : 2,
      );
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

  it('A.1.a: ln √x taken as ln x (the 2 kept)', () => {
    expect(slipAt('b23p4A1a', 1, 'sqrt(x)-2sqrt(x)ln(x)')).toEqual(
      named('b23p4_ln_sqrt_double'),
    );
  });

  it("A.3.a: (1 − ln x)′ written +1/x, then f′ with that sign", () => {
    expect(slipAt('b23p4A3a', 1, '1/x')).toEqual(named('b23p4_v_sign'));
    expect(slipAt('b23p4A3a', 2, '(3-ln(x))/(2sqrt(x))')).toEqual(
      named('b23p4_v_sign'),
    );
  });

  it('A.4.a: the slope of T with the wrong sign', () => {
    expect(slipAt('b23p4A4a', 1, '(x-e)/sqrt(e)')).toEqual(named('tangent_sign'));
  });
});
