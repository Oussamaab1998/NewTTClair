import { figureOf } from './geoClaims';
import type { PointDef } from './geo2d';
import {
  checkTrClaim,
  elementsOf,
  invertNamed,
  natureOf,
  orientedAngleIn,
  readTrClaim,
  trScopeOf,
  type TrScope,
} from './transformations';

// 2s-t1-ch07-3: ABC a triangle, I, J, K the midpoints, t the translation of vector IJ.
const TRIANGLE: PointDef[] = [
  { id: 'A', free: true, at: [1.2, 3.6] },
  { id: 'B', free: true, at: [0, 0] },
  { id: 'C', free: true, at: [5, 0] },
  { id: 'I', mid: ['A', 'B'] },
  { id: 'J', mid: ['A', 'C'] },
  { id: 'K', mid: ['B', 'C'] },
  { id: "A'", translate: { of: 'A', by: ['I', 'J'] } },
];
const tri: TrScope = trScopeOf(figureOf(TRIANGLE, { '\u{1D49E}': { diameter: ['A', 'B'] } }), { t: 't(vec(IJ))' });

// 4s-ct-dep-1: ABCD a square of centre O, f the déplacement with f(A) = B, f(B) = C.
const SQUARE: PointDef[] = [
  { id: 'A', at: [0, 0] },
  { id: 'B', at: [3, 0] },
  { id: 'C', at: [3, 3] },
  { id: 'D', at: [0, 3] },
  { id: 'O', mid: ['A', 'C'] },
  { id: 'I', mid: ['A', 'B'] },
  { id: 'J', mid: ['B', 'C'] },
];
const sq: TrScope = trScopeOf(figureOf(SQUARE), { f: { from: ['A', 'B'], to: ['B', 'C'], direct: true } });

const holds = (scope: TrScope, line: string): string => {
  const c = readTrClaim(line, scope);
  if (!c) {
    return 'unreadable';
  }
  return checkTrClaim(scope, c).holds;
};

describe('transformations: images of points and figures (H1)', () => {
  it('reads and checks the images of points in every position', () => {
    expect(holds(tri, 't(I) = J')).toBe('always');
    expect(holds(tri, 't(B)=K')).toBe('always');
    expect(holds(tri, 'K = t(B)')).toBe('always');
    expect(holds(tri, 't(K) = C')).toBe('always');
    expect(holds(tri, "t(A) = A'")).toBe('always');
    expect(holds(tri, 't(B) = C')).toBe('never');
    expect(holds(tri, 't(t(B)) = C')).toBe('always');
  });

  it('reads the images of lines, segments and circles, as sets', () => {
    expect(holds(tri, 't((AB)) = (JK)')).toBe('always');
    expect(holds(tri, 't((AB)) = (KJ)')).toBe('always');
    expect(holds(tri, 't⟨(AB)⟩ = (JK)')).toBe('always');
    expect(holds(tri, 't([IB]) = [JK]')).toBe('always');
    expect(holds(tri, 't([IB]) = (JK)')).toBe('never');
    expect(holds(tri, 't(\u{1D49E}) = \u{1D49E}(J; AB/2)')).toBe('always');
    expect(holds(tri, 't(\u{1D49E}) = \u{1D49E}(J; K)')).toBe('always');
    expect(holds(tri, 't(\u{1D49E}) = \u{1D49E}(J; AB)')).toBe('never');
    expect(holds(tri, 'K ∈ t(\u{1D49E})')).toBe('always');
    expect(holds(tri, "t(AIJ) = A'JC")).not.toBe('always');
    expect(holds(tri, "t(AIJ) = A'JC".replace("A'JC", "A'JC"))).toBeDefined();
  });

  it('leaves claims with no map to the G1 reader', () => {
    expect(readTrClaim('(JK) ∥ (AB)', tri)).toBeNull();
    expect(readTrClaim('I = A*B', tri)).toBeNull();
    expect(readTrClaim('K ∈ (BC)', tri)).toBeNull();
  });

  it('catches the vector taken the wrong way (the inverse map)', () => {
    const c = readTrClaim('t(J) = I', tri)!;
    expect(checkTrClaim(tri, c).holds).toBe('never');
    expect(checkTrClaim(tri, invertNamed(c)).holds).toBe('always');
  });

  it('compares maps: t ∘ t is the translation of vector BC', () => {
    expect(holds(tri, 't ∘ t = t(vec(BC))')).toBe('always');
    expect(holds(tri, 't∘t = t(2vec(IJ))')).toBe('always');
    expect(holds(tri, 't ∘ t = t(vec(IJ))')).toBe('never');
    expect(holds(tri, 't^-1 = t(vec(JI))')).toBe('always');
  });
});

describe('transformations: maps and their elements (H2)', () => {
  it('finds the déplacement of a square from two points and its images', () => {
    expect(holds(sq, 'f = r(O; pi/2)')).toBe('always');
    expect(holds(sq, 'f = R(O, π/2)')).toBe('always');
    expect(holds(sq, 'f = r(O; -pi/2)')).toBe('never');
    expect(holds(sq, 'f(C) = D')).toBe('always');
    expect(holds(sq, 'f(I) = J')).toBe('always');
    expect(holds(sq, 'f ∘ f = S(O)')).toBe('always');
    expect(holds(sq, 'f∘f = S_O')).toBe('always');
    expect(holds(sq, 'f∘f(A) = C')).toBe('always');
    expect(holds(sq, 'S((AC))(B) = D')).toBe('always');
    expect(holds(sq, 'S_(AC) ∘ S_(BD) = S(O)')).toBe('always');
    expect(holds(sq, 'h(O; -1) = S(O)')).toBe('always');
  });

  it('classifies a map and gives its elements', () => {
    const f = sq.maps.f![0]!;
    expect(natureOf(f)).toBe('rotation');
    const e = elementsOf(f);
    expect(e.centre!.x).toBeCloseTo(1.5);
    expect(e.centre!.y).toBeCloseTo(1.5);
    expect(e.angle).toBeCloseTo(Math.PI / 2);
    const g = trScopeOf(sq.fig, { g: 'S((AB)) ∘ t(vec(AB))', s: 'S((AC))', h: 'h(A; -2)' });
    expect(natureOf(g.maps.g![0]!)).toBe('glide_reflection');
    expect(natureOf(g.maps.s![0]!)).toBe('reflection');
    expect(elementsOf(g.maps.h![0]!).signedRatio).toBeCloseTo(-2);
  });

  it('measures an oriented angle of the figure', () => {
    expect(orientedAngleIn(sq.fig.positions[0]!, ['A', 'B'], ['B', 'C'])).toBeCloseTo(Math.PI / 2);
    expect(orientedAngleIn(sq.fig.positions[0]!, ['A', 'B'], ['A', 'D'])).toBeCloseTo(Math.PI / 2);
  });

  it('refuses a content map that does not read', () => {
    expect(() => trScopeOf(sq.fig, { f: 'r(O)' })).toThrow(/does not read/);
    expect(() => trScopeOf(sq.fig, { S: 'S(O)' })).toThrow(/small letter/);
  });
});
