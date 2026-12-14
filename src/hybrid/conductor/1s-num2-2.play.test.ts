/**
 * 1s-num2-2 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the recipe, a typical wrong line
 * that finishes nothing, and «ما نعرفش».
 *
 * Pack B2-line (docs/content/PACK_B2_PLAN.md): tpl.numbers (num_power,
 * num_sci, num_radical, num_claim), tpl.absolute_value (abs_number) and the
 * IntervalBuilder (4.a, card draw: the drawing arrives as its set). The
 * engine decides every verdict.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 1s-num2-1.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { dontKnow, line, pick, playOn } from './playKit';

const ID = '1s-num2-2';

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

  it('1.a: powers of 2, A = 8', () => {
    done('n22Q1a', [
      pick('k_ok'),
      line('(2^3*4^(-2)*8)/2^(-1)=(2^3*2^(-4)*2^3)/2^(-1)=2^2/2^(-1)=2^3=8'),
      pick('k_ok'),
    ], ['pick_ok', 'credit', 'pick_ok']);
  });

  it('1.a: dividing by 2⁻¹ the wrong way (A = 2) finishes nothing', () => {
    stuck('n22Q1a', [pick('k_ok'), line('(2^3*4^(-2)*8)/2^(-1)=2')], 'c_compute');
  });

  it('1.b: B = 2 × 10⁴', () => {
    done('n22Q1b', [
      pick('k_ok'),
      line('0.0012*5*10^5/(3*10^(-2))=6*10^2/(3*10^(-2))=2*10^4'),
      pick('k_ok'),
    ], ['pick_ok', 'credit', 'pick_ok']);
  });

  it('2.a: C = 2√2', () => {
    done('n22Q2a', [
      pick('k_ok'),
      line('sqrt(50)-3*sqrt(8)+sqrt(18)=5*sqrt(2)-6*sqrt(2)+3*sqrt(2)=2*sqrt(2)'),
      pick('k_ok'),
    ], ['pick_ok', 'credit', 'pick_ok']);
  });

  it('2.a: the coefficient lost (5√2) finishes nothing', () => {
    stuck('n22Q2a', [pick('k_ok'), line('sqrt(50)-3*sqrt(8)+sqrt(18)=5*sqrt(2)')], 'c_compute');
  });

  it('2.b: the conjugate, D = 3√2 − 3', () => {
    done('n22Q2b', [
      pick('k_ok'),
      line('3/(sqrt(2)+1)=3(sqrt(2)-1)/((sqrt(2)+1)(sqrt(2)-1))=3*sqrt(2)-3'),
      pick('k_ok'),
    ], ['pick_ok', 'credit', 'pick_ok']);
  });

  it('2.b: a denominator of 3 (√2 − 1) finishes nothing', () => {
    stuck('n22Q2b', [pick('k_ok'), line('3/(sqrt(2)+1)=sqrt(2)-1')], 'c_compute');
  });

  it('2.c: 3√5 = √45 < √50 = 5√2', () => {
    done('n22Q2c', [
      pick('k_ok'),
      line('3*sqrt(5)=sqrt(45)<sqrt(50)=5*sqrt(2)'),
      pick('k_ok'),
    ], ['pick_ok', 'credit', 'pick_ok']);
  });

  it('3: the signs, then E = 5 − 3√2', () => {
    done('n22Q3', [
      pick('k_ok'),
      line('abs(sqrt(2)-2)+abs(3-2*sqrt(2))=2-sqrt(2)+3-2*sqrt(2)=5-3*sqrt(2)'),
      pick('k_ok'),
    ], ['pick_ok', 'credit', 'pick_ok']);
  });

  it('3: both signs changed (√2 − 1) finishes nothing', () => {
    stuck('n22Q3', [pick('k_ok'), line('abs(sqrt(2)-2)+abs(3-2*sqrt(2))=sqrt(2)-1')], 'c_compute');
  });

  it('4.a: the ⇔ chain from the bars, then the interval drawn', () => {
    done('n22Q4a', [
      line('abs(x-1)<=3⇔-3<=x-1<=3'),
      line('-3<=x-1<=3⇔-2<=x<=4'),
      line('[-2;4]'),
      pick('k_ok'),
    ], ['line_note', 'credit', 'credit', 'pick_ok']);
  });

  it('4.a: open brackets are not the interval', () => {
    stuck('n22Q4a', [line('-3<=x-1<=3⇔-2<=x<=4'), line(']-2;4[')], 'c_draw');
  });

  it('4.b: the two bounds of 2x + 1', () => {
    done('n22Q4b', [
      pick('k_ok'),
      line('2x+1<=2*4+1=9'),
      line('2x+1>=2*(-2)+1=-3'),
      pick('k_ok'),
    ], ['pick_ok', 'credit', 'credit', 'pick_ok']);
  });

  it('4.b: the + 1 forgotten finishes nothing', () => {
    stuck('n22Q4b', [pick('k_ok'), line('2x+1<=2*4=8')], 'c_compare');
  });

  it('«ما نعرفش» opens the help and keeps him on the step', () => {
    const r = playOn(ID, 'n22Q1a', [pick('k_ok'), dontKnow]);
    expect(r.reasons.at(-1)).toBe('ladder');
    expect(r.at).toBe('mn22Q1a.c_compute');
  });
});
