/**
 * engine.space and the space line reader (pack I, docs/content/PACK_I_PLAN.md):
 * the numbers of our exercises' check scripts (check_t2_ch05.py,
 * check_espace.py), recomputed by the engine.
 */
import {
  checkSpaceClaim,
  coordsIn,
  linePlane,
  makeSpaceModel,
  planeOf,
  planePlane,
  solidOf,
  spacePositions,
  sphereSection,
  tetraVolume,
  triangleArea,
  distToPlane,
  planeByNormal,
  type P3,
  type SpaceFrame,
} from './space';
import {
  readSpLine,
  readSpSide,
  sameSpEquation,
  sameSpFinalForm,
  spEquationForm,
  spLinkHolds,
  spSlip,
  spaceScope,
  spValue,
  topClauses,
  type SpaceScope,
} from './spaceRead';

const cube = () => {
  const s = solidOf({ kind: 'cube' });
  const defs = [...s.points, { id: 'O', mid: ['A', 'G'] as const }, { id: 'K', mid: ['B', 'C'] as const }, { id: 'J', mid: ['F', 'G'] as const }];
  const model = makeSpaceModel(defs);
  return { s, model, pos: spacePositions(model) };
};

const scopeOf = (pos: ReadonlyMap<string, P3>, frame: SpaceFrame | null, more: Partial<SpaceScope> = {}): SpaceScope => {
  const coords = new Map([...pos].map(([id, p]) => [id, coordsIn(pos, frame, p)] as const));
  return spaceScope(coords, more);
};

