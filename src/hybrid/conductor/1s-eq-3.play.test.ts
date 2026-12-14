/**
 * 1s-eq-3 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the recipe, a typical wrong line
 * that finishes nothing, and «ما نعرفش».
 *
 * Pieces: tpl.absolute_value (abs_solve, 1.a), the IntervalBuilder
 * (interval_draw with solve, 1.b: the drawing arrives as its set),
 * poly_rewrite, poly_sign with the TableBuilder (2.b, 3.b), fn_rewrite,
 * fn_equiv on ]3 ; +∞[ and num_exact. The engine decides every verdict.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 1s-num2-2.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { dontKnow, line, pick, playOn } from './playKit';

const ID = '1s-eq-3';

const done = (q: string, acts: StudentAct[], reasons: string[]) => {
  const r = playOn(ID, q, acts);
  expect(r.reasons.slice(1)).toEqual(reasons);
  expect(r.at).toBe(`m${q}.recipe`);
};

const stuck = (q: string, acts: StudentAct[], card: string) => {
  const r = playOn(ID, q, acts);
  expect(r.reasons.at(-1)).not.toBe('credit');
  expect(r.at).toBe(`m${q}.${card}`);
};

describe(`${ID} on the board, no AI`, () => {
  it('loads from the catalog', () => {
    const entry = CATALOG.find(e => e.id === ID);
    expect(entry?.result.ok).toBe(true);
  });

  it('1.a: the distance, then |2x − 5| ≤ 3 ⇔ 1 ≤ x ≤ 4', () => {
    done('e13Q1a', [
      pick('k_ok'),
      line('abs(2x-5)<=3⇔-3<=2x-5<=3⇔2<=2x<=8⇔1<=x<=4'),
      pick('k_ok'),
    ], ['pick_ok', 'credit', 'pick_ok']);
  });

  it('1.a: only one side of the bars finishes nothing', () => {
    stuck('e13Q1a', [pick('k_ok'), line('abs(2x-5)<=3⇔2x-5<=3')], 'c_solve');
  });

  it('1.b: two inequations with «ou», then the union drawn', () => {
    done('e13Q1b', [
      line('abs(x+1)>2⇔x+1<-2 ou x+1>2⇔x<-3 ou x>1'),
      line(']-∞;-3[∪]1;+∞['),
      pick('k_ok'),
    ], ['credit', 'credit', 'pick_ok']);
  });

  it('1.b: the middle interval is not the drawing', () => {
    stuck('e13Q1b', [line('abs(x+1)>2⇔x+1<-2 ou x+1>2⇔x<-3 ou x>1'), line(']-3;1[')], 'c_draw');
  });

  it('2.a: a² − b² = (2x − 6)(4x + 2)', () => {
    done('e13Q2a', [
      pick('k_ok'),
      line('(3x-2)^2-(x+4)^2=(3x-2-x-4)(3x-2+x+4)=(2x-6)(4x+2)'),
      pick('k_ok'),
    ], ['pick_ok', 'credit', 'pick_ok']);
  });

  it('2.a: the minus sign on the first term only finishes nothing', () => {
    stuck('e13Q2a', [pick('k_ok'), line('(3x-2)^2-(x+4)^2=(2x+2)(4x+2)')], 'c_rewrite');
  });

  it('2.b: the sign table of the product, S = [−1/2 ; 3]', () => {
    done('e13Q2b', [
      pick('k_ok'),
      line('tableau x: -1/2;3 | r1: - . - 0 + | r2: - 0 + . + | p: + 0 - 0 +'),
      line('S=[-1/2;3]'),
      pick('k_ok'),
    ], ['pick_ok', 'credit', 'credit', 'pick_ok']);
  });

  it('2.b: open brackets finish nothing', () => {
    stuck('e13Q2b', [
      pick('k_ok'),
      line('tableau x: -1/2;3 | r1: - . - 0 + | r2: - 0 + . + | p: + 0 - 0 +'),
      line('S=]-1/2;3['),
    ], 'c_solve');
  });

  it('3.a: one fraction, (−x − 5)/(x + 2)', () => {
    done('e13Q3a', [
      pick('k_ok'),
      line('(x-1)/(x+2)-2=(x-1-2(x+2))/(x+2)=(x-1-2x-4)/(x+2)=(-x-5)/(x+2)'),
      pick('k_ok'),
    ], ['pick_ok', 'credit', 'pick_ok']);
  });

  it('3.a: −2 × 2 written + 4 finishes nothing', () => {
    stuck('e13Q3a', [pick('k_ok'), line('(x-1)/(x+2)-2=(x-1-2x+4)/(x+2)')], 'c_rewrite');
  });

  it('3.b: the quotient table with ‖, S = [−5 ; −2[', () => {
    done('e13Q3b', [
      pick('k_ok'),
      line('tableau x: -5;-2 | r1: + 0 - . - | r2: - . - 0 + | p: - 0 + ‖ -'),
      line('S=[-5;-2['),
      pick('k_ok'),
    ], ['pick_ok', 'credit', 'credit', 'pick_ok']);
  });

  it('3.b: the forbidden value kept finishes nothing', () => {
    stuck('e13Q3b', [
      pick('k_ok'),
      line('tableau x: -5;-2 | r1: + 0 - . - | r2: - . - 0 + | p: - 0 + ‖ -'),
      line('S=[-5;-2]'),
    ], 'c_solve');
  });

  it('4.a: equal areas, x = 13/3', () => {
    done('e13Q4a', [
      pick('k_ok'),
      line('(x+4)(x-3)=(x-1)^2⇔x^2+x-12=x^2-2x+1⇔3x=13⇔x=13/3'),
      pick('k_ok'),
    ], ['pick_ok', 'credit', 'pick_ok']);
  });

  it('4.a: 3x = −13 finishes nothing', () => {
    stuck('e13Q4a', [pick('k_ok'), line('x^2+x-12=x^2-2x+1⇔3x=-13')], 'c_solve');
  });

  it('4.a (aire): (13/3 − 1)² = 100/9', () => {
    done('e13Q4c', [
      pick('k_ok'),
      line('(13/3-1)^2=(10/3)^2=100/9'),
      pick('k_ok'),
    ], ['pick_ok', 'credit', 'pick_ok']);
  });

  it('4.a (aire): 100/3 finishes nothing', () => {
    stuck('e13Q4c', [pick('k_ok'), line('(13/3-1)^2=100/3')], 'c_compute');
  });

  it('4.b: x > 13/3 on ]3 ; +∞[', () => {
    done('e13Q4b', [
      pick('k_ok'),
      line('(x+4)(x-3)>(x-1)^2⇔x^2+x-12>x^2-2x+1⇔3x>13⇔x>13/3'),
      pick('k_ok'),
    ], ['pick_ok', 'credit', 'pick_ok']);
  });

  it('«ما نعرفش» opens the help and keeps him on the step', () => {
    const r = playOn(ID, 'e13Q1a', [pick('k_ok'), dontKnow]);
    expect(r.reasons.at(-1)).toBe('ladder');
    expect(r.at).toBe('me13Q1a.c_solve');
  });
});
