/**
 * 1s-alg-2 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the recipe, then the recipe and the
 * two similar questions; a typical wrong line or card refused; «ما نعرفش».
 *
 * Développer, factoriser (poly_rewrite: the identités remarquables, a common
 * factor, a³ − b³), then H(x) = (x − 2)² − 9 under its forms and three values
 * with the best form (fn_value). The engine decides each verdict; A to G have
 * no function letter, so their lines are the expression alone.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 2s-t1-ch02-1.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '1s-alg-2';
const entry = CATALOG.find(e => e.id === ID)!;

const QUESTIONS = [
  'al2Q1A',
  'al2Q1B',
  'al2Q1C',
  'al2Q2D',
  'al2Q2E',
  'al2Q2F',
  'al2Q2G',
  'al2Q3a',
  'al2Q3b',
  'al2Q3c1',
  'al2Q3c2',
  'al2Q3c3',
] as const;
type Q = (typeof QUESTIONS)[number];

const ok3 = (lines: string[]): [StudentAct[], string[]] => [
  [pick('k_ok'), ...lines.map(line), pick('k_ok')],
  ['pick_ok', ...lines.map(() => 'credit'), 'pick_ok'],
];

/** The right acts of each question from its first step to the recipe, with the board's reasons. */
const STEPS: Record<Q, [StudentAct[], string[]]> = {
  al2Q1A: ok3(['x^2-6x+9']),
  al2Q1B: ok3(['4x^2-1']),
  al2Q1C: ok3(['x^3+6x^2+12x+8']),
  al2Q2D: ok3(['(3x-4)(3x+4)']),
  al2Q2E: ok3(['(x+5)^2']),
  al2Q2F: ok3(['(x+1)^2']),
  al2Q2G: ok3(['(x-3)(x^2+3x+9)']),
  al2Q3a: ok3(['H(x)=(x-5)(x+1)']),
  al2Q3b: ok3(['H(x)=x^2-4x-5']),
  al2Q3c1: ok3(['H(0)=-5']),
  al2Q3c2: ok3(['H(-1)=0']),
  al2Q3c3: ok3(['H(sqrt(2))=-3-4sqrt(2)']),
};

/** His lines on the two similar questions (sim_same, sim_twist); values from the engine args in the plan. */
const SIMILAR: Record<Q, [string[], string[]]> = {
  al2Q1A: [['x^2-10x+25'], ['4x^2+12x+9']],
  al2Q1B: [['9x^2-4'], ['25-x^2']],
  al2Q1C: [['x^3+3x^2+3x+1'], ['x^3-6x^2+12x-8']],
  al2Q2D: [['(2x-5)(2x+5)'], ['(4-x)(4+x)']],
  al2Q2E: [['(x+3)^2'], ['(x-4)^2']],
  al2Q2F: [['(x+2)(x+1)'], ['(x-1)(x-2)']],
  al2Q2G: [['(x-2)(x^2+2x+4)'], ['(x+4)(x^2-4x+16)']],
  al2Q3a: [['g(x)=(x-3)(x+5)'], ['g(x)=(1-x)(3+x)']],
  al2Q3b: [['g(x)=x^2+6x+5'], ['g(x)=4x^2-4x-8']],
  al2Q3c1: [['g(0)=-3'], ['g(0)=-4']],
  al2Q3c2: [['g(-2)=0'], ['g(1/2)=0']],
  al2Q3c3: [['g(sqrt(3))=2sqrt(3)'], ['g(sqrt(5))=6-6sqrt(5)']],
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

  it('the steps written line by line lead to the same results', () => {
    const r = playOn(ID, 'al2Q2F', [pick('k_ok'), line('(x+1)(x-2+3)'), line('(x+1)^2'), pick('k_ok')]);
    expect(r.at).toBe('mal2Q2F.recipe');
    const h = playOn(ID, 'al2Q3a', [
      pick('k_ok'),
      line('H(x)=(x-2)^2-3^2'),
      line('H(x)=(x-2-3)(x-2+3)'),
      line('H(x)=(x-5)(x+1)'),
      pick('k_ok'),
    ]);
    expect(h.at).toBe('mal2Q3a.recipe');
  });
});

describe(`${ID}: a typical wrong line or card is refused`, () => {
  it.each([
    ['al2Q1A', [pick('k_ok'), line('x^2-9')], 'mal2Q1A.c_rewrite'],
    ['al2Q1A', [pick('k_ok'), line('x^2+6x+9')], 'mal2Q1A.c_rewrite'],
    ['al2Q1B', [pick('k_ok'), line('2x^2-1')], 'mal2Q1B.c_rewrite'],
    ['al2Q1C', [pick('k_ok'), line('x^3+8')], 'mal2Q1C.c_rewrite'],
    ['al2Q2D', [pick('k_ok'), line('(9x-16)(9x+16)')], 'mal2Q2D.c_rewrite'],
    ['al2Q2E', [pick('k_ok'), line('(x+10)^2')], 'mal2Q2E.c_rewrite'],
    ['al2Q2F', [pick('k_ok'), line('(x+1)(3x-6)')], 'mal2Q2F.c_rewrite'],
    ['al2Q2G', [pick('k_ok'), line('(x-3)(x^2-3x+9)')], 'mal2Q2G.c_rewrite'],
    ['al2Q2G', [pick('k_ok'), line('(x-3)^3')], 'mal2Q2G.c_rewrite'],
    ['al2Q3a', [pick('k_ok'), line('H(x)=(x-11)(x+7)')], 'mal2Q3a.c_rewrite'],
    ['al2Q3b', [pick('k_ok'), line('H(x)=x^2-5')], 'mal2Q3b.c_rewrite'],
    ['al2Q3c2', [pick('k_ok'), line('H(-1)=-2')], 'mal2Q3c2.c_value'],
    ['al2Q3c3', [pick('k_ok'), line('H(sqrt(2))=-1-4sqrt(2)')], 'mal2Q3c3.c_value'],
  ] as const)('%s: %j stays on %s', (q, acts, frame) => {
    const r = playOn(ID, q, acts);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe(frame);
  });

  it.each([
    ['al2Q1A', 'k_two', 'mal2Q1A.c_idea'],
    ['al2Q2D', 'k_sq', 'mal2Q2D.c_idea'],
    ['al2Q2G', 'k_cube', 'mal2Q2G.c_idea'],
    ['al2Q3c1', 'k_can', 'mal2Q3c1.c_replace'],
    ['al2Q3c2', 'k_dev', 'mal2Q3c2.c_replace'],
  ] as const)('%s: the card %s is not taken', (q, card, frame) => {
    const r = playOn(ID, q, [pick(card)]);
    expect(r.reasons.at(-1)).not.toBe('pick_ok');
    expect(r.at).toBe(frame);
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['al2Q1A', 0],
    ['al2Q1B', 1],
    ['al2Q2F', 1],
    ['al2Q2G', 2],
    ['al2Q3a', 1],
    ['al2Q3c2', 0],
    ['al2Q3c3', 1],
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
