/**
 * 3s-se-generalites-ex1 on the board, every question with no AI
 * (docs/NEW_EXERCISE.md, stage 4): the right picks and lines to the end
 * (trip, steps, recipe, the two similar questions), the plan's typical wrong
 * lines named at once, «ما نعرفش» to the third level, and every node of a
 * question's graph named in its own words.
 *
 * Every expected value comes from the engine, never typed by hand: f(1) is
 * the graph's top value (its form and value), and each line ends on its
 * graph's goal or claim. The other parts of a line are his work (the steps
 * of a calculation).
 *
 * Helpers: src/hybrid/conductor/playKit.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import { fractionToPlain } from '../../engine/format';
import type { Graph, GraphNode } from '../../method/graph';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import { passTour } from '../tour/passTour';
import { roadView } from '../tour/tour';
import { act, applyFallback, startQuestion, type QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';
import type { ActOut } from './types';

const ID = '3s-se-generalites-ex1';
const entry = CATALOG.find(e => e.id === ID)!;

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'gn1Q1',
  'gn1Q2a',
  'gn1Q2b',
  'gn1Q2c',
  'gn1Q3a',
  'gn1Q3b',
  'gn1Q3c',
  'gn1Q4a',
  'gn1Q4b',
  'gn1Q4c',
] as const;
type Q = (typeof QUESTIONS)[number];
/** The questions done by picks only (no line, no similar question). */
const PICKS_ONLY: readonly Q[] = ['gn1Q3a', 'gn1Q3b', 'gn1Q4c'];

const methodOf = (q: string): string => `m${q.slice('gn1'.length)}`;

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

/** The first goal of an expression node (the form the question prints). */
const goalOf = (q: Q, frame: string, id: string): string =>
  nodeOf(q, frame, id).expr!.goals[0]!;
/** A relation node's claim: lhs, rel, rhs, as the engine checked it. */
const claimOf = (q: Q, frame: string) =>
  nodeOf(q, frame, 'relation').relation as unknown as {
    lhs: string;
    rel: string;
    rhs: string;
  };
/** A ⇔ chain's goal, as the engine checked it. */
const equivGoal = (q: Q, frame: string): string =>
  (nodeOf(q, frame, 'equiv').relation as unknown as { goals: string[] })
    .goals[0]!;

/** He has explored the picture shown after the last step. */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};
/** The questions whose route ends on a picture (`extras`). */
const WITH_PICTURE: readonly Q[] = QUESTIONS.filter(
  q => q !== 'gn1Q2a' && q !== 'gn1Q3a',
);

/** The right acts of each question, before the picture. */
const BEFORE_PICTURE: Record<Q, () => StudentAct[]> = {
  gn1Q1: () => [
    pick('k_sym'),
    line(`2(-x)/((-x)^2+1)=${goalOf('gn1Q1', 'c_rewrite', 'parity_line')}`),
    pick('k_odd'),
  ],
  gn1Q2a: () => [
    pick('k_same'),
    line(
      `1-2x/(x^2+1)=(x^2+1-2x)/(x^2+1)=${goalOf('gn1Q2a', 'c_rewrite', 'rewrite_line')}`,
    ),
    pick('k_all'),
  ],
  gn1Q2b: () => {
    const c = claimOf('gn1Q2b', 'c_compare');
    return [
      pick('k_diff'),
      line(`${c.lhs}=(x-1)^2/(x^2+1)${c.rel}${c.rhs}`),
      pick('k_major'),
      pick('k_reached'),
    ];
  },
  gn1Q2c: () => {
    const c = claimOf('gn1Q2c', 'c_compare');
    return [
      pick('k_minus'),
      line(`${c.lhs}=-f(-x)${c.rel}${c.rhs}`),
      pick('k_minor'),
      pick('k_reached'),
    ];
  },
  gn1Q3a: () => [pick('k_cross'), pick('k_ok'), pick('k_all')],
  gn1Q3b: () => [pick('k_neg'), pick('k_pos'), pick('k_ok')],
  gn1Q3c: () => {
    const top = nodeOf('gn1Q3c', 'c_top', 'top');
    return [
      pick('k_same'),
      line(`${top.forms[0]}=${fractionToPlain(top.value)}`),
      pick('k_ok'),
      pick('k_ok'),
    ];
  },
  gn1Q4a: () => [
    pick('k_ok'),
    line(`2x/(x^2+1)≥0⇔2x≥0⇔${equivGoal('gn1Q4a', 'c_solve')}`),
    pick('k_ok'),
  ],
  gn1Q4b: () => {
    const c = claimOf('gn1Q4b', 'c_compare');
    return [
      pick('k_ok'),
      line(`${c.lhs}=sqrt(2x/(x^2+1))${c.rel}sqrt(1)=${c.rhs}`),
      pick('k_ok'),
    ];
  },
  gn1Q4c: () => [pick('k_ok'), pick('k_ok'), pick('k_ok')],
};

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = Object.fromEntries(
  QUESTIONS.map(q => [
    q,
    () => [...BEFORE_PICTURE[q](), ...(WITH_PICTURE.includes(q) ? [SEEN] : [])],
  ]),
) as Record<Q, () => StudentAct[]>;

