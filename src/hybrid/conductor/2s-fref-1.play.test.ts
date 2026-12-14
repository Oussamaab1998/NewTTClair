/**
 * 2s-fref-1 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), typical slips refused, a wrong card answered, and
 * «ما نعرفش». The second pack B2.4 pilot (docs/content/PACK_B2_PLAN.md (b)
 * 8-9): `ref_curve` (canonical form, images by homothety, translation and
 * symmetry), `fn_variation_def`, with `poly_roots`, `fn_equiv` and
 * `curve_draw`.
 *
 * The lines are his work; the engine decides each one (credit is asserted,
 * never assumed).
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 1s-aff-1.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import type { Graph } from '../../method/graph';
import { reviewSimilar } from '../../method/replies';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '2s-fref-1';
const entry = CATALOG.find(e => e.id === ID)!;

const QUESTIONS = [
  'fr1QA1a',
  'fr1QA1b',
  'fr1QA1c',
  'fr1QA2a',
  'fr1QA2b',
  'fr1QA2b2',
  'fr1QA2c',
  'fr1QB1a',
  'fr1QB1a2',
  'fr1QB1b',
  'fr1QB1b2',
  'fr1QB2a',
  'fr1QB2b',
] as const;
type Q = (typeof QUESTIONS)[number];
type Sim = 'same' | 'twist';

/** The drawings have no similar question (as the other curve_draw questions). */
const DRAWINGS: readonly Q[] = ['fr1QA2b2', 'fr1QB1b2'];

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

const STEPS: Record<Q, StudentAct[]> = {
  // form, vertex (x then y), axis, conclude (pick)
  fr1QA1a: [
    ...L('-2x^2+8x-6=-2(x^2-4x)-6=-2((x-2)^2-4)-6=-2(x-2)^2+2', '-8/(2*(-2))=2', '-2*2^2+8*2-6=2', '-8/(2*(-2))=2'),
    P,
  ],
  // map (pick), image, conclude (pick)
  fr1QA1b: [P, ...L('y=x^2⇔-2Y=4X^2⇔Y=-2X^2'), P],
  fr1QA1c: [P, ...L('y=-2x^2⇔Y-2=-2(X-2)^2⇔Y=-2X^2+8X-6'), P],
  // before the vertex, after it, the maximum, conclude (pick)
  fr1QA2a: [
    ...L('a-2<=b-2<=0', '(a-2)^2>=(b-2)^2', 'f(a)<=f(b)'),
    ...L('0<=a-2<=b-2', '(a-2)^2<=(b-2)^2', 'f(a)>=f(b)'),
    ...L('-2*2^2+8*2-6=2'),
    P,
  ],
  // Δ, the roots, the points (pick)
  fr1QA2b: [...L('Δ=8^2-4*(-2)*(-6)=16', 'x_1=(-8+4)/(-4)=1', 'x_2=(-8-4)/(-4)=3'), P],
  // the points (pick), the grid, the sign (pick)
  fr1QA2b2: [P, ...L('S(2;2) A(1;0) B(3;0) C(0;-6)'), P],
  // map (pick), image, vertex (x then y), axis, conclude (pick)
  fr1QA2c: [P, ...L('-Y=-2X^2+8X-6⇔Y=2X^2-8X+6', '8/(2*2)=2', '2*2^2-8*2+6=-2', '8/(2*2)=2'), P],
  // condition (pick), solve, D_g (pick)
  fr1QB1a: [P, ...L('x+4>=0⇔x>=-4'), P],
  // comparison, minimum, conclude (pick)
  fr1QB1a2: [...L('0<=a+4<=b+4', 'sqrt(a+4)<=sqrt(b+4)', 'sqrt(-4+4)=0'), P],
  fr1QB1b: [P, ...L('y=sqrt(x)⇔Y=sqrt(X+4)'), P],
  fr1QB1b2: [P, ...L('A(-4;0) B(0;2) C(5;3)'), P],
  // condition (pick), the squared chain, S (pick)
  fr1QB2a: [P, ...L('sqrt(x+4)=x+2⇔x+4=(x+2)^2⇔x(x+3)=0⇔x=0'), P],
  // reading (pick), the case x ≥ −2, S (pick)
  fr1QB2b: [P, ...L('sqrt(x+4)>x+2⇔x+4>(x+2)^2⇔x(x+3)<0⇔-2<=x<0'), P],
};

