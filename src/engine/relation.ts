/**
 * Relations a student writes (docs/LIM_RELATION_LINES_PLAN.md 2.2): a claim
 * «for every x of I» (`holdsOn`), two statements with the same truth set
 * (`sameTruthSet`, the check of ⇔; ⇒ is its subset case), a relation between
 * two numbers (`numbersRelate`), and a constant α the exercise defines as
 * the one zero of g on [a, b] (`rootIn`, `sideOfRoot`).
 *
 * Every verdict is computed from the safe parser's AST, never generated
 * (CLAUDE.md hard rule 1), and every one of them can be `undetermined`: then
 * the board asks for another writing and counts nothing.
 *
 * Floats are read with their rounding error: each value carries a
 * first-order bound of it, so «equal» means «equal to the floats' own
 * error» (e^{10⁻⁹} − 10⁻⁹ − 1 is 0 to the floats, e⁻³⁰ is not), and a point
 * where an exponential underflows or overflows says nothing (e⁻ˣ > 0 is not
 * false at x = 10⁶): it is dropped.
 *
 * How it can be fooled (the counterpart of expression/README.md «Known
 * limits»; the plan's 2.4 table):
 * - A claim is checked at samples, not proved: nice points, the closed ends,
 *   points near each end, a grid of 400 (geometric toward an infinite end, out
 *   to 10⁶ and down to 10⁻⁶ from a finite one) and 24 seeded random points.
 *   The local minima of the difference on the grid are refined by golden
 *   section, so a strict relation that touches 0 between samples
 *   (x² − 2√2x + 2 > 0) is caught: `false` when the touching point is a
 *   rational where both sides read exactly (eˣ > x + 1 at 0), else
 *   `undetermined`. A claim false only on a tiny interval the grid misses,
 *   or beyond 10⁶, is reported `sampled`.
 * - Two truth sets are compared at the samples and around their boundary
 *   points (the zeros of each difference, from sign changes and from touching
 *   minima): a difference on a tiny interval away from every boundary can be
 *   missed.
 * - Numbers that differ by less than 10⁻⁹ (relative) and are not exact
 *   rationals are `undetermined`.
 */
import { toRational } from './analysis';
import { evaluateReal, toString, type Node } from './expression';
import { rng } from './expression/equivalence';
import { evaluateWith, type NumberSystem } from './expression/evaluate';
import { exactValue } from './exactValue';
import { partsOf, type Truth } from './intervals';
import { EngineError, compare, type Fraction } from './rational';

export type Rel = '=' | '<' | '≤' | '>' | '≥';

/** An interval of ℝ (an infinite end is ±Infinity, always open). */
export interface Interval {
  from: number;
  to: number;
  fromOpen: boolean;
  toOpen: boolean;
}

export const REALS: Interval = {
  from: -Infinity,
  to: Infinity,
  fromOpen: true,
  toOpen: true,
};

export interface RelationOptions {
  /** The line's variable (default x). */
  variable?: string;
  /** Points near which samples are skipped (within 10⁻³). */
  exclude?: readonly number[];
  /**
   * The exercise's constants by name (pack B1, `line.relation_const`: α the
   * zero of g, φ the golden ratio), bound at every point read.
   */
  constants?: Readonly<Record<string, number>>;
}

/**
 * The constants of the claim or ⇔ being checked: set for the time of one
 * check (`withConstants`), read by `valueAt`. The checks are synchronous.
 */
let CONSTANTS: Readonly<Record<string, readonly [number, number]>> = {};

function withConstants<T>(opts: RelationOptions, f: () => T): T {
  const before = CONSTANTS;
  CONSTANTS = Object.fromEntries(
    Object.entries(opts.constants ?? {}).map(([k, v]) => [
      k,
      [v, Math.abs(v) * 4 * EPS] as const,
    ]),
  );
  try {
    return f();
  } finally {
    CONSTANTS = before;
  }
}

/** The equality of two sides on I: the relative tolerance of exprLine's samples. */
const EQ_TOL = 1e-9;
/** How many times the floats' own error bound counts as «equal». */
const ERR_FACTOR = 16;
const EPS = 2.3e-16;
const NICE = [1, 2, -1, 0.5, 3, -2, 1.5, -0.5, 0, 4, -3, 0.25];
const GRID = 400;
const RANDOM = 24;
const MIN_POINTS = 6;
const MAX_MINIMA = 60;

// ---------------------------------------------------------------------------
// Values with their rounding error.

/** A float and a bound of its rounding error. */
type Val = readonly [v: number, e: number];

