/**
 * Polynomials and the trinôme (pack B2, `tpl.polynomial`,
 * docs/content/PACK_B2_PLAN.md (b) 3). Everything is exact: coefficients are
 * fractions, read from an expression by exact evaluation at whole points and
 * confirmed at others; roots are fractions or p + q√r with r square-free.
 * Nothing here is ever a float shown as a fact.
 */
import { exactValue } from './exactValue';
import { parseExpression, type Node } from './expression';
import {
  add,
  compare,
  div,
  EngineError,
  equals,
  frac,
  mul,
  neg,
  sub,
  toNumber,
  type Fraction,
} from './rational';

const ZERO = frac(0);
const ONE = frac(1);

/** Coefficients, constant first: [c, b, a] is a x² + b x + c. Trailing zeros trimmed. */
export type Poly = readonly Fraction[];

const isZero = (q: Fraction): boolean => q[0] === 0;

export function trim(p: Poly): Fraction[] {
  const out = [...p];
  while (out.length > 1 && isZero(out[out.length - 1]!)) {
    out.pop();
  }
  return out.length === 0 ? [ZERO] : out;
}

export const degreeOf = (p: Poly): number => {
  const t = trim(p);
  return t.length === 1 && isZero(t[0]!) ? -Infinity : t.length - 1;
};

export function evalPoly(p: Poly, x: Fraction): Fraction {
  let out = ZERO;
  for (let i = p.length - 1; i >= 0; i--) {
    out = add(mul(out, x), p[i]!);
  }
  return out;
}

export const evalPolyReal = (p: Poly, x: number): number =>
  p.reduceRight((acc, c) => acc * x + toNumber(c), 0);

function parseIn(expr: string | Node, variable: string): Node | null {
  if (typeof expr !== 'string') {
    return expr;
  }
  const r = parseExpression(expr.replace(/−/g, '-').replace(/[×·]/g, '*'), {
    variables: [variable],
  });
  return r.ok ? r.ast : null;
}

/**
 * The exact coefficients of an expression in `variable` (2x² − 5x − 3,
 * (x − 2)(x² + 3x − 2), 2(x − 5/4)² − 49/8), or null when it is not a
 * polynomial with rational coefficients of degree ≤ `maxDegree` (a quotient,
 * √x, √2·x). Read by Newton's divided differences at 0 … maxDegree, then
 * confirmed exactly at three other points.
 */
export function coefficientsOf(
  expr: string | Node,
  variable = 'x',
  maxDegree = 8,
): Fraction[] | null {
  const node = parseIn(expr, variable);
  if (!node) {
    return null;
  }
  try {
    const at = (x: Fraction): Fraction | null => exactValue(node, { [variable]: x });
    const xs: Fraction[] = [];
    const ys: Fraction[] = [];
    for (let i = 0; i <= maxDegree; i++) {
      const y = at(frac(i));
      if (!y) {
        return null;
      }
      xs.push(frac(i));
      ys.push(y);
    }
    // Divided differences, then the Newton form expanded.
    const dd = [...ys];
    for (let j = 1; j < dd.length; j++) {
      for (let i = dd.length - 1; i >= j; i--) {
        dd[i] = div(sub(dd[i]!, dd[i - 1]!), sub(xs[i]!, xs[i - j]!));
      }
    }
    let poly: Fraction[] = [dd[dd.length - 1]!];
    for (let k = dd.length - 2; k >= 0; k--) {
      // poly = poly × (x − xs[k]) + dd[k]
      const next: Fraction[] = Array.from({ length: poly.length + 1 }, () => ZERO);
      poly.forEach((c, i) => {
        next[i + 1] = add(next[i + 1]!, c);
        next[i] = sub(next[i]!, mul(c, xs[k]!));
      });
      next[0] = add(next[0]!, dd[k]!);
      poly = next;
    }
    const p = trim(poly);
    for (const probe of [frac(-1), frac(1, 3), frac(-7, 2), frac(maxDegree + 3)]) {
      const y = at(probe);
      if (!y || !equals(y, evalPoly(p, probe))) {
        return null;
      }
    }
    return p;
  } catch {
    return null;
  }
}

export function polyOf(expr: string | Node, variable = 'x', what = 'polynomial'): Fraction[] {
  const p = coefficientsOf(expr, variable);
  if (!p) {
    throw new EngineError(`${what}: ${typeof expr === 'string' ? expr : 'the expression'} is not a polynomial in ${variable} with rational coefficients`);
  }
  return p;
}

// ---------------------------------------------------------------------------
// Writing numbers and polynomials (engine syntax: what the parser reads back).

