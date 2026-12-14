/**
 * 4s-probabilites-ex1 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), typical wrong lines named, «ما نعرفش».
 *
 * Every expected value comes from the engine: the exercise's named values
 * (two production lines A and B, D a defective piece). Nothing is typed by
 * hand but the shape of a line and the two roundings the paper asks for
 * (0,391 and 0,704, checked by the num_exact graph against 9/23 and 112/159).
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: the 4s-probabilites-ex2 play test.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import { fractionToPlain } from '../../engine/format';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '4s-probabilites-ex1';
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

const QUESTIONS = ['pf1q1', 'pf1q2', 'pf1q3', 'pf1q3r', 'pf1q4', 'pf1q5', 'pf1q5r'] as const;
type Q = (typeof QUESTIONS)[number];

/** pf1q3r → m3r. */
const methodOf = (q: Q): string => `m${q.slice(4)}`;

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  pf1q1: () => [
    line(`1-${v('pA')}=${v('pB')}`),
    line(v('pDgB')),
    line(`1-${v('pDgA')}=${v('pNDgA')}`),
    line(`1-${v('pDgB')}=${v('pNDgB')}`),
  ],
  pf1q2: () => [
    line(`${v('pA')}*${v('pDgA')}=${v('pAD')}`),
    line(`${v('pB')}*${v('pDgB')}=${v('pBD')}`),
    line(`${v('pAD')}+${v('pBD')}=${v('pD')}`),
  ],
  pf1q3: () => [
    pick('k_bgd'),
    pick('k_q'),
    line(`(${v('pBD')})/(${v('pD')})=${v('pBgD')}`),
  ],
  pf1q3r: () => [pick('k_three'), line(v('pBgD')), line('0.391'), pick('k_ok')],
  pf1q4: () => [
    line(`${v('pA')}*${v('pDgA')}=${v('pAD')}`),
    line(`${v('pA')}*${v('pD')}=${v('pAxD')}`),
    pick('k_less'),
    pick('k_dep'),
  ],
  pf1q5: () => [
    line(`1-${v('pD')}=${v('pND')}`),
    line(`${v('pA')}*${v('pNDgA')}=${v('pAND')}`),
    line(`(${v('pAND')})/(${v('pND')})=${v('pAgND')}`),
  ],
  pf1q5r: () => [pick('k_three'), line(v('pAgND')), line('0.704'), pick('k_ok')],
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS: Record<Q, string[]> = {
  pf1q1: ['credit', 'credit', 'credit', 'credit'],
  pf1q2: ['credit', 'credit', 'credit'],
  pf1q3: ['pick_ok', 'pick_ok', 'credit'],
  pf1q3r: ['pick_ok', 'credit', 'credit', 'pick_ok'],
  pf1q4: ['credit', 'credit', 'pick_ok', 'pick_ok'],
  pf1q5: ['credit', 'credit', 'credit'],
  pf1q5r: ['pick_ok', 'credit', 'credit', 'pick_ok'],
};

/** The recipe he orders: the clean card of the question. */
function recipeAct(ctx: QuestionCtx, q: Q): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

/**
 * The rounding steps' similar questions: the exact fraction, then its rounding
 * at 10⁻³ (checked by their num_exact graphs), as a student writes them.
 */
const SIM_LINES: Record<string, string[]> = {
  'm3r.sim_same': ['4/7', '0.571'],
  'm3r.sim_twist': ['1/7', '0.143'],
  'm5r.sim_same': ['19/31', '0.613'],
  'm5r.sim_twist': ['9/13', '0.692'],
};

/** A similar question solved alone: its own graph's right lines, then «نبعث». */
function similarActs(ctx: QuestionCtx, frameId: string): StudentAct[] {
  const own = SIM_LINES[frameId];
  if (own) {
    return [...own.map(l => line(l)), { kind: 'continue' }];
  }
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
  it('loads, with its seven questions and its warm-up', () => {
    expect(entry.result.ok).toBe(true);
    expect(loaded().exercise.parts.map(p => p.id)).toEqual([...QUESTIONS]);
    expect(loaded().exercise.warmup?.start.length).toBeGreaterThanOrEqual(3);
    expect(loaded().exercise.reviewed).toBe(false);
  });

  it('the engine values (the tree, p(D), p(B/D), the product, p(A/D̄))', () => {
    expect(
      ['pB', 'pNDgA', 'pNDgB', 'pAD', 'pBD', 'pD', 'pBgD', 'pAxD', 'pND', 'pAND', 'pAgND'].map(v),
    ).toEqual(['3/10', '24/25', '47/50', '7/250', '9/500', '23/500', '9/23', '161/5000', '477/500', '84/125', '112/159']);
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

  it('1: 1 − p(D/A) written under B is a named slip', () => {
    const r = playOn(ID, 'pf1q1', [
      ...STEPS.pf1q1().slice(0, 3),
      line(`1-${v('pDgA')}`),
    ]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe('m1.c_nf_given_na');
    expect(JSON.stringify(r.state.session.lines.at(-1))).toContain(
      'complement_across_nodes',
    );
  });

  it('2: adding along the path is a named slip', () => {
    const r = playOn(ID, 'pf1q2', [line(`${v('pA')}+${v('pDgA')}`)]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe('m2.c_a_and_f');
    expect(JSON.stringify(r.state.session.lines.at(-1))).toContain(
      'adds_along_path',
    );
  });

  it('3: p(D/B) for p(B/D) is a wrong pick', () => {
    const r = playOn(ID, 'pf1q3', [pick('k_dgb')]);
    expect(r.reasons.at(-1)).toBe('pick_wrong');
    expect(r.at).toBe('m3.c_which');
  });

  it('3 (rounding): 0,392 and 0,39 are not the rounding of 9/23', () => {
    for (const raw of ['0.392', '0.39']) {
      const r = playOn(ID, 'pf1q3r', [...STEPS.pf1q3r().slice(0, 2), line(raw)]);
      expect(r.reasons.at(-1)).not.toBe('credit');
      expect(r.at).toBe('m3r.c_approx');
    }
  });

  it('4: «égales» is a wrong pick (0,028 ≠ 0,0322), and «plus petite» moves on', () => {
    const r = playOn(ID, 'pf1q4', [
      ...STEPS.pf1q4().slice(0, 2),
      pick('k_equal'),
      pick('k_less'),
    ]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
  });

  it('5 (rounding): «=» for the rounding is a wrong pick', () => {
    const r = playOn(ID, 'pf1q5r', [...STEPS.pf1q5r().slice(0, 3), pick('k_eq')]);
    expect(r.reasons.at(-1)).toBe('pick_wrong');
    expect(r.at).toBe('m5r.c_conclude');
  });

  it.each(['pf1q1', 'pf1q3', 'pf1q5r'] as const)(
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
