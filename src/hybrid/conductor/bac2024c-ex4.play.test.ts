/**
 * bac2024c-ex4 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks, lines and proof acts to the end (trip, steps,
 * recipe, the similar questions), a few typical wrong lines named, and every
 * node of a question's graph named in its own words.
 *
 * Every expected value comes from the engine, never typed by hand: a limit's
 * value and rewritten form are the graph's (read back with `limitReveal`),
 * f′(x) and its inner derivative are the expression nodes' goals, g(1) and
 * f(1) are the top nodes' values. The other parts of a line are his work
 * (the steps of a calculation), ending on the engine's value.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: bac2026c-ex4.play.test.ts,
 * 4s-m-ln-ex1.play.test.ts (the proof chain, C1).
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import { fractionToPlain } from '../../engine/format';
import type { Graph, GraphNode } from '../../method/graph';
import { limitReveal } from '../../method/limitLine';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import { richPlain } from '../../method/words';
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

const ID = 'bac2024c-ex4';
const entry = CATALOG.find(e => e.id === ID)!;
const IFF = '⇔';
const LE = '≤';
const GE = '≥';

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'b24c4_1a',
  'b24c4_1b',
  'b24c4_2a',
  'b24c4_2b',
  'b24c4_2c',
  'b24c4_3a',
  'b24c4_3b',
  'b24c4_4a',
  'b24c4_4b',
  'b24c4_5a',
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
/** The top node's value (g(1), f(1)), as he writes it. */
const topValue = (q: Q): string =>
  fractionToPlain(nodeOf(q, 'c_top', 'top').value!);

/** An act on the proof chain of a frame (C1). */
const proof = (a: ProofAct): StudentAct => ({ kind: 'proof', act: a });
const claim = (step: string, card: string): StudentAct =>
  proof({ t: 'claim_pick', step, card });
const reasons = (step: string, refs: string[]): StudentAct =>
  proof({ t: 'reasons', step, refs });

/** The ⇔ between step i and step i + 1 of an equiv proof. */
const link = (i: number): StudentAct =>
  proof({ t: 'link', key: `link:${i}`, link: 'iff' });

/** He looks at the plot (the extra after the last card). */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  b24c4_1a: () => [pick('k_minf'), line(limitValue('b24c4_1a')), pick('k_hor')],
  b24c4_1b: () => [
    line(rewriteLine('b24c4_1b')),
    line(limitValue('b24c4_1b')),
    pick('k_vert'),
  ],
  b24c4_2a: () => {
    const inner = goalOf('b24c4_2a', 'c_inner', 'inner_d');
    return [
      pick('k_rule'),
      line(inner),
      // u′·eᵘ, then the engine's f′(x).
      line(`${inner}*e^(1-sqrt(x))=${goalOf('b24c4_2a', 'c_derive', 'deriv')}`),
    ];
  },
  b24c4_2b: () => [pick('k_neg'), pick('k_cont'), pick('k_dec')],
  b24c4_2c: () => [
    pick('k_dec'),
    line(`e^(1-1)-1=${topValue('b24c4_2c')}`),
    claim('s1', 's1_ok'),
    reasons('s1', ['an.continuite-usuelles']),
    claim('s2', 's2_ok'),
    reasons('s2', ['q:2.b', 'an.somme-monotones']),
    claim('s4', 's4_ok'),
    reasons('s4', ['step:s1', 'step:s2', 'step:s3', 'an.solution-unique']),
  ],
  b24c4_3a: () => [pick('k_neg'), pick('k_ends'), pick('k_table')],
  b24c4_3b: () => [
    pick('k_y0'),
    line(`e^(1-1)=${topValue('b24c4_3b')}`),
    pick('k_shape'),
    SEEN,
  ],
  b24c4_4a: () => [
    pick('k_ok'),
    pick('k_J'),
    claim('s1', 's1_ok'),
    reasons('s1', ['an.continuite-usuelles']),
    claim('s2', 's2_ok'),
    reasons('s2', ['q:2.b']),
    claim('s3', 's3_ok'),
    reasons('s3', ['step:s1', 'step:s2', 'an.bijection', 'q:1.a']),
  ],
  b24c4_4b: () => [pick('k_yx'), pick('k_x0'), pick('k_pts'), SEEN],
  b24c4_5a: () => [
    pick('k_pos'),
    line(`1-ln(x)${GE}0${IFF}ln(x)${LE}1${IFF}x${LE}e`),
    claim('e1', 'e1_ok'),
    reasons('e1', ['an.reciproque-caracterisation']),
    link(0),
    claim('e2', 'e2_ok'),
    reasons('e2', ['an.exp-ln-reciproques']),
    link(1),
    claim('e3', 'e3_ok'),
    link(2),
    claim('e4', 'e4_ok'),
    reasons('e4', ['an.racine-carree', 'calc']),
  ],
};

