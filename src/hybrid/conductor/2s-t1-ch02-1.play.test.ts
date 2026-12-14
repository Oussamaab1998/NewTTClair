/**
 * 2s-t1-ch02-1 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the recipe, then the recipe and the
 * two similar questions; a typical wrong line or card refused; «ما نعرفش».
 *
 * The pack B2.2 pilot (trinôme: canonical form, Δ, roots, factored form,
 * sign tables, X = x² and X = √x, sum and product). The engine decides each
 * verdict: poly_rewrite / poly_roots / poly_other_root lines, fn_relation,
 * fn_equiv in X, and the TableBuilder line («tableau x: … | p: …»), whose
 * expected text is built here by the engine (signTableOf, tableAnswer).
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 3s-asymptotes-ex3.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { encodeTable, signTableOf, tableAnswer } from '../../engine/signTable';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '2s-t1-ch02-1';
const entry = CATALOG.find(e => e.id === ID)!;

type Factor = { expr: string; den?: true };
/** His TableBuilder line, as the engine fills the table. */
function tableLine(factors: Factor[]): string {
  const model = signTableOf({ factors } as never);
  return encodeTable(tableAnswer(model as never));
}

const F: Factor[] = [{ expr: '2x^2-5x-3' }];
const FQ: Factor[] = [{ expr: '2x^2-5x-3' }, { expr: 'x-1', den: true }];

const QUESTIONS = [
  't1c2Q1a',
  't1c2Q1b',
  't1c2Q2a',
  't1c2Q2b',
  't1c2Q3a',
  't1c2Q3b',
  't1c2Q4a',
  't1c2Q4b',
  't1c2Q4c',
  't1c2Q5a',
  't1c2Q5b',
  't1c2Q5c',
] as const;
type Q = (typeof QUESTIONS)[number];

/** The right acts of each question from its first step to the recipe, with the board's reasons. */
const STEPS: Record<Q, [StudentAct[], string[]]> = {
  t1c2Q1a: [
    [pick('k_ok'), line('f(x)=2(x-5/4)^2-49/8'), pick('k_ok')],
    ['pick_ok', 'credit', 'pick_ok'],
  ],
  t1c2Q1b: [
    [
      pick('k_ok'),
      line('f(x)+49/8=2(x-5/4)^2'),
      line('2(x-5/4)^2>=0'),
      line('f(x)>=-49/8'),
      pick('k_ok'),
    ],
    ['pick_ok', 'line_note', 'line_note', 'credit', 'pick_ok'],
  ],
  t1c2Q2a: [
    [line('Δ=(-5)^2-4×2×(-3)=49'), line('x1=(5-7)/4=-1/2 et x2=(5+7)/4=3'), pick('k_ok')],
    ['credit', 'credit', 'pick_ok'],
  ],
  t1c2Q2b: [
    [pick('k_ok'), line('f(x)=2(x+1/2)(x-3)'), pick('k_ok')],
    ['pick_ok', 'credit', 'pick_ok'],
  ],
  t1c2Q3a: [
    [pick('k_ok'), line(tableLine(F)), line('S=[-1/2;3]'), pick('k_ok')],
    ['pick_ok', 'credit', 'credit', 'pick_ok'],
  ],
  t1c2Q3b: [
    [pick('k_ok'), line(tableLine(FQ)), line('S=[-1/2;1[∪[3;+∞['), pick('k_ok')],
    ['pick_ok', 'credit', 'credit', 'pick_ok'],
  ],
  t1c2Q4a: [
    [pick('k_ok'), line('X=-1/2 ou X=3'), pick('k_ok')],
    ['pick_ok', 'credit', 'pick_ok'],
  ],
  t1c2Q4b: [
    [pick('k_ok'), line('X=3'), pick('k_ok')],
    ['pick_ok', 'credit', 'pick_ok'],
  ],
  t1c2Q4c: [
    [pick('k_ok'), line('x^2<3'), line('S=]-sqrt(3);sqrt(3)['), pick('k_ok')],
    ['pick_ok', 'line_note', 'credit', 'pick_ok'],
  ],
  t1c2Q5a: [
    [pick('k_ok'), line('3×1^2+7×1-10=0'), line('x2=-10/3'), pick('k_ok')],
    ['pick_ok', 'credit', 'credit', 'pick_ok'],
  ],
  t1c2Q5b: [
    [
      pick('k_ok'),
      line('Δ=(-7)^2-4×1×11=5'),
      line('X1=(7-sqrt(5))/2 et X2=(7+sqrt(5))/2'),
      pick('k_ok'),
    ],
    ['pick_ok', 'credit', 'credit', 'pick_ok'],
  ],
  t1c2Q5c: [
    [pick('k_ok'), line('Δ=(-7)^2-4×1×13=-3'), pick('k_ok'), pick('k_ok')],
    ['pick_ok', 'credit', 'pick_ok', 'pick_ok'],
  ],
};

