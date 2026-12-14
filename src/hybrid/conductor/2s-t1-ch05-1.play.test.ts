/**
 * 2s-t1-ch05-1 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the trip, the right picks and lines to the recipe, the two
 * similar questions, typical slips named at once, and «ما نعرفش».
 *
 * Questions 1 to 4 are pack V1 (`vec_lines`, `vec_claim`, `geo_claims` on the
 * free triangle ABC, judged in every position); question 5 is pack V2
 * (`repere_values` in the repère (A, →AB, →AC), judged on A(0 ; 0), B(1 ; 0),
 * C(0 ; 1): coordinates, det and alignment do not change under an affine map).
 * No value is typed here as a fact: the forms are the content's goals, which
 * the templates check against the figure when the graph is built.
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

const ID = '2s-t1-ch05-1';
const entry = CATALOG.find(e => e.id === ID)!;

const QUESTIONS = ['c51Q1', 'c51Q2a', 'c51Q2b', 'c51Q3a', 'c51Q3b', 'c51Q3c', 'c51Q3d', 'c51Q4', 'c51Q5a', 'c51Q5b', 'c51Q5c', 'c51Q5d'] as const;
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

const STEPS: Record<Q, () => StudentAct[]> = {
  c51Q1: () => [
    P,
    ...L(
      'vec(MA)-vec(MB)+vec(BC)-vec(AC)=vec(BM)+vec(MA)+vec(BC)+vec(CA)=vec(BA)+vec(BA)=2vec(BA)',
      '3vec(AB)-2vec(AC)+2vec(BC)=3vec(AB)-2vec(AC)-2vec(AB)+2vec(AC)=vec(AB)',
    ),
    P,
  ],
  c51Q2a: () => [
    P,
    ...L('2vec(EA)+vec(EB)=vec(0)', '2vec(EA)+vec(EA)+vec(AB)=vec(0)', '3vec(EA)=-vec(AB)', 'vec(AE)=1/3vec(AB)'),
    ...L('vec(CF)=2vec(FA)', 'vec(CA)+vec(AF)=-2vec(AF)', '3vec(AF)=vec(AC)', 'vec(AF)=1/3vec(AC)'),
    P,
  ],
  c51Q2b: () => [P, ...L('vec(EF)=vec(EA)+vec(AF)=-1/3vec(AB)+1/3vec(AC)=1/3vec(BC)', '(EF) // (BC)'), P],
  // The end as the statement prints it, factored (the V1 judge accepts k·(sum), 2026-12-14).
  c51Q3a: () => [P, ...L('3vec(GA)+vec(AB)+vec(AC)=vec(0)', 'vec(AG)=1/3(vec(AB)+vec(AC))'), P],
  c51Q3b: () => [P, ...L('vec(AE)+vec(AF)=1/3vec(AB)+1/3vec(AC)=vec(AG)', 'AEGF parallélogramme'), P],
  c51Q3c: () => [P, ...L('J = A*G'), P],
  c51Q3d: () => [P, ...L('vec(AJ)=1/2vec(AG)=1/3vec(AI)'), P],
  c51Q4: () => [
    P,
    ...L(
      'vec(PI)=vec(PA)+vec(AI)=-2vec(AB)+1/2vec(AB)+1/2vec(AC)=-3/2vec(AB)+1/2vec(AC)',
      'vec(PQ)=vec(PA)+vec(AQ)=-2vec(AB)+2/3vec(AC)=4/3vec(PI)',
      'P, I, Q alignés',
    ),
    P,
  ],
  c51Q5a: () => [P, ...L('I((1+0)/2 ; (0+1)/2) = (1/2;1/2)', 'G(1/3;1/3)', 'E(1/3;0)'), P],
  c51Q5b: () => [P, ...L('F(0;1/3)', 'P(2;0)', 'Q(0;2/3)'), P],
  c51Q5c: () => [P, ...L('vec(EF) = col(0-1/3;1/3-0) = col(-1/3;1/3)', 'det(vec(EF), vec(BC)) = (-1/3)*1-(1/3)*(-1) = 0', '(EF) // (BC)'), P],
  c51Q5d: () => [P, ...L('det(vec(PI), vec(PQ)) = (-3/2)*(2/3)-(1/2)*(-2) = 0', 'P, I, Q alignés'), P],
};

/** His lines on each similar question (their figures: q.py TRI, q5.py RF2). */
const SIMILAR: Record<Q, Record<Sim, () => string[]>> = {
  c51Q1: {
    same: () => ['vec(NR)-vec(NS)+vec(ST)-vec(RT)=vec(SN)+vec(NR)+vec(ST)+vec(TR)=vec(SR)+vec(SR)=2vec(SR)'],
    twist: () => ['2vec(RS)-3vec(RT)+3vec(ST)=2vec(RS)-3vec(RT)-3vec(RS)+3vec(RT)=-vec(RS)'],
  },
  c51Q2a: {
    same: () => ['2vec(UR)+vec(US)=vec(0)', '2vec(UR)+vec(UR)+vec(RS)=vec(0)', '3vec(UR)=-vec(RS)', 'vec(RU)=1/3vec(RS)'],
    twist: () => ['vec(TY)=3vec(YR)', 'vec(TR)+vec(RY)=-3vec(RY)', '4vec(RY)=vec(RT)', 'vec(RY)=1/4vec(RT)'],
  },
  c51Q2b: {
    same: () => ['vec(UW)=vec(UR)+vec(RW)=-1/3vec(RS)+1/3vec(RT)=1/3vec(ST)', '(UW) // (ST)'],
    twist: () => ['vec(XY)=vec(XR)+vec(RY)=-1/4vec(RS)+1/4vec(RT)=1/4vec(ST)', '(XY) // (ST)'],
  },
  c51Q3a: {
    same: () => ['3vec(HR)+vec(RS)+vec(RT)=vec(0)', 'vec(RH)=1/3vec(RS)+1/3vec(RT)'],
    twist: () => ['vec(SH)=1/3vec(SR)+1/3vec(ST)'],
  },
  c51Q3b: {
    same: () => ['vec(RU)+vec(RW)=1/3vec(RS)+1/3vec(RT)=vec(RH)', 'RUHW parallélogramme'],
    twist: () => ['vec(XY)=vec(XR)+vec(RY)=-1/4vec(RS)+1/4vec(RT)=1/4vec(ST)', '(XY) // (ST)'],
  },
  c51Q3c: { same: () => ['L = R*H'], twist: () => ["K = R*N'"] },
  c51Q3d: {
    same: () => ["vec(RL')=1/2vec(RH)=1/3vec(RK)"],
    twist: () => ['vec(HK)=vec(HR)+vec(RK)=-2/3vec(RK)+vec(RK)=1/3vec(RK)'],
  },
  c51Q4: {
    same: () => ['vec(VZ)=vec(VR)+vec(RZ)=-2vec(RS)+2/3vec(RT)=4/3vec(VK)', 'V, K, Z alignés'],
    twist: () => ['vec(RH)=1/3vec(RS)+1/3vec(RT)=2/3vec(RK)', 'R, H, K alignés'],
  },
  c51Q5a: { same: () => ['K((1+0)/2 ; (0+1)/2) = (1/2;1/2)', 'H(1/3;1/3)'], twist: () => ['X(1/4;0)', 'Y(0;3/4)'] },
  c51Q5b: { same: () => ['N(3;0)', 'W(0;1/3)'], twist: () => ['L(0;1/2)', 'U(1/3;0)'] },
  c51Q5c: {
    same: () => ['det(vec(UW), vec(ST)) = (-1/3)*1-(1/3)*(-1) = 0', '(UW) // (ST)'],
    twist: () => ['det(vec(XL), vec(ST)) = (-1/4)*1-(1/2)*(-1) = 1/4'],
  },
  c51Q5d: {
    same: () => ['det(vec(NK), vec(NV)) = (-5/2)*(3/5)-(1/2)*(-3) = 0', 'N, K, V alignés'],
    twist: () => ['det(vec(RH), vec(RK)) = (1/3)*(1/2)-(1/3)*(1/2) = 0', 'R, H, K alignés'],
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
    for (const q of ['c51Q1', 'c51Q3a', 'c51Q5c'] as const) {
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

  it('1: −→MB kept as →MB (the minus forgotten) is named', () => {
    const { reason, at, state } = lastLine('c51Q1', [P, line('vec(MA)-vec(MB)+vec(BC)-vec(AC)=2vec(AB)')]);
    expect(reason).toBe('slip_first');
    expect(at).toBe('mc51Q1.c_vector');
    expect(state).toContain('c51_moins_oublie');
  });

  it('3.a: two thirds instead of one third is named; the expanded end finishes too', () => {
    const { reason, state } = lastLine('c51Q3a', [P, line('vec(AG)=2/3vec(AB)+2/3vec(AC)')]);
    expect(reason).toBe('slip_first');
    expect(state).toContain('c51_centre_deux_tiers');
    const r = playOn(ID, 'c51Q3a', [P, ...L('3vec(GA)+vec(AB)+vec(AC)=vec(0)', 'vec(AG)=1/3vec(AB)+1/3vec(AC)')]);
    expect(r.at).toBe('mc51Q3a.c_conclude');
  });

  it('3.b: AEFG (the vertices out of order) is named', () => {
    const { reason, at, state } = lastLine('c51Q3b', [P, ...L('vec(AE)+vec(AF)=1/3vec(AB)+1/3vec(AC)=vec(AG)', 'AEFG parallélogramme')]);
    expect(reason).toBe('slip_first');
    expect(at).toBe('mc51Q3b.c_claim');
    expect(state).toContain('c51_ordre_sommets');
  });

  it('5.a: G(2/3 ; 2/3) is named', () => {
    const { reason, at, state } = lastLine('c51Q5a', [P, ...L('I((1+0)/2 ; (0+1)/2) = (1/2;1/2)', 'G(2/3;2/3)')]);
    expect(reason).toBe('slip_first');
    expect(at).toBe('mc51Q5a.c_coords2');
    expect(state).toContain('c51_centre_deux_tiers');
  });

  it('5.b: P on the wrong side of A is named', () => {
    const { reason, state } = lastLine('c51Q5b', [P, ...L('F(0;1/3)', 'P(-1;0)')]);
    expect(reason).toBe('slip_first');
    expect(state).toContain('c51_symetrique_sens');
  });

  it('5.c: the determinant with a + is not credited', () => {
    const { reason, at } = lastLine('c51Q5c', [P, ...L('vec(EF) = col(0-1/3;1/3-0) = col(-1/3;1/3)', 'det(vec(EF), vec(BC)) = (-1/3)*1+(1/3)*(-1)')]);
    expect(reason).not.toBe('credit');
    expect(at).toBe('mc51Q5c.c_coords2');
  });

  it('a wrong card is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'c51Q2a', [pick('k_rev'), P]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('mc51Q2a.c_vector');
  });
});
