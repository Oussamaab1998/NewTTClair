/**
 * engine.complex (pack J): exact arithmetic with i, forms, arguments as
 * multiples of π. Values come from the mapped exercises (docs/content/b1,
 * 4s-complexes-transformations), checked here, never trusted.
 */
import * as Q from './rational';
import {
  aligned,
  c,
  carg,
  cis,
  congruent,
  cos12,
  cx,
  cxAbs,
  cxArg,
  cxConj,
  cxDiv,
  cxEquals,
  cxIsImaginary,
  cxMul,
  cxPowInt,
  cxSqrt,
  cxSub,
  near,
  nthRoots,
  parallelogram,
  perpendicular,
  polyRoots,
  principal,
  quadratic,
  rat,
  radEquals,
  radInv,
  radMul,
  radToNumber,
  sameAngle,
  surd,
  toC,
  triangleAt,
  radAdd,
  CXI,
  CX1,
} from './complex';
import { exactComplex, exactOf, parseComplex } from './complexExpr';

const z = (text: string, scope = {}) => {
  const v = exactComplex(text, scope);
  if (!v) {
    throw new Error(`not exact: ${text}`);
  }
  return v;
};

describe('exact reals Σ q√k', () => {
  test('√12 = 2√3, √2·√6 = 2√3, (√6 + √2)/4', () => {
    expect(radEquals(surd(12), radMul(rat(2), surd(3)))).toBe(true);
    expect(radEquals(radMul(surd(2), surd(6)), radMul(rat(2), surd(3)))).toBe(true);
    expect(radToNumber(cos12(1))).toBeCloseTo(Math.cos(Math.PI / 12), 14);
  });
  test('1/(1 + √3) and 1/(√2 + √3 + 1) are exact', () => {
    const a = radAdd(rat(1), surd(3));
    expect(radEquals(radMul(a, radInv(a)), rat(1))).toBe(true);
    const b = radAdd(radAdd(surd(2), surd(3)), rat(1));
    expect(radEquals(radMul(b, radInv(b)), rat(1))).toBe(true);
  });
});

describe('exact complex numbers', () => {
  test('(1 + 5i)² = −24 + 10i (4s-ct-cpx-1 1a)', () => {
    expect(cxEquals(z('(1+5i)^2'), z('-24+10i'))).toBe(true);
  });
  test('i²⁰²⁶ = −1 and i²⁰²⁷ = −i (3s-gp-cx-1, 3s-gp-cx-3 A5)', () => {
    expect(cxEquals(cxPowInt(CXI, 2026), z('-1'))).toBe(true);
    expect(cxEquals(z('i^2027'), z('-i'))).toBe(true);
  });
  test('(√3 − i)² = 2 − 2√3 i (bac se 2026p ex3 1a)', () => {
    expect(cxEquals(z('(√3-i)^2'), z('2-2√3i'))).toBe(true);
  });
  test('a quotient by the conjugate is exact', () => {
    const q = cxDiv(z('3+4i'), z('1-2i'));
    expect(cxEquals(cxMul(q, z('1-2i')), z('3+4i'))).toBe(true);
    expect(cxEquals(q, z('-1+2i'))).toBe(true);
  });
  test('the conjugate of a quotient is the quotient of the conjugates (3s-gp-cx-3 A1)', () => {
    const a = z('2+i');
    const b = z('1-3i');
    expect(cxEquals(cxConj(cxDiv(a, b)), cxDiv(cxConj(a), cxConj(b)))).toBe(true);
  });
  test('moduli: |1 + 5i| = √26, |c| = 2√2 for c = (1 + √3) + i(√3 − 1)', () => {
    expect(radEquals(cxAbs(z('1+5i'))!, surd(26))).toBe(true);
    expect(radEquals(cxAbs(z('(1+√3)+i(√3-1)'))!, radMul(rat(2), surd(2)))).toBe(true);
  });
});

