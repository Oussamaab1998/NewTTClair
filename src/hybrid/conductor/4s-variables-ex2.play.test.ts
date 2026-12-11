/**
 * 4s-variables-ex2 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), typical wrong lines named, «ما نعرفش».
 *
 * Partie A: X ~ B(10 ; 0,05) (aucun, au moins un, X = 2, E and V, smallest n).
 * Partie B: D exponential with p(D > 2) = 0,8 (λ, p(D ≤ 4), the conditional,
 * the median in months, three components). The values are checked by the
 * questions' own method graphs; only the shape of a line is typed here.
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

const ID = '4s-variables-ex2';
const entry = CATALOG.find(e => e.id === ID)!;

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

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
  'va2a2a',
  'va2a2b',
  'va2a2c',
  'va2a3',
  'va2a4',
  'va2b1',
  'va2b2',
  'va2b3',
  'va2b4',
  'va2b5',
] as const;
type Q = (typeof QUESTIONS)[number];

/** va2a2a → ma2a, va2b1 → mb1. */
const methodOf = (q: Q): string => `m${q.slice(3)}`;

const STEPS: Record<Q, () => StudentAct[]> = {
  va2a2a: () => [pick('k_bin'), line('0,95^10'), line('0,599'), pick('k_ok')],
  va2a2b: () => [pick('k_comp'), line('1-0,95^10'), line('0,401'), pick('k_ok')],
  va2a2c: () => [pick('k_ok'), line('45*0,05^2*0,95^8'), line('0,075'), pick('k_ok')],
  va2a3: () => [
    line('0*0,95+1*0,05=0,05'),
    line('10*0,05=0,5'),
    line('0,05*0,95=0,0475'),
    line('10*0,0475=0,475'),
    pick('k_ok'),
  ],
  va2a4: () => [
    line('0,95^n<=0,05'),
    pick('k_flip'),
    line('n>=ln(0,05)/ln(0,95)'),
    line(v('nMin')),
  ],
  va2b1: () => [pick('k_ok'), line('λ=-1/2*ln(0,8)'), line('0,112')],
  va2b2: () => [pick('k_ok'), pick('k_ok'), line('1-e^(-4λ)=1-0,8^2=0,36')],
  va2b3: () => [pick('k_ok'), pick('k_ok'), line('e^(-5λ)/e^(-3λ)=e^(-2λ)=0,8')],
  va2b4: () => [pick('k_ok'), line('t=ln(2)/λ'), line('6,213'), line('75')],
  va2b5: () => [pick('k_ok'), line('0,8'), line('0,8*0,8*0,8=0,512')],
};

const REASONS: Record<Q, string[]> = {
  va2a2a: ['pick_ok', 'credit', 'credit', 'pick_ok'],
  va2a2b: ['pick_ok', 'credit', 'credit', 'pick_ok'],
  va2a2c: ['pick_ok', 'credit', 'credit', 'pick_ok'],
  va2a3: ['credit', 'credit', 'credit', 'credit', 'pick_ok'],
  va2a4: ['credit', 'pick_ok', 'credit', 'credit'],
  va2b1: ['pick_ok', 'credit', 'credit'],
  va2b2: ['pick_ok', 'pick_ok', 'credit'],
  va2b3: ['pick_ok', 'pick_ok', 'credit'],
  va2b4: ['pick_ok', 'credit', 'credit', 'credit'],
  va2b5: ['pick_ok', 'credit', 'credit'],
};

function recipeAct(ctx: QuestionCtx, q: Q): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

/**
 * B.2 and B.3: the graphs' references carry λ as -k*ln(0.6) with a decimal
 * point the pad does not read, so he writes the lines a student writes.
 */
const SIM_LINES: Record<string, string[]> = {
  'mb2.sim_same': ['1-e^(-6λ)=1-0,6^2=0,64'],
  'mb2.sim_twist': ['e^(-2λ)=0,9^2=0,81'],
  'mb3.sim_same': ['e^(-4λ)/e^(-3λ)=e^(-λ)=0,9'],
  'mb3.sim_twist': ['e^(-5λ)/e^(-2λ)=e^(-3λ)=0,7'],
};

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
  it('loads, with its ten questions and its warm-up', () => {
    expect(entry.result.ok).toBe(true);
    expect(loaded().exercise.parts.map(p => p.id)).toEqual([...QUESTIONS]);
    expect(loaded().exercise.warmup?.start.length).toBeGreaterThanOrEqual(3);
    expect(loaded().exercise.reviewed).toBe(false);
  });

  it('the engine values (smallest n, three components)', () => {
    expect(v('nMin')).toBe('59');
    expect(v('pAll')).toBe('64/125');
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

  it('A.1: B(10 ; 0,95) (failure taken as success) is a wrong pick', () => {
    const r = playOn(ID, 'va2a2a', [pick('k_q')]);
    expect(r.reasons.at(-1)).toBe('pick_wrong');
    expect(r.at).toBe('ma2a.c_idea');
  });

  it('A.4: 58 (the bound rounded down) is a named slip', () => {
    slipOf('va2a4', [...STEPS.va2a4().slice(0, 3), line('58')], 'ma4.c_small', 'smallest_n_rounds_down');
  });

  it('B.2: e^(−4λ) alone (the side swapped) is not credited', () => {
    const r = playOn(ID, 'va2b2', [pick('k_ok'), pick('k_ok'), line('e^(-4λ)')]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe('mb2.c_value');
  });

  it('B.4: 74 months (rounded down) is not credited', () => {
    const r = playOn(ID, 'va2b4', [...STEPS.va2b4().slice(0, 3), line('74')]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe('mb4.c_months');
  });

  it('B.5: adding the three probabilities is a wrong pick', () => {
    const r = playOn(ID, 'va2b5', [pick('k_add')]);
    expect(r.reasons.at(-1)).toBe('pick_wrong');
    expect(r.at).toBe('mb5.c_indep');
  });

  it.each(['va2a2a', 'va2a4', 'va2b3'] as const)(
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
