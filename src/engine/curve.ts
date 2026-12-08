/**
 * Reading a curve (pack C, docs/content/C_PACK_PLAN.md): what a student reads
 * on the drawn curve of a function whose formula the engine knows (an annex
 * curve, a table): its values, its slopes, the number of solutions of
 * f(x) = m, its range on an interval, its sign, its direction, an inflection.
 *
 * Everything here is numbers on a dense grid, refined where it matters (a
 * root where the sign changes, a tangency where |f − m| has a minimum close
 * to 0). Content picks nice curves (the exam does), so a refined value is
 * the value; a case the grid cannot settle is reported, never guessed.
 * Nothing here grades a student: the templates (src/method/templatesCurve.ts)
 * compare his lines with these values.
 */
import { evaluateReal, type Node } from './expression';
import { inInterval, type Interval } from './relation';

export type RealFn = (x: number) => number;

/** A function's value, NaN where it is not defined (never a throw). */
export function fnOf(
  ast: Node,
  variable = 'x',
  scope: Readonly<Record<string, number>> = {},
): RealFn {
  return x => {
    try {
      const v = evaluateReal(ast, { ...scope, [variable]: x });
      return Number.isFinite(v) ? v : Number.NaN;
    } catch {
      return Number.NaN;
    }
  };
}

export interface Piece {
  f: RealFn;
  on: Interval;
}

/** A function defined in pieces: the value of the first piece whose interval holds x. */
export function pieceFn(pieces: readonly Piece[]): RealFn {
  return x => {
    const p = pieces.find(q => inInterval(q.on, x));
    return p ? p.f(x) : Number.NaN;
  };
}

// ---------------------------------------------------------------------------
// The grid.

const FAR = 1e6;

/**
 * Points of I for reading: a uniform grid on the bounded part (50 units from
 * a finite end into an infinite side), geometric points out to 10⁶ on an
 * infinite side, and points closing in on each open end (10⁻² to 10⁻⁸ of
 * the width). A closed end is a point of the grid.
 */
export function gridOn(I: Interval, n = 2400): number[] {
  const lo = Number.isFinite(I.from) ? I.from : Number.isFinite(I.to) ? I.to - 50 : -50;
  const hi = Number.isFinite(I.to) ? I.to : Number.isFinite(I.from) ? I.from + 50 : 50;
  const width = hi - lo;
  const out: number[] = [];
  for (let i = 1; i < n; i++) {
    out.push(lo + (width * i) / n);
  }
  const geo = (from: number, sign: 1 | -1) => {
    for (let k = 0; k <= 40; k++) {
      out.push(from + sign * width * 10 ** ((k / 40) * Math.log10(FAR / width)));
    }
  };
  if (!Number.isFinite(I.from)) {
    geo(lo, -1);
  }
  if (!Number.isFinite(I.to)) {
    geo(hi, 1);
  }
  for (let k = 2; k <= 8; k++) {
    if (Number.isFinite(I.from)) {
      out.push(lo + width * 10 ** -k);
    }
    if (Number.isFinite(I.to)) {
      out.push(hi - width * 10 ** -k);
    }
  }
  if (Number.isFinite(I.from) && !I.fromOpen) {
    out.push(lo);
  }
  if (Number.isFinite(I.to) && !I.toOpen) {
    out.push(hi);
  }
  return [...new Set(out)].filter(x => inInterval(I, x)).sort((a, b) => a - b);
}

/** The x of the smallest value of h on [a, b] (golden section; h has one dip there). */
function argMin(h: RealFn, a: number, b: number): number {
  const r = (Math.sqrt(5) - 1) / 2;
  let x1 = b - r * (b - a);
  let x2 = a + r * (b - a);
  let f1 = h(x1);
  let f2 = h(x2);
  for (let i = 0; i < 120 && b - a > 1e-15 * Math.max(1, Math.abs(a)); i++) {
    if (f1 <= f2) {
      b = x2;
      x2 = x1;
      f2 = f1;
      x1 = b - r * (b - a);
      f1 = h(x1);
    } else {
      a = x1;
      x1 = x2;
      f1 = f2;
      x2 = a + r * (b - a);
      f2 = h(x2);
    }
  }
  return f1 <= f2 ? x1 : x2;
}

// ---------------------------------------------------------------------------
// Solutions of f(x) = m.

/** f(x) = m on a whole interval: infinitely many solutions. */
export const INFINITELY_MANY = Infinity;

/**
 * How many solutions f(x) = m has on I, f continuous on I: a sign change of
 * f − m between two grid points is one root; a grid point where f = m is one
 * root; a dip of |f − m| that a refined search brings to 0 is a tangency
 * root. Infinity when f = m on a stretch of the grid.
 */