describe('arguments as multiples of π', () => {
  test('√3 + i = 2e^{iπ/6}, 2i = 2e^{iπ/2}, √3 − i = 2e^{−iπ/6}', () => {
    expect(cxArg(z('√3+i'))).toEqual(Q.frac(1, 6));
    expect(cxArg(z('2i'))).toEqual(Q.frac(1, 2));
    expect(cxArg(z('√3-i'))).toEqual(Q.frac(-1, 6));
    expect(cxArg(z('-1'))).toEqual(Q.frac(1));
  });
  test('c = (1 + √3) + i(√3 − 1) has argument π/12 (4s-ct-cpx-4 3b)', () => {
    expect(cxArg(z('(1+√3)+i(√3-1)'))).toEqual(Q.frac(1, 12));
  });
  test('an argument off the π/12 grid is not exact (then the float)', () => {
    expect(cxArg(z('1+2i'))).toBeNull();
    expect(carg(toC(z('1+2i')))).toBeCloseTo(Math.atan(2), 14);
  });
  test('principal measure and congruence', () => {
    expect(principal(Q.frac(13, 6))).toEqual(Q.frac(1, 6));
    expect(principal(Q.frac(-1))).toEqual(Q.frac(1));
    expect(congruent(Q.frac(-1, 3), Q.frac(5, 3))).toBe(true);
    expect(congruent(Q.frac(2, 3), Q.frac(-1, 3))).toBe(false);
    expect(congruent(Q.frac(2, 3), Q.frac(-1, 3), 1)).toBe(true);
    expect(sameAngle(-Math.PI / 3, (5 * Math.PI) / 3)).toBe(true);
  });
  test('e^{iπ/6}: the exponential form reads exactly', () => {
    expect(cxEquals(z('2e^(iπ/6)'), z('√3+i'))).toBe(true);
    expect(cxEquals(z('2(cos(π/3)+i sin(π/3))'), z('1+i√3'))).toBe(true);
    expect(cxEquals(cis(Q.frac(1, 4))!, z('(√2/2)(1+i)'))).toBe(true);
  });
  test('Moivre: a⁶ = −64 for a = √3 + i; c⁶ = 512i (4s-ct-cpx-3 4a, 4s-ct-cpx-4 4)', () => {
    expect(cxEquals(z('(√3+i)^6'), z('-64'))).toBe(true);
    expect(cxEquals(z('((1+√3)+i(√3-1))^6'), z('512i'))).toBe(true);
  });
  test('arg as a line value: arg(√3 + i) = π/6, arg(ab) = arg a + arg b', () => {
    const p = parseComplex('arg(√3+i)');
    expect(p.ok && exactOf(p.ast)).toEqual({ kind: 'angle', q: Q.frac(1, 6) });
    const s = parseComplex('arg(2i)+π/6');
    expect(s.ok && exactOf(s.ast)).toEqual({ kind: 'angle', q: Q.frac(2, 3) });
  });
});

