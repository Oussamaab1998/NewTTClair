/**
 * The views of SolidViewer (pack I, mockup A «Papier, puis tourner par
 * crans»: docs/content/PACK_I_PLAN.md (d)), pure:
 *
 * - the paper's view: the perspective cavalière of the textbooks (receding
 *   edges at 40°, shortened by half);
 * - 24 × 3 turned views: the solid turned about its vertical axis by steps of
 *   15°, seen from three heights; orthographic.
 *
 * In each view an edge is hidden (dashed) when every face it belongs to turns
 * its back to the eye (the solids are convex); a segment the content adds is
 * hidden when it lies in a hidden face, or inside the solid. Every view is
 * computed once per props, never while a finger moves.
 */
import { add3, cross, dot3, makeSpaceModel, mul3, solidOf, spacePositions, v3, type P3, type SolidSpec, type SpacePointDef } from '../../engine/space';

export const YAW_STEPS = 24;
export const TILTS = [12, 28, 55] as const;
/** The paper's view: cavalière, receding edges at 40°, shortened by k. */
const CAV_ANGLE = (40 * Math.PI) / 180;
const CAV_K = 0.5;

export type ViewKey = 'paper' | { yaw: number; tilt: number };

export interface SolidModel {
  pos: ReadonlyMap<string, P3>;
  names: readonly string[];
  shown: readonly string[];
  edges: readonly (readonly [string, string])[];
  faces: readonly (readonly string[])[];
  /** Outward normals of the faces. */
  normals: readonly P3[];
  centre: P3;
}

export interface Projected {
  key: ViewKey;
  /** Screen coordinates (y up), not yet fitted. */
  at: ReadonlyMap<string, { x: number; y: number }>;
  /** For each face: does it face the eye? */
  front: readonly boolean[];
  /** The eye's direction (from the solid towards the eye). */
  eye: P3;
}

/** The solid of the props: its points (the engine's model), edges, faces and their outward normals. */
export function solidModel(solid: SolidSpec | undefined, points: readonly SpacePointDef[]): SolidModel {
  const s = solid ? solidOf(solid) : { points: [], edges: [], faces: [] };
  const defs = [...s.points, ...points];
  const model = makeSpaceModel(defs);
  const pos = spacePositions(model, 1)[0]!;
  const names = model.ids.slice();
  const shown = defs.filter(d => d.hidden !== true).map(d => d.id);
  const verts = s.points.map(d => pos.get(d.id)!);
  const centre: P3 = verts.length > 0 ? mul3(1 / verts.length, verts.reduce((a, b) => add3(a, b), [0, 0, 0] as P3)) : [0, 0, 0];
  const normals = s.faces.map(f => {
    const a = pos.get(f[0]!)!;
    const b = pos.get(f[1]!)!;
    const c = pos.get(f[2]!)!;
    const n = cross(v3(a, b), v3(a, c));
    return dot3(n, v3(centre, a)) < 0 ? mul3(-1, n) : n;
  });
  return { pos, names, shown, edges: s.edges, faces: s.faces, normals, centre };
}

/** The eye's direction and the screen axes of a turned view. */
function axesOf(yawStep: number, tilt: number): { eye: P3; right: P3; up: P3 } {
  // −22.5°: the first turned view looks like the paper's, and no view sees a face edge-on.
  const th = ((yawStep * 15 - 22.5) * Math.PI) / 180;
  const ph = (TILTS[tilt]! * Math.PI) / 180;
  const eye: P3 = [-Math.sin(th) * Math.cos(ph), -Math.cos(th) * Math.cos(ph), Math.sin(ph)];
  const right: P3 = [Math.cos(th), -Math.sin(th), 0];
  const up = cross(eye, right);
  return { eye, right, up };
}

/** Pack I2: where any point of space lands in a view (a round solid's circles), y up. */
export function projector(m: SolidModel, key: ViewKey): { at: (p: P3) => { x: number; y: number }; eye: P3 } {
  if (key === 'paper') {
    const cx = CAV_K * Math.cos(CAV_ANGLE);
    const cy = CAV_K * Math.sin(CAV_ANGLE);
    return { at: p => ({ x: p[0] + cx * p[1], y: p[2] + cy * p[1] }), eye: [cx, -1, cy] };
  }
  const ax = axesOf(key.yaw, key.tilt);
  return {
    at: p => {
      const q = v3(m.centre, p);
      return { x: dot3(q, ax.right), y: dot3(q, ax.up) };
    },
    eye: ax.eye,
  };
}

/** One view of the solid. */
export function project(m: SolidModel, key: ViewKey): Projected {
  const at = new Map<string, { x: number; y: number }>();
  let eye: P3;
  if (key === 'paper') {
    const cx = CAV_K * Math.cos(CAV_ANGLE);
    const cy = CAV_K * Math.sin(CAV_ANGLE);
    for (const [id, p] of m.pos) {
      at.set(id, { x: p[0] + cx * p[1], y: p[2] + cy * p[1] });
    }
    // The receding direction (cx, 1, cy) goes away from the eye.
    eye = [cx, -1, cy];
  } else {
    const ax = axesOf(key.yaw, key.tilt);
    for (const [id, p] of m.pos) {
      const q = v3(m.centre, p);
      at.set(id, { x: dot3(q, ax.right), y: dot3(q, ax.up) });
    }
    eye = ax.eye;
  }
  const front = m.normals.map(n => dot3(n, eye) > 1e-9);
  return { key, at, front, eye };
}

