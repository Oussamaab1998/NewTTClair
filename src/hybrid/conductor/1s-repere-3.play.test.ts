/**
 * 1s-repere-3 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the trip, the right picks and lines to the recipe, the two
 * similar questions, typical slips named at once (with the staircase the
 * pinned figure draws after «Vérifier»), and «ما نعرفش».
 *
 * The pack V slice V2 pilot (docs/content/PACK_V_PLAN.md, mockup A):
 * `curve_draw` for the placing, `repere_values` for the rest, each line
 * judged by src/engine/repere.ts on the fixed figure A(−2 ; 1), B(2 ; 3),
 * C(4 ; −1). No value is typed here as a fact: the forms are the content's
 * goals, which the template checks against the figure when the graph is built.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 1s-aff-1.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import type { Graph } from '../../method/graph';
import { reviewSimilar } from '../../method/replies';
import { roadView } from '../tour/tour';
import { boardVectorArrows } from '../vectorArrows';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '1s-repere-3';
const entry = CATALOG.find(e => e.id === ID)!;

const QUESTIONS = ['rp3Q1', 'rp3Q2', 'rp3Q3', 'rp3Q4', 'rp3Q5', 'rp3Q6a', 'rp3Q6b'] as const;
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
  // look (pick), the three points on the grid, conclude (pick)
  rp3Q1: () => [P, ...L('A(-2;1) B(2;3) C(4;-1)'), P],
  rp3Q2: () => [
    P,
    ...L('vec(AB) = col(2-(-2);3-1) = col(4;2)', 'vec(BC) = col(4-2;-1-3) = col(2;-4)', 'vec(AC) = col(4-(-2);-1-1) = col(6;-2)'),
    P,
  ],
  rp3Q3: () => [
    P,
    ...L(
      'AB = sqrt((2-(-2))^(2)+(3-1)^(2)) = sqrt(20) = 2sqrt(5)',
      'BC = sqrt((4-2)^(2)+(-1-3)^(2)) = sqrt(20) = 2sqrt(5)',
      'AC = sqrt((4-(-2))^(2)+(-1-1)^(2)) = sqrt(40) = 2sqrt(10)',
    ),
    P,
  ],
  rp3Q4: () => [P, ...L('AB^(2) + BC^(2) = 20 + 20 = 40', 'AC^(2) = 6^(2) + (-2)^(2) = 40', 'ABC rectangle isocèle en B'), P],
  rp3Q5: () => [P, ...L('K((-2+4)/2 ; (1+(-1))/2) = (1;0)'), P],
  rp3Q6a: () => [P, ...L('vec(AD) = (x+2 ; y-1)', '(x+2 ; y-1) = (2 ; -4)', 'x + 2 = 2', 'x = 0', 'y = -3', 'D(0;-3)'), P],
  rp3Q6b: () => [P, ...L('((2+0)/2 ; (3+(-3))/2) = (1;0)', 'ABCD parallélogramme', 'ABCD carré'), P],
};

/** His lines on each similar question (their figures: q.py FIG2, FIG3, FIG4). */
const SIMILAR: Record<Q, Record<Sim, () => string[]>> = {
  rp3Q1: { same: () => ['E(1;-2) F(3;2) G(-1;0)'], twist: () => ['R(-2;-1) S(0;3)'] },
  rp3Q2: { same: () => ['vec(EF) = col(3-1;2-(-2)) = col(2;4)'], twist: () => ['vec(FG) = col(-1-3;0-2) = col(-4;-2)'] },
  rp3Q3: {
    same: () => ['EF = sqrt((3-1)^(2)+(2-(-2))^(2)) = sqrt(20) = 2sqrt(5)'],
    twist: () => ['RS = sqrt((4-1)^(2)+(2-1)^(2)) = sqrt(10)'],
  },
  rp3Q4: {
    same: () => ['RS = sqrt((4-1)^(2)+(2-1)^(2)) = sqrt(10)', 'RT = sqrt((2-1)^(2)+(4-1)^(2)) = sqrt(10)', 'RST isocèle en R'],
    twist: () => ['MN^(2) + NP^(2) = 10 + 10 = 20', 'MP^(2) = 4^(2) + (-2)^(2) = 20', 'MNP rectangle en N'],
  },
  rp3Q5: { same: () => ['L((1+3)/2 ; (-2+2)/2) = (2;0)'], twist: () => ['P((1+2)/2 ; (1+4)/2) = (3/2;5/2)'] },
  rp3Q6a: {
    same: () => ['vec(GH) = (x+1 ; y)', '(x+1 ; y) = (2 ; 4)', 'x = 1', 'y = 4', 'H(1;4)'],
    twist: () => ['vec(RU) = (x-1 ; y-1)', '(x-1 ; y-1) = (-2 ; 2)', 'x = -1', 'y = 3', 'U(-1;3)'],
  },
  rp3Q6b: {
    same: () => ['((3+1)/2 ; (2+(-2))/2) = (2;0)', 'MNPQ parallélogramme'],
    twist: () => ['MN = sqrt((3-0)^(2)+(2-1)^(2)) = sqrt(10)', 'NP = sqrt((4-3)^(2)+(-1-2)^(2)) = sqrt(10)', 'MNPQ losange'],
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
  it('loads, with its warm-up, every part in order, reviewed: false', () => {
    expect(entry.result.ok).toBe(true);
    if (!entry.result.ok) {
      return;
    }
    expect(entry.result.loaded.exercise.parts.map(p => p.id)).toEqual([...QUESTIONS]);
    expect(entry.result.loaded.exercise.warmup?.start.length).toBeGreaterThanOrEqual(3);
    expect(entry.result.loaded.exercise.reviewed).toBe(false);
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
    // Every question has its two similar questions, the placing too (its own grid).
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
    for (const q of ['rp3Q1', 'rp3Q2', 'rp3Q6b'] as const) {
      const r = playOn(ID, q, [dontKnow, ...STEPS[q]()]);
      expect(r.at).toBe(`${methodOf(q)}.recipe`);
    }
  });
});

