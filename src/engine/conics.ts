/**
 * engine.conics (pack H4, docs/content/PACK_H_PLAN.md (b) «Conics»): a conic
 * of the programme from its equation in an orthonormal repère.
 *
 * - The equation has degree 2 in x and y with no xy term (the programme's
 *   axes are parallel to the repère's): A·x² + C·y² + D·x + E·y + F = 0.
 *   Its five numbers are read by the safe parser (CLAUDE.md rule 2), at a
 *   few points, and checked on more (a term in xy, x³ … is refused).
 * - From them: the kind (parabola, ellipse, circle, hyperbola), the centre
 *   or the vertex, a, b, c, p, the foci, the directrices, the eccentricity,
 *   the asymptotes of a hyperbola, and the tangent at a point of the curve.
 *
 * Numbers are floats: every line about them is compared with a tolerance by
 * the repère judge. A degenerate equation (a point, two lines, nothing) is a
 * content mistake and throws EngineError.
 */
import { evaluateReal, parseExpression } from './expression';
import { EngineError } from './rational';

export type ConicKind = 'parabola' | 'ellipse' | 'circle' | 'hyperbola';

/** A line a·x + b·y + c = 0. */
export interface Line2 {
  a: number;
  b: number;
  c: number;
}

export interface Conic {
  kind: ConicKind;
  /** A·x² + C·y² + D·x + E·y + F = 0. */
  coef: { A: number; C: number; D: number; E: number; F: number };
  /** The centre (ellipse, circle, hyperbola) or the vertex (parabola). */
  centre: readonly [number, number];
  /** The focal axis: parallel to x or to y. */
  axis: 'x' | 'y';
  /** Ellipse, hyperbola: the semi-axes (a along the focal axis); circle: the radius. */
  a?: number;
  b?: number;
  /** The centre–focus distance. */
  c?: number;
  /** Parabola: the parameter p of y² = 2px (p > 0; the side is in `opens`). */
  p?: number;
  /** Parabola: the side the curve opens toward. */
  opens?: 1 | -1;
  foci: readonly (readonly [number, number])[];
  directrices: readonly Line2[];
  e: number;
  asymptotes?: readonly Line2[];
}

const TOL = 1e-9;

/** The function (x, y) ↦ left − right of the equation. */
function sideFn(equation: string): (x: number, y: number) => number {
  const parts = equation.replace(/−/g, '-').replace(/²/g, '^2').split('=');
  if (parts.length !== 2) {
    throw new EngineError(`conics: «${equation}» must be one equation`);
  }
  const [l, r] = parts.map(t => parseExpression(t!.trim(), { variables: ['x', 'y'] }));
  if (!l!.ok || !r!.ok) {
    throw new EngineError(`conics: «${equation}» does not read`);
  }
  const la = l!.ast;
  const ra = r!.ast;
  return (x, y) => evaluateReal(la, { x, y }) - evaluateReal(ra, { x, y });
}

/** The five numbers of the equation (checked on more points: no xy, no degree 3). */
export function conicCoefficients(equation: string): Conic['coef'] {
  const f = sideFn(equation);
  const F = f(0, 0);
  const A = (f(1, 0) + f(-1, 0)) / 2 - F;
  const D = (f(1, 0) - f(-1, 0)) / 2;
  const C = (f(0, 1) + f(0, -1)) / 2 - F;
  const E = (f(0, 1) - f(0, -1)) / 2;
  const g = (x: number, y: number) => A * x * x + C * y * y + D * x + E * y + F;
  const probes: [number, number][] = [
    [1, 1],
    [2, -3],
    [-1.5, 0.7],
    [3, 2],
    [-2, -2.5],
  ];
  const scale = 1 + Math.abs(A) + Math.abs(C) + Math.abs(D) + Math.abs(E) + Math.abs(F);
  if (!probes.every(([x, y]) => Math.abs(f(x, y) - g(x, y)) <= 1e-9 * scale * (1 + x * x + y * y))) {
    throw new EngineError(`conics: «${equation}» is not A·x² + C·y² + D·x + E·y + F = 0 (no xy term, degree 2)`);
  }
  if (Math.abs(A) <= TOL && Math.abs(C) <= TOL) {
    throw new EngineError(`conics: «${equation}» has no square: it is a line`);
  }
  return { A, C, D, E, F };
}

const vline = (x0: number): Line2 => ({ a: 1, b: 0, c: -x0 });
const hline = (y0: number): Line2 => ({ a: 0, b: 1, c: -y0 });

