/**
 * 1s-num2-1 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks, lines and proof steps to the recipe, a typical
 * wrong line that finishes nothing, and «ما نعرفش».
 *
 * The pack B2-line pilot (docs/content/PACK_B2_PLAN.md): tpl.numbers
 * (num_power with `more`, num_sci, num_radical, num_claim, num_bounds),
 * tpl.absolute_value (abs_number, abs_on) and the IntervalBuilder (6.a, card
 * draw: the drawing arrives as its set). The engine decides every verdict.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 1s-num2-3.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { dontKnow, line, pick, playOn } from './playKit';

const ID = '1s-num2-1';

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

  it('1.a: primes, one line to A = 4', () => {
    done('n21Q1a', [
      pick('k_ok'),
      line('(2^5*3^(-2)*6^3)/(4^3*3)=2^8*3/(2^6*3)=2^2=4'),
      pick('k_ok'),
    ], ['pick_ok', 'credit', 'pick_ok']);
  });

  it('1.a: (2²)³ = 2⁵ (A = 8) finishes nothing', () => {
    stuck('n21Q1a', [pick('k_ok'), line('(2^5*3^(-2)*6^3)/(4^3*3)=8')], 'c_compute');
  });

  it('1.b: scientific notation, then the order of magnitude', () => {
    done('n21Q1b', [
      pick('k_ok'),
      line('0.00045*2.4*10^7/(0.6*10^(-2))=18*10^5=1.8*10^6'),
      line('2*10^6'),
      pick('k_ok'),
    ], ['pick_ok', 'credit', 'credit', 'pick_ok']);
  });

  it('2.a: C = 4√3', () => {
    done('n21Q2a', [
      pick('k_ok'),
      line('sqrt(75)-2*sqrt(12)+sqrt(27)=5*sqrt(3)-4*sqrt(3)+3*sqrt(3)=4*sqrt(3)'),
      pick('k_ok'),
    ], ['pick_ok', 'credit', 'pick_ok']);
  });

  it('2.a: the roots added under one root finishes nothing', () => {
    stuck('n21Q2a', [pick('k_ok'), line('sqrt(75)-2*sqrt(12)+sqrt(27)=sqrt(54)')], 'c_compute');
  });

  it('2.b: the product, then D without a root below', () => {
    done('n21Q2b', [
      pick('k_ok'),
      line('(sqrt(3)-1)(sqrt(3)+1)=3-1=2'),
      line('2/(sqrt(3)-1)=2(sqrt(3)+1)/2=sqrt(3)+1'),
      pick('k_ok'),
    ], ['pick_ok', 'credit', 'credit', 'pick_ok']);
  });

  it('2.b: a plus in the identity finishes nothing', () => {
    stuck('n21Q2b', [pick('k_ok'), line('(sqrt(3)-1)(sqrt(3)+1)=3+1=4')], 'c_compute');
  });

  it('2.c: 2√3 = √12 < √18 = 3√2', () => {
    done('n21Q2c', [
      pick('k_ok'),
      line('2*sqrt(3)=sqrt(12)<sqrt(18)=3*sqrt(2)'),
      pick('k_ok'),
    ], ['pick_ok', 'credit', 'pick_ok']);
  });

  it('3.a: 1 < √3 < 2, then 0 < a < 1 and its proof', () => {
    done('n21Q3a', [
      pick('k_ok'),
      line('1<sqrt(3)<2'),
      line('0<a<1'),
      claim('s1', 's1_ok'),
      why('s1', ['al.racine-ordre']),
      why('s2', ['step:s1', 'al.ajouter-membres']),
    ], ['pick_ok', 'line_note', 'credit', 'proof_ok', 'proof_ok', 'proof_done']);
  });

  it('3.a: the root not taken on the bounds is refused', () => {
    const r = playOn(ID, 'n21Q3a', [
      pick('k_ok'),
      line('1<sqrt(3)<2'),
      line('0<a<1'),
      claim('s1', 's1_sq'),
    ]);
    expect(r.reasons.at(-1)).not.toBe('proof_ok');
    expect(r.reasons).not.toContain('proof_done');
  });

  it('3.b: a² = 4 − 2√3', () => {
    done('n21Q3b', [
      pick('k_ok'),
      line('(sqrt(3)-1)^2=3-2*sqrt(3)+1=4-2*sqrt(3)'),
      pick('k_ok'),
    ], ['pick_ok', 'credit', 'pick_ok']);
  });

  it('3.b: the middle term forgotten finishes nothing', () => {
    stuck('n21Q3b', [pick('k_ok'), line('(sqrt(3)-1)^2=3-1=2')], 'c_compute');
  });

  it('3.c: the order, then its proof of four steps', () => {
    done('n21Q3c', [
      pick('k_ok'),
      line('a^2<a'),
      line('a^2<a<sqrt(a)<1/a'),
      claim('s1', 's1_ok'),
      why('s1', ['q:3.a', 'al.produit-signe', 'al.signe-difference']),
      claim('s2', 's2_ok'),
      why('s2', ['step:s1', 'al.racine-ordre']),
      claim('s3', 's3_ok'),
      why('s3', ['q:3.a', 'al.inverse-ordre']),
      why('s4', ['step:s1', 'step:s2', 'step:s3']),
    ], [
      'pick_ok', 'line_note', 'credit',
      'proof_ok', 'proof_ok', 'proof_ok', 'proof_ok', 'proof_ok', 'proof_ok', 'proof_done',
    ]);
  });

  it('3.c: inverses with the order kept is refused', () => {
    const r = playOn(ID, 'n21Q3c', [
      pick('k_ok'),
      line('a^2<a'),
      line('a^2<a<sqrt(a)<1/a'),
      claim('s1', 's1_ok'),
      why('s1', ['q:3.a', 'al.produit-signe', 'al.signe-difference']),
      claim('s2', 's2_ok'),
      why('s2', ['step:s1', 'al.racine-ordre']),
      claim('s3', 's3_keep'),
    ]);
    expect(r.reasons.at(-1)).not.toBe('proof_ok');
    expect(r.reasons).not.toContain('proof_done');
  });

  it('3.d: the difference 3√3 − 5, then 4 − 2√3 < √3 − 1', () => {
    done('n21Q3d', [
      pick('k_ok'),
      line('(sqrt(3)-1)-(4-2*sqrt(3))=3*sqrt(3)-5'),
      line('4-2*sqrt(3)<sqrt(3)-1'),
      pick('k_ok'),
    ], ['pick_ok', 'line_note', 'credit', 'pick_ok']);
  });

  it('4: the signs, then F = 1', () => {
    done('n21Q4', [
      pick('k_ok'),
      line('abs(sqrt(3)-2)+abs(1-sqrt(3))=2-sqrt(3)+sqrt(3)-1=1'),
      pick('k_ok'),
    ], ['pick_ok', 'credit', 'pick_ok']);
  });

  it('4: the bars removed without the sign finishes nothing', () => {
    stuck('n21Q4', [
      pick('k_ok'),
      line('abs(sqrt(3)-2)+abs(1-sqrt(3))=sqrt(3)-2+1-sqrt(3)=-1'),
    ], 'c_compute');
  });

  it('5.a: encadrements of a, then of a² (the order reversed by −2)', () => {
    done('n21Q5a', [
      pick('k_ok'),
      line('1.732-1<sqrt(3)-1<1.733-1'),
      line('0.732<a<0.733'),
      line('-3.466<-2*sqrt(3)<-3.464'),
      line('0.534<a^2<0.536'),
      pick('k_ok'),
    ], ['pick_ok', 'line_note', 'credit', 'line_note', 'credit', 'pick_ok']);
  });

  it('5.b: 1/a by the conjugate, its encadrement, the rounding', () => {
    done('n21Q5b', [
      pick('k_ok'),
      line('2.732<sqrt(3)+1<2.733'),
      line('1.366<1/a<1.3665'),
      pick('k_ok'),
    ], ['pick_ok', 'line_note', 'credit', 'pick_ok']);
  });

  it('6.a: the ⇔ chain, then the interval drawn', () => {
    done('n21Q6a', [
      line('-1<=2x-3<=1/2⇔2<=2x<=7/2'),
      line('2<=2x<=7/2⇔1<=x<=7/4'),
      line('[1;7/4]'),
      pick('k_ok'),
    ], ['line_note', 'credit', 'credit', 'pick_ok']);
  });

  it('6.a: open brackets are not the interval', () => {
    stuck('n21Q6a', [line('2<=2x<=7/2⇔1<=x<=7/4'), line(']1;7/4[')], 'c_draw');
  });

  it('6.b: the two bounds of 5 − 2x', () => {
    done('n21Q6b', [
      pick('k_ok'),
      line('5-2x<=5-2=3'),
      line('5-2x>=5-7/2=3/2'),
      pick('k_ok'),
    ], ['pick_ok', 'credit', 'credit', 'pick_ok']);
  });

  it('6.c: |x − 2| = 2 − x, then its two bounds', () => {
    done('n21Q6c', [
      pick('k_ok'),
      line('abs(x-2)=-(x-2)=2-x'),
      line('abs(x-2)=2-x<=2-1=1'),
      line('abs(x-2)=2-x>=2-7/4=1/4'),
      pick('k_ok'),
    ], ['pick_ok', 'credit', 'credit', 'credit', 'pick_ok']);
  });

  it('6.c: |x − 2| = x − 2 finishes nothing', () => {
    stuck('n21Q6c', [pick('k_ok'), line('abs(x-2)=x-2')], 'c_compute');
  });

  it('«ما نعرفش» opens the help and keeps him on the step', () => {
    const r = playOn(ID, 'n21Q1a', [pick('k_ok'), dontKnow]);
    expect(r.reasons.at(-1)).toBe('ladder');
    expect(r.at).toBe('mn21Q1a.c_compute');
  });
});
