/**
 * Numbers on a log scale (pack B2-line, `tpl.numbers`): a value is kept as
 * its sign and the natural log of its size, so a power too large for a float
 * (a²⁰²⁶ × b²⁰²⁵ with a = √5 + 2 and b = √5 − 2, about 10¹²⁷⁰ times 10⁻¹²⁷⁰)
 * is still compared exactly enough: 2026 ln a + 2025 ln b = ln a.
 *
 * Products, quotients and powers are sums of logs, with no overflow; a sum is
 * a log-sum-exp. Functions other than √ and |·| go through the float, so they
 * stay as wide as the float allows. Never shown to the student: it only
 * decides whether two sides of a line are the same number.
 */
import type { NumberSystem } from './expression/evaluate';
import { evaluateWith, realSystem } from './expression/evaluate';
import type { Node } from './expression/parse';

/** sign 0 is the number 0 (its log is −∞); NaN in `log` is «not a number». */
export interface LogNumber {
  sign: -1 | 0 | 1;
  log: number;
}

const ZERO: LogNumber = { sign: 0, log: -Infinity };
const NAN: LogNumber = { sign: 1, log: Number.NaN };

export function fromReal(v: number): LogNumber {
  if (Number.isNaN(v)) {
    return NAN;
  }
  if (v === 0) {
    return ZERO;
  }
  return { sign: v > 0 ? 1 : -1, log: Math.log(Math.abs(v)) };
}

/** The float back (±Infinity or 0 when it does not fit). */
export function toReal(n: LogNumber): number {
  return n.sign === 0 ? 0 : n.sign * Math.exp(n.log);
}

const isNaNum = (n: LogNumber): boolean => Number.isNaN(n.log);

function add(a: LogNumber, b: LogNumber): LogNumber {
  if (isNaNum(a) || isNaNum(b)) {
    return NAN;
  }
  if (a.sign === 0) {
    return b;
  }
  if (b.sign === 0) {
    return a;
  }
  const [big, small] = a.log >= b.log ? [a, b] : [b, a];
  const d = Math.exp(small.log - big.log);
  if (big.sign === small.sign) {
    return { sign: big.sign, log: big.log + Math.log1p(d) };
  }
  if (d > 1 - 1e-12) {
    // Cancelled to below the floats' own error: the number 0.
    return ZERO;
  }
  return { sign: big.sign, log: big.log + Math.log1p(-d) };
}

const neg = (a: LogNumber): LogNumber =>
  a.sign === 0 ? a : { sign: a.sign === 1 ? -1 : 1, log: a.log };

function mul(a: LogNumber, b: LogNumber): LogNumber {
  if (isNaNum(a) || isNaNum(b)) {
    return NAN;
  }
  if (a.sign === 0 || b.sign === 0) {
    return ZERO;
  }
  return { sign: (a.sign * b.sign) as 1 | -1, log: a.log + b.log };
}

function div(a: LogNumber, b: LogNumber): LogNumber {
  if (isNaNum(a) || isNaNum(b) || b.sign === 0) {
    return NAN;
  }
  if (a.sign === 0) {
    return ZERO;
  }
  return { sign: (a.sign * b.sign) as 1 | -1, log: a.log - b.log };
}

function pow(a: LogNumber, b: LogNumber): LogNumber {
  if (isNaNum(a) || isNaNum(b)) {
    return NAN;
  }
  // The exponent itself is an ordinary number (2026, −6, 1/2).
  const e0 = toReal(b);
  // exp(ln 3) is 3.0000000000000004: a whole exponent is read back whole.
  const e = Math.abs(e0 - Math.round(e0)) < 1e-9 ? Math.round(e0) : e0;
  if (!Number.isFinite(e)) {
    return NAN;
  }
  if (a.sign === 0) {
    return e > 0 ? ZERO : NAN;
  }
  if (e === 0) {
    return { sign: 1, log: 0 };
  }
  if (a.sign === -1) {
    if (!Number.isInteger(e)) {
      return NAN;
    }
    return { sign: e % 2 === 0 ? 1 : -1, log: e * a.log };
  }
  return { sign: 1, log: e * a.log };
}

/** Real numbers on a log scale (see the file's comment). */
export const logSystem: NumberSystem<LogNumber> = {
  num: n => fromReal(n.value),
  constant: name => fromReal(realSystem.constant(name)),
  unary: (op, a) => (op === '-' ? neg(a) : a),
  binary: (op, a, b) => {
    switch (op) {
      case '+':
        return add(a, b);
      case '-':
        return add(a, neg(b));
      case '*':
        return mul(a, b);
      case '/':
        return div(a, b);
      case '^':
        return pow(a, b);
    }
  },
  call: (fn, a) => {
    if (isNaNum(a)) {
      return NAN;
    }
    switch (fn) {
      case 'sqrt':
        return a.sign === -1 ? NAN : a.sign === 0 ? ZERO : { sign: 1, log: a.log / 2 };
      case 'abs':
        return a.sign === 0 ? ZERO : { sign: 1, log: a.log };
      case 'ln':
        return a.sign === 1 ? fromReal(a.log) : NAN;
      case 'exp':
        return { sign: 1, log: toReal(a) };
      default:
        return fromReal(realSystem.call(fn, toReal(a)));
    }
  },
};

/** A constant expression on a log scale; NaN log when it reads nothing. */
export function evaluateLog(
  node: Node,
  scope: Readonly<Record<string, number>> = {},
): LogNumber {
  const s: Record<string, LogNumber> = {};
  for (const [k, v] of Object.entries(scope)) {
    s[k] = fromReal(v);
  }
  try {
    return evaluateWith(node, logSystem, s);
  } catch {
    return NAN;
  }
}

/**
 * Two numbers on a log scale: 'yes' when their signs agree and their logs
 * differ by at most `relTol` (a relative error), 'no' when they surely
 * differ, 'unknown' when one does not read.
 */
export function sameOnLogScale(
  a: LogNumber,
  b: LogNumber,
  relTol = 1e-9,
): 'yes' | 'no' | 'unknown' {
  const unread = (n: LogNumber) => isNaNum(n) || (n.sign !== 0 && !Number.isFinite(n.log));
  if (unread(a) || unread(b)) {
    return 'unknown';
  }
  if (a.sign === 0 || b.sign === 0) {
    return a.sign === b.sign ? 'yes' : 'no';
  }
  if (a.sign !== b.sign) {
    return 'no';
  }
  return Math.abs(a.log - b.log) <= relTol ? 'yes' : 'no';
}