/** His lines on the two similar questions (sim_same, sim_twist); values from the engine args in the plan. */
const SIMILAR: Record<Q, [string[], string[]]> = {
  t1c2Q1a: [['g(x)=3(x-2)^2-7'], ['h(x)=-(x-3)^2+5']],
  t1c2Q1b: [
    ['g(x)-2=(x-3)^2', '(x-3)^2>=0', 'g(x)>=2'],
    ['h(x)-3=-2(x-2)^2', '-2(x-2)^2<=0', 'h(x)<=3'],
  ],
  t1c2Q2a: [
    ['Δ=1^2-4×3×(-2)=25', 'S={-1;2/3}'],
    ['Δ=(-6)^2-4×1×9=0', 'S={3}'],
  ],
  t1c2Q2b: [['g(x)=3(x+1)(x-2/3)'], ['h(x)=-(x+2)(x-3)']],
  t1c2Q3a: [
    [tableLine([{ expr: 'x^2-x-6' }]), 'S=]-∞;-2[∪]3;+∞['],
    [tableLine([{ expr: '-x^2+4x-3' }]), 'S=[1;3]'],
  ],
  t1c2Q3b: [
    [tableLine([{ expr: 'x^2-4x+3' }, { expr: 'x+2', den: true }]), 'S=]-∞;-2[∪[1;3]'],
    [tableLine([{ expr: 'x+1' }, { expr: 'x^2-5x+6', den: true }]), 'S=[-1;2[∪]3;+∞['],
  ],
  t1c2Q4a: [['X=1 ou X=4'], ['X=-3 ou X=2']],
  t1c2Q4b: [['X=1 ou X=2'], ['X=2']],
  t1c2Q4c: [['S=]-2;-1[∪]1;2['], ['S=[-sqrt(2);sqrt(2)]']],
  t1c2Q5a: [
    ['2×1^2-5×1+3=0', 'x2=3/2'],
    ['2×(-1)^2+3×(-1)+1=0', 'x2=-1/2'],
  ],
  t1c2Q5b: [
    ['Δ=(-5)^2-4×1×3=13', 'X1=(5-sqrt(13))/2 et X2=(5+sqrt(13))/2'],
    ['Δ=(-6)^2-4×1×8=4', 'X1=2 et X2=4'],
  ],
  t1c2Q5c: [['Δ=(-4)^2-4×1×5=-4'], ['Δ=(-6)^2-4×1×9=0', 'X=3']],
};

