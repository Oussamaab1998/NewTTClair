/**
 * Continuous laws of the bac programme (pack M, docs/content/M_PACK_PLAN.md
 * section 2): the uniform law on [a, b] and the exponential law of parameter
 * λ > 0. Events are intervals of values (`from` ≤ X ≤ `to`, either end
 * open-ended); for these laws an end being open or closed changes nothing.
 *
 * The uniform law is exact (fractions: the overlap's length over b − a).
 * The exponential law is real: p(X ≥ t) = e^(−λt), and the engine also
 * writes each value as an expression with no letter (`exponentialText`), the
 * reference the exact lines of the board compare his lines to. Nothing here
 * reads a student's line.
 */
import {
  EngineError,
  div,
  frac,
  sub,
  type Fraction,
} from './rational';

/** An event X ∈ [from, to]; a missing end is −∞ (from) or +∞ (to). */
export interface Span<T> {
  from?: T;
  to?: T;
}

const cmp = (a: Fraction, b: Fraction): number => a[0] * b[1] - b[0] * a[1];
const maxF = (a: Fraction, b: Fraction): Fraction => (cmp(a, b) >= 0 ? a : b);
const minF = (a: Fraction, b: Fraction): Fraction => (cmp(a, b) <= 0 ? a : b);

/** p(from ≤ X ≤ to) for X uniform on [a, b]: the length inside [a, b] over b − a. */
export function uniformProbability(
  a: Fraction,
  b: Fraction,
  span: Span<Fraction>,
): Fraction {
  if (cmp(a, b) >= 0) {
    throw new EngineError('uniform law: a < b');
  }
  const lo = span.from === undefined ? a : maxF(a, span.from);
  const hi = span.to === undefined ? b : minF(b, span.to);
  if (cmp(lo, hi) >= 0) {
    return [0, 1];
  }
  return div(sub(hi, lo), sub(b, a));
}

/** The intersection of two events (an interval, possibly empty: from > to). */
export function meetSpans<T extends number | Fraction>(
  e: Span<T>,
  g: Span<T>,
  less: (x: T, y: T) => boolean,
): Span<T> {
  const from =
    e.from === undefined ? g.from : g.from === undefined ? e.from : less(e.from, g.from) ? g.from : e.from;
  const to =
    e.to === undefined ? g.to : g.to === undefined ? e.to : less(e.to, g.to) ? e.to : g.to;
  return {
    ...(from !== undefined && { from }),
    ...(to !== undefined && { to }),
  };
}

const lessF = (x: Fraction, y: Fraction): boolean => cmp(x, y) < 0;
const lessN = (x: number, y: number): boolean => x < y;

/** p(A/B) for the uniform law, exactly: p(A ∩ B), p(B), their quotient, and A ∩ B. */
export function uniformConditional(
  a: Fraction,
  b: Fraction,
  event: Span<Fraction>,
  given: Span<Fraction>,
): { inter: Fraction; given: Fraction; quotient: Fraction; meet: Span<Fraction> } {
  const meet = meetSpans(event, given, lessF);
  const pg = uniformProbability(a, b, given);
  if (pg[0] === 0) {
    throw new EngineError('uniform law: the condition has probability 0');
  }
  const inter = uniformProbability(a, b, meet);
  return { inter, given: pg, quotient: div(inter, pg), meet };
}

/** e^(−λt) for t ≥ 0, 1 for t ≤ 0: p(X ≥ t). */
export function exponentialSurvival(lambda: number, t: number): number {
  if (!(lambda > 0) || !Number.isFinite(lambda)) {
    throw new EngineError('exponential law: λ > 0');
  }
  return t <= 0 ? 1 : Math.exp(-lambda * t);
}

/** p(from ≤ X ≤ to) for X exponential of parameter λ. */
export function exponentialProbability(lambda: number, span: Span<number>): number {
  const lo = span.from === undefined ? 1 : exponentialSurvival(lambda, span.from);
  const hi = span.to === undefined ? 0 : exponentialSurvival(lambda, span.to);
  return Math.max(0, lo - hi);
}

/** p(A/B) for the exponential law. */
export function exponentialConditional(
  lambda: number,
  event: Span<number>,
  given: Span<number>,
): { inter: number; given: number; quotient: number; meet: Span<number> } {
  const meet = meetSpans(event, given, lessN);
  const pg = exponentialProbability(lambda, given);
  if (!(pg > 0)) {
    throw new EngineError('exponential law: the condition has probability 0');
  }
  const inter = exponentialProbability(lambda, meet);
  return { inter, given: pg, quotient: inter / pg, meet };
}

/**
 * λ from one known value: p(X ≥ t) = s (s strictly between 0 and 1, t > 0)
 * gives λ = −ln(s)/t.
 */
export function exponentialParameter(t: number, survival: number): number {
  if (!(t > 0) || !(survival > 0 && survival < 1)) {
    throw new EngineError('exponential law: t > 0 and 0 < p(X ≥ t) < 1');
  }
  return -Math.log(survival) / t;
}

/** The t with p(X ≥ t) = s: t = −ln(s)/λ. */
export function exponentialThreshold(lambda: number, survival: number): number {
  if (!(lambda > 0) || !(survival > 0 && survival < 1)) {
    throw new EngineError('exponential law: λ > 0 and 0 < p(X ≥ t) < 1');
  }
  return -Math.log(survival) / lambda;
}

/**
 * p(from ≤ X ≤ to) written with no letter but λ's own text (`lambda`: `0.15`
 * or the letter `λ`): `e^(-λ*3)`, `1-e^(-λ*4)`, `e^(-λ*3)-e^(-λ*5)`. The
 * engine's canonical writing, the reference an exact line is compared to.
 */
export function exponentialText(lambda: string, span: Span<string>): string {
  const L = /^[0-9.,]+$|^\u03BB$|^\(.*\)$/.test(lambda) ? lambda : `(${lambda})`;
  const surv = (t: string) => `e^(-${L}*${/^[0-9.,]+$/.test(t) ? t : `(${t})`})`;
  const from = span.from !== undefined && Number(span.from.replace(',', '.')) > 0 ? span.from : undefined;
  if (from === undefined && span.to === undefined) {
    return '1';
  }
  if (from === undefined) {
    return `1-${surv(span.to!)}`;
  }
  return span.to === undefined ? surv(from) : `${surv(from)}-${surv(span.to)}`;
}

/** A whole number or a decimal ("0,8", "2.5", "1/3") as a fraction, or null. */
export function fractionOfNumber(v: number | string): Fraction | null {
  if (typeof v === 'number') {
    if (!Number.isFinite(v)) {
      return null;
    }
    const text = String(v);
    if (/e/i.test(text)) {
      return null;
    }
    const [i, d = ''] = text.split('.');
    return frac(Number(`${i}${d}`), 10 ** d.length);
  }
  const m = /^\s*(-?\d+)(?:[.,](\d+))?\s*(?:\/\s*(\d+))?\s*$/.exec(v);
  if (!m) {
    return null;
  }
  const d = m[2] ?? '';
  const den = m[3] === undefined ? 1 : Number(m[3]);
  if (den === 0) {
    return null;
  }
  const sign = m[1]!.startsWith('-') ? -1 : 1;
  const whole = Math.abs(Number(m[1]));
  return frac(sign * (whole * 10 ** d.length + Number(d || '0')), 10 ** d.length * den);
}
