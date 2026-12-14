/**
 * Complex numbers (pack J, `engine.complex`, docs/content/PACK_J_PLAN.md).
 *
 * Two kinds of numbers live here:
 * - floats (`C`): what a student's line is compared with, at a tight
 *   tolerance, as `line.exact_real` does for reals;
 * - exact numbers (`CEx`): a real part and an imaginary part, each a sum
 *   q₁ + q₂√2 + q₃√3 + q₆√6 + … of rationals times square roots of
 *   square-free whole numbers (`Rad`). This is the field the Bac exercises
 *   live in: 1 + 5i, √3 − i, (√2 + √6)/4, 2√3 e^{iπ/3}. Sums, products,
 *   quotients (by the conjugates of every prime, one at a time), the
 *   conjugate and whole powers are exact; a modulus is exact when |z|² is a
 *   rational (√26, 2√2); an argument is exact when it is a multiple of
 *   π/12 (the exact table of cos and sin below).
 *
 * Arguments are rational multiples of π (`ArgPi`, the fraction q for qπ),
 * compared modulo 2π. Nothing here reads a student's text: the parser is
 * `complexExpr.ts`. Nothing is generated: every fact is computed.
 */
import * as Q from './rational';

// ---------------------------------------------------------------------------
// Floats

export interface C {
  readonly re: number;
  readonly im: number;
}

