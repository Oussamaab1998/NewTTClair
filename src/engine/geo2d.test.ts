/**
 * engine.geo2d (pack G): the checks of docs/exercises/1s/check_ch01.py
 * (angles) and check_ch02.py (Thalès) run again on the engine, as numbers
 * (floats with the engine's tolerance where the scripts used fractions),
 * then the model: fixed and free figures, the 6 positions, the claims.
 */
import { rng } from './expression/equivalence';
import {
  add,
  angleDeg,
  angleIn,
  areaIn,
  centroid,
  checkClaim,
  claimAt,
  close,
  det,
  dist,
  dist2,
  dot,
  fixedValue,
  inter,
  isParallel,
  isPerpendicular,
  lengthIn,
  lineCircle,
  makeModel,
  mid,
  mul,
  onSegment,
  param,
  positionsOf,
  pt,
  rot,
  side,
  triArea,
  unit,
  vec,
  type P2,
  type PointDef,
} from './geo2d';
import { EngineError } from './rational';

const near = (a: number, b: number, eps = 1e-9) => expect(close(a, b, eps)).toBe(true);
const meet = (p: P2, u: P2, q: P2, w: P2): P2 => {
  const m = inter(p, u, q, w);
  if (!m) {
    throw new Error('parallel');
  }
  return m;
};
const samePoint = (a: P2, b: P2) => close(a.x, b.x) && close(a.y, b.y);