class Unreliable extends Error {}

const ok = (v: number, e: number): Val => {
  if (Number.isFinite(v) && v !== 0 && Math.abs(v) < 1e-290) {
    // A subnormal: the floats gave up.
    throw new Unreliable();
  }
  const err = e + Math.abs(v) * EPS;
  if (Number.isFinite(v) && !Number.isFinite(err)) {
    throw new Unreliable();
  }
  return [v, err];
};

const ERR: NumberSystem<Val> = {
  num: n => [n.value, Math.abs(n.value) * EPS],
  constant: name => {
    const v = name === 'pi' ? Math.PI : Math.E;
    return [v, v * EPS];
  },
  unary: (op, [a, e]) => [op === '-' ? -a : a, e],
  binary: (op, [a, ea], [b, eb]) => {
    const finite = Number.isFinite(a) && Number.isFinite(b);
    switch (op) {
      case '+':
        return ok(a + b, ea + eb);
      case '-':
        return ok(a - b, ea + eb);
      case '*': {
        const r = a * b;
        if (
          finite &&
          (!Number.isFinite(r) || (r === 0 && a !== 0 && b !== 0))
        ) {
          throw new Unreliable();
        }
        return ok(r, Math.abs(a) * eb + Math.abs(b) * ea + ea * eb);
      }
      case '/': {
        const r = a / b;
        if (
          finite &&
          b !== 0 &&
          (!Number.isFinite(r) || (r === 0 && a !== 0))
        ) {
          throw new Unreliable();
        }
        return ok(r, b === 0 ? 0 : (ea + Math.abs(r) * eb) / Math.abs(b));
      }
      case '^': {
        const r = Math.pow(a, b);
        if (
          finite &&
          !Number.isNaN(r) &&
          (!Number.isFinite(r) || (r === 0 && a !== 0))
        ) {
          throw new Unreliable();
        }
        const da = a === 0 ? 0 : Math.abs((b * r) / a) * ea;
        const db = a > 0 ? Math.abs(r * Math.log(a)) * eb : 0;
        return ok(r, da + db);
      }
    }
  },
  call: (fn, [a, e]) => {
    switch (fn) {
      case 'exp': {
        const r = Math.exp(a);
        if (Number.isFinite(a) && (r === 0 || !Number.isFinite(r))) {
          throw new Unreliable();
        }
        return ok(r, r * e);
      }
      case 'ln':
        return a > 0 ? ok(Math.log(a), e / a) : [NaN, 0];
      case 'sqrt':
        return ok(Math.sqrt(a), a > 0 ? e / (2 * Math.sqrt(a)) : e);
      case 'abs':
        return ok(Math.abs(a), e);
      case 'sin':
        return ok(Math.sin(a), e);
      case 'cos':
        return ok(Math.cos(a), e);
      case 'tan': {
        const c = Math.cos(a);
        return ok(Math.tan(a), e / (c * c));
      }
      case 'arctan':
        return ok(Math.atan(a), e / (1 + a * a));
      case 'log':
        return a > 0 ? ok(Math.log10(a), e / (a * Math.LN10)) : [NaN, 0];
      case 'floor':
        if (Math.abs(a - Math.round(a)) <= e) {
          // The floats cannot say which side of a whole number it is.
          throw new Unreliable();
        }
        return ok(Math.floor(a), 0);
    }
  },
};

/**
 * The value at x with its error bound: NaN or ±Infinity outside the domain
 * (undefined there), or null where the floats cannot say (the point is
 * dropped).
 */
function valueAt(node: Node, variable: string, x: number): Val | null {
  try {
    return evaluateWith<Val>(node, ERR, { ...CONSTANTS, [variable]: [x, 0] });
  } catch (e) {
    if (e instanceof Unreliable) {
      return null;
    }
    throw e;
  }
}

/** Two values at one point: defined, reliable, with what «equal» means there. */
interface Pair {
  l: number;
  r: number;
  /** left − right. */
  d: number;
  /** |d| at most this: equal to the floats. */
  tol: number;
}

function pairAt(
  left: Node,
  right: Node,
  variable: string,
  x: number,
  equality = false,
): Pair | null | undefined {
  const a = valueAt(left, variable, x);
  const b = valueAt(right, variable, x);
  if (a === null || b === null) {
    return null;
  }
  if (!Number.isFinite(a[0]) || !Number.isFinite(b[0])) {
    return undefined;
  }
  const err = ERR_FACTOR * (a[1] + b[1]);
  const tol = equality
    ? Math.max(err, EQ_TOL * Math.max(1, Math.abs(a[0]), Math.abs(b[0])))
    : err;
  return { l: a[0], r: b[0], d: a[0] - b[0], tol };
}

