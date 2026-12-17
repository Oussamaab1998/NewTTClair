/**
 * Statistics lines (pack L, `tpl.stats_two`: docs/content/PACK_L_PLAN.md (b)):
 *
 * - a point line, «G(3,5 ; 58/3)», «G₁(2 ; 44/3)», «(3,5 ; 19,33)»: each
 *   coordinate is read with no letter and compared to the engine's value
 *   (exactly, at a relative 10⁻¹²), or to its rounded value when the step
 *   allows a rounding (`round`);
 * - a fitted line, «y = 3,03x + 8,73», «D : y = 3,03x + 8,73»,
 *   «P = −5,5X + 92,2» in the paper's letters: the right side must be
 *   affine in the x letter; its slope and its intercept are compared to the
 *   engine's line, exact or rounded as the step asks. A rounded line is the
 *   only final form when the step rounds; the exact line is right on the way.
 *
 * Value lines (x̄, V(x), cov, r, a, b, an estimate) are not here: they are
 * exact lines (exprLine.ts `exact`), the engine's value as the ref.
 */
import { evaluateReal, parseExpression } from '../engine/expression';
import type { ExprSpec, ExprVerdict } from './exprLine';

/** The slips a statistics point or line names (`mut.st_*`, methodMutations.stats). */
export const STATS_LINE_SLIPS = ['st_b_rounded_a', 'st_point_swap', 'st_line_swap'] as const;

export interface StatsLineArg {
  kind: 'point' | 'line';
  /** A point's name (G, G1, G₁), or a line's (D, (G1G2)): shown on the pad and allowed before the line. */
  name: string;
  /** The engine's values as exact texts: the point's (x ; y), the line's (slope ; intercept). */
  target: readonly [string, string];
  /** Decimals of a rounding the step allows (a point) or asks (a line). */
  round?: number;
  /** A line in the paper's letters: `{ x: 'X', y: 'P' }`. Absent: x and y. */
  letters?: { x: string; y: string };
  /** A line: the intercept computed from the rounded slope (ȳ − 3,03 × 3,5), when it rounds otherwise. */
  altB?: string;
}

const EPS = 1e-12;
const close = (a: number, b: number, tol = EPS) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));

const constOf = (t: string): number | null => {
  const p = parseExpression(t.trim(), { variables: [] });
  if (!p.ok) {
    return null;
  }
  const v = evaluateReal(p.ast);
  return Number.isFinite(v) ? v : null;
};

const roundTo = (v: number, places: number): number => {
  const s = 10 ** places;
  return (Math.sign(v) * Math.round(Math.abs(v) * s)) / s;
};

/** Without subscripts or spaces: «G₁» and «G_1» are «G1». */
const norm = (s: string): string =>
  s
    .replace(/[\s_]/g, '')
    .replace(/[₀-₉]/g, c => String(c.charCodeAt(0) - 0x2080))
    .replace(/−/g, '-');

