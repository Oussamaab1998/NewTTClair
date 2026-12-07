/**
 * bac2023c-ex3 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, the proof chain
 * of 4.a, recipe, the similar questions), a few typical wrong lines named, and
 * every node of a question's graph named in its own words.
 *
 * Every expected value comes from the engine, never typed by hand: a limit's
 * value is the graph's (checked by the limit engine when it is built, read
 * back with `limitReveal`), f′(x) and the inner derivative are the derivative
 * nodes' goals (checked against the numeric derivative when built), and the
 * encadrement's bounds are the relation node's printed bounds. The other parts
 * of a line are his work (the steps of a calculation), ending on the graph's
 * goal.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: bac2024p-ex3.play.test.ts.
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

const ID = 'bac2023c-ex3';
const entry = CATALOG.find(e => e.id === ID)!;

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'b23c3_1',
  'b23c3_2',
  'b23c3_3a',
  'b23c3_3b',
  'b23c3_4a',
  'b23c3_4b',
  'b23c3_5',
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

/** The limit line the engine confirmed for the limit node. */
const limitLine = (q: Q): string =>
  limitReveal(nodeOf(q, 'c_limit', 'limit').limit!);
const goalOf = (q: Q, frame: string, id: string): string =>
  nodeOf(q, frame, id).expr!.goals[0]!;

/** The bounds of α the encadrement node prints. */
function alphaBounds(): [string, string] {
  const r = nodeOf('b23c3_4b', 'c_signs', 'signs').relation as {
    bounds?: [string, string];
  };
  if (!r?.bounds) {
    throw new Error('no printed bounds');
  }
  return r.bounds;
}

/** g at a number, written out. */
const gAt = (x: string): string => `e^(-1/(${x}+1))-${x}`;

/** 4.a's proof, right: each step's sentence then its reasons (s3 is his limit line). */
const A4A_PROOF: StudentAct[] = [
  proof({ t: 'claim_pick', step: 's1', card: 's1_ok' }),
  proof({ t: 'reasons', step: 's1', refs: ['q:1', 'an.continuite-usuelles'] }),
  proof({ t: 'claim_pick', step: 's2', card: 's2_ok' }),
  proof({ t: 'reasons', step: 's2', refs: ['q:3.b'] }),
  proof({ t: 'claim_pick', step: 's4', card: 's4_ok' }),
  proof({
    t: 'reasons',
    step: 's4',
    refs: ['step:s1', 'step:s2', 'an.bijection'],
  }),
];

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  b23c3_1: () => [pick('k_minf'), line(limitLine('b23c3_1')), pick('k_cont')],
  b23c3_2: () => [pick('k_X'), pick('k_zero'), pick('k_tan')],
  b23c3_3a: () => [
    pick('k_chain'),
    line(goalOf('b23c3_3a', 'c_inner', 'inner_d')),
    // u′e^u first, then the given form.
    line(
      `1/(x+1)^2*e^(-1/(x+1))=${goalOf('b23c3_3a', 'c_derive', 'deriv')}`,
    ),
  ],
  b23c3_3b: () => [pick('k_pos'), pick('k_ends'), pick('k_inc')],
  b23c3_4a: () => [pick('k_zero'), line(limitLine('b23c3_4a')), ...A4A_PROOF],
  b23c3_4b: () => {
    const [lo, hi] = alphaBounds();
    return [
      pick('k_ok'),
      line(`${gAt(hi)}<0<${gAt(lo)}`),
      line(`${lo}<α<${hi}`),
      pick('k_one'),
    ];
  },
  b23c3_5: () => [pick('k_yx'), pick('k_x1'), pick('k_vert')],
};

const REASONS: Record<Q, string[]> = {
  b23c3_1: ['pick_ok', 'credit', 'pick_ok'],
  b23c3_2: ['pick_ok', 'pick_ok', 'pick_ok'],
  b23c3_3a: ['pick_ok', 'credit', 'credit'],
  b23c3_3b: ['pick_ok', 'pick_ok', 'pick_ok'],
  b23c3_4a: [
    'pick_ok',
    'credit',
    ...Array<'proof_ok'>(5).fill('proof_ok'),
    'proof_done',
  ],
  b23c3_4b: ['pick_ok', 'credit', 'credit', 'pick_ok'],
  b23c3_5: ['pick_ok', 'pick_ok', 'pick_ok'],
};

/** The questions with no similar question (picks only, or the sketch). */
const NO_SIMILAR = new Set<string>(['b23c3_2', 'b23c3_3b', 'b23c3_5']);

function recipeAct(ctx: QuestionCtx, q: Q): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

/** Similar questions whose lines are his work (a derivative's calculation). */
const SIMILAR_LINES: Record<string, string[]> = {
  'mb23c3_3a.sim_same': [
    '2/(x+1)^2',
    '2/(x+1)^2*e^(-2/(x+1))=2e^(-2/(x+1))/(x+1)^2',
  ],
  'mb23c3_3a.sim_twist': ['-1/x^2', '-1/x^2*e^(1/x)=-e^(1/x)/x^2'],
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
    const at = (x: string) => signs.g.replace(/x/g, `(${x})`);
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
  // The proof chain of 4.a: the engine judges each act, no AI call.
  'proof_ok',
  'proof_done',
]);

describe(`${ID} on the board, no AI`, () => {
  it('loads, with its trips, its help and its warm-up', () => {
    expect(entry.result.ok).toBe(true);
    expect(
      loaded()
        .exercise.parts.map(p => p.id)
        .slice(0, QUESTIONS.length),
    ).toEqual([...QUESTIONS]);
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

  it('3.a: the sign of the inner derivative, and the factor e^u forgotten', () => {
    expect(
      slipAt('b23c3_3a', 2, '-e^(-1/(x+1))/(x+1)^2'),
    ).toEqual(named('b23c3_inner_sign'));
    expect(slipAt('b23c3_3a', 2, 'e^(-1/(x+1))')).toEqual(
      named('b23c3_eu_factor_forgotten'),
    );
  });
});
