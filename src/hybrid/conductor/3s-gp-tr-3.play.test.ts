/**
 * 3s-gp-tr-3 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), the typical slips named at once, a wrong circle
 * that finishes nothing, and «ما نعرفش». Pack F2 (docs/content/PACK_F_PLAN.md):
 * question 1 is `trig_circle` (three `angle_measure` lines, then the
 * TrigCircle); 2 is `fn_rewrite`, 3 `trig_exact`, 4 `trig_solve`.
 *
 * The circle step is played as the component sends it: StepCard turns its
 * `submitted` placement into his line, written by `encodePlacement` (the
 * component's own writer) from the graduations he touched, and judged by the
 * circle checker (src/method/circleLine.ts). Every verdict is the engine's.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 3s-gp-tr-6.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { angleOf } from '../../engine/trig';
import { encodePlacement, tickAngle, tickOf } from '../../engine/trigCircle';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '3s-gp-tr-3';
const entry = CATALOG.find(e => e.id === ID)!;

/** The graduations he touches on a circle divided by π/12, as the component reads a tap. */
const touched = (points: Array<[string, string]>): string =>
  encodePlacement(
    points.map(([name, at]) => {
      const k = tickOf(angleOf(at), 12);
      if (k === null) {
        throw new Error(`${at} is not a graduation`);
      }
      return { name, at: tickAngle(k, 12) };
    }),
  );
const CIRCLE = touched([
  ['A', '-pi/6'],
  ['B', '2*pi/3'],
  ['C', 'pi/4'],
]);

interface Play {
  steps: StudentAct[];
  reasons: string[];
  same: string[];
  twist: string[];
}