export function countSolutions(f: RealFn, m: number, I: Interval): number {
  const xs = gridOn(I);
  const scale = Math.max(1, Math.abs(m));
  const tiny = 1e-12 * scale;
  const touch = 1e-9 * scale;
  const g = xs.map(x => f(x) - m);
  let roots = 0;
  let prevSign = 0;
  let zeroRun = 0;
  for (let i = 0; i < g.length; i++) {
    const v = g[i]!;
    if (!Number.isFinite(v)) {
      prevSign = 0;
      zeroRun = 0;
      continue;
    }
    if (Math.abs(v) <= tiny) {
      zeroRun++;
      if (zeroRun === 1) {
        roots++;
      }
      if (zeroRun > 3) {
        return INFINITELY_MANY;
      }
      continue;
    }
    const s = Math.sign(v);
    if (zeroRun === 0 && prevSign !== 0 && s !== prevSign) {
      roots++;
    }
    zeroRun = 0;
    prevSign = s;
    // A tangency: |f − m| dips between its neighbours, all on one side.
    const a = g[i - 1];
    const b = g[i + 1];
    if (
      a !== undefined &&
      b !== undefined &&
      Number.isFinite(a) &&
      Number.isFinite(b) &&
      Math.sign(a) === s &&
      Math.sign(b) === s &&
      Math.abs(v) < Math.abs(a) &&
      Math.abs(v) <= Math.abs(b)
    ) {
      const h = (x: number) => Math.abs(f(x) - m);
      const x0 = argMin(h, xs[i - 1]!, xs[i + 1]!);
      if (h(x0) <= touch) {
        roots++;
      }
    }
  }
  return roots;
}

/** One case of m in a graphical discussion: below c, at c, between c₁ and c₂, above c. */
export type MCase =
  | { below: number }
  | { at: number }
  | { between: readonly [number, number] }
  | { above: number };

/** The values of m a case is read at: 5 inside an open range, the value itself at a point. */
export function caseValues(c: MCase): number[] {
  if ('at' in c) {
    return [c.at];
  }
  if ('between' in c) {
    const [a, b] = c.between;
    return [0.03, 0.25, 0.5, 0.75, 0.97].map(t => a + (b - a) * t);
  }
  const s = 'below' in c ? -1 : 1;
  const e = 'below' in c ? c.below : c.above;
  return [0.01, 0.1, 1, 10, 1000].map(d => e + s * d);
}

/**
 * The number of solutions of f(x) = m for every m of a case, on the union of
 * the intervals (the pieces where f is continuous); null when the count
 * changes inside the case (the content's cases are not the curve's).
 */
export function countForCase(
  f: RealFn,
  domain: readonly Interval[],
  c: MCase,
): number | null {
  const counts = caseValues(c).map(m =>
    domain.reduce((sum, I) => sum + countSolutions(f, m, I), 0),
  );
  return counts.every(n => n === counts[0]) ? counts[0]! : null;
}

// ---------------------------------------------------------------------------
// Range, sign, direction.

/**
 * The inf and the sup of f on I: the grid's extremes refined between their
 * neighbours; ±Infinity when f passes ±10⁵ on the grid (a pole, an infinite
 * end).
 */
export function rangeOn(f: RealFn, I: Interval): { inf: number; sup: number } {
  const xs = gridOn(I);
  const vs = xs.map(f);
  let iMin = -1;
  let iMax = -1;
  vs.forEach((v, i) => {
    if (!Number.isFinite(v)) {
      return;
    }
    if (iMin < 0 || v < vs[iMin]!) {
      iMin = i;
    }
    if (iMax < 0 || v > vs[iMax]!) {
      iMax = i;
    }
  });
  if (iMin < 0) {
    return { inf: Number.NaN, sup: Number.NaN };
  }
  const refine = (i: number, sign: 1 | -1): number => {
    const v = vs[i]!;
    if (Math.abs(v) > 1e5) {
      return sign * -Infinity;
    }
    const a = xs[i - 1];
    const b = xs[i + 1];
    if (a === undefined || b === undefined) {
      return v;
    }
    const x0 = argMin(x => sign * f(x), a, b);
    const w = f(x0);
    return Number.isFinite(w) && sign * w < sign * v ? w : v;
  };
  let inf = refine(iMin, 1);
  let sup = refine(iMax, -1);
  // An end where f keeps going (ln x at 0⁺, x at +∞): the grid stops at
  // 10⁻⁸ or 10⁶, the function does not.
  for (const side of ['from', 'to'] as const) {
    const t = endTrend(f, I, side);
    if (t === -Infinity) {
      inf = -Infinity;
    }
    if (t === Infinity) {
      sup = Infinity;
    }
  }
  return { inf, sup };
}

/**
 * ±Infinity when f diverges at an open (or infinite) end of I: its values
 * at three points closing in on the end move one way, and the steps do not
 * shrink (ln x at 0⁺ grows by the same step per factor 100; 2 − 1/x at +∞
 * moves by steps that shrink a hundredfold). Null otherwise.
 */
