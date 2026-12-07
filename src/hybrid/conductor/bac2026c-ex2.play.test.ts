/**
 * bac2026c-ex2 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), typical wrong picks and lines, «ما نعرفش».
 *
 * Every expected value comes from the engine: the exercise's named values
 * (the urn of two white balls and one black, two draws with replacement) and
 * the lines of the questions' own method graphs. Nothing is typed by hand
 * but the shape of a wrong line.
 *
 * Helpers: src/hybrid/conductor/playKit.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import { fractionToPlain } from '../../engine/format';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = 'bac2026c-ex2';
const entry = CATALOG.find(e => e.id === ID)!;

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

/** A named engine value of the exercise, as he writes it. */
const v = (id: string): string => fractionToPlain(loaded().values.get(id)!);

interface GraphNode {
  id: string;
  role: string;
  value: [number, number];
  forms: string[];
  expr?: { ref?: string };
  relation?: { goals: string[] };
}

function nodesOf(ctx: QuestionCtx, frameId: string): GraphNode[] {
  const a = ctx.loaded.answers.get(stepKey.main(ctx.questionId, frameId)) as
    | (ResolvedAnswer & { graph?: { nodes: GraphNode[] } })
    | undefined;
  if (!a?.graph) {
    throw new Error(`${ctx.questionId}/${frameId} has no graph`);
  }
  return a.graph.nodes;
}

/** The right line of a graph node: the equivalence's goal, the letters' reference, or form = value. */
function rightLine(n: GraphNode): string {
  if (n.relation) {
    return n.relation.goals[0]!;
  }
  if (n.expr?.ref !== undefined) {
    return n.expr.ref;
  }
  return `${n.forms[0]!}=${fractionToPlain(n.value)}`;
}

/** The method of each question (its frames are `<method>.<step>`). */
const METHOD: Record<string, string> = {
  b26c2q1a: 'm1a',
  b26c2q1b: 'm1b',
  b26c2q2a: 'm2a',
  b26c2q2b: 'm2b',
  b26c2q3a: 'm3a',
  b26c2q3b: 'm3b',
};

/** The right line of a node of the question's own graph (read on its first line step). */
function own(q: string, node: string): string {
  const ctx = ctxFor(ID, q);
  const first = [...ctx.frames.entries()].find(
    ([, f]) => f.frame.type === 'lines',
  )![0];
  return rightLine(nodesOf(ctx, first).find(n => n.id === node)!);
}

