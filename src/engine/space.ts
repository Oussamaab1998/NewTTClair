/**
 * engine.space, the space-geometry engine (pack I: docs/content/PACK_I_PLAN.md
 * (b)): pack G1's hidden repère, in three dimensions.
 *
 * - An exercise describes its solid as a short list of points
 *   (`SpacePointDef`): a preset solid (cube, pavé, tétraèdre, pyramide) gives
 *   its vertices with the paper's letters; the others come from numbers
 *   (A(1 ; 1 ; 1) in a repère) or are built from earlier ones (a midpoint, the
 *   centre of a face, the point at k of a segment, A + Σ k·→PQ, the foot on a
 *   line or a plane, where a line meets a plane). This is what our
 *   `check_*.py` scripts do.
 * - A solid given by numbers has one position. A free solid («ABCD est un
 *   tétraèdre») gets 6: the drawing (`at`) first, then random ones that avoid
 *   flat shapes. A value or a claim must hold in every position.
 * - Coordinates are read in the exercise's repère: the canonical one, or
 *   (A, →AB, →AD, →AE) made of the solid's edges (`SpaceFrame`).
 * - Planes, lines and spheres; distances, projections, intersections; the
 *   claim tests (alignés, coplanaires, ∥ and ⊥ between lines and planes, ∈,
 *   ⊂, the nature of a face) with a tolerance scaled to the figure.
 *
 * Pure numbers: no parser, no eval. Content mistakes (a point built from a
 * later one, a line parallel to the plane it should meet) throw EngineError.
 */
import { rng } from './expression/equivalence';
import { EngineError } from './rational';
import { readSpSide, sameSpVal, spaceScope, spValue, type SpVal } from './spaceRead';

export type P3 = readonly [number, number, number];

/** Relative tolerance of the claim tests (the scripts use 1e-9). */
export const SPACE_EPS = 1e-9;

export const v3 = (p: P3, q: P3): P3 => [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
export const add3 = (p: P3, u: P3): P3 => [p[0] + u[0], p[1] + u[1], p[2] + u[2]];
export const mul3 = (k: number, u: P3): P3 => [k * u[0], k * u[1], k * u[2]];
export const dot3 = (u: P3, v: P3): number => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
export const cross = (u: P3, v: P3): P3 => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
export const norm3 = (u: P3): number => Math.hypot(u[0], u[1], u[2]);
export const dist3 = (p: P3, q: P3): number => norm3(v3(p, q));
export const det3 = (u: P3, v: P3, w: P3): number => dot3(u, cross(v, w));
export const mid3 = (p: P3, q: P3): P3 => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2];
export const centre3 = (ps: readonly P3[]): P3 => mul3(1 / ps.length, ps.reduce((a, p) => add3(a, p), [0, 0, 0] as P3));

/** a ≈ b, relative to the size of the numbers (and an absolute floor of eps). */
export const close3 = (a: number, b: number, eps = SPACE_EPS): boolean => Math.abs(a - b) <= eps * Math.max(1, Math.abs(a), Math.abs(b));

/** u and v colinear (the zero vector is colinear to every vector). */
export const colinear = (u: P3, v: P3, eps = SPACE_EPS): boolean => norm3(cross(u, v)) <= eps * Math.max(1, norm3(u) * norm3(v));

/** u ⟂ v. */
export const orthogonal = (u: P3, v: P3, eps = SPACE_EPS): boolean => Math.abs(dot3(u, v)) <= eps * Math.max(1, norm3(u) * norm3(v));

/** u, v, w coplanar. */
export const coplanarVectors = (u: P3, v: P3, w: P3, eps = SPACE_EPS): boolean =>
  Math.abs(det3(u, v, w)) <= eps * Math.max(1, norm3(u) * norm3(v) * norm3(w));

// ---------------------------------------------------------------------------
// Planes, lines, spheres.

/** A plane n·M + d = 0 (n ≠ 0). */
export interface Plane3 {
  n: P3;
  d: number;
}
/** A line through p directed by u (u ≠ 0). */
export interface Line3 {
  p: P3;
  u: P3;
}
export interface Sphere3 {
  c: P3;
  r: number;
}

