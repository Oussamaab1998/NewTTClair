/**
 * Linear systems (pack B2, `line.system`, docs/content/PACK_B2_PLAN.md
 * section (b) 1): 2 or 3 linear equations in 2 or 3 unknowns, solved exactly
 * with fractions (src/engine/rational.ts), never with floats.
 *
 * An equation is a row `[a₁, …, aₙ, b]` for a₁u₁ + … + aₙuₙ = b. A line he
 * writes is a CONSEQUENCE of the system when its row is a combination of the
 * system's rows (an exact span test). For a system with no solution every
 * row would be a combination (0 = 1 is one), so there a line must follow
 * from a part of the system that has solutions, or be a contradiction with
 * numbers only (0 = 7). Nothing here grades: it answers yes or no.
 */
import { exactValue } from './exactValue';
import type { Node } from './expression';
import {
  add,
  div,
  equals,
  frac,
  mul,
  neg,
  sub,
  type Fraction,
} from './rational';

export type Row = readonly Fraction[];

const ZERO = frac(0);
const isZero = (q: Fraction) => q[0] === 0;

/** Rational points an affine expression is confirmed at (beyond 0 and the unit vectors). */
const CHECKS: readonly (readonly Fraction[])[] = [
  [frac(2), frac(-3), frac(5)],
  [frac(-1, 2), frac(7, 3), frac(-4)],
  [frac(11), frac(1, 5), frac(-7, 2)],
];

/**
 * The row of the equation lhs = rhs in the unknowns, or null when it is not
 * affine with rational coefficients (a product of unknowns, √2 x, 1/x) or a
 * side does not evaluate exactly. `fixed` gives other letters a value (a
 * parameter m at one of its values).
 */
export function rowOf(
  lhs: Node,
  rhs: Node,
  unknowns: readonly string[],
  fixed: Readonly<Record<string, Fraction>> = {},
): Row | null {
  const at = (p: readonly Fraction[]): Fraction | null => {
    const scope: Record<string, Fraction> = { ...fixed };
    unknowns.forEach((u, i) => {
      scope[u] = p[i] ?? ZERO;
    });
    const l = exactValue(lhs, scope);
    const r = exactValue(rhs, scope);
    return l && r ? sub(l, r) : null;
  };
  const n = unknowns.length;
  try {
    const c0 = at(unknowns.map(() => ZERO));
    if (!c0) {
      return null;
    }
    const coeffs: Fraction[] = [];
    for (let i = 0; i < n; i++) {
      const v = at(unknowns.map((_, j) => (j === i ? frac(1) : ZERO)));
      if (!v) {
        return null;
      }
      coeffs.push(sub(v, c0));
    }
    // Affine: the value at other points is c0 + Σ aᵢpᵢ.
    for (const pt of CHECKS) {
      const p = pt.slice(0, n);
      const v = at(p);
      if (!v) {
        return null;
      }
      let want = c0;
      coeffs.forEach((a, i) => {
        want = add(want, mul(a, p[i]!));
      });
      if (!equals(v, want)) {
        return null;
      }
    }
    return [...coeffs, neg(c0)];
  } catch {
    // A term past the safe integers: not a line this engine can decide.
    return null;
  }
}

/** Row-reduced echelon form (a copy) and the pivot columns. */
export function rref(rows: readonly Row[]): { rows: Fraction[][]; pivots: number[] } {
  const m = rows.map(r => [...r]);
  const width = m[0]?.length ?? 0;
  const pivots: number[] = [];
  let r = 0;
  for (let c = 0; c < width && r < m.length; c++) {
    const p = m.findIndex((row, i) => i >= r && !isZero(row[c]!));
    if (p < 0) {
      continue;
    }
    [m[r], m[p]] = [m[p]!, m[r]!];
    const lead = m[r]![c]!;
    m[r] = m[r]!.map(v => div(v, lead));
    for (let i = 0; i < m.length; i++) {
      if (i !== r && !isZero(m[i]![c]!)) {
        const k = m[i]![c]!;
        m[i] = m[i]!.map((v, j) => sub(v, mul(k, m[r]![j]!)));
      }
    }
    pivots.push(c);
    r++;
  }
  return { rows: m.slice(0, r), pivots };
}

