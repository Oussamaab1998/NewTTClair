/**
 * A system with a parameter (pack B2, `line.system`, «discuter suivant les
 * valeurs de m», docs/content/PACK_B2_PLAN.md (b) 1). Coefficients are
 * expressions in m; at a rational m the system is an ordinary one, so a
 * line is judged at several values of m (`PARAM_SAMPLES`). The values of m
 * where the system has no single solution are the real roots of D(m), a
 * polynomial: `polynomialOf` finds it exactly from its values, and
 * `rootsAreAll` confirms the content's list of roots is all of them.
 * Exact fractions only; nothing here grades.
 */
import { rref } from './linearSystem';
import {
  add,
  equals,
  frac,
  mul,
  sub,
  type Fraction,
} from './rational';

/** Values of m a line is checked at (generic: never a small whole number a book would exclude). */
export const PARAM_SAMPLES: readonly Fraction[] = [
  frac(7, 3),
  frac(-5, 2),
  frac(11, 4),
  frac(-13, 5),
  frac(17, 6),
  frac(-19, 7),
  frac(23, 9),
  frac(31, 8),
];

const ZERO = frac(0);
const isZero = (q: Fraction) => q[0] === 0;

/** p(q) for coefficients c₀ + c₁q + … */
export function evalPoly(c: readonly Fraction[], q: Fraction): Fraction {
  let s = ZERO;
  for (let i = c.length - 1; i >= 0; i--) {
    s = add(mul(s, q), c[i]!);
  }
  return s;
}

/**
 * The polynomial (degree ≤ maxDegree) whose values are f(q), found from
 * maxDegree + 1 samples and confirmed at two more; null when f is not one
 * (or does not evaluate at a sample). Trailing zero coefficients dropped.
 */
export function polynomialOf(
  f: (q: Fraction) => Fraction | null,
  maxDegree = 4,
): Fraction[] | null {
  const pts = PARAM_SAMPLES.slice(0, maxDegree + 3);
  const vals: Fraction[] = [];
  for (const q of pts) {
    const v = f(q);
    if (!v) {
      return null;
    }
    vals.push(v);
  }
  const n = maxDegree + 1;
  const rows = pts.slice(0, n).map((q, i) => {
    const r: Fraction[] = [];
    let p = frac(1);
    for (let k = 0; k < n; k++) {
      r.push(p);
      p = mul(p, q);
    }
    return [...r, vals[i]!];
  });
  const { rows: m, pivots } = rref(rows);
  if (pivots.length !== n) {
    return null;
  }
  const c = pivots.map((_, i) => m[i]![n]!);
  for (let i = n; i < pts.length; i++) {
    if (!equals(evalPoly(c, pts[i]!), vals[i]!)) {
      return null;
    }
  }
  while (c.length > 0 && isZero(c[c.length - 1]!)) {
    c.pop();
  }
  return c;
}

/** p / (q − r) when r is a root (synthetic division); null otherwise. */
function deflate(c: readonly Fraction[], r: Fraction): Fraction[] | null {
  if (c.length === 0 || !isZero(evalPoly(c, r))) {
    return null;
  }
  const out: Fraction[] = new Array<Fraction>(c.length - 1);
  let carry = ZERO;
  for (let i = c.length - 1; i >= 1; i--) {
    carry = add(mul(carry, r), c[i]!);
    out[i - 1] = carry;
  }
  return out;
}

/**
 * Are `roots` (distinct) exactly the real roots of the polynomial? Each is
 * a root (with its multiplicity divided out), and what is left has no real
 * root: a non-zero number, or a trinôme with Δ < 0. Null when what is left
 * is of degree 3 or more (not decided here: the content is refused).
 */
export function rootsAreAll(c: readonly Fraction[], roots: readonly Fraction[]): boolean | null {
  if (c.length === 0) {
    return false;
  }
  let p: Fraction[] = [...c];
  for (const r of roots) {
    let d = deflate(p, r);
    if (!d) {
      return false;
    }
    // A double root: divide it out fully.
    while (d) {
      p = d;
      d = deflate(p, r);
    }
  }
  if (p.length <= 1) {
    return true;
  }
  if (p.length === 2) {
    return false;
  }
  if (p.length === 3) {
    const [c0, c1, c2] = p as [Fraction, Fraction, Fraction];
    const delta = sub(mul(c1, c1), mul(frac(4), mul(c2, c0)));
    return delta[0] < 0;
  }
  return null;
}

/** The value of m written at a sample (for messages): `7/3`. */
export const sampleText = (q: Fraction): string =>
  q[1] === 1 ? String(q[0]) : `${q[0]}/${q[1]}`;