const proofRun = (n: number): string[] => [
  ...Array<string>(n - 1).fill('proof_ok'),
  'proof_done',
];

const REASONS: Record<Q, string[]> = {
  b24c4_1a: ['pick_ok', 'credit', 'pick_ok'],
  b24c4_1b: ['credit', 'credit', 'pick_ok'],
  b24c4_2a: ['pick_ok', 'credit', 'credit'],
  b24c4_2b: ['pick_ok', 'pick_ok', 'pick_ok'],
  b24c4_2c: ['pick_ok', 'credit', ...proofRun(6)],
  b24c4_3a: ['pick_ok', 'pick_ok', 'pick_ok'],
  b24c4_3b: ['pick_ok', 'credit', 'pick_ok', 'component_result'],
  b24c4_4a: ['pick_ok', 'pick_ok', ...proofRun(6)],
  b24c4_4b: ['pick_ok', 'pick_ok', 'pick_ok', 'component_result'],
  b24c4_5a: ['pick_ok', 'credit', ...proofRun(10)],
};

function recipeAct(ctx: QuestionCtx, q: Q): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

/** Similar questions whose lines are his work (derivatives, values, ⇔ chains). */
const SIMILAR_LINES: Record<string, string[]> = {
  // The value line reads the known rate only inside its own brackets.
  'mb24c4_1b.sim_same': [
    'lim(x→0⁺)(g(x)-e^2)/x=lim(x→0⁺)e^2*(e^(-sqrt(x))-1)/(-sqrt(x))*(-1/sqrt(x))',
    'lim(x→0⁺)(e^2*((e^(-sqrt(x))-1)/(-sqrt(x)))*(-1/sqrt(x)))=-∞',
  ],
  'mb24c4_2a.sim_same': [
    '-1/(2sqrt(x))',
    '-1/(2sqrt(x))*e^(2-sqrt(x))=-e^(2-sqrt(x))/(2sqrt(x))',
  ],
  'mb24c4_2a.sim_twist': [
    '1/sqrt(x)',
    '1/sqrt(x)*e^(1+2sqrt(x))=e^(1+2sqrt(x))/sqrt(x)',
  ],
  'mb24c4_2c.sim_same': ['e^(2-2)-2+1=0'],
  'mb24c4_2c.sim_twist': ['e^(1-1)-1=0'],
  'mb24c4_3b.sim_same': ['e^(2-2)=1'],
  'mb24c4_3b.sim_twist': ['e^(1-1)+1=2'],
  'mb24c4_5a.sim_same': [`2-ln(x)${GE}0${IFF}ln(x)${LE}2${IFF}x${LE}e^2`],
  'mb24c4_5a.sim_twist': [`1+ln(x)${GE}0${IFF}ln(x)${GE}-1${IFF}x${GE}e^(-1)`],
};

