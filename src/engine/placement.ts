/**
 * Placing points and lines on the paper's grid (`tpl.curve_draw`, pack C,
 * docs/content/C_PACK_PLAN.md section 6; the owner chose mockups A and C).
 *
 * - A point is placed on a grid node (mockup A: he taps a crossing, it
 *   snaps). It is right when it is within half a grid step of the engine's
 *   target on each axis: the drawing is read, not computed, so the
 *   tolerance is the grid's.
 * - A line is placed in two steps (mockup C): a point, then the step
 *   «avance de r carreaux, monte de m carreaux» (r = 0: a vertical line).
 *   It is right when its point is (the given point, or any point of the
 *   line) and when, over the step, it rises to strictly within half a
 *   square of the target line.
 *
 * His placement travels as ONE readable line, the same on the board, in the
 * events and in a replay: `A(3;3) B(-1;3) (T):(2;0)(3;2)` (a point is a
 * name and its coordinates; a line is its name, its point and the point one
 * step further). It is read by a small grammar here, never evaluated.
 */

export interface Grid {
  x: readonly [number, number];
  y: readonly [number, number];
  /** The value of one square on each axis (the paper's units). */
  stepX: number;
  stepY: number;
}

export interface Pt {
  x: number;
  y: number;
}

export type PlaceTarget =
  | { kind: 'point'; id: string; x: number; y: number }
  | {
      kind: 'line';
      id: string;
      /** A number, or a vertical line (x = through.x). */
      slope: number | 'vertical';
      through: Pt;
      /** `given`: his point must be `through` (a tangent at A); `any`: any point of the line. */
      anchor: 'given' | 'any';
    };

export type Placed =
  | { kind: 'point'; id: string; at: Pt }
  | { kind: 'line'; id: string; at: Pt; to: Pt };

/** Why an object is not right: the coordinate that is off, or the part of a line. */
export type PlaceWhy = 'x' | 'y' | 'both' | 'line_point' | 'line_slope' | 'missing' | 'kind';

export type ObjectVerdict = { id: string; ok: true } | { id: string; ok: false; why: PlaceWhy };

export interface PlacementVerdict {
  ok: boolean;
  verdicts: ObjectVerdict[];
}

const EPS = 1e-9;
const within = (d: number, half: number) => Math.abs(d) <= half * (1 + EPS) + EPS;

/** The grid node nearest to (x, y), kept inside the grid. */
export function snap(g: Grid, x: number, y: number): Pt {
  const node = (v: number, [lo, hi]: readonly [number, number], s: number) => {
    const k = Math.round((v - lo) / s);
    const max = Math.floor((hi - lo) / s + EPS);
    return tidy(lo + Math.min(max, Math.max(0, k)) * s);
  };
  return { x: node(x, g.x, g.stepX), y: node(y, g.y, g.stepY) };
}

/** A grid value without float dust (0.1 + 0.2). */
const tidy = (v: number): number => Math.round(v * 1e9) / 1e9;

/** One point against its target: which coordinate is off. */
function pointWhy(g: Grid, at: Pt, t: Pt): PlaceWhy | null {
  const okX = within(at.x - t.x, g.stepX / 2);
  const okY = within(at.y - t.y, g.stepY / 2);
  return okX && okY ? null : okX ? 'y' : okY ? 'x' : 'both';
}

function lineWhy(g: Grid, p: Extract<Placed, { kind: 'line' }>, t: Extract<PlaceTarget, { kind: 'line' }>): PlaceWhy | null {
  const run = p.to.x - p.at.x;
  const rise = p.to.y - p.at.y;
  // His point: the given one, or any point of the line (its height there).
  let pointOk: boolean;
  if (t.anchor === 'given') {
    pointOk = pointWhy(g, p.at, t.through) === null;
  } else if (t.slope === 'vertical') {
    pointOk = within(p.at.x - t.through.x, g.stepX / 2);
  } else {
    pointOk = within(p.at.y - (t.through.y + t.slope * (p.at.x - t.through.x)), g.stepY / 2);
  }
  if (!pointOk) {
    return 'line_point';
  }
  if (t.slope === 'vertical') {
    return within(run, EPS) && !within(rise, EPS) ? null : 'line_slope';
  }
  if (within(run, EPS)) {
    return 'line_slope';
  }
  // Over his step, the target line rises t.slope × run: his rise strictly
  // within half a square (slope −1/2 over one square is off by exactly half
  // in both directions: he counts it over two).
  return Math.abs(rise - t.slope * run) < (g.stepY / 2) * (1 - EPS) ? null : 'line_slope';
}