export const rankOf = (rows: readonly Row[]): number => rref(rows).pivots.length;

/** Is `row` a combination of `rows`? */
export function inSpan(rows: readonly Row[], row: Row): boolean {
  if (row.every(isZero)) {
    return true;
  }
  return rankOf([...rows, row]) === rankOf(rows);
}

/** Has the system a solution (no 0 = b with b ≠ 0 in its span)? */
export function isConsistent(rows: readonly Row[]): boolean {
  const n = (rows[0]?.length ?? 1) - 1;
  return rankOf(rows.map(r => r.slice(0, n))) === rankOf(rows);
}

/** The largest parts of the system that have solutions (every part when it has some). */
function consistentParts(rows: readonly Row[]): Row[][] {
  if (isConsistent(rows)) {
    return [[...rows]];
  }
  // Every part of the system (at most 3 rows: 7 parts), largest first.
  let parts: Row[][] = [[]];
  for (const r of rows) {
    parts = [...parts, ...parts.map(p => [...p, r])];
  }
  for (let size = rows.length - 1; size >= 1; size--) {
    const out = parts.filter(p => p.length === size && isConsistent(p));
    if (out.length > 0) {
      return out;
    }
  }
  return [];
}

/**
 * Does the equation `row` follow from the system? A system with no solution
 * accepts a line that follows from a part of it with solutions, or a
 * contradiction 0 = b (b ≠ 0) when `numbersOnly` (he wrote no unknown).
 */
export function isConsequence(
  rows: readonly Row[],
  row: Row,
  numbersOnly = false,
): boolean {
  if (isConsistent(rows)) {
    return inSpan(rows, row);
  }
  const n = row.length - 1;
  if (row.slice(0, n).every(isZero)) {
    return isZero(row[n]!) || numbersOnly;
  }
  return consistentParts(rows).some(p => inSpan(p, row));
}

export type Solution =
  | { kind: 'unique'; values: Fraction[] }
  | { kind: 'none' }
  /** `free`: the unknowns that stay free (their indices), `rank` of the system. */
  | { kind: 'infinite'; free: number[]; rank: number };

export function solve(rows: readonly Row[]): Solution {
  const n = (rows[0]?.length ?? 1) - 1;
  if (!isConsistent(rows)) {
    return { kind: 'none' };
  }
  const { rows: m, pivots } = rref(rows);
  if (pivots.length === n) {
    return { kind: 'unique', values: pivots.map((_, i) => m[i]![n]!) };
  }
  const free = Array.from({ length: n }, (_, i) => i).filter(i => !pivots.includes(i));
  return { kind: 'infinite', free, rank: pivots.length };
}

/** Does the point satisfy every equation? */
export function satisfies(rows: readonly Row[], point: readonly Fraction[]): boolean {
  const n = point.length;
  return rows.every(r => {
    let s = ZERO;
    for (let i = 0; i < n; i++) {
      s = add(s, mul(r[i]!, point[i]!));
    }
    return equals(s, r[n]!);
  });
}

/** The determinant of a 2×2 or 3×3 matrix of fractions. */
export function det(m: readonly (readonly Fraction[])[]): Fraction {
  if (m.length === 2) {
    return sub(mul(m[0]![0]!, m[1]![1]!), mul(m[0]![1]!, m[1]![0]!));
  }
  if (m.length === 3) {
    const minor = (c: number) =>
      det(m.slice(1).map(r => r.filter((_, j) => j !== c)));
    let s = ZERO;
    for (let c = 0; c < 3; c++) {
      const term = mul(m[0]![c]!, minor(c));
      s = c % 2 === 0 ? add(s, term) : sub(s, term);
    }
    return s;
  }
  throw new Error(`det: a ${m.length}×${m.length} matrix`);
}

/**
 * Cramer's determinants of a square system: D, then D with column i
 * replaced by the right sides (Dx, Dy, Dz in the books).
 */
export function cramer(rows: readonly Row[]): { D: Fraction; Di: Fraction[] } {
  const n = rows.length;
  const A = rows.map(r => r.slice(0, n));
  const B = rows.map(r => r[n]!);
  const D = det(A);
  const Di = A[0]!.map((_, c) => det(A.map((r, i) => r.map((v, j) => (j === c ? B[i]! : v)))));
  return { D, Di };
}
