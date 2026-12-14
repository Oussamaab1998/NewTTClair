/**
 * Trigonometry engine (pack F, docs/content/PACK_F_PLAN.md): angles as exact
 * multiples of π, principal measures, congruences, the remarkable values, the
 * other ratios from one ratio, and the solution sets of cos u = a, sin u = a,
 * tan u = a (and cos u = cos v, sin u = sin v, tan u = tan v) as families
 * «θ + k·p» with θ and p exact multiples of π.
 *
 * An angle is a `Fraction` q standing for qπ: 29π/3 is [29, 3]. Every value
 * the board shows as a fact comes from here; a float is only used to
 * recognise a multiple of π (denominators up to 360) or to compare a
 * content's exact form with the engine's value. Pure TS, no eval: expressions
 * are read by the safe parser (src/engine/expression).
 */
import { evaluateReal, parseExpression, type Node } from './expression';
import * as Q from './rational';
import { EngineError, type Fraction } from './rational';

export type TrigFn = 'cos' | 'sin' | 'tan';
export const TRIG_FNS: readonly TrigFn[] = ['cos', 'sin', 'tan'];

const EPS = 1e-9;

// ---------------------------------------------------------------------------
// Angles as multiples of π.

/** q with q·π = x, for a denominator up to `maxDen`; null when x is no such multiple. */
export function piCoef(x: number, maxDen = 360): Fraction | null {
  if (!Number.isFinite(x)) {
    return null;
  }
  const r = x / Math.PI;
  for (let d = 1; d <= maxDen; d++) {
    const n = Math.round(r * d);
    if (Math.abs(n / d - r) < EPS / d && Math.abs(n) < 1e9) {
      return Q.frac(n, d);
    }
  }
  return null;
}

/** a mod m in [0, m), for m > 0 (both multiples of π). */
export function modPi(a: Fraction, m: Fraction): Fraction {
  if (m[0] <= 0) {
    throw new EngineError('modPi: the modulus must be positive');
  }
  const t = Q.div(a, m);
  const k = Math.floor(t[0] / t[1]);
  return Q.sub(a, Q.mul(m, Q.frac(k)));
}

/** a ≡ b modulo m (multiples of π: m = [2, 1] for [2π]). */
export const congruent = (a: Fraction, b: Fraction, m: Fraction = TWO): boolean =>
  modPi(Q.sub(a, b), m)[0] === 0;

export const TWO: Fraction = [2, 1];
export const ONE: Fraction = [1, 1];

/** The principal measure: the one in ]−π, π]. */
export function principal(a: Fraction): Fraction {
  const r = modPi(a, TWO); // [0, 2)
  return Q.compare(r, ONE) > 0 ? Q.sub(r, TWO) : r;
}

/** The whole k with a = principal(a) + 2kπ. */
export const turnsOf = (a: Fraction): number => {
  const d = Q.div(Q.sub(a, principal(a)), TWO);
  return d[0] / d[1];
};

/** Degrees to a multiple of π: 135° is [3, 4]. */
export const degreesToPi = (deg: Fraction): Fraction => Q.div(deg, Q.frac(180));
/** A multiple of π to degrees: [3, 5] is 108°. */
export const piToDegrees = (q: Fraction): Fraction => Q.mul(q, Q.frac(180));

/** How an angle is written: «−3π/4», «π», «0», «29π/3». */
export function piText(q: Fraction): string {
  const [n, d] = q;
  if (n === 0) {
    return '0';
  }
  const sign = n < 0 ? '-' : '';
  const a = Math.abs(n);
  const top = a === 1 ? 'π' : `${a}π`;
  return d === 1 ? `${sign}${top}` : `${sign}${top}/${d}`;
}

/** The same in the engine's syntax: `-3*pi/4`. */
export function piExpr(q: Fraction): string {
  const [n, d] = q;
  if (n === 0) {
    return '0';
  }
  const top = n === 1 ? 'pi' : n === -1 ? '-pi' : `${n}*pi`;
  return d === 1 ? top : `${top}/${d}`;
}

// ---------------------------------------------------------------------------
// Reading numbers and angles written by the content.

function read(text: string, variables: readonly string[] = []): Node {
  const p = parseExpression(text, { variables: [...variables] });
  if (!p.ok) {
    throw new EngineError(`trig: ${text} does not read`);
  }
  return p.ast;
}

