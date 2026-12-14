/**
 * 3s-gp-ps-3 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right pick, the right lines and the conclusion to the recipe,
 * the set card of a set of points, the three named scalar-product slips,
 * →AB·→AC typed without arrows, and «ما نعرفش».
 *
 * The pack V4 pilot (docs/content/PACK_V_PLAN.md (c)): every scalar-product
 * line is judged on the figure by src/engine/scalarProduct.ts (each link equal
 * on the six positions of the free point M), every set card tested by
 * sampling. No value is typed here that the engine has not checked: the forms
 * are the content's targets, which the template checks against the figure
 * when the graph is built. A.3 is played on its own fixed-coordinate figure
 * A(1 ; 2), B(3 ; −1), C(4 ; 4), its components typed in one line.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 1s-somvec-1.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { dontKnow, line, pick, playOn } from './playKit';

const ID = '3s-gp-ps-3';

/** The acts of a whole question, each one credited (a pick «pick_ok», a line «credit»), to the recipe. */
function playsToRecipe(q: string, acts: [kind: 'pick' | 'line', what: string][]): void {
  const played: StudentAct[] = acts.map(([k, w]) => (k === 'pick' ? pick(w) : line(w)));
  const r = playOn(ID, q, played);
  expect(r.reasons.slice(-played.length)).toEqual(acts.map(([k]) => (k === 'pick' ? 'pick_ok' : 'credit')));
  expect(r.at).toBe(`m${q}.recipe`);
}

/** A typical wrong line: its slip is named at once (its «Mes erreurs» entry), he stays on the step. */
function namedAtOnce(q: string, idea: string, before: string[], wrong: string, step: string, slip: string): void {
  const r = playOn(ID, q, [pick(idea), ...before.map(line), line(wrong)]);
  expect(r.reasons.at(-1)).toBe('slip_first');
  expect(r.at).toBe(`m${q}.${step}`);
  expect(JSON.stringify(r.state)).toContain(slip);
}

