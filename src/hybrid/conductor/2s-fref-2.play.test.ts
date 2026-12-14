/**
 * 2s-fref-2 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), typical slips refused, a wrong card answered, and
 * «ما نعرفش». The image by a lens: `fn_rewrite`, `ref_curve` (hyperbola, its
 * first use in content), `fn_variation_def`, `fn_relation`, `curve_draw`,
 * `fn_equiv`, `fn_value` and `poly_roots`.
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

const ID = '2s-fref-2';
const entry = CATALOG.find(e => e.id === ID)!;

const QUESTIONS = [
  'fr2Q1a',
  'fr2Q1b',
  'fr2Q1c',
  'fr2Q2a',
  'fr2Q2a2',
  'fr2Q2b',
  'fr2Q2b2',
  'fr2Q3a',
  'fr2Q3b',
  'fr2Q3b2',
  'fr2Q4a',
  'fr2Q4b',
  'fr2Q4c',
  'fr2Q4c2',
] as const;
type Q = (typeof QUESTIONS)[number];
type Sim = 'same' | 'twist';

/** The drawing has no similar question (as the other curve_draw questions). */
const DRAWINGS: readonly Q[] = ['fr2Q2a2'];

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
  // idea (pick), rewrite, conclude (pick)
  fr2Q1a: [P, ...L('10x/(x-10)=(10(x-10)+100)/(x-10)=10+100/(x-10)'), P],
  // centre (x then y), asymptotes (vertical then horizontal), conclude (pick)
  fr2Q1b: [...L('10', '10', '10', '10'), P],
  // difference, sign, conclude (pick)
  fr2Q1c: [...L('φ(a)-φ(b)=100/(a-10)-100/(b-10)=100(b-a)/((a-10)(b-10))', 'φ(a)>φ(b)'), P],
  // rewrite, compare, conclude (pick)
  fr2Q2a: [...L('10x/(x-10)-10=(10x-10(x-10))/(x-10)=100/(x-10)', 'φ(x)-10>0'), P],
  // look (pick), the asymptotes, the three points, conclude (pick)
  fr2Q2a2: [P, ...L('(D1):(10;0)(10;5) (D2):(0;10)(5;10)', 'A(15;30) B(20;20) C(30;15)'), P],
  fr2Q2b: [...L('10x/(x-10)-x=(10x-x(x-10))/(x-10)=x(20-x)/(x-10)', 'φ(x)-x>0'), P],
  // rewrite (pick), solve, conclude (pick)
  fr2Q2b2: [P, ...L('φ(x)=x⇔x(20-x)/(x-10)=0⇔x=20'), P],
  // form, centre (x then y), asymptotes, conclude (pick)
  fr2Q3a: [...L('10x/(x(x-10))=10/(x-10)', '10', '0', '10', '0'), P],
  fr2Q3b: [P, ...L('10/(x-10)=2⇔x-10=5⇔x=15'), P],
  // replace (pick), value, conclude (pick)
  fr2Q3b2: [P, ...L('10*15/(15-10)=30'), P],
  fr2Q4a: [P, ...L('h(x)=(x(x-10)+10x)/(x-10)=x^2/(x-10)'), P],
  fr2Q4b: [...L('x^2/(x-10)-40=(x^2-40x+400)/(x-10)=(x-20)^2/(x-10)', 'h(x)-40>=0'), P],
  // equation (pick), Δ, roots, conclude (pick)
  fr2Q4c: [P, ...L('Δ=45^2-4*450=225', 'x1=15 et x2=30'), P],
  // equation (pick), Δ, no root (pick), conclude (pick)
  fr2Q4c2: [P, ...L('Δ=35^2-4*350=-175'), P, P],
};

