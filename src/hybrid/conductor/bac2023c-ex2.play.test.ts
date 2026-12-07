/**
 * bac2023c-ex2 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), typical wrong picks and lines, «ما نعرفش».
 *
 * Every expected value comes from the engine: the exercise's named values
 * (the die −2, −2, 1, 1, 1, 1 thrown twice; the box of 2 green and 3 red
 * cards) and the lines of the questions' own method graphs (`draw_tree`,
 * `tree_from_urn` with given branches, `law_given`, D127). Nothing is typed
 * by hand but the shape of a wrong line.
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

const ID = 'bac2023c-ex2';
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
  planCard?: string;
  value: [number, number];
  forms: string[];
  bareOk?: boolean;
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

/**
 * The right line of a graph node: the equivalence's goal, the letters'
 * reference, the value alone (a value reused from an earlier question), or
 * its first written form (not the bare value) = value.
 */
function rightLine(n: GraphNode): string {
  if (n.relation) {
    return n.relation.goals[0]!;
  }
  if (n.expr?.ref !== undefined) {
    return n.expr.ref;
  }
  const value = fractionToPlain(n.value);
  if (n.bareOk === true) {
    return value;
  }
  const form = n.forms.find(f => f !== value) ?? n.forms[0]!;
  return `${form}=${value}`;
}

/** The method of each question (its frames are `<method>.<step>`). */
const METHOD: Record<string, string> = {
  b23c2q1a: 'm1a',
  b23c2q1b1: 'm1b1',
  b23c2q1b2: 'm1b2',
  b23c2q2: 'm2',
  b23c2q3a: 'm3a',
  b23c2q3b: 'm3b',
  b23c2q3c: 'm3c',
};

/** The right line of a node of the question's own graph (read on its first line step). */
function own(q: string, node: string): string {
  const ctx = ctxFor(ID, q);
  const first = [...ctx.frames.entries()].find(
    ([, f]) => f.frame.type === 'lines',
  )![0];
  return rightLine(nodesOf(ctx, first).find(n => n.id === node)!);
}

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<string, () => StudentAct[]> = {
  b23c2q1a: () => [
    pick('k_pp_nn'),
    line(own('b23c2q1a', 'rr')),
    line(own('b23c2q1a', 'bb')),
    line(own('b23c2q1a', 'same')),
  ],
  b23c2q1b1: () => [
    line(own('b23c2q1b1', 'f_given_a')),
    line(own('b23c2q1b1', 'f_given_na')),
    pick('k_node'),
  ],
  b23c2q1b2: () => [
    line(own('b23c2q1b2', 'a_and_f')),
    line(own('b23c2q1b2', 'na_and_f')),
    line(own('b23c2q1b2', 'f')),
  ],
  b23c2q2: () => [pick('k_agb'), pick('k_q'), line(own('b23c2q2', 'a_given_f'))],
  b23c2q3a: () => [
    line(own('b23c2q3a', 'a_and_f')),
    line(own('b23c2q3a', 'na_and_f')),
    line(own('b23c2q3a', 'f')),
  ],
  b23c2q3b: () => [
    pick('k_three'),
    line(own('b23c2q3b', 'p_0')),
    line(own('b23c2q3b', 'p_40')),
    line(own('b23c2q3b', 'p_20')),
    line(own('b23c2q3b', 'sum')),
  ],
  b23c2q3c: () => [
    pick('k_sum'),
    line(own('b23c2q3c', 'xp_20')),
    line(own('b23c2q3c', 'xp_40')),
    line(own('b23c2q3c', 'mean')),
  ],
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS: Record<string, string[]> = {
  b23c2q1a: ['pick_ok', 'line_note', 'credit', 'credit'],
  b23c2q1b1: ['credit', 'credit', 'pick_ok'],
  b23c2q1b2: ['credit', 'credit', 'credit'],
  b23c2q2: ['pick_ok', 'pick_ok', 'credit'],
  b23c2q3a: ['credit', 'credit', 'credit'],
  b23c2q3b: ['pick_ok', 'line_note', 'credit', 'credit', 'credit'],
  // Two products on one card: the first is a note, the second ends the card.
  b23c2q3c: ['pick_ok', 'line_note', 'credit', 'credit'],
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
  it('loads, with its seven app questions and its warm-up', () => {
    expect(entry.result.ok).toBe(true);
    const parts = loaded().exercise.parts;
    expect(Object.keys(STEPS)).toEqual(parts.map(p => p.id));
    expect(Object.keys(METHOD)).toEqual(parts.map(p => p.id));
    expect(loaded().exercise.warmup?.start.length).toBeGreaterThanOrEqual(3);
  });

  it('the engine values (p(A), p(B), p(A/B), p(X = 0), p(X = 20), p(X = 40))', () => {
    expect(['pA', 'pB', 'pAgB', 'pX0', 'pX20'].map(v)).toEqual([
      '5/9',
      '19/90',
      '15/19',
      '17/90',
      '3/5',
    ]);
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
      expect(all.reasons.filter(r => !INSTANT.has(r))).toEqual([]);
    },
  );

  it('1a: only PP (forgetting that (−2)(−2) is positive) is a wrong pick', () => {
    const r = playOn(ID, 'b23c2q1a', [pick('k_pp')]);
    expect(r.reasons.at(-1)).not.toBe('pick_ok');
    expect(r.at).toBe('m1a.c_event');
  });

  it('1b: three cards under Ā (the draw sizes swapped) earns nothing', () => {
    const r = playOn(ID, 'b23c2q1b1', [
      line(own('b23c2q1b1', 'f_given_a')),
      line('C(2,2)*C(3,1)/C(5,3)'),
    ]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe('m1b1.c_after_na');
  });

  it('1b: the two B branches adding to 1 (a column, not a node) is a wrong pick', () => {
    const r = playOn(ID, 'b23c2q1b1', [
      line(own('b23c2q1b1', 'f_given_a')),
      line(own('b23c2q1b1', 'f_given_na')),
      pick('k_column'),
    ]);
    expect(r.reasons.at(-1)).not.toBe('pick_ok');
    expect(r.at).toBe('m1b1.c_tree');
  });

  it('1b: the path through A alone is not p(B)', () => {
    const r = playOn(ID, 'b23c2q1b2', [
      line(own('b23c2q1b2', 'a_and_f')),
      line(own('b23c2q1b2', 'na_and_f')),
      line('1/6'),
    ]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe('m1b2.c_f');
  });

  it('2: p(B/A) (the condition reversed) is a wrong pick', () => {
    const r = playOn(ID, 'b23c2q2', [pick('k_bga')]);
    expect(r.reasons.at(-1)).not.toBe('pick_ok');
    expect(r.at).toBe('m2.c_which');
  });

  it('2: the quotient upside down earns nothing', () => {
    const r = playOn(ID, 'b23c2q2', [
      pick('k_agb'),
      pick('k_q'),
      line(`(${v('pB')})/(1/6)`),
    ]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe('m2.c_result');
  });

  it('3b: a value 60 (three green cards) is a wrong pick', () => {
    const r = playOn(ID, 'b23c2q3b', [pick('k_sixty')]);
    expect(r.reasons.at(-1)).not.toBe('pick_ok');
    expect(r.at).toBe('m3b.c_values');
  });

  it('3c: the plain average of the values is a wrong pick', () => {
    const r = playOn(ID, 'b23c2q3c', [pick('k_avg')]);
    expect(r.reasons.at(-1)).not.toBe('pick_ok');
    expect(r.at).toBe('m3c.c_formula');
  });

  it.each(['b23c2q1b1', 'b23c2q3b'])(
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