function endTrend(f: RealFn, I: Interval, side: 'from' | 'to'): number | null {
  const e = I[side];
  const open = side === 'from' ? I.fromOpen : I.toOpen;
  if (Number.isFinite(e) && !open) {
    return null;
  }
  const s = side === 'from' ? 1 : -1;
  const xs = Number.isFinite(e)
    ? [1e-4, 1e-6, 1e-8].map(d => e + s * d * Math.max(1, Math.abs(e)))
    : [1e4, 1e5, 1e6].map(d => -s * d);
  const [a, b, c] = xs.map(f) as [number, number, number];
  if (![a, b, c].every(Number.isFinite)) {
    return null;
  }
  const d1 = b - a;
  const d2 = c - b;
  if (Math.sign(d1) !== Math.sign(d2) || d1 === 0 || Math.abs(d2) < 0.5 * Math.abs(d1)) {
    return null;
  }
  return Math.abs(c) > 10 ? Math.sign(d2) * Infinity : null;
}

/** Points of I away from its ends (10⁻⁶ of the width), where a sign or a direction is read. */
const inner = (I: Interval): number[] => {
  const xs = gridOn(I);
  const w = Number.isFinite(I.to - I.from) ? I.to - I.from : 1;
  return xs.filter(
    x =>
      (!Number.isFinite(I.from) || x - I.from > 1e-6 * w) &&
      (!Number.isFinite(I.to) || I.to - x > 1e-6 * w),
  );
};

/**
 * Is f of one strict sign on the inside of I? The first point where it is
 * not, or null. A point where f is not defined is a failure too.
 */
export function signBreak(f: RealFn, I: Interval, sign: 1 | -1): number | null {
  for (const x of inner(I)) {
    const v = f(x);
    if (!Number.isFinite(v) || Math.sign(v) !== sign) {
      return x;
    }
  }
  return null;
}

/**
 * Is f strictly monotone on I in that direction (on the grid, allowing a
 * flat step at the floats' noise only)? The first x where it is not, or null.
 */
export function monotoneBreak(f: RealFn, I: Interval, dir: 1 | -1): number | null {
  const xs = gridOn(I);
  let prev: number | null = null;
  let px = Number.NaN;
  let rises = 0;
  for (const x of xs) {
    const v = f(x);
    if (!Number.isFinite(v)) {
      return x;
    }
    if (prev !== null) {
      const d = dir * (v - prev);
      const noise = 1e-12 * Math.max(1, Math.abs(v));
      if (d < -noise) {
        return px;
      }
      if (d > noise) {
        rises++;
      }
    }
    prev = v;
    px = x;
  }
  return rises > 0 ? null : xs[0] ?? null;
}

// ---------------------------------------------------------------------------
// Slopes.

/**
 * The slope of f at a from one side (`+`: (f(a + h) − f(a))/h as h → 0⁺), by
 * a second-order one-sided difference; ±Infinity past 10⁶ (a vertical
 * half-tangent); NaN when f is not defined at a or beside it.
 */
export function oneSidedSlope(f: RealFn, a: number, side: '+' | '-'): number {
  const s = side === '+' ? 1 : -1;
  const fa = f(a);
  if (!Number.isFinite(fa)) {
    return Number.NaN;
  }
  const rate = (h: number) => {
    const f1 = f(a + s * h);
    const f2 = f(a + 2 * s * h);
    return (s * (-3 * fa + 4 * f1 - f2)) / (2 * h);
  };
  const r1 = rate(1e-5 * Math.max(1, Math.abs(a)));
  const r2 = rate(1e-7 * Math.max(1, Math.abs(a)));
  if (!Number.isFinite(r1) || !Number.isFinite(r2)) {
    return Number.NaN;
  }
  // A rate that keeps growing as h shrinks: a vertical half-tangent.
  if (Math.abs(r2) > 1e3 && Math.abs(r2) > 5 * Math.abs(r1)) {
    return Math.sign(r2) * Infinity;
  }
  return Math.abs(r1) > 1e6 ? Math.sign(r1) * Infinity : r1;
}

/** f′(x) by the central difference. */
export function slopeAt(f: RealFn, x: number): number {
  const h = 1e-5 * Math.max(1, Math.abs(x));
  return (f(x + h) - f(x - h)) / (2 * h);
}

/** f″(x) by the central difference. */
export function secondAt(f: RealFn, x: number): number {
  const h = 1e-4 * Math.max(1, Math.abs(x));
  return (f(x + h) - 2 * f(x) + f(x - h)) / (h * h);
}

/**
 * An inflection at a read on f″ (given as a function): f″(a) = 0 and f″
 * changes sign at a (checked 10⁻³ and 10⁻² away on each side). With `tangent`
 * instead (the curve crosses its tangent at a): f − T changes sign at a.
 */
export function signChangesAt(g: RealFn, a: number): boolean {
  const scale = Math.max(1, Math.abs(a));
  const at = g(a);
  if (!Number.isFinite(at) || Math.abs(at) > 1e-7) {
    return false;
  }
  return [1e-3, 1e-2].every(d => {
    const l = g(a - d * scale);
    const r = g(a + d * scale);
    return Number.isFinite(l) && Number.isFinite(r) && l * r < 0;
  });
}
