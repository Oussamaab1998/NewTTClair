/**
 * Reciprocal functions (pack C, `tpl.reciprocal`, docs/content/C_PACK_PLAN.md):
 * f⁻¹(y) found by bisection on a monotone f, a formula of f⁻¹ checked by
 * f(g(y)) = y, and (f⁻¹)′(y) = 1/f′(f⁻¹(y)) by numbers. Content says what f⁻¹
 * is; the engine confirms it. Nothing here grades a student.
 */
import { slopeAt, type RealFn } from './curve';
import { inInterval, type Interval } from './relation';

/** The ends of I to search in: 10⁻¹² inside an open end, ±10⁶ for an infinite one. */
function bracket(I: Interval): [number, number] {
  const w = Number.isFinite(I.to - I.from) ? I.to - I.from : 1;
  const lo = Number.isFinite(I.from) ? I.from + (I.fromOpen ? 1e-12 * w : 0) : -1e6;
  const hi = Number.isFinite(I.to) ? I.to - (I.toOpen ? 1e-12 * w : 0) : 1e6;
  return [lo, hi];
}

/**
 * The x of I with f(x) = y, for f continuous and strictly monotone on I (by
 * bisection); NaN when y is not between the values at the ends.
 */
export function inverseAt(f: RealFn, I: Interval, y: number): number {
  let [lo, hi] = bracket(I);
  let flo = f(lo) - y;
  const fhi = f(hi) - y;
  if (!Number.isFinite(flo) || !Number.isFinite(fhi)) {
    return Number.NaN;
  }
  if (flo === 0) {
    return lo;
  }
  if (fhi === 0) {
    return hi;
  }
  if (Math.sign(flo) === Math.sign(fhi)) {
    return Number.NaN;
  }
  for (let i = 0; i < 300 && hi - lo > 1e-15 * Math.max(1, Math.abs(lo)); i++) {
    const mid = (lo + hi) / 2;
    const fm = f(mid) - y;
    if (!Number.isFinite(fm)) {
      return Number.NaN;
    }
    if (fm === 0) {
      return mid;
    }
    if (Math.sign(fm) === Math.sign(flo)) {
      lo = mid;
      flo = fm;
    } else {
      hi = mid;
    }
  }
  return (lo + hi) / 2;
}

/** Sample points inside J (away from its ends), for checking a formula on J. */
export function samplesIn(J: Interval, n = 30): number[] {
  const lo = Number.isFinite(J.from) ? J.from : Number.isFinite(J.to) ? J.to - 20 : -10;
  const hi = Number.isFinite(J.to) ? J.to : lo + 20;
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    out.push(lo + ((hi - lo) * (i + 0.37)) / n);
  }
  return out.filter(y => inInterval(J, y));
}

export type InverseCheck =
  | { ok: true }
  | { ok: false; y: number; why: 'not_in_I' | 'not_inverse' | 'undefined' };

/**
 * g is f⁻¹ from J onto I: for samples y of J, g(y) is in I and f(g(y)) = y
 * (relative 10⁻⁹).
 */
export function checkInverse(
  f: RealFn,
  g: RealFn,
  I: Interval,
  J: Interval,
): InverseCheck {
  for (const y of samplesIn(J)) {
    const x = g(y);
    if (!Number.isFinite(x)) {
      return { ok: false, y, why: 'undefined' };
    }
    if (!inInterval(I, x)) {
      return { ok: false, y, why: 'not_in_I' };
    }
    if (Math.abs(f(x) - y) > 1e-9 * Math.max(1, Math.abs(y))) {
      return { ok: false, y, why: 'not_inverse' };
    }
  }
  return { ok: true };
}

/** (f⁻¹)′(y) = 1/f′(f⁻¹(y)); ±Infinity where f′ = 0 (a vertical tangent of C′). */
export function inverseDerivative(f: RealFn, I: Interval, y: number): number {
  const x = inverseAt(f, I, y);
  if (!Number.isFinite(x)) {
    return Number.NaN;
  }
  const d = slopeAt(f, x);
  if (Math.abs(d) < 1e-9) {
    return Infinity;
  }
  return 1 / d;
}
