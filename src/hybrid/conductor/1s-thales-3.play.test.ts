/**
 * 1s-thales-3 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right pick, the right lines and the conclusion to the recipe,
 * a typical wrong line named at once, and «ما نعرفش».
 *
 * Every line is judged on the figure by engine.geo2d (geo_values measures the
 * length or ratio, geo_claims decides the claim on six positions). The values
 * written here are the engine's: CK = 8, CM = 6, KM = 4, AM = 3, BN = 4,
 * LN = 6, AN = 2, MN = 4, KL = 4, JK = JL = 2, JG1/JA = JG2/JA = 1/3,
 * AG/AJ = 2/3.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 1s-thales-2.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { apply, emptyEditor, toLine, type Key } from '../../lesson/lines/editor';
import { padLayers } from '../../lesson/worksheet/keys';
import { stepNotationOf } from '../../method/graph';
import { dontKnow, line, pick, playOn } from './playKit';

const ID = '1s-thales-3';

/** The right idea, his lines, the right conclusion: each one credited, to the recipe. */
function playsToRecipe(q: string, idea: string, lines: string[]): void {
  const acts: StudentAct[] = [pick(idea), ...lines.map(line), pick('k_ok')];
  const r = playOn(ID, q, acts);
  expect(r.reasons.slice(-acts.length)).toEqual([
    'pick_ok',
    ...lines.map(() => 'credit'),
    'pick_ok',
  ]);
  expect(r.at).toBe(`m${q}.recipe`);
}

/** A typical wrong line: its slip is named at once (its «Mes erreurs» entry), he stays on the step. */
function namedAtOnce(
  q: string,
  idea: string,
  before: string[],
  wrong: string,
  step: string,
): void {
  const r = playOn(ID, q, [pick(idea), ...before.map(line), line(wrong)]);
  expect(r.reasons.at(-1)).toBe('slip_first');
  expect(r.at).toBe(`m${q}.${step}`);
}

describe(`${ID} on the board, no AI`, () => {
  it('loads from the catalog', () => {
    const entry = CATALOG.find(e => e.id === ID);
    expect(entry?.result.ok).toBe(true);
  });

  it('1.a: Thalès from C: CK = 8, then CM and KM', () => {
    playsToRecipe('th3Q1a', 'k_th', [
      'CK=CL+LK=4+4=8',
      'CM=9*8/12=6',
      'KM=6*8/12=4',
    ]);
  });

  it('1.a: one piece instead of two (CM = AC/3) is named at once', () => {
    namedAtOnce('th3Q1a', 'k_th', ['CK=8'], 'CM=AC/3', 'c_compute2');
  });

  it('1.b: AM = AC − CM', () => {
    playsToRecipe('th3Q1b', 'k_sub', ['AM=AC-CM=9-6=3']);
  });

  it('1.b: adding is named at once', () => {
    namedAtOnce('th3Q1b', 'k_sub', [], 'AM=AC+CM', 'c_compute');
  });

  it('2: Thalès from B: BN, LN, then AN', () => {
    playsToRecipe('th3Q2', 'k_th', [
      'BN=6*8/12=4',
      'LN=9*8/12=6',
      'AN=AB-BN=6-4=2',
    ]);
  });

  it('3.a: two ratios 1/3, then (MN) ∥ (BC) by the converse', () => {
    playsToRecipe('th3Q3a', 'k_rec', [
      'AN/AB=2/6=1/3',
      'AM/AC=3/9=1/3',
      '(MN)//(BC)',
    ]);
  });

  it('3.a: the parallel to the wrong side is named at once', () => {
    namedAtOnce(
      'th3Q3a',
      'k_rec',
      ['AN/AB=1/3', 'AM/AC=1/3'],
      '(MN)//(AC)',
      'c_claim',
    );
  });

  it('3.b: MN = BC/3', () => {
    playsToRecipe('th3Q3b', 'k_th', ['MN=BC/3=12/3=4']);
  });

  it('3.c: KL = 4, then NMLK parallélogramme', () => {
    playsToRecipe('th3Q3c', 'k_pl', ['KL=BC/3=4', 'NMLK parallélogramme']);
  });

  it('4.a: JK = JL = 2, then J = K*L', () => {
    playsToRecipe('th3Q4a', 'k_between', [
      'JK=BJ-BK=6-4=2',
      'JL=BL-BJ=8-6=2',
      'J=K*L',
    ]);
  });

  it('4.b: Thalès in JBA from J, JG1/JA = 1/3', () => {
    playsToRecipe('th3Q4b', 'k_th', ['JG1/JA=JK/JB=2/6=1/3']);
  });

  it('4.b: dividing by the piece (JK/KB) is named at once', () => {
    namedAtOnce('th3Q4b', 'k_th', [], 'JG1/JA=JK/KB', 'c_compute');
  });

  it('4.c: Thalès in JCA from J, JG2/JA = 1/3', () => {
    playsToRecipe('th3Q4c', 'k_th', ['JG2/JA=JL/JC=2/6=1/3']);
  });

  it('4.d: AG/AJ = 2/3, then G centre de gravité de ABC', () => {
    playsToRecipe('th3Q4d', 'k_same', [
      'AG/AJ=1-1/3=2/3',
      'G centre de gravité de ABC',
    ]);
  });

  it('4.d: measuring from the wrong end (AG/AJ = JG/JA) is named at once', () => {
    namedAtOnce('th3Q4d', 'k_same', [], 'AG/AJ=JG/JA', 'c_compute');
  });

  it('«ما نعرفش» opens the help and keeps him on the step', () => {
    const r = playOn(ID, 'th3Q2', [pick('k_th'), dontKnow]);
    expect(r.at).toBe('mth3Q2.c_compute');
  });

  it('the claim pad: * is a key (J = K*L), and the step\'s own words (parallélogramme, centre de gravité)', () => {
    const padOf = (q: string) => {
      const ctx = playOn(ID, q, []).ctx;
      const notation = stepNotationOf(ctx.pack.main?.graph, 'claim');
      return {
        ctx,
        keys: padLayers({ notation }).flatMap(l => l.rows.flat()) as string[],
      };
    };
    const typed = (keys: Key[]) => toLine(keys.reduce(apply, emptyEditor()).root);
    const pl = padOf('th3Q3c');
    expect(pl.keys).toContain('*');
    expect(pl.keys).toContain('∥');
    // The family of the step's word, never the word alone; no word of another kind.
    expect(pl.keys).toEqual(expect.arrayContaining([' parallélogramme', ' losange', ' rectangle', ' carré', ' trapèze']));
    expect(pl.keys).not.toContain(' centre de gravité de ');
    const nmlk = typed(['N', 'M', 'L', 'K', ' parallélogramme']);
    playsToRecipe('th3Q3c', 'k_pl', ['KL=BC/3=4', nmlk]);
    const gr = padOf('th3Q4d');
    expect(gr.keys).toContain(' centre de gravité de ');
    expect(gr.keys).not.toContain(' parallélogramme');
    playsToRecipe('th3Q4d', 'k_same', [
      'AG/AJ=1-1/3=2/3',
      typed(['G', ' centre de gravité de ', 'A', 'B', 'C']),
    ]);
    // 4.a has no word: no word key.
    expect(padOf('th3Q4a').keys.some(k => k.startsWith(' '))).toBe(false);
  });
});
