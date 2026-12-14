/**
 * Back from a change of unknown (pack B2, `line.capital_letters`,
 * docs/content/PACK_B2_PLAN.md (b) 2): «on pose X = |x|», the system in X
 * gives X = 2, so |x| = 2. This finds every real x with g(x) = c, for the
 * forms the books use: an affine expression in x, |u|, u², √u, k/u, and
 * sums and products of these with numbers. Each root is checked by
 * evaluating g there; a form it does not know gives null (the content is
 * refused, never guessed). Nothing here grades.
 */
import { evaluateReal, type Node } from './expression';

const TOL = 1e-9;

const mentions = (n: Node, letter: string): boolean => {
  switch (n.type) {
    case 'var':
      return n.name === letter;
    case 'num':
    case 'const':
      return false;
    case 'unary':
    case 'call':
      return mentions(n.arg, letter);
    case 'binary':
      return mentions(n.left, letter) || mentions(n.right, letter);
  }
};

const valueOf = (n: Node): number | null => {
  try {
    const v = evaluateReal(n);
    return Number.isFinite(v) ? v : null;
  } catch {
    return null;
  }
};

/** Every u with g(u) = c, by undoing g from the outside in; null when g is not a known form. */
function invert(g: Node, letter: string, c: number): number[] | null {
  switch (g.type) {
    case 'var':
      return g.name === letter ? [c] : null;
    case 'unary':
      return g.op === '-' ? invert(g.arg, letter, -c) : invert(g.arg, letter, c);
    case 'call': {
      if (g.fn === 'abs') {
        return c < -TOL
          ? []
          : Math.abs(c) <= TOL
          ? invert(g.arg, letter, 0)
          : join(invert(g.arg, letter, c), invert(g.arg, letter, -c));
      }
      if (g.fn === 'sqrt') {
        return c < -TOL ? [] : invert(g.arg, letter, Math.max(c, 0) ** 2);
      }
      return null;
    }
    case 'binary': {
      const inL = mentions(g.left, letter);
      const inR = mentions(g.right, letter);
      if (inL === inR) {
        return null;
      }
      const other = valueOf(inL ? g.right : g.left);
      const inner = inL ? g.left : g.right;
      if (other === null) {
        return null;
      }
      switch (g.op) {
        case '+':
          return invert(inner, letter, c - other);
        case '-':
          return invert(inner, letter, inL ? c + other : other - c);
        case '*':
          return Math.abs(other) <= TOL ? null : invert(inner, letter, c / other);
        case '/':
          if (inL) {
            return Math.abs(other) <= TOL ? null : invert(inner, letter, c * other);
          }
          // k / u = c: u = k / c, none when c = 0 (k ≠ 0).
          if (Math.abs(c) <= TOL) {
            return Math.abs(other) <= TOL ? null : [];
          }
          return invert(inner, letter, other / c);
        case '^': {
          if (!inL || Math.abs(other - 2) > TOL) {
            return null;
          }
          return c < -TOL
            ? []
            : c <= TOL
            ? invert(inner, letter, 0)
            : join(invert(inner, letter, Math.sqrt(c)), invert(inner, letter, -Math.sqrt(c)));
        }
      }
      return null;
    }
    default:
      return null;
  }
}

function join(a: number[] | null, b: number[] | null): number[] | null {
  return a && b ? [...a, ...b] : null;
}

/**
 * The real roots of g(letter) = c, sorted, each confirmed by evaluating g
 * (to 10⁻⁹); null when g is not a form this knows.
 */
export function rootsOf(g: Node, letter: string, c: number): number[] | null {
  const found = invert(g, letter, c);
  if (!found) {
    return null;
  }
  const out: number[] = [];
  for (const x of found.sort((p, q) => p - q)) {
    let v: number;
    try {
      v = evaluateReal(g, { [letter]: x });
    } catch {
      continue;
    }
    if (!Number.isFinite(v) || Math.abs(v - c) > TOL * Math.max(1, Math.abs(c))) {
      continue;
    }
    if (!out.some(y => Math.abs(y - x) <= TOL * Math.max(1, Math.abs(x)))) {
      out.push(x);
    }
  }
  return out;
}

/** Same real number to 10⁻⁹ (relative beyond 1). */
export const sameReal = (a: number, b: number): boolean =>
  Math.abs(a - b) <= TOL * Math.max(1, Math.abs(a), Math.abs(b));
