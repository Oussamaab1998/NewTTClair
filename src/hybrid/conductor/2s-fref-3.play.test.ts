/**
 * 2s-fref-3 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), typical slips refused, a wrong card answered, and
 * «ما نعرفش». A homographic function f(x) = (2x + 1)/(x − 1) and the line
 * D′ : y = x − 1: `fn_equiv`, `fn_rewrite`, `ref_curve` (hyperbola),
 * `letter_lines`, `fn_variation_def`, `curve_draw` and `poly_sign`
 * (TableBuilder).
 *
 * The lines are his work; the engine decides each one (credit is asserted,
 * never assumed).
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 2s-fref-1.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import type { Graph } from '../../method/graph';
import { reviewSimilar } from '../../method/replies';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '2s-fref-3';
const entry = CATALOG.find(e => e.id === ID)!;

const QUESTIONS = [
  'fr3Q1a',
  'fr3Q1b',
  'fr3Q1c',
  'fr3Q2a',
  'fr3Q2b',
  'fr3Q3',
  'fr3Q4a',
  'fr3Q4b',
  'fr3Q4c',
  'fr3Q4c2',
] as const;
type Q = (typeof QUESTIONS)[number];
type Sim = 'same' | 'twist';

/** The drawings have no similar question (as the other curve_draw questions). */
const DRAWINGS: readonly Q[] = ['fr3Q3', 'fr3Q4a'];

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

const TABLE = 'tableau x: 0;1;4 | r1: - 0 + . + . + | r2: + . + . + 0 - | r3: - . - 0 + . + | p: + 0 - ‖ + 0 -';

const STEPS: Record<Q, StudentAct[]> = {
  // condition (pick), solve, D (pick)
  fr3Q1a: [P, ...L('x-1=0⇔x=1'), P],
  // idea (pick), rewrite, conclude (pick)
  fr3Q1b: [P, ...L('f(x)=(2(x-1)+3)/(x-1)=2+3/(x-1)'), P],
  // centre (x then y), asymptotes (vertical then horizontal), conclude (pick)
  fr3Q1c: [...L('(1)', '(2)', '(1)', '(2)'), P],
  // idea (pick), the difference, conclude (pick)
  fr3Q2a: [P, ...L('f(a)-f(b)=3/(a-1)-3/(b-1)=3(b-a)/((a-1)(b-1))'), P],
  // left of 1, right of 1, the table (pick)
  fr3Q2b: [...L('f(a)>f(b)', 'f(a)>f(b)'), P],
  // how to compute (pick), the six points, the asymptotes, reading (pick)
  fr3Q3: [P, ...L('A(-2;1) B(-1;0.5) C(0;-1) D(2;5) E(3;3.5) F(4;3)', '(D1):(1;0)(1;2) (D2):(0;2)(1;2)'), P],
  // the line (pick), D′ on the grid, the two points, reading (pick)
  fr3Q4a: [P, ...L('(D):(0;-1)(1;0)', 'A(0;-1) B(4;3)'), P],
  // condition (pick), solve, S (pick)
  fr3Q4b: [P, ...L('f(x)=x-1⇔2x+1=(x-1)^2⇔x^2-4x=0⇔x(x-4)=0⇔S={0;4}'), P],
  // idea (pick), rewrite, conclude (pick)
  fr3Q4c: [P, ...L('g(x)=(2x+1-(x-1)^2)/(x-1)=(-x^2+4x)/(x-1)=x(4-x)/(x-1)'), P],
  // the zeros (pick), the table, solve, the position (pick)
  fr3Q4c2: [P, ...L(TABLE, 'x(4-x)/(x-1)>0⇔S=]-∞;0[∪]1;4['), P],
};