describe('check_ch01.py (angles), on the engine', () => {
  /** Triangle with BC given, ABC = beta, ACB = gamma; D, E, F as in the statement. */
  function ex1Figure(beta: number, gamma: number, aCdf?: number, bc = 7) {
    const B = pt(0, 0);
    const C = pt(bc, 0);
    const A = meet(B, rot(pt(1, 0), beta), C, rot(pt(-1, 0), -gamma));
    const bis = add(unit(vec(B, A)), unit(vec(B, C)));
    const D = meet(B, bis, A, vec(A, C));
    const E = meet(D, vec(B, C), A, vec(A, B));
    const a = aCdf ?? angleDeg(B, A, C);
    const cands: P2[] = [];
    for (const sgn of [1, -1]) {
      const P = inter(D, rot(vec(D, C), sgn * a), B, vec(B, C));
      if (P && onSegment(P, B, C, true) && dot(vec(D, P), rot(vec(D, C), sgn * a)) > 0) {
        cands.push(P);
      }
    }
    return { A, B, C, D, E, cands };
  }

  it('exercise 1: the triangle, the bisector, the parallel, the losange', () => {
    const { A, B, C, D, E, cands } = ex1Figure(60, 40, 80);
    expect(A.y > 0 && close(dist(B, C), 7)).toBe(true);
    near(angleDeg(A, B, C), 60);
    near(angleDeg(A, C, B), 40);
    near(angleDeg(B, A, C), 80);
    expect(onSegment(D, A, C, true)).toBe(true);
    near(angleDeg(A, B, D), 30);
    near(angleDeg(D, B, C), 30);
    near(angleDeg(B, A, D), 80);
    near(angleDeg(A, D, B), 70);
    near(angleDeg(B, D, C), 110);
    near(angleDeg(D, B, C) + angleDeg(B, C, D) + angleDeg(B, D, C), 180);
    near(angleDeg(A, D, B), angleDeg(D, B, C) + angleDeg(D, C, B));
    expect(onSegment(E, A, B, true)).toBe(true);
    expect(isParallel(E, D, B, C)).toBe(true);
    expect(side(B, D, E) * side(B, D, C)).toBeLessThan(0);
    near(angleDeg(E, D, B), 30);
    near(angleDeg(E, B, D), 30);
    expect(close(dist(E, B), dist(E, D)) && !close(dist(E, B), dist(B, D))).toBe(true);
    near(angleDeg(A, E, D), 60);
    near(angleDeg(A, D, E), 40);
    near(angleDeg(E, A, D) + angleDeg(A, E, D) + angleDeg(A, D, E), 180);
    expect(cands).toHaveLength(1);
    const F = cands[0]!;
    near(angleDeg(C, D, F), 80);
    expect(side(A, C, F) * side(A, C, B) > 0 && dot(vec(D, C), vec(A, C)) > 0).toBe(true);
    near(angleDeg(C, A, B), angleDeg(C, D, F));
    expect(isParallel(D, F, A, B)).toBe(true);
    expect(samePoint(add(B, vec(F, D)), E)).toBe(true); // BEDF parallélogramme: BE→ = FD→
    const sides = [dist(B, E), dist(E, D), dist(D, F), dist(F, B)];
    expect(sides.every(s => close(s, sides[0]!))).toBe(true);
    near(angleDeg(E, B, F), 60);
    near(angleDeg(B, E, D), 120);
    near(angleDeg(E, D, F), 60);
    near(angleDeg(D, F, B), 120);
    near(angleDeg(E, B, F) + angleDeg(D, F, B), 180);
    near(angleDeg(D, F, C), 60);
    near(angleDeg(E, B, F) + angleDeg(B, E, D) + angleDeg(E, D, F) + angleDeg(D, F, B), 360);
    expect(side(B, D, A) * side(B, D, F)).toBeLessThan(0);
    near(angleDeg(B, D, F), 30);
    near(angleDeg(D, B, A), 30);
    expect(isPerpendicular(E, F, B, D)).toBe(true);
    near(dist(F, B), dist(F, D));
  });

  it('exercise 1: the reasoning holds in 300 random triangles', () => {
    const next = rng(11);
    for (let n = 0; n < 300; n++) {
      const beta = 15 + next() * 115;
      const gamma = 10 + next() * (160 - beta);
      const { A, B, C, D, E, cands } = ex1Figure(beta, gamma);
      expect(onSegment(D, A, C, true)).toBe(true);
      expect(onSegment(E, A, B, true)).toBe(true);
      expect(close(dist(E, B), dist(E, D), 1e-8)).toBe(true);
      expect(close(angleDeg(A, D, B), 180 - angleDeg(B, A, C) - beta / 2, 1e-8)).toBe(true);
      expect(cands).toHaveLength(1);
      const F = cands[0]!;
      expect(isParallel(D, F, A, B, 1e-8)).toBe(true);
      const sides = [dist(B, E), dist(E, D), dist(D, F), dist(F, B)];
      expect(sides.every(s => close(s, sides[0]!, 1e-8))).toBe(true);
      expect(isPerpendicular(E, F, B, D, 1e-8)).toBe(true);
    }
  });

  describe('exercise 2: the clock dial', () => {
    const R = 10;
    const O = pt(0, 0);
    const H = (k: number) => {
      const r = ((90 - 30 * k) * Math.PI) / 180;
      return pt(R * Math.cos(r), R * Math.sin(r));
    };
    it('angles at the centre, inscribed angles, equilateral triangles', () => {
      near(H(12).x, 0);
      near(H(12).y, 10);
      near(H(3).x, 10);
      near(H(3).y, 0);
      for (let k = 1; k <= 12; k++) {
        near(angleDeg(H(k), O, H((k % 12) + 1)), 30);
      }
      near(angleDeg(H(12), O, H(4)), 120);
      near(angleDeg(H(12), O, H(2)), 60);
      near(angleDeg(O, H(12), H(2)), 60);
      near(dist(H(12), H(2)), 10);
      expect(side(H(12), H(4), H(8)) * side(H(12), H(4), H(2))).toBeLessThan(0);
      near(angleDeg(H(12), H(8), H(4)), 60);
      near(angleDeg(H(12), H(8), H(4)), angleDeg(H(12), O, H(4)) / 2);
      near(angleDeg(H(12), H(10), H(4)), 60);
      near(angleDeg(H(4), O, H(8)), 120);
      near(angleDeg(H(4), H(12), H(8)), 60);
      near(dist(H(12), H(4)), dist(H(4), H(8)));
      near(dist(H(4), H(8)), dist(H(8), H(12)));
      // 3. the diameter and the right angle
      near(dist(H(12), H(6)), 20);
      near(angleDeg(H(12), O, H(6)), 180);
      near(angleDeg(H(12), H(4), H(6)), 90);
      near(dist(H(4), H(6)), 10);
      near(dist2(H(12), H(4)), 300);
      near(dist(H(12), H(4)), 10 * Math.sqrt(3));
      expect(Math.round(10 * Math.sqrt(3) * 100) / 100).toBe(17.32);
      // 4.
      near(angleDeg(H(11), H(1), H(7)), 60);
      near(angleDeg(H(5), H(7), H(1)), 60);
      expect(side(H(1), H(7), H(11)) * side(H(1), H(7), H(5))).toBeLessThan(0);
      expect(isParallel(H(1), H(11), H(5), H(7))).toBe(true);
    });

    it('a point of the circle sees the diameter at 90°, a point off it does not', () => {
      const next = rng(3);
      for (let n = 0; n < 200; n++) {
        const t = next() * 360;
        const r0 = (t * Math.PI) / 180;
        const M = pt(R * Math.cos(r0), R * Math.sin(r0));
        if (dist(M, H(12)) < 1e-3 || dist(M, H(6)) < 1e-3) {
          continue;
        }
        expect(close(angleDeg(H(12), M, H(6)), 90, 1e-7)).toBe(true);
        const r = next() < 0.5 ? 0.5 + next() * 9 : 10.5 + next() * 19.5;
        const P = pt(r * Math.cos(r0), r * Math.sin(r0));
        if (Math.abs(P.x) < 1e-3) {
          continue;
        }
        const a = angleDeg(H(12), P, H(6));
        expect(r < 10 ? a > 90 : a < 90).toBe(true);
      }
    });

    it('5: the two hands and the swept sector', () => {
      const hands = (t: number) => [((t * 360) / 720) % 360, ((t * 360) / 60) % 360] as const;
      const between = (t: number) => {
        const [h, m] = hands(t);
        const d = Math.abs(h - m) % 360;
        return Math.min(d, 360 - d);
      };
      near(between(240), 120);
      near(hands(61)[0] - hands(1)[0], 30);
      near(hands(1)[1] - hands(0)[1], 6);
      const swept = (hands(260)[1] - hands(240)[1] + 360) % 360;
      near(swept, 120);
      const area = (Math.PI * 81 * swept) / 360;
      near(area, 27 * Math.PI);
      expect(Math.round(area * 100) / 100).toBe(84.82);
      near(hands(260)[0], 130);
      near(between(260), 10);
    });
  });

  it('exercise 3: circle, inscribed angles, losange', () => {
    const O = pt(0, 0);
    const A = pt(-4, 0);
    const B = pt(4, 0);
    const C = lineCircle(B, rot(vec(B, A), -60), O);
    near(dist(O, C), 4);
    expect(C.y).toBeGreaterThan(0);
    near(angleDeg(A, B, C), 60);
    near(angleDeg(A, C, B), 90);
    near(angleDeg(B, A, C), 30);
    near(dist(B, C), 4);
    near(angleDeg(B, O, C), 60);
    near(angleDeg(A, O, C), 120);
    const I = mid(A, C);
    expect(isPerpendicular(O, I, A, C)).toBe(true);
    expect(isParallel(O, I, B, C)).toBe(true);
    near(angleDeg(A, O, I), 60);
    const D = add(O, mul(4, unit(vec(O, I))));
    near(dist(O, D), 4);
    near(dist(A, D), 4);
    near(dist(C, D), 4);
    near(angleDeg(D, O, C), 60);
    near(angleDeg(A, B, D), 30);
    near(angleDeg(D, B, C), 30);
    near(angleDeg(A, C, D), 30);
    near(angleDeg(O, C, A), 30);
    near(angleDeg(O, C, D), 60);
    const polar = (M: P2) => ((Math.atan2(M.y, M.x) * 180) / Math.PI + 360) % 360;
    expect(polar(B) < polar(C) && polar(C) < polar(D) && polar(D) < polar(A)).toBe(true);
    const E = pt(2 * D.x - O.x, 2 * D.y - O.y);
    near(dist(D, E), 4);
    near(angleDeg(O, A, E), 90);
    near(angleDeg(A, D, C), 120);
    near(angleDeg(A, E, C), 60);
    expect(side(A, C, O) * side(A, C, E)).toBeLessThan(0);
    near(dist(E, A), dist(E, C));
    near(dist2(A, E), 48);
    near(dist(A, C), 4 * Math.sqrt(3));
  });
});