/** The board's reason for each act before the picture, after the trip («نبداو»). */
const REASONS_BEFORE: Record<Q, string[]> = {
  gn1Q1: ['pick_ok', 'credit', 'pick_ok'],
  gn1Q2a: ['pick_ok', 'credit', 'pick_ok'],
  gn1Q2b: ['pick_ok', 'credit', 'pick_ok', 'pick_ok'],
  gn1Q2c: ['pick_ok', 'credit', 'pick_ok', 'pick_ok'],
  gn1Q3a: ['pick_ok', 'pick_ok', 'pick_ok'],
  gn1Q3b: ['pick_ok', 'pick_ok', 'pick_ok'],
  gn1Q3c: ['pick_ok', 'credit', 'pick_ok', 'pick_ok'],
  gn1Q4a: ['pick_ok', 'credit', 'pick_ok'],
  gn1Q4b: ['pick_ok', 'credit', 'pick_ok'],
  gn1Q4c: ['pick_ok', 'pick_ok', 'pick_ok'],
};

const REASONS = (q: Q): string[] => [
  ...REASONS_BEFORE[q],
  ...(WITH_PICTURE.includes(q) ? ['component_result'] : []),
];

function recipeAct(ctx: QuestionCtx, q: Q): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

/** A similar question solved alone: his lines (a value line from the node's own form and value). */
const SIMILAR_LINES: Record<string, string[]> = {
  'mQ1.sim_same': ['3(-x)/((-x)^2+2)=-3x/(x^2+2)'],
  'mQ1.sim_twist': ['(-x)^2/((-x)^4+1)=x^2/(x^4+1)'],
  'mQ2a.sim_same': ['1-4x/(x^2+4)=(x^2+4-4x)/(x^2+4)=(x-2)^2/(x^2+4)'],
  'mQ2a.sim_twist': ['1+6x/(x^2+9)=(x^2+9+6x)/(x^2+9)=(x+3)^2/(x^2+9)'],
  'mQ2b.sim_same': ['1-g(x)=(x-2)^2/(x^2+4)≥0'],
  'mQ2b.sim_twist': ['1+g(x)=(x+3)^2/(x^2+9)≥0'],
  'mQ2c.sim_same': ['g(x)=-g(-x)≥-1'],
  'mQ2c.sim_twist': ['g(x)=-g(-x)≤1'],
  'mQ4a.sim_same': ['3x/(x^2+2)≥0⇔3x≥0⇔x≥0'],
  'mQ4a.sim_twist': ['-x/(x^2+4)≥0⇔-x≥0⇔x≤0'],
  'mQ4b.sim_same': ['g(x)=sqrt(4x/(x^2+4))≤sqrt(1)=1'],
  'mQ4b.sim_twist': ['g(x)=1-sqrt(2x/(x^2+1))≥1-sqrt(1)=0'],
};

function similarLines(ctx: QuestionCtx, frameId: string): string[] {
  const hand = SIMILAR_LINES[frameId];
  if (hand) {
    return hand;
  }
  return graphAt(ctx, frameId).nodes.flatMap(n =>
    n.forms.length > 0 ? [`${n.forms[0]}=${fractionToPlain(n.value)}`] : [],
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
      expect(toRecipe.reasons).toEqual(['tour_done', ...REASONS(q)]);
      expect(toRecipe.at).toBe(`${m}.recipe`);
      const road = roadView(toRecipe.ctx, toRecipe.state);
      expect(road.steps.map(s => s.status)).toEqual(road.steps.map(() => 'done'));
      const sims = similarsOf(ctx, q);
      expect(sims).toHaveLength(PICKS_ONLY.includes(q) ? 0 : 2);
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
      expect(tail.filter(r => r === 'similar_review')).toHaveLength(sims.length);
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
      const graph = ctx.frames.get(`${methodOf(q)}.plan`)!.graph!;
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

describe(`${ID}: the plan's wrong lines and picks`, () => {
  const slipAt = (q: Q, before: number, raw: string) => {
    const r = playOut(q, [...STEPS[q]().slice(0, before), line(raw)]);
    return { reason: r.out.reason, slip: r.slip };
  };
  const named = (slip: string) => ({ reason: 'slip_first', slip });

  it('1: (−x)² written −x² (the library slip), the minus put everywhere never credited, f(x) found for −f(x)', () => {
    expect(slipAt('gn1Q1', 1, '2x/(-x^2+1)')).toEqual(named('square_keeps_sign'));
    expect(slipAt('gn1Q1', 1, '-2x/(-x^2+1)').reason).not.toBe('credit');
    expect(slipAt('gn1Q1', 1, '2x/(x^2+1)')).toEqual(named('odd_for_even'));
  });

  it('2.a: the square with a plus, 1 taken off the numerator only', () => {
    expect(slipAt('gn1Q2a', 1, '(x+1)^2/(x^2+1)')).toEqual(named('square_sign_wrong'));
    expect(slipAt('gn1Q2a', 1, '(2x-1)/(x^2+1)')).toEqual(named('one_not_rewritten'));
  });

  it('2.c and 4.b: the printed claim copied alone finishes nothing', () => {
    for (const q of ['gn1Q2c', 'gn1Q4b'] as const) {
      const c = claimOf(q, 'c_compare');
      const r = playOut(q, [...STEPS[q]().slice(0, 1), line(`${c.lhs}${c.rel}${c.rhs}`)]);
      expect(r.out.reason).not.toBe('credit');
    }
  });

  it('a wrong card is never taken: 3.b with ab > 1 on [0, 1]', () => {
    const r = playOut('gn1Q3b', [pick('k_pos')]);
    expect(r.out.reason).not.toBe('pick_ok');
  });

  it('«ما نعرفش» on a line step gives the help, with no AI', () => {
    const r = playOut('gn1Q1', [...STEPS.gn1Q1().slice(0, 1), dontKnow, dontKnow, dontKnow]);
    expect(r.out.reason).toBe('ladder');
  });
});