describe(`${ID}: slips named at once`, () => {
  /** His last line: the board's reason, where he stays, and the slip it names. */
  const lastLine = (q: Q, acts: StudentAct[]) => {
    const r = playOn(ID, q, acts);
    return { r, reason: r.reasons.at(-1), at: r.at, state: JSON.stringify(r.state) };
  };

  it('1: C placed with its ordinate positive is refused', () => {
    const { reason, at } = lastLine('rp3Q1', [P, ...L('A(-2;1) B(2;3) C(4;1)')]);
    expect(reason).not.toBe('credit');
    expect(at).toBe('mrp3Q1.c_place1');
  });

  it('2: x_B − x_C for →BC (mockup A) is named at once, and the figure draws →BC dashed with its staircase', () => {
    const wrong = 'vec(BC) = col(2-4;3-(-1))';
    const before = ['vec(AB) = col(2-(-2);3-1) = col(4;2)'];
    const { r, reason, at, state } = lastLine('rp3Q2', [P, ...L(...before, wrong)]);
    expect(reason).toBe('slip_first');
    expect(at).toBe('mrp3Q2.c_coords2');
    expect(state).toContain('rep_order');
    // The screen keeps his sent line with the board's reason (HybridLessonScreen → boardVectorArrows).
    const sent = [{ his: [{ kind: 'typed', raw: wrong }], reason: reason! }];
    expect(boardVectorArrows(r.ctx.pack.main?.graph, 'coords2', sent)).toEqual([{ from: 'B', to: 'C', tone: 'off' }]);
    // The pinned figure of this question draws the grid (each arrow gets its staircase there).
    const fig = (entry.result.ok ? entry.result.loaded.exercise.parts.find(p => p.id === 'rp3Q2')?.figure : undefined) as
      | { spec: { props: { grid?: unknown } } }
      | undefined;
    expect(fig?.spec.props.grid).toEqual({ x: [-3, 5], y: [-4, 4] });
  });

  it('2: x and y swapped is named at once', () => {
    const { reason, state } = lastLine('rp3Q2', [P, ...L('vec(AB) = col(2;4)')]);
    expect(reason).toBe('slip_first');
    expect(state).toContain('rep_swap');
  });

  it('3: the distance without its root is named at once', () => {
    const { reason, at, state } = lastLine('rp3Q3', [P, ...L('AB = 4^(2)+2^(2) = 20')]);
    expect(reason).toBe('slip_first');
    expect(at).toBe('mrp3Q3.c_coords');
    expect(state).toContain('rep_no_root');
  });

  it('3: the distance in two lines: the root, then simplified', () => {
    const r = playOn(ID, 'rp3Q3', [P, ...L('AB = sqrt((2-(-2))^(2)+(3-1)^(2)) = sqrt(20)', '= 2sqrt(5)')]);
    expect(r.reasons.slice(-2)).toEqual(['line_note', 'credit']);
    expect(r.at).toBe('mrp3Q3.c_coords2');
  });

  it('5: the midpoint without dividing by two is named at once', () => {
    const { reason, state } = lastLine('rp3Q5', [P, ...L('K(-2+4 ; 1+(-1))')]);
    expect(reason).toBe('slip_first');
    expect(state).toContain('rep_mid_half');
  });

  it('6.a: D(x ; y) with the start minus the end is not credited', () => {
    const { reason, at } = lastLine('rp3Q6a', [P, ...L('vec(AD) = (x-2 ; y-1)')]);
    expect(reason).not.toBe('credit');
    expect(at).toBe('mrp3Q6a.c_coords');
  });

  it('6.b: the claim chain, and ABDC in the wrong order is named at once', () => {
    const mid = '((2+0)/2 ; (3+(-3))/2) = (1;0)';
    const bare = playOn(ID, 'rp3Q6b', [P, line('(1;0)')]);
    expect(bare.reasons.at(-1)).not.toBe('credit');
    const { reason, at, state } = lastLine('rp3Q6b', [P, ...L(mid, 'ABDC parallélogramme')]);
    expect(reason).toBe('slip_first');
    expect(at).toBe('mrp3Q6b.c_claim');
    expect(state).toContain('rp3_ordre_sommets');
    const chain = playOn(ID, 'rp3Q6b', [P, ...L(mid, 'ABCD parallélogramme', 'ABCD carré')]);
    expect(chain.reasons.slice(-3)).toEqual(['credit', 'credit', 'credit']);
    expect(chain.at).toBe('mrp3Q6b.c_conclude');
  });

  it('a wrong card is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'rp3Q2', [pick('k_ordre'), P]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('mrp3Q2.c_coords');
  });
});
