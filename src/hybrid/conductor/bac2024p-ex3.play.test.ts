/**
 * bac2024p-ex3 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, the proof chain
 * of 3.a, recipe, the similar questions), a few typical wrong lines named, and
 * every node of a question's graph named in its own words.
 *
 * Every expected value comes from the engine, never typed by hand: a limit's
 * value and rewritten form are the graph's (checked by the limit engine when
 * it is built, read back with `limitReveal`), f′(x) and v′(x) are the
 * derivative nodes' goals (checked against the numeric derivative when built),
 * the encadrement's bounds are the relation node's printed bounds, and f(1)
 * is the variation node's top value. The other parts of a line are his work
 * (the steps of a calculation), ending on the graph's goal.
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

const ID = 'bac2024p-ex3';
const entry = CATALOG.find(e => e.id === ID)!;

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'b24p3A1a1',
  'b24p3A1a2',
  'b24p3A1b',
  'b24p3A2',
  'b24p3A3a',
  'b24p3A3b',
  'b24p3A3c',
  'b24p3A4',
] as const;
type Q = (typeof QUESTIONS)[number];

const methodOf = (q: string): string => `m${q}`;
/** An act on the proof chain of a frame (C1). */
const proof = (a: ProofAct): StudentAct => ({ kind: 'proof', act: a });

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

/** The variation node's value of f at 1 (a fraction [p, q]). */
function topValue(): string {
  const v = nodeOf('b24p3A3c', 'c_top', 'top').value as [number, number];
  return v[1] === 1 ? String(v[0]) : `${v[0]}/${v[1]}`;
}

/** f′ at a number, written out (f′(1,3) is not readable on the board). */
const fPrimeAt = (x: string): string => `2/(${x}+1)-ln(${x}+1)`;

/** The bounds of α the encadrement node prints. */
function alphaBounds(): [string, string] {
  const r = nodeOf('b24p3A3a', 'c_signs', 'signs').relation as {
    bounds?: [string, string];
  };
  if (!r?.bounds) {
    throw new Error('no printed bounds');
  }
  return r.bounds;
}

/** 3.a's proof, right: each step's sentence then its reasons (s4, s5 are his lines). */
const A3A_PROOF: StudentAct[] = [
  proof({ t: 'claim_pick', step: 's1', card: 's1_ok' }),
  proof({ t: 'reasons', step: 's1', refs: ['an.continuite-usuelles'] }),
  proof({ t: 'claim_pick', step: 's2', card: 's2_ok' }),
  proof({ t: 'reasons', step: 's2', refs: ['given:tableau'] }),
  proof({ t: 'claim_pick', step: 's3', card: 's3_ok' }),
  proof({
    t: 'reasons',
    step: 's3',
    refs: ['step:s1', 'step:s2', 'an.bijection', 'given:tableau'],
  }),
  proof({
    t: 'reasons',
    step: 's5',
    refs: ['step:s4', 'step:s2', 'an.monotone-ordre'],
  }),
];

/** He looks at the plot of (C) (the extra after the last card). */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  b24p3A1a1: () => [
    line(rewriteLine('b24p3A1a1')),
    line(limitValue('b24p3A1a1')),
    pick('k_wait'),
  ],
  b24p3A1a2: () => [
    line(rewriteLine('b24p3A1a2')),
    line(limitValue('b24p3A1a2')),
    pick('k_para'),
    SEEN,
  ],
  b24p3A1b: () => [
    pick('k_pos'),
    line(limitLine('b24p3A1b', 'limit')),
    pick('k_vertical'),
  ],
  b24p3A2: () => [
    pick('k_right'),
    line(goalOf('b24p3A2', 'c_inner', 'inner_d')),
    // The « given » line: 1 − v′(x) first, then f′(x).
    line(
      `1-(ln(x+1)+(x-1)/(x+1))=1-(x-1)/(x+1)-ln(x+1)=${goalOf('b24p3A2', 'c_derive', 'deriv')}`,
    ),
  ],
  b24p3A3a: () => {
    const [lo, hi] = alphaBounds();
    return [
      line(`${fPrimeAt(hi)}<0<${fPrimeAt(lo)}`),
      line(`${lo}<α<${hi}`),
      ...A3A_PROOF,
    ];
  },
  b24p3A3b: () => [pick('k_dec'), pick('k_alpha'), pick('k_ok')],
  b24p3A3c: () => [
    pick('k_ok'),
    line(`1-(1-1)*ln(1+1)=${topValue()}`),
    pick('k_ok'),
    pick('k_ok'),
  ],
  b24p3A4: () => [pick('k_ok'), pick('k_ok'), pick('k_ok'), SEEN],
};

