/**
 * The exact value of an expression at a rational point, with the few
 * identities a student's line meets there (docs/LIM_RELATION_LINES_PLAN.md
 * 2.2): e⁰ = 1, ln 1 = 0, ln e = 1, √(p²/q²) = p/q, |q|, sin 0 = 0,
 * cos 0 = 1, tan 0 = 0, 1ᵇ = 1. Anything else that is not a rational
 * (e, ln 2, √2, π) is `null`: the caller then decides with floats and a
 * margin, or says it cannot. Used to tell a true zero (eˣ − x − 1 at 0)
 * from a float that only looks like one.
 */
import * as Q from './rational';
import { evaluateWith, type NumberSystem } from './expression/evaluate';
import type { Node } from './expression';

/** A rational, the constant e (kept symbolic), or unknown. */
type V = Q.Fraction | 'e' | null;

const isQ = (v: V): v is Q.Fraction => v !== null && v !== 'e';
const isZero = (v: V): boolean => isQ(v) && v[0] === 0;
const isOne = (v: V): boolean => isQ(v) && v[0] === 1 && v[1] === 1;

/** √q when q is the square of a rational with small terms, else null. */
function sqrtQ(q: Q.Fraction): Q.Fraction | null {
  if (q[0] < 0) {
    return null;
  }
  const n = Math.round(Math.sqrt(q[0]));
  const d = Math.round(Math.sqrt(q[1]));
  return n * n === q[0] && d * d === q[1] ? Q.frac(n, d) : null;
}

const SYSTEM: NumberSystem<V> = {
  num: n => {
    const [int, dec = ''] = n.text.split('.');
    return Q.frac(Number(int + dec), 10 ** dec.length);
  },
  constant: name => (name === 'e' ? 'e' : null),
  unary: (op, a) => (isQ(a) && op === '-' ? Q.neg(a) : op === '+' ? a : null),
  binary: (op, a, b) => {
    if (op === '^') {
      // a⁰ = 1 for a defined, non-zero a (e counts); 1ᵇ = 1.
      if (isZero(b) && (a === 'e' || (isQ(a) && a[0] !== 0))) {
        return Q.frac(1);
      }
      if (isOne(a) && b !== null) {
        return Q.frac(1);
      }
      if (a === 'e' && isOne(b)) {
        return 'e';
      }
      if (!isQ(a) || !isQ(b)) {
        return null;
      }
      if (b[1] === 1) {
        return Math.abs(b[0]) <= 64 && !(a[0] === 0 && b[0] <= 0)
          ? Q.pow(a, b[0])
          : null;
      }
      if (b[0] === 1 && b[1] === 2) {
        return sqrtQ(a);
      }
      return null;
    }
    if (!isQ(a) || !isQ(b)) {
      return null;
    }
    switch (op) {
      case '+':
        return Q.add(a, b);
      case '-':
        return Q.sub(a, b);
      case '*':
        return Q.mul(a, b);
      case '/':
        return b[0] === 0 ? null : Q.div(a, b);
    }
  },
  call: (fn, a) => {
    if (a === 'e') {
      return fn === 'ln' ? Q.frac(1) : null;
    }
    if (!isQ(a)) {
      return null;
    }
    switch (fn) {
      case 'exp':
        return a[0] === 0 ? Q.frac(1) : null;
      case 'ln':
        return isOne(a) ? Q.frac(0) : null;
      case 'sqrt':
        return sqrtQ(a);
      case 'abs':
        return a[0] < 0 ? Q.neg(a) : a;
      case 'sin':
      case 'tan':
        return a[0] === 0 ? Q.frac(0) : null;
      case 'cos':
        return a[0] === 0 ? Q.frac(1) : null;
      case 'arctan':
        return a[0] === 0 ? Q.frac(0) : null;
      case 'log':
        // log 1 = 0, log 10ᵏ = k.
        if (a[1] === 1 && a[0] > 0) {
          const k = Math.round(Math.log10(a[0]));
          if (k >= 0 && k <= 15 && 10 ** k === a[0]) {
            return Q.frac(k);
          }
        }
        return null;
      case 'floor':
        return Q.frac(Math.floor(a[0] / a[1]));
    }
  },
};

/**
 * The exact value of `node` with its variables at the rational values of
 * `scope`, or null when it is not a rational the identities above reach (or
 * a term leaves the safe integers).
 */
export function exactValue(
  node: Node,
  scope: Readonly<Record<string, Q.Fraction>> = {},
): Q.Fraction | null {
  try {
    const v = evaluateWith<V>(node, SYSTEM, scope);
    return isQ(v) ? v : null;
  } catch {
    return null;
  }
}