export const c = (re: number, im = 0): C => ({ re, im });
export const I: C = c(0, 1);
export const cadd = (a: C, b: C): C => c(a.re + b.re, a.im + b.im);
export const csub = (a: C, b: C): C => c(a.re - b.re, a.im - b.im);
export const cneg = (a: C): C => c(-a.re, -a.im);
export const cconj = (a: C): C => c(a.re, -a.im);
export const cmul = (a: C, b: C): C =>
  c(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
export function cdiv(a: C, b: C): C {
  const d = b.re * b.re + b.im * b.im;
  if (d === 0) {
    return c(NaN, NaN);
  }
  return c((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d);
}
export const cabs = (a: C): number => Math.hypot(a.re, a.im);
/** The principal argument, in ]−π, π]; NaN at 0 (0 has no argument). */
export function carg(a: C): number {
  if (a.re === 0 && a.im === 0) {
    return NaN;
  }
  const t = Math.atan2(a.im, a.re);
  return t === -Math.PI ? Math.PI : t;
}
export const cexp = (a: C): C => {
  const r = Math.exp(a.re);
  return c(r * Math.cos(a.im), r * Math.sin(a.im));
};
/** r e^{iθ}. */
export const polar = (r: number, theta: number): C =>
  c(r * Math.cos(theta), r * Math.sin(theta));
/** Whole powers by repeated squaring (exact for small Gaussian integers). */
export function cpowInt(a: C, n: number): C {
  if (!Number.isInteger(n)) {
    return c(NaN, NaN);
  }
  if (n < 0) {
    return cdiv(c(1), cpowInt(a, -n));
  }
  let out = c(1);
  let base = a;
  let k = n;
  while (k > 0) {
    if (k % 2 === 1) {
      out = cmul(out, base);
    }
    base = cmul(base, base);
    k = Math.floor(k / 2);
  }
  return out;
}
export const isFiniteC = (a: C): boolean =>
  Number.isFinite(a.re) && Number.isFinite(a.im);

/**
 * Two floats are the same number: |a − b| ≤ tol · max(1, |a|, |b|). The
 * default 10⁻¹² is the exact-value tolerance of `line.exact_real`.
 */
export function near(a: C, b: C, tol = 1e-12): boolean {
  if (!isFiniteC(a) || !isFiniteC(b)) {
    return false;
  }
  const scale = Math.max(1, cabs(a), cabs(b));
  return cabs(csub(a, b)) <= tol * scale;
}

/** Two angles (radians) are congruent modulo `mod` (2π by default). */
export function sameAngle(a: number, b: number, mod = 2 * Math.PI, tol = 1e-9): boolean {
  if (!Number.isFinite(a) || !Number.isFinite(b)) {
    return false;
  }
  const d = (((a - b) % mod) + mod) % mod;
  return d <= tol || mod - d <= tol;
}

// ---------------------------------------------------------------------------
// Exact reals: Σ qₖ √k, k square-free (1 is the rational part)

/** Radicand (square-free, ≥ 1) → its rational coefficient; zeros are never stored. */
export type Rad = ReadonlyMap<number, Q.Fraction>;

const radicandsOf = (n: number): { square: number; free: number } => {
  // n = square² · free, free square-free.
  let square = 1;
  let free = 1;
  let m = n;
  for (let p = 2; p * p <= m; p++) {
    let e = 0;
    while (m % p === 0) {
      m /= p;
      e++;
    }
    square *= p ** Math.floor(e / 2);
    if (e % 2 === 1) {
      free *= p;
    }
  }
  return { square, free: free * m };
};

function radOf(entries: Iterable<readonly [number, Q.Fraction]>): Rad {
  const out = new Map<number, Q.Fraction>();
  for (const [k, q] of entries) {
    const prev = out.get(k);
    const sum = prev ? Q.add(prev, q) : q;
    if (sum[0] === 0) {
      out.delete(k);
    } else {
      out.set(k, sum);
    }
  }
  return out;
}

export const R0: Rad = new Map();
export const rat = (num: number, den = 1): Rad => radOf([[1, Q.frac(num, den)]]);
export const fromFraction = (q: Q.Fraction): Rad => radOf([[1, q]]);
/** q·√n for a whole n ≥ 0 (√12 = 2√3). */
export function surd(n: number, q: Q.Fraction = Q.frac(1)): Rad {
  if (!Number.isSafeInteger(n) || n < 0) {
    throw new Q.EngineError(`surd of ${n}`);
  }
  if (n === 0) {
    return R0;
  }
  const { square, free } = radicandsOf(n);
  return radOf([[free, Q.mul(q, Q.frac(square))]]);
}

export const radIsZero = (a: Rad): boolean => a.size === 0;
export const radAdd = (a: Rad, b: Rad): Rad => radOf([...a, ...b]);
export const radNeg = (a: Rad): Rad => radOf([...a].map(([k, q]) => [k, Q.neg(q)] as const));
export const radSub = (a: Rad, b: Rad): Rad => radAdd(a, radNeg(b));
export const radScale = (a: Rad, q: Q.Fraction): Rad =>
  radOf([...a].map(([k, v]) => [k, Q.mul(v, q)] as const));
export function radMul(a: Rad, b: Rad): Rad {
  const terms: (readonly [number, Q.Fraction])[] = [];
  for (const [k, p] of a) {
    for (const [l, q] of b) {
      const g = Q.gcd(k, l);
      // √k √l = g √((k/g)(l/g)), square-free since k and l are.
      terms.push([(k / g) * (l / g), Q.mul(Q.mul(p, q), Q.frac(g))]);
    }
  }
  return radOf(terms);
}
export const radEquals = (a: Rad, b: Rad): boolean => radIsZero(radSub(a, b));
export const radToNumber = (a: Rad): number =>
  [...a].reduce((s, [k, q]) => s + Q.toNumber(q) * Math.sqrt(k), 0);
/** The rational value, or null when a root is left. */
export const radRational = (a: Rad): Q.Fraction | null =>
  a.size === 0 ? Q.frac(0) : a.size === 1 && a.has(1) ? a.get(1)! : null;
/** −1, 0 or 1 (a non-zero exact value is never a float zero). */
export function radSign(a: Rad): number {
  if (radIsZero(a)) {
    return 0;
  }
  return radToNumber(a) > 0 ? 1 : -1;
}

const smallestPrime = (n: number): number => {
  for (let p = 2; p * p <= n; p++) {
    if (n % p === 0) {
      return p;
    }
  }
  return n;
};

/** 1/a: multiply by the conjugate in each prime of the radicands, one prime at a time. */
export function radInv(a: Rad): Rad {
  if (radIsZero(a)) {
    throw new Q.EngineError('division by zero');
  }
  let num: Rad = rat(1);
  let den: Rad = a;
  for (let guard = 0; guard < 16; guard++) {
    const q = radRational(den);
    if (q) {
      return radScale(num, Q.div(Q.frac(1), q));
    }
    const k = [...den.keys()].find(x => x > 1)!;
    const p = smallestPrime(k);
    const flip = radOf([...den].map(([r, v]) => [r, r % p === 0 ? Q.neg(v) : v] as const));
    num = radMul(num, flip);
    den = radMul(den, flip);
  }
  throw new Q.EngineError('inverse: too many radicals');
}
export const radDiv = (a: Rad, b: Rad): Rad => radMul(a, radInv(b));

/** √a when a is a rational ≥ 0 (√(5/2) = √10/2); null otherwise. */
export function radSqrt(a: Rad): Rad | null {
  const q = radRational(a);
  if (!q || q[0] < 0) {
    return null;
  }
  // √(n/d) = √(n·d)/d
  return surd(q[0] * q[1], Q.frac(1, q[1]));
}

// ---------------------------------------------------------------------------
// Exact complex numbers

export interface CEx {
  readonly re: Rad;
  readonly im: Rad;
}

export const cx = (re: Rad, im: Rad = R0): CEx => ({ re, im });
export const CX0: CEx = cx(R0);
export const CX1: CEx = cx(rat(1));
export const CXI: CEx = cx(R0, rat(1));
export const cxAdd = (a: CEx, b: CEx): CEx => cx(radAdd(a.re, b.re), radAdd(a.im, b.im));
export const cxSub = (a: CEx, b: CEx): CEx => cx(radSub(a.re, b.re), radSub(a.im, b.im));
export const cxNeg = (a: CEx): CEx => cx(radNeg(a.re), radNeg(a.im));
export const cxConj = (a: CEx): CEx => cx(a.re, radNeg(a.im));
export const cxMul = (a: CEx, b: CEx): CEx =>
  cx(
    radSub(radMul(a.re, b.re), radMul(a.im, b.im)),
    radAdd(radMul(a.re, b.im), radMul(a.im, b.re)),
  );
/** |a|², always an exact real. */
export const cxAbs2 = (a: CEx): Rad => radAdd(radMul(a.re, a.re), radMul(a.im, a.im));
export function cxDiv(a: CEx, b: CEx): CEx {
  const d = cxAbs2(b);
  const n = cxMul(a, cxConj(b));
  const inv = radInv(d);
  return cx(radMul(n.re, inv), radMul(n.im, inv));
}
export function cxPowInt(a: CEx, n: number): CEx {
  if (!Number.isInteger(n) || Math.abs(n) > 4096) {
    throw new Q.EngineError(`power ${n}`);
  }
  if (n < 0) {
    return cxDiv(CX1, cxPowInt(a, -n));
  }
  let out = CX1;
  let base = a;
  let k = n;
  while (k > 0) {
    if (k % 2 === 1) {
      out = cxMul(out, base);
    }
    base = cxMul(base, base);
    k = Math.floor(k / 2);
  }
  return out;
}
export const cxEquals = (a: CEx, b: CEx): boolean =>
  radEquals(a.re, b.re) && radEquals(a.im, b.im);
export const cxIsZero = (a: CEx): boolean => radIsZero(a.re) && radIsZero(a.im);
export const cxIsReal = (a: CEx): boolean => radIsZero(a.im);
/** Imaginaire pur: real part 0 (0 counts, as on the paper's « imaginaire pur ou nul »). */
export const cxIsImaginary = (a: CEx): boolean => radIsZero(a.re);
export const toC = (a: CEx): C => c(radToNumber(a.re), radToNumber(a.im));
export const cxReal = (r: Rad): CEx => cx(r);

/** |a| exact when |a|² is a rational, else null. */
export const cxAbs = (a: CEx): Rad | null => radSqrt(cxAbs2(a));

// ---------------------------------------------------------------------------
// Angles: rational multiples of π

/** q for the angle qπ. */
export type ArgPi = Q.Fraction;

/** The principal measure, in ]−1, 1] (that is ]−π, π]). */
export function principal(q: ArgPi): ArgPi {
  // q mod 2 into ]−1, 1]
  const two = Q.frac(2);
  let r = q;
  const n = Math.floor(Q.toNumber(Q.div(Q.add(r, Q.frac(1)), two)));
  r = Q.sub(r, Q.mul(two, Q.frac(n)));
  if (Q.compare(r, Q.frac(-1)) <= 0) {
    r = Q.add(r, two);
  }
  if (Q.compare(r, Q.frac(1)) > 0) {
    r = Q.sub(r, two);
  }
  return r;
}
/** a ≡ b modulo 2π (mod = 2) or modulo π (mod = 1). */
export function congruent(a: ArgPi, b: ArgPi, mod = 2): boolean {
  const d = Q.div(Q.sub(a, b), Q.frac(mod));
  return d[1] === 1;
}

const SQ2 = surd(2);
const SQ3 = surd(3);
const SQ6 = surd(6);
const half = (r: Rad): Rad => radScale(r, Q.frac(1, 2));
const quarter = (r: Rad): Rad => radScale(r, Q.frac(1, 4));

/** cos(kπ/12) for k = 0 … 6 (then by symmetry). */
const COS12: readonly Rad[] = [
  rat(1),
  quarter(radAdd(SQ6, SQ2)),
  half(SQ3),
  half(SQ2),
  rat(1, 2),
  quarter(radSub(SQ6, SQ2)),
  R0,
];

/** cos(kπ/12) exact, any whole k. */
export function cos12(k: number): Rad {
  const m = ((k % 24) + 24) % 24; // 0 … 23
  if (m <= 6) {
    return COS12[m]!;
  }
  if (m <= 12) {
    return radNeg(COS12[12 - m]!);
  }
  if (m <= 18) {
    return radNeg(COS12[m - 12]!);
  }
  return COS12[24 - m]!;
}
export const sin12 = (k: number): Rad => cos12(6 - k);

/** e^{iqπ} exact when q is a multiple of 1/12; null otherwise. */
export function cis(q: ArgPi): CEx | null {
  const k = Q.mul(q, Q.frac(12));
  if (k[1] !== 1) {
    return null;
  }
  return cx(cos12(k[0]), sin12(k[0]));
}

/**
 * The argument of a ≠ 0 as a multiple of π in ]−1, 1], exact when it is a
 * multiple of π/12 and |a| is exact; null otherwise (then use `carg`).
 */
export function cxArg(a: CEx): ArgPi | null {
  if (cxIsZero(a)) {
    return null;
  }
  const r = cxAbs(a);
  if (!r) {
    // The argument does not need |a|: a and r·cis(θ) point the same way.
    return argBySearch(a);
  }
  const u = cx(radDiv(a.re, r), radDiv(a.im, r));
  for (let k = -11; k <= 12; k++) {
    if (cxEquals(u, cis(Q.frac(k, 12))!)) {
      return principal(Q.frac(k, 12));
    }
  }
  return null;
}

/** Exact direction test with no modulus: a · conj(cis θ) is a positive real. */
function argBySearch(a: CEx): ArgPi | null {
  for (let k = -11; k <= 12; k++) {
    const w = cxMul(a, cxConj(cis(Q.frac(k, 12))!));
    if (radIsZero(w.im) && radSign(w.re) > 0) {
      return principal(Q.frac(k, 12));
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// Square roots, equations, nth roots

/**
 * The two δ with δ² = d (± each other), exact when they lie in the field
 * (|d| and (|d| ± Re d)/2 rational squares up to a root); null otherwise.
 * The first one has Re δ > 0, or Re δ = 0 and Im δ > 0.
 */
export function cxSqrt(d: CEx): readonly [CEx, CEx] | null {
  if (cxIsZero(d)) {
    return [CX0, CX0];
  }
  const m = cxAbs(d);
  if (!m) {
    return null;
  }
  const x = radSqrt(half(radAdd(m, d.re)));
  const y = radSqrt(half(radSub(m, d.re)));
  if (!x || !y) {
    return null;
  }
  // 2xy = Im d: the sign of y follows.
  const s = radSign(d.im);
  const yy = s < 0 ? radNeg(y) : y;
  const first = cx(x, radIsZero(x) ? y : yy);
  return [first, cxNeg(first)];
}

export interface Quadratic {
  /** b² − 4ac */
  delta: CEx;
  /** δ with δ² = Δ, or null when not exact */
  root: CEx | null;
  /** (−b − δ)/2a and (−b + δ)/2a, or null */
  roots: readonly [CEx, CEx] | null;
}

/** az² + bz + c = 0 over the field; a ≠ 0. */
export function quadratic(a: CEx, b: CEx, cc: CEx): Quadratic {
  const delta = cxSub(cxMul(b, b), cxMul(cxMul(cx(rat(4)), a), cc));
  const s = cxSqrt(delta);
  if (!s) {
    return { delta, root: null, roots: null };
  }
  const twoA = cxMul(cx(rat(2)), a);
  const mb = cxNeg(b);
  return {
    delta,
    root: s[0],
    roots: [cxDiv(cxSub(mb, s[0]), twoA), cxDiv(cxAdd(mb, s[0]), twoA)],
  };
}

/** p(z) by Horner; coefficients from the highest degree. */
export function polyEval(coefs: readonly C[], z: C): C {
  return coefs.reduce((acc, k) => cadd(cmul(acc, z), k), c(0));
}
export function polyEvalEx(coefs: readonly CEx[], z: CEx): CEx {
  return coefs.reduce((acc, k) => cxAdd(cxMul(acc, z), k), CX0);
}

/**
 * The roots of a polynomial (coefficients from the highest degree, degree
 * 1 to 6) as floats, by Durand–Kerner. Multiple roots come out repeated.
 */
export function polyRoots(coefs: readonly C[]): C[] {
  const lead = coefs[0];
  if (!lead || cabs(lead) === 0) {
    throw new Q.EngineError('leading coefficient 0');
  }
  const p = coefs.map(k => cdiv(k, lead));
  const n = p.length - 1;
  if (n < 1 || n > 6) {
    throw new Q.EngineError(`degree ${n}`);
  }
  let zs: C[] = Array.from({ length: n }, (_, k) => cpowInt(c(0.4, 0.9), k));
  for (let it = 0; it < 500; it++) {
    let moved = 0;
    zs = zs.map((z, k) => {
      let den = c(1);
      zs.forEach((w, j) => {
        if (j !== k) {
          den = cmul(den, csub(z, w));
        }
      });
      const step = cdiv(polyEval(p, z), den);
      moved = Math.max(moved, cabs(step));
      return csub(z, step);
    });
    if (moved < 1e-15) {
      break;
    }
  }
  return zs;
}

export interface NthRoot {
  /** the k of e^{i(θ + 2kπ)/n} */
  k: number;
  value: C;
  /** its argument as a multiple of π, when θ is one */
  arg: ArgPi | null;
  /** exact value when the modulus root and the angle are exact */
  exact: CEx | null;
}

/**
 * The n roots of zⁿ = a (a ≠ 0): r^{1/n} e^{i(θ + 2kπ)/n}, k = 0 … n − 1,
 * with θ the principal argument of a.
 */
export function nthRoots(a: CEx, n: number): NthRoot[] {
  if (!Number.isInteger(n) || n < 2 || n > 12) {
    throw new Q.EngineError(`nth root ${n}`);
  }
  const fa = toC(a);
  const r = Math.pow(cabs(fa), 1 / n);
  const theta = cxArg(a);
  const rExact = exactNthRootOfModulus(a, n);
  return Array.from({ length: n }, (_, k) => {
    const argK = theta ? principal(Q.div(Q.add(theta, Q.frac(2 * k)), Q.frac(n))) : null;
    const value = polar(r, (carg(fa) + 2 * k * Math.PI) / n);
    const u = argK ? cis(argK) : null;
    return {
      k,
      value,
      arg: argK,
      exact: u && rExact ? cxMul(cx(rExact), u) : null,
    };
  });
}

/** |a|^{1/n} exact when |a| is a rational whose nth root is rational (n > 2) or any rational (n = 2). */
function exactNthRootOfModulus(a: CEx, n: number): Rad | null {
  const m = cxAbs(a);
  const q = m ? radRational(m) : null;
  if (!q) {
    return null;
  }
  if (n === 2) {
    return radSqrt(fromFraction(q));
  }
  const root = (v: number): number | null => {
    const r = Math.round(Math.pow(v, 1 / n));
    return r ** n === v ? r : null;
  };
  const num = root(q[0]);
  const den = root(q[1]);
  return num !== null && den !== null ? rat(num, den) : null;
}

// ---------------------------------------------------------------------------
// Geometry with affixes (the claims of `tpl.complex_geometry`)

/** (z_C − z_A)/(z_B − z_A): the quotient every angle and ratio claim reads. */
export const ratio = (a: CEx, b: CEx, cPoint: CEx): CEx =>
  cxDiv(cxSub(cPoint, a), cxSub(b, a));

export type TriangleNature =
  | 'equilateral'
  | 'right_isosceles'
  | 'right'
  | 'isosceles'
  | 'any';

/**
 * The nature of the triangle ABC seen from A: the quotient q = (c − a)/(b − a)
 * is i or −i (rectangle isocèle en A), imaginary pure (rectangle en A), of
 * modulus 1 (isocèle en A), e^{±iπ/3} (équilatéral). Exact.
 */
export function triangleAt(a: CEx, b: CEx, cPoint: CEx): TriangleNature {
  const q = ratio(a, b, cPoint);
  const unit = radEquals(cxAbs2(q), rat(1));
  if (unit && (cxEquals(q, cis(Q.frac(1, 3))!) || cxEquals(q, cis(Q.frac(-1, 3))!))) {
    return 'equilateral';
  }
  if (cxIsImaginary(q)) {
    return unit ? 'right_isosceles' : 'right';
  }
  return unit ? 'isosceles' : 'any';
}

/** A, B, C aligned: (c − a)/(b − a) real (exact); a ≠ b. */
export const aligned = (a: CEx, b: CEx, cPoint: CEx): boolean =>
  cxIsReal(ratio(a, b, cPoint));

/** (AB) ⟂ (CD): (d − c)/(b − a) imaginary pure (exact); a ≠ b, c ≠ d. */
export const perpendicular = (a: CEx, b: CEx, cPoint: CEx, d: CEx): boolean =>
  cxIsImaginary(cxDiv(cxSub(d, cPoint), cxSub(b, a)));

/** ABCD a parallelogram: a + c = b + d. */
export const parallelogram = (a: CEx, b: CEx, cPoint: CEx, d: CEx): boolean =>
  cxEquals(cxAdd(a, cPoint), cxAdd(b, d));

export const midpoint = (a: CEx, b: CEx): CEx => cxMul(cxAdd(a, b), cx(rat(1, 2)));