describe(`${ID} on the board, no AI`, () => {
  it('loads from the catalog', () => {
    const entry = CATALOG.find(e => e.id === ID);
    expect(entry?.result.ok).toBe(true);
  });

  it('A.1: cos θ by the definition, θ by cos⁻¹, answer b)', () => {
    playsToRecipe('ps3A1', [
      ['pick', 'k_ok'],
      ['line', 'cos(θ)=u·v/(norm(u)×norm(v))=−3/(2×3)=−1/2'],
      ['line', 'θ=arccos(−1/2)=2π/3'],
      ['pick', 'k_ok'],
    ]);
  });

  it('A.1: θ = 2π/3 copied from the answers finishes nothing', () => {
    const r = playOn(ID, 'ps3A1', [pick('k_ok'), line('cos(θ)=−3/6=−1/2'), line('θ=2π/3')]);
    expect(r.at).toBe('mps3A1.c_compute2');
  });

  it('A.2: the square of the norm on the way, then its root, answer b)', () => {
    const r = playOn(ID, 'ps3A2', [pick('k_ok'), line('norm(u+v)^2=norm(u)^2+2u·v+norm(v)^2=4−6+9=7'), line('norm(u+v)=√7'), pick('k_ok')]);
    expect(r.reasons.slice(-4)).toEqual(['pick_ok', 'line_note', 'credit', 'pick_ok']);
    expect(r.at).toBe('mps3A2.recipe');
  });

  it('A.2: the square kept for the norm is named at once (mut.ps_square_root)', () => {
    namedAtOnce('ps3A2', 'k_ok', [], 'norm(u+v)=7', 'c_compute', 'ps_square_root');
  });

  it('A.3: AB·AC = 2 × 3 + (−3) × 2 = 0 from the coordinates, answer a)', () => {
    playsToRecipe('ps3A3', [
      ['pick', 'k_ok'],
      ['line', 'vec(AB)·vec(AC)=2×3+(−3)×2=0'],
      ['pick', 'k_ok'],
    ]);
  });

  it('A.3: the coordinates crossed are refused, he stays on the line', () => {
    const r = playOn(ID, 'ps3A3', [pick('k_ok'), line('vec(AB)·vec(AC)=2×2+(−3)×3')]);
    expect(r.at).toBe('mps3A3.c_compute');
  });

  it('A.4: u·(v − w) = u·v − u·w = 0, answer b)', () => {
    playsToRecipe('ps3A4', [['pick', 'k_ok'], ['line', 'u·(v−w)=u·v−u·w=0'], ['pick', 'k_ok']]);
  });

  it('1.a: AB·AC = 4 × 3 × cos(π/3) = 6', () => {
    playsToRecipe('ps3B1a', [['pick', 'k_ok'], ['line', 'vec(AB)·vec(AC)=4×3×cos(π/3)=6'], ['pick', 'k_ok']]);
  });

  it('1.a: the lengths without the cosine are named at once (mut.ps_lengths_product)', () => {
    namedAtOnce('ps3B1a', 'k_ok', [], 'vec(AB)·vec(AC)=4×3', 'c_compute', 'ps_lengths_product');
  });

  it('1.a: AB·AC typed without arrows is the product of the lengths, named', () => {
    namedAtOnce('ps3B1a', 'k_ok', [], 'AB·AC=6', 'c_compute', 'ps_lengths_product');
  });

  it('1.b: Al-Kashi, BC² = 13, then BC = √13', () => {
    const r = playOn(ID, 'ps3B1b', [
      pick('k_ok'),
      line('BC^2=AB^2+AC^2−2vec(AB)·vec(AC)=16+9−12=13'),
      line('BC=√13'),
      pick('k_ok'),
    ]);
    expect(r.reasons.slice(-4)).toEqual(['pick_ok', 'line_note', 'credit', 'pick_ok']);
    expect(r.at).toBe('mps3B1b.recipe');
  });

  it('1.b: the sign of Al-Kashi turned is named at once (mut.ps_dot_sign)', () => {
    namedAtOnce('ps3B1b', 'k_ok', [], 'BC^2=AB^2+AC^2+2vec(AB)·vec(AC)', 'c_compute', 'ps_dot_sign');
  });

  it('1.b: BC = 13 is named at once (mut.ps_square_root)', () => {
    namedAtOnce('ps3B1b', 'k_ok', [], 'BC=13', 'c_compute', 'ps_square_root');
  });

  it('2.a: AB·AC = 6, so C ∈ Δ₁', () => {
    playsToRecipe('ps3B2a', [['pick', 'k_ok'], ['line', 'vec(AB)·vec(AC)=6'], ['pick', 'k_ok']]);
  });

  it('2.b: Chasles through C for every M, then the set card: the height from C', () => {
    playsToRecipe('ps3B2b', [
      ['pick', 'k_ok'],
      ['line', 'vec(AB)·vec(AM)=vec(AB)·(vec(AC)+vec(CM))=vec(AB)·vec(AC)+vec(AB)·vec(CM)=6+vec(AB)·vec(CM)'],
      ['pick', 'k_h'],
      ['pick', 'k_ok'],
    ]);
  });

  it('2.b: the set card «la médiatrice de [AB]» is wrong and stays on the card', () => {
    const r = playOn(ID, 'ps3B2b', [
      pick('k_ok'),
      line('vec(AB)·vec(AM)=vec(AB)·vec(AC)+vec(AB)·vec(CM)=6+vec(AB)·vec(CM)'),
      pick('k_w1'),
    ]);
    expect(r.reasons.at(-1)).toBe('pick_wrong');
    expect(r.at).toBe('mps3B2b.c_set');
  });

  it('2.b: a line true for one M only is refused', () => {
    const r = playOn(ID, 'ps3B2b', [pick('k_ok'), line('vec(AB)·vec(AM)=vec(AB)·vec(CM)')]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe('mps3B2b.c_compute');
  });

  it('2.c: the projection, then AK = 3/2', () => {
    playsToRecipe('ps3B2c', [
      ['pick', 'k_ok'],
      ['line', 'vec(AB)·vec(AK)=vec(AB)·vec(AC)=6'],
      ['line', 'AK=6/4=3/2'],
      ['pick', 'k_ok'],
    ]);
  });

  it('3: Chasles through B, then the set card: the height from B', () => {
    playsToRecipe('ps3B3', [
      ['pick', 'k_ok'],
      ['line', 'vec(AC)·vec(AM)=vec(AC)·(vec(AB)+vec(BM))=6+vec(AC)·vec(BM)'],
      ['pick', 'k_h'],
      ['pick', 'k_ok'],
    ]);
  });

  it('4.a: AB·AH = 6 and AC·AH = 6 (either order)', () => {
    playsToRecipe('ps3B4a', [
      ['pick', 'k_ok'],
      ['line', 'vec(AB)·vec(AH)=6'],
      ['line', 'vec(AH)·vec(AC)=6'],
      ['pick', 'k_ok'],
    ]);
  });

  it('4.b: AH·BC = 6 − 6 = 0, (AH) ⊥ (BC), the heights meet at H', () => {
    playsToRecipe('ps3B4b', [
      ['pick', 'k_ok'],
      ['line', 'vec(AH)·vec(BC)=vec(AH)·(vec(AC)−vec(AB))=vec(AH)·vec(AC)−vec(AH)·vec(AB)=6−6=0'],
      ['line', '(AH) ⊥ (BC)'],
      ['pick', 'k_ok'],
    ]);
  });

  it('«ما نعرفش» opens the help and keeps him on the step', () => {
    const r = playOn(ID, 'ps3B1a', [pick('k_ok'), dontKnow]);
    expect(r.at).toBe('mps3B1a.c_compute');
  });
});
