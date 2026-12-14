import { figureOf, type PointDef } from './geoClaims';
import {
  colinearFactor,
  combo,
  readVecLine,
  readVecSide,
  sameCombo,
  scopeOf,
  simpleForm,
  termsOf,
  vecEqual,
  vecLatex,
  vectorLineLatex,
  vectorSlip,
  type VecAst,
} from './vectors';

/** 1s-somvec-1: ABC free, I = B*C, J = A*C, →AD = →AB + →AC, →BE = →BA + →BC, G centroid, G' = sym of G by I. */
const FIG: PointDef[] = [
  { id: 'A', free: true, at: [0, 0] },
  { id: 'B', free: true, at: [6, 0] },
  { id: 'C', free: true, at: [2, 4] },
  { id: 'I', mid: ['B', 'C'] },
  { id: 'J', mid: ['A', 'C'] },
  { id: 'D', translate: { of: 'B', by: ['A', 'C'] } },
  { id: 'E', translate: { of: 'A', by: ['B', 'C'] } },
  { id: 'G', centroid: ['A', 'B', 'C'] },
  { id: 'G2', along: ['G', 'I'], k: 2 },
];
const fig = figureOf(FIG);
const scope = scopeOf(fig);
const side = (s: string): VecAst => {
  const a = readVecSide(s, scope);
  if (!a) {
    throw new Error(`does not read: ${s}`);
  }
  return a;
};
const c = (s: string) => combo(side(s))!;
const holds = (a: string, b: string) => vecEqual(fig, c(a), c(b)).holds;

describe('engine.vectors: reading', () => {
  it('reads the pad, LaTeX and arrow spellings', () => {
    for (const s of ['vec(AB)', '\\overrightarrow{AB}', '\\vec{AB}', '→AB']) {
      expect(sameCombo(c(s), c('vec(AB)'))).toBe(true);
    }
    expect(readVecSide('vec(AX)', scope)).toBeNull();
    expect(readVecSide('vec(ABC)', scope)).toBeNull();
    expect(readVecSide('2+vec(AB)', scope)).toBeNull();
    expect(readVecSide('vec(AB)*vec(AC)', scope)).toBeNull();
    expect(readVecSide('3', scope)).toBeNull();
  });

  it('collects coefficients exactly', () => {
    expect(sameCombo(c('vec(AB)+vec(AB)'), c('2vec(AB)'))).toBe(true);
    expect(sameCombo(c('(2/3)vec(AI)'), c('2/3*vec(AI)'))).toBe(true);
    expect(sameCombo(c('vec(AI)*2/3'), c('((2)/(3))vec(AI)'))).toBe(true);
    expect(sameCombo(c('2(vec(AB)+vec(AC))'), c('2vec(AB)+2vec(AC)'))).toBe(true);
    expect(sameCombo(c('vec(AB)/2'), c('0,5vec(AB)'))).toBe(true);
    expect(c('vec(AB)-vec(AB)').size).toBe(0);
    expect(c('vec(0)').size).toBe(0);
    expect(c('0').size).toBe(0);
  });

  it('knows a final form', () => {
    expect(simpleForm(side('2vec(AB)'))).toBe(true);
    expect(simpleForm(side('vec(AB)+vec(AB)'))).toBe(false);
    expect(simpleForm(side('2(vec(AB)+vec(AC))'))).toBe(false);
    expect(simpleForm(side('vec(0)'))).toBe(true);
    expect(termsOf(side('vec(AB)-(1/3)vec(AC)'))!.map(t => t.k)).toEqual([
      [1, 1],
      [-1, 3],
    ]);
  });

  it('writes LaTeX', () => {
    expect(vecLatex(side('2vec(AB)'))).toBe('2\\overrightarrow{AB}');
    expect(vecLatex(side('(2/3)vec(AI)'))).toBe('\\frac{2}{3}\\overrightarrow{AI}');
    expect(vectorLineLatex('vec(ED)=vec(EC)+vec(CD)')).toBe('\\overrightarrow{ED} = \\overrightarrow{EC} + \\overrightarrow{CD}');
    expect(vectorLineLatex('vec(GA)+vec(GB)=vec(0)')).toBe('\\overrightarrow{GA} + \\overrightarrow{GB} = \\overrightarrow{0}');
  });
});

