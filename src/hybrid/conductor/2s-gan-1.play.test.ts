/**
 * 2s-gan-1 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the trip, the right picks and lines to the recipe, the two
 * similar questions, typical slips named at once, and «ما نعرفش».
 *
 * Pack V2 (`repere_values`, `repere_equations`, judged by
 * src/engine/repere.ts on the fixed repère A(−2 ; 1), B(2 ; 3), C(4 ; −1)),
 * with the pieces added for this exercise: `meet` (a linear equation true at
 * the unknown point is a step: E(x ; 0) in 1.c, the meeting point L in 5.b)
 * and nameless values (the slope, d(C, (AB)), D ∈ Δ). No value is typed here
 * as a fact: the forms are the content's goals, which the templates check
 * against the figure when the graph is built.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 1s-repere-3.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import type { Graph } from '../../method/graph';
import { reviewSimilar } from '../../method/replies';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '2s-gan-1';
const entry = CATALOG.find(e => e.id === ID)!;

const QUESTIONS = [
  'gan1Q1a',
  'gan1Q1b',
  'gan1Q1c',
  'gan1Q2a',
  'gan1Q2b',
  'gan1Q2c',
  'gan1Q3a',
  'gan1Q3a2',
  'gan1Q3b',
  'gan1Q3c',
  'gan1Q4a',
  'gan1Q4b',
  'gan1Q5a',
  'gan1Q5b',
  'gan1Q5c',
] as const;
type Q = (typeof QUESTIONS)[number];
type Sim = 'same' | 'twist';

const methodOf = (q: string): string => `m${q}`;

function answerAt(ctx: QuestionCtx, frameId: string): ResolvedAnswer & { graph: Graph } {
  const a = ctx.loaded.answers.get(stepKey.main(ctx.questionId, frameId)) as ResolvedAnswer | undefined;
  if (a?.kind !== 'method' || !('graph' in a)) {
    throw new Error(`${ctx.questionId}/${frameId} has no graph`);
  }
  return a as ResolvedAnswer & { graph: Graph };
}

/** His acts to the recipe, in plan order: the right card is always `k_ok`. */
const P = pick('k_ok');
const L = (...raws: string[]): StudentAct[] => raws.map(line);

const D_LINES = ['vec(AD) = (x+2 ; y-1)', '(x+2 ; y-1) = (2 ; -4)', 'x = 0', 'y = -3', 'D(0;-3)'];
const MEET_LINES = ['y = 3x - 3', 'x - 2(3x - 3) + 4 = 0', '-5x + 10 = 0', 'x = 2', 'y = 3', 'L(2;3)'];

const STEPS: Record<Q, () => StudentAct[]> = {
  gan1Q1a: () => [P, ...L('vec(AB) = col(2-(-2);3-1) = col(4;2)', 'vec(AC) = col(4-(-2);-1-1) = col(6;-2)'), P],
  gan1Q1b: () => [P, ...L('det(vec(AB), vec(AC)) = 4*(-2) - 6*2 = -20'), P],
  gan1Q1c: () => [P, ...L('vec(AE) = (x+2 ; -1)', 'det(vec(AB), vec(AE)) = 4*(-1)-(x+2)*2 = -2x-8', '-2x-8 = 0', 'x = -4', 'E(-4;0)'), P],
  gan1Q2a: () => [P, ...L('M ∈ (AB) ⟺ det(vec(AM), vec(AB)) = 0 ⟺ (x+2)*2 - 4(y-1) = 0 ⟺ 2x - 4y + 8 = 0 ⟺ x - 2y + 4 = 0'), P],
  gan1Q2b: () => [P, ...L('x - 2y + 4 = 0 ⟺ 2y = x + 4 ⟺ y = 1/2x + 2'), P],
  gan1Q2c: () => [P, ...L('det(vec(CM), col(2;1)) = 0 ⟺ (x-4)*1 - 2(y+1) = 0 ⟺ x - 2y - 6 = 0'), P],
  gan1Q3a: () => [P, ...L('(-1-3)/(4-2) = -2', 'y = -2(x-2) + 3 ⟺ y = -2x + 7'), P],
  gan1Q3a2: () => [P, ...L('1/2 * (-2) = -1', '(AB) ⟂ (BC)'), P],
  gan1Q3b: () => [
    P,
    ...L('BA = sqrt((-4)^(2) + (-2)^(2)) = sqrt(20) = 2sqrt(5)', 'BC = sqrt(2^(2) + (-4)^(2)) = sqrt(20) = 2sqrt(5)', 'ABC rectangle isocèle en B'),
    P,
  ],
  gan1Q3c: () => [P, ...L(...D_LINES, '0 - 2*(-3) - 6 = 0', 'ABCD carré'), P],
  gan1Q4a: () => [P, ...L('abs(4 - 2*(-1) + 4)/sqrt(1^(2) + (-2)^(2)) = 10/sqrt(5) = 2sqrt(5)'), P],
  gan1Q4b: () => [P, ...L('AB^(2) = (2sqrt(5))^(2) = 20'), P],
  gan1Q5a: () => [P, ...L('I((-2+4)/2 ; (1+(-1))/2) = (1;0)', '6(x-1) - 2(y-0) = 0 ⟺ 6x - 2y - 6 = 0 ⟺ 3x - y - 3 = 0'), P],
  gan1Q5b: () => [P, ...L('3*(-2) - (-1)*1 = -5', ...MEET_LINES, 'L = B'), P],
  gan1Q5c: () => [P, ...L('3*0 - (-3) - 3 = 0', '(BD) médiatrice de [AC]'), P],
};