describe('square roots and equations', () => {
  test('δ² = −24 + 10i gives δ = ±(1 + 5i)', () => {
    const r = cxSqrt(z('-24+10i'))!;
    expect(cxEquals(r[0], z('1+5i'))).toBe(true);
  });
  test('δ² = 2 − 2√3 i gives ±(√3 − i); δ² = −9 gives ±3i', () => {
    expect(cxEquals(cxSqrt(z('2-2√3i'))![0], z('√3-i'))).toBe(true);
    expect(cxEquals(cxSqrt(z('-9'))![0], z('3i'))).toBe(true);
  });
  test('z² − (1 + i(...)): the Bac se 2023p roots 1 + i√3 and −2 + 2i√3', () => {
    // z² − (−1 + 3i√3)z − 8 + … : built back from its roots, then solved.
    const r1 = z('1+i√3');
    const r2 = z('-2+2i√3');
    const b = cxSub(cx(rat(0)), radAddC(r1, r2));
    const cc = cxMul(r1, r2);
    const q = quadratic(CX1, b, cc);
    expect(q.roots).not.toBeNull();
    const roots = q.roots!;
    expect(
      (cxEquals(roots[0], r1) && cxEquals(roots[1], r2)) ||
        (cxEquals(roots[0], r2) && cxEquals(roots[1], r1)),
    ).toBe(true);
  });
  test('the bac si 2025p equation: Δ = −18i, roots 4 + i and 1 + 4i', () => {
    const r1 = z('4+i');
    const r2 = z('1+4i');
    const q = quadratic(CX1, cxSub(cx(rat(0)), radAddC(r1, r2)), cxMul(r1, r2));
    expect(cxEquals(q.delta, z('-18i'))).toBe(true);
    expect(cxEquals(cxMul(q.root!, q.root!), z('-18i'))).toBe(true);
  });
  test('a cubic with a root: z³ − (2 + 4i)z² … has 2i, (1 ± √3)(1 + i) (bac st 2023p)', () => {
    const roots = [z('2i'), z('(1+√3)(1+i)'), z('(1-√3)(1+i)')].map(toC);
    // (z − r1)(z − r2)(z − r3) as floats
    const [a, b, d] = roots as [ReturnType<typeof toC>, ReturnType<typeof toC>, ReturnType<typeof toC>];
    const mul = (p: { re: number; im: number }, q: { re: number; im: number }) =>
      c(p.re * q.re - p.im * q.im, p.re * q.im + p.im * q.re);
    const s1 = c(a.re + b.re + d.re, a.im + b.im + d.im);
    const ab = mul(a, b);
    const s2 = c(ab.re + mul(a, d).re + mul(b, d).re, ab.im + mul(a, d).im + mul(b, d).im);
    const s3 = mul(ab, d);
    const found = polyRoots([c(1), c(-s1.re, -s1.im), s2, c(-s3.re, -s3.im)]);
    for (const r of roots) {
      expect(found.some(f => near(f, r, 1e-9))).toBe(true);
    }
  });
  test('nth roots: z³ = 8i has 2e^{iπ/6}, 2e^{i5π/6}, 2e^{−iπ/2}', () => {
    const rs = nthRoots(z('8i'), 3);
    expect(rs.map(r => r.arg)).toEqual([Q.frac(1, 6), Q.frac(5, 6), Q.frac(-1, 2)]);
    expect(cxEquals(rs[0]!.exact!, z('√3+i'))).toBe(true);
    expect(cxEquals(rs[2]!.exact!, z('-2i'))).toBe(true);
  });
  test('the 5th roots of unity are floats only (π/5 is off the exact grid)', () => {
    const rs = nthRoots(z('1'), 5);
    expect(rs[1]!.exact).toBeNull();
    expect(rs[1]!.arg).toEqual(Q.frac(2, 5));
    expect(near(rs[1]!.value, c(Math.cos((2 * Math.PI) / 5), Math.sin((2 * Math.PI) / 5)))).toBe(true);
  });
});

describe('geometry with affixes', () => {
  test('4s-ct-cpx-1: A, B, C with BA = BC and a right angle at B', () => {
    // (z_C − z_B)·conj(z_A − z_B) = 26i
    const A = z('2+3i');
    const B = z('1-2i');
    const C = z('-4-i');
    expect(cxEquals(cxMul(cxSub(C, B), cxConj(cxSub(A, B))), z('26i'))).toBe(true);
    expect(triangleAt(B, A, C)).toBe('right_isosceles');
  });
  test('3s-gp-cx-2: z_C − z_A = i(z_B − z_A), ABDC a square', () => {
    const A = z('1+i');
    const B = z('2+2i');
    const C = cxAdd2(A, cxMul(CXI, cxSub(B, A)));
    expect(triangleAt(A, B, C)).toBe('right_isosceles');
    const D = cxSub(cxAdd2(B, C), A);
    expect(parallelogram(A, B, D, C)).toBe(true);
  });
  test('4s-ct-cpx-3: O, A = √3 + i, B = 2i: équilatéral', () => {
    expect(triangleAt(z('0'), z('√3+i'), z('2i'))).toBe('equilateral');
  });
  test('alignment and perpendicular lines', () => {
    expect(aligned(z('0'), z('1+i'), z('3+3i'))).toBe(true);
    expect(aligned(z('0'), z('1+i'), z('3+2i'))).toBe(false);
    // bac se 2026p 3b: b − c = 2i(d − a): (AD) ⟂ (BC)
    expect(perpendicular(z('0'), z('1+i'), z('2'), z('1+i'))).toBe(true);
    expect(cxIsImaginary(z('26i'))).toBe(true);
  });
});

// helpers
function radAddC(a: ReturnType<typeof z>, b: ReturnType<typeof z>) {
  return cx(radAdd(a.re, b.re), radAdd(a.im, b.im));
}
const cxAdd2 = radAddC;
