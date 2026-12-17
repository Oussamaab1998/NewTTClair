/**
 * Round solids in SolidViewer (pack I2, the owner's version A of
 * docs/content/mockups/solid-viewer-round-mockups.html): the cone, the
 * cylinder and the sphere drawn as in the textbook, pure.
 *
 * - Each solid is named by its points, as the reader names it (vcone(S;O;A),
 *   vcyl(O;O';A), vboule(O;A)): the engine places them, nothing is typed.
 * - A circle is cut in two: the half that faces the eye is plain, the other
 *   dashed (a cylinder's top circle is all plain when seen from above). The
 *   cone's two generatrices and the cylinder's two sides are its outline;
 *   the sphere's outline is a circle, its equator a dashed back half.
 * - A section (`cut`) is a disk perpendicular to the axis (for a sphere: to
 *   the line from its centre), shaded, its back half dashed.
 * - The cone's pattern (`patron`): the sector of radius g and angle 360·r/g,
 *   computed from the points (src/engine/spaceRead.ts `measureOf`).
 *
 * Every shape is a list of screen points (y up, not yet fitted), computed
 * once per view and props.
 */
import { add3, cross, dist3, dot3, mul3, norm3, v3, type P3 } from '../../engine/space';
import { measureOf } from '../../engine/spaceRead';
import { projector, type SolidModel, type ViewKey } from './solidView';

export type RoundSpec =
  | { kind: 'cone'; apex: string; centre: string; rim: string; cut?: Cut; patron?: boolean }
  | { kind: 'cylindre'; centre: string; top: string; rim: string; cut?: Cut }
  | { kind: 'boule'; centre: string; rim: string; cut?: Cut };
/** A section: the centre of its circle and a point of it. */
export interface Cut {
  centre: string;
  rim: string;
}

type Q = { x: number; y: number };
export interface RoundShape {
  /** Plain lines (open polylines). */
  plain: Q[][];
  /** Hidden lines, dashed. */
  dashed: Q[][];
  /** Shaded regions (a section's disk). */
  fills: Q[][];
}

const N = 72;

/** A circle of space: centre c, axis n, radius r, as N points. */
export function circle3(c: P3, n: P3, r: number, count = N): P3[] {
  const k = mul3(1 / norm3(n), n);
  const helper: P3 = Math.abs(k[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
  const u0 = cross(k, helper);
  const u = mul3(1 / norm3(u0), u0);
  const w = cross(k, u);
  return Array.from({ length: count }, (_, i) => {
    const t = (2 * Math.PI * i) / count;
    return add3(c, add3(mul3(r * Math.cos(t), u), mul3(r * Math.sin(t), w)));
  });
}

/** A closed circle cut into runs where `keep` holds and where it does not (each run an open polyline). */
function runs<T>(pts: readonly T[], keep: (p: T) => boolean): { on: T[][]; off: T[][] } {
  const flags = pts.map(keep);
  const on: T[][] = [];
  const off: T[][] = [];
  if (flags.every(f => f) || flags.every(f => !f)) {
    (flags[0] ? on : off).push([...pts, pts[0]!]);
    return { on, off };
  }
  const start = flags.findIndex((f, i) => f !== flags[(i + pts.length - 1) % pts.length]);
  let cur: T[] = [pts[(start + pts.length - 1) % pts.length]!];
  let state = flags[start]!;
  for (let k = 0; k <= pts.length; k++) {
    const i = (start + k) % pts.length;
    if (flags[i] !== state || k === pts.length) {
      cur.push(pts[i]!);
      (state ? on : off).push(cur);
      cur = [pts[(i + pts.length - 1) % pts.length]!, pts[i]!];
      state = flags[i]!;
      continue;
    }
    cur.push(pts[i]!);
  }
  return { on, off };
}

/** Is q inside the closed screen polygon? */
function inside(q: Q, poly: readonly Q[]): boolean {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]!;
    const b = poly[j]!;
    if (a.y > q.y !== b.y > q.y && q.x < ((b.x - a.x) * (q.y - a.y)) / (b.y - a.y) + a.x) {
      c = !c;
    }
  }
  return c;
}

/** The axis, the main circle and the section of a round solid, in space. */
function partsOf(m: SolidModel, r: RoundSpec) {
  const g = (id: string): P3 => {
    const p = m.pos.get(id);
    if (!p) {
      throw new Error(`round solid: no point ${id}`);
    }
    return p;
  };
  const c = g(r.centre);
  const rad = dist3(c, g(r.rim));
  const axis: P3 = r.kind === 'cone' ? v3(c, g(r.apex)) : r.kind === 'cylindre' ? v3(c, g(r.top)) : [0, 0, 1];
  let cut: { c: P3; n: P3; r: number } | null = null;
  if (r.cut) {
    const cc = g(r.cut.centre);
    const along = v3(c, cc);
    const n = r.kind === 'boule' && norm3(along) > 1e-9 ? along : axis;
    cut = { c: cc, n, r: dist3(cc, g(r.cut.rim)) };
  }
  return { g, c, rad, axis, cut };
}