/**
 * His lines on each similar question. Their repères (q.py): P(1 ; 2), Q(4 ; 3),
 * R(2 ; −1), J = Q*R, W with →RW = →PQ; S(1 ; 0), T(3 ; 1), U(2 ; 3), V with →SV = →TU.
 */
const SIMILAR: Record<Q, Record<Sim, () => string[]>> = {
  gan1Q1a: {
    same: () => ['vec(PQ) = col(4-1;3-2) = col(3;1)', 'vec(PR) = col(2-1;-1-2) = col(1;-3)'],
    twist: () => ['vec(TU) = col(2-3;3-1) = col(-1;2)', 'vec(TS) = col(1-3;0-1) = col(-2;-1)'],
  },
  gan1Q1b: {
    same: () => ['det(vec(PQ), vec(PR)) = 3*(-3) - 1*1 = -10'],
    twist: () => ['det(vec(ST), vec(VU)) = 2*1 - 1*2 = 0'],
  },
  gan1Q1c: {
    same: () => ['vec(PF) = (x-1 ; -2)', 'det(vec(PQ), vec(PF)) = 3*(-2)-1*(x-1) = -x-5', '-x-5 = 0', 'x = -5', 'F(-5;0)'],
    twist: () => ['vec(PG) = (-1 ; y-2)', 'det(vec(PR), vec(PG)) = 1*(y-2)-(-3)*(-1) = y-5', 'y-5 = 0', 'y = 5', 'G(0;5)'],
  },
  gan1Q2a: {
    same: () => ['det(vec(PM), vec(PQ)) = 0 ⟺ (x-1)*1 - 3(y-2) = 0 ⟺ x - 3y + 5 = 0'],
    twist: () => ['det(vec(PM), vec(PR)) = 0 ⟺ (x-1)*(-3) - 1*(y-2) = 0 ⟺ 3x + y - 5 = 0'],
  },
  gan1Q2b: {
    same: () => ['3x + y - 5 = 0 ⟺ y = -3x + 5'],
    twist: () => ['x - 3y + 5 = 0 ⟺ 3y = x + 5 ⟺ y = 1/3x + 5/3'],
  },
  gan1Q2c: {
    same: () => ['det(vec(RM), col(3;1)) = 0 ⟺ (x-2)*1 - 3(y+1) = 0 ⟺ x - 3y - 5 = 0'],
    twist: () => ['det(vec(QM), col(1;-3)) = 0 ⟺ (x-4)*(-3) - 1*(y-3) = 0 ⟺ 3x + y - 15 = 0'],
  },
  gan1Q3a: {
    same: () => ['(-1-3)/(2-4) = 2', 'y = 2(x-4) + 3 ⟺ y = 2x - 5'],
    twist: () => ['(3-0)/(2-1) = 3', 'y = 3(x-1) + 0 ⟺ y = 3x - 3'],
  },
  gan1Q3a2: {
    same: () => ['1/3 * (-3) = -1', '(PQ) ⟂ (PR)'],
    twist: () => ['3 * (-1/3) = -1', '(SU) ⟂ (TV)'],
  },
  gan1Q3b: {
    same: () => ['TS = sqrt((1-3)^(2) + (0-1)^(2)) = sqrt(5)', 'TU = sqrt((2-3)^(2) + (3-1)^(2)) = sqrt(5)', 'STU rectangle isocèle en T'],
    twist: () => ['PQ = sqrt(3^(2) + 1^(2)) = sqrt(10)', 'PR = sqrt(1^(2) + (-3)^(2)) = sqrt(10)', 'PQR rectangle isocèle en P'],
  },
  gan1Q3c: {
    same: () => ['vec(SV) = (x-1 ; y)', '(x-1 ; y) = (-1 ; 2)', 'x = 0', 'y = 2', 'V(0;2)', '0 - 2*2 + 4 = 0', 'STUV carré'],
    twist: () => ['vec(RW) = (x-2 ; y+1)', '(x-2 ; y+1) = (3 ; 1)', 'x = 5', 'y = 0', 'W(5;0)', 'PRWQ carré'],
  },
  gan1Q4a: {
    same: () => ['abs(2 - 2*3 - 1)/sqrt(1^(2) + (-2)^(2)) = 5/sqrt(5) = sqrt(5)'],
    twist: () => ['abs(0 - 3*0 + 5)/sqrt(1^(2) + (-3)^(2)) = 5/sqrt(10) = sqrt(10)/2'],
  },
  gan1Q4b: {
    same: () => ['ST^(2) = 2^(2) + 1^(2) = 5'],
    twist: () => ['PQ^(2) = 3^(2) + 1^(2) = 10'],
  },
  gan1Q5a: {
    same: () => ['J((4+2)/2 ; (3+(-1))/2) = (3;1)', '-2(x-3) - 4(y-1) = 0 ⟺ -2x - 4y + 10 = 0 ⟺ x + 2y - 5 = 0'],
    twist: () => ['(x-1) - 2(y-0) = 0 ⟺ x - 2y - 1 = 0'],
  },
  gan1Q5b: {
    same: () => ['1*2 - (-3)*1 = 5', 'x = 3y - 5', '3y - 5 + 2y - 5 = 0', '5y - 10 = 0', 'y = 2', 'x = 3*2 - 5 = 1', 'N(1;2)', 'N = P'],
    twist: () => ['x = 2y + 1', 'x = 3', 'y = 1', 'K(3;1)', 'K = T'],
  },
  gan1Q5c: {
    same: () => ['5 + 2*0 - 5 = 0', '(PW) médiatrice de [QR]'],
    twist: () => ['0 + 3*2 - 6 = 0', '(TV) médiatrice de [SU]'],
  },
};

