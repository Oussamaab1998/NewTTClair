/**
 * 1s-thales-2 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right pick, the right lines and the conclusion to the recipe,
 * a typical wrong line named at once, and «ما نعرفش».
 *
 * The pack G1 pilot (docs/content/PACK_G_PLAN.md): every line is judged on the
 * figure by engine.geo2d (geo_values measures the length or ratio, geo_claims
 * decides the claim on six positions). The values written here are the
 * engine's: BD = 3√13, AC = 3√10, OD = √13, OH = 2, PK = 4, PQ = 3.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 1s-num2-3.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { dontKnow, line, pick, playOn } from './playKit';

const ID = '1s-thales-2';

/** The right idea, his lines, the right conclusion: each one credited, to the recipe. */
function playsToRecipe(q: string, idea: string, lines: string[]): void {
  const acts: StudentAct[] = [pick(idea), ...lines.map(line), pick('k_ok')];
  const r = playOn(ID, q, acts);
  expect(r.reasons.slice(-acts.length)).toEqual(['pick_ok', ...lines.map(() => 'credit'), 'pick_ok']);
  expect(r.at).toBe(`m${q}.recipe`);
}

/** A typical wrong line: its slip is named at once (its «Mes erreurs» entry), he stays on the step. */
function namedAtOnce(q: string, idea: string, before: string[], wrong: string, step: string): void {
  const r = playOn(ID, q, [pick(idea), ...before.map(line), line(wrong)]);
  expect(r.reasons.at(-1)).toBe('slip_first');
  expect(r.at).toBe(`m${q}.${step}`);
}

describe(`${ID} on the board, no AI`, () => {
  it('loads from the catalog', () => {
    const entry = CATALOG.find(e => e.id === ID);
    expect(entry?.result.ok).toBe(true);
  });

  it('1.a: two perpendiculars to the ground, (AB) ∥ (DC)', () => {
    playsToRecipe('th2Q1a', 'k_perp', ['(AB)//(DC)']);
  });

  it('1.a: «(AB) ⟂ (DC)» is refused', () => {
    namedAtOnce('th2Q1a', 'k_perp', [], '(AB)⊥(DC)', 'c_claim');
  });

  it('1.b: Pythagore twice, BD exact then rounded, then AC', () => {
    playsToRecipe('th2Q1b', 'k_py', ['BD=sqrt(36+81)=sqrt(117)', '10,82', 'AC=sqrt(81+9)=sqrt(90)']);
  });

  it('1.b: Pythagore with no squares is named at once', () => {
    namedAtOnce('th2Q1b', 'k_py', [], 'BD=6+9', 'c_compute');
  });

  it('2.a: Thalès with O in the middle, both ratios 1/2', () => {
    playsToRecipe('th2Q2a', 'k_th', ['OD/OB=DC/AB=3/6=1/2', 'OC/OA=DC/AB=1/2']);
  });

  it('2.a: the inverted ratio is named at once', () => {
    namedAtOnce('th2Q2a', 'k_th', [], 'OD/OB=AB/DC=2', 'c_compute');
  });

  it('2.b: BD = 3 OD, then OD, OB and OC', () => {
    playsToRecipe('th2Q2b', 'k_three', ['OD=BD/3=sqrt(13)', 'OB=2*OD=2*sqrt(13)', 'OC=AC/3=sqrt(10)']);
  });

  it('2.b: OD = BD/2 is named at once', () => {
    namedAtOnce('th2Q2b', 'k_three', [], 'OD=BD/2', 'c_compute');
  });

  it('3.a: (OH) ∥ (AB), two perpendiculars to (AD)', () => {
    playsToRecipe('th2Q3a', 'k_perp', ['(OH)//(AB)']);
  });

  it('3.b: Thalès from D: DH, OH, then AH', () => {
    playsToRecipe('th2Q3b', 'k_th', ['DH=DA/3=3', 'OH=AB/3=2', 'AH=AD-DH=6']);
  });

  it('3.c: OH again in ADC, from A', () => {
    playsToRecipe('th2Q3c', 'k_th', ['OH=2/3*DC=2']);
  });

  it('3.c: the ratio from the wrong vertex is named at once', () => {
    namedAtOnce('th2Q3c', 'k_th', [], 'OH=DC/3', 'c_compute');
  });

  it('4.a: BQ/BA = 1/3, then (PQ) ∥ (AD) by the converse', () => {
    playsToRecipe('th2Q4a', 'k_rec', ['BQ/BA=(6-4)/6=1/3', '(PQ)//(AD)']);
  });

  it('4.b: the rectangle AQPK, PK = 4, then PQ = 3 by Thalès', () => {
    playsToRecipe('th2Q4b', 'k_rect', ['PK=AQ=4', 'PQ=AD/3=3']);
  });

  it('4.b: the height from the top of the pole is named at once', () => {
    namedAtOnce('th2Q4b', 'k_rect', [], 'PK=BQ', 'c_compute');
  });

  it('«ما نعرفش» opens the help and keeps him on the step', () => {
    const r = playOn(ID, 'th2Q2b', [pick('k_three'), dontKnow]);
    expect(r.at).toBe('mth2Q2b.c_compute');
  });
});
