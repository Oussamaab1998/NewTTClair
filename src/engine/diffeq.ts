/**
 * Differential equations (pack C, `tpl.diffeq`, docs/content/C_PACK_PLAN.md):
 * y′ = a y + b(x) (a constant in x, b any expression in x and the
 * parameters) and y″ + ω² y = 0. A solution is checked by substitution
 * (numeric derivatives), never by a solver.
 *
 * - `solvesAt`: one function solves the equation at sample points.
 * - `checkGeneral`: a family y(x, k) (y(x, a, b) for order 2) is EVERY
 *   solution: it solves the equation for every value of the constants, it is
 *   affine in them, and its coefficient functions are not 0 (independent for
 *   order 2). The solutions form an affine line (plane), so such a family is
 *   all of them.
 * - `constantsFor`: the constants that meet y(x₀) = y₀ (and y′(x₀) = y₁).
 *
 * Nothing here grades a student.
 */
import { evaluateReal, type Node } from './expression';
import { derivativeIn, secondDerivativeIn } from './primitive';

type Scope = Readonly<Record<string, number>>;

export interface Equation {
  order: 1 | 2;
  /** Order 1: y′ = a y + b. */
  a?: Node;
  b?: Node;
  /** Order 2: y″ + ω² y = 0 (`omega2` is ω²). */
  omega2?: Node;
  /** The moving letter (x, t). */
  variable: string;
}

const value = (n: Node, scope: Scope): number => {
  try {
    const v = evaluateReal(n, scope);
    return Number.isFinite(v) ? v : Number.NaN;
  } catch {
    return Number.NaN;
  }
};

/** y′ − (a y + b), or y″ + ω² y, at one scope (0 when y solves it there). */
export function residual(y: Node, eq: Equation, scope: Scope): number {
  const yv = value(y, scope);
  if (eq.order === 1) {
    const d = derivativeIn(y, scope, eq.variable);
    return d - (value(eq.a!, scope) * yv + (eq.b ? value(eq.b, scope) : 0));
  }
  return secondDerivativeIn(y, scope, eq.variable) + value(eq.omega2!, scope) * yv;
}

const tolOf = (eq: Equation, y: Node, s: Scope) =>
  (eq.order === 1 ? 1e-5 : 1e-4) *
  Math.max(1, Math.abs(value(y, s)), Math.abs(derivativeIn(y, s, eq.variable)));

/** The first scope where y does not solve the equation, or null (too few points: 'unknown'). */
export function solvesAt(
  y: Node,
  eq: Equation,
  scopes: readonly Scope[],
): { ok: true } | { ok: false; at: Scope } | { ok: false; reason: 'too_few_points' } {
  let compared = 0;
  for (const s of scopes) {
    const r = residual(y, eq, s);
    if (!Number.isFinite(r)) {
      continue;
    }
    if (Math.abs(r) > tolOf(eq, y, s)) {
      return { ok: false, at: s };
    }
    compared++;
  }
  return compared >= 6 ? { ok: true } : { ok: false, reason: 'too_few_points' };
}

export type GeneralCheck =
  | { ok: true }
  | { ok: false; why: 'not_solution' | 'not_affine' | 'degenerate' | 'too_few_points'; at?: Scope };

/**
 * `y` in the variable, the constants (`constants`, 1 for order 1, 2 for
 * order 2) and the parameters is every solution: see the file comment.
 * `scopes` give the variable and the parameters; the constants are put in.
 */
export function checkGeneral(
  y: Node,
  eq: Equation,
  constants: readonly string[],
  scopes: readonly Scope[],
): GeneralCheck {
  if (constants.length !== eq.order) {
    return { ok: false, why: 'degenerate' };
  }
  const draws: Record<string, number>[] = [
    Object.fromEntries(constants.map(c => [c, 0])),
    Object.fromEntries(constants.map((c, i) => [c, i === 0 ? 1.7 : -0.6])),
    Object.fromEntries(constants.map((c, i) => [c, i === 0 ? -2.3 : 2.9])),
  ];
  for (const d of draws) {
    const r = solvesAt(
      y,
      eq,
      scopes.map(s => ({ ...s, ...d })),
    );
    if (!r.ok) {
      return 'at' in r
        ? { ok: false, why: 'not_solution', at: r.at }
        : { ok: false, why: 'too_few_points' };
    }
  }
  // Affine in the constants: y(c) = y(0) + Σ cᵢ uᵢ, uᵢ = y(eᵢ) − y(0).
  const zero = Object.fromEntries(constants.map(c => [c, 0]));
  const unit = (i: number) =>
    Object.fromEntries(constants.map((c, j) => [c, j === i ? 1 : 0]));
  let independent = false;
  for (const s of scopes) {
    const y0 = value(y, { ...s, ...zero });
    const us = constants.map((_, i) => value(y, { ...s, ...unit(i) }) - y0);
    if (!Number.isFinite(y0) || us.some(u => !Number.isFinite(u))) {
      continue;
    }
    for (const d of draws.slice(1)) {
      const want = y0 + constants.reduce((sum, c, i) => sum + d[c]! * us[i]!, 0);
      const got = value(y, { ...s, ...d });
      if (Math.abs(got - want) > 1e-9 * Math.max(1, Math.abs(got))) {
        return { ok: false, why: 'not_affine', at: s };
      }
    }
    if (us.some(u => Math.abs(u) < 1e-12)) {
      continue;
    }
    if (constants.length === 1) {
      independent = true;
    } else {
      // Two solutions of the homogeneous equation: independent where the
      // Wronskian u₁u₂′ − u₂u₁′ is not 0.
      const du = constants.map(
        (_, i) =>
          derivativeIn(y, { ...s, ...unit(i) }, eq.variable) -
          derivativeIn(y, { ...s, ...zero }, eq.variable),
      );
      const w = us[0]! * du[1]! - us[1]! * du[0]!;
      if (Math.abs(w) > 1e-6) {
        independent = true;
      }
    }
  }
  return independent ? { ok: true } : { ok: false, why: 'degenerate' };
}

/**
 * The constants of the family that meet y(x₀) = y₀ (order 1), and y′(x₀) =
 * y₁ (order 2), by the affine structure; null when the system has no single
 * solution.
 */
export function constantsFor(
  y: Node,
  eq: Equation,
  constants: readonly string[],
  base: Scope,
  y0: number,
  y1?: number,
): Record<string, number> | null {
  const zero = { ...base, ...Object.fromEntries(constants.map(c => [c, 0])) };
  const unit = (i: number) => ({
    ...base,
    ...Object.fromEntries(constants.map((c, j) => [c, j === i ? 1 : 0])),
  });
  const v0 = value(y, zero);
  const u = constants.map((_, i) => value(y, unit(i)) - v0);
  if (constants.length === 1) {
    if (Math.abs(u[0]!) < 1e-12) {
      return null;
    }
    return { [constants[0]!]: (y0 - v0) / u[0]! };
  }
  if (y1 === undefined) {
    return null;
  }
  const d0 = derivativeIn(y, zero, eq.variable);
  const du = constants.map((_, i) => derivativeIn(y, unit(i), eq.variable) - d0);
  const det = u[0]! * du[1]! - u[1]! * du[0]!;
  if (Math.abs(det) < 1e-9) {
    return null;
  }
  const r0 = y0 - v0;
  const r1 = y1 - d0;
  return {
    [constants[0]!]: (r0 * du[1]! - u[1]! * r1) / det,
    [constants[1]!]: (u[0]! * r1 - du[0]! * r0) / det,
  };
}