const PLAYS: Record<string, Play> = {
  tr3Q1: {
    steps: [line('47π/6≡-π/6[2π]'), line('-22π/3≡2π/3[2π]'), line('1001π/4≡π/4[2π]'), line(CIRCLE), pick('k_ok')],
    reasons: ['credit', 'credit', 'credit', 'credit', 'pick_ok'],
    same: ['35π/4≡3π/4[2π]'],
    twist: ['-41π/6≡-5π/6[2π]'],
  },
  tr3Q2A: {
    steps: [pick('k_ok'), line('cos(π-x)+sin(π/2+x)+cos(3π+x)-sin(5π/2-x)=-cos(x)+cos(x)-cos(x)-cos(x)=-2cos(x)'), pick('k_ok')],
    reasons: ['pick_ok', 'credit', 'pick_ok'],
    same: ['cos(π+x)+sin(π/2-x)+cos(2π-x)=-cos(x)+cos(x)+cos(x)=cos(x)'],
    twist: ['sin(π-x)-cos(π/2-x)+sin(3π+x)=sin(x)-sin(x)-sin(x)=-sin(x)'],
  },
  tr3Q2B: {
    steps: [pick('k_ok'), line('sin(-x)+sin(π-x)+tan(π+x)cos(x)=-sin(x)+sin(x)+sin(x)=sin(x)'), pick('k_ok')],
    reasons: ['pick_ok', 'credit', 'pick_ok'],
    same: ['sin(π+x)+sin(π-x)+tan(-x)cos(x)=-sin(x)+sin(x)-sin(x)=-sin(x)'],
    twist: ['cos(-x)-cos(π+x)+tan(x+π)cos(x)=cos(x)+cos(x)+sin(x)=2cos(x)+sin(x)'],
  },
  tr3Q3a: {
    steps: [pick('k_ok'), line('cos(7π/12)=cos(π-5π/12)=-cos(5π/12)'), line('cos(11π/12)=cos(π-π/12)=-cos(π/12)'), pick('k_ok')],
    reasons: ['pick_ok', 'credit', 'credit', 'pick_ok'],
    same: ['cos(5π/8)=cos(π-3π/8)=-cos(3π/8)'],
    twist: ['sin(9π/10)=sin(π-π/10)=sin(π/10)'],
  },
  tr3Q3b: {
    steps: [pick('k_ok'), line('cos(5π/12)=cos(π/2-π/12)=sin(π/12)'), pick('k_ok')],
    reasons: ['pick_ok', 'credit', 'pick_ok'],
    same: ['cos(3π/10)=cos(π/2-π/5)=sin(π/5)'],
    twist: ['sin(3π/8)=sin(π/2-π/8)=cos(π/8)'],
  },
  tr3Q3c: {
    steps: [
      pick('k_ok'),
      line('cos(π/12)^2+cos(5π/12)^2+cos(7π/12)^2+cos(11π/12)^2=2(cos(π/12)^2+sin(π/12)^2)=2'),
      pick('k_ok'),
    ],
    reasons: ['pick_ok', 'credit', 'pick_ok'],
    same: ['cos(π/8)^2+cos(3π/8)^2+cos(5π/8)^2+cos(7π/8)^2=2(cos(π/8)^2+sin(π/8)^2)=2'],
    twist: ['sin(π/12)^2+sin(5π/12)^2=sin(π/12)^2+cos(π/12)^2=1'],
  },
  tr3Q4a: {
    steps: [pick('k_ok'), line('S={2π/3;4π/3}'), pick('k_ok')],
    reasons: ['pick_ok', 'credit', 'pick_ok'],
    same: ['S={π/4;7π/4}'],
    twist: ['S={7π/6;11π/6}'],
  },
  tr3Q4b: {
    steps: [pick('k_ok'), line('S={π/3;2π/3}'), pick('k_ok')],
    reasons: ['pick_ok', 'credit', 'pick_ok'],
    same: ['S={π/4;3π/4}'],
    twist: ['S={-π/6;π/6}'],
  },
  tr3Q4c: {
    steps: [pick('k_ok'), line('S={-π/4;3π/4}'), pick('k_ok')],
    reasons: ['pick_ok', 'credit', 'pick_ok'],
    same: ['S={-2π/3;π/3}'],
    twist: ['S={π/4;5π/4}'],
  },
  tr3Q4d: {
    steps: [pick('k_ok'), line('x=π/8+kπ∨x=-π/8+kπ,k∈ℤ'), line('S={π/8;7π/8}'), pick('k_ok')],
    reasons: ['pick_ok', 'credit', 'credit', 'pick_ok'],
    same: ['x=π/6+kπ∨x=-π/6+kπ', 'S={π/6;5π/6}'],
    twist: ['x=π/12+kπ∨x=5π/12+kπ', 'S={π/12;5π/12}'],
  },
};
const QUESTIONS = Object.keys(PLAYS);

