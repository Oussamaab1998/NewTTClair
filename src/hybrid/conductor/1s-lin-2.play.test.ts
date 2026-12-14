/**
 * 1s-lin-2 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the recipe, then the recipe and the
 * two similar questions; a typical wrong line or card refused; «ما نعرفش».
 *
 * Batch D5 (fonctions linéaires, 1ère): a rise of 8 % then a discount of
 * 25 %, written as linear functions. The engine decides each verdict:
 * fn_rewrite (f(x) = 1.08x, h(x) = 0.81x), fn_value (f(850) = 918),
 * fn_equiv (1.08x = 432 ⇔ x = 400) and num_exact (1 − 0.81 = 0.19).
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 1s-alg-3.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '1s-lin-2';
const entry = CATALOG.find(e => e.id === ID)!;

const QUESTIONS = ['li2Q1a', 'li2Q1b', 'li2Q1c', 'li2Q2a', 'li2Q2b'] as const;
type Q = (typeof QUESTIONS)[number];

/** His one line on each question (idea pick, the line, conclusion pick). */
const LINE: Record<Q, string> = {
  li2Q1a: 'f(x)=x+8/100x=x+0.08x=1.08x',
  li2Q1b: 'f(850)=1.08*850=918',
  li2Q1c: '1.08x=432⇔x=432/1.08⇔x=400',
  li2Q2a: 'h(x)=0.75*1.08x=0.81x',
  li2Q2b: '1-0.81=0.19',
};

/** His lines on the two similar questions (sim_same, sim_twist); values from the engine args in the plan. */
const SIMILAR: Record<Q, [string[], string[]]> = {
  li2Q1a: [['g(x)=x+5/100x=1.05x'], ['g(x)=x-30/100x=0.7x']],
  li2Q1b: [['f(250)=1.08*250=270'], ['g(340)=0.85*340=289']],
  li2Q1c: [['1.08x=594⇔x=594/1.08⇔x=550'], ['0.8x=96⇔x=96/0.8⇔x=120']],
  li2Q2a: [['g(x)=0.9*1.2x=1.08x'], ['g(x)=1.2*0.8x=0.96x']],
  li2Q2b: [['1-0.72=0.28'], ['1-0.96=0.04']],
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
    const r = playOn(ID, 'li2Q1a', [pick('k_ok'), line('f(x)=1.08x')]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe('mli2Q1a.c_rewrite');
  });
});

describe(`${ID}: a typical wrong line or card is refused`, () => {
  it.each([
    ['li2Q1a', 'f(x)=0.08x', 'mli2Q1a.c_rewrite'],
    ['li2Q1b', 'f(850)=850+8=858', 'mli2Q1b.c_value'],
    ['li2Q1c', '1.08x=432⇔x=432×1.08', 'mli2Q1c.c_solve'],
    ['li2Q2a', 'h(x)=0.83x', 'mli2Q2a.c_rewrite'],
    ['li2Q2b', '0.25-0.08=0.17', 'mli2Q2b.c_compute'],
  ] as const)('%s: %s stays on %s', (q, raw, frame) => {
    const r = playOn(ID, q, [pick('k_ok'), line(raw)]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe(frame);
  });

  it.each([
    ['li2Q1a', 'k_part', 'mli2Q1a.c_idea'],
    ['li2Q1b', 'k_div', 'mli2Q1b.c_replace'],
    ['li2Q1c', 'k_image', 'mli2Q1c.c_rewrite'],
    ['li2Q2a', 'k_x', 'mli2Q2a.c_idea'],
    ['li2Q2b', 'k_rates', 'mli2Q2b.c_idea'],
  ] as const)('%s: the card %s is not taken', (q, card, frame) => {
    const r = playOn(ID, q, [pick(card)]);
    expect(r.reasons.at(-1)).not.toBe('pick_ok');
    expect(r.at).toBe(frame);
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['li2Q1a', 0],
    ['li2Q1b', 1],
    ['li2Q1c', 1],
    ['li2Q2a', 2],
    ['li2Q2b', 1],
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
