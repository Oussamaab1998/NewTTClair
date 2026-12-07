/**
 * bac2025c-ex1 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), typical wrong lines named, «ما نعرفش».
 *
 * Every expected value comes from the engine: the exercise's named values
 * (the urn −1, −1, 0, 0, 1, two balls drawn at once, X their sum) and the
 * lines of the questions' own method graphs (part 2: lines in n). Nothing is
 * typed by hand but the shape of a wrong line.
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

const ID = 'bac2025c-ex1';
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

const methodOf = (q: string): string => `m_${q}`;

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
  b25c1Q1: () => [
    line(own('b25c1Q1', 'total')),
    line(`1+1=${v('nM')}`),
    pick('k_one_ball'),
    line(`${v('nM')}/${v('nTotal')}=${v('pM')}`),
  ],
  b25c1Q2a: () => [
    pick('k_values'),
    line(own('b25c1Q2a', 'p_m2')),
    line(own('b25c1Q2a', 'p_m1')),
    line(own('b25c1Q2a', 'p_0')),
    line(own('b25c1Q2a', 'p_1')),
    pick('k_three'),
    line(own('b25c1Q2a', 'sum')),
  ],
  b25c1Q2b: () => [
    line(own('b25c1Q2b', 'mean')),
    line(own('b25c1Q2b', 'square')),
    line(own('b25c1Q2b', 'var')),
    pick('k_never'),
  ],
  b25c1Q2c: () => [
    pick('k_between'),
    pick('k_right'),
    line(`${v('pXm2')}+${v('pXm1')}=${v('pLeE')}`),
  ],
  b25c1Q3: () => [
    line(v('pX0andM')),
    line(v('pM')),
    pick('k_cond'),
    line(`(${v('pX0andM')})/(${v('pM')})=${v('pX0gM')}`),
  ],
  b25c1Q4a: () => [
    line(v('pM')),
    pick('k_never'),
    line(own('b25c1Q4a', 'none_n')),
    line(own('b25c1Q4a', 'at_least_n')),
  ],
  b25c1Q4b: () => [
    line('1-(4/5)^n>=99/100 <=> (4/5)^n<=1/100'),
    pick('k_flip'),
    line('n*ln(4/5)<=ln(1/100)'),
    line(own('b25c1Q4b', 'solve')),
    line(v('nMin')),
  ],
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS: Record<string, string[]> = {
  b25c1Q1: ['credit', 'credit', 'pick_ok', 'credit'],
  // Four probabilities on one card: a note on each until the last.
  b25c1Q2a: ['pick_ok', 'line_note', 'line_note', 'line_note', 'credit', 'pick_ok', 'credit'],
  b25c1Q2b: ['credit', 'credit', 'credit', 'pick_ok'],
  b25c1Q2c: ['pick_ok', 'pick_ok', 'credit'],
  b25c1Q3: ['credit', 'credit', 'pick_ok', 'credit'],
  b25c1Q4a: ['credit', 'pick_ok', 'credit', 'credit'],
  b25c1Q4b: ['credit', 'pick_ok', 'line_note', 'credit', 'credit'],
};

/** The recipe he orders: the clean card of the question. */
function recipeAct(ctx: QuestionCtx, q: string): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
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
]);

describe(`${ID} on the board, no AI`, () => {
  it('loads, with its seven questions and its warm-up', () => {
    expect(entry.result.ok).toBe(true);
    expect(Object.keys(STEPS)).toEqual(
      loaded().exercise.parts.map(p => p.id),
    );
    expect(loaded().exercise.warmup?.start.length).toBeGreaterThanOrEqual(3);
  });

  it('the engine values (P(M), the law of X, E, V, the conditional, n)', () => {
    expect(
      ['pM', 'pXm2', 'pXm1', 'pX0', 'pX1', 'eX', 'vX', 'pLeE', 'pX0gM', 'nMin'].map(v),
    ).toEqual(['1/5', '1/10', '2/5', '3/10', '1/5', '-2/5', '21/25', '1/2', '1/2', '21']);
  });

  it.each(Object.keys(STEPS))(
    '%s: the trip, every step, the recipe and the similar questions',
    q => {
      const ctx = ctxFor(ID, q);
      const m = methodOf(q);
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

  it('2c: the opposite side of E(X) is a named slip, even though it also makes 1/2', () => {
    const r = playOn(ID, 'b25c1Q2c', [
      pick('k_between'),
      pick('k_right'),
      line(`${v('pX0')}+${v('pX1')}=${v('pLeE')}`),
    ]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe('m_b25c1Q2c.c_sum');
    expect(JSON.stringify(r.state.session.lines.at(-1))).toContain(
      'confuses_event_and_complement',
    );
  });

  it('2c: 0 taken in (E(X) rounded to 0) is a wrong pick', () => {
    const r = playOn(ID, 'b25c1Q2c', [pick('k_zero')]);
    expect(r.reasons.at(-1)).not.toBe('pick_ok');
    expect(r.at).toBe('m_b25c1Q2c.c_compare');
  });

  it('4a: «jamais» alone, without 1 −, earns nothing on the result', () => {
    const r = playOn(ID, 'b25c1Q4a', [
      line(v('pM')),
      pick('k_never'),
      line(own('b25c1Q4a', 'none_n')),
      line(own('b25c1Q4a', 'none_n')),
    ]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe('m_b25c1Q4a.c_result');
  });

  it('4b: the sense kept after ln(4/5) < 0 is a named slip', () => {
    const r = playOn(ID, 'b25c1Q4b', [line('(4/5)^n>=1/100')]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe('m_b25c1Q4b.c_ineq');
    expect(JSON.stringify(r.state.session.lines.at(-1))).toContain(
      'ineq_direction',
    );
  });

  it.each(['b25c1Q3', 'b25c1Q4b'])(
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