/** Does d (left − right) satisfy rel (null: equal to the floats, a strict one cannot say)? */
function satisfies(rel: Rel, d: number, tol: number): boolean | null {
  switch (rel) {
    case '=':
      return Math.abs(d) <= tol;
    case '≤':
      return d <= tol;
    case '≥':
      return d >= -tol;
    case '<':
      return d < -tol ? true : d > tol ? false : null;
    case '>':
      return d > tol ? true : d < -tol ? false : null;
  }
}

const holdsExactly = (rel: Rel, k: number): boolean =>
  rel === '='
    ? k === 0
    : rel === '<'
    ? k < 0
    : rel === '≤'
    ? k <= 0
    : rel === '>'
    ? k > 0
    : k >= 0;

// ---------------------------------------------------------------------------
// Samples.

export const inInterval = (I: Interval, x: number): boolean =>
  Number.isFinite(x) &&
  (x > I.from || (x === I.from && !I.fromOpen)) &&
  (x < I.to || (x === I.to && !I.toOpen));

/** The grid of 400 points of I, in increasing order. */
function grid(I: Interval): number[] {
  const t = (k: number, n: number) => -6 + (12 * (k + 0.5)) / n;
  const out: number[] = [];
  const a = I.from;
  const b = I.to;
  if (Number.isFinite(a) && Number.isFinite(b)) {
    for (let k = 0; k < GRID; k++) {
      out.push(a + ((b - a) * (k + 0.5)) / GRID);
    }
  } else if (Number.isFinite(a)) {
    for (let k = 0; k < GRID; k++) {
      out.push(a + 10 ** t(k, GRID));
    }
  } else if (Number.isFinite(b)) {
    for (let k = GRID - 1; k >= 0; k--) {
      out.push(b - 10 ** t(k, GRID));
    }
  } else {
    const half = GRID / 2;
    for (let k = half - 1; k >= 0; k--) {
      out.push(-(10 ** t(k, half)));
    }
    for (let k = 0; k < half; k++) {
      out.push(10 ** t(k, half));
    }
  }
  return out.filter(x => inInterval(I, x));
}

/**
 * The sample points of I, in the order a counterexample is best read: nice
 * points, the closed ends, near the ends (down to 10⁻⁶), the grid, random
 * points; and the same points sorted.
 */
function samples(
  I: Interval,
  exclude: readonly number[],
): { ordered: number[]; sorted: number[] } {
  const ordered: number[] = [];
  const push = (x: number) => {
    if (inInterval(I, x) && !exclude.some(e => Math.abs(x - e) < 1e-3)) {
      ordered.push(x);
    }
  };
  NICE.forEach(push);
  if (Number.isFinite(I.from) && !I.fromOpen) {
    push(I.from);
  }
  if (Number.isFinite(I.to) && !I.toOpen) {
    push(I.to);
  }
  for (let k = 1; k <= 6; k++) {
    if (Number.isFinite(I.from)) {
      push(I.from + 10 ** -k);
    }
    if (Number.isFinite(I.to)) {
      push(I.to - 10 ** -k);
    }
  }
  grid(I).forEach(push);
  let lo = Math.max(I.from, -10);
  let hi = Math.min(I.to, 10);
  if (!(lo < hi)) {
    lo = Number.isFinite(I.from) ? I.from : I.to - 10;
    hi = Number.isFinite(I.to) ? I.to : I.from + 10;
  }
  const next = rng(20221);
  for (let i = 0; i < RANDOM; i++) {
    push(lo + (hi - lo) * next());
  }
  const sorted = [...new Set(ordered)].sort((p, q) => p - q);
  return { ordered, sorted };
}

/** Minimizes f on [a, b] by golden section (f unimodal there). */
function goldenMin(f: (x: number) => number, a: number, b: number): number {
  const r = (Math.sqrt(5) - 1) / 2;
  let lo = a;
  let hi = b;
  let x1 = hi - r * (hi - lo);
  let x2 = lo + r * (hi - lo);
  let f1 = f(x1);
  let f2 = f(x2);
  for (let i = 0; i < 70 && hi - lo > 1e-15 * Math.max(1, Math.abs(lo)); i++) {
    if (!(f1 > f2)) {
      hi = x2;
      x2 = x1;
      f2 = f1;
      x1 = hi - r * (hi - lo);
      f1 = f(x1);
    } else {
      lo = x1;
      x1 = x2;
      f1 = f2;
      x2 = lo + r * (hi - lo);
      f2 = f(x2);
    }
  }
  return (lo + hi) / 2;
}

