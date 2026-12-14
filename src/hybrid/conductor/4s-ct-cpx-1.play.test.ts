/**
 * 4s-ct-cpx-1 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the recipe, then the recipe and the
 * two similar questions; a typical wrong line or card refused; «ما نعرفش».
 *
 * The pack J pilot (docs/content/PACK_J_PLAN.md): every line is judged by
 * src/method/complexLine.ts on cx_lines, cx_equation and cx_geometry (the
 * placed points, a G1 claim, the set card checked by sampling, the ⟺ chain
 * in x and y). The values written here are the engine's: Δ = −24 + 10i,
 * δ = 1 + 5i, S = {2 + 3i ; 1 − 2i}, BA = BC = √26, the product 26i,
 * z_D = −3 + 4i, OD = 5, Γ : x + 5y − 4 = 0, z_Ω = −1 + i.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 1s-alg-3.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '4s-ct-cpx-1';
const entry = CATALOG.find(e => e.id === ID)!;

const QUESTIONS = [
  'cx1Q1a',
  'cx1Q1b',
  'cx1Q2a',
  'cx1Q2b',
  'cx1Q2c',
  'cx1Q3',
  'cx1Q4a',
  'cx1Q4b',
  'cx1Q4c',
] as const;
type Q = (typeof QUESTIONS)[number];

/** His lines on each question, step by step (the idea and the conclusion are picks). */
const LINES: Record<Q, string[]> = {
  cx1Q1a: ['(1+5i)^2=1+10i+25i^2=1+10i-25=-24+10i'],
  cx1Q1b: [
    'Δ=(3+i)^2-4(8-i)=9+6i-1-32+4i=-24+10i',
    'δ=1+5i',
    'z_1=(3+i+1+5i)/2=2+3i',
    'z_2=(3+i-1-5i)/2=1-2i',
  ],
  cx1Q2a: ['A(2;3) B(1;-2) C(-4;-1)'],
  cx1Q2b: ['BA=abs(z_A-z_B)=abs(1+5i)=sqrt(1+25)=sqrt(26)', 'BC=abs(z_C-z_B)=abs(-5+i)=sqrt(26)'],
  cx1Q2c: ['(z_C-z_B)conj(z_A-z_B)=(-5+i)(1-5i)=-5+25i+i-5i^2=26i', 'ABC rectangle isocèle en B'],
  cx1Q3: ['z_D=z_A+z_C-z_B=2+3i-4-i-1+2i=-3+4i', 'OD=abs(-3+4i)=sqrt(9+16)=5'],
  cx1Q4a: [],
  cx1Q4b: ['abs(z-2-3i)=abs(z-1+2i) ⟺ (x-2)^2+(y-3)^2=(x-1)^2+(y+2)^2 ⟺ -4x+4-6y+9=-2x+1+4y+4 ⟺ x+5y-4=0'],
  cx1Q4c: ['(z_A+z_C)/2=(2+3i-4-i)/2=(-2+2i)/2=-1+i', '-1+5×1-4=0'],
};

/** The board's reason for each of his lines: credit, except the first root of 1.b (noted; the step waits for both roots). */
const lineReasons = (q: Q): string[] =>
  LINES[q].map((_, i) => (q === 'cx1Q1b' && i === 2 ? 'line_note' : 'credit'));

/** The picks between the idea and the conclusion (4.a's set card). */
const MIDDLE_PICKS: Partial<Record<Q, string[]>> = { cx1Q4a: ['k_bis'] };

/**
 * His lines on the two similar questions (sim_same, sim_twist); values from the engine args in the plan.
 * 4.a has none: it is only picks, so a similar question would leave him nothing to write.
 */
const SIMILAR: Record<Exclude<Q, 'cx1Q4a'>, [string[], string[]]> = {
  cx1Q1a: [['(2-3i)^2=4-12i+9i^2=-5-12i'], ['(3+2i)(1-i)=3-3i+2i-2i^2=5-i']],
  cx1Q1b: [['Δ=(3-2i)^2-4(5-i)=-15-8i', 'δ=1-4i'], ['Δ=(2+2i)^2-4(-1+2i)=4', 'δ=2']],
  cx1Q2a: [['A(-1;2) B(3;0) C(-2;-2)'], ['A(0;3) B(-2;0) C(1;-1)']],
  cx1Q2b: [
    ['BA=abs(3+3i)=sqrt(18)=3sqrt(2)', 'BC=abs(-3+3i)=sqrt(18)'],
    ['AB=abs(3+4i)=sqrt(9+16)=5', 'AC=abs(-4+3i)=5'],
  ],
  cx1Q2c: [
    ['(-3+3i)(3-3i)=18i', 'ABC rectangle isocèle en B'],
    ['(-4+3i)(3-4i)=25i', 'ABC rectangle isocèle en A'],
  ],
  cx1Q3: [
    ['z_D=z_A+z_C-z_B=1+5i', 'OD=abs(1+5i)=sqrt(26)'],
    ['z_D=z_A+z_C-z_B=-6', 'OD=abs(-6)=6'],
  ],
  cx1Q4b: [
    ['abs(z-1)=abs(z+1-2i) ⟺ (x-1)^2+y^2=(x+1)^2+(y-2)^2 ⟺ -4x+4y-4=0 ⟺ x-y+1=0'],
    ['abs(z-1-2i)=2 ⟺ (x-1)^2+(y-2)^2=4 ⟺ x^2+y^2-2x-4y+1=0'],
  ],
  cx1Q4c: [
    ['(z_E+z_F)/2=(-2+2i)/2=-1+i', '-1-1+2=0'],
    ['(z_A+z_B+z_C)/3=(-1)/3=-1/3', '-1/3+5×0-4=-13/3'],
  ],
};