/** His lines on each similar question. */
const SIMILAR: Record<Q, Record<Sim, string[]>> = {
  fr3Q1a: { same: ['x+3=0⇔x=-3'], twist: ['2x-5=0⇔2x=5⇔x=5/2'] },
  fr3Q1b: {
    same: ['g(x)=(3(x-2)+5)/(x-2)=3+5/(x-2)'],
    twist: ['g(x)=(2(x+2)-1)/(x+2)=2-1/(x+2)'],
  },
  fr3Q1c: { same: ['(2)', '(3)', '(2)', '(3)'], twist: ['(-2)', '(-1)', '(-2)', '(-1)'] },
  fr3Q2a: {
    same: ['g(a)-g(b)=5/(a-2)-5/(b-2)=5(b-a)/((a-2)(b-2))'],
    twist: ['g(a)-g(b)=-1/(a+2)+1/(b+2)=(a-b)/((a+2)(b+2))'],
  },
  fr3Q2b: { same: ['g(a)>g(b)', 'g(a)>g(b)'], twist: ['g(a)<g(b)', 'g(a)<g(b)'] },
  fr3Q3: { same: [], twist: [] },
  fr3Q4a: { same: [], twist: [] },
  fr3Q4b: {
    same: ['g(x)=x⇔x+6=x(x+2)⇔x^2+x-6=0⇔(x+3)(x-2)=0⇔S={-3;2}'],
    twist: ['g(x)=x+1⇔3x=(x+1)^2⇔x^2-x+1=0⇔S=∅'],
  },
  fr3Q4c: {
    same: ['g(x)=(x+6-x(x+2))/(x+2)=(-x^2-x+6)/(x+2)=(2-x)(x+3)/(x+2)'],
    twist: ['g(x)=(3x-(x+1)^2)/(x+1)=(-x^2+x-1)/(x+1)=-(x^2-x+1)/(x+1)'],
  },
  fr3Q4c2: {
    same: [
      'tableau x: -3;-2;2 | r1: + . + . + 0 - | r2: - 0 + . + . + | r3: - . - 0 + . + | p: + 0 - ‖ + 0 -',
      '(2-x)(x+3)/(x+2)>0⇔S=]-∞;-3[∪]-2;2[',
    ],
    twist: [
      'tableau x: -1;0;3 | r1: - . - . - 0 + | r2: - 0 + . + . + | r3: - . - 0 + . + | p: - 0 + ‖ - 0 +',
      '(x-3)(x+1)/x<0⇔S=]-∞;-1[∪]0;3[',
    ],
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
    const toRecipe = playOn(ID, q, STEPS[q]);
    expect(toRecipe.reasons[0]).toBe('tour_done');
    expect(toRecipe.reasons).not.toContain('pick_wrong');
    expect(toRecipe.at).toBe(`${m}.recipe`);
    const road = roadView(toRecipe.ctx, toRecipe.state);
    expect(road.steps.map(s => s.status)).toEqual(road.steps.map(() => 'done'));

    const sims = similarsOf(ctx, q);
    expect(sims).toHaveLength(DRAWINGS.includes(q) ? 0 : 2);
    const all = playOn(ID, q, [
      ...STEPS[q],
      recipeAct(ctx, q),
      ...sims.flatMap((s): StudentAct[] => [...SIMILAR[q][s].map(line), { kind: 'continue' }]),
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
        const r = reviewSimilar(a.graph, a.table, SIMILAR[q][s]);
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
    for (const q of ['fr3Q1a', 'fr3Q1c', 'fr3Q3', 'fr3Q4c2'] as const) {
      const r = playOn(ID, q, [dontKnow, ...STEPS[q]]);
      expect(r.at).toBe(`${methodOf(q)}.recipe`);
    }
  });
});

describe(`${ID}: slips refused at once`, () => {
  /** His last line: the board's reason and the step it stays on. */
  const lastLine = (q: Q, acts: StudentAct[]) => {
    const r = playOn(ID, q, acts);
    return { reason: r.reasons.at(-1), at: r.at };
  };

  it('1.c: the zero of the numerator taken as the vertical asymptote is not credited', () => {
    const r = lastLine('fr3Q1c', L('(1)', '(2)', '(-1/2)'));
    expect(r.reason).not.toBe('credit');
    expect(r.at).toBe('mfr3Q1c.c_asymptotes');
  });

  it('2.b: f(a) < f(b) on the left of 1 (increasing) is not credited', () => {
    const r = lastLine('fr3Q2b', L('f(a)<f(b)'));
    expect(r.reason).not.toBe('credit');
    expect(r.at).toBe('mfr3Q2b.c_sign');
  });

  it('4.b: a wrong root is not credited', () => {
    const r = lastLine('fr3Q4b', [P, ...L('f(x)=x-1⇔2x+1=(x-1)^2⇔x^2-4x=0⇔S={0;-4}')]);
    expect(r.reason).not.toBe('credit');
    expect(r.at).toBe('mfr3Q4b.c_solve');
  });

  it('4.c: the position read the other way (g < 0) is not credited', () => {
    const r = lastLine('fr3Q4c2', [P, ...L(TABLE, 'x(4-x)/(x-1)>0⇔S=]0;1[∪]4;+∞[')]);
    expect(r.reason).not.toBe('credit');
    expect(r.at).toBe('mfr3Q4c2.c_solve');
  });

  it('a wrong card is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'fr3Q1a', [pick('k_num'), P]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('mfr3Q1a.c_solve');
  });
});