/** The conic of an equation (throws EngineError when it is degenerate or not of the programme). */
export function conicOf(equation: string): Conic {
  const coef = conicCoefficients(equation);
  const { A, C, D, E, F } = coef;
  if (Math.abs(A) <= TOL || Math.abs(C) <= TOL) {
    // A parabola: C(y − y0)² = −D(x − xs), or the same with x and y swapped.
    const alongX = Math.abs(A) <= TOL;
    const [S, L, Q] = alongX ? [C, D, E] : [A, E, D];
    if (Math.abs(L) <= TOL) {
      throw new EngineError(`conics: «${equation}» is two parallel lines or nothing, not a parabola`);
    }
    const u0 = -Q / (2 * S);
    // S(u − u0)² + L·v + F − S·u0² = 0  ⟹  (u − u0)² = (−L/S)(v − vs)
    const vs = (S * u0 * u0 - F) / L;
    const twoP = -L / S;
    const p = Math.abs(twoP) / 2;
    const opens: 1 | -1 = twoP > 0 ? 1 : -1;
    const focusV = vs + (opens * p) / 2;
    const dirV = vs - (opens * p) / 2;
    return alongX
      ? { kind: 'parabola', coef, centre: [vs, u0], axis: 'x', p, opens, foci: [[focusV, u0]], directrices: [vline(dirV)], e: 1 }
      : { kind: 'parabola', coef, centre: [u0, vs], axis: 'y', p, opens, foci: [[u0, focusV]], directrices: [hline(dirV)], e: 1 };
  }
  const x0 = -D / (2 * A);
  const y0 = -E / (2 * C);
  // A(x − x0)² + C(y − y0)² = K
  const K = A * x0 * x0 + C * y0 * y0 - F;
  if (Math.abs(K) <= TOL * (1 + Math.abs(F))) {
    throw new EngineError(`conics: «${equation}» is a point or two lines`);
  }
  const ax2 = K / A;
  const ay2 = K / C;
  if (ax2 > 0 && ay2 > 0) {
    if (Math.abs(ax2 - ay2) <= TOL * (1 + ax2)) {
      return { kind: 'circle', coef, centre: [x0, y0], axis: 'x', a: Math.sqrt(ax2), b: Math.sqrt(ax2), c: 0, foci: [[x0, y0]], directrices: [], e: 0 };
    }
    const axis = ax2 > ay2 ? 'x' : 'y';
    const a = Math.sqrt(Math.max(ax2, ay2));
    const b = Math.sqrt(Math.min(ax2, ay2));
    const c = Math.sqrt(a * a - b * b);
    const d = (a * a) / c;
    return axis === 'x'
      ? { kind: 'ellipse', coef, centre: [x0, y0], axis, a, b, c, foci: [[x0 + c, y0], [x0 - c, y0]], directrices: [vline(x0 + d), vline(x0 - d)], e: c / a }
      : { kind: 'ellipse', coef, centre: [x0, y0], axis, a, b, c, foci: [[x0, y0 + c], [x0, y0 - c]], directrices: [hline(y0 + d), hline(y0 - d)], e: c / a };
  }
  if (ax2 < 0 && ay2 < 0) {
    throw new EngineError(`conics: «${equation}» has no point`);
  }
  // A hyperbola: the focal axis is the one with the positive square.
  const axis = ax2 > 0 ? 'x' : 'y';
  const a = Math.sqrt(axis === 'x' ? ax2 : ay2);
  const b = Math.sqrt(axis === 'x' ? -ay2 : -ax2);
  const c = Math.sqrt(a * a + b * b);
  const d = (a * a) / c;
  // y − y0 = ±(b/a)(x − x0) along x; x − x0 = ±(b/a)(y − y0) along y.
  const k = b / a;
  const asymptotes: Line2[] =
    axis === 'x'
      ? [1, -1].map(s => ({ a: s * k, b: -1, c: y0 - s * k * x0 }))
      : [1, -1].map(s => ({ a: -1, b: s * k, c: x0 - s * k * y0 }));
  return axis === 'x'
    ? { kind: 'hyperbola', coef, centre: [x0, y0], axis, a, b, c, foci: [[x0 + c, y0], [x0 - c, y0]], directrices: [vline(x0 + d), vline(x0 - d)], e: c / a, asymptotes }
    : { kind: 'hyperbola', coef, centre: [x0, y0], axis, a, b, c, foci: [[x0, y0 + c], [x0, y0 - c]], directrices: [hline(y0 + d), hline(y0 - d)], e: c / a, asymptotes };
}

