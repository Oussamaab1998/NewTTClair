/**
 * bac2022p-ex4 on the board, every question with no AI (docs/NEW_EXERCISE.md,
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
 * Helpers: src/hybrid/conductor/playKit.ts. Models: bac2025p-ex4.play.test.ts, bac2024c-ex4.play.test.ts (proof chain).
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import type { Graph, GraphNode } from '../../method/graph';
import { limitReveal } from '../../method/limitLine';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import type { ProofAct } from '../../proof/state';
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

const ID = 'bac2022p-ex4';
const entry = CATALOG.find(e => e.id === ID)!;

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'b22p4A1a',
  'b22p4A1b',
  'b22p4A2a',
  'b22p4A2b',
  'b22p4A2c',
  'b22p4A3',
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
const goalOf = (q: Q, frame: string, id: string): string =>
  nodeOf(q, frame, id).expr!.goals[0]!;

/** He looks at the plot of (C) (the extra after the last card). */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};

/** An act on the proof chain of a frame (C1). */
const proof = (a: ProofAct): StudentAct => ({ kind: 'proof', act: a });
const claim = (step: string, card: string): StudentAct =>
  proof({ t: 'claim_pick', step, card });
const reasons = (step: string, refs: string[]): StudentAct =>
  proof({ t: 'reasons', step, refs });
const proofRun = (n: number): string[] => [
  ...Array<string>(n - 1).fill('proof_ok'),
  'proof_done',
];

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  b22p4A1a: () => [pick('k_ok'), line(limitLine('b22p4A1a', 'limit')), pick('k_hor')],
  b22p4A1b: () => [pick('k_pos'), line(limitLine('b22p4A1b', 'limit')), pick('k_vertical')],
  b22p4A2a: () => [
    pick('k_right'),
    line(goalOf('b22p4A2a', 'c_inner', 'inner_d')),
    // The « given » line: the rule −v′/v² first, then f′(x).
    line(`-(1/x)/(ln(x))^2=${goalOf('b22p4A2a', 'c_derive', 'deriv')}`),
  ],
  b22p4A2b: () => [pick('k_neg'), pick('k_ok'), pick('k_down')],
  // The plot of (C) comes after the last card: he looks, then goes on.
  b22p4A2c: () => [pick('k_ok'), pick('k_ok'), pick('k_ok'), SEEN],
  b22p4A3: () => [
    pick('k_dec'),
    pick('k_ok'),
    claim('s1', 's1_ok'),
    reasons('s1', ['an.continuite-usuelles']),
    claim('s2', 's2_ok'),
    reasons('s2', ['q:2.b', 'an.somme-monotones']),
    claim('s3', 's3_ok'),
    reasons('s3', ['step:s1', 'step:s2', 'an.bijection', 'q:1']),
    claim('s4', 's4_ok'),
    reasons('s4', ['an.ln-proprietes']),
    claim('s5', 's5_ok'),
    reasons('s5', ['step:s2', 'step:s4', 'an.monotone-ordre']),
  ],
};

const REASONS: Record<Q, string[]> = {
  b22p4A1a: ['pick_ok', 'credit', 'pick_ok'],
  b22p4A1b: ['pick_ok', 'credit', 'pick_ok'],
  b22p4A2a: ['pick_ok', 'credit', 'credit'],
  b22p4A2b: ['pick_ok', 'pick_ok', 'pick_ok'],
  b22p4A2c: ['pick_ok', 'pick_ok', 'pick_ok', 'component_result'],
  b22p4A3: ['pick_ok', 'pick_ok', ...proofRun(10)],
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
  'mb22p4A2a.sim_same': ['1/x', '-2(1/x)/(ln(x))^2=-2/(x*ln(x)^2)'],
  'mb22p4A2a.sim_twist': ['1/x', '-(1/x)/(1+ln(x))^2=-1/(x*(1+ln(x))^2)'],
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
  // He looked at the plot of (C): no AI call.
  'component_result',
  'proof_ok',
  'proof_done',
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
        q === 'b22p4A2b' || q === 'b22p4A2c' || q === 'b22p4A3' ? 0 : 2,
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

  it('1 (+∞): the infinity of ln x copied', () => {
    expect(slipAt('b22p4A1a', 1, 'lim(x→+∞)(1/ln(x))=+∞')).toEqual(
      named('b22p4_ln_inf_kept'),
    );
  });

  it("2.a: the minus forgotten, the derivative of ln x forgotten, the square forgotten", () => {
    expect(slipAt('b22p4A2a', 2, '1/(x*ln(x)^2)')).toEqual(named('b22p4_inverse_sign'));
    expect(slipAt('b22p4A2a', 2, '-1/(ln(x))^2')).toEqual(named('b22p4_inner_forgotten'));
    expect(slipAt('b22p4A2a', 2, '-1/(x*ln(x))')).toEqual(named('den_not_squared'));
  });
});