function recipeAct(ctx: QuestionCtx, q: Q): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

const similarsOf = (ctx: QuestionCtx, q: Q): Sim[] =>
  (['same', 'twist'] as const).filter(s => ctx.frames.has(`${methodOf(q)}.sim_${s}`));

/** The reasons the board answers at once, with no AI. */
const INSTANT = new Set([
  'tour_done',
  'component_result',
  'dont_know',
  'pick_ok',
  'credit',
  'line_note',
  'recipe',
  'similar_line',
  'similar_review',
]);

describe(`${ID} on the board, no AI`, () => {
  it('loads, with its warm-up, every part in order, reviewed: false, no section', () => {
    expect(entry.result.ok).toBe(true);
    if (!entry.result.ok) {
      return;
    }
    expect(entry.result.loaded.exercise.parts.map(p => p.id)).toEqual([...QUESTIONS]);
    expect(entry.result.loaded.exercise.warmup?.start.length).toBeGreaterThanOrEqual(3);
    expect(entry.result.loaded.exercise.reviewed).toBe(false);
    expect((entry.result.loaded.exercise as { section?: unknown }).section).toBeUndefined();
  });

  it.each(QUESTIONS)('%s: the trip, every step, the recipe and the similar questions', q => {
    const ctx = ctxFor(ID, q);
    const m = methodOf(q);
    const steps = STEPS[q]();
    const toRecipe = playOn(ID, q, steps);
    expect(toRecipe.reasons[0]).toBe('tour_done');
    expect(toRecipe.reasons).not.toContain('pick_wrong');
    expect(toRecipe.at).toBe(`${m}.recipe`);
    const road = roadView(toRecipe.ctx, toRecipe.state);
    expect(road.steps.map(s => s.status)).toEqual(road.steps.map(() => 'done'));

    const sims = similarsOf(ctx, q);
    expect(sims).toHaveLength(2);
    const all = playOn(ID, q, [
      ...steps,
      recipeAct(ctx, q),
      ...sims.flatMap((s): StudentAct[] => [...SIMILAR[q][s]().map(line), { kind: 'continue' }]),
    ]);
    expect(all.state.done).toBe(true);
    expect(all.at).toBeNull();
    const tail = all.reasons.slice(toRecipe.reasons.length);
    expect(tail[0]).toBe('recipe');
    expect(tail.filter(r => r === 'similar_review')).toHaveLength(sims.length);
    expect(all.reasons.filter(r => !INSTANT.has(r))).toEqual([]);
  });

  it('each similar question: his lines credit every node of its graph', () => {
    for (const q of QUESTIONS) {
      const ctx = ctxFor(ID, q);
      for (const s of similarsOf(ctx, q)) {
        const a = answerAt(ctx, `${methodOf(q)}.sim_${s}`) as unknown as { graph: Graph; table: never };
        const r = reviewSimilar(a.graph, a.table, SIMILAR[q][s]());
        const credited = new Set(
          r.reviews.flatMap(x => [
            ...(x.outcome === 'credit' && x.nodeId ? [x.nodeId] : []),
            ...((x as { also?: string[] }).also ?? []),
          ]),
        );
        expect({ q, s, missing: a.graph.nodes.map(n => n.id).filter(n => !credited.has(n)) }).toEqual({
          q,
          s,
          missing: [],
        });
      }
    }
  });

  it('«ما نعرفش» on the first step gives help with no AI, and the step still plays', () => {
    for (const q of ['gan1Q1c', 'gan1Q4a', 'gan1Q5b'] as const) {
      const r = playOn(ID, q, [dontKnow, ...STEPS[q]()]);
      expect(r.at).toBe(`${methodOf(q)}.recipe`);
    }
  });
});

