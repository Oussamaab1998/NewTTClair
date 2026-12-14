/**
 * 3s-gp-ps-1 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right pick, the right lines and the conclusion to the recipe,
 * the named slips (mut.ps_*, the exercise's own), «AB·AC» typed without
 * arrows, a line true for one M only, and «ما نعرفش».
 *
 * Pack V4, second exercise of the scalar-product chapters: every line is
 * judged on the figure by src/engine/scalarProduct.ts (5.a on the six
 * positions of the free point M, 5.c too), the set cards of 5.b and 5.c
 * tested by sampling. 2.b (three angle natures) is «Bientôt».
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 3s-gp-ps-3.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { dontKnow, line, pick, playOn } from './playKit';

const ID = '3s-gp-ps-1';

/** The acts of a whole question, each one credited (a pick «pick_ok», a line «credit»), to the recipe. */
function playsToRecipe(q: string, acts: [kind: 'pick' | 'line', what: string][]): void {
  const played: StudentAct[] = acts.map(([k, w]) => (k === 'pick' ? pick(w) : line(w)));
  const r = playOn(ID, q, played);
  expect(r.reasons.slice(-played.length)).toEqual(acts.map(([k]) => (k === 'pick' ? 'pick_ok' : 'credit')));
  expect(r.at).toBe(`m${q}.recipe`);
}

/** A typical wrong line: its slip is named at once (its «Mes erreurs» entry), he stays on the step. */
function namedAtOnce(q: string, before: string[], wrong: string, step: string, slip: string): void {
  const r = playOn(ID, q, [pick('k_ok'), ...before.map(line), line(wrong)]);
  expect(r.reasons.at(-1)).toBe('slip_first');
  expect(r.at).toBe(`m${q}.${step}`);
  expect(JSON.stringify(r.state)).toContain(slip);
}

/** A wrong card: refused, he stays on the card, its misconception noted. */
function wrongCard(q: string, before: StudentAct[], card: string, step: string): void {
  const r = playOn(ID, q, [...before, pick(card)]);
  expect(r.reasons.at(-1)).toBe('pick_wrong');
  expect(r.at).toBe(`m${q}.${step}`);
}