/** A rational near x (an exact candidate), or null. */
const rationalNear = (x: number): Fraction | null =>
  toRational(x, { maxDen: 1000, tol: 1e-9 });

const isAt = (q: Fraction, x: number): boolean =>
  Math.abs(q[0] / q[1] - x) <= 1e-12 * Math.max(1, Math.abs(x));

/** The exact comparison of left and right at a rational x, or null. */
function exactCompare(
  left: Node,
  right: Node,
  variable: string,
  q: Fraction,
): number | null {
  const l = exactValue(left, { [variable]: q });
  const r = exactValue(right, { [variable]: q });
  if (!l || !r) {
    return null;
  }
  try {
    return compare(l, r);
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// A claim for every x of I.

export type ClaimVerdict =
  /** True at every sample and at the refined minima: true on the evidence. */
  | { kind: 'sampled'; points: number }
  /** False at x (exact when x is a rational where both sides read exactly). */
  | { kind: 'false'; x: number; exact: Fraction | null }
  | { kind: 'undetermined'; reason: 'too_few_points' | 'touching'; x?: number };

/**
 * The verdicts already computed (a board judges his accepted lines again
 * with each new one): by the expressions, the relation, the interval and
 * the options. Small and bounded.
 */
const MEMO = new Map<string, unknown>();
const MEMO_MAX = 400;
function memo<T>(key: string, f: () => T): T {
  if (MEMO.has(key)) {
    return MEMO.get(key) as T;
  }
  const v = f();
  if (MEMO.size >= MEMO_MAX) {
    MEMO.delete(MEMO.keys().next().value as string);
  }
  MEMO.set(key, v);
  return v;
}
const keyOf = (I: Interval, opts: RelationOptions) =>
  `${I.from},${I.to},${I.fromOpen},${I.toOpen}|${opts.variable ?? 'x'}|${(
    opts.exclude ?? []
  ).join(',')}|${JSON.stringify(opts.constants ?? {})}`;

/**
 * Does `left rel right` hold for every x of I (where both sides are
 * defined)? For "=" this is the equality of two sides on I (relative
 * tolerance 10⁻⁹, as `checkEquivalence`).
 */
export function holdsOn(
  left: Node,
  rel: Rel,
  right: Node,
  I: Interval,
  opts: RelationOptions = {},
): ClaimVerdict {
  return memo(
    `h|${toString(left)}|${rel}|${toString(right)}|${keyOf(I, opts)}`,
    () => withConstants(opts, () => holdsOnNow(left, rel, right, I, opts)),
  );
}

function holdsOnNow(
  left: Node,
  rel: Rel,
  right: Node,
  I: Interval,
  opts: RelationOptions,
): ClaimVerdict {
  const variable = opts.variable ?? 'x';
  const exclude = opts.exclude ?? [];
  const { ordered, sorted } = samples(I, exclude);
  const pair = (x: number) => pairAt(left, right, variable, x, rel === '=');
  let checked = 0;
  let touching: number | undefined;
  /**
   * One point: holds, false (with x), or `noise`: a strict relation whose
   * two sides are equal to the floats there, with no exact reading.
   */
  const decideAt = (x: number): ClaimVerdict | 'holds' | 'noise' | 'skip' => {
    const p = pair(x);
    if (!p) {
      return 'skip';
    }
    const q = rationalNear(x);
    const sure = satisfies(rel, p.d, p.tol);
    if (sure === true) {
      return 'holds';
    }
    if (sure === false) {
      return { kind: 'false', x, exact: q !== null && isAt(q, x) ? q : null };
    }
    // Strict, and the two sides are equal to the floats: exactly, if it can
    // (the rational near x is where it touches: eˣ > x + 1 at 0).
    if (q !== null) {
      const c = exactCompare(left, right, variable, q);
      if (c !== null) {
        return holdsExactly(rel, c)
          ? 'holds'
          : { kind: 'false', x: q[0] / q[1], exact: q };
      }
    }
    return 'noise';
  };
  for (const x of ordered) {
    const v = decideAt(x);
    // A sample where the floats cannot say (2x − 1 + e⁻ˣ − (2x − 1) at x = 30)
    // proves nothing either way: only a refined minimum can touch 0 (below).
    if (v === 'skip' || v === 'noise') {
      continue;
    }
    checked++;
    if (v !== 'holds') {
      return v;
    }
  }
  if (checked < MIN_POINTS) {
    return { kind: 'undetermined', reason: 'too_few_points' };
  }
  if (rel !== '=') {
    // The margin of the relation, smallest where it may fail.
    const margin = (x: number) => {
      const p = pair(x);
      if (!p) {
        return NaN;
      }
      return rel === '<' || rel === '≤' ? -p.d : p.d;
    };
    const m = sorted.map(margin);
    /** The margin is out of the floats' noise at x (a reliable neighbour of a minimum). */
    const reliable = (x: number) => {
      const p = pair(x);
      return p !== null && p !== undefined && Math.abs(p.d) > p.tol;
    };
    let minima = 0;
    for (let i = 1; i + 1 < sorted.length && minima < MAX_MINIMA; i++) {
      const [a, b, c] = [m[i - 1]!, m[i]!, m[i + 1]!];
      if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(c)) {
        continue;
      }
      if (!(b <= a && b <= c)) {
        continue;
      }
      minima++;
      const x = goldenMin(
        t => {
          const v = margin(t);
          return Number.isFinite(v) ? v : Infinity;
        },
        sorted[i - 1]!,
        sorted[i + 1]!,
      );
      const q = rationalNear(x);
      for (const p of q ? [q[0] / q[1], x] : [x]) {
        if (!inInterval(I, p) || exclude.some(e => Math.abs(p - e) < 1e-3)) {
          continue;
        }
        const v = decideAt(p);
        if (v === 'noise') {
          // It touches 0 between reliable neighbours (x² − 2√2x + 2 at √2):
          // undetermined; in a region of noise it says nothing.
          if (reliable(sorted[i - 1]!) && reliable(sorted[i + 1]!)) {
            touching ??= p;
          }
        } else if (v !== 'holds' && v !== 'skip') {
          return v;
        }
      }
    }
  }
  return touching !== undefined
    ? { kind: 'undetermined', reason: 'touching', x: touching }
    : { kind: 'sampled', points: checked };
}

// ---------------------------------------------------------------------------
// Truth sets (⇔, ⇒).

/** A statement: sides joined by relations (`0 < x < 1`, `e^x - 1 > 0`). */
export interface Chain {
  sides: readonly Node[];
  rels: readonly Rel[];
}

/**
 * true / false at x, undefined where a side is not defined, null where the
 * floats cannot say (the point is dropped). At an equality to the floats a
 * strict relation is false.
 */
function truthAt(
  c: Chain,
  variable: string,
  x: number,
  atBoundary = false,
): boolean | undefined | null {
  let out = true;
  let noise = false;
  for (let i = 0; i < c.rels.length; i++) {
    const p = pairAt(c.sides[i]!, c.sides[i + 1]!, variable, x);
    if (p === null) {
      return null;
    }
    if (p === undefined) {
      return undefined;
    }
    const v = satisfies(c.rels[i]!, p.d, p.tol);
    if (v === false) {
      out = false;
    } else if (v === null) {
      // Equal to the floats: at a boundary point that is the equality (a
      // strict relation is false there); elsewhere the floats cannot say.
      if (atBoundary) {
        out = false;
      } else {
        noise = true;
      }
    }
  }
  return out === false ? false : noise ? null : true;
}

/**
 * A disjunction «P ou Q» (pack B1, a solution set): true where one part is
 * true; null when no part is true and the floats cannot say for one;
 * undefined when every part is undefined.
 */
function anyTruthAt(
  t: Truth,
  variable: string,
  x: number,
  atBoundary = false,
): boolean | undefined | null {
  let out: boolean | undefined | null;
  for (const c of partsOf(t)) {
    const v = truthAt(c, variable, x, atBoundary);
    if (v === true) {
      return true;
    }
    if (v === null) {
      out = null;
    } else if (v === false && out === undefined) {
      out = false;
    }
  }
  return out;
}

function anyExactTruthAt(t: Truth, variable: string, q: Fraction): boolean | null {
  let out: boolean | null = false;
  for (const c of partsOf(t)) {
    const v = exactTruthAt(c, variable, q);
    if (v === true) {
      return true;
    }
    if (v === null) {
      out = null;
    }
  }
  return out;
}

/** Exact truth at a rational point, when every side reads exactly there. */
function exactTruthAt(c: Chain, variable: string, q: Fraction): boolean | null {
  const v = c.sides.map(s => exactValue(s, { [variable]: q }));
  if (!v.every(Boolean)) {
    return null;
  }
  return c.rels.every((rel, i) => holdsExactly(rel, compare(v[i]!, v[i + 1]!)));
}

export type TruthVerdict =
  | { kind: 'same' }
  /** Opposite at every sample off the boundary: the direction was not flipped. */
  | { kind: 'complement'; x: number }
  /** They differ only at a boundary point: strict instead of large (or back); p, q: their truth there. */
  | {
      kind: 'boundary';
      x: number;
      exact: Fraction | null;
      p: boolean;
      q: boolean;
    }
  /** P ⇒ Q, not back: Q is true at x and P is not (squaring). */
  | { kind: 'subset'; x: number }
  /** Q ⇒ P, not back: P is true at x and Q is not (solutions lost). */
  | { kind: 'superset'; x: number }
  | { kind: 'different'; x: number }
  | { kind: 'undetermined' };

/** The zeros of every difference of a statement on the sorted samples: sign changes, then touching minima. */
function boundaries(
  c: Chain,
  variable: string,
  sorted: readonly number[],
): number[] {
  const out: number[] = [];
  c.rels.forEach((_, i) => {
    const at = (x: number) => pairAt(c.sides[i]!, c.sides[i + 1]!, variable, x);
    const d = (x: number) => at(x)?.d ?? NaN;
    // A difference inside the floats' noise has no sign: NaN, never a zero.
    const v = sorted.map(x => {
      const p = at(x);
      return p && Math.abs(p.d) > p.tol ? p.d : NaN;
    });
    // Sign changes between two reliable values, with only defined points
    // (in the noise, a zero itself) between them.
    let j = -1;
    let gap = false;
    for (let k = 0; k < sorted.length; k++) {
      if (!Number.isFinite(v[k]!)) {
        if (!at(sorted[k]!)) {
          gap = true;
        }
        continue;
      }
      if (j >= 0 && !gap && Math.sign(v[j]!) !== Math.sign(v[k]!)) {
        let lo = sorted[j]!;
        let hi = sorted[k]!;
        const flo = v[j]!;
        const fhi = v[k]!;
        for (
          let it = 0;
          it < 120 && hi - lo > 1e-15 * Math.max(1, Math.abs(lo));
          it++
        ) {
          const mid = (lo + hi) / 2;
          const fm = d(mid);
          if (!Number.isFinite(fm)) {
            break;
          }
          if (fm === 0) {
            lo = hi = mid;
            break;
          }
          if (Math.sign(fm) === Math.sign(flo)) {
            lo = mid;
          } else {
            hi = mid;
          }
        }
        const x = (lo + hi) / 2;
        const fx = d(x);
        // A flip where |d| does not shrink is a pole, not a zero.
        if (
          Number.isFinite(fx) &&
          Math.abs(fx) <= 1e-6 * Math.max(1, Math.abs(flo), Math.abs(fhi))
        ) {
          out.push(x);
        }
      }
      j = k;
      gap = false;
    }
    // Touching zeros: local minima of |d| that reach 0 (to the floats).
    const a = v.map(Math.abs);
    /** Defined there, and equal to the floats (a zero, or noise). */
    const noisy = (x: number) => {
      const p = at(x);
      return p !== null && p !== undefined && Math.abs(p.d) <= p.tol;
    };
    let minima = 0;
    for (let k = 1; k + 1 < sorted.length && minima < MAX_MINIMA; k++) {
      const lowest =
        (Number.isFinite(a[k]!) && a[k]! <= a[k - 1]! && a[k]! <= a[k + 1]!) ||
        (!Number.isFinite(a[k]!) && noisy(sorted[k]!));
      if (
        lowest &&
        Number.isFinite(a[k - 1]!) &&
        Number.isFinite(a[k + 1]!) &&
        Math.sign(v[k - 1]!) === Math.sign(v[k + 1]!)
      ) {
        minima++;
        const x = goldenMin(
          t => {
            const y = Math.abs(d(t));
            return Number.isFinite(y) ? y : Infinity;
          },
          sorted[k - 1]!,
          sorted[k + 1]!,
        );
        const p = at(x);
        if (
          p &&
          Math.abs(p.d) <= Math.max(p.tol, 1e-12 * Math.max(1, Math.abs(p.l)))
        ) {
          out.push(x);
        }
      }
    }
  });
  return out;
}

/**
 * Are P and Q true at the same x of D (the check of a ⇔ step)? Undefined
 * at x counts as false for that statement; points where both are undefined
 * are skipped.
 */
export function sameTruthSet(
  P: Truth,
  Q: Truth,
  D: Interval,
  opts: RelationOptions = {},
): TruthVerdict {
  const chainKey = (t: Truth) =>
    partsOf(t)
      .map(c =>
        c.sides
          .map((n, i) => `${i > 0 ? c.rels[i - 1] : ''}${toString(n)}`)
          .join(''),
      )
      .join('\u2228');
  return memo(`t|${chainKey(P)}|${chainKey(Q)}|${keyOf(D, opts)}`, () =>
    withConstants(opts, () => sameTruthSetNow(P, Q, D, opts)),
  );
}

function sameTruthSetNow(
  P: Truth,
  Q: Truth,
  D: Interval,
  opts: RelationOptions,
): TruthVerdict {
  const variable = opts.variable ?? 'x';
  const { ordered, sorted } = samples(D, opts.exclude ?? []);
  const raw = [...partsOf(P), ...partsOf(Q)].flatMap(c =>
    boundaries(c, variable, sorted),
  );
  // Each boundary point once, exact when it is a rational.
  const bounds: { x: number; exact: Fraction | null }[] = [];
  for (const b of raw) {
    const q = rationalNear(b);
    const exact =
      q !== null && Math.abs(q[0] / q[1] - b) <= 1e-7 * Math.max(1, Math.abs(b))
        ? q
        : null;
    const x = exact ? exact[0] / exact[1] : b;
    if (
      inInterval(D, x) &&
      !bounds.some(o => Math.abs(o.x - x) <= 1e-9 * Math.max(1, Math.abs(x)))
    ) {
      bounds.push({ x, exact });
    }
  }
  const near = (x: number) =>
    bounds.some(b => Math.abs(b.x - x) <= 1e-6 * Math.max(1, Math.abs(b.x)));
  type Seen = { x: number; p: boolean; q: boolean };
  const seen = (x: number, exact: Fraction | null = null): Seen | null => {
    let p: boolean | undefined | null = null;
    let q: boolean | undefined | null = null;
    if (exact) {
      p = anyExactTruthAt(P, variable, exact);
      q = anyExactTruthAt(Q, variable, exact);
    }
    const edge = exact !== null || bounds.some(b => b.x === x);
    p ??= anyTruthAt(P, variable, x, edge);
    q ??= anyTruthAt(Q, variable, x, edge);
    if (p === null || q === null || (p === undefined && q === undefined)) {
      return null;
    }
    return { x, p: p === true, q: q === true };
  };
  const off: Seen[] = [];
  for (const x of ordered) {
    const s = near(x) ? null : seen(x);
    if (s) {
      off.push(s);
    }
  }
  for (const b of bounds) {
    const h = 1e-6 * Math.max(1, Math.abs(b.x));
    for (const x of [b.x - h, b.x + h]) {
      const s = inInterval(D, x) ? seen(x) : null;
      if (s) {
        off.push(s);
      }
    }
  }
  const at: (Seen & { exact: Fraction | null })[] = [];
  for (const b of bounds) {
    const s = seen(b.x, b.exact);
    if (s) {
      at.push({ ...s, exact: b.exact });
    }
  }
  if (off.length < MIN_POINTS) {
    return { kind: 'undetermined' };
  }
  const differ = off.filter(s => s.p !== s.q);
  if (differ.length === 0) {
    const edge = at.find(s => s.p !== s.q);
    return edge
      ? { kind: 'boundary', x: edge.x, exact: edge.exact, p: edge.p, q: edge.q }
      : { kind: 'same' };
  }
  if (differ.length === off.length) {
    return { kind: 'complement', x: differ[0]!.x };
  }
  const all = [...differ, ...at.filter(s => s.p !== s.q)];
  const pNotQ = all.filter(s => s.p && !s.q);
  const qNotP = all.filter(s => s.q && !s.p);
  if (pNotQ.length === 0) {
    return { kind: 'subset', x: qNotP[0]!.x };
  }
  if (qNotP.length === 0) {
    return { kind: 'superset', x: pNotQ[0]!.x };
  }
  return { kind: 'different', x: differ[0]!.x };
}

// ---------------------------------------------------------------------------
// Numbers.

/**
 * A relation between two numbers (`e^(1,2) − 3,4 < 0`): exact when both are
 * rationals, else floats decided only when they differ by more than 10⁻⁹
 * (relative); `undetermined` otherwise.
 */
export function numbersRelate(
  a: Node,
  rel: Rel,
  b: Node,
  constants: Readonly<Record<string, number>> = {},
): boolean | 'undetermined' {
  const qa = exactValue(a);
  const qb = exactValue(b);
  if (qa && qb) {
    try {
      return holdsExactly(rel, compare(qa, qb));
    } catch {
      // Past the safe integers: the floats below.
    }
  }
  const va = realOr(a, constants);
  const vb = realOr(b, constants);
  if (!Number.isFinite(va) || !Number.isFinite(vb)) {
    return 'undetermined';
  }
  const d = va - vb;
  if (Math.abs(d) <= 1e-9 * Math.max(1, Math.abs(va), Math.abs(vb))) {
    return 'undetermined';
  }
  return satisfies(rel, d, 0) === true;
}

/** The value of a number with the constants bound (NaN when it reads none). */
function realOr(n: Node, constants: Readonly<Record<string, number>>): number {
  try {
    return evaluateReal(n, constants);
  } catch {
    return Number.NaN;
  }
}

// ---------------------------------------------------------------------------
// A constant α the exercise defines.

export interface Root {
  g: Node;
  variable: string;
  a: number;
  b: number;
  /** α, by bisection to 10⁻¹². */
  alpha: number;
  /** The sign of g at a (g has the other sign at b). */
  signAtA: 1 | -1;
}

/**
 * α, the one zero of g on [a, b]: exactly one sign change on a grid of 400,
 * no point where g is undefined and no pole, else an EngineError (content
 * that cannot reach a student).
 */
export function rootIn(
  g: Node,
  [a, b]: readonly [number, number],
  variable = 'x',
): Root {
  if (!(a < b)) {
    throw new EngineError('rootIn: the interval needs a < b');
  }
  const f = (x: number) => evaluateReal(g, { [variable]: x });
  const xs = [
    a,
    ...Array.from({ length: GRID }, (_, k) => a + ((b - a) * (k + 0.5)) / GRID),
    b,
  ];
  const v = xs.map(f);
  if (!v.every(Number.isFinite)) {
    throw new EngineError(
      'rootIn: g is not defined everywhere on the interval',
    );
  }
  if (v[0] === 0 || v[v.length - 1] === 0) {
    throw new EngineError('rootIn: g is zero at an end of the interval');
  }
  let changes = 0;
  let at = -1;
  for (let k = 1; k < xs.length; k++) {
    if (Math.sign(v[k]!) !== Math.sign(v[k - 1]!) && v[k - 1] !== 0) {
      changes++;
      at = k;
    }
  }
  if (changes !== 1) {
    throw new EngineError(
      `rootIn: g changes sign ${changes} times on the interval`,
    );
  }
  let lo = xs[at - 1]!;
  let hi = xs[at]!;
  const flo = f(lo);
  const fhi = f(hi);
  for (let i = 0; i < 200 && hi - lo > 1e-13; i++) {
    const mid = (lo + hi) / 2;
    const fm = f(mid);
    if (fm === 0) {
      lo = hi = mid;
      break;
    }
    if (Math.sign(fm) === Math.sign(flo)) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  const alpha = (lo + hi) / 2;
  const fa = f(alpha);
  // A flip where g does not shrink is a pole (1/x on [−1, 1]), not a zero.
  if (
    !Number.isFinite(fa) ||
    Math.abs(fa) > 1e-6 * Math.max(1, Math.abs(flo), Math.abs(fhi))
  ) {
    throw new EngineError(
      'rootIn: g is not defined everywhere on the interval (a pole)',
    );
  }
  return { g, variable, a, b, alpha, signAtA: v[0]! > 0 ? 1 : -1 };
}

/**
 * Where a written number c sits against α: −1 below, 1 above, 0 equal, by
 * the sign of g(c) against its sign at a (exact when g reads exactly at the
 * rational c), never by comparing floats near α.
 */
export function sideOfRoot(root: Root, c: Node): -1 | 0 | 1 | 'undetermined' {
  const cq = exactValue(c);
  const cv = cq ? cq[0] / cq[1] : evaluateReal(c);
  if (!Number.isFinite(cv)) {
    return 'undetermined';
  }
  if (cv <= root.a) {
    return -1;
  }
  if (cv >= root.b) {
    return 1;
  }
  const signed = (s: number): -1 | 0 | 1 =>
    s === 0 ? 0 : s === root.signAtA ? -1 : 1;
  if (cq) {
    const gq = exactValue(root.g, { [root.variable]: cq });
    if (gq) {
      return signed(Math.sign(gq[0]));
    }
  }
  if (Math.abs(cv - root.alpha) <= 1e-9) {
    return 'undetermined';
  }
  const gv = evaluateReal(root.g, { [root.variable]: cv });
  if (Number.isFinite(gv) && gv !== 0) {
    return signed(Math.sign(gv));
  }
  return cv < root.alpha ? -1 : 1;
}