/** The textbook drawing of a round solid in one view. */
export function roundShape(m: SolidModel, r: RoundSpec, key: ViewKey): RoundShape {
  const { at, eye } = projector(m, key);
  const { g, c, rad, axis, cut } = partsOf(m, r);
  const out: RoundShape = { plain: [], dashed: [], fills: [] };
  const toScreen = (ps: readonly P3[]) => ps.map(at);
  /** A circle with its back half dashed (the half whose points look away from the eye). */
  const halfHidden = (cc: P3, n: P3, rr: number, allPlain = false) => {
    const pts = circle3(cc, n, rr);
    if (allPlain) {
      out.plain.push(toScreen([...pts, pts[0]!]));
      return pts;
    }
    const { on, off } = runs(pts, p => dot3(v3(cc, p), eye) >= 0);
    on.forEach(x => out.plain.push(toScreen(x)));
    off.forEach(x => out.dashed.push(toScreen(x)));
    return pts;
  };
  if (r.kind === 'cone') {
    const S = g(r.apex);
    const base = halfHidden(c, axis, rad);
    const qs = toScreen(base);
    const s = at(S);
    if (!inside(s, qs)) {
      // The two generatrices of the outline: the extreme directions from the apex.
      const o = at(c);
      const ref = Math.atan2(o.y - s.y, o.x - s.x);
      const ang = qs.map(q => {
        let d = Math.atan2(q.y - s.y, q.x - s.x) - ref;
        if (d > Math.PI) {
          d -= 2 * Math.PI;
        }
        if (d < -Math.PI) {
          d += 2 * Math.PI;
        }
        return d;
      });
      const hi = ang.indexOf(Math.max(...ang));
      const lo = ang.indexOf(Math.min(...ang));
      out.plain.push([s, qs[hi]!], [s, qs[lo]!]);
    }
    out.dashed.push([s, at(c)]);
  } else if (r.kind === 'cylindre') {
    const top = g(r.top);
    const bottom = halfHidden(c, axis, rad);
    const fromAbove = dot3(axis, eye) >= 0;
    halfHidden(top, axis, rad, fromAbove);
    const qa = at(c);
    const qb = at(top);
    const d = { x: qb.x - qa.x, y: qb.y - qa.y };
    const perp = { x: -d.y, y: d.x };
    const qs = toScreen(bottom);
    const score = qs.map(q => (q.x - qa.x) * perp.x + (q.y - qa.y) * perp.y);
    for (const i of [score.indexOf(Math.max(...score)), score.indexOf(Math.min(...score))]) {
      const q = qs[i]!;
      out.plain.push([q, { x: q.x + d.x, y: q.y + d.y }]);
    }
    out.dashed.push([qa, qb]);
  } else {
    // The outline: the circle of radius r around the centre, on the screen.
    const o = at(c);
    out.plain.push(
      Array.from({ length: N + 1 }, (_, i) => {
        const t = (2 * Math.PI * i) / N;
        return { x: o.x + rad * Math.cos(t), y: o.y + rad * Math.sin(t) };
      }),
    );
    halfHidden(c, [0, 0, 1], rad);
  }
  if (cut) {
    const pts = circle3(cut.c, cut.n, cut.r);
    out.fills.push(toScreen(pts));
    const { on, off } = runs(pts, p => dot3(v3(cut.c, p), eye) >= 0);
    on.forEach(x => out.plain.push(toScreen(x)));
    off.forEach(x => out.dashed.push(toScreen(x)));
  }
  return out;
}

/** The cone's pattern: the sector of radius g = SA and angle 360·r/g (degrees), the engine's. */
export function conePatron(m: SolidModel, r: Extract<RoundSpec, { kind: 'cone' }>): { g: number; degrees: number; arc: Q[] } {
  const S = m.pos.get(r.apex)!;
  const O = m.pos.get(r.centre)!;
  const A = m.pos.get(r.rim)!;
  const degrees = measureOf('secteur', [S, O, A]);
  const g = dist3(S, A);
  const steps = Math.max(8, Math.round(degrees / 5));
  const start = Math.PI / 2 + (degrees * Math.PI) / 360;
  const arc = Array.from({ length: steps + 1 }, (_, i) => {
    const t = start - ((degrees * Math.PI) / 180) * (i / steps);
    return { x: g * Math.cos(t), y: g * Math.sin(t) };
  });
  return { g, degrees, arc };
}

/** Every screen point of the round solids in a view (to fit the drawing). */
export const roundExtent = (shapes: readonly RoundShape[]): Q[] => shapes.flatMap(s => [...s.plain.flat(), ...s.dashed.flat()]);