describe(`${ID} on the board, no AI`, () => {
  it('loads from the catalog', () => {
    const entry = CATALOG.find(e => e.id === ID);
    expect(entry?.result.ok).toBe(true);
  });

  it('1.a: AB·AC = 4 × 6 × cos(π/3) = 12', () => {
    playsToRecipe('ps1Q1a', [['pick', 'k_ok'], ['line', 'vec(AB)·vec(AC)=4×6×cos(π/3)=12'], ['pick', 'k_ok']]);
  });

  it('1.a: the lengths without the cosine, and AB·AC without arrows, are named (mut.ps_lengths_product)', () => {
    namedAtOnce('ps1Q1a', [], 'vec(AB)·vec(AC)=4×6=24', 'c_compute', 'ps_lengths_product');
    namedAtOnce('ps1Q1a', [], 'AB·AC=12', 'c_compute', 'ps_lengths_product');
  });

  it('1.a: the sine card is refused', () => {
    wrongCard('ps1Q1a', [], 'k_sin', 'c_idea');
  });

  it('1.b: Al-Kashi, BC² = 28 on the way, then BC = 2√7', () => {
    const r = playOn(ID, 'ps1Q1b', [pick('k_ok'), line('BC^2=AB^2+AC^2−2vec(AB)·vec(AC)=16+36−24=28'), line('BC=√28=2√7'), pick('k_ok')]);
    expect(r.reasons.slice(-4)).toEqual(['pick_ok', 'line_note', 'credit', 'pick_ok']);
    expect(r.at).toBe('mps1Q1b.recipe');
  });

  it('1.b: BC = 28 is named at once (mut.ps_square_root)', () => {
    namedAtOnce('ps1Q1b', [], 'BC=28', 'c_compute', 'ps_square_root');
  });

  it('2.a: BA·BC = 4 and CA·CB = 24 by Al-Kashi turned around', () => {
    playsToRecipe('ps1Q2a', [
      ['pick', 'k_ok'],
      ['line', 'vec(BA)·vec(BC)=(BA^2+BC^2−AC^2)/2=(16+28−36)/2=4'],
      ['line', 'vec(CA)·vec(CB)=(CA^2+CB^2−AB^2)/2=(36+28−16)/2=24'],
      ['pick', 'k_ok'],
    ]);
  });

  it('2.c: cos β and cos γ, then the angles in radians', () => {
    playsToRecipe('ps1Q2c', [
      ['pick', 'k_ok'],
      ['line', 'cos(β)=vec(BA)·vec(BC)/(BA×BC)=4/(4×2√7)=√7/14'],
      ['line', 'cos(γ)=vec(CA)·vec(CB)/(CA×CB)=24/(6×2√7)=2√7/7'],
      ['pick', 'k_ok'],
    ]);
  });

  it('2.c: the angles in degrees are refused', () => {
    wrongCard('ps1Q2c', [pick('k_ok'), line('cos(β)=4/(4×2√7)=√7/14'), line('cos(γ)=24/(6×2√7)=2√7/7')], 'k_deg', 'c_conclude');
  });

  it('3.a: the projection, AH = 3, H on [AB]', () => {
    playsToRecipe('ps1Q3a', [
      ['pick', 'k_ok'],
      ['line', 'vec(AB)·vec(AH)=vec(AB)·vec(AC)=12'],
      ['line', 'AH=12/4=3'],
      ['pick', 'k_ok'],
    ]);
  });

  it('3.b: CH = 3√3 by Pythagoras, then the area 6√3', () => {
    const r = playOn(ID, 'ps1Q3b', [pick('k_ok'), line('CH^2=AC^2−AH^2=36−9=27'), line('CH=3√3'), line('1/2×AB×CH=1/2×4×3√3=6√3'), pick('k_ok')]);
    expect(r.reasons.slice(-5)).toEqual(['pick_ok', 'line_note', 'credit', 'credit', 'pick_ok']);
    expect(r.at).toBe('mps1Q3b.recipe');
  });

  it('3.c: the projection on (BC), BK, then AK', () => {
    const r = playOn(ID, 'ps1Q3c', [
      pick('k_ok'),
      line('vec(BC)·vec(BK)=vec(BC)·vec(BA)=4'),
      line('BK=4/(2√7)=2√7/7'),
      line('AK^2=AB^2−BK^2=16−4/7=108/7'),
      line('AK=6√21/7'),
      pick('k_ok'),
    ]);
    expect(r.reasons.slice(-6)).toEqual(['pick_ok', 'credit', 'credit', 'line_note', 'credit', 'pick_ok']);
    expect(r.at).toBe('mps1Q3c.recipe');
  });

  it('4.a: the median theorem, AI = √19', () => {
    const r = playOn(ID, 'ps1Q4a', [pick('k_ok'), line('AI^2=(AB^2+AC^2−BC^2/2)/2=(52−14)/2=19'), line('AI=√19'), pick('k_ok')]);
    expect(r.reasons.slice(-4)).toEqual(['pick_ok', 'line_note', 'credit', 'pick_ok']);
    expect(r.at).toBe('mps1Q4a.recipe');
  });

  it('4.a: AI = BC/2 is refused', () => {
    wrongCard('ps1Q4a', [], 'k_half', 'c_idea');
  });

  it('4.b: AI·BC = 10, then KI = 5√7/7', () => {
    playsToRecipe('ps1Q4b', [
      ['pick', 'k_ok'],
      ['line', 'vec(AI)·vec(BC)=1/2(vec(AB)+vec(AC))·(vec(AC)−vec(AB))=1/2(AC^2−AB^2)=10'],
      ['line', 'KI=10/(2√7)=5√7/7'],
      ['pick', 'k_ok'],
    ]);
  });

  it('5.a: Chasles through I for every M, MB·MC = MI² − 7', () => {
    playsToRecipe('ps1Q5a', [
      ['pick', 'k_ok'],
      ['line', 'vec(MB)·vec(MC)=(vec(MI)+vec(IB))·(vec(MI)+vec(IC))=(vec(MI)+vec(IB))·(vec(MI)−vec(IB))=MI^2−IB^2=MI^2−7'],
      ['pick', 'k_ok'],
    ]);
  });

  it('5.a: the copied goal finishes nothing, and IB² = 28 is refused', () => {
    const copied = playOn(ID, 'ps1Q5a', [pick('k_ok'), line('vec(MB)·vec(MC)=MI^2−7')]);
    expect(copied.at).toBe('mps1Q5a.c_compute');
    const wrong = playOn(ID, 'ps1Q5a', [pick('k_ok'), line('vec(MB)·vec(MC)=MI^2−IB^2=MI^2−28')]);
    expect(wrong.reasons.at(-1)).not.toBe('credit');
    expect(wrong.at).toBe('mps1Q5a.c_compute');
  });

  it('5.b: the condition through 5.a, A tried, then the set card: the circle of centre I', () => {
    playsToRecipe('ps1Q5b', [
      ['pick', 'k_ok'],
      ['line', 'vec(AB)·vec(AC)=AI^2−7=19−7=12'],
      ['pick', 'k_h'],
      ['pick', 'k_ok'],
    ]);
  });

  it('5.b: the médiatrice of [BC] is wrong and stays on the set card', () => {
    const r = playOn(ID, 'ps1Q5b', [pick('k_ok'), line('vec(AB)·vec(AC)=12'), pick('k_w1')]);
    expect(r.reasons.at(-1)).toBe('pick_wrong');
    expect(r.at).toBe('mps1Q5b.c_set');
  });

  it('5.c: Chasles through H for every M, then the set card: the line (CH)', () => {
    playsToRecipe('ps1Q5c', [
      ['pick', 'k_ok'],
      ['line', 'vec(AB)·vec(AM)=vec(AB)·(vec(AH)+vec(HM))=vec(AB)·vec(AH)+vec(AB)·vec(HM)=12+vec(AB)·vec(HM)'],
      ['pick', 'k_h'],
      ['pick', 'k_ok'],
    ]);
  });

  it('5.c: a line true for one M only is refused', () => {
    const r = playOn(ID, 'ps1Q5c', [pick('k_ok'), line('vec(AB)·vec(AM)=12')]);
    expect(r.at).toBe('mps1Q5c.c_compute');
  });

  it('«ما نعرفش» opens the help and keeps him on the step', () => {
    const r = playOn(ID, 'ps1Q1b', [pick('k_ok'), dontKnow]);
    expect(r.at).toBe('mps1Q1b.c_compute');
  });
});