/** A point line: its name (or none) and its two coordinates' texts. */
function readPoint(raw: string): { name: string; xs: [string, string] } | null {
  const t = raw.trim().replace(/^\s*=\s*/, '');
  const m = /^([A-Za-z][A-Za-z0-9_₀-₉']*)?\s*=?\s*\((.*)\)\s*$/u.exec(t);
  if (!m) {
    return null;
  }
  const parts = m[2]!.split(';');
  if (parts.length !== 2 || parts.some(p => p.trim() === '')) {
    return null;
  }
  return { name: m[1] ?? '', xs: [parts[0]!, parts[1]!] };
}

/** A fitted line: its slope and intercept, or null when it is not «y = affine in x». */
function readFit(raw: string, letters: { x: string; y: string }): { a: number; b: number } | null {
  // «D : y = …», «(G1G2) : y = …»: the name before «:» is dropped.
  const body = raw.includes(':') ? raw.slice(raw.lastIndexOf(':') + 1) : raw;
  const sides = body.split(/[=≈]/).map(s => s.trim());
  if (sides.length !== 2) {
    return null;
  }
  const [l, r] = sides as [string, string];
  const rhs = norm(l) === letters.y ? r : norm(r) === letters.y ? l : null;
  if (rhs === null) {
    return null;
  }
  const p = parseExpression(rhs, { variables: [letters.x] });
  if (!p.ok) {
    return null;
  }
  const f = (x: number) => evaluateReal(p.ast, { [letters.x]: x });
  const b = f(0);
  const a = f(1) - b;
  if (![a, b].every(Number.isFinite) || !close(f(2), 2 * a + b, 1e-9) || !close(f(-3), -3 * a + b, 1e-9)) {
    return null;
  }
  return { a, b };
}

const accepted = (final: boolean): ExprVerdict => ({ kind: 'accepted', final, jumped: false });

/** The values of the step's known wrong lines (`expr`: «(3,5 ; 19)» or «y = 1,2x + 3»). */
function slipOf(spec: ExprSpec, arg: StatsLineArg, his: readonly [number, number]): string | undefined {
  const lt = arg.letters ?? { x: 'x', y: 'y' };
  return spec.knownWrong.find(w => {
    const v = arg.kind === 'point' ? readPoint(w.expr) : null;
    const f = v ? null : readFit(w.expr, lt);
    const p0 = v ? constOf(v.xs[0]) : f ? f.a : null;
    const p1 = v ? constOf(v.xs[1]) : f ? f.b : null;
    return p0 !== null && p1 !== null && close(p0, his[0], 1e-9) && close(p1, his[1], 1e-9);
  })?.id;
}

export function judgeStatsLine(spec: ExprSpec, _accepted: readonly string[], raw: string): ExprVerdict {
  const arg = spec.stats!;
  const want = [constOf(arg.target[0]), constOf(arg.target[1])] as const;
  if (want[0] === null || want[1] === null) {
    return { kind: 'unreadable' };
  }
  const r = arg.round;
  if (arg.kind === 'point') {
    const p = readPoint(raw);
    if (!p) {
      return { kind: 'unreadable' };
    }
    if (p.name !== '' && norm(p.name) !== norm(arg.name)) {
      return { kind: 'wrong', where: 'whole' };
    }
    const his = [constOf(p.xs[0]), constOf(p.xs[1])] as const;
    if (his[0] === null || his[1] === null) {
      return { kind: 'unreadable' };
    }
    const ok = (k: 0 | 1) => close(his[k]!, want[k]!) || (r !== undefined && close(his[k]!, roundTo(want[k]!, r), 1e-9));
    if (ok(0) && ok(1)) {
      return accepted(true);
    }
    if (close(his[0], want[1]) && close(his[1], want[0])) {
      return { kind: 'wrong', slip: 'st_point_swap', where: 'whole' };
    }
    const slip = slipOf(spec, arg, [his[0], his[1]]);
    return { kind: 'wrong', ...(slip !== undefined && { slip }), where: 'whole' };
  }
  const f = readFit(raw, arg.letters ?? { x: 'x', y: 'y' });
  if (!f) {
    return { kind: 'unreadable' };
  }
  if (close(f.a, want[0]) && close(f.b, want[1])) {
    // The exact line: right; final only when the step asks for no rounding.
    return accepted(r === undefined);
  }
  if (r !== undefined) {
    const ra = roundTo(want[0], r);
    const rb = roundTo(want[1], r);
    if (close(f.a, ra, 1e-9) && close(f.b, rb, 1e-9)) {
      return accepted(true);
    }
    const alt = arg.altB === undefined ? null : constOf(arg.altB);
    if (alt !== null && close(f.a, ra, 1e-9) && close(f.b, roundTo(alt, r), 1e-9)) {
      return { kind: 'wrong', slip: 'st_b_rounded_a', where: 'whole' };
    }
  }
  const swapped = (a: number, b: number) => close(f.a, b, 1e-9) && close(f.b, a, 1e-9);
  if (swapped(want[0], want[1]) || (r !== undefined && swapped(roundTo(want[0], r), roundTo(want[1], r)))) {
    return { kind: 'wrong', slip: 'st_line_swap', where: 'whole' };
  }
  const slip = slipOf(spec, arg, [f.a, f.b]);
  return { kind: 'wrong', ...(slip !== undefined && { slip }), where: 'whole' };
}

/** Content checks: is the written point or line right (final or not)? */
export function statsEqualsRef(spec: ExprSpec, expr: string): boolean {
  return judgeStatsLine(spec, [], expr).kind === 'accepted';
}
