/**
 * Integrals (pack D, docs/content/D_PACK_PLAN.md): an integral is a number
 * the engine knows two ways, by the primitive the content gives (F′ = f,
 * checked by differentiating: primitive.ts) and by quadrature (adaptive
 * Simpson). A template is built only when they agree.
 *
 * Nothing here grades: src/method says what his line is. No eval: every
 * expression is the safe parser's AST.
 */
import { evaluateReal, type Node } from './expression';
import { checkPrimitive, derivativeIn } from './primitive';

type Scope = Readonly<Record<string, number>>;

/** The value of an AST, NaN where it is undefined. */
export const valueAt = (n: Node, scope: Scope): number => {
  try {
    const v = evaluateReal(n, scope);
    return Number.isFinite(v) ? v : Number.NaN;
  } catch {
    return Number.NaN;
  }
};

const close = (a: number, b: number, tol: number): boolean =>
  Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));

/**
 * ∫ₐᵇ fn by adaptive Simpson (tolerance `tol`, depth 40); a > b gives the
 * opposite. NaN when the integrand is undefined at a point it needs (a pole
 * inside, a bound outside the domain). An integrand undefined only at a
 * bound (√x at 0 is defined; sin(x)/x at 0 is not) is read just inside it.
 */
export function quad(fn: (x: number) => number, a: number, b: number, tol = 1e-12): number {
  if (!Number.isFinite(a) || !Number.isFinite(b)) {
    return Number.NaN;
  }
  if (a === b) {
    return 0;
  }
  if (a > b) {
    return -quad(fn, b, a, tol);
  }
  const eps = (b - a) * 1e-13;
  const f = (x: number): number => {
    let y = fn(x);
    if (!Number.isFinite(y) && (x === a || x === b)) {
      y = fn(x === a ? a + eps : b - eps);
    }
    return y;
  };
  const fa = f(a);
  const fb = f(b);
  const m = (a + b) / 2;
  const fm = f(m);
  if (![fa, fb, fm].every(Number.isFinite)) {
    return Number.NaN;
  }
  // The tolerance is relative to the integral's size (a first estimate).
  const scale = Math.max(1, (Math.abs(fa) + 4 * Math.abs(fm) + Math.abs(fb)) * (b - a) / 6);
  tol *= scale;
  // Split in 8 first, so a narrow bump is never missed by the first estimate.
  const parts = 8;
  const budget = { left: MAX_EVALS };
  let total = 0;
  for (let i = 0; i < parts; i++) {
    const lo = a + ((b - a) * i) / parts;
    const hi = a + ((b - a) * (i + 1)) / parts;
    const flo = f(lo);
    const fhi = f(hi);
    const fmid = f((lo + hi) / 2);
    if (![flo, fhi, fmid].every(Number.isFinite)) {
      return Number.NaN;
    }
    const whole = ((hi - lo) / 6) * (flo + 4 * fmid + fhi);
    const r = adapt(f, lo, hi, flo, fmid, fhi, whole, tol / parts, 40, budget);
    if (!Number.isFinite(r)) {
      return Number.NaN;
    }
    total += r;
  }
  return total;
}

/**
 * At most this many evaluations for one integral: past it the integral is
 * unknown (NaN), never a long freeze on a phone. A peaked integrand such as
 * x(ln x)ⁿ at n = 2¹⁴ needs a few thousand.
 */
const MAX_EVALS = 200_000;

function adapt(
  f: (x: number) => number,
  a: number,
  b: number,
  fa: number,
  fm: number,
  fb: number,
  whole: number,
  tol: number,
  depth: number,
  budget: { left: number },
): number {
  budget.left -= 2;
  if (budget.left < 0) {
    return Number.NaN;
  }
  const m = (a + b) / 2;
  const lm = (a + m) / 2;
  const rm = (m + b) / 2;
  const flm = f(lm);
  const frm = f(rm);
  if (!Number.isFinite(flm) || !Number.isFinite(frm)) {
    return Number.NaN;
  }
  const left = ((m - a) / 6) * (fa + 4 * flm + fm);
  const right = ((b - m) / 6) * (fm + 4 * frm + fb);
  const err = left + right - whole;
  // Below the rounding of the sums themselves the error is noise: halving
  // further never meets the tolerance and only multiplies the work.
  const noise = 64 * Number.EPSILON * (b - a) * (Math.abs(fa) + 4 * Math.abs(fm) + Math.abs(fb)) / 6;
  if (depth <= 0 || Math.abs(err) <= Math.max(15 * tol, noise)) {
    return left + right + err / 15;
  }
  return (
    adapt(f, a, m, fa, flm, fm, left, tol / 2, depth - 1, budget) +
    adapt(f, m, b, fm, frm, fb, right, tol / 2, depth - 1, budget)
  );
}

/** ∫ from a to b of the expression f in the letter v, the other letters in `scope`. */
export function integralOf(f: Node, v: string, a: number, b: number, scope: Scope = {}): number {
  return quad(x => valueAt(f, { ...scope, [v]: x }), a, b);
}

/** Inner points of [a, b], off round numbers. */
export function innerPoints(a: number, b: number, n = 24): number[] {
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  return Array.from({ length: n }, (_, k) => lo + ((hi - lo) * (k + 0.37)) / n);
}

export type IntegralCheck =
  | { ok: true; value: number; numeric: number }
  | { ok: false; why: 'not_primitive'; at: Scope }
  | { ok: false; why: 'too_few_points' }
  | { ok: false; why: 'undefined' }
  | { ok: false; why: 'disagree'; value: number; numeric: number };

/**
 * ∫ₐᵇ f by the primitive F: F′ = f at inner points of [a, b] (in the scope's
 * other letters), then F(b) − F(a) must equal the quadrature to 10⁻⁹.
 */
