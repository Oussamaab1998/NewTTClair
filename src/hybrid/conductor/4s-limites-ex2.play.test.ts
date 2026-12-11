/**
 * 4s-limites-ex2 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks, lines and proof steps to the recipe, the plan's
 * typical wrong line named at once (docs/exercises/4S-LIMITES-EX2.md), and
 * «ما نعرفش».
 *
 * The lines are his: the engine decides each verdict (the graph checks every
 * value against the expression when it is built: lim −∞ = 1, lim f(x) − x = 0,
 * f(0) = 2, f(1) = 3/2, 2,5 < α < 2,75, x = −3/4, the counts of f(x) = m).
 * A function with two formulas is drawn in two `FunctionPlot` stages, so a
 * picture after a card needs two looks.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 3s-continuite-ex2.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { dontKnow, line, pick, playOn } from './playKit';

const ID = '4s-limites-ex2';
const IFF = '⇔';

/** He looks at one stage of the picture. */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};

const claim = (step: string, card: string): StudentAct => ({
  kind: 'proof',
  act: { t: 'claim_pick', step, card },
});
const why = (step: string, refs: string[]): StudentAct => ({
  kind: 'proof',
  act: { t: 'reasons', step, refs },
});

describe(`${ID} on the board, no AI`, () => {
  it('loads from the catalog', () => {
    const entry = CATALOG.find(e => e.id === ID);
    expect(entry?.result.ok).toBe(true);
  });

  it('1.a: the conjugate, one line to 1/(√(x²+1) − x)', () => {
    const r = playOn(ID, 'lc2Q1a', [
      pick('k_conj'),
      line('x+sqrt(x^2+1)=(x^2+1-x^2)/(sqrt(x^2+1)-x)=1/(sqrt(x^2+1)-x)'),
      pick('k_ok'),
    ]);
    expect(r.reasons.slice(1)).toEqual(['pick_ok', 'credit', 'pick_ok']);
    expect(r.at).toBe('mlc2Q1a.recipe');
  });

  it('1.a: the conjugate with a plus is named at once', () => {
    const r = playOn(ID, 'lc2Q1a', [pick('k_conj'), line('x+sqrt(x^2+1)=-1/(sqrt(x^2+1)-x)')]);
    expect(r.at).toBe('mlc2Q1a.c_rewrite');
    expect(r.reasons.at(-1)).not.toBe('credit');
  });

  it('1.b: lim −∞ = 1 and the asymptote y = 1', () => {
    const r = playOn(ID, 'lc2Q1b', [
      line('lim(x→-∞)(x+1+sqrt(x^2+1))=lim(x→-∞)(1/(sqrt(x^2+1)-x)+1)'),
      line('lim(x→-∞)(1/(sqrt(x^2+1)-x)+1)=1'),
      pick('k_hor'),
    ]);
    expect(r.reasons.slice(1)).toEqual(['credit', 'credit', 'pick_ok']);
  });

  it('2.a: same denominator, to (x³ + 2)/(x² + 1)', () => {
    const r = playOn(ID, 'lc2Q2a', [
      pick('k_same'),
      line('x+(2-x)/(x^2+1)=(x^3+x+2-x)/(x^2+1)=(x^3+2)/(x^2+1)'),
      pick('k_ok'),
    ]);
    expect(r.reasons.slice(1)).toEqual(['pick_ok', 'credit', 'pick_ok']);
    expect(r.at).toBe('mlc2Q2a.recipe');
  });

  it('2.b: lim f(x) − x = 0, Δ asymptote', () => {
    const r = playOn(ID, 'lc2Q2b', [
      line('lim(x→+∞)(f(x)-x)=lim(x→+∞)(2/x^2-1/x)/(1+1/x^2)'),
      line('lim(x→+∞)(2/x^2-1/x)/(1+1/x^2)=0'),
      pick('k_asym'),
    ]);
    expect(r.reasons.slice(1)).toEqual(['credit', 'credit', 'pick_ok']);
  });

  it('2.c: the sign of the gap, x < 2', () => {
    const r = playOn(ID, 'lc2Q2c', [
      pick('k_diff'),
      line(`(2-x)/(x^2+1)>0${IFF}2-x>0${IFF}x<2`),
      pick('k_ok'),
    ]);
    expect(r.reasons.slice(1, 4)).toEqual(['pick_ok', 'credit', 'pick_ok']);
  });

  it('3: both limits and f(0) are 2, then the proof of continuity', () => {
    const r = playOn(ID, 'lc2Q3', [
      line('lim(x→0⁻) f(x)=2'),
      line('lim(x→0⁺) f(x)=2'),
      line('0+1+sqrt(0^2+1)=2'),
    ]);
    expect(r.reasons.slice(1)).toEqual(['credit', 'credit', 'credit']);
    expect(r.at).toBe('mlc2Q3.c_conclude');
  });

  it('4.a: f′ picked, its sign written', () => {
    const r = playOn(ID, 'lc2Q4a', [
      pick('k_ok'),
      line('(sqrt(x^2+1)+x)/sqrt(x^2+1)>0'),
      pick('k_ok'),
    ]);
    expect(r.reasons.slice(1, 4)).toEqual(['pick_ok', 'credit', 'pick_ok']);
  });

  it('4.b: the quotient rule to x(x − 1)(x² + x + 4)/(x² + 1)²', () => {
    const r = playOn(ID, 'lc2Q4b', [
      pick('k_quot'),
      line('2x'),
      line(
        '((3x^2)(x^2+1)-(x^3+2)(2x))/(x^2+1)^2=(x^4+3x^2-4x)/(x^2+1)^2=x(x-1)(x^2+x+4)/(x^2+1)^2',
      ),
    ]);
    expect(r.reasons.slice(1)).toEqual(['pick_ok', 'credit', 'credit']);
    expect(r.at).toBe('mlc2Q4b.recipe');
  });

  it('4.c: f(1) = 3/2 by the fraction, f(0) = 2 by the root', () => {
    const r = playOn(ID, 'lc2Q4c', [
      pick('k_ok'),
      line('(1^3+2)/(1^2+1)=3/2'),
      line('0+1+sqrt(0^2+1)=2'),
    ]);
    expect(r.reasons.slice(1)).toEqual(['pick_ok', 'credit', 'credit']);
    expect(r.at).toBe('mlc2Q4c.c_ends');
  });

  it('4.c: f(1) with the denominator dropped is not credited', () => {
    const r = playOn(ID, 'lc2Q4c', [pick('k_ok'), line('(1+2)/1=3')]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe('mlc2Q4c.c_top');
  });

  it('5.a: no solution before 1, f(1), the image, then the proof of the unique α', () => {
    const r = playOn(ID, 'lc2Q5a', [
      pick('k_none'),
      line('(1^3+2)/(1^2+1)=3/2'),
      pick('k_ok'),
      claim('s1', 's1_ok'),
      why('s1', ['q:4.c', 'an.majoration-extremum']),
      claim('s2', 's2_ok'),
      why('s2', ['q:4.c', 'an.bijection']),
      claim('s3', 's3_ok'),
      why('s3', ['step:s2', 'an.solution-unique']),
      claim('s4', 's4_ok'),
      why('s4', ['step:s1', 'step:s3']),
      SEEN,
      SEEN,
    ]);
    expect(r.reasons).toContain('proof_done');
    expect(r.at).toBe('mlc2Q5a.recipe');
  });

  it('5.b: the signs at 2,5 and 2,75, then the frame', () => {
    const r = playOn(ID, 'lc2Q5b', [
      pick('k_ok'),
      line('g(2,5)<0'),
      line('g(2,75)>0'),
      line('2,5<α<2,75'),
      pick('k_one'),
    ]);
    expect(r.reasons.slice(-3)).toEqual(['credit', 'credit', 'pick_ok']);
    expect(r.at).toBe('mlc2Q5b.recipe');
  });

  it('6.a: the minimum on the right, the chain to x = −3/4 on the left', () => {
    const r = playOn(ID, 'lc2Q6a', [
      pick('k_min'),
      line(
        `x+1+sqrt(x^2+1)=3/2${IFF}sqrt(x^2+1)=1/2-x${IFF}x^2+1=1/4-x+x^2${IFF}x=-3/4`,
      ),
      pick('k_ok'),
      SEEN,
      SEEN,
    ]);
    expect(r.reasons.slice(1, 4)).toEqual(['pick_ok', 'credit', 'pick_ok']);
    expect(r.at).toBe('mlc2Q6a.recipe');
  });

  it('6.a: a middle line is only a step on the way', () => {
    const r = playOn(ID, 'lc2Q6a', [pick('k_min'), line('sqrt(x^2+1)=1/2-x')]);
    expect(r.at).toBe('mlc2Q6a.c_solve');
  });

  it('6.b (m < 3/2): 0, 0, 1', () => {
    const r = playOn(ID, 'lc2Q6b1', [pick('k_ok'), SEEN, SEEN, line('0'), line('0'), line('1'), pick('k_ok')]);
    expect(r.reasons.slice(-4)).toEqual(['credit', 'credit', 'credit', 'pick_ok']);
    expect(r.at).toBe('mlc2Q6b1.recipe');
  });

  it('6.b (m < 3/2): the limit 1 counted as reached is refused', () => {
    const r = playOn(ID, 'lc2Q6b1', [pick('k_ok'), SEEN, SEEN, line('0'), line('1')]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe('mlc2Q6b1.c_read2');
  });

  it('6.b (m > 3/2): 3, 2, 1', () => {
    const r = playOn(ID, 'lc2Q6b2', [pick('k_ok'), SEEN, SEEN, line('3'), line('2'), line('1'), pick('k_ok')]);
    expect(r.reasons.slice(-4)).toEqual(['credit', 'credit', 'credit', 'pick_ok']);
    expect(r.at).toBe('mlc2Q6b2.recipe');
  });

  it('«ما نعرفش» opens the help and keeps him on the step', () => {
    const r = playOn(ID, 'lc2Q4c', [pick('k_ok'), dontKnow]);
    expect(r.at).toBe('mlc2Q4c.c_top');
  });
});