/** His lines on each similar question. */
const SIMILAR: Record<Q, Record<Sim, string[]>> = {
  fr2Q1a: {
    same: ['6x/(x-3)=(6(x-3)+18)/(x-3)=6+18/(x-3)'],
    twist: ['(2x+1)/(x-1)=(2(x-1)+3)/(x-1)=2+3/(x-1)'],
  },
  fr2Q1b: { same: ['3', '6', '3', '6'], twist: ['-1', '2', '-1', '2'] },
  fr2Q1c: {
    same: ['f(a)-f(b)=18/(a-3)-18/(b-3)=18(b-a)/((a-3)(b-3))', 'f(a)>f(b)'],
    twist: ['f(a)-f(b)=-8/(a-2)+8/(b-2)=8(a-b)/((a-2)(b-2))', 'f(a)<f(b)'],
  },
  fr2Q2a: {
    same: ['6x/(x-3)-6=(6x-6(x-3))/(x-3)=18/(x-3)', 'f(x)-6>0'],
    twist: ['(3x-5)/(x-1)-3=(3x-5-3(x-1))/(x-1)=-2/(x-1)', 'f(x)-3<0'],
  },
  fr2Q2a2: { same: [], twist: [] },
  fr2Q2b: {
    same: ['6x/(x-3)-x=(6x-x(x-3))/(x-3)=x(9-x)/(x-3)', 'f(x)-x>0'],
    twist: ['8x/(x-4)-x=(8x-x(x-4))/(x-4)=x(12-x)/(x-4)', 'f(x)-x<0'],
  },
  fr2Q2b2: {
    same: ['6x/(x-3)=x⇔x(9-x)/(x-3)=0⇔x=9', 'S={9}'],
    twist: ['8x/(x-4)=x⇔x(12-x)/(x-4)=0⇔x=12', 'S={12}'],
  },
  fr2Q3a: {
    same: ['6x/(x(x-3))=6/(x-3)', '3', '0', '3', '0'],
    twist: ['(x+6)/(x+2)=(x+2+4)/(x+2)=1+4/(x+2)', '-2', '1', '-2', '1'],
  },
  fr2Q3b: {
    same: ['6/(x-3)=3⇔x-3=2⇔x=5', 'S={5}'],
    twist: ['10/(x-10)=1/2⇔x-10=20⇔x=30', 'S={30}'],
  },
  fr2Q3b2: { same: ['10*30/(30-10)=15'], twist: ['10*12/(12-10)=60'] },
  fr2Q4a: {
    same: ['x+6x/(x-6)=(x(x-6)+6x)/(x-6)=x^2/(x-6)'],
    twist: ['x-4x/(x+2)=(x(x+2)-4x)/(x+2)=x(x-2)/(x+2)'],
  },
  fr2Q4b: {
    same: ['x^2/(x-6)-24=(x^2-24x+144)/(x-6)=(x-12)^2/(x-6)', 'h(x)-24>=0'],
    twist: ['x^2/(x-2)-8=(x^2-8x+16)/(x-2)=(x-4)^2/(x-2)', 'g(x)-8>=0'],
  },
  fr2Q4c: {
    same: ['Δ=25^2-4*150=25', 'x1=10 et x2=15'],
    twist: ['Δ=7^2-4*2*3=25', 'x1=1/2 et x2=3'],
  },
  fr2Q4c2: { same: ['Δ=3^2-4*5=-11'], twist: ['Δ=1^2-4*2*1=-7'] },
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
    for (const q of ['fr2Q1a', 'fr2Q1b', 'fr2Q2a2'] as const) {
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

  it('1.b: k taken as β (y_Ω = 100) is not credited', () => {
    const r = lastLine('fr2Q1b', L('10', '100'));
    expect(r.reason).not.toBe('credit');
    expect(r.at).toBe('mfr2Q1b.c_centre');
  });

  it('1.c: the sense reversed (φ increasing) is not credited', () => {
    const r = lastLine('fr2Q1c', L('φ(a)-φ(b)=100/(a-10)-100/(b-10)=100(b-a)/((a-10)(b-10))', 'φ(a)<φ(b)'));
    expect(r.reason).not.toBe('credit');
    expect(r.at).toBe('mfr2Q1c.c_sign');
  });

  it('3.b: γ = 2 solved to x = 5 (x − 10 kept as x) is not credited', () => {
    const r = lastLine('fr2Q3b', [P, ...L('10/(x-10)=2⇔x=5')]);
    expect(r.reason).not.toBe('credit');
    expect(r.at).toBe('mfr2Q3b.c_solve');
  });

  it('4.c.ii: a Δ with the wrong sign is not credited', () => {
    const r = lastLine('fr2Q4c2', [P, ...L('Δ=35^2+4*350=2625')]);
    expect(r.reason).not.toBe('credit');
    expect(r.at).toBe('mfr2Q4c2.c_delta');
  });

  it('a wrong card is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'fr2Q1b', [...L('10', '10', '10', '10'), pick('k_k'), P]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('mfr2Q1b.recipe');
  });
});
