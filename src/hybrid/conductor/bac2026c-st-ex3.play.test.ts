/**
 * bac2026c-st-ex3 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the two
 * similar questions), typical wrong lines named, «ما نعرفش».
 *
 * X exponential with λ = 0,15: p(X ≥ 3), the median in months, the conditional
 * p(X ≥ 6 / X ≥ 3), and «au moins un» among five TVs (Y ~ B(5 ; e^(−0,45))).
 * The values are checked by the questions' own method graphs; only the shape
 * of a line is typed here.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: the 4s-variables-ex2 play test.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import { fractionToPlain } from '../../engine/format';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = 'bac2026c-st-ex3';
const entry = CATALOG.find(e => e.id === ID)!;

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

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

function rightLine(n: GraphNode): string {
  if (n.relation) {
    return n.relation.goals[0]!;
  }
  if (n.expr?.ref !== undefined) {
    return n.expr.ref;
  }
  return `${n.forms[0]!}=${fractionToPlain(n.value)}`;
}

const QUESTIONS = ['b26st3q1', 'b26st3q2', 'b26st3q3', 'b26st3q4'] as const;
type Q = (typeof QUESTIONS)[number];

/** b26st3q1 → m1. */
const methodOf = (q: Q): string => `m${q.slice(-1)}`;

const STEPS: Record<Q, () => StudentAct[]> = {
  b26st3q1: () => [pick('k_ok'), line('e^(-0,15*3)'), line('0,638')],
  b26st3q2: () => [pick('k_ok'), line('t=ln(2)/0,15'), line('4,621'), line('55')],
  b26st3q3: () => [pick('k_ok'), pick('k_ok'), line('e^(-0,9)/e^(-0,45)=e^(-0,45)'), line('0,638')],
  b26st3q4: () => [pick('k_ok'), line('1-(1-e^(-0,45))^5'), line('0,994'), pick('k_ok')],
};

const REASONS: Record<Q, string[]> = {
  b26st3q1: ['pick_ok', 'credit', 'credit'],
  b26st3q2: ['pick_ok', 'credit', 'credit', 'credit'],
  b26st3q3: ['pick_ok', 'pick_ok', 'credit', 'credit'],
  b26st3q4: ['pick_ok', 'credit', 'credit', 'pick_ok'],
};

function recipeAct(ctx: QuestionCtx, q: Q): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

const SIM_LINES: Record<string, string[]> = {};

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

const INSTANT = new Set([
  'tour_done',
  'pick_ok',
  'credit',
  'line_note',
  'recipe',
  'similar_line',
  'similar_review',
]);

/** The last line he wrote names this slip. */
function slipOf(q: Q, acts: StudentAct[], at: string, slip: string) {
  const r = playOn(ID, q, acts);
  expect(r.reasons.at(-1)).not.toBe('credit');
  expect(r.at).toBe(at);
  expect(JSON.stringify(r.state.session.lines.at(-1))).toContain(slip);
}

describe(`${ID} on the board, no AI`, () => {
  it('loads, with its four questions and its warm-up', () => {
    expect(entry.result.ok).toBe(true);
    expect(loaded().exercise.parts.map(p => p.id)).toEqual([...QUESTIONS]);
    expect(loaded().exercise.warmup?.start.length).toBeGreaterThanOrEqual(3);
    expect(loaded().exercise.reviewed).toBe(false);
    expect(loaded().exercise.section).toBe('sciences-techniques');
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

  it('1: 1 − e^(−0,45) (the side swapped) is a named slip', () => {
    slipOf('b26st3q1', [pick('k_ok'), line('1-e^(-0,45)')], 'm1.c_value', 'exponential_side_swapped');
  });

  it('1: the formula 1 − e^(−λt) for p(X ≥ t) is a wrong pick', () => {
    const r = playOn(ID, 'b26st3q1', [pick('k_w1')]);
    expect(r.reasons.at(-1)).toBe('pick_wrong');
    expect(r.at).toBe('m1.c_formula');
  });

  it('2: 56 months is not credited', () => {
    const r = playOn(ID, 'b26st3q2', [...STEPS.b26st3q2().slice(0, 3), line('56')]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe('m2.c_months');
  });

  it('3: the larger event taken for the intersection is a wrong pick', () => {
    const r = playOn(ID, 'b26st3q3', [pick('k_ok'), pick('k_3')]);
    expect(r.reasons.at(-1)).toBe('pick_wrong');
    expect(r.at).toBe('m3.c_meet');
  });

  it('4: B(5 ; 1 − e^(−0,45)) (failure taken as success) is a wrong pick', () => {
    const r = playOn(ID, 'b26st3q4', [pick('k_q')]);
    expect(r.reasons.at(-1)).toBe('pick_wrong');
    expect(r.at).toBe('m4.c_idea');
  });

  it.each([
    ['(1-e^(-0,45))^5', 'b26st3_no_complement'],
    ['1-(e^(-0,45))^5', 'b26st3_success_power'],
    ['1-0,362^5', 'uses_rounded_value'],
  ])('4: %s is the named slip %s', (l, slip) => {
    slipOf('b26st3q4', [pick('k_ok'), line(l)], 'm4.c_compute', slip);
  });

  it.each(['b26st3q1', 'b26st3q3', 'b26st3q4'] as const)(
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