/** A fraction in the engine's syntax: `-1/2`, `3`. */
export const fracText = (q: Fraction): string => (q[1] === 1 ? `${q[0]}` : `${q[0]}/${q[1]}`);

/** A coefficient before a power: `2x^2`, `-x`, `x`, `1/2x` written `x/2`. */
function term(c: Fraction, power: number, v: string): string {
  const pow = power === 0 ? '' : power === 1 ? v : `${v}^${power}`;
  if (power === 0) {
    return fracText(c);
  }
  const absNum = Math.abs(c[0]);
  const sign = c[0] < 0 ? '-' : '';
  if (c[1] === 1) {
    return `${sign}${absNum === 1 ? '' : absNum}${pow}`;
  }
  return `${sign}${absNum === 1 ? '' : absNum}${pow}/${c[1]}`;
}

/** The polynomial in the engine's syntax, highest power first (`2x^2-5x-3`). */
export function polyText(p: Poly, v = 'x'): string {
  const t = trim(p);
  const parts: string[] = [];
  for (let i = t.length - 1; i >= 0; i--) {
    const c = t[i]!;
    if (isZero(c) && !(i === 0 && parts.length === 0)) {
      continue;
    }
    const s = term(c, i, v);
    parts.push(parts.length > 0 && !s.startsWith('-') ? `+${s}` : s);
  }
  return parts.join('');
}

/** x − a as written: `x-3`, `x+1/2`, `x`. */
export function linearText(a: Fraction, v = 'x'): string {
  if (isZero(a)) {
    return v;
  }
  return a[0] > 0 ? `${v}-${fracText(a)}` : `${v}+${fracText(neg(a))}`;
}

// ---------------------------------------------------------------------------
// Square roots: √q = k√r with r square-free.

/** √n for a whole n ≥ 0 as k√r (r square-free). */
function sqrtWhole(n: number): { k: number; r: number } {
  let k = 1;
  let r = n;
  for (let f = 2; f * f <= r; f++) {
    while (r % (f * f) === 0) {
      r /= f * f;
      k *= f;
    }
  }
  return { k, r };
}

/** p + q√r: r = 1 means a fraction (q is then 0). */
export interface Surd {
  p: Fraction;
  q: Fraction;
  r: number;
}

export const surdOf = (p: Fraction): Surd => ({ p, q: ZERO, r: 1 });

/** √x for a fraction x ≥ 0, as k√r / d. */
export function sqrtFraction(x: Fraction): Surd {
  if (x[0] < 0) {
    throw new EngineError('the square root of a negative number');
  }
  // √(n/d) = √(n d) / d
  const { k, r } = sqrtWhole(x[0] * x[1]);
  const q = frac(k, x[1]);
  return r === 1 ? surdOf(q) : { p: ZERO, q, r };
}

export const surdValue = (s: Surd): number => toNumber(s.p) + toNumber(s.q) * Math.sqrt(s.r);

export const isRational = (s: Surd): boolean => s.r === 1 || isZero(s.q);

/**
 * The final forms of a number, in the engine's syntax: what a line may end
 * on. A fraction: `-1/2` (and `-0,5` when the decimal is short). p + q√r:
 * `(7-sqrt(5))/2`, `7/2-sqrt(5)/2`, `2+3sqrt(5)`.
 */
export function surdForms(s: Surd): string[] {
  if (isRational(s)) {
    const p = s.p;
    const out = [fracText(p)];
    let d = p[1];
    while (d % 2 === 0) d /= 2;
    while (d % 5 === 0) d /= 5;
    if (d === 1 && p[1] !== 1) {
      out.push(String(toNumber(p)).replace('.', ','));
    }
    return out;
  }
  const root = `sqrt(${s.r})`;
  const den = (s.p[1] * s.q[1]) / gcdInt(s.p[1], s.q[1]);
  const A = (s.p[0] * den) / s.p[1];
  const B = (s.q[0] * den) / s.q[1];
  const coef = (b: number) => (Math.abs(b) === 1 ? '' : String(Math.abs(b)));
  const bPart = `${coef(B)}${root}`;
  const out: string[] = [];
  const top =
    A === 0 ? `${B < 0 ? '-' : ''}${bPart}` : `${A}${B < 0 ? '-' : '+'}${bPart}`;
  const topRev = A === 0 ? top : `${B < 0 ? '-' : ''}${bPart}${A < 0 ? '-' : '+'}${Math.abs(A)}`;
  if (den === 1) {
    out.push(top, topRev);
  } else {
    out.push(A === 0 ? `${top}/${den}` : `(${top})/${den}`);
    out.push(A === 0 ? `${top}/${den}` : `(${topRev})/${den}`);
    // p + q√r split: 7/2-sqrt(5)/2
    if (!isZero(s.p)) {
      const qAbs = frac(Math.abs(s.q[0]), s.q[1]);
      const qPart =
        qAbs[1] === 1 ? `${coef(qAbs[0])}${root}` : `${qAbs[0] === 1 ? '' : qAbs[0]}${root}/${qAbs[1]}`;
      out.push(`${fracText(s.p)}${s.q[0] < 0 ? '-' : '+'}${qPart}`);
    }
  }
  return [...new Set(out)];
}

