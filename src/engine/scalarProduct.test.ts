/**
 * engine.scalarProduct (pack V, slice V4): the reader, the values on the
 * figure (a fixed triangle with a free point M), the named slips, the sets of
 * points tested by sampling, the LaTeX readback.
 */
import { figureOf } from './geoClaims';
import type { PointDef } from './geo2d';
import {
  canon,
  isPsLine,
  psLineLatex,
  psLooseLatex,
  psSame,
  psSlip,
  psValues,
  readPsLine,
  readPsSide,
  setMatches,
  type PsScope,
} from './scalarProduct';

/** 3s-gp-ps-3 Part B: AB = 4, AC = 3, BAC = π/3; K the foot from C, H the orthocentre, M free. */
const PART_B: PointDef[] = [
  { id: 'A', at: [0, 0] },
  { id: 'B', at: [4, 0] },
  { id: 'C', polar: { centre: 'A', r: 3, deg: 60 } },
  { id: 'K', foot: { of: 'C', on: ['A', 'B'] } },
  { id: 'Cn', hidden: true, normal: { through: 'C', to: ['A', 'B'] } },
  { id: 'Bn', hidden: true, normal: { through: 'B', to: ['A', 'C'] } },
  { id: 'H', inter: [['C', 'Cn'], ['B', 'Bn']] },
  { id: 'M', free: true, at: [5, 2] },
];
const figB = figureOf(PART_B);
const sb: PsScope = { names: figB.names };

/** Part A: u = →OU, v = →OV with ‖u‖ = 2, ‖v‖ = 3, u·v = −3; θ their angle. */
const figA = figureOf([
  { id: 'O', at: [0, 0] },
  { id: 'U', at: [2, 0] },
  { id: 'V', polar: { centre: 'O', r: 3, deg: 120 } },
]);
const sa: PsScope = { names: figA.names, named: { u: ['O', 'U'], v: ['O', 'V'] }, angles: { 'θ': ['u', 'v'] } };

const val = (t: string, fig = figB, scope = sb): number[] => {
  const n = readPsSide(t, scope);
  expect(n).not.toBeNull();
  return psValues(fig, n!, scope)!.map(x => Math.round(x * 1e6) / 1e6);
};
const same = (a: string, b: string, fig = figB, scope = sb) => psSame(fig, readPsSide(a, scope)!, readPsSide(b, scope)!, scope);
const slip = (a: string, b: string, fig = figB, scope = sb) => psSlip(fig, readPsSide(a, scope)!, readPsSide(b, scope)!, scope);

describe('engine.scalarProduct: reading and values', () => {
  it('a fixed triangle with a free M has six positions', () => {
    expect(figB.positions).toHaveLength(6);
  });

  it('scalar products, lengths, cos of a multiple of π', () => {
    expect(val('vec(AB)·vec(AC)')).toEqual(Array(6).fill(6));
    expect(val('4×3×cos(π/3)')).toEqual(Array(6).fill(6));
    expect(val('\\overrightarrow{AB}\\cdot\\overrightarrow{AC}')).toEqual(Array(6).fill(6));
    expect(val('→AB·→AC')).toEqual(Array(6).fill(6));
    expect(val('BC²')).toEqual(Array(6).fill(13));
    expect(val('AB²+AC²−2vec(AB)·vec(AC)')).toEqual(Array(6).fill(13));
    expect(val('vec(AB)^2')).toEqual(Array(6).fill(16));
    expect(val('‖vec(AB)‖')).toEqual(Array(6).fill(4));
    expect(val('AK')).toEqual(Array(6).fill(1.5));
    expect(val('vec(AH)·vec(BC)')).toEqual(Array(6).fill(0));
  });

  it('an identity in a free point M holds in every position; a false one does not', () => {
    expect(same('vec(AB)·vec(AM)', 'vec(AB)·(vec(AC)+vec(CM))')).toBe('yes');
    expect(same('vec(AB)·(vec(AC)+vec(CM))', '6+vec(AB)·vec(CM)')).toBe('yes');
    expect(same('vec(AB)·vec(AM)', 'vec(AB)·vec(CM)')).toBe('no');
    // His side differs from M to M: no constant.
    expect(new Set(val('vec(AB)·vec(AM)')).size).toBeGreaterThan(1);
  });

  it('named vectors, a named angle, the norm, cos⁻¹ and cos(u, v)', () => {
    expect(val('u·v', figA, sa)).toEqual([-3]);
    expect(val('vec(u)·vec(v)', figA, sa)).toEqual([-3]);
    expect(val('u·v/(‖u‖×‖v‖)', figA, sa)).toEqual([-0.5]);
    expect(val('cos(θ)', figA, sa)).toEqual([-0.5]);
    expect(val('cos(u,v)', figA, sa)).toEqual([-0.5]);
    expect(same('θ', '2π/3', figA, sa)).toBe('yes');
    expect(same('arccos(-1/2)', '2π/3', figA, sa)).toBe('yes');
    expect(same('cos⁻¹(−1/2)', '2π/3', figA, sa)).toBe('yes');
    expect(val('‖u+v‖²', figA, sa)).toEqual([7]);
    expect(val('‖u‖²+2u·v+‖v‖²', figA, sa)).toEqual([7]);
    expect(same('‖vec(u)+vec(v)‖', '√7', figA, sa)).toBe('yes');
  });

  it('a side that mixes a number and a vector, or names no point, does not read', () => {
    expect(readPsSide('vec(AB)+2', sb)).toBeNull();
    expect(readPsSide('vec(AZ)·vec(AB)', sb)).toBeNull();
    expect(readPsSide('ABC', sb)).toBeNull();
    expect(readPsLine('vec(AB)·vec(AC)=6', sb)).toHaveLength(2);
  });

  it('the canonical writing ignores the order of a sum and of a scalar product', () => {
    expect(canon(readPsSide('6+vec(AB)·vec(CM)', sb)!)).toBe(canon(readPsSide('vec(CM)·vec(AB)+6', sb)!));
    expect(canon(readPsSide('6+vec(AB)·vec(CM)', sb)!)).not.toBe(canon(readPsSide('6+vec(AB)·vec(MC)', sb)!));
  });
});