/** Every view: the paper's first, then 24 turns at each of the 3 heights. */
export function allViews(m: SolidModel): Projected[] {
  const out = [project(m, 'paper')];
  for (let tilt = 0; tilt < TILTS.length; tilt++) {
    for (let yaw = 0; yaw < YAW_STEPS; yaw++) {
      out.push(project(m, { yaw, tilt }));
    }
  }
  return out;
}

/** The index in `allViews` of a key. */
export const viewIndex = (key: ViewKey): number => (key === 'paper' ? 0 : 1 + key.tilt * YAW_STEPS + (((key.yaw % YAW_STEPS) + YAW_STEPS) % YAW_STEPS));

/** The faces a segment lies in (both ends in the face's plane). */
function facesOf(m: SolidModel, a: string, b: string): number[] {
  const pa = m.pos.get(a);
  const pb = m.pos.get(b);
  if (!pa || !pb) {
    return [];
  }
  const out: number[] = [];
  m.faces.forEach((f, i) => {
    const o = m.pos.get(f[0]!)!;
    const n = m.normals[i]!;
    const s = Math.max(1e-9, Math.hypot(...n));
    if (Math.abs(dot3(n, v3(o, pa))) / s < 1e-7 && Math.abs(dot3(n, v3(o, pb))) / s < 1e-7) {
      out.push(i);
    }
  });
  return out;
}

/**
 * Is a segment hidden in a view? An edge or a segment in faces: when all its
 * faces turn their back. A segment inside the solid: when it goes behind a
 * front face (its middle is further from the eye than that face's plane).
 */
export function hidden(m: SolidModel, v: Projected, a: string, b: string): boolean {
  if (m.faces.length === 0) {
    return false;
  }
  const fs = facesOf(m, a, b);
  if (fs.length > 0) {
    return fs.every(i => !v.front[i]);
  }
  const pa = m.pos.get(a);
  const pb = m.pos.get(b);
  if (!pa || !pb) {
    return false;
  }
  const mid = mul3(0.5, add3(pa, pb));
  // Inside the solid (behind every face plane): seen through a front face.
  const inside = m.faces.every((f, i) => dot3(m.normals[i]!, v3(m.pos.get(f[0]!)!, mid)) <= 1e-9);
  return inside;
}

/** A point is hidden when every face through it turns its back (a vertex), or it is inside the solid. */
export function pointHidden(m: SolidModel, v: Projected, id: string): boolean {
  const p = m.pos.get(id);
  if (!p || m.faces.length === 0) {
    return false;
  }
  const through = m.faces.map((f, i) => i).filter(i => Math.abs(dot3(m.normals[i]!, v3(m.pos.get(m.faces[i]![0]!)!, p))) / Math.max(1e-9, Math.hypot(...m.normals[i]!)) < 1e-7);
  if (through.length > 0) {
    return through.every(i => !v.front[i]);
  }
  return true;
}

export interface Fit {
  scale: number;
  px: (q: { x: number; y: number }) => { x: number; y: number };
  height: number;
}

/** A view fitted in width × height with a margin (one scale across and up; y down on screen). */
export function fitProjected(
  v: Projected,
  ids: readonly string[],
  width: number,
  height: number,
  pad: number,
  extra: readonly { x: number; y: number }[] = [],
): Fit {
  const qs = [...ids.map(id => v.at.get(id)).filter((q): q is { x: number; y: number } => q !== undefined), ...extra];
  const xs = qs.map(q => q.x);
  const ys = qs.map(q => q.y);
  const x0 = Math.min(...xs);
  const x1 = Math.max(...xs);
  const y0 = Math.min(...ys);
  const y1 = Math.max(...ys);
  const w = Math.max(1e-6, x1 - x0);
  const h = Math.max(1e-6, y1 - y0);
  const scale = Math.min((width - 2 * pad) / w, (height - 2 * pad) / h);
  const ox = (width - w * scale) / 2;
  const oy = (height - h * scale) / 2;
  return {
    scale,
    height,
    px: q => ({ x: ox + (q.x - x0) * scale, y: oy + (y1 - q.y) * scale }),
  };
}

/** Where a name sits: away from the centre of the drawing. */
export function labelOffset(v: Projected, m: SolidModel, id: string, gap: number): { dx: number; dy: number } {
  const q = v.at.get(id)!;
  const ids = m.shown.filter(n => v.at.has(n));
  const cx = ids.reduce((s, n) => s + v.at.get(n)!.x, 0) / Math.max(1, ids.length);
  const cy = ids.reduce((s, n) => s + v.at.get(n)!.y, 0) / Math.max(1, ids.length);
  const dx = q.x - cx;
  const dy = q.y - cy;
  const l = Math.hypot(dx, dy);
  if (l < 1e-9) {
    return { dx: gap, dy: -gap };
  }
  return { dx: (dx / l) * gap, dy: (-dy / l) * gap };
}