/** He has explored the picture (its gate opened). */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<string, () => StudentAct[]> = {
  b26c2q1a: () => [
    pick('k_none'),
    SEEN,
    line(own('b26c2q1a', 'bb')),
    line(`1-${v('pNN')}=${v('pA')}`),
  ],
  b26c2q1b: () => [
    pick('k_first_n'),
    line(v('pB')),
    line(own('b26c2q1b', 'first_sum')),
  ],
  b26c2q2a: () => [
    pick('k_binomial'),
    line(own('b26c2q2a', 'p_trial')),
    line(own('b26c2q2a', 'law_any')),
  ],
  b26c2q2b: () => [
    pick('k_np'),
    line(own('b26c2q2b', 'p_trial')),
    line(own('b26c2q2b', 'mean_n')),
  ],
  b26c2q3a: () => [
    pick('k_never'),
    line(own('b26c2q3a', 'p_trial')),
    line(own('b26c2q3a', 'law_k')),
  ],
  b26c2q3b: () => [
    pick('k_rank'),
    line(own('b26c2q3b', 'p_trial')),
    line(own('b26c2q3b', 'rank_k')),
    line('8*(1/9)^k'),
  ],
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS: Record<string, string[]> = {
  // The right pick opens ComplementView (the event and its contrary on the issues).
  b26c2q1a: ['pick_ok', 'component_result', 'credit', 'credit'],
  b26c2q1b: ['pick_ok', 'credit', 'credit'],
  b26c2q2a: ['pick_ok', 'credit', 'credit'],
  b26c2q2b: ['pick_ok', 'credit', 'credit'],
  b26c2q3a: ['pick_ok', 'credit', 'credit'],
  // The rank's formula first, then a note asks for the paper's form 8 × (1/9)^k.
  b26c2q3b: ['pick_ok', 'credit', 'line_note', 'credit'],
};

/** The recipe he orders: the clean card of the question. */
function recipeAct(ctx: QuestionCtx, q: string): StudentAct {
  const f = ctx.frames.get(`${METHOD[q]!}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

/** A similar question solved alone: its own graph's right lines, then «نبعث». */
function similarActs(ctx: QuestionCtx, frameId: string): StudentAct[] {
  return [
    ...nodesOf(ctx, frameId)
      .filter(x => x.role !== 'support')
      .map(x => line(rightLine(x))),
    { kind: 'continue' },
  ];
}

const similarsOf = (ctx: QuestionCtx, q: string): string[] =>
  ['sim_same', 'sim_twist']
    .map(s => `${METHOD[q]!}.${s}`)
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
  it('loads, with its six app questions (question 4 «Bientôt») and its warm-up', () => {
    expect(entry.result.ok).toBe(true);
    const parts = loaded().exercise.parts;
    expect(Object.keys(STEPS)).toEqual(parts.map(p => p.id));
    expect(Object.keys(METHOD)).toEqual(parts.map(p => p.id));
    expect(loaded().exercise.warmup?.start.length).toBeGreaterThanOrEqual(3);
  });

  it('the engine values (P(A), P(NN), P(B))', () => {
    expect(['pA', 'pNN', 'pB'].map(v)).toEqual(['8/9', '1/9', '1/3']);
  });

  it.each(Object.keys(STEPS))(
    '%s: the trip, every step, the recipe and the similar questions',
    q => {
      const ctx = ctxFor(ID, q);
      const m = METHOD[q]!;
      const steps = STEPS[q]!();
      const toRecipe = playOn(ID, q, steps);
      expect(toRecipe.reasons).toEqual(['tour_done', ...REASONS[q]!]);
      expect(toRecipe.at).toBe(`${m}.recipe`);
      const road = roadView(toRecipe.ctx, toRecipe.state).steps;
      expect(road.map(s => s.status)).toEqual(road.map(() => 'done'));
      const sims = similarsOf(ctx, q);
      expect(sims).toHaveLength(2);
      const all = playOn(ID, q, [
        ...steps,
        recipeAct(ctx, q),
        ...sims.flatMap(id => similarActs(ctx, id)),
      ]);
      expect(all.state.done).toBe(true);
      expect(all.at).toBeNull();
      const tail = all.reasons.slice(toRecipe.reasons.length);
      expect(tail[0]).toBe('recipe');
      expect(tail.filter(r => r === 'similar_review')).toHaveLength(2);
      expect(
        roadView(all.ctx, all.state).after.every(x => x.status === 'done'),
      ).toBe(true);
      // No AI on the way: only the picture asks for a remark, and it moves on without it.
      expect(
        all.reasons.filter(r => r !== 'component_result' && !INSTANT.has(r)),
      ).toEqual([]);
    },
  );

  it('1a: «deux boules blanches» is not the contrary of A (a wrong pick)', () => {
    const r = playOn(ID, 'b26c2q1a', [pick('k_bb')]);
    expect(r.reasons.at(-1)).not.toBe('pick_ok');
    expect(r.at).toBe('m1a.c_opposite');
  });

  it('1a: P(NN) alone, without 1 −, earns nothing on the result', () => {
    const r = playOn(ID, 'b26c2q1a', [
      pick('k_none'),
      SEEN,
      line(own('b26c2q1a', 'bb')),
      line(v('pNN')),
    ]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe('m1a.c_result');
  });

  it('1b: «deux boules noires» is not B (a wrong pick)', () => {
    const r = playOn(ID, 'b26c2q1b', [pick('k_nn')]);
    expect(r.reasons.at(-1)).not.toBe('pick_ok');
    expect(r.at).toBe('m1b.c_event');
  });

  it('1b: P(NN) for P(B) earns nothing', () => {
    const r = playOn(ID, 'b26c2q1b', [pick('k_first_n'), line(v('pNN'))]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe('m1b.c_first');
  });

  it('2b: E(X) = np(1 − p) is a wrong pick', () => {
    const r = playOn(ID, 'b26c2q2b', [pick('k_npq')]);
    expect(r.reasons.at(-1)).not.toBe('pick_ok');
    expect(r.at).toBe('m2b.c_type');
  });

  it('3a: P(A) to the power n (the success, not the failure) earns nothing', () => {
    const r = playOn(ID, 'b26c2q3a', [
      pick('k_never'),
      line(own('b26c2q3a', 'p_trial')),
      line('(8/9)^n'),
    ]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe('m3a.c_law');
  });

  it('3b: the paper\'s form 8 × (1/9)^k alone, before the rank\'s formula, is not credited yet', () => {
    const r = playOn(ID, 'b26c2q3b', [
      pick('k_rank'),
      line(own('b26c2q3b', 'p_trial')),
      line('8*(1/9)^k'),
    ]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe('m3b.c_rank');
  });

  it('3b: k failures then a success (the rank shifted by one) earns nothing', () => {
    const r = playOn(ID, 'b26c2q3b', [
      pick('k_rank'),
      line(own('b26c2q3b', 'p_trial')),
      line('(1/9)^k*(8/9)'),
    ]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe('m3b.c_rank');
  });

  it.each(['b26c2q1a', 'b26c2q3b'])(
    '%s: «ما نعرفش» three times opens the three help levels, with no AI, on the same step',
    q => {
      const first = playOn(ID, q, []).at;
      const r = playOn(ID, q, [dontKnow, dontKnow, dontKnow]);
      expect(r.reasons.slice(1)).toHaveLength(3);
      expect(r.reasons.filter(x => /llm|ai_/.test(x))).toEqual([]);
      expect(r.at).toBe(first);
    },
  );
});