describe('engine.space', () => {
  it('builds a cube with the paper letters, its edges and faces', () => {
    const { s, pos } = cube();
    expect(s.edges).toHaveLength(12);
    expect(s.faces).toHaveLength(6);
    expect(pos).toHaveLength(1);
    expect(pos[0]!.get('G')).toEqual([1, 1, 1]);
    expect(pos[0]!.get('O')).toEqual([0.5, 0.5, 0.5]);
  });

  it('reads coordinates in the repère (A, →AB, →AD, →AE) of a cube of side 2', () => {
    const s = solidOf({ kind: 'cube', a: 2 });
    const pos = spacePositions(makeSpaceModel(s.points))[0]!;
    const frame: SpaceFrame = { origin: 'A', axes: [['A', 'B'], ['A', 'D'], ['A', 'E']] };
    expect(coordsIn(pos, frame, pos.get('G')!)).toEqual([1, 1, 1]);
    expect(coordsIn(pos, frame, pos.get('F')!)).toEqual([1, 0, 1]);
  });

  it('checks the claims of 3s-esp-vec-1 on the cube', () => {
    const { pos } = cube();
    expect(checkSpaceClaim(pos, { kind: 'coplanar', points: ['A', 'C', 'G', 'E'] }).holds).toBe('always');
    expect(checkSpaceClaim(pos, { kind: 'coplanar', points: ['A', 'B', 'C', 'F'] }).holds).toBe('never');
    expect(checkSpaceClaim(pos, { kind: 'midpoint', point: 'O', of: ['D', 'F'] }).holds).toBe('always');
    expect(checkSpaceClaim(pos, { kind: 'nature', shape: 'parallelogramme', v: ['A', 'E', 'J', 'K'] }).holds).toBe('always');
    expect(checkSpaceClaim(pos, { kind: 'nature', shape: 'rectangle', v: ['A', 'E', 'J', 'K'] }).holds).toBe('always');
    expect(checkSpaceClaim(pos, { kind: 'nature', shape: 'carré', v: ['A', 'E', 'J', 'K'] }).holds).toBe('never');
  });

  it('checks 2s-par-1: (IJK) ∥ (BDE) and (AE) ⊥ (ABC)', () => {
    const s = solidOf({ kind: 'cube' });
    const defs = [...s.points, { id: 'I', mid: ['A', 'B'] as const }, { id: 'J', mid: ['A', 'D'] as const }, { id: 'K', mid: ['A', 'E'] as const }];
    const pos = spacePositions(makeSpaceModel(defs));
    expect(checkSpaceClaim(pos, { kind: 'parallel', a: { plane: ['I', 'J', 'K'] }, b: { plane: ['B', 'D', 'E'] } }).holds).toBe('always');
    expect(checkSpaceClaim(pos, { kind: 'parallel', a: { line: ['J', 'K'] }, b: { plane: ['C', 'F', 'H'] } }).holds).toBe('always');
    expect(checkSpaceClaim(pos, { kind: 'perpendicular', a: { line: ['A', 'E'] }, b: { plane: ['A', 'B', 'C'] } }).holds).toBe('always');
    expect(checkSpaceClaim(pos, { kind: 'skew', a: ['A', 'E'], b: ['B', 'C'] }).holds).toBe('always');
    expect(checkSpaceClaim(pos, { kind: 'secant', a: ['A', 'G'], b: ['D', 'F'] }).holds).toBe('always');
  });

  it('says «pas toujours vrai» on a free tetrahedron', () => {
    const s = solidOf({ kind: 'tetra', free: true, at: [[0, 0, 0], [4, 0, 0], [1, 3, 0], [1, 1, 3]] });
    const defs = [...s.points, { id: 'I', mid: ['A', 'B'] as const }, { id: 'J', mid: ['A', 'C'] as const }];
    const pos = spacePositions(makeSpaceModel(defs));
    expect(pos).toHaveLength(6);
    expect(checkSpaceClaim(pos, { kind: 'parallel', a: { line: ['I', 'J'] }, b: { line: ['B', 'C'] } }).holds).toBe('always');
    expect(checkSpaceClaim(pos, { kind: 'parallel', a: { line: ['I', 'J'] }, b: { plane: ['B', 'C', 'D'] } }).holds).toBe('always');
    expect(checkSpaceClaim(pos, { kind: 'perpendicular', a: { line: ['A', 'D'] }, b: { plane: ['A', 'B', 'C'] } }).holds).toBe('never');
  });

  it('computes the numbers of 4s-ea-espace-1 and 4s-ea-espace-2', () => {
    const A: P3 = [1, 1, 1];
    const B: P3 = [4, -1, 1];
    const C: P3 = [1, 3, 0];
    const D: P3 = [3, 4, 7];
    expect(triangleArea(A, B, C)).toBeCloseTo(3.5, 12);
    expect(tetraVolume(A, B, C, D)).toBeCloseTo(49 / 6, 12);
    // 4s-ea-espace-2: Δ: A(1, −2, 0) + t(1, 1, 2), P: 2x − y + z − 1 = 0, P′: x + y − z + 4 = 0.
    const P = { n: [2, -1, 1] as P3, d: -1 };
    const P2 = { n: [1, 1, -1] as P3, d: 4 };
    expect(linePlane({ p: [1, -2, 0], u: [1, 1, 2] }, P)).toEqual([0, -3, -2]);
    expect(linePlane({ p: [1, -2, 0], u: [1, 1, 2] }, P2)).toBeNull();
    expect(distToPlane([1, -2, 0], P2)).toBeCloseTo(Math.sqrt(3), 12);
    const l = planePlane(P, P2)!;
    expect(Math.abs(l.u[0])).toBeLessThan(1e-12);
    const sec = sphereSection({ c: [1, -2, 0], r: 3 }, P2)!;
    expect(sec.r).toBeCloseTo(Math.sqrt(6), 12);
    expect(sec.c.map(v => Math.round(v * 1e9) / 1e9)).toEqual([0, -3, 1]);
    expect(planeByNormal([0, 0, 0], [1, 2, 3]).d).toBe(-0);
    expect(planeOf([0, 0, 0], [1, 0, 0], [0, 1, 0]).n).toEqual([0, 0, 1]);
  });
});