describe('check_ch02.py (Thalès), on the engine', () => {
  it('exercise 1: the right triangle, the reductions, the parallels', () => {
    const A = pt(0, 0);
    const B = pt(6, 0);
    const C = pt(0, 8);
    near(dist2(A, B), 36);
    near(dist2(B, C), 100);
    near(dot(vec(A, B), vec(A, C)), 0);
    near(triArea(A, B, C), 24);
    const M = add(A, mul(4.5 / 6, vec(A, B)));
    const N = meet(M, vec(B, C), A, vec(A, C));
    expect(onSegment(N, A, C, true)).toBe(true);
    near(dist(A, N), 6);
    near(dist(M, N), 7.5);
    const k = 3 / 4;
    near(dist(A, M) + dist(A, N) + dist(M, N), k * 24);
    near(triArea(A, M, N), 13.5);
    near(k * k * 24, triArea(A, M, N));
    const P = pt(0, 2);
    const Q = pt(1.5, 0);
    near(dist(A, Q) / dist(A, B), 1 / 4);
    near(dist(A, P) / dist(A, C), 1 / 4);
    expect(isParallel(Q, P, B, C)).toBe(true);
    expect(isParallel(Q, P, M, N)).toBe(true);
    near(dist(P, Q), 2.5);
    near(dist2(A, Q) + dist2(A, P), dist2(P, Q));
    const R = pt(0, 3);
    expect(isParallel(Q, R, B, C)).toBe(false);
    const E = pt(-3, 0);
    const F = pt(0, -4);
    near(param(B, E, A), 2 / 3);
    near(dist(A, E) / dist(A, B), dist(A, F) / dist(A, C));
    expect(isParallel(E, F, B, C)).toBe(true);
    near(dist(E, F), 5);
  });

  it('exercise 1, 5: G on [BC] with BG = (2/5)BC does not depend on the ray', () => {
    const B = pt(6, 0);
    const C = pt(0, 8);
    const want = add(B, mul(2 / 5, vec(B, C)));
    const next = rng(2);
    for (let n = 0; n < 60; n++) {
      const w = pt(Math.round(next() * 40 - 20) / (1 + Math.floor(next() * 6)), Math.round(next() * 40 - 20) / (1 + Math.floor(next() * 6)));
      if (Math.abs(det(w, vec(B, C))) < 1e-6) {
        continue;
      }
      const U = Array.from({ length: 6 }, (_, i) => add(B, mul(i, w)));
      const G = meet(U[2]!, vec(U[5]!, C), B, vec(B, C));
      expect(close(G.x, want.x, 1e-8) && close(G.y, want.y, 1e-8)).toBe(true);
      near(param(B, U[5]!, U[2]!), 2 / 5);
    }
    near(dist(B, want), 4);
  });

  it('exercise 2: the two poles, the butterfly, the ring', () => {
    const m = makeModel(POLES);
    const [pos] = positionsOf(m);
    const g = (id: string) => pos!.get(id)!;
    expect(m.free).toBe(false);
    near(dist2(g('B'), g('D')), 117);
    near(dist2(g('A'), g('C')), 90);
    expect(Math.round(3 * Math.sqrt(13) * 100) / 100).toBe(10.82);
    expect(Math.round(3 * Math.sqrt(10) * 100) / 100).toBe(9.49);
    near(param(g('O'), g('B'), g('D')), -1 / 2);
    near(param(g('O'), g('A'), g('C')), -1 / 2);
    near(param(g('B'), g('D'), g('O')), 2 / 3);
    near(dist2(g('O'), g('D')), 13);
    near(dist2(g('O'), g('B')), 52);
    near(dist2(g('O'), g('C')), 10);
    near(dist2(g('O'), g('A')), 40);
    expect(claimAt(pos!, { kind: 'parallel', a: ['O', 'H'], b: ['A', 'B'] })).toBe(true);
    expect(claimAt(pos!, { kind: 'perpendicular', a: ['O', 'H'], b: ['A', 'D'] })).toBe(true);
    expect(claimAt(pos!, { kind: 'on_segment', point: 'H', segment: ['A', 'D'], strict: true })).toBe(true);
    near(param(g('D'), g('A'), g('H')), 1 / 3);
    near(lengthIn(pos!, 'D', 'H'), 3);
    near(lengthIn(pos!, 'O', 'H'), 2);
    near(lengthIn(pos!, 'A', 'H'), 6);
    near(param(g('A'), g('D'), g('H')), 2 / 3);
    // 4. the ring P at a third of [BD] from B, Q on [AB] with AQ = 4
    near(param(g('B'), g('D'), g('P')), 1 / 3);
    near(lengthIn(pos!, 'A', 'Q'), 4);
    expect(claimAt(pos!, { kind: 'parallel', a: ['Q', 'P'], b: ['A', 'D'] })).toBe(true);
    near(g('P').y, 4);
    near(lengthIn(pos!, 'Q', 'P'), 3);
    expect(param(g('B'), g('D'), g('P'))).toBeLessThan(param(g('B'), g('D'), g('O')));
  });

  it('exercise 3: the thirds, NMLK parallelogram, the centre of gravity', () => {
    const h = Math.sqrt(1215 / 64);
    const B = pt(0, 0);
    const C = pt(12, 0);
    const A = pt(33 / 8, h);
    near(dist(A, B), 6);
    near(dist(A, C), 9);
    const K = pt(4, 0);
    const L = pt(8, 0);
    const M = meet(K, vec(B, A), A, vec(A, C));
    const N = meet(L, vec(C, A), A, vec(A, B));
    near(dist(C, M), 6);
    near(dist(K, M), 4);
    near(dist(A, M), 3);
    near(dist(B, N), 4);
    near(dist(L, N), 6);
    near(dist(A, N), 2);
    near(param(A, B, N), 1 / 3);
    expect(isParallel(N, M, B, C)).toBe(true);
    near(dist(M, N), 4);
    const G = meet(K, vec(K, M), L, vec(L, N));
    const J = mid(B, C);
    near(param(J, A, G), 1 / 3);
    expect(samePoint(G, centroid([A, B, C]))).toBe(true);
  });
});

