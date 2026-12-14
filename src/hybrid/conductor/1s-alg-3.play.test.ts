/**
 * 1s-alg-3 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the recipe, then the recipe and the
 * two similar questions; a typical wrong line or card refused; «ما نعرفش».
 *
 * Batch D5 (activités algébriques, 1ère): identities, a factorisation in four
 * factors, a big number by its factored form, a fraction simplified, a root
 * out of the denominator, a and b known by a + b and ab. The engine decides
 * each verdict: poly_rewrite, num_exact, fn_rewrite, num_radical and
 * letter_lines (a and b in their two cases).
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 2s-t1-ch02-1.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '1s-alg-3';
const entry = CATALOG.find(e => e.id === ID)!;

const QUESTIONS = [
  'al3Q1a',
  'al3Q1b',
  'al3Q1c',
  'al3Q2a1',
  'al3Q2a2',
  'al3Q2b',
  'al3Q2c',
  'al3Q3a1',
  'al3Q3a2',
  'al3Q3b',
  'al3Q3c',
] as const;
type Q = (typeof QUESTIONS)[number];

/** His one line on each question (idea pick, the line, conclusion pick). */
const LINE: Record<Q, string> = {
  al3Q1a: '(x^2-5)^2-16=x^4-10x^2+25-16=x^4-10x^2+9',
  al3Q1b: 'P(x)=(x^2-9)(x^2-1)=(x-3)(x+3)(x-1)(x+1)',
  al3Q1c: '(2027-3)(2027+3)(2027-1)(2027+1)=2024*2030*2026*2028',
  al3Q2a1: 'x^3-8=x^3-2^3=(x-2)(x^2+2x+4)',
  al3Q2a2: 'x^2-4=x^2-2^2=(x-2)(x+2)',
  al3Q2b: 'F(x)=(x-2)(x^2+2x+4)/((x-2)(x+2))=(x^2+2x+4)/(x+2)',
  al3Q2c:
    '(7+2sqrt(3))/(2+sqrt(3))=(7+2sqrt(3))(2-sqrt(3))/((2+sqrt(3))(2-sqrt(3)))=8-3sqrt(3)',
  al3Q3a1: 'a^2+b^2=(a+b)^2-2ab=5^2-2*3=19',
  al3Q3a2: '(a-b)^2=a^2+b^2-2ab=19-6=13',
  al3Q3b: 'a^3+b^3=(a+b)^3-3ab(a+b)=125-45=80',
  al3Q3c: 'a^3+b^3=(a+b)(a^2-ab+b^2)=5*16=80',
};

/** His lines on the two similar questions (sim_same, sim_twist); values from the engine args in the plan. */
const SIMILAR: Record<Q, [string[], string[]]> = {
  al3Q1a: [
    ['(x^2-4)^2-9=x^4-8x^2+16-9=x^4-8x^2+7'],
    ['(x^2-3)^2-25=x^4-6x^2+9-25=x^4-6x^2-16'],
  ],
  al3Q1b: [
    ['Q(x)=(x^2-4)(x^2-9)=(x-2)(x+2)(x-3)(x+3)'],
    ['R(x)=(x^2-1)(x^2-4)=(x-1)(x+1)(x-2)(x+2)'],
  ],
  al3Q1c: [
    ['(1003-3)(1003+3)(1003-1)(1003+1)=1000*1006*1002*1004'],
    ['(52-2)(52+2)(52-3)(52+3)=50*54*49*55'],
  ],
  al3Q2a1: [['x^3-27=(x-3)(x^2+3x+9)'], ['x^3+27=(x+3)(x^2-3x+9)']],
  al3Q2a2: [['x^2-25=(x-5)(x+5)'], ['4x^2-9=(2x-3)(2x+3)']],
  al3Q2b: [
    ['(x^3-27)/(x^2-9)=(x-3)(x^2+3x+9)/((x-3)(x+3))=(x^2+3x+9)/(x+3)'],
    ['(x^2-1)/(x^3-1)=(x-1)(x+1)/((x-1)(x^2+x+1))=(x+1)/(x^2+x+1)'],
  ],
  al3Q2c: [
    ['(6+2sqrt(2))/(2+sqrt(2))=(6+2sqrt(2))(2-sqrt(2))/2=4-sqrt(2)'],
    ['1/(sqrt(5)-2)=(sqrt(5)+2)/((sqrt(5)-2)(sqrt(5)+2))=sqrt(5)+2'],
  ],
  al3Q3a1: [['a^2+b^2=(a+b)^2-2ab=49-20=29'], ['a^2+b^2=(a-b)^2+2ab=9+8=17']],
  al3Q3a2: [['(a-b)^2=(a+b)^2-4ab=36-32=4'], ['(a+b)^2=(a-b)^2+4ab=4+12=16']],
  al3Q3b: [
    ['a^3+b^3=(a+b)^3-3ab(a+b)=64-36=28'],
    ['a^3-b^3=(a-b)^3+3ab(a-b)=1+18=19'],
  ],
  al3Q3c: [
    ['a^3+b^3=(a+b)((a+b)^2-3ab)=3*(9-6)=9'],
    ['a^3-b^3=(a-b)((a-b)^2+3ab)=2*(4+9)=26'],
  ],
};