function recipeAct(ctx: QuestionCtx, q: string): StudentAct {
  const f = ctx.frames.get(`m${q}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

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
    expect(entry.result.loaded.exercise.parts.map(p => p.id)).toEqual(QUESTIONS);
    expect(entry.result.loaded.exercise.warmup?.start.length).toBeGreaterThanOrEqual(3);
    expect(entry.result.loaded.exercise.reviewed).toBe(false);
  });

  it('the circle step is what the component sends for A, B, C on their graduations', () => {
    expect(CIRCLE).toBe('A(-π/6) B(2π/3) C(π/4)');
  });

  it.each(QUESTIONS)('%s: the trip, every step, the recipe and the similar questions', q => {
    const p = PLAYS[q]!;
    const ctx = ctxFor(ID, q);
    const toRecipe = playOn(ID, q, p.steps);
    expect(toRecipe.reasons[0]).toBe('tour_done');
    expect(toRecipe.reasons.slice(1)).toEqual(p.reasons);
    expect(toRecipe.at).toBe(`m${q}.recipe`);
    const road = roadView(toRecipe.ctx, toRecipe.state);
    expect(road.steps.map(s => s.status)).toEqual(road.steps.map(() => 'done'));

    const sims = (['same', 'twist'] as const).filter(s => ctx.frames.has(`m${q}.sim_${s}`));
    expect(sims).toEqual(['same', 'twist']);
    const all = playOn(ID, q, [
      ...p.steps,
      recipeAct(ctx, q),
      ...sims.flatMap((s): StudentAct[] => [...p[s].map(line), { kind: 'continue' }]),
    ]);
    expect(all.state.done).toBe(true);
    expect(all.at).toBeNull();
    const tail = all.reasons.slice(toRecipe.reasons.length);
    expect(tail[0]).toBe('recipe');
    expect(tail.filter(r => r === 'similar_review')).toHaveLength(2);
    expect(all.reasons.filter(r => !INSTANT.has(r))).toEqual([]);
  });

  it('«ما نعرفش» on the first step gives help with no AI, and the step still plays', () => {
    for (const q of ['tr3Q1', 'tr3Q3c', 'tr3Q4d']) {
      const r = playOn(ID, q, [dontKnow, ...PLAYS[q]!.steps]);
      expect(r.at).toBe(`m${q}.recipe`);
    }
  });
});

describe(`${ID}: the typical slips and wrong steps`, () => {
  /** His acts up to the step, then one wrong line. */
  const wrongAt = (q: string, before: number, raw: string) => {
    const r = playOn(ID, q, [...PLAYS[q]!.steps.slice(0, before), line(raw)]);
    const match = r.state.session.lines.at(-1)?.match as { slip?: string } | undefined;
    return { reason: r.reasons.at(-1), slip: match?.slip, at: r.at };
  };
  const named = (slip: string) => ({ reason: 'slip_first', slip });

  it('2 (A): cos(3π + x) taken as cos x', () => {
    expect(wrongAt('tr3Q2A', 1, '0')).toMatchObject(named('tr3_three_pi'));
  });

  it('2 (B): tan(π + x) taken as −tan x, sin(−x) as sin x', () => {
    expect(wrongAt('tr3Q2B', 1, '-sin(x)')).toMatchObject(named('tr3_tan_period'));
    expect(wrongAt('tr3Q2B', 1, '3sin(x)')).toMatchObject(named('tr3_sin_odd'));
  });

  it('3.a and 3.b: the associated angle with the wrong sign or function', () => {
    expect(wrongAt('tr3Q3a', 1, 'cos(5π/12)')).toMatchObject(named('tr3_supplement_cos'));
    expect(wrongAt('tr3Q3b', 1, 'cos(π/12)')).toMatchObject(named('tr3_complement'));
  });

  it('3.c: the squares cancelled, one pair only', () => {
    expect(wrongAt('tr3Q3c', 1, '0')).toMatchObject(named('tr3_squares_cancel'));
    expect(wrongAt('tr3Q3c', 1, '1')).toMatchObject(named('tr3_one_pair'));
  });

  it('1: a half turn too many is not credited, and the step stays', () => {
    const r = wrongAt('tr3Q1', 0, '47π/6≡5π/6[2π]');
    expect(r.reason).not.toBe('credit');
    expect(r.at).toBe('mtr3Q1.c_measure');
  });

  it('1: the circle with a point missing or misplaced finishes nothing', () => {
    expect(wrongAt('tr3Q1', 3, touched([['A', '-pi/6'], ['B', '2*pi/3']])).at).toBe('mtr3Q1.c_place');
    const swapped = wrongAt('tr3Q1', 3, touched([['A', '-pi/6'], ['B', '-2*pi/3'], ['C', 'pi/4']]));
    expect(swapped.reason).not.toBe('credit');
    expect(swapped.at).toBe('mtr3Q1.c_place');
  });

  it('4.a: one solution only finishes nothing', () => {
    const r = wrongAt('tr3Q4a', 1, 'S={2π/3}');
    expect(r.reason).not.toBe('credit');
    expect(r.at).toBe('mtr3Q4a.c_interval');
  });

  it('a wrong card is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'tr3Q4d', [pick('k_div'), pick('k_ok')]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('mtr3Q4d.c_solve');
  });
});
