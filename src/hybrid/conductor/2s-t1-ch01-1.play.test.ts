/**
 * 2s-t1-ch01-1 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks, lines and proof steps to the recipe, a typical
 * wrong line that finishes nothing, and «ما نعرفش».
 *
 * Batch D5, 2nde Sciences, Calcul dans R: tpl.numbers (num_exact,
 * num_radical, num_power with `more`, num_claim, num_bounds with `via`),
 * tpl.absolute_value (abs_number) and fn_equiv for |x − √5| = 1 and ≤ 1.
 * The engine decides every verdict; every value below is the engine's
 * (docs/exercises/2S-T1-CH01-1.md, check_t1_ch01.py).
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 1s-num2-1.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { dontKnow, line, pick, playOn } from './playKit';

const ID = '2s-t1-ch01-1';

const claim = (step: string, card: string): StudentAct => ({
  kind: 'proof',
  act: { t: 'claim_pick', step, card },
});
const why = (step: string, refs: string[]): StudentAct => ({
  kind: 'proof',
  act: { t: 'reasons', step, refs },
});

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

  it('1.a: (√5 − 1)² = 6 − 2√5', () => {
    done('c21Q1a', [
      pick('k_ok'),
      line('(sqrt(5)-1)^2=5-2*sqrt(5)+1=6-2*sqrt(5)'),
      pick('k_ok'),
    ], ['pick_ok', 'credit', 'pick_ok']);
  });

  it('1.a: the square of each term (= 4) finishes nothing', () => {
    stuck('c21Q1a', [pick('k_ok'), line('(sqrt(5)-1)^2=5-1=4')], 'c_compute');
  });

  it('1.b: A = √((√5 − 1)²) = √5 − 1', () => {
    done('c21Q1b', [
      pick('k_ok'),
      line('sqrt(6-2*sqrt(5))=sqrt((sqrt(5)-1)^2)=sqrt(5)-1'),
      pick('k_ok'),
    ], ['pick_ok', 'credit', 'pick_ok']);
  });

  it('1.b: A = 1 − √5 (a negative root) finishes nothing', () => {
    stuck('c21Q1b', [pick('k_ok'), line('sqrt(6-2*sqrt(5))=1-sqrt(5)')], 'c_compute');
  });

  it('2: B by the conjugate, then B − A = 2', () => {
    done('c21Q2', [
      pick('k_ok'),
      line('4/(sqrt(5)-1)=4(sqrt(5)+1)/((sqrt(5)-1)(sqrt(5)+1))=4(sqrt(5)+1)/4=sqrt(5)+1'),
      line('(sqrt(5)+1)-(sqrt(5)-1)=2'),
      pick('k_ok'),
    ], ['pick_ok', 'credit', 'credit', 'pick_ok']);
  });

  it('2: the minus not given to the parenthesis finishes nothing', () => {
    stuck('c21Q2', [
      pick('k_ok'),
      line('4/(sqrt(5)-1)=4(sqrt(5)+1)/4=sqrt(5)+1'),
      line('(sqrt(5)+1)-(sqrt(5)-1)=2*sqrt(5)'),
    ], 'c_compute2');
  });

  it('3.a: √4 < √5 < √9, then its proof', () => {
    done('c21Q3a', [
      pick('k_ok'),
      line('2=sqrt(4)<sqrt(5)<sqrt(9)=3'),
      claim('s1', 's1_ok'),
      why('s1', ['calc']),
      why('s2', ['step:s1', 'al.racine-ordre']),
    ], ['pick_ok', 'credit', 'proof_ok', 'proof_ok', 'proof_done']);
  });

  it('3.a: √5 as half of 5 is refused', () => {
    const r = playOn(ID, 'c21Q3a', [
      pick('k_ok'),
      line('2<sqrt(5)<3'),
      claim('s1', 's1_half'),
    ]);
    expect(r.reasons.at(-1)).not.toBe('proof_ok');
    expect(r.reasons).not.toContain('proof_done');
  });

  it('3.b: the signs, then C = 2√5 − 5', () => {
    done('c21Q3b', [
      pick('k_ok'),
      line('abs(2-sqrt(5))-abs(3-sqrt(5))=sqrt(5)-2-(3-sqrt(5))=2sqrt(5)-5'),
      pick('k_ok'),
    ], ['pick_ok', 'credit', 'pick_ok']);
  });

  it('3.b: the bars removed without the sign finishes nothing', () => {
    stuck('c21Q3b', [
      pick('k_ok'),
      line('abs(2-sqrt(5))-abs(3-sqrt(5))=2-sqrt(5)-3+sqrt(5)=-1'),
    ], 'c_compute');
  });

  it('4.a: EF = 2, KE = 1, KF = 1', () => {
    done('c21Q4a', [
      pick('k_ok'),
      line('abs(sqrt(5)+1-(sqrt(5)-1))=abs(2)=2'),
      line('abs(sqrt(5)-1-sqrt(5))=abs(-1)=1'),
      line('abs(sqrt(5)+1-sqrt(5))=1'),
      pick('k_ok'),
    ], ['pick_ok', 'credit', 'credit', 'credit', 'pick_ok']);
  });

  it('4.a: EF as the sum of the abscissas finishes nothing', () => {
    stuck('c21Q4a', [pick('k_ok'), line('abs(sqrt(5)+1+sqrt(5)-1)=2*sqrt(5)')], 'c_compute');
  });

  it('4.b: |x − √5| = 1, the two points E and F', () => {
    done('c21Q4b1', [
      pick('k_ok'),
      line('abs(x-sqrt(5))=1⇔x-sqrt(5)=1 ou x-sqrt(5)=-1'),
      line('x-sqrt(5)=1 ou x-sqrt(5)=-1⇔x=sqrt(5)+1 ou x=sqrt(5)-1'),
      pick('k_ok'),
    ], ['pick_ok', 'line_note', 'credit', 'pick_ok']);
  });

  it('4.b: one solution lost finishes nothing', () => {
    stuck('c21Q4b1', [pick('k_ok'), line('S={sqrt(5)+1}')], 'c_solve');
  });

  it('4.b: |x − √5| ≤ 1, the segment [EF]', () => {
    done('c21Q4b2', [
      pick('k_ok'),
      line('abs(x-sqrt(5))<=1⇔-1<=x-sqrt(5)<=1'),
      line('-1<=x-sqrt(5)<=1⇔sqrt(5)-1<=x<=sqrt(5)+1'),
      pick('k_ok'),
    ], ['pick_ok', 'line_note', 'credit', 'pick_ok']);
  });

  it('4.b: open brackets are not the set', () => {
    stuck('c21Q4b2', [pick('k_ok'), line('S=]sqrt(5)-1;sqrt(5)+1[')], 'c_solve');
  });

  it('5.a: 0 < t < 1 from 3.a', () => {
    done('c21Q5a1', [
      pick('k_ok'),
      line('2-2<sqrt(5)-2<3-2'),
      pick('k_ok'),
    ], ['pick_ok', 'credit', 'pick_ok']);
  });

  it('5.a: the product, then 1/t = √5 + 2', () => {
    done('c21Q5a2', [
      pick('k_ok'),
      line('(sqrt(5)-2)(sqrt(5)+2)=5-4=1'),
      line('1/(sqrt(5)-2)=(sqrt(5)+2)/1=sqrt(5)+2'),
      pick('k_ok'),
    ], ['pick_ok', 'credit', 'credit', 'pick_ok']);
  });

  it('5.a: a plus in the identity (= 9) finishes nothing', () => {
    stuck('c21Q5a2', [pick('k_ok'), line('(sqrt(5)-2)(sqrt(5)+2)=5+4=9')], 'c_compute');
  });

  it('5.b: the order, then its proof of four steps', () => {
    done('c21Q5b', [
      pick('k_ok'),
      line('t^2<t'),
      line('t^2<t<sqrt(t)<1/t'),
      claim('s1', 's1_ok'),
      why('s1', ['q:5.a', 'al.multiplier-positif']),
      claim('s2', 's2_ok'),
      why('s2', ['q:5.a', 'al.racine-ordre', 'al.multiplier-positif']),
      claim('s3', 's3_ok'),
      why('s3', ['q:5.a', 'al.racine-ordre']),
      why('s4', ['step:s1', 'step:s2', 'step:s3']),
    ], [
      'pick_ok', 'line_note', 'credit',
      'proof_ok', 'proof_ok', 'proof_ok', 'proof_ok', 'proof_ok', 'proof_ok', 'proof_done',
    ]);
  });

  it('5.b: inverses with the order kept is refused', () => {
    const r = playOn(ID, 'c21Q5b', [
      pick('k_ok'),
      line('t^2<t<sqrt(t)<1/t'),
      claim('s1', 's1_ok'),
      why('s1', ['q:5.a', 'al.multiplier-positif']),
      claim('s2', 's2_ok'),
      why('s2', ['q:5.a', 'al.racine-ordre', 'al.multiplier-positif']),
      claim('s3', 's3_keep'),
    ]);
    expect(r.reasons.at(-1)).not.toBe('proof_ok');
    expect(r.reasons).not.toContain('proof_done');
  });

  it('6.a: the encadrements of t and of 1/t', () => {
    done('c21Q6a', [
      pick('k_ok'),
      line('2.236-2<sqrt(5)-2<2.237-2'),
      line('0.236<t<0.237'),
      line('2.236+2<sqrt(5)+2<2.237+2'),
      line('4.236<1/t<4.237'),
      pick('k_ok'),
    ], ['pick_ok', 'line_note', 'credit', 'line_note', 'credit', 'pick_ok']);
  });

  it('6.b: the squares of the bounds', () => {
    done('c21Q6b', [
      pick('k_ok'),
      line('0.236^2<t^2<0.237^2'),
      pick('k_ok'),
    ], ['pick_ok', 'credit', 'pick_ok']);
  });

  it('6.b: the bounds doubled finishes nothing', () => {
    stuck('c21Q6b', [pick('k_ok'), line('0.472<t^2<0.474')], 'c_compare');
  });

  it('6.c: 0,055 < t² < 0,06, then the two values', () => {
    done('c21Q6c', [
      pick('k_ok'),
      line('0.055<0.055696<t^2<0.056169<0.06'),
      pick('k_ok'),
    ], ['pick_ok', 'credit', 'pick_ok']);
  });

  it('«ما نعرفش» opens the help and keeps him on the step', () => {
    const r = playOn(ID, 'c21Q1a', [pick('k_ok'), dontKnow]);
    expect(r.reasons.at(-1)).toBe('ladder');
    expect(r.at).toBe('mc21Q1a.c_compute');
  });
});