export function checkIntegral(o: {
  f: Node;
  F: Node;
  v: string;
  a: number;
  b: number;
  scope?: Scope;
}): IntegralCheck {
  const scope = o.scope ?? {};
  const pts = innerPoints(o.a, o.b).map(x => ({ ...scope, [o.v]: x }));
  const p = checkPrimitive(o.F, o.f, pts, o.v);
  if (!p.ok) {
    return 'reason' in p ? { ok: false, why: 'too_few_points' } : { ok: false, why: 'not_primitive', at: p.at };
  }
  const Fb = valueAt(o.F, { ...scope, [o.v]: o.b });
  const Fa = valueAt(o.F, { ...scope, [o.v]: o.a });
  const numeric = integralOf(o.f, o.v, o.a, o.b, scope);
  if (!Number.isFinite(Fb) || !Number.isFinite(Fa) || !Number.isFinite(numeric)) {
    return { ok: false, why: 'undefined' };
  }
  const value = Fb - Fa;
  if (!close(value, numeric, 1e-9)) {
    return { ok: false, why: 'disagree', value, numeric };
  }
  return { ok: true, value, numeric };
}

export type PartsCheck =
  | { ok: true; boundary: number; rest: number; value: number }
  | { ok: false; why: 'du' | 'v' | 'undefined' | 'disagree'; detail?: string };

/**
 * ∫ₐᵇ u·v′ = [u V]ₐᵇ − ∫ₐᵇ u′·V: u′ = du and V′ = dv by differentiating,
 * the boundary term, the rest and the whole by quadrature, which must agree.
 */
export function checkParts(o: {
  u: Node;
  dv: Node;
  du: Node;
  V: Node;
  v: string;
  a: number;
  b: number;
  scope?: Scope;
}): PartsCheck {
  const scope = o.scope ?? {};
  const pts = innerPoints(o.a, o.b).map(x => ({ ...scope, [o.v]: x }));
  if (!checkPrimitive(o.u, o.du, pts, o.v).ok) {
    return { ok: false, why: 'du' };
  }
  if (!checkPrimitive(o.V, o.dv, pts, o.v).ok) {
    return { ok: false, why: 'v' };
  }
  const at = (n: Node, x: number) => valueAt(n, { ...scope, [o.v]: x });
  const boundary = at(o.u, o.b) * at(o.V, o.b) - at(o.u, o.a) * at(o.V, o.a);
  const rest = quad(x => at(o.du, x) * at(o.V, x), o.a, o.b);
  const value = quad(x => at(o.u, x) * at(o.dv, x), o.a, o.b);
  if (![boundary, rest, value].every(Number.isFinite)) {
    return { ok: false, why: 'undefined' };
  }
  if (!close(value, boundary - rest, 1e-9)) {
    return { ok: false, why: 'disagree', detail: `${value} vs ${boundary - rest}` };
  }
  return { ok: true, boundary, rest, value };
}

export type SegmentHold = { ok: true } | { ok: false; x: number; scope: Scope };

/**
 * lower ≤ f ≤ upper (either may be null) at 401 points of [a, b], for each
 * scope of the other letters; a point where a side is undefined is skipped.
 */
export function holdsOnSegment(o: {
  f: Node;
  lower?: Node | null;
  upper?: Node | null;
  v: string;
  a: number;
  b: number;
  scopes?: readonly Scope[];
  strict?: boolean;
}): SegmentHold {
  const lo = Math.min(o.a, o.b);
  const hi = Math.max(o.a, o.b);
  const scopes = o.scopes && o.scopes.length > 0 ? o.scopes : [{}];
  for (const s of scopes) {
    for (let i = 0; i <= 400; i++) {
      const x = lo + ((hi - lo) * i) / 400;
      const sc = { ...s, [o.v]: x };
      const y = valueAt(o.f, sc);
      if (!Number.isFinite(y)) {
        continue;
      }
      const tol = 1e-12 * Math.max(1, Math.abs(y));
      if (o.lower) {
        const l = valueAt(o.lower, sc);
        if (Number.isFinite(l) && (o.strict ? !(l < y - tol) : l > y + tol)) {
          return { ok: false, x, scope: s };
        }
      }
      if (o.upper) {
        const u = valueAt(o.upper, sc);
        if (Number.isFinite(u) && (o.strict ? !(y < u - tol) : y > u + tol)) {
          return { ok: false, x, scope: s };
        }
      }
    }
  }
  return { ok: true };
}

/** The mean value of f on [a, b]: (1/(b − a)) ∫ₐᵇ f. */
export function meanValue(f: Node, v: string, a: number, b: number, scope: Scope = {}): number {
  return integralOf(f, v, a, b, scope) / (b - a);
}

/**
 * F(x) = ∫ from lower(x) to upper(x) of f(t) dt (f in the letter t, the
 * bounds in x): its value by quadrature, and its derivative by the theorem,
 * F′(x) = upper′(x) f(upper(x)) − lower′(x) f(lower(x)), the bounds
 * differentiated numerically.
 */
export function boundFunction(o: { f: Node; t: string; lower: Node; upper: Node; x?: string }) {
  const xv = o.x ?? 'x';
  const fAt = (t: number) => valueAt(o.f, { [o.t]: t });
  const bound = (n: Node, x: number) => valueAt(n, { [xv]: x });
  return {
    value: (x: number): number => quad(fAt, bound(o.lower, x), bound(o.upper, x)),
    derivative: (x: number): number => {
      const s = { [xv]: x };
      return (
        derivativeIn(o.upper, s, xv) * fAt(bound(o.upper, x)) -
        derivativeIn(o.lower, s, xv) * fAt(bound(o.lower, x))
      );
    },
  };
}