/** How a number is shown (LaTeX): −\frac{1}{2}, \frac{7-\sqrt{5}}{2}. */
export function surdLatex(s: Surd): string {
  const f = (q: Fraction) =>
    q[1] === 1 ? `${q[0]}` : `${q[0] < 0 ? '-' : ''}\\frac{${Math.abs(q[0])}}{${q[1]}}`;
  if (isRational(s)) {
    return f(s.p);
  }
  const den = (s.p[1] * s.q[1]) / gcdInt(s.p[1], s.q[1]);
  const A = (s.p[0] * den) / s.p[1];
  const B = (s.q[0] * den) / s.q[1];
  const b = `${Math.abs(B) === 1 ? '' : Math.abs(B)}\\sqrt{${s.r}}`;
  const top = A === 0 ? `${B < 0 ? '-' : ''}${b}` : `${A}${B < 0 ? '-' : '+'}${b}`;
  return den === 1 ? top : `\\frac{${top}}{${den}}`;
}

function gcdInt(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    [x, y] = [y, x % y];
  }
  return x || 1;
}

// ---------------------------------------------------------------------------
// The trinôme a x² + b x + c.

export interface Trinomial {
  a: Fraction;
  b: Fraction;
  c: Fraction;
  /** Δ = b² − 4ac. */
  delta: Fraction;
  /** Δ′ = b′² − ac with b = 2b′ (always defined; the paper uses it when b is even). */
  reducedDelta: Fraction;
  /** The real roots, smallest first (one for a double root, none when Δ < 0). */
  roots: Surd[];
  /** a(x − α)² + β. */
  alpha: Fraction;
  beta: Fraction;
}

export function trinomialOf(p: Poly): Trinomial {
  const t = trim(p);
  if (t.length !== 3) {
    throw new EngineError(`trinôme: degree ${t.length - 1}, not 2`);
  }
  const [c, b, a] = t as [Fraction, Fraction, Fraction];
  const delta = sub(mul(b, b), mul(frac(4), mul(a, c)));
  const half = div(b, frac(2));
  const reducedDelta = sub(mul(half, half), mul(a, c));
  const twoA = mul(frac(2), a);
  let roots: Surd[] = [];
  if (delta[0] === 0) {
    roots = [surdOf(div(neg(b), twoA))];
  } else if (delta[0] > 0) {
    const s = sqrtFraction(delta);
    const p0 = div(neg(b), twoA);
    if (isRational(s)) {
      const d = div(s.p, twoA);
      roots = [surdOf(sub(p0, d)), surdOf(add(p0, d))];
    } else {
      const q = div(s.q, twoA);
      roots = [
        { p: p0, q: neg(q), r: s.r },
        { p: p0, q, r: s.r },
      ];
    }
    roots.sort((u, v) => surdValue(u) - surdValue(v));
  }
  const alpha = div(neg(b), twoA);
  const beta = neg(div(delta, mul(frac(4), a)));
  return { a, b, c, delta, reducedDelta, roots, alpha, beta };
}

/** a(x − α)² + β in the engine's syntax: `2(x-5/4)^2-49/8`. */
export function canonicalText(t: Trinomial, v = 'x'): string {
  const a = equals(t.a, ONE) ? '' : equals(t.a, frac(-1)) ? '-' : fracText(t.a);
  const sq = isZero(t.alpha) ? `${v}^2` : `(${linearText(t.alpha, v)})^2`;
  const head = a === '' || a === '-' ? `${a}${sq}` : `${a}${sq}`;
  if (isZero(t.beta)) {
    return head;
  }
  return `${head}${t.beta[0] < 0 ? '-' : '+'}${fracText(t.beta[0] < 0 ? neg(t.beta) : t.beta)}`;
}

/**
 * The factored forms a(x − x₁)(x − x₂) (or a(x − x₀)²) in the engine's
 * syntax, or [] when Δ < 0 or a root is irrational (written with √ then:
 * still a factored form, returned too).
 */