/** His lines on each similar question. */
const SIMILAR: Record<Q, Record<Sim, string[]>> = {
  fr1QA1a: {
    same: ['x^2-6x+5=(x-3)^2-9+5=(x-3)^2-4', '6/2=3', '3^2-6*3+5=-4', '6/2=3'],
    twist: ['-x^2-2x+3=-(x^2+2x)+3=-((x+1)^2-1)+3=-(x+1)^2+4', '2/(-2)=-1', '-((-1)^2)-2*(-1)+3=4', '2/(-2)=-1'],
  },
  fr1QA1b: { same: ['y=x^2⇔3Y=9X^2⇔Y=3X^2'], twist: ['y=x^2⇔-Y=X^2⇔Y=-X^2'] },
  fr1QA1c: { same: ['y=x^2⇔Y+3=(X-1)^2⇔Y=X^2-2X-2'], twist: ['y=x^2⇔Y-1=(X+2)^2⇔Y=X^2+4X+5'] },
  fr1QA2a: {
    same: ['a-3<=b-3<=0', '(a-3)^2>=(b-3)^2', 'f(a)>=f(b)', '0<=a-3<=b-3', '(a-3)^2<=(b-3)^2', 'f(a)<=f(b)', '3^2-6*3+5=-4'],
    twist: ['a-2<=b-2<=0', '(a-2)^2>=(b-2)^2', 'f(a)<=f(b)', '0<=a-2<=b-2', '(a-2)^2<=(b-2)^2', 'f(a)>=f(b)', '-(2^2)+4*2=4'],
  },
  fr1QA2b: {
    same: ['Δ=(-5)^2-4*1*4=9', 'x_1=(5-3)/2=1', 'x_2=(5+3)/2=4'],
    twist: ['Δ=2^2-4*(-1)*3=16', 'x_1=(-2+4)/(-2)=-1', 'x_2=(-2-4)/(-2)=3'],
  },
  fr1QA2b2: { same: [], twist: [] },
  fr1QA2c: {
    same: ['-Y=X^2-2X⇔Y=-X^2+2X', '2/2=1', '-(1^2)+2*1=1', '2/2=1'],
    twist: ['-Y=X^2+4X+1⇔Y=-X^2-4X-1', '-4/2=-2', '-((-2)^2)-4*(-2)-1=3', '-4/2=-2'],
  },
  fr1QB1a: { same: ['x-3>=0⇔x>=3'], twist: ['2x+6>=0⇔2x>=-6⇔x>=-3'] },
  fr1QB1a2: {
    same: ['0<=a-1<=b-1', 'sqrt(a-1)<=sqrt(b-1)', 'g(a)<=g(b)'],
    twist: ['0<=a+2<=b+2', 'sqrt(a+2)<=sqrt(b+2)', 'g(a)>=g(b)'],
  },
  fr1QB1b: { same: ['y=sqrt(x)⇔Y=sqrt(X-2)'], twist: ['y=sqrt(x)⇔Y-1=sqrt(X)⇔Y=sqrt(X)+1'] },
  fr1QB1b2: { same: [], twist: [] },
  fr1QB2a: {
    same: ['sqrt(x+2)=x⇔x+2=x^2⇔(x-2)(x+1)=0⇔x=2'],
    twist: ['sqrt(2x+3)=x⇔2x+3=x^2⇔(x-3)(x+1)=0⇔x=3'],
  },
  fr1QB2b: {
    same: ['sqrt(x+2)>x⇔x+2>x^2⇔(x-2)(x+1)<0⇔0<=x<2'],
    twist: ['sqrt(x+6)>x⇔x+6>x^2⇔(x-3)(x+2)<0⇔0<=x<3'],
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
    for (const q of ['fr1QA1a', 'fr1QA1b', 'fr1QA2b2'] as const) {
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

  it('A.1.c: the vector taken the wrong way is not credited', () => {
    const r = lastLine('fr1QA1c', [P, ...L('y=-2x^2⇔Y+2=-2(X+2)^2⇔Y=-2X^2-8X-10')]);
    expect(r.reason).not.toBe('credit');
    expect(r.at).toBe('mfr1QA1c.c_image');
  });

  it('A.2.a: the sense kept when multiplying by −2 is not credited', () => {
    const r = lastLine('fr1QA2a', L('a-2<=b-2<=0', '(a-2)^2>=(b-2)^2', 'f(a)>=f(b)'));
    expect(r.reason).not.toBe('credit');
    expect(r.at).toBe('mfr1QA2a.c_sign');
  });

  it('A.2.c: the symmetric of S taken about the y-axis is not credited', () => {
    const r = lastLine('fr1QA2c', [P, ...L('-Y=-2X^2+8X-6⇔Y=2X^2-8X+6', '-2')]);
    expect(r.reason).not.toBe('credit');
  });

  it('B.2.b: the squared inequation without its condition does not finish', () => {
    const r = lastLine('fr1QB2b', [P, ...L('sqrt(x+4)>x+2⇔x+4>(x+2)^2⇔x(x+3)<0⇔-3<x<0')]);
    expect(r.reason).not.toBe('credit');
    expect(r.at).toBe('mfr1QB2b.c_solve');
  });

  it('a wrong card is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'fr1QB1a', [pick('k_strict'), P]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('mfr1QB1a.c_solve');
  });
});