function recipeAct(ctx: QuestionCtx, q: Q): StudentAct {
  const f = ctx.frames.get(`m${q}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

const next: StudentAct = { kind: 'continue' };
const similarActs = (q: Q): StudentAct[] =>
  SIMILAR[q].flatMap(lines => [...lines.map(line), next]);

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

  it('the TableBuilder lines come from the engine', () => {
    expect(tableLine(F)).toBe('tableau x: -1/2;3 | p: + 0 - 0 +');
    expect(tableLine(FQ)).toBe(
      'tableau x: -1/2;1;3 | r1: + 0 - . - 0 + | r2: - . - 0 + . + | p: - 0 + ‖ - 0 +',
    );
  });

  it.each(QUESTIONS)('%s: every step, the recipe and the two similar questions', q => {
    const ctx = ctxFor(ID, q);
    const [acts, reasons] = STEPS[q];
    const toRecipe = playOn(ID, q, acts);
    expect(toRecipe.reasons).toEqual(['tour_done', ...reasons]);
    expect(toRecipe.at).toBe(`m${q}.recipe`);
    const road = roadView(toRecipe.ctx, toRecipe.state).steps;
    expect(road.map(s => s.status)).toEqual(road.map(() => 'done'));

    const all = playOn(ID, q, [...acts, recipeAct(ctx, q), ...similarActs(q)]);
    expect(all.state.done).toBe(true);
    expect(all.at).toBeNull();
    const tail = all.reasons.slice(toRecipe.reasons.length);
    expect(tail[0]).toBe('recipe');
    expect(tail.filter(r => r === 'similar_review')).toHaveLength(2);
    expect(tail.filter(r => r === 'similar_line')).toHaveLength(
      SIMILAR[q][0].length + SIMILAR[q][1].length,
    );
    expect(all.reasons.filter(r => !INSTANT.has(r))).toEqual([]);
  });
});

describe(`${ID}: a typical wrong line or card is refused`, () => {
  it.each([
    ['t1c2Q1a', [pick('k_ok'), line('f(x)=2(x-5/4)^2-49/16')], 'mt1c2Q1a.c_rewrite'],
    ['t1c2Q2a', [line('Δ=(-5)^2-4×2×3=1')], 'mt1c2Q2a.c_delta'],
    ['t1c2Q2a', [line('Δ=49'), line('x1=(5-49)/4 et x2=(5+49)/4')], 'mt1c2Q2a.c_roots'],
    ['t1c2Q2b', [pick('k_ok'), line('f(x)=(x+1/2)(x-3)')], 'mt1c2Q2b.c_rewrite'],
    ['t1c2Q3a', [pick('k_ok'), line(tableLine(F)), line('S=]-1/2;3[')], 'mt1c2Q3a.c_solve'],
    [
      't1c2Q3b',
      [pick('k_ok'), line(tableLine(FQ)), line('S=[-1/2;1]∪[3;+∞[')],
      'mt1c2Q3b.c_solve',
    ],
    ['t1c2Q4b', [pick('k_ok'), line('X=-1/2')], 'mt1c2Q4b.c_solve'],
    ['t1c2Q5a', [pick('k_ok'), line('3×1^2+7×1-10=0'), line('x2=10/3')], 'mt1c2Q5a.c_other'],
  ] as const)('%s: %j stays on %s', (q, acts, frame) => {
    const r = playOn(ID, q, acts);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe(frame);
  });

  it.each([
    ['t1c2Q1a', 'k_half', 'mt1c2Q1a.c_idea'],
    ['t1c2Q3a', 'k_alpha', 'mt1c2Q3a.c_values'],
    ['t1c2Q3b', 'k_1zero', 'mt1c2Q3b.c_values'],
    ['t1c2Q5c', 'k_sign', 'mt1c2Q5c.c_equation'],
  ] as const)('%s: the card %s is not taken', (q, card, frame) => {
    const r = playOn(ID, q, [pick(card)]);
    expect(r.reasons.at(-1)).not.toBe('pick_ok');
    expect(r.at).toBe(frame);
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['t1c2Q1a', 1],
    ['t1c2Q2a', 0],
    ['t1c2Q3a', 1],
    ['t1c2Q3b', 1],
    ['t1c2Q4c', 1],
    ['t1c2Q5b', 2],
    ['t1c2Q5c', 2],
  ] as const)('%s: on a step after %i acts', (q, before) => {
    const r = playOn(ID, q, [
      ...STEPS[q][0].slice(0, before),
      dontKnow,
      dontKnow,
      dontKnow,
      dontKnow,
    ]);
    expect(r.reasons.slice(-4)).toEqual(['ladder', 'ladder', 'ladder', 'reveal']);
  });
});