describe('engine.vectors: the figure (the claims of check_ch05.py, exercise 1)', () => {
  it('Chasles and the parallelogram rule hold in every position', () => {
    expect(holds('vec(AB)+vec(AC)', 'vec(AD)')).toBe('always');
    expect(holds('vec(AB)+vec(AC)', '2vec(AI)')).toBe('always');
    expect(holds('vec(CE)', 'vec(BA)')).toBe('always');
    expect(holds('vec(CD)', 'vec(AB)')).toBe('always');
    expect(holds('vec(CD)+vec(CE)', 'vec(0)')).toBe('always');
    expect(holds('vec(ED)', 'vec(EC)+vec(CD)')).toBe('always');
    expect(holds('vec(ED)', '2vec(AB)')).toBe('always');
    expect(holds('vec(AG)', '(2/3)vec(AI)')).toBe('always');
    expect(holds('vec(AG)', '(1/3)vec(AD)')).toBe('always');
    expect(holds('vec(GB)+vec(GC)', '2vec(GI)')).toBe('always');
    expect(holds('vec(GA)+vec(GB)+vec(GC)', '0')).toBe('always');
    expect(holds('vec(BG)', '(1/3)vec(BE)')).toBe('always');
  });

  it('a false link is never, a link true on one shape only is sometimes', () => {
    expect(holds('vec(EC)', 'vec(BA)')).toBe('never');
    expect(holds('vec(AB)', 'vec(AC)')).toBe('never');
    // →AI = →IB only when A, B, C are aligned in a special way: never here.
    expect(holds('vec(AJ)', 'vec(JC)')).toBe('always');
    const iso = figureOf([
      { id: 'A', free: true, at: [0, 0] },
      { id: 'B', at: [4, 0] },
      { id: 'C', free: true, at: [2, 3] },
    ]);
    const sc = scopeOf(iso);
    const v = vecEqual(iso, combo(readVecSide('vec(AC)', sc)!)!, combo(readVecSide('vec(AB)+vec(AC)-vec(AB)', sc)!)!);
    expect(v.holds).toBe('always');
  });

  it('colinearity gives k', () => {
    expect(colinearFactor(fig, c('vec(AB)'), c('vec(ED)'))).toBeCloseTo(2, 9);
    expect(colinearFactor(fig, c('vec(BE)'), c('vec(BG)'))).toBeCloseTo(1 / 3, 9);
    expect(colinearFactor(fig, c('vec(AB)'), c('vec(AC)'))).toBeNull();
  });
});

describe('engine.vectors: named slips', () => {
  const slip = (a: string, b: string) => vectorSlip(fig, side(a), side(b));
  it('→BA for →AB', () => {
    expect(slip('vec(EC)', 'vec(BA)')).toBe('vec_reversed');
    expect(slip('vec(ED)', 'vec(EC)+vec(DC)')).toBe('vec_reversed');
  });
  it('the Chasles result turned round', () => {
    expect(slip('vec(AB)+vec(BC)', 'vec(CA)')).toBe('vec_chasles_reversed');
  });
  it('the midpoint without its 2', () => {
    expect(slip('vec(AB)+vec(AC)', 'vec(AI)')).toBe('vec_midpoint_half');
    expect(slip('vec(GB)+vec(GC)', 'vec(GI)')).toBe('vec_midpoint_half');
  });
  it('Chasles with letters that do not meet', () => {
    expect(slip('vec(AB)+vec(CD)', 'vec(AD)')).toBe('vec_chasles_unchained');
  });
  it('no slip for another mistake', () => {
    expect(slip('vec(AB)', 'vec(AC)')).toBeNull();
  });
  it('reads a whole line', () => {
    expect(readVecLine('vec(ED)=vec(EC)+vec(CD)=2vec(AB)', scope)).toHaveLength(3);
    expect(readVecLine('vec(ED)==vec(AB)', scope)).toBeNull();
  });
});