/** The two poles of check_ch02 exercise 2, as a figure of the model. */
const POLES: PointDef[] = [
  { id: 'A', at: [0, 0] },
  { id: 'D', at: [9, 0] },
  { id: 'B', at: [0, 6] },
  { id: 'C', at: [9, 3] },
  { id: 'O', inter: [['B', 'D'], ['A', 'C']] },
  { id: 'H', foot: { of: 'O', on: ['A', 'D'] } },
  { id: 'P', along: ['B', 'D'], k: 1 / 3 },
  { id: 'Q', at: [0, 4] },
];

describe('the model', () => {
  /** check_ch02 exercise 3 as a free triangle: K, L the thirds of [BC]. */
  const THIRDS: PointDef[] = [
    { id: 'A', free: true, at: [33 / 8, 4.36] },
    { id: 'B', free: true, at: [0, 0] },
    { id: 'C', free: true, at: [12, 0] },
    { id: 'K', along: ['B', 'C'], k: 1 / 3 },
    { id: 'L', along: ['B', 'C'], k: 2 / 3 },
    { id: 'M', parallel: { through: 'K', to: ['B', 'A'] }, meets: ['A', 'C'] },
    { id: 'N', parallel: { through: 'L', to: ['C', 'A'] }, meets: ['A', 'B'] },
    { id: 'G', inter: [['K', 'M'], ['L', 'N']] },
    { id: 'J', mid: ['B', 'C'] },
    { id: 'I', mid: ['A', 'B'] },
  ];

  it('a free figure has 6 well-drawn positions, the drawing first', () => {
    const m = makeModel(THIRDS);
    const ps = positionsOf(m);
    expect(ps).toHaveLength(6);
    expect(ps[0]!.get('B')).toEqual(pt(0, 0));
    for (const pos of ps.slice(1)) {
      const [a, b, c] = ['A', 'B', 'C'].map(id => pos.get(id)!) as [P2, P2, P2];
      expect(Math.min(angleDeg(b, a, c), angleDeg(a, b, c), angleDeg(a, c, b))).toBeGreaterThanOrEqual(15);
    }
    // Deterministic: the same seed gives the same positions.
    expect(positionsOf(m)[3]!.get('A')).toEqual(ps[3]!.get('A'));
  });

  it('a claim true in every position holds always; the centre of gravity at 2/3', () => {
    const m = makeModel([...THIRDS, { id: 'Gc', centroid: ['A', 'B', 'C'] }]);
    expect(checkClaim(m, { kind: 'parallel', a: ['N', 'M'], b: ['B', 'C'] })).toEqual({ holds: 'always' });
    expect(checkClaim(m, { kind: 'equal_lengths', a: ['N', 'M'], b: ['K', 'L'] })).toEqual({ holds: 'always' });
    expect(checkClaim(m, { kind: 'midpoint', point: 'J', of: ['K', 'L'] })).toEqual({ holds: 'always' });
    expect(checkClaim(m, { kind: 'aligned', points: ['A', 'G', 'J'] })).toEqual({ holds: 'always' });
    expect(checkClaim(m, { kind: 'midpoint', point: 'G', of: ['Gc', 'Gc'] })).toEqual({ holds: 'always' });
    expect(checkClaim(m, { kind: 'on_line', point: 'Gc', line: ['A', 'J'] })).toEqual({ holds: 'always' });
    expect(checkClaim(m, { kind: 'on_segment', point: 'M', segment: ['A', 'C'], strict: true })).toEqual({ holds: 'always' });
  });

  it('a claim true only on the drawing is «pas toujours vrai», with where it fails', () => {
    // On the drawing ABC is chosen isosceles in A: AB = AC there, not in a free triangle.
    const m = makeModel([
      { id: 'B', free: true, at: [0, 0] },
      { id: 'C', free: true, at: [6, 0] },
      { id: 'A', free: true, at: [3, 5] },
      { id: 'J', mid: ['B', 'C'] },
    ]);
    const v = checkClaim(m, { kind: 'equal_lengths', a: ['A', 'B'], b: ['A', 'C'] });
    expect(v.holds).toBe('sometimes');
    expect(v.holds === 'sometimes' && v.failsAt).toBeGreaterThan(0);
    expect(checkClaim(m, { kind: 'perpendicular', a: ['A', 'J'], b: ['B', 'C'] }).holds).toBe('sometimes');
    expect(checkClaim(m, { kind: 'parallel', a: ['A', 'B'], b: ['B', 'C'] })).toEqual({ holds: 'never' });
  });

  it('values: a length, an angle and an area, fixed or moving', () => {
    const ps = positionsOf(makeModel(POLES));
    near(fixedValue(ps, pos => lengthIn(pos, 'D', 'H'), 'DH'), 3);
    near(fixedValue(ps, pos => angleIn(pos, 'B', 'A', 'D'), 'BAD'), 90);
    near(fixedValue(ps, pos => areaIn(pos, ['A', 'D', 'C', 'B']), 'ADCB'), 40.5);
    const free = positionsOf(makeModel([{ id: 'A', free: true }, { id: 'B', free: true }, { id: 'C', free: true }]));
    expect(() => fixedValue(free, pos => lengthIn(pos, 'A', 'B'), 'AB')).toThrow(EngineError);
    // The angle sum of any triangle is fixed.
    near(fixedValue(free, pos => angleIn(pos, 'B', 'A', 'C') + angleIn(pos, 'A', 'B', 'C') + angleIn(pos, 'A', 'C', 'B'), 'sum'), 180);
  });

  it('builds the other points: perpendicular, translate, rotate, polar, second', () => {
    const m = makeModel([
      { id: 'O', at: [0, 0] },
      { id: 'A', polar: { centre: 'O', r: 4, deg: 180 } },
      { id: 'B', polar: { centre: 'O', r: 4, deg: 0 } },
      { id: 'T', rotate: { of: 'A', about: 'B', deg: -60 } },
      { id: 'C', second: { from: 'B', toward: 'T', centre: 'O' } },
      { id: 'D', translate: { of: 'C', by: ['B', 'O'] } },
      { id: 'E', perpendicular: { through: 'C', to: ['A', 'B'] }, meets: ['A', 'B'] },
    ]);
    const [pos] = positionsOf(m);
    near(angleIn(pos!, 'A', 'C', 'B'), 90);
    near(lengthIn(pos!, 'B', 'C'), 4);
    expect(claimAt(pos!, { kind: 'on_circle', point: 'C', centre: 'O', through: 'A' })).toBe(true);
    expect(claimAt(pos!, { kind: 'on_circle', point: 'D', centre: 'O', radius: 4 })).toBe(true);
    expect(claimAt(pos!, { kind: 'perpendicular', a: ['C', 'E'], b: ['A', 'B'] })).toBe(true);
    expect(claimAt(pos!, { kind: 'equal_angles', a: ['A', 'B', 'C'], b: ['B', 'O', 'C'] })).toBe(true);
  });

  it('refuses a content mistake at load', () => {
    expect(() => makeModel([{ id: 'M', mid: ['A', 'B'] }])).toThrow(EngineError);
    expect(() => makeModel([{ id: 'A', at: [0, 0] }, { id: 'A', at: [1, 0] }])).toThrow(EngineError);
    const parallels = makeModel([
      { id: 'A', at: [0, 0] },
      { id: 'B', at: [1, 0] },
      { id: 'C', at: [0, 1] },
      { id: 'D', at: [1, 1] },
      { id: 'X', inter: [['A', 'B'], ['C', 'D']] },
    ]);
    expect(() => positionsOf(parallels)).toThrow(EngineError);
  });
});
