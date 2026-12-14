/**
 * The region of an area (`comp.AreaUnderCurve`, pack D; the owner chose
 * mockup A «Les quatre bords», with B's tap-to-hatch as a mode,
 * docs/content/mockups/area-under-curve-mockups.html).
 *
 * A region is closed by four borders: the curve on top, the curve or the
 * axis below, and two vertical lines x = a and x = b. The student names them
 * (A: four chips) or taps inside the region (B: the engine finds the borders
 * around his finger). Either way his answer travels as ONE readable line,
 * the same on the board, in the events and in a replay:
 *
 *     haut=P; bas=D; x=0..2
 *
 * It is read by a small grammar here, never evaluated. Ids are the chips'
 * (`axe` is the x-axis, `bord` the edge of the figure: a part that no
 * vertical line or curve closes). Nothing here runs while a finger moves: a
 * tap is resolved once, on release.
 */

/** The x-axis as a border. */
export const AXIS_ID = 'axe';
/** No border on that side: the part is open (the edge of the figure). */
export const EDGE_ID = 'bord';

export interface AreaRegion {
  top: string;
  bottom: string;
  /** Two vertical lines, by their ids; the order does not matter. */
  from: string;
  to: string;
}

/** Why a region is not the asked one. */
export type AreaWhy = 'swapped' | 'top' | 'bottom' | 'bounds' | 'open';

export type AreaVerdict = { ok: true } | { ok: false; why: AreaWhy };

/** A border for the engine: its id and its function (the axis is 0). */
export interface AreaBorder {
  id: string;
  f: (x: number) => number;
}

/** A vertical line x = at, by its id. */
export interface AreaCut {
  id: string;
  x: number;
}

// ---------------------------------------------------------------------------
// The region as one line.

export function encodeRegion(r: AreaRegion): string {
  return `haut=${r.top}; bas=${r.bottom}; x=${r.from}..${r.to}`;
}

/** An id in his line: no space, no «;», no «=», and no «..». */
const ID = "[^\\s;=.]+(?:\\.(?!\\.)[^\\s;=.]+)*";
const LINE_RE = new RegExp(
  `^haut\\s*=\\s*(${ID})\\s*;\\s*bas\\s*=\\s*(${ID})\\s*;\\s*x\\s*=\\s*(${ID})\\s*\\.\\.\\s*(${ID})$`,
  'u',
);

/** His line back into a region, or null when it is not one. */
export function decodeRegion(raw: string): AreaRegion | null {
  const m = LINE_RE.exec(raw.trim());
  return m ? { top: m[1]!, bottom: m[2]!, from: m[3]!, to: m[4]! } : null;
}

// ---------------------------------------------------------------------------
// Judging.

/**
 * His region against the asked one. The borders come first (the reason the
 * mockup names: which curve is on top), then the vertical lines.
 */
export function judgeRegion(target: AreaRegion, got: AreaRegion): AreaVerdict {
  const ids = [got.top, got.bottom, got.from, got.to];
  if (ids.includes(EDGE_ID)) {
    return { ok: false, why: 'open' };
  }
  if (got.top === target.bottom && got.bottom === target.top) {
    return { ok: false, why: 'swapped' };
  }
  if (got.top !== target.top) {
    return { ok: false, why: 'top' };
  }
  if (got.bottom !== target.bottom) {
    return { ok: false, why: 'bottom' };
  }
  const same =
    (got.from === target.from && got.to === target.to) || (got.from === target.to && got.to === target.from);
  return same ? { ok: true } : { ok: false, why: 'bounds' };
}

// ---------------------------------------------------------------------------
// Facts about borders (computed when a step is built, and once per pick).

/** Below this, a difference counts as zero (the curves meet). */
const TOUCH = 1e-9;

export type AboveVerdict =
  | { ok: true }
  /** At this x the top is below the bottom (or one is not defined there). */
  | { ok: false; x: number; why: 'below' | 'undefined' | 'equal' };

/**
 * Is `top` ≥ `bottom` on [a, b]? Checked at n + 1 points (ends included),
 * and the two must not be the same curve there (no region at all).
 */
export function aboveOn(top: (x: number) => number, bottom: (x: number) => number, a: number, b: number, n = 400): AboveVerdict {
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  if (!(hi > lo)) {
    return { ok: false, x: lo, why: 'equal' };
  }
  let apart = false;
  for (let i = 0; i <= n; i++) {
    const x = lo + ((hi - lo) * i) / n;
    const d = top(x) - bottom(x);
    if (!Number.isFinite(d)) {
      return { ok: false, x, why: 'undefined' };
    }
    const scale = Math.max(1, Math.abs(top(x)), Math.abs(bottom(x)));
    if (d < -TOUCH * scale) {
      return { ok: false, x, why: 'below' };
    }
    if (d > TOUCH * scale) {
      apart = true;
    }
  }
  return apart ? { ok: true } : { ok: false, x: lo, why: 'equal' };
}

/**
 * The relative position of two borders on [a, b], as the screen says it:
 * `above` (first ≥ second), `below` (first ≤ second), `cross` (both ways).
 */
export function positionOn(
  first: (x: number) => number,
  second: (x: number) => number,
  a: number,
  b: number,
): 'above' | 'below' | 'cross' | 'undefined' {
  const up = aboveOn(first, second, a, b);
  if (up.ok) {
    return 'above';
  }
  if (up.why === 'undefined') {
    return 'undefined';
  }
  const down = aboveOn(second, first, a, b);
  return down.ok ? 'below' : down.why === 'undefined' ? 'undefined' : 'cross';
}

/**
 * The region around a tap (mockup B): between the two vertical lines on
 * each side of x, and the two borders just under and just over y there.
 * A side with no line or no border is the edge (`bord`): the part is open.
 */
export function regionAt(borders: readonly AreaBorder[], cuts: readonly AreaCut[], x: number, y: number): AreaRegion {
  const sorted = [...cuts].sort((p, q) => p.x - q.x);
  const left = sorted.filter(c => c.x <= x).pop();
  const right = sorted.find(c => c.x > x);
  let below: { id: string; v: number } | null = null;
  let above: { id: string; v: number } | null = null;
  for (const b of borders) {
    const v = b.f(x);
    if (!Number.isFinite(v)) {
      continue;
    }
    if (v <= y && (below === null || v > below.v)) {
      below = { id: b.id, v };
    }
    if (v > y && (above === null || v < above.v)) {
      above = { id: b.id, v };
    }
  }
  return {
    top: above?.id ?? EDGE_ID,
    bottom: below?.id ?? EDGE_ID,
    from: left?.id ?? EDGE_ID,
    to: right?.id ?? EDGE_ID,
  };
}

/** The area of 1 u.a. in cm² (one unit is `x` cm across and `y` cm up). */
export const unitSquareCm2 = (unit: { x: number; y: number }): number => unit.x * unit.y;