const REASONS: Record<Q, string[]> = {
  b24p3A1a1: ['credit', 'credit', 'pick_ok'],
  b24p3A1a2: ['credit', 'credit', 'pick_ok', 'component_result'],
  b24p3A1b: ['pick_ok', 'credit', 'pick_ok'],
  b24p3A2: ['pick_ok', 'credit', 'credit'],
  b24p3A3a: [
    'credit',
    'credit',
    ...Array<'proof_ok'>(6).fill('proof_ok'),
    'proof_done',
  ],
  b24p3A3b: ['pick_ok', 'pick_ok', 'pick_ok'],
  b24p3A3c: ['pick_ok', 'credit', 'pick_ok', 'pick_ok'],
  b24p3A4: ['pick_ok', 'pick_ok', 'pick_ok', 'component_result'],
};

/** The questions with no similar question (picks only, or the sketch). */
const NO_SIMILAR = new Set<string>(['b24p3A3b', 'b24p3A4']);

function recipeAct(ctx: QuestionCtx, q: Q): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

/** Similar questions whose lines are his work (a derivative's calculation, a value). */
const SIMILAR_LINES: Record<string, string[]> = {
  'mb24p3A2.sim_same': [
    'ln(x+1)+(x-2)/(x+1)',
    '1-(ln(x+1)+(x-2)/(x+1))=1-(x-2)/(x+1)-ln(x+1)=3/(x+1)-ln(x+1)',
  ],
  'mb24p3A2.sim_twist': ['ln(x+1)+1', '2-(ln(x+1)+1)=1-ln(x+1)'],
  // The value at the point: the substitution, then the engine's value.
  'mb24p3A3c.sim_same': ['2-(2-2)*ln(2+1)=2'],
  'mb24p3A3c.sim_twist': ['2*0-(0+1)*ln(0+1)=0'],
};

/** His lines on a similar question: each node's confirmed form or goal. */
function similarLines(ctx: QuestionCtx, frameId: string): string[] {
  const hand = SIMILAR_LINES[frameId];
  if (hand) {
    return hand;
  }
  const nodes = graphAt(ctx, frameId).nodes;
  // An encadrement: the signs at the printed bounds, written out, then α.
  const signs = nodes.find(n => n.relation?.kind === 'signs')?.relation as
    | { g: string; bounds?: [string, string] }
    | undefined;
  if (signs?.bounds) {
    const [lo, hi] = signs.bounds;
    const at = (x: string) => signs.g.replace(/x/g, x);
    return [`${at(hi)}<0<${at(lo)}`, `${lo}<α<${hi}`];
  }
  return nodes.flatMap(n =>
    n.limit ? [limitReveal(n.limit)] : n.expr ? [n.expr.goals[0]!] : [],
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
  // The proof chain of 3.a: the engine judges each act, no AI call.
  'proof_ok',
  'proof_done',
  // He looked at the plot of (C): no AI call.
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
      expect(sims).toHaveLength(NO_SIMILAR.has(q) ? 0 : 2);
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

  it('2: the product rule factor by factor, and the minus on one term only', () => {
    expect(slipAt('b24p3A2', 1, '1/(x+1)')).toEqual(
      named('b24p3_product_rule_apart'),
    );
    expect(slipAt('b24p3A2', 2, '1-ln(x+1)+(x-1)/(x+1)')).toEqual(
      named('b24p3_minus_bracket'),
    );
  });
});