describe('engine.scalarProduct: named slips', () => {
  it('the cosine forgotten: a product of lengths', () => {
    expect(slip('vec(AB)·vec(AC)', '4×3')).toBe('ps_lengths_product');
  });
  it('the sign of a scalar product (Al-Kashi with + 2→AB·→AC)', () => {
    expect(slip('BC²', 'AB²+AC²+2vec(AB)·vec(AC)')).toBe('ps_dot_sign');
    expect(slip('vec(AB)·vec(AC)', 'vec(BA)·vec(AC)')).toBe('ps_dot_sign');
  });
  it('a square for its root', () => {
    expect(slip('BC', '13')).toBe('ps_square_root');
    expect(slip('‖u+v‖', '7', figA, sa)).toBe('ps_square_root');
  });
  it('another wrong value is not named', () => {
    expect(slip('vec(AB)·vec(AC)', '5')).toBeNull();
  });
});

describe('engine.scalarProduct: sets of points, by sampling', () => {
  it('→AB·→AM = 6 is the height from C, nothing else', () => {
    expect(setMatches(figB, sb, 'vec(AB)·vec(AM)=6', { perpendicular: { through: 'C', to: ['A', 'B'] } })).toBe(true);
    expect(setMatches(figB, sb, 'vec(AB)·vec(AM)=6', { bisector: ['A', 'B'] })).toBe(false);
    expect(setMatches(figB, sb, 'vec(AB)·vec(AM)=6', { line: ['A', 'C'] })).toBe(false);
    expect(setMatches(figB, sb, 'vec(AB)·vec(AM)=6', { perpendicular: { through: 'A', to: ['A', 'B'] } })).toBe(false);
  });
  it('→AC·→AM = 6 is the height from B', () => {
    expect(setMatches(figB, sb, 'vec(AC)·vec(AM)=6', { perpendicular: { through: 'B', to: ['A', 'C'] } })).toBe(true);
  });
  it('circles: →MA·→MB = 0 is the circle of diameter [AB]; MA² = 9 the circle of centre A through C', () => {
    expect(setMatches(figB, sb, 'vec(MA)·vec(MB)=0', { diameter: ['A', 'B'] })).toBe(true);
    expect(setMatches(figB, sb, 'vec(MA)·vec(MB)=0', { bisector: ['A', 'B'] })).toBe(false);
    expect(setMatches(figB, sb, 'MA²=9', { circle: { centre: 'A', through: 'C' } })).toBe(true);
    expect(setMatches(figB, sb, 'MA²=9', { circle: { centre: 'A', radius: '3' } })).toBe(true);
    expect(setMatches(figB, sb, 'MA²=9', { circle: { centre: 'A', radius: '9' } })).toBe(false);
  });
  it('MA² = −1 is empty', () => {
    expect(setMatches(figB, sb, 'MA²=-1', { empty: true })).toBe(true);
    expect(setMatches(figB, sb, 'MA²=1', { empty: true })).toBe(false);
  });
});

describe('engine.scalarProduct: LaTeX', () => {
  it('the board writes his line back with arrows, a dot, the norm and cos⁻¹', () => {
    expect(psLineLatex('vec(AB)·vec(AC)=6', sb)).toBe('\\overrightarrow{AB} \\cdot \\overrightarrow{AC} = 6');
    expect(psLooseLatex('norm(vec(u)+vec(v))^(2)=7')).toBe('\\left\\|\\overrightarrow{u} + \\overrightarrow{v}\\right\\|^{2} = 7');
    expect(psLooseLatex('θ=arccos(-1/2)')).toBe('θ = \\cos^{-1}\\left(-\\frac{1}{2}\\right)');
  });
  it('tells a scalar-product line from a vector line', () => {
    expect(isPsLine('vec(AB)·vec(AC)=6')).toBe(true);
    expect(isPsLine('vec(AB)*vec(AC)=6')).toBe(true);
    expect(isPsLine('vec(AB)^(2)=16')).toBe(true);
    expect(isPsLine('vec(ED)=2vec(AB)')).toBe(false);
  });
});