/** The value of a constant expression (`sqrt(3)/2`, `-1/2`). */
export function numberOf(text: string): number {
  let v = Number.NaN;
  try {
    v = evaluateReal(read(text));
  } catch {
    v = Number.NaN;
  }
  if (!Number.isFinite(v)) {
    throw new EngineError(`trig: ${text} is not a number`);
  }
  return v;
}

/** An angle written by the content (`29*pi/3`, `-pi/4`, `pi`): its multiple of π. */
export function angleOf(text: string): Fraction {
  const q = piCoef(numberOf(text));
  if (!q) {
    throw new EngineError(`trig: ${text} is not a multiple of π with a small denominator`);
  }
  return q;
}

// ---------------------------------------------------------------------------
// Remarkable values.

/** cos of the first-quadrant angles the books know, keyed by `n/d` of qπ. */
const COS_FIRST: Readonly<Record<string, string>> = {
  '0/1': '1',
  '1/12': '(sqrt(6)+sqrt(2))/4',
  '1/10': 'sqrt(10+2*sqrt(5))/4',
  '1/8': 'sqrt(2+sqrt(2))/2',
  '1/6': 'sqrt(3)/2',
  '1/5': '(1+sqrt(5))/4',
  '1/4': 'sqrt(2)/2',
  '3/10': 'sqrt(10-2*sqrt(5))/4',
  '1/3': '1/2',
  '3/8': 'sqrt(2-sqrt(2))/2',
  '2/5': '(sqrt(5)-1)/4',
  '5/12': '(sqrt(6)-sqrt(2))/4',
  '1/2': '0',
};

const TAN_FIRST: Readonly<Record<string, string>> = {
  '0/1': '0',
  '1/12': '2-sqrt(3)',
  '1/8': 'sqrt(2)-1',
  '1/6': 'sqrt(3)/3',
  '1/4': '1',
  '1/3': 'sqrt(3)',
  '3/8': 'sqrt(2)+1',
  '5/12': '2+sqrt(3)',
};

const key = (q: Fraction): string => `${q[0]}/${q[1]}`;

/** Negated form, with parentheses when needed. */
function negForm(f: string): string {
  if (f === '0') {
    return '0';
  }
  if (/^-[^+-]*$/.test(f)) {
    return f.slice(1);
  }
  return /[+-]/.test(f) ? `-(${f})` : `-${f}`;
}

/**
 * The exact form of cos qπ, sin qπ or tan qπ when q is a remarkable angle
 * (multiples of π/12, π/10, π/8 and π/5), in the engine's syntax; null for
 * any other angle, and for tan where it is not defined.
 */
export function exactTrig(fn: TrigFn, q: Fraction): string | null {
  if (fn === 'sin') {
    return exactTrig('cos', Q.sub(Q.frac(1, 2), q));
  }
  const r = modPi(q, TWO); // [0, 2)
  if (fn === 'tan') {
    const t = modPi(q, ONE); // [0, 1)
    if (Q.equals(t, Q.frac(1, 2))) {
      return null;
    }
    const firstHalf = Q.compare(t, Q.frac(1, 2)) < 0;
    const f = TAN_FIRST[key(firstHalf ? t : Q.sub(ONE, t))];
    return f === undefined ? null : firstHalf ? f : negForm(f);
  }
  // cos: bring r into [0, π/2] with a sign.
  let a = r;
  let sign = 1;
  if (Q.compare(a, ONE) > 0) {
    a = Q.sub(TWO, a); // cos(2π − a) = cos a
  }
  if (Q.compare(a, Q.frac(1, 2)) > 0) {
    a = Q.sub(ONE, a); // cos(π − a) = −cos a
    sign = -1;
  }
  const f = COS_FIRST[key(a)];
  if (f === undefined) {
    return null;
  }
  return sign === 1 ? f : negForm(f);
}

/** cos, sin or tan of qπ as a float (tan at π/2 + kπ: NaN). */
export function trigValue(fn: TrigFn, q: Fraction): number {
  const x = (Math.PI * q[0]) / q[1];
  if (fn === 'tan' && Q.equals(modPi(q, ONE), Q.frac(1, 2))) {
    return Number.NaN;
  }
  const v = fn === 'cos' ? Math.cos(x) : fn === 'sin' ? Math.sin(x) : Math.tan(x);
  return Math.abs(v) < 1e-15 ? 0 : v;
}

