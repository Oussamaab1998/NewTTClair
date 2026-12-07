/**
 * bac2026p-ex4 on the board, every question with no AI (docs/NEW_EXERCISE.md,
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
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 4s-m-exp-ex1.play.test.ts.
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

const ID = 'bac2026p-ex4';
const entry = CATALOG.find(e => e.id === ID)!;

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'b26p4_1a',
  'b26p4_1b1',
  'b26p4_1b2',
  'b26p4_2a1',
  'b26p4_2a2',
  'b26p4_2b',
] as const;
type Q = (typeof QUESTIONS)[number];

const methodOf = (q: string): string => `m${q.slice('b26p4_'.length)}`;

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

/** He looks at the plot of Γ (the extra after the last card). */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  b26p4_1a: () => [pick('k_no_fi'), line(limitLine('b26p4_1a', 'limit')), pick('k_hasym')],
  b26p4_1b1: () => [pick('k_no_fi'), line(limitLine('b26p4_1b1', 'limit')), pick('k_big')],
  b26p4_1b2: () => [
    line(rewriteLine('b26p4_1b2')),
    line(limitValue('b26p4_1b2')),
    pick('k_branch'),
  ],
  b26p4_2a1: () => [
    pick('k_sqrt'),
    line(goalOf('b26p4_2a1', 'c_inner', 'inner_d')),
    // The « given » line: the substitution in the rule first, then f′(x).
    line(
      `(0+e^x)/(2sqrt(1+e^x))=${goalOf('b26p4_2a1', 'c_derive', 'deriv')}`,
    ),
  ],
  b26p4_2a2: () => [pick('k_pos'), pick('k_ends'), pick('k_table')],
  // The plot of Γ comes after the last card: he looks, then goes on.
  b26p4_2b: () => [
    pick('k_left'),
    pick('k_up'),
    pick('k_curve'),
    SEEN,
  ],
};

const REASONS: Record<Q, string[]> = {
  b26p4_1a: ['pick_ok', 'credit', 'pick_ok'],
  b26p4_1b1: ['pick_ok', 'credit', 'pick_ok'],
  b26p4_1b2: ['credit', 'credit', 'pick_ok'],
  b26p4_2a1: ['pick_ok', 'credit', 'credit'],
  b26p4_2a2: ['pick_ok', 'pick_ok', 'pick_ok'],
  b26p4_2b: ['pick_ok', 'pick_ok', 'pick_ok', 'component_result'],
};

function recipeAct(ctx: QuestionCtx, q: Q): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

/** Similar questions whose lines are his work (a derivative's calculation). */
const SIMILAR_LINES: Record<string, string[]> = {
  'm2a1.sim_same': ['e^x', '(0+e^x)/(2sqrt(4+e^x))=e^x/(2sqrt(4+e^x))'],
  'm2a1.sim_twist': [
    '2e^(2x)',
    '2e^(2x)/(2sqrt(1+e^(2x)))=e^(2x)/sqrt(1+e^(2x))',
  ],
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
  // He looked at the plot of Γ: no AI call.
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
        q === 'b26p4_2a2' || q === 'b26p4_2b' ? 0 : 2,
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

  it('1.a: the 1 under the root forgotten (limit 0)', () => {
    expect(slipAt('b26p4_1a', 1, 'lim(x→-∞)sqrt(1+e^x)=0')).toEqual(
      named('b26p4_root_of_zero'),
    );
  });

  it('1.b: √(eˣ) taken as eˣ, and the ratio taken as 0 or 1', () => {
    expect(
      // The engine's rewriting with e^(x/2) taken as e^x, written alone. After
      // «lim f(x)/x =» the judge sees the same limit (+∞) first: a note.
      slipAt(
        'b26p4_1b2',
        0,
        rewriteLine('b26p4_1b2')
          .slice(rewriteLine('b26p4_1b2').indexOf('=') + 1)
          .replace('e^(x/2)', 'e^x'),
      ),
    ).toEqual(named('b26p4_root_exp_half'));
    expect(slipAt('b26p4_1b2', 1, 'lim(x→+∞)f(x)/x=0')).toEqual(
      named('b26p4_ratio_zero'),
    );
  });

  it("2.a: f′ without the 2, without u′, and u′ keeping the constant", () => {
    expect(slipAt('b26p4_2a1', 1, '1+e^x')).toEqual(
      named('constant_derivative_kept'),
    );
    expect(slipAt('b26p4_2a1', 2, 'e^x/sqrt(1+e^x)')).toEqual(
      named('b26p4_sqrt_two_forgotten'),
    );
    expect(slipAt('b26p4_2a1', 2, '1/(2sqrt(1+e^x))')).toEqual(
      named('b26p4_chain_forgotten'),
    );
  });
});