/** Every target against what he placed (one object per target id). */
export function judgePlacement(g: Grid, targets: readonly PlaceTarget[], placed: readonly Placed[]): PlacementVerdict {
  const byId = new Map(placed.map(p => [p.id, p]));
  const verdicts = targets.map((t): ObjectVerdict => {
    const p = byId.get(t.id);
    if (!p) {
      return { id: t.id, ok: false, why: 'missing' };
    }
    if (p.kind !== t.kind) {
      return { id: t.id, ok: false, why: 'kind' };
    }
    const why = t.kind === 'point' ? pointWhy(g, p.at, t) : lineWhy(g, p as Extract<Placed, { kind: 'line' }>, t);
    return why === null ? { id: t.id, ok: true } : { id: t.id, ok: false, why };
  });
  return { ok: verdicts.every(v => v.ok), verdicts };
}

// ---------------------------------------------------------------------------
// The placement as one line: `A(3;3) (T):(2;0)(3;2)`.

/** A coordinate as the paper writes it: a decimal comma, no float dust. */
export const coordText = (v: number): string => String(tidy(v)).replace('.', ',');

const ptText = (p: Pt) => `(${coordText(p.x)};${coordText(p.y)})`;

export function encodePlacement(placed: readonly Placed[]): string {
  return placed
    .map(p => (p.kind === 'point' ? `${p.id}${ptText(p.at)}` : `(${p.id}):${ptText(p.at)}${ptText(p.to)}`))
    .join(' ');
}

const NUM = '[-−]?\\d+(?:[.,]\\d+)?';
const PT = `\\(\\s*(${NUM})\\s*;\\s*(${NUM})\\s*\\)`;
const NAME = "[A-Za-zΑ-ω][A-Za-z0-9Α-ω'′_]*";
const POINT_RE = new RegExp(`^(${NAME})\\s*${PT}`, 'u');
const LINE_RE = new RegExp(`^\\(\\s*(${NAME})\\s*\\)\\s*:\\s*${PT}\\s*${PT}`, 'u');

const num = (s: string): number => Number(s.replace('−', '-').replace(',', '.'));

/** His line back into objects, or null when it is not a placement. */
export function decodePlacement(raw: string): Placed[] | null {
  let rest = raw.trim();
  const out: Placed[] = [];
  const seen = new Set<string>();
  while (rest.length > 0) {
    const line = LINE_RE.exec(rest);
    const point = line ? null : POINT_RE.exec(rest);
    const m = line ?? point;
    if (!m) {
      return null;
    }
    const id = m[1]!;
    if (seen.has(id)) {
      return null;
    }
    seen.add(id);
    const at = { x: num(m[2]!), y: num(m[3]!) };
    out.push(line ? { kind: 'line', id, at, to: { x: num(m[4]!), y: num(m[5]!) } } : { kind: 'point', id, at });
    rest = rest.slice(m[0].length).replace(/^[\s,]+/u, '');
  }
  return out.length > 0 && out.every(p => [p.at.x, p.at.y, ...(p.kind === 'line' ? [p.to.x, p.to.y] : [])].every(Number.isFinite))
    ? out
    : null;
}

// ---------------------------------------------------------------------------
// A graduated line (pack G0, `comp.PointPlacer`): one axis, a point is its
// abscissa. His placement is one line too, `A(2,5) B(−1)`, judged by the
// same rule as the grid: right within half a graduation.

export interface Axis {
  from: number;
  to: number;
  /** The value of one graduation. */
  step: number;
}

/** The graduation nearest to x, kept on the line. */
export const snapAxis = (a: Axis, x: number): number =>
  snap({ x: [a.from, a.to], y: [0, 1], stepX: a.step, stepY: 1 }, x, 0).x;

/** The line as a grid of one row: a point on it is (x ; 0). */
export const axisGrid = (a: Axis): Grid => ({ x: [a.from, a.to], y: [-1, 1], stepX: a.step, stepY: 1 });

export function encodeAxisPlacement(placed: readonly { id: string; x: number }[]): string {
  return placed.map(p => `${p.id}(${coordText(p.x)})`).join(' ');
}

const AXIS_POINT_RE = new RegExp(`^(${NAME})\\s*\\(\\s*(${NUM})\\s*\\)`, 'u');

/** His line on a graduated line back into points at (x ; 0), or null. */
export function decodeAxisPlacement(raw: string): Placed[] | null {
  let rest = raw.trim();
  const out: Placed[] = [];
  while (rest.length > 0) {
    const m = AXIS_POINT_RE.exec(rest);
    if (!m || out.some(p => p.id === m[1])) {
      return null;
    }
    const x = num(m[2]!);
    if (!Number.isFinite(x)) {
      return null;
    }
    out.push({ kind: 'point', id: m[1]!, at: { x, y: 0 } });
    rest = rest.slice(m[0].length).replace(/^[\s,]+/u, '');
  }
  return out.length > 0 ? out : null;
}