export function factoredTexts(t: Trinomial, v = 'x'): string[] {
  const a = equals(t.a, ONE) ? '' : equals(t.a, frac(-1)) ? '-' : fracText(t.a);
  const lin = (s: Surd): string => {
    if (isRational(s)) {
      return linearText(s.p, v);
    }
    const f = surdForms(s)[0]!;
    if (isZero(s.p)) {
      // x − √3, x + √3
      return f.startsWith('-') ? `${v}+${f.slice(1)}` : `${v}-${f}`;
    }
    // x − (7 − √5)/2: a fraction is one group already; 2 + 3√5 is not.
    return f.startsWith('(') ? `${v}-${f}` : `${v}-(${f})`;
  };
  if (t.roots.length === 0) {
    return [];
  }
  if (t.roots.length === 1) {
    return [`${a}(${lin(t.roots[0]!)})^2`];
  }
  const [r1, r2] = t.roots as [Surd, Surd];
  const out = [`${a}(${lin(r1)})(${lin(r2)})`, `${a}(${lin(r2)})(${lin(r1)})`];
  // With rational roots and a ≠ 1: the a taken into a factor, (2x + 1)(x − 3).
  if (isRational(r1) && isRational(r2) && !equals(t.a, ONE)) {
    for (const [u, w] of [
      [r1, r2],
      [r2, r1],
    ] as const) {
      // a(x − u) = a x − a u
      const k = polyText([neg(mul(t.a, u.p)), t.a], v);
      out.push(`(${k})(${linearText(w.p, v)})`, `(${linearText(w.p, v)})(${k})`);
    }
  }
  return [...new Set(out)];
}

// ---------------------------------------------------------------------------
// Division.

/** P = D × Q + R with deg R < deg D. */
export function dividePoly(P: Poly, D: Poly): { quotient: Fraction[]; remainder: Fraction[] } {
  const d = trim(D);
  const dd = d.length - 1;
  if (dd < 0 || (dd === 0 && isZero(d[0]!))) {
    throw new EngineError('division by the zero polynomial');
  }
  const r = [...trim(P)];
  const qLen = Math.max(r.length - dd, 1);
  const q: Fraction[] = Array.from({ length: qLen }, () => ZERO);
  for (let i = r.length - 1; i >= dd; i--) {
    const k = div(r[i]!, d[dd]!);
    q[i - dd] = k;
    for (let j = 0; j <= dd; j++) {
      r[i - dd + j] = sub(r[i - dd + j]!, mul(k, d[j]!));
    }
  }
  return { quotient: trim(q), remainder: trim(r.slice(0, Math.max(dd, 1))) };
}

/** The product of two polynomials. */
export function mulPoly(P: Poly, Q: Poly): Fraction[] {
  const out: Fraction[] = Array.from({ length: P.length + Q.length - 1 }, () => ZERO);
  P.forEach((p, i) => Q.forEach((q, j) => (out[i + j] = add(out[i + j]!, mul(p, q)))));
  return trim(out);
}

export const samePoly = (P: Poly, Q: Poly): boolean => {
  const a = trim(P);
  const b = trim(Q);
  return a.length === b.length && a.every((c, i) => equals(c, b[i]!));
};

/** Two numbers of sum s and product p: the roots of X² − sX + p. */
export const sumProductTrinomial = (s: Fraction, p: Fraction): Trinomial =>
  trinomialOf([p, neg(s), ONE]);

/** The rational roots of P (rational root theorem on the integer form), smallest first. */
export function rationalRoots(P: Poly): Fraction[] {
  const t = trim(P);
  if (t.length < 2) {
    return [];
  }
  // Clear the denominators.
  const l = t.reduce((m, c) => (m * c[1]) / gcdInt(m, c[1]), 1);
  const ints = t.map(c => (c[0] * l) / c[1]);
  // x = 0 roots.
  const out: Fraction[] = [];
  let k = 0;
  while (k < ints.length && ints[k] === 0) k++;
  if (k > 0) out.push(ZERO);
  const lead = Math.abs(ints[ints.length - 1]!);
  const last = Math.abs(ints[k]!);
  const divisors = (n: number) => {
    const ds: number[] = [];
    for (let i = 1; i <= n && i <= 10000; i++) if (n % i === 0) ds.push(i);
    return ds;
  };
  for (const pn of divisors(last)) {
    for (const qd of divisors(lead)) {
      for (const sgn of [1, -1]) {
        const x = frac(sgn * pn, qd);
        if (isZero(evalPoly(t, x)) && !out.some(y => equals(y, x))) {
          out.push(x);
        }
      }
    }
  }
  return out.sort(compare);
}