describe('the space line reader', () => {
  const { pos } = cube();
  const frame: SpaceFrame = { origin: 'A', axes: [['A', 'B'], ['A', 'D'], ['A', 'E']] };
  const scope = scopeOf(pos[0]!, frame);

  it('reads Chasles through the cube and judges each link', () => {
    const sides = readSpLine('→AG = →AB + →BC + →CG = →AB + →AD + →AE', scope)!;
    expect(sides).toHaveLength(3);
    expect(spLinkHolds(sides[0]!, sides[1]!, scope)).toBe('yes');
    expect(spLinkHolds(sides[1]!, sides[2]!, scope)).toBe('yes');
    const wrong = readSpLine('→DF = →AB + →AD + →AE', scope)!;
    expect(spLinkHolds(wrong[0]!, wrong[1]!, scope)).toBe('no');
  });

  it('reads coordinates, a midpoint and the final form', () => {
    const [a, b, c] = readSpLine('O = ((0 + 1)/2 ; (0 + 1)/2 ; (0 + 1)/2) = O(1/2 ; 1/2 ; 1/2)', scope)!;
    expect(spLinkHolds(a!, b!, scope)).toBe('yes');
    expect(spLinkHolds(b!, c!, scope)).toBe('yes');
    expect(sameSpFinalForm(c!, readSpSide('(1/2;1/2;1/2)', scope)!)).toBe(true);
    expect(sameSpFinalForm(b!, readSpSide('(1/2;1/2;1/2)', scope)!)).toBe(false);
    expect(spValue(readSpSide('col(1;0;1)', scope)!, scope)).toEqual([1, 0, 1]);
    expect(spValue(readSpSide('(1, 0, 1)', scope)!, scope)).toEqual([1, 0, 1]);
  });

  it('solves for letters: M(a ; 1 ; b) on (AO)', () => {
    const s = scopeOf(pos[0]!, frame, { known: { a: 1, b: 1, k: 2 } });
    const [l, r] = readSpLine('(a ; 1 ; b) = k(1/2 ; 1/2 ; 1/2)', s)!;
    expect(spLinkHolds(l!, r!, s)).toBe('yes');
    const [l2, r2] = readSpLine('1 = k/2', s)!;
    expect(spLinkHolds(l2!, r2!, s)).toBe('yes');
    const [l3, r3] = readSpLine('k = 1/2', s)!;
    expect(spLinkHolds(l3!, r3!, s)).toBe('no');
  });

  it('computes ·, ∧, norms and names the cross-product slips', () => {
    const coords = new Map<string, readonly [number, number, number]>([
      ['A', [1, 1, 1]],
      ['B', [4, -1, 1]],
      ['C', [1, 3, 0]],
    ]);
    const s = spaceScope(coords);
    expect(spValue(readSpSide('→AB · →AC', s)!, s)).toBe(-4);
    expect(spValue(readSpSide('→AB ∧ →AC', s)!, s)).toEqual([2, 3, 6]);
    expect(spValue(readSpSide('‖→AB ∧ →AC‖/2', s)!, s)).toBe(3.5);
    const cr = readSpSide('→AB ∧ →AC', s)!;
    expect(spSlip(cr, readSpSide('(2 ; -3 ; 6)', s)!, s)).toBe('sp_cross_sign');
    expect(spSlip(cr, readSpSide('(-2 ; -3 ; -6)', s)!, s)).toBe('sp_cross_order');
    expect(spSlip(readSpSide('→AB', s)!, readSpSide('(-3 ; 2 ; 0)', s)!, s)).toBe('sp_order');
    expect(spSlip(readSpSide('AB', s)!, readSpSide('13', s)!, s)).toBe('sp_no_root');
  });

  it('compares planes and spheres as sets of points, and their written forms', () => {
    const coords = new Map<string, readonly [number, number, number]>([['A', [1, -2, 0]]]);
    const s = spaceScope(coords, { xyz: 'M', free: ['x', 'y', 'z'] });
    const t = readSpLine('2x - y + z - 1 = 0', s)!;
    const u = readSpLine('-4x + 2y - 2z + 2 = 0', s)!;
    expect(sameSpEquation(t[0]!, t[1]!, u[0]!, u[1]!, s)).toBe(true);
    const w = readSpLine('2x - y + z + 1 = 0', s)!;
    expect(sameSpEquation(t[0]!, t[1]!, w[0]!, w[1]!, s)).toBe(false);
    expect(spEquationForm(t[0]!, t[1]!, 'plane')).toBe(true);
    const sc = readSpLine('(x - 1)^2 + (y + 2)^2 + z^2 = 9', s)!;
    const se = readSpLine('x^2 + y^2 + z^2 - 2x + 4y - 4 = 0', s)!;
    expect(sameSpEquation(sc[0]!, sc[1]!, se[0]!, se[1]!, s)).toBe(true);
    expect(spEquationForm(sc[0]!, sc[1]!, 'sphere_centre')).toBe(true);
    expect(spEquationForm(se[0]!, se[1]!, 'sphere_expanded')).toBe(true);
    expect(spEquationForm(se[0]!, se[1]!, 'plane')).toBe(false);
  });

  it('splits a parametric line into its clauses', () => {
    expect(topClauses('x = 1 + t ; y = −2 + t ; z = 2t')).toEqual(['x=1+t', 'y=-2+t', 'z=2t']);
    expect(topClauses('x = 1 + t, y = −2 + t, z = 2t')).toEqual(['x=1+t', 'y=-2+t', 'z=2t']);
  });
});