describe(`${ID}: slips named at once`, () => {
  /** His last line: the board's reason, where he stays, and the slip it names. */
  const lastLine = (q: Q, acts: StudentAct[]) => {
    const r = playOn(ID, q, acts);
    return { reason: r.reasons.at(-1), at: r.at, state: JSON.stringify(r.state) };
  };

  it('1.b: the determinant with a + is named', () => {
    const { reason, at, state } = lastLine('gan1Q1b', [P, line('det(vec(AB), vec(AC)) = 4*(-2) + 6*2 = 4')]);
    expect(reason).toBe('slip_first');
    expect(at).toBe('mgan1Q1b.c_coords');
    expect(state).toContain('gn1_det_plus');
  });

  it('1.c (meet): an equation not true at E is refused', () => {
    const { reason, at } = lastLine('gan1Q1c', [P, line('vec(AE) = (x-2 ; -1)')]);
    expect(reason).not.toBe('credit');
    expect(at).toBe('mgan1Q1c.c_coords');
  });

  it('3.b: the right angle at A is named', () => {
    const { reason, at, state } = lastLine('gan1Q3b', [
      P,
      ...L('BA = sqrt((-4)^(2) + (-2)^(2)) = sqrt(20) = 2sqrt(5)', 'BC = sqrt(2^(2) + (-4)^(2)) = sqrt(20) = 2sqrt(5)', 'ABC rectangle isocèle en A'),
    ]);
    expect(reason).toBe('slip_first');
    expect(at).toBe('mgan1Q3b.c_claim');
    expect(state).toContain('gn1_angle_sommet');
  });

  it('3.c: ABDC (the vertices out of order) is named', () => {
    const { reason, state } = lastLine('gan1Q3c', [P, ...L(...D_LINES, '0 - 2*(-3) - 6 = 0', 'ABDC carré')]);
    expect(reason).toBe('slip_first');
    expect(state).toContain('gn1_ordre_sommets');
  });

  it('3.c: a bare 0 for D ∈ Δ finishes nothing (given)', () => {
    const { reason, at } = lastLine('gan1Q3c', [P, ...L(...D_LINES, '0')]);
    expect(reason).not.toBe('credit');
    expect(at).toBe('mgan1Q3c.c_coords2');
  });

  it('4.a: the root forgotten in the denominator is named', () => {
    const { reason, at, state } = lastLine('gan1Q4a', [P, line('abs(4 - 2*(-1) + 4)/(1^(2) + (-2)^(2)) = 10/5 = 2')]);
    expect(reason).toBe('slip_first');
    expect(at).toBe('mgan1Q4a.c_coords');
    expect(state).toContain('gn1_dist_racine');
  });

  it('5.b (meet): a line through L checks, a line not through L is refused', () => {
    const ok = playOn(ID, 'gan1Q5b', [P, ...L('3*(-2) - (-1)*1 = -5', 'y = 3x - 3')]);
    expect(ok.reasons.at(-1)).toBe('line_note');
    const { reason, at } = lastLine('gan1Q5b', [P, ...L('3*(-2) - (-1)*1 = -5', 'y = 3x')]);
    expect(reason).not.toBe('credit');
    expect(at).toBe('mgan1Q5b.c_coords2');
  });

  it('a wrong card is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'gan1Q1a', [pick('k_ordre'), P]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('mgan1Q1a.c_coords');
  });
});