const acts = (q: Q): StudentAct[] => [
  pick('k_ok'),
  line(LINE[q]),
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
    expect(
      entry.result.loaded.exercise.warmup?.start.length,
    ).toBeGreaterThanOrEqual(3);
    expect(entry.result.loaded.exercise.reviewed).toBe(false);
  });

  it.each(QUESTIONS)(
    '%s: every step, the recipe and the two similar questions',
    q => {
      const ctx = ctxFor(ID, q);
      const toRecipe = playOn(ID, q, acts(q));
      expect(toRecipe.reasons).toEqual([
        'tour_done',
        'pick_ok',
        'credit',
        'pick_ok',
      ]);
      expect(toRecipe.at).toBe(`m${q}.recipe`);
      const road = roadView(toRecipe.ctx, toRecipe.state).steps;
      expect(road.map(s => s.status)).toEqual(road.map(() => 'done'));

      const all = playOn(ID, q, [
        ...acts(q),
        recipeAct(ctx, q),
        ...similarActs(q),
      ]);
      expect(all.state.done).toBe(true);
      expect(all.at).toBeNull();
      const tail = all.reasons.slice(toRecipe.reasons.length);
      expect(tail[0]).toBe('recipe');
      expect(tail.filter(r => r === 'similar_review')).toHaveLength(2);
      expect(tail.filter(r => r === 'similar_line')).toHaveLength(
        SIMILAR[q][0].length + SIMILAR[q][1].length,
      );
      expect(all.reasons.filter(r => !INSTANT.has(r))).toEqual([]);
    },
  );

  it('1.a: copying the printed form finishes nothing', () => {
    const r = playOn(ID, 'al3Q1a', [pick('k_ok'), line('P(x)=(x^2-5)^2-16')]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe('mal3Q1a.c_rewrite');
  });
});

describe(`${ID}: a typical wrong line or card is refused`, () => {
  it.each([
    ['al3Q1a', '(x^2-5)^2-16=x^4-25-16', 'mal3Q1a.c_rewrite'],
    ['al3Q1b', 'P(x)=(x-9)(x+9)(x-1)(x+1)', 'mal3Q1b.c_rewrite'],
    ['al3Q2a1', 'x^3-8=(x-2)(x^2-2x+4)', 'mal3Q2a1.c_rewrite'],
    ['al3Q2a2', 'x^2-4=(x-4)(x+4)', 'mal3Q2a2.c_rewrite'],
    ['al3Q2b', 'F(x)=(x^2+2x+4)/(x-2)', 'mal3Q2b.c_rewrite'],
    ['al3Q2c', '8', 'mal3Q2c.c_compute'],
    ['al3Q3a1', 'a^2+b^2=25', 'mal3Q3a1.c_compute'],
    ['al3Q3a2', '(a-b)^2=19+6=25', 'mal3Q3a2.c_compute'],
    ['al3Q3b', 'a^3+b^3=125', 'mal3Q3b.c_compute'],
    ['al3Q3c', 'a^3+b^3=5*22=110', 'mal3Q3c.c_compute'],
  ] as const)('%s: %s stays on %s', (q, raw, frame) => {
    const r = playOn(ID, q, [pick('k_ok'), line(raw)]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe(frame);
  });

  it.each([
    ['al3Q1a', 'k_nodouble', 'mal3Q1a.c_idea'],
    ['al3Q1b', 'k_b16', 'mal3Q1b.c_idea'],
    ['al3Q1c', 'k_shift', 'mal3Q1c.c_idea'],
    ['al3Q2b', 'k_split', 'mal3Q2b.c_idea'],
    ['al3Q2c', 'k_same', 'mal3Q2c.c_idea'],
    ['al3Q3a1', 'k_sq', 'mal3Q3a1.c_idea'],
  ] as const)('%s: the card %s is not taken', (q, card, frame) => {
    const r = playOn(ID, q, [pick(card)]);
    expect(r.reasons.at(-1)).not.toBe('pick_ok');
    expect(r.at).toBe(frame);
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['al3Q1a', 1],
    ['al3Q1c', 1],
    ['al3Q2b', 0],
    ['al3Q2c', 1],
    ['al3Q3b', 1],
    ['al3Q3c', 2],
  ] as const)('%s: on a step after %i acts', (q, before) => {
    const r = playOn(ID, q, [
      ...acts(q).slice(0, before),
      dontKnow,
      dontKnow,
      dontKnow,
      dontKnow,
    ]);
    expect(r.reasons.slice(-4)).toEqual([
      'ladder',
      'ladder',
      'ladder',
      'reveal',
    ]);
  });
});