const close = (a: number, b: number, tol = 1e-12): boolean =>
  Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));

/** A content's exact form equals the value (relative 10⁻¹²). */
export function formEquals(form: string, value: number): boolean {
  try {
    return close(numberOf(form), value);
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// The other ratios from one ratio.

export interface Arc {
  /** Ends as multiples of π, open: ]π/2, π[ is from [1, 2] to [1, 1]. */
  from: Fraction;
  to: Fraction;
}

/**
 * The angle a of `on` with fn(a) = value: the content's «a ∈ ]π/2, π[ et
 * sin a = 3/5». Exactly one such a must exist in the open arc (else the
 * question is ill-posed and the content is refused). Its float value.
 */
export function angleFromRatio(fn: TrigFn, value: number, on: Arc): number {
  if (Q.compare(on.from, on.to) >= 0) {
    throw new EngineError('trig: the arc must go up');
  }
  const lo = (Math.PI * on.from[0]) / on.from[1];
  const hi = (Math.PI * on.to[0]) / on.to[1];
  const base = fn === 'cos' ? Math.acos(value) : fn === 'sin' ? Math.asin(value) : Math.atan(value);
  if (!Number.isFinite(base)) {
    throw new EngineError(`trig: no angle has ${fn} = ${value}`);
  }
  const roots = (t: number, p: number): number[] => {
    const out: number[] = [];
    for (let k = Math.ceil((lo - t) / p) - 1; t + k * p <= hi + 1e-12; k++) {
      const x = t + k * p;
      if (x > lo + 1e-12 && x < hi - 1e-12) {
        out.push(x);
      }
    }
    return out;
  };
  const found =
    fn === 'cos'
      ? [...roots(base, 2 * Math.PI), ...roots(-base, 2 * Math.PI)]
      : fn === 'sin'
      ? [...roots(base, 2 * Math.PI), ...roots(Math.PI - base, 2 * Math.PI)]
      : roots(base, Math.PI);
  const distinct = found.filter((x, i) => found.findIndex(y => Math.abs(y - x) < 1e-9) === i);
  if (distinct.length !== 1) {
    throw new EngineError(
      `trig: ${fn} a = ${value} has ${distinct.length} solutions in the arc (need exactly 1)`,
    );
  }
  return distinct[0]!;
}

// ---------------------------------------------------------------------------
// Solution sets: families θ + k·p and points.

export interface Family {
  /** θ, a multiple of π. */
  base: Fraction;
  /** p > 0, a multiple of π (2π: [2, 1]; kπ: [1, 1]; 2kπ/5: [2, 5]). */
  period: Fraction;
}

const lcmInt = (a: number, b: number): number => (a / Q.gcd(a, b)) * b;

/** The least common multiple of positive multiples of π. */
function lcmPi(ps: readonly Fraction[]): Fraction {
  // lcm(a/b, c/d) = lcm(a, c) / gcd(b, d).
  return ps.reduce((acc, p) =>
    Q.frac(lcmInt(acc[0], p[0]), Q.gcd(acc[1], p[1])),
  );
}

/**
 * A set of families as residues modulo one common period: two sets are
 * equal exactly when their residues are (sorted, distinct).
 */
export function residues(fams: readonly Family[], over?: Fraction): {
  period: Fraction;
  points: Fraction[];
} {
  if (fams.length === 0) {
    return { period: over ?? TWO, points: [] };
  }
  const P = over ?? lcmPi(fams.map(f => f.period));
  const out: Fraction[] = [];
  for (const f of fams) {
    if (f.period[0] <= 0) {
      throw new EngineError('trig: a family needs a positive period');
    }
    const n = Q.div(P, f.period);
    if (n[1] !== 1) {
      throw new EngineError('trig: the common period is not a multiple of a family period');
    }
    if (n[0] > 2000) {
      throw new EngineError('trig: the families are too fine to compare');
    }
    for (let i = 0; i < n[0]; i++) {
      const r = modPi(Q.add(f.base, Q.mul(f.period, Q.frac(i))), P);
      if (!out.some(o => Q.equals(o, r))) {
        out.push(r);
      }
    }
  }
  out.sort(Q.compare);
  return { period: P, points: out };
}

/** Two unions of families are the same set of reals. */
export function sameFamilies(a: readonly Family[], b: readonly Family[]): boolean {
  if (a.length === 0 || b.length === 0) {
    return a.length === b.length;
  }
  const P = lcmPi([...a, ...b].map(f => f.period));
  const ra = residues(a, P).points;
  const rb = residues(b, P).points;
  return ra.length === rb.length && ra.every((x, i) => Q.equals(x, rb[i]!));
}

/** The families of `b` none of `a` covers, and the converse (for the notes). */
export function familyDiff(
  have: readonly Family[],
  want: readonly Family[],
): { missing: Fraction[]; extra: Fraction[]; period: Fraction } {
  const P = lcmPi([...have, ...want].map(f => f.period));
  const h = residues(have, P).points;
  const w = residues(want, P).points;
  return {
    period: P,
    missing: w.filter(x => !h.some(y => Q.equals(x, y))),
    extra: h.filter(x => !w.some(y => Q.equals(x, y))),
  };
}

/** Simplest writing: families merged when they form a finer one (π/4 + kπ/2 for four). */
export function simplify(fams: readonly Family[]): Family[] {
  if (fams.length === 0) {
    return [];
  }
  const { period: P, points } = residues(fams);
  // Look for the smallest step s dividing P that maps the set to itself.
  const n = points.length;
  for (let parts = n; parts >= 1; parts--) {
    if (n % parts !== 0) {
      continue;
    }
    const step = Q.div(P, Q.frac(parts));
    const shifted = points.map(p => modPi(Q.add(p, step), P)).sort(Q.compare);
    if (shifted.every((x, i) => Q.equals(x, points[i]!))) {
      const per = n / parts;
      return points
        .filter(p => Q.compare(p, step) < 0)
        .slice(0, per)
        .map(p => ({ base: principalIn(p, step), period: step }));
    }
  }
  return points.map(p => ({ base: p, period: P }));
}

/** The representative of a modulo `step` closest to 0 in ]−step/2, step/2]. */
function principalIn(a: Fraction, step: Fraction): Fraction {
  const r = modPi(a, step);
  return Q.compare(Q.mul(r, TWO), step) > 0 ? Q.sub(r, step) : r;
}

/** An interval of reals with ends as multiples of π. */
export interface PiInterval {
  from: Fraction;
  to: Fraction;
  /** Closed at each end: [0, 2π[ is `closed: [true, false]`. */
  closed: readonly [boolean, boolean];
}

/** The points of the families in the interval, sorted. */
export function pointsIn(fams: readonly Family[], on: PiInterval): Fraction[] {
  const out: Fraction[] = [];
  for (const f of fams) {
    const t = Q.div(Q.sub(on.from, f.base), f.period);
    let k = Math.floor(t[0] / t[1]) - 1;
    for (let guard = 0; guard < 5000; guard++, k++) {
      const x = Q.add(f.base, Q.mul(f.period, Q.frac(k)));
      const c1 = Q.compare(x, on.from);
      const c2 = Q.compare(x, on.to);
      if (c2 > 0 || (c2 === 0 && !on.closed[1])) {
        break;
      }
      if ((c1 > 0 || (c1 === 0 && on.closed[0])) && !out.some(o => Q.equals(o, x))) {
        out.push(x);
      }
    }
  }
  return out.sort(Q.compare);
}

// ---------------------------------------------------------------------------
// Equations.

/** u = a·x + b with a rational and b a multiple of π. */
export interface Affine {
  a: Fraction;
  b: Fraction;
}

/** An argument of x read as a·x + b (`2*x+pi/3`); null when not affine with such coefficients. */
export function affineOf(text: string): Affine | null {
  let node: Node;
  try {
    node = read(text, ['x']);
  } catch {
    return null;
  }
  const at = (x: number): number => {
    try {
      return evaluateReal(node, { x });
    } catch {
      return Number.NaN;
    }
  };
  const b = at(0);
  const slope = at(1) - b;
  if (![b, slope].every(Number.isFinite)) {
    return null;
  }
  for (const x of [-2.5, 3.25, 7]) {
    if (!close(at(x), b + slope * x, 1e-10)) {
      return null;
    }
  }
  const bq = piCoef(b);
  const aq = rationalOf(slope);
  return bq && aq && aq[0] !== 0 ? { a: aq, b: bq } : null;
}

/** A float that is a fraction with a small denominator. */
export function rationalOf(v: number, maxDen = 360): Fraction | null {
  for (let d = 1; d <= maxDen; d++) {
    const n = Math.round(v * d);
    if (Math.abs(n / d - v) < EPS / d) {
      return Q.frac(n, d);
    }
  }
  return null;
}

/** The families of u for fn(u) = value, u a plain angle; null when value is not remarkable. */
export function solveForAngle(fn: TrigFn, value: number): Family[] | null {
  if (fn !== 'tan' && Math.abs(value) > 1 + 1e-12) {
    return [];
  }
  const clamped = fn === 'tan' ? value : Math.max(-1, Math.min(1, value));
  const t =
    fn === 'cos' ? Math.acos(clamped) : fn === 'sin' ? Math.asin(clamped) : Math.atan(clamped);
  const q = piCoef(t, 60);
  if (!q) {
    return null;
  }
  if (fn === 'tan') {
    return [{ base: q, period: ONE }];
  }
  const other = fn === 'cos' ? Q.neg(q) : Q.sub(ONE, q);
  const fams = [{ base: q, period: TWO }];
  if (!congruent(other, q)) {
    fams.push({ base: principal(other), period: TWO });
  }
  return fams;
}

/** u-families turned into x-families for u = a·x + b. */
function inX(fams: readonly Family[], u: Affine): Family[] {
  return fams.map(f => ({
    base: Q.div(Q.sub(f.base, u.b), u.a),
    period: Q.div(f.period, Q.frac(Math.abs(u.a[0]), u.a[1])),
  }));
}

/** a·x + b = c·x + d + k·p for every whole k: the x-family, or null when a = c. */
function linearFamily(u: Affine, v: Affine, period: Fraction): Family | null {
  const a = Q.sub(u.a, v.a);
  if (a[0] === 0) {
    return null;
  }
  return {
    base: Q.div(Q.sub(v.b, u.b), a),
    period: Q.div(period, Q.frac(Math.abs(a[0]), a[1])),
  };
}

export type TrigEquation =
  | { kind: 'value'; fn: TrigFn; u: Affine; value: number }
  | { kind: 'same'; fn: TrigFn; u: Affine; v: Affine };

const FN_CALL = /^(cos|sin|tan)\((.*)\)$/;

/** Splits «f(…)» when the outer parentheses belong to the call. */
function callOf(text: string): { fn: TrigFn; arg: string } | null {
  const m = FN_CALL.exec(text);
  if (!m) {
    return null;
  }
  const arg = m[2]!;
  let depth = 0;
  for (const ch of arg) {
    depth += ch === '(' ? 1 : ch === ')' ? -1 : 0;
    if (depth < 0) {
      return null;
    }
  }
  return depth === 0 ? { fn: m[1] as TrigFn, arg } : null;
}

/**
 * Reads the content's equation: `cos(x)=-sqrt(3)/2`, `cos(2*x+pi/3)=-1/2`,
 * `cos(4*x)=cos(pi/2-x)`, `cos(4*x)=sin(x)` (written as a cos = cos).
 */
export function readEquation(text: string): TrigEquation {
  const s = text.replace(/\s+/g, '');
  const parts = s.split('=');
  if (parts.length !== 2) {
    throw new EngineError(`trig: ${text} is not one equation`);
  }
  const [l, r] = parts as [string, string];
  const L = callOf(l);
  if (!L) {
    throw new EngineError(`trig: the left side of ${text} must be cos(…), sin(…) or tan(…)`);
  }
  const u = affineOf(L.arg);
  if (!u) {
    throw new EngineError(`trig: ${L.arg} is not a·x + b with b a multiple of π`);
  }
  const R = callOf(r);
  if (R) {
    let v = affineOf(R.arg);
    if (!v) {
      throw new EngineError(`trig: ${R.arg} is not a·x + b with b a multiple of π`);
    }
    if (R.fn === L.fn) {
      return { kind: 'same', fn: L.fn, u, v };
    }
    if (L.fn === 'tan' || R.fn === 'tan') {
      throw new EngineError(`trig: ${text} mixes tan with cos or sin`);
    }
    // cos u = sin v ⇔ cos u = cos(π/2 − v); sin u = cos v ⇔ sin u = sin(π/2 − v).
    v = { a: Q.neg(v.a), b: Q.sub(Q.frac(1, 2), v.b) };
    return { kind: 'same', fn: L.fn, u, v };
  }
  return { kind: 'value', fn: L.fn, u, value: numberOf(r) };
}

/** The solution set in ℝ, as families of x (simplified). */
export function solveEquation(eq: TrigEquation): Family[] {
  if (eq.kind === 'value') {
    const fams = solveForAngle(eq.fn, eq.value);
    if (fams === null) {
      throw new EngineError(
        `trig: ${eq.fn} u = ${eq.value} has no remarkable angle (the board solves remarkable values only)`,
      );
    }
    return simplify(inX(fams, eq.u));
  }
  const { fn, u, v } = eq;
  const out: Family[] = [];
  const push = (f: Family | null) => {
    if (f) {
      out.push(f);
    }
  };
  if (fn === 'tan') {
    push(linearFamily(u, v, ONE));
  } else if (fn === 'cos') {
    push(linearFamily(u, v, TWO));
    push(linearFamily(u, { a: Q.neg(v.a), b: Q.neg(v.b) }, TWO));
  } else {
    push(linearFamily(u, v, TWO));
    push(linearFamily(u, { a: Q.neg(v.a), b: Q.sub(ONE, v.b) }, TWO));
  }
  if (out.length === 0) {
    throw new EngineError('trig: the equation holds for every x or for none (the board does not ask it)');
  }
  return simplify(out);
}

/** The period of x ↦ fn(a·x + b): 2π/|a| (π/|a| for tan). */
export function periodOf(fn: TrigFn, a: Fraction): Fraction {
  return Q.div(fn === 'tan' ? ONE : TWO, Q.frac(Math.abs(a[0]), a[1]));
}

// ---------------------------------------------------------------------------
// Oriented angles of vectors (line.angle).

/** A vector of the exercise, possibly scaled: −u is { coef: −1, name: 'u' }. */
export interface ScaledVector {
  coef: number;
  name: string;
}

/**
 * Directions of the exercise's vectors (multiples of π, the first one at 0)
 * from the angles the paper gives: `{ "(u,v)": "pi/3", "(u,w)": "-3*pi/4" }`.
 * Every vector must be reached, and the given angles must agree.
 */
export function directionsOf(given: Readonly<Record<string, string>>): Record<string, Fraction> {
  const edges = Object.entries(given).map(([pair, value]) => {
    const m = /^\((-?)([a-z])\s*,\s*(-?)([a-z])\)$/.exec(pair.replace(/\s+/g, ''));
    if (!m) {
      throw new EngineError(`trig: ${pair} is not a pair of vectors (u,v)`);
    }
    // A minus on a vector adds π.
    const turn = (m[1] === '-' ? 1 : 0) + (m[3] === '-' ? 1 : 0);
    return { x: m[2]!, y: m[4]!, value: Q.add(angleOf(value), Q.frac(turn)) };
  });
  const dir: Record<string, Fraction> = {};
  const first = edges[0];
  if (!first) {
    throw new EngineError('trig: no angle given');
  }
  dir[first.x] = [0, 1];
  for (let pass = 0; pass < edges.length + 1; pass++) {
    for (const e of edges) {
      const dx = dir[e.x];
      const dy = dir[e.y];
      if (dx && !dy) {
        dir[e.y] = modPi(Q.add(dx, e.value), TWO);
      } else if (dy && !dx) {
        dir[e.x] = modPi(Q.sub(dy, e.value), TWO);
      } else if (dx && dy && !congruent(Q.sub(dy, dx), e.value)) {
        throw new EngineError(`trig: the given angles disagree at (${e.x},${e.y})`);
      }
    }
  }
  const names = new Set(edges.flatMap(e => [e.x, e.y]));
  for (const n of names) {
    if (!dir[n]) {
      throw new EngineError(`trig: the vector ${n} is not tied to the others`);
    }
  }
  return dir;
}

/** (αX, βY) mod 2π: dir Y − dir X, plus π when α and β have opposite signs. */
export function vectorAngle(
  dir: Readonly<Record<string, Fraction>>,
  x: ScaledVector,
  y: ScaledVector,
): Fraction {
  const dx = dir[x.name];
  const dy = dir[y.name];
  if (!dx || !dy || x.coef === 0 || y.coef === 0) {
    throw new EngineError(`trig: no angle for (${x.name}, ${y.name})`);
  }
  const flip = Math.sign(x.coef) !== Math.sign(y.coef) ? ONE : Q.frac(0);
  return modPi(Q.add(Q.sub(dy, dx), flip), TWO);
}
