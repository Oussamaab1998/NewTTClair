/**
 * 4s-probabilites-ex2 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), typical wrong lines named, «ما نعرفش».
 *
 * Every expected value comes from the engine: the exercise's named values
 * (a die choosing U₁ or U₂, two balls drawn at once, R two red, M same
 * colour) and the lines of the questions' own method graphs (question 4:
 * lines in n). Nothing is typed by hand but the shape of a line (the
 * combinations read on the urn, the operations he writes).
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: the bac2025c-ex1 play test.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import { fractionToPlain } from '../../engine/format';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '4s-probabilites-ex2';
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

const QUESTIONS = [
  'pm2q1a',
  'pm2q1c',
  'pm2q2',
  'pm2q3a',
  'pm2q3b1',
  'pm2q3b2',
  'pm2q3c',
  'pm2q4a',
  'pm2q4b',
] as const;
type Q = (typeof QUESTIONS)[number];

/** pm2q1a → m1a. */
const methodOf = (q: Q): string => `m${q.slice(4)}`;

/** The right line of a node of the question's own graph (read on its first line step). */
function own(q: Q, node: string): string {
  const ctx = ctxFor(ID, q);
  const first = [...ctx.frames.entries()].find(
    ([, f]) => f.frame.type === 'lines',
  )![0];
  return rightLine(nodesOf(ctx, first).find(n => n.id === node)!);
}

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  pm2q1a: () => [
    line(`2/6=${v('pE')}`),
    line(`1-${v('pE')}=${v('pNE')}`),
    line(`C(3,2)/C(5,2)=${v('pRgE')}`),
    line(`C(2,2)/C(5,2)=${v('pRgNE')}`),
    pick('k_node'),
  ],
  pm2q1c: () => [
    line(`${v('pE')}*${v('pRgE')}=${v('pER')}`),
    line(`${v('pNE')}*${v('pRgNE')}=${v('pNER')}`),
    line(`${v('pER')}+${v('pNER')}=${v('pR')}`),
  ],
  pm2q2: () => [
    pick('k_egl'),
    pick('k_q'),
    line(`(${v('pER')})/(${v('pR')})=${v('pEgR')}`),
  ],
  pm2q3a: () => [
    line(`(C(3,2)+C(2,2))/C(5,2)=${v('pMgE')}`),
    line(`(C(2,2)+C(3,2))/C(5,2)=${v('pMgNE')}`),
    pick('k_node'),
  ],
  pm2q3b1: () => [
    line(`${v('pE')}*${v('pMgE')}=${v('pEM')}`),
    line(`${v('pNE')}*${v('pMgNE')}=${v('pNEM')}`),
    line(`${v('pEM')}+${v('pNEM')}=${v('pM')}`),
  ],
  pm2q3b2: () => [
    line(`${v('pE')}*${v('pMgE')}=${v('pEM')}`),
    line(`${v('pE')}*${v('pM')}=${v('pEM')}`),
    pick('k_equal'),
    pick('k_indep'),
  ],
  pm2q3c: () => [
    pick('k_egl'),
    pick('k_q'),
    line(`(${v('pEM')})/(${v('pM')})=${v('pEgM')}`),
    pick('k_true'),
  ],
  pm2q4a: () => [
    line(v('pR')),
    pick('k_never'),
    line(own('pm2q4a', 'none_n')),
    line(own('pm2q4a', 'at_least_n')),
  ],
  pm2q4b: () => [
    line('1-(5/6)^n>=9/10 <=> (5/6)^n<=1/10'),
    pick('k_flip'),
    line(own('pm2q4b', 'solve')),
    line(v('nMin')),
  ],
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS: Record<Q, string[]> = {
  pm2q1a: ['credit', 'credit', 'credit', 'credit', 'pick_ok'],
  pm2q1c: ['credit', 'credit', 'credit'],
  pm2q2: ['pick_ok', 'pick_ok', 'credit'],
  pm2q3a: ['credit', 'credit', 'pick_ok'],
  pm2q3b1: ['credit', 'credit', 'credit'],
  pm2q3b2: ['credit', 'credit', 'pick_ok', 'pick_ok'],
  pm2q3c: ['pick_ok', 'pick_ok', 'credit', 'pick_ok'],
  pm2q4a: ['credit', 'pick_ok', 'credit', 'credit'],
  pm2q4b: ['credit', 'pick_ok', 'credit', 'credit'],
};

/** The recipe he orders: the clean card of the question. */
function recipeAct(ctx: QuestionCtx, q: Q): StudentAct {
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

const similarsOf = (ctx: QuestionCtx, q: Q): string[] =>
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
  it('loads, with its nine questions and its warm-up', () => {
    expect(entry.result.ok).toBe(true);
    expect(loaded().exercise.parts.map(p => p.id)).toEqual([...QUESTIONS]);
    expect(loaded().exercise.warmup?.start.length).toBeGreaterThanOrEqual(3);
    expect(loaded().exercise.reviewed).toBe(false);
  });

  it('the engine values (the tree of R, p(R), p(E/R), M, independence, n)', () => {
    expect(
      ['pE', 'pRgE', 'pRgNE', 'pR', 'pEgR', 'pMgE', 'pMgNE', 'pM', 'pEM', 'pEgM', 'nMin'].map(v),
    ).toEqual(['1/3', '3/10', '1/10', '1/6', '3/5', '2/5', '2/5', '2/5', '2/15', '1/3', '13']);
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
      expect(all.reasons.filter(r => !INSTANT.has(r))).toEqual([]);
    },
  );

  it('1.a: p(E) read on the die counts as the value alone, or with its fraction', () => {
    for (const raw of ['2/6', v('pE')]) {
      const r = playOn(ID, 'pm2q1a', [line(raw)]);
      expect(r.reasons.at(-1)).toBe('credit');
    }
  });

  it('1.a: the two R branches summed as a column is a wrong pick', () => {
    const r = playOn(ID, 'pm2q1a', [...STEPS.pm2q1a().slice(0, 4), pick('k_column')]);
    expect(r.reasons.at(-1)).toBe('pick_wrong');
    expect(r.at).toBe('m1a.c_tree');
  });

  it('1.c: adding along the path is a named slip', () => {
    const r = playOn(ID, 'pm2q1c', [line(`${v('pE')}+${v('pRgE')}`)]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe('m1c.c_a_and_f');
    expect(JSON.stringify(r.state.session.lines.at(-1))).toContain(
      'adds_along_path',
    );
  });

  it('2: the quotient upside down is a named slip', () => {
    const r = playOn(ID, 'pm2q2', [
      pick('k_egl'),
      pick('k_q'),
      line(`(${v('pR')})/(${v('pER')})`),
    ]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe('m2.c_result');
    expect(JSON.stringify(r.state.session.lines.at(-1))).toContain(
      'quotient_upside_down',
    );
  });

  it('3.b: «incompatibles» for equal numbers is a wrong pick, and «indépendants» moves on', () => {
    const r = playOn(ID, 'pm2q3b2', [
      ...STEPS.pm2q3b2().slice(0, 3),
      pick('k_incomp'),
      pick('k_indep'),
    ]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
  });

  it('4.b: the sense kept after ln(5/6) < 0 is a named slip', () => {
    const r = playOn(ID, 'pm2q4b', [line('(5/6)^n>=1/10')]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe('m4b.c_ineq');
    expect(JSON.stringify(r.state.session.lines.at(-1))).toContain(
      'ineq_direction',
    );
  });

  it.each(['pm2q1a', 'pm2q3c', 'pm2q4b'] as const)(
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