/** A limit's similar question: each node's line from the engine, in order. */
function similarLines(ctx: QuestionCtx, frameId: string): string[] {
  const hand = SIMILAR_LINES[frameId];
  if (hand) {
    return hand;
  }
  return graphAt(ctx, frameId).nodes.flatMap(n =>
    n.limit ? [limitReveal(n.limit)] : [],
  );
}

const similarsOf = (ctx: QuestionCtx, q: Q): string[] =>
  ['sim_same', 'sim_twist']
    .map(s => `${methodOf(q)}.${s}`)
    .filter(id => ctx.frames.has(id));

const WITH_SIMILARS = new Set<Q>([
  'b24c4_1a',
  'b24c4_1b',
  'b24c4_2a',
  'b24c4_2c',
  'b24c4_3b',
  'b24c4_5a',
]);

const INSTANT = new Set([
  'tour_done',
  'pick_ok',
  'credit',
  'line_note',
  'recipe',
  'similar_line',
  'similar_review',
  // The proof chains of 2.c, 4.a and 5.a (C1): the engine judges each act.
  'proof_ok',
  'proof_done',
  // He looked at a plot: no AI call.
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
      expect(sims).toHaveLength(WITH_SIMILARS.has(q) ? 2 : 0);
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

  it('1.a: e^X taken to −∞ when X → −∞', () => {
    expect(slipAt('b24c4_1a', 1, '-∞').slip).toBe('b24c4_exp_minf');
  });

  it('1.b: the sign of −e/√x lost (+∞)', () => {
    expect(slipAt('b24c4_1b', 1, '+∞').slip).toBe('b24c4_inf_sign');
  });

  it('2.a: (√x)′ without its 2, and (1 − √x)′ without its minus', () => {
    expect(slipAt('b24c4_2a', 1, '-1/sqrt(x)').slip).toBe(
      'b24c4_sqrt_derivative',
    );
    expect(slipAt('b24c4_2a', 1, '1/(2sqrt(x))').slip).toBe('b24c4_inner_sign');
  });
});

/**
 * A pick must not give its answer away by its size (D41, the rule of
 * src/method/cardShapes.test.ts): the cards of one pick are of similar length
 * and the true card is not the longest. The board's picks and the proof
 * chains' claim cards.
 */
describe(`${ID}: no pick is found by the size of its cards`, () => {
  type Card = { id: string; truth: string; text: unknown };
  const len = (t: unknown): number => {
    if (typeof t === 'string') {
      return t.length;
    }
    const plain = richPlain(t as Parameters<typeof richPlain>[0]);
    return plain.text.length + (plain.math?.length ?? 0);
  };
  const sets: { where: string; cards: Card[] }[] = [];
  for (const q of QUESTIONS) {
    const ctx = ctxFor(ID, q);
    for (const [id, f] of ctx.frames) {
      const frame = f.frame as { type: string; cards?: Card[] };
      if (frame.type === 'cards' && frame.cards) {
        sets.push({ where: id, cards: frame.cards });
      }
    }
  }
  const claims = (o: unknown): void => {
    if (Array.isArray(o)) {
      o.forEach(claims);
    } else if (o !== null && typeof o === 'object') {
      const c = (o as { claim?: { kind?: string; cards?: Card[] } }).claim;
      if (c?.kind === 'pick' && c.cards) {
        sets.push({ where: `proof ${c.cards[0]!.id}`, cards: c.cards });
      }
      Object.values(o).forEach(claims);
    }
  };
  claims(entry.raw);

  it('there are sets to check', () => {
    expect(sets.length).toBeGreaterThanOrEqual(25);
  });

  it('similar length, and the true card is not the longest', () => {
    const bad = sets.flatMap(s => {
      const lens = s.cards.map(c => len(c.text));
      const t = len(s.cards.find(c => c.truth === 'true')!.text);
      const ok =
        Math.max(...lens) / Math.min(...lens) <= 1.6 && t < Math.max(...lens);
      return ok ? [] : [`${s.where} ${lens.join('/')} true ${t}`];
    });
    expect(bad).toEqual([]);
  });
});