export function planeOf(a: P3, b: P3, c: P3): Plane3 {
  const n = cross(v3(a, b), v3(a, c));
  if (norm3(n) <= SPACE_EPS * Math.max(1, dist3(a, b) * dist3(a, c))) {
    throw new EngineError('space: three aligned points make no plane');
  }
  return { n, d: -dot3(n, a) };
}
export const planeByNormal = (p: P3, n: P3): Plane3 => {
  if (norm3(n) === 0) {
    throw new EngineError('space: a plane needs a non-zero normal vector');
  }
  return { n, d: -dot3(n, p) };
};
export const planeAt = (pl: Plane3, m: P3): number => dot3(pl.n, m) + pl.d;
export const distToPlane = (m: P3, pl: Plane3): number => Math.abs(planeAt(pl, m)) / norm3(pl.n);
/** The orthogonal projection of m on the plane. */
export const footOnPlane = (m: P3, pl: Plane3): P3 => add3(m, mul3(-planeAt(pl, m) / dot3(pl.n, pl.n), pl.n));
/** The orthogonal projection of m on the line. */
export const footOnLine = (m: P3, l: Line3): P3 => add3(l.p, mul3(dot3(v3(l.p, m), l.u) / dot3(l.u, l.u), l.u));
export const distToLine = (m: P3, l: Line3): number => norm3(cross(v3(l.p, m), l.u)) / norm3(l.u);

/** Where the line meets the plane (null: parallel). */
export function linePlane(l: Line3, pl: Plane3): P3 | null {
  const k = dot3(pl.n, l.u);
  if (Math.abs(k) <= SPACE_EPS * norm3(pl.n) * norm3(l.u)) {
    return null;
  }
  return add3(l.p, mul3(-planeAt(pl, l.p) / k, l.u));
}

/** The line where two planes meet (null: parallel). */
export function planePlane(a: Plane3, b: Plane3): Line3 | null {
  const u = cross(a.n, b.n);
  const uu = dot3(u, u);
  if (Math.sqrt(uu) <= SPACE_EPS * norm3(a.n) * norm3(b.n)) {
    return null;
  }
  // The point of the line nearest the origin.
  const p = mul3(1 / uu, add3(mul3(-a.d, cross(b.n, u)), mul3(-b.d, cross(u, a.n))));
  return { p, u };
}

/** The circle a plane cuts on a sphere (null: they do not meet; r = 0: tangent). */
export function sphereSection(s: Sphere3, pl: Plane3): { c: P3; r: number } | null {
  const d = distToPlane(s.c, pl);
  if (d > s.r * (1 + SPACE_EPS)) {
    return null;
  }
  return { c: footOnPlane(s.c, pl), r: Math.sqrt(Math.max(0, s.r * s.r - d * d)) };
}

// ---------------------------------------------------------------------------
// The figure: points as content writes them.

type Pair = readonly [string, string];
type Triple = readonly [string, string, string];

export type SpacePointDef = { id: string; hidden?: boolean } & (
  | { at: P3 }
  /** A free point: `at` on the drawing, random in the other positions. */
  | { free: true; at: P3 }
  | { mid: Pair }
  /** A + k·→AB. */
  | { along: Pair; k: number }
  /** The isobarycentre (the centre of a face, of a solid). */
  | { centre: readonly string[] }
  /** from + Σ k·→PQ (the point a vector line defines: →AM = →AB + →AE). */
  | { combo: { from: string; terms: readonly (readonly [number, string, string])[] } }
  /** The orthogonal projection on a plane or a line. */
  | { foot: { of: string; plane: Triple } }
  | { foot: { of: string; line: Pair } }
  /** Where the line (PQ) meets the plane (ABC). */
  | { meet: { line: Pair; plane: Triple } }
);

export interface SpaceModel {
  defs: readonly SpacePointDef[];
  ids: readonly string[];
  /** Some point moves: 6 positions. */
  free: boolean;
}
export type SpacePos = ReadonlyMap<string, P3>;