const middle = (q: Q): string[] => MIDDLE_PICKS[q] ?? [];

const acts = (q: Q): StudentAct[] => [
  pick('k_ok'),
  ...middle(q).map(pick),
  ...LINES[q].map(line),
  pick('k_ok'),
];

function recipeAct(ctx: QuestionCtx, q: Q): StudentAct {
  const f = ctx.frames.get(`m${q}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

const next: StudentAct = { kind: 'continue' };
const similarOf = (q: Q): [string[], string[]] | undefined =>
  q === 'cx1Q4a' ? undefined : SIMILAR[q];
const similarActs = (q: Q): StudentAct[] =>
  (similarOf(q) ?? []).flatMap(lines => [...lines.map(line), next]);

/** The reasons the board answers at once, with no AI. */
const INSTANT = new Set([
  'tour_done',
  'pick_ok',
  'credit',
  'line_note',
  'recipe',
  'similar_line',
  'similar_review',
  'component_result',
]);

describe(`${ID} on the board, no AI`, () => {
  it('loads, with its warm-up, unreviewed', () => {
    expect(entry.result.ok).toBe(true);
    if (!entry.result.ok) {
      return;
    }
    expect(entry.result.loaded.exercise.warmup?.start.length).toBeGreaterThanOrEqual(3);
    expect(entry.result.loaded.exercise.reviewed).toBe(false);
  });

  it.each(QUESTIONS)('%s: every step, the recipe and the similar questions', q => {
    const ctx = ctxFor(ID, q);
    const toRecipe = playOn(ID, q, acts(q));
    expect(toRecipe.reasons).toEqual([
      'tour_done',
      'pick_ok',
      ...middle(q).map(() => 'pick_ok'),
      ...lineReasons(q),
      'pick_ok',
    ]);
    expect(toRecipe.at).toBe(`m${q}.recipe`);
    const road = roadView(toRecipe.ctx, toRecipe.state).steps;
    expect(road.map(s => s.status)).toEqual(road.map(() => 'done'));

    const all = playOn(ID, q, [...acts(q), recipeAct(ctx, q), ...similarActs(q)]);
    expect(all.state.done).toBe(true);
    expect(all.at).toBeNull();
    const tail = all.reasons.slice(toRecipe.reasons.length);
    expect(tail[0]).toBe('recipe');
    const sim = similarOf(q);
    expect(tail.filter(r => r === 'similar_review')).toHaveLength(sim ? 2 : 0);
    expect(tail.filter(r => r === 'similar_line')).toHaveLength(
      sim ? sim[0].length + sim[1].length : 0,
    );
    expect(all.reasons.filter(r => !INSTANT.has(r))).toEqual([]);
  });
});

describe(`${ID}: a typical wrong line or card is refused`, () => {
  it.each([
    ['cx1Q1a', '(1+5i)^2=1+25i^2=-24', 'mcx1Q1a.c_step1'],
    ['cx1Q1b', 'Δ=(3+i)^2+4(8-i)', 'mcx1Q1b.c_delta'],
    ['cx1Q2a', 'A(3;2) B(1;-2) C(-4;-1)', 'mcx1Q2a.c_place'],
    ['cx1Q2b', 'BA=abs(1+5i)=26', 'mcx1Q2b.c_step1'],
    ['cx1Q2c', '(z_C-z_B)conj(z_A-z_B)=26', 'mcx1Q2c.c_step1'],
    ['cx1Q3', 'z_D=z_A+z_B-z_C=7+2i', 'mcx1Q3.c_step1'],
    ['cx1Q4b', 'abs(z-2-3i)=abs(z-1+2i) ⟺ x-2+y-3=x-1+y+2', 'mcx1Q4b.c_step1'],
    ['cx1Q4c', '(z_A+z_B)/2=3/2+i/2', 'mcx1Q4c.c_step1'],
  ] as const)('%s: %s stays on %s', (q, raw, frame) => {
    const r = playOn(ID, q, [pick('k_ok'), line(raw)]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe(frame);
  });

  it.each([
    ['cx1Q1a', 'k_nodouble', 'mcx1Q1a.c_idea'],
    ['cx1Q1b', 'k_sqrt', 'mcx1Q1b.c_idea'],
    ['cx1Q2a', 'k_swap', 'mcx1Q2a.c_idea'],
    ['cx1Q2b', 'k_diff', 'mcx1Q2b.c_idea'],
    ['cx1Q2c', 'k_real', 'mcx1Q2c.c_idea'],
    ['cx1Q3', 'k_order', 'mcx1Q3.c_idea'],
    ['cx1Q4b', 'k_sum', 'mcx1Q4b.c_idea'],
    ['cx1Q4c', 'k_side', 'mcx1Q4c.c_idea'],
  ] as const)('%s: the card %s is not taken', (q, card, frame) => {
    const r = playOn(ID, q, [pick(card)]);
    expect(r.reasons.at(-1)).not.toBe('pick_ok');
    expect(r.at).toBe(frame);
  });

  it('4.a: the circle is not the set', () => {
    const r = playOn(ID, 'cx1Q4a', [pick('k_ok'), pick('k_circle')]);
    expect(r.reasons.at(-1)).not.toBe('pick_ok');
    expect(r.at).toBe('mcx1Q4a.c_set');
  });

  it('«ما نعرفش» opens the help and keeps him on the step', () => {
    const r = playOn(ID, 'cx1Q1b', [pick('k_ok'), dontKnow]);
    expect(r.at).toBe('mcx1Q1b.c_delta');
  });
});