/** Is the point on the conic (its equation true there)? */
export function onConic(k: Conic, x: number, y: number, tol = 1e-9): boolean {
  const { A, C, D, E, F } = k.coef;
  const scale = 1 + Math.abs(A) + Math.abs(C) + Math.abs(D) + Math.abs(E) + Math.abs(F);
  return Math.abs(A * x * x + C * y * y + D * x + E * y + F) <= tol * scale * (1 + x * x + y * y);
}

/** The tangent at a point of the conic: (2A·x1 + D)(x − x1) + (2C·y1 + E)(y − y1) = 0. */
export function tangentAt(k: Conic, x1: number, y1: number): Line2 {
  if (!onConic(k, x1, y1, 1e-7)) {
    throw new EngineError(`conics: (${x1} ; ${y1}) is not on the curve`);
  }
  const { A, C, D, E } = k.coef;
  const a = 2 * A * x1 + D;
  const b = 2 * C * y1 + E;
  return { a, b, c: -(a * x1 + b * y1) };
}

/** Do two lines a·x + b·y + c = 0 say the same set? */
export function sameLine2(p: Line2, q: Line2, tol = 1e-9): boolean {
  const n = Math.hypot(p.a, p.b) * Math.hypot(q.a, q.b);
  if (n === 0) {
    return false;
  }
  const cross = (u: number, v: number, s: number, t: number) => Math.abs(u * t - v * s);
  return cross(p.a, p.b, q.a, q.b) <= tol * n && cross(p.a, p.c, q.a, q.c) <= tol * (n + Math.abs(p.c * q.c)) && cross(p.b, p.c, q.b, q.c) <= tol * (n + Math.abs(p.c * q.c));
}

/** Points of the curve to draw it (once per props): a polyline per branch, in the box. */
export function conicPolylines(k: Conic, box: { x0: number; x1: number; y0: number; y1: number }, n = 120): [number, number][][] {
  const [cx, cy] = k.centre;
  const inBox = ([x, y]: [number, number]) => x >= box.x0 - 1e-9 && x <= box.x1 + 1e-9 && y >= box.y0 - 1e-9 && y <= box.y1 + 1e-9;
  const cut = (pts: [number, number][]): [number, number][][] => {
    const out: [number, number][][] = [];
    let cur: [number, number][] = [];
    for (const p of pts) {
      if (inBox(p)) {
        cur.push(p);
      } else if (cur.length > 0) {
        out.push(cur);
        cur = [];
      }
    }
    if (cur.length > 0) {
      out.push(cur);
    }
    return out.filter(b => b.length > 1);
  };
  const swap = (pts: [number, number][]): [number, number][] => pts.map(([u, v]) => [v, u]);
  if (k.kind === 'circle' || k.kind === 'ellipse') {
    const [ax, by] = k.axis === 'x' ? [k.a!, k.b!] : [k.b!, k.a!];
    const pts = Array.from({ length: n + 1 }, (_, i): [number, number] => [cx + ax * Math.cos((2 * Math.PI * i) / n), cy + by * Math.sin((2 * Math.PI * i) / n)]);
    return cut(pts);
  }
  if (k.kind === 'parabola') {
    // u = u0 + s, v = vs + opens·s²/(2p), s across the box.
    const span = Math.max(box.x1 - box.x0, box.y1 - box.y0) * 1.5;
    const s = Array.from({ length: n + 1 }, (_, i) => -span + (2 * span * i) / n);
    const along = k.axis === 'x';
    const [vs, u0] = along ? [cx, cy] : [cy, cx];
    const pts = s.map((t): [number, number] => [vs + (k.opens! * t * t) / (2 * k.p!), u0 + t]);
    return cut(along ? pts : swap(pts));
  }
  // Hyperbola: two branches, cosh/sinh.
  const tMax = Math.acosh(Math.max(2, (Math.max(box.x1 - box.x0, box.y1 - box.y0) * 2) / k.a! + 1));
  const ts = Array.from({ length: n + 1 }, (_, i) => -tMax + (2 * tMax * i) / n);
  const branch = (side: 1 | -1) => ts.map((t): [number, number] => [side * k.a! * Math.cosh(t), k.b! * Math.sinh(t)]);
  const place = (pts: [number, number][]) => (k.axis === 'x' ? pts : swap(pts)).map(([u, v]): [number, number] => [cx + u, cy + v]);
  return [...cut(place(branch(1))), ...cut(place(branch(-1)))];
}