const ID = /^[A-Za-z][A-Za-z0-9_']{0,5}$/;

function refsOf(d: SpacePointDef): string[] {
  if ('mid' in d) {
    return [...d.mid];
  }
  if ('along' in d) {
    return [...d.along];
  }
  if ('centre' in d) {
    return [...d.centre];
  }
  if ('combo' in d) {
    return [d.combo.from, ...d.combo.terms.flatMap(t => [t[1], t[2]])];
  }
  if ('foot' in d) {
    return [d.foot.of, ...('plane' in d.foot ? d.foot.plane : d.foot.line)];
  }
  if ('meet' in d) {
    return [...d.meet.line, ...d.meet.plane];
  }
  return [];
}

export function makeSpaceModel(defs: readonly SpacePointDef[]): SpaceModel {
  const seen = new Set<string>();
  for (const d of defs) {
    if (!ID.test(d.id)) {
      throw new EngineError(`space: «${d.id}» is not a point name`);
    }
    if (seen.has(d.id)) {
      throw new EngineError(`space: the point ${d.id} is defined twice`);
    }
    for (const r of refsOf(d)) {
      if (!seen.has(r)) {
        throw new EngineError(`space: ${d.id} is built from ${r}, which is not defined before it`);
      }
    }
    if ('centre' in d && d.centre.length < 2) {
      throw new EngineError(`space: the centre ${d.id} needs 2 points or more`);
    }
    seen.add(d.id);
  }
  return { defs, ids: defs.map(d => d.id), free: defs.some(d => 'free' in d) };
}

function build(d: SpacePointDef, pos: Map<string, P3>, freeAt: P3 | null): P3 {
  const g = (id: string): P3 => pos.get(id)!;
  if ('at' in d) {
    return freeAt ?? d.at;
  }
  if ('mid' in d) {
    return mid3(g(d.mid[0]), g(d.mid[1]));
  }
  if ('along' in d) {
    return add3(g(d.along[0]), mul3(d.k, v3(g(d.along[0]), g(d.along[1]))));
  }
  if ('centre' in d) {
    return centre3(d.centre.map(g));
  }
  if ('combo' in d) {
    return d.combo.terms.reduce((p, [k, a, b]) => add3(p, mul3(k, v3(g(a), g(b)))), g(d.combo.from));
  }
  if ('foot' in d) {
    const m = g(d.foot.of);
    if ('plane' in d.foot) {
      const [a, b, c] = d.foot.plane;
      return footOnPlane(m, planeOf(g(a), g(b), g(c)));
    }
    const [a, b] = d.foot.line;
    return footOnLine(m, { p: g(a), u: v3(g(a), g(b)) });
  }
  const [p, q] = d.meet.line;
  const [a, b, c] = d.meet.plane;
  const x = linePlane({ p: g(p), u: v3(g(p), g(q)) }, planeOf(g(a), g(b), g(c)));
  if (!x) {
    throw new EngineError(`space: (${p}${q}) does not meet the plane (${a}${b}${c}) for ${d.id}`);
  }
  return x;
}

export const SPACE_POSITIONS = 6;

/** Free points too close to a plane through three others make a flat solid. */
function flat(pos: Map<string, P3>, free: readonly string[]): boolean {
  const ps = free.map(id => pos.get(id)!);
  for (let i = 0; i < ps.length; i++) {
    for (let j = i + 1; j < ps.length; j++) {
      if (dist3(ps[i]!, ps[j]!) < 0.5) {
        return true;
      }
    }
  }
  if (ps.length >= 4) {
    const [a, b, c, d] = ps as [P3, P3, P3, P3];
    const vol = Math.abs(det3(v3(a, b), v3(a, c), v3(a, d)));
    if (vol < 0.5) {
      return true;
    }
  }
  return false;
}

/** The positions of the figure: one when nothing is free, else the drawing then 5 random ones. */
export function spacePositions(model: SpaceModel, count = SPACE_POSITIONS, seed = 11): SpacePos[] {
  const once = (freeAt: (id: string, at: P3) => P3 | null): Map<string, P3> => {
    const pos = new Map<string, P3>();
    for (const d of model.defs) {
      const p = build(d, pos, 'free' in d ? freeAt(d.id, d.at) : null);
      if (!p.every(Number.isFinite)) {
        throw new EngineError(`space: the point ${d.id} cannot be built`);
      }
      pos.set(d.id, p);
    }
    return pos;
  };
  const first = once(() => null);
  if (!model.free) {
    return [first];
  }
  const free = model.defs.filter(d => 'free' in d).map(d => d.id);
  const r = rng(seed);
  const out: SpacePos[] = [first];
  let tries = 0;
  while (out.length < count) {
    if (++tries > 400) {
      throw new EngineError('space: no non-flat position of the free points was found');
    }
    try {
      const pos = once(() => [r() * 8 - 4, r() * 8 - 4, r() * 8 - 4]);
      if (!flat(pos, free)) {
        out.push(pos);
      }
    } catch (e) {
      if (!(e instanceof EngineError)) {
        throw e;
      }
    }
  }
  return out;
}

export function atS(pos: SpacePos, id: string): P3 {
  const p = pos.get(id);
  if (!p) {
    throw new EngineError(`space: no point ${id}`);
  }
  return p;
}

/** The size of the figure: the claim tolerance scales with it. */
export function scaleOf3(pos: SpacePos): number {
  let m = 1;
  for (const p of pos.values()) {
    m = Math.max(m, Math.abs(p[0]), Math.abs(p[1]), Math.abs(p[2]));
  }
  return m;
}

// ---------------------------------------------------------------------------
// The repère: canonical, or made of the solid's edges.

export interface SpaceFrame {
  origin: string;
  axes: readonly [Pair, Pair, Pair];
}

/** The coordinates of m in the frame (null frame: the canonical one). */
export function coordsIn(pos: SpacePos, frame: SpaceFrame | null, m: P3): P3 {
  if (!frame) {
    return m;
  }
  const o = atS(pos, frame.origin);
  const [i, j, k] = frame.axes.map(([a, b]) => v3(atS(pos, a), atS(pos, b))) as [P3, P3, P3];
  return componentsIn([i, j, k], v3(o, m));
}

/** The components of w in the base (i, j, k) (Cramer). */
export function componentsIn(base: readonly [P3, P3, P3], w: P3): P3 {
  const [i, j, k] = base;
  const d = det3(i, j, k);
  if (Math.abs(d) <= SPACE_EPS * Math.max(1, norm3(i) * norm3(j) * norm3(k))) {
    throw new EngineError('space: the three vectors of the repère are coplanar');
  }
  return [det3(w, j, k) / d, det3(i, w, k) / d, det3(i, j, w) / d];
}

/** The components of a vector in the frame. */
export function vectorIn(pos: SpacePos, frame: SpaceFrame | null, u: P3): P3 {
  if (!frame) {
    return u;
  }
  const [i, j, k] = frame.axes.map(([a, b]) => v3(atS(pos, a), atS(pos, b))) as [P3, P3, P3];
  return componentsIn([i, j, k], u);
}

/** Is the frame orthonormal (lengths, distances and · read from coordinates)? */
export function orthonormal(pos: SpacePos, frame: SpaceFrame | null): boolean {
  if (!frame) {
    return true;
  }
  const [i, j, k] = frame.axes.map(([a, b]) => v3(atS(pos, a), atS(pos, b))) as [P3, P3, P3];
  return [i, j, k].every(u => close3(norm3(u), 1)) && orthogonal(i, j) && orthogonal(j, k) && orthogonal(i, k);
}

// ---------------------------------------------------------------------------
// Preset solids: the paper's letters, the edges and faces the viewer draws.

export type SolidSpec =
  | { kind: 'cube'; a?: number; names?: string }
  | { kind: 'pave'; a: number; b: number; c: number; names?: string }
  /** A tetrahedron: its four points (free: «ABCD est un tétraèdre», checked in 6 positions). */
  | { kind: 'tetra'; at: readonly [P3, P3, P3, P3]; names?: string; free?: boolean }
  /** A pyramid on a square base of side a, apex above the centre at height h; names: base then apex («ABCDS»). */
  | { kind: 'pyramid'; a: number; h: number; names?: string };

export interface Solid {
  points: SpacePointDef[];
  edges: Pair[];
  faces: string[][];
}

function box(a: number, b: number, c: number, names: string): Solid {
  const n = [...names];
  if (n.length !== 8) {
    throw new EngineError('space: a cube or a pavé has 8 names (ABCDEFGH)');
  }
  const [A, B, C, D, E, F, G, H] = n as [string, string, string, string, string, string, string, string];
  const at: [string, P3][] = [
    [A, [0, 0, 0]],
    [B, [a, 0, 0]],
    [C, [a, b, 0]],
    [D, [0, b, 0]],
    [E, [0, 0, c]],
    [F, [a, 0, c]],
    [G, [a, b, c]],
    [H, [0, b, c]],
  ];
  const faces = [
    [A, B, C, D],
    [E, F, G, H],
    [A, B, F, E],
    [B, C, G, F],
    [C, D, H, G],
    [D, A, E, H],
  ];
  return { points: at.map(([id, p]) => ({ id, at: p })), edges: edgesOf(faces), faces };
}

function edgesOf(faces: readonly (readonly string[])[]): Pair[] {
  const out: Pair[] = [];
  const seen = new Set<string>();
  for (const f of faces) {
    for (let i = 0; i < f.length; i++) {
      const a = f[i]!;
      const b = f[(i + 1) % f.length]!;
      const key = [a, b].sort().join('|');
      if (!seen.has(key)) {
        seen.add(key);
        out.push([a, b]);
      }
    }
  }
  return out;
}

export function solidOf(s: SolidSpec): Solid {
  switch (s.kind) {
    case 'cube':
      return box(s.a ?? 1, s.a ?? 1, s.a ?? 1, s.names ?? 'ABCDEFGH');
    case 'pave':
      return box(s.a, s.b, s.c, s.names ?? 'ABCDEFGH');
    case 'tetra': {
      const n = [...(s.names ?? 'ABCD')];
      if (n.length !== 4) {
        throw new EngineError('space: a tetrahedron has 4 names');
      }
      const [A, B, C, D] = n as [string, string, string, string];
      const faces = [
        [A, B, C],
        [A, B, D],
        [A, C, D],
        [B, C, D],
      ];
      return {
        points: n.map((id, i) => (s.free ? { id, free: true as const, at: s.at[i]! } : { id, at: s.at[i]! })),
        edges: edgesOf(faces),
        faces,
      };
    }
    case 'pyramid': {
      const n = [...(s.names ?? 'ABCDS')];
      if (n.length !== 5) {
        throw new EngineError('space: a square pyramid has 5 names (ABCDS)');
      }
      const [A, B, C, D, S] = n as [string, string, string, string, string];
      const a = s.a;
      const faces = [
        [A, B, C, D],
        [A, B, S],
        [B, C, S],
        [C, D, S],
        [D, A, S],
      ];
      const at: [string, P3][] = [
        [A, [0, 0, 0]],
        [B, [a, 0, 0]],
        [C, [a, a, 0]],
        [D, [0, a, 0]],
        [S, [a / 2, a / 2, s.h]],
      ];
      return { points: at.map(([id, p]) => ({ id, at: p })), edges: edgesOf(faces), faces };
    }
  }
}

// ---------------------------------------------------------------------------
// Claims on the figure.

/** A line (two points) or a plane (three points). */
export type SpaceObj = { line: Pair } | { plane: Triple };

export type SpaceClaim =
  | { kind: 'aligned'; points: readonly string[]; not?: boolean }
  | { kind: 'coplanar'; points: readonly string[]; not?: boolean }
  | { kind: 'parallel'; a: SpaceObj; b: SpaceObj }
  /** Orthogonal lines, a line ⟂ a plane, perpendicular planes. */
  | { kind: 'perpendicular'; a: SpaceObj; b: SpaceObj }
  | { kind: 'in'; point: string; obj: SpaceObj; not?: boolean }
  | { kind: 'contained'; line: Pair; plane: Triple }
  | { kind: 'midpoint'; point: string; of: Pair }
  | { kind: 'equal_lengths'; a: Pair; b: Pair }
  | { kind: 'same_point'; a: string; b: string }
  /** Two lines: sécantes (coplanar, not parallel) or non coplanaires. */
  | { kind: 'secant'; a: Pair; b: Pair }
  | { kind: 'skew'; a: Pair; b: Pair }
  | { kind: 'nature'; shape: 'parallelogramme' | 'rectangle' | 'losange' | 'carré'; v: readonly [string, string, string, string] }
  | { kind: 'triangle'; shape: 'rectangle' | 'isocèle' | 'équilatéral'; v: Triple; at?: string }
  // Pack I2 (the space reason cards' claims).
  /** «(ABC) ∩ (DEF) = (MN)»: two planes meet along the line (MN). */
  | { kind: 'meet_line'; a: Triple; b: Triple; line: Pair }
  /** «(MN) ∩ (ABC) = {K}», «(AB) ∩ (CD) = {K}»: a line meets a plane or a line at K only. */
  | { kind: 'meet_point'; a: Pair; b: SpaceObj; point: string }
  /** «(AB) et (CD) non parallèles», «(AB) ∦ (ABC)». */
  | { kind: 'not_parallel'; a: SpaceObj; b: SpaceObj }
  /** «(MN) ⊄ (ABC)». */
  | { kind: 'not_contained'; line: Pair; plane: Triple }
  /** «(ABG) et (CDE) distincts», «U ≠ V». */
  | { kind: 'distinct'; a: SpaceThing; b: SpaceThing }
  /** «I ∈ [AB]». */
  | { kind: 'on_segment'; point: string; of: Pair }
  /** «(MNP) plan médiateur de [AB]». */
  | { kind: 'mediator_plane'; plane: Triple; of: Pair }
  /** «(MN) médiatrice de [AB]» (in the plane of A, B, M, N). */
  | { kind: 'mediator_line'; line: Pair; of: Pair }
  /** «G centre de gravité de ABC», «U centre de ADHE» (the isobarycentre). */
  | { kind: 'centroid'; point: string; of: readonly string[] }
  /** «ABCDEFGH pavé droit», «… cube», «ABCDEF prisme droit». */
  | { kind: 'solid'; shape: 'pavé' | 'cube' | 'prisme'; v: readonly string[] }
  /** «A, M, B et A, N, C dans le même ordre». */
  | { kind: 'same_order'; first: Triple; second: Triple }
  /** «A et C de part et d'autre de (BD)», «… du même côté de …» (in the plane of the four points). */
  | { kind: 'sides'; same: boolean; a: string; b: string; line: Pair }
  /** «MN = BC/2», «→AB·→CD = 0», «det(→AB ; →AD ; →AE) > 0»: sides read by the line reader, computed in each position. */
  | { kind: 'relation'; op: '=' | '≠' | '>' | '<'; sides: readonly string[] };

/** A line, a plane or a point (what «distincts» compares). */
export type SpaceThing = SpaceObj | { point: string };

const dirOf = (pos: SpacePos, l: Pair): P3 => v3(atS(pos, l[0]), atS(pos, l[1]));
const planeIn = (pos: SpacePos, p: Triple): Plane3 => planeOf(atS(pos, p[0]), atS(pos, p[1]), atS(pos, p[2]));

/** The parameter of m on (ab): a + t·→ab (NaN when m is off the line). */
function paramOn(a: P3, b: P3, m: P3, eps: number): number {
  const u = v3(a, b);
  const w = v3(a, m);
  if (!colinear(u, w, eps)) {
    return Number.NaN;
  }
  return dot3(u, w) / dot3(u, u);
}

/** The values of a relation's sides in this position (null: one has none). */
function relationValues(pos: SpacePos, sides: readonly string[]): SpVal[] | null {
  const scope = spaceScope(pos as ReadonlyMap<string, readonly [number, number, number]>);
  const out: SpVal[] = [];
  for (const t of sides) {
    const a = readSpSide(t, scope);
    const v = a ? spValue(a, scope) : null;
    if (v === null) {
      return null;
    }
    out.push(v);
  }
  return out;
}

/** The pack-I2 claims (the others are in spaceClaimAt). */
function moreClaimAt(pos: SpacePos, c: SpaceClaim, eps: number): boolean {
  const g = (id: string) => atS(pos, id);
  const inPlane = (id: string, p: Triple): boolean => {
    const pl = planeIn(pos, p);
    return Math.abs(planeAt(pl, g(id))) <= eps * Math.max(1, norm3(pl.n));
  };
  const onLine = (id: string, l: Pair): boolean => colinear(dirOf(pos, l), v3(g(l[0]), g(id)), eps);
  const parallelObjs = (a: SpaceObj, b: SpaceObj) => spaceClaimAt(pos, { kind: 'parallel', a, b });
  switch (c.kind) {
    case 'meet_line':
      return (
        !parallelObjs({ plane: c.a }, { plane: c.b }) &&
        dist3(g(c.line[0]), g(c.line[1])) > eps &&
        c.line.every(id => inPlane(id, c.a) && inPlane(id, c.b))
      );
    case 'meet_point': {
      if (!onLine(c.point, c.a)) {
        return false;
      }
      if ('plane' in c.b) {
        return !parallelObjs({ line: c.a }, c.b) && inPlane(c.point, c.b.plane);
      }
      return spaceClaimAt(pos, { kind: 'secant', a: c.a, b: c.b.line }) && onLine(c.point, c.b.line);
    }
    case 'not_parallel':
      return !parallelObjs(c.a, c.b);
    case 'not_contained':
      return !spaceClaimAt(pos, { kind: 'contained', line: c.line, plane: c.plane });
    case 'distinct': {
      const { a, b } = c;
      if ('point' in a && 'point' in b) {
        return dist3(g(a.point), g(b.point)) > eps;
      }
      if ('plane' in a && 'plane' in b) {
        return !b.plane.every(id => inPlane(id, a.plane));
      }
      if ('line' in a && 'line' in b) {
        return !b.line.every(id => onLine(id, a.line));
      }
      return true;
    }
    case 'on_segment': {
      const t = paramOn(g(c.of[0]), g(c.of[1]), g(c.point), eps);
      return Number.isFinite(t) && t >= -1e-9 && t <= 1 + 1e-9;
    }
    case 'mediator_plane': {
      const m = mid3(g(c.of[0]), g(c.of[1]));
      const pl = planeIn(pos, c.plane);
      return Math.abs(planeAt(pl, m)) <= eps * Math.max(1, norm3(pl.n)) && colinear(dirOf(pos, c.of), pl.n, eps);
    }
    case 'mediator_line': {
      const m = mid3(g(c.of[0]), g(c.of[1]));
      const u = dirOf(pos, c.line);
      return (
        colinear(u, v3(g(c.line[0]), m), eps) &&
        orthogonal(u, dirOf(pos, c.of), eps) &&
        spaceClaimAt(pos, { kind: 'coplanar', points: [...c.of, ...c.line] })
      );
    }
    case 'centroid':
      return dist3(g(c.point), centre3(c.of.map(g))) <= eps;
    case 'solid': {
      const v = c.v.map(g);
      if (c.shape === 'prisme') {
        const [a, b, cc, d, e, f] = v as [P3, P3, P3, P3, P3, P3];
        const u = v3(a, d);
        return (
          !colinear(v3(a, b), v3(a, cc), eps) &&
          dist3(v3(b, e), u) <= eps &&
          dist3(v3(cc, f), u) <= eps &&
          orthogonal(u, v3(a, b), eps) &&
          orthogonal(u, v3(a, cc), eps) &&
          norm3(u) > eps
        );
      }
      const [a, b, cc, d, e, f, gg, h] = v as [P3, P3, P3, P3, P3, P3, P3, P3];
      const ab = v3(a, b);
      const ad = v3(a, d);
      const ae = v3(a, e);
      const right =
        dist3(v3(d, cc), ab) <= eps &&
        orthogonal(ab, ad, eps) &&
        orthogonal(ab, ae, eps) &&
        orthogonal(ad, ae, eps) &&
        [ab, ad, ae].every(w => norm3(w) > eps) &&
        dist3(v3(b, f), ae) <= eps &&
        dist3(v3(cc, gg), ae) <= eps &&
        dist3(v3(d, h), ae) <= eps;
      return c.shape === 'pavé' ? right : right && close3(norm3(ab), norm3(ad), eps) && close3(norm3(ab), norm3(ae), eps);
    }
    case 'same_order': {
      const order = ([a, m, b]: Triple): number => {
        const t = paramOn(g(a), g(b), g(m), eps);
        return Number.isNaN(t) ? Number.NaN : t < 0 ? 0 : t < 1 ? 1 : 2;
      };
      const o1 = order(c.first);
      return c.first[0] === c.second[0] && Number.isFinite(o1) && o1 === order(c.second);
    }
    case 'sides': {
      const [p, q] = c.line.map(g) as [P3, P3];
      const u = v3(p, q);
      const ka = cross(u, v3(p, g(c.a)));
      const kb = cross(u, v3(p, g(c.b)));
      if (!spaceClaimAt(pos, { kind: 'coplanar', points: [c.a, c.b, ...c.line] }) || norm3(ka) <= eps || norm3(kb) <= eps) {
        return false;
      }
      return c.same ? dot3(ka, kb) > 0 : dot3(ka, kb) < 0;
    }
    case 'relation': {
      const vs = relationValues(pos, c.sides);
      if (!vs) {
        return false;
      }
      if (c.op === '=') {
        return vs.every(v => sameSpVal(v, vs[0]!));
      }
      if (c.op === '≠') {
        return !sameSpVal(vs[0]!, vs[1]!);
      }
      const [x, y] = vs as [SpVal, SpVal];
      if (typeof x !== 'number' || typeof y !== 'number') {
        return false;
      }
      const tol = 1e-9 * Math.max(1, Math.abs(x), Math.abs(y));
      return c.op === '>' ? x > y + tol : x < y - tol;
    }
    default:
      return false;
  }
}

/** Does the claim hold in this position? */
export function spaceClaimAt(pos: SpacePos, c: SpaceClaim): boolean {
  const eps = SPACE_EPS * scaleOf3(pos) * 10;
  const g = (id: string) => atS(pos, id);
  switch (c.kind) {
    case 'aligned': {
      const [a, b, ...rest] = c.points.map(g);
      const yes = rest.every(p => colinear(v3(a!, b!), v3(a!, p), eps));
      return c.not ? !yes : yes;
    }
    case 'coplanar': {
      const ps = c.points.map(g);
      const a = ps[0]!;
      // The plane of the first three non-aligned points.
      let yes = true;
      const base = ps.slice(1).map(p => v3(a, p));
      const u = base[0]!;
      const v = base.find(w => !colinear(u, w, eps));
      if (v) {
        yes = base.every(w => coplanarVectors(u, v, w, eps));
      }
      return c.not ? !yes : yes;
    }
    case 'parallel': {
      if ('line' in c.a && 'line' in c.b) {
        return colinear(dirOf(pos, c.a.line), dirOf(pos, c.b.line), eps);
      }
      if ('plane' in c.a && 'plane' in c.b) {
        return colinear(planeIn(pos, c.a.plane).n, planeIn(pos, c.b.plane).n, eps);
      }
      const l = 'line' in c.a ? c.a.line : (c.b as { line: Pair }).line;
      const p = 'plane' in c.a ? c.a.plane : (c.b as { plane: Triple }).plane;
      return orthogonal(dirOf(pos, l), planeIn(pos, p).n, eps);
    }
    case 'perpendicular': {
      if ('line' in c.a && 'line' in c.b) {
        return orthogonal(dirOf(pos, c.a.line), dirOf(pos, c.b.line), eps);
      }
      if ('plane' in c.a && 'plane' in c.b) {
        return orthogonal(planeIn(pos, c.a.plane).n, planeIn(pos, c.b.plane).n, eps);
      }
      const l = 'line' in c.a ? c.a.line : (c.b as { line: Pair }).line;
      const p = 'plane' in c.a ? c.a.plane : (c.b as { plane: Triple }).plane;
      return colinear(dirOf(pos, l), planeIn(pos, p).n, eps);
    }
    case 'in': {
      const m = g(c.point);
      const yes =
        'line' in c.obj
          ? colinear(dirOf(pos, c.obj.line), v3(g(c.obj.line[0]), m), eps)
          : Math.abs(planeAt(planeIn(pos, c.obj.plane), m)) <= eps * Math.max(1, norm3(planeIn(pos, c.obj.plane).n));
      return c.not ? !yes : yes;
    }
    case 'contained': {
      const pl = planeIn(pos, c.plane);
      const tol = eps * Math.max(1, norm3(pl.n));
      return c.line.every(id => Math.abs(planeAt(pl, g(id))) <= tol);
    }
    case 'midpoint': {
      const m = mid3(g(c.of[0]), g(c.of[1]));
      return dist3(m, g(c.point)) <= eps;
    }
    case 'equal_lengths':
      return close3(dist3(g(c.a[0]), g(c.a[1])), dist3(g(c.b[0]), g(c.b[1])), eps);
    case 'same_point':
      return dist3(g(c.a), g(c.b)) <= eps;
    case 'secant':
    case 'skew': {
      const u = dirOf(pos, c.a);
      const v = dirOf(pos, c.b);
      const w = v3(g(c.a[0]), g(c.b[0]));
      const cop = coplanarVectors(u, v, w, eps);
      const par = colinear(u, v, eps);
      return c.kind === 'secant' ? cop && !par : !cop;
    }
    case 'nature': {
      const [a, b, cc, d] = c.v.map(g) as [P3, P3, P3, P3];
      const ab = v3(a, b);
      const dc = v3(d, cc);
      const para = dist3(ab, dc) <= eps && !colinear(ab, v3(a, d), eps);
      if (!para) {
        return false;
      }
      const right = orthogonal(ab, v3(a, d), eps);
      const rhombus = close3(norm3(ab), dist3(a, d), eps);
      switch (c.shape) {
        case 'parallelogramme':
          return true;
        case 'rectangle':
          return right;
        case 'losange':
          return rhombus;
        case 'carré':
          return right && rhombus;
      }
      return false;
    }
    case 'triangle': {
      const [a, b, cc] = c.v.map(g) as [P3, P3, P3];
      if (colinear(v3(a, b), v3(a, cc), eps)) {
        return false;
      }
      const at = c.at ?? c.v[0];
      const i = c.v.indexOf(at);
      const [p, q, r] = [c.v[i]!, c.v[(i + 1) % 3]!, c.v[(i + 2) % 3]!].map(g) as [P3, P3, P3];
      switch (c.shape) {
        case 'rectangle':
          return orthogonal(v3(p, q), v3(p, r), eps);
        case 'isocèle':
          return close3(dist3(p, q), dist3(p, r), eps);
        case 'équilatéral':
          return close3(dist3(a, b), dist3(b, cc), eps) && close3(dist3(a, b), dist3(a, cc), eps);
      }
      return false;
    }
    default:
      return moreClaimAt(pos, c, eps);
  }
}

export type SpaceVerdict = { holds: 'always' } | { holds: 'never' } | { holds: 'sometimes'; failsAt: number };

/** The claim on every position of the figure. */
export function checkSpaceClaim(positions: readonly SpacePos[], c: SpaceClaim): SpaceVerdict {
  const ok = positions.map(p => spaceClaimAt(p, c));
  if (ok.every(Boolean)) {
    return { holds: 'always' };
  }
  if (!ok.some(Boolean)) {
    return { holds: 'never' };
  }
  return { holds: 'sometimes', failsAt: ok.indexOf(false) };
}

/** The volume of the tetrahedron ABCD. */
export const tetraVolume = (a: P3, b: P3, c: P3, d: P3): number => Math.abs(det3(v3(a, b), v3(a, c), v3(a, d))) / 6;
/** The area of the triangle ABC. */
export const triangleArea = (a: P3, b: P3, c: P3): number => norm3(cross(v3(a, b), v3(a, c))) / 2;
