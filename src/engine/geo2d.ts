/**
 * engine.geo2d, the plane-figure engine (pack G, docs/content/PACK_G_PLAN.md
 * section (b)): a hidden repère behind every figure.
 *
 * - An exercise describes its figure as a short list of points (`PointDef`):
 *   some from numbers (A(0 ; 0), D(9 ; 0)), the others built from earlier
 *   ones (a midpoint, the intersection of two lines, the point at k of a
 *   segment, the foot of a perpendicular, the image by a vector, a point at
 *   an angle on a circle). This is what our `check_chXX.py` scripts do.
 * - A figure given by numbers has one position. A free figure («ABC est un
 *   triangle») gets 6 positions: the drawing (`at`) first, then random ones
 *   that avoid flat shapes and very small angles. A value or a claim must
 *   hold in every position, which catches a claim true only «on the drawing».
 * - Lengths, angles in degrees (not oriented) and areas are numbers; the
 *   claim tests (//, ⟂, aligned, ∈ a line, a segment or a circle, equal
 *   lengths, midpoint, equal angles) use a tolerance scaled to the figure.
 *
 * Pure numbers: no parser, no eval. Content mistakes (a point built from a
 * later one, two parallel lines asked to meet) throw EngineError at load.
 */
import { rng } from './expression/equivalence';
import { EngineError } from './rational';

export interface P2 {
  readonly x: number;
  readonly y: number;
}
export type V2 = P2;

/** Relative tolerance of the claim tests (the scripts use 1e-9). */
export const GEO_EPS = 1e-9;

export const pt = (x: number, y: number): P2 => ({ x, y });
export const vec = (p: P2, q: P2): V2 => ({ x: q.x - p.x, y: q.y - p.y });
export const add = (p: P2, u: V2): P2 => ({ x: p.x + u.x, y: p.y + u.y });
export const mul = (k: number, u: V2): V2 => ({ x: k * u.x, y: k * u.y });
export const dot = (u: V2, v: V2): number => u.x * v.x + u.y * v.y;
export const det = (u: V2, v: V2): number => u.x * v.y - u.y * v.x;
export const norm = (u: V2): number => Math.hypot(u.x, u.y);
export const dist = (p: P2, q: P2): number => norm(vec(p, q));
/** The squared distance (exact on rational coordinates). */
export const dist2 = (p: P2, q: P2): number => dot(vec(p, q), vec(p, q));
export const mid = (p: P2, q: P2): P2 => ({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 });

export function unit(u: V2): V2 {
  const n = norm(u);
  if (n === 0) {
    throw new EngineError('geo2d: the zero vector has no direction');
  }
  return { x: u.x / n, y: u.y / n };
}

/** u turned by `deg` degrees (counter-clockwise). */
export function rot(u: V2, deg: number): V2 {
  const r = (deg * Math.PI) / 180;
  const c = Math.cos(r);
  const s = Math.sin(r);
  return { x: c * u.x - s * u.y, y: s * u.x + c * u.y };
}

/** The geometric angle PVQ (vertex V) in degrees, from 0 to 180. */
export function angleDeg(p: P2, v: P2, q: P2): number {
  const c = dot(unit(vec(v, p)), unit(vec(v, q)));
  return (Math.acos(Math.max(-1, Math.min(1, c))) * 180) / Math.PI;
}

/** The point where the line through P directed by u meets the line through Q directed by w (null: parallel). */
export function inter(p: P2, u: V2, q: P2, w: V2): P2 | null {
  const d = det(u, w);
  if (Math.abs(d) <= GEO_EPS * norm(u) * norm(w)) {
    return null;
  }
  return add(p, mul(det(vec(p, q), w) / d, u));
}

/** k with M = P + k·PQ when M is on (PQ), else NaN. */
export function param(p: P2, q: P2, m: P2, eps = GEO_EPS): number {
  const u = vec(p, q);
  const w = vec(p, m);
  const scale = Math.max(1, norm(u), norm(w));
  if (Math.abs(det(u, w)) > eps * scale * scale) {
    return Number.NaN;
  }
  return dot(w, u) / dot(u, u);
}

/** Its sign tells on which side of (PQ) the point M lies (0: on it). */
export const side = (p: P2, q: P2, m: P2): number => det(vec(p, q), vec(p, m));

/** The foot of the perpendicular from M to (PQ). */
export function foot(m: P2, p: P2, q: P2): P2 {
  const u = vec(p, q);
  return add(p, mul(dot(vec(p, m), u) / dot(u, u), u));
}

/** The other point where the line through P (on the circle of centre O) directed by w meets the circle. */
export function lineCircle(p: P2, w: V2, o: P2): P2 {
  const t = (-2 * dot(vec(o, p), w)) / dot(w, w);
  return add(p, mul(t, w));
}

export const triArea = (p: P2, q: P2, r: P2): number => Math.abs(det(vec(p, q), vec(p, r))) / 2;

/** The area of a simple polygon (shoelace), its vertices in order. */
export function polygonArea(ps: readonly P2[]): number {
  let s = 0;
  ps.forEach((p, i) => {
    const q = ps[(i + 1) % ps.length]!;
    s += p.x * q.y - q.x * p.y;
  });
  return Math.abs(s) / 2;
}

export const centroid = (ps: readonly P2[]): P2 => ({
  x: ps.reduce((s, p) => s + p.x, 0) / ps.length,
  y: ps.reduce((s, p) => s + p.y, 0) / ps.length,
});

/** a ≈ b with a relative tolerance (1 below 1). */
export const close = (a: number, b: number, eps = GEO_EPS): boolean =>
  Math.abs(a - b) <= eps * Math.max(1, Math.abs(a), Math.abs(b));

// ---------------------------------------------------------------------------
// Claim tests on one position (a tolerance scaled to the vectors involved).

const flat = (u: V2, v: V2, eps: number) => Math.abs(det(u, v)) <= eps * Math.max(1, norm(u) * norm(v));
const square = (u: V2, v: V2, eps: number) => Math.abs(dot(u, v)) <= eps * Math.max(1, norm(u) * norm(v));

export const isParallel = (a: P2, b: P2, c: P2, d: P2, eps = GEO_EPS): boolean => flat(vec(a, b), vec(c, d), eps);
export const isPerpendicular = (a: P2, b: P2, c: P2, d: P2, eps = GEO_EPS): boolean =>
  square(vec(a, b), vec(c, d), eps);
export const isAligned = (a: P2, b: P2, c: P2, eps = GEO_EPS): boolean => flat(vec(a, b), vec(a, c), eps);
/** M on [AB]; `strict`: not an end. */
export function onSegment(m: P2, a: P2, b: P2, strict = false, eps = GEO_EPS): boolean {
  const k = param(a, b, m, eps);
  if (Number.isNaN(k)) {
    return false;
  }
  return strict ? k > eps && k < 1 - eps : k >= -eps && k <= 1 + eps;
}
export const onCircle = (m: P2, o: P2, r: number, eps = GEO_EPS): boolean => close(dist(o, m), r, eps);
export const isMidpoint = (i: P2, a: P2, b: P2, eps = GEO_EPS): boolean =>
  close(i.x, (a.x + b.x) / 2, eps * Math.max(1, dist(a, b))) && close(i.y, (a.y + b.y) / 2, eps * Math.max(1, dist(a, b)));

// ---------------------------------------------------------------------------
// The model: the paper's figure as a list of points.

type Pair = readonly [string, string];

type FreeDef = { id: string; hidden?: boolean; free: true; at?: readonly [number, number] };

export type PointDef = { id: string; hidden?: boolean } & (
  | { at: readonly [number, number] }
  /** A free point: `at` is where the paper draws it (position 0). */
  | { free: true; at?: readonly [number, number] }
  | { mid: Pair }
  /** (AB) ∩ (CD). */
  | { inter: readonly [Pair, Pair] }
  /** A + k·AB: the point at k of [AB] (k = 1/3, or outside when k < 0 or k > 1). */
  | { along: Pair; k: number }
  /** The parallel to (AB) through P meets (CD) there. */
  | { parallel: { through: string; to: Pair }; meets: Pair }
  /** The perpendicular to (AB) through P meets (CD) there. */
  | { perpendicular: { through: string; to: Pair }; meets: Pair }
  /** The foot of the perpendicular from P to (AB). */
  | { foot: { of: string; on: Pair } }
  /** P + AB (the image of P by the vector AB). */
  | { translate: { of: string; by: Pair } }
  /** P turned around O by `deg` degrees (counter-clockwise), `scale` times OP (default 1). */
  | { rotate: { of: string; about: string; deg: number; scale?: number } }
  /** The point at distance r from O, at `deg` degrees from the x axis. */
  | { polar: { centre: string; r: number; deg: number } }
  /** The other point of the circle of centre O through P on the line (PQ). */
  | { second: { from: string; toward: string; centre: string } }
  | { centroid: readonly string[] }
  /**
   * A free point of an object («M un point de [AB]», «M sur (C)»): `t` is
   * where the paper draws it (position 0): k of [AB] or (AB) (M = A + k·AB),
   * degrees on a circle. The other positions move it along its object.
   */
  | { on: Carrier; t: number }
  /** (AB) ∩ the circle: the meeting point that comes first (or second) going from A to B. */
  | { cut: { line: Pair; circle: CircleRef }; pick: 'first' | 'second' }
  /** The two circles meet there: on the left (or right) of the way from the first centre to the second. */
  | { circles: readonly [CircleRef, CircleRef]; side: 'left' | 'right' }
  /** A helper point on the perpendicular to (AB) through P: P + AB turned a quarter. */
  | { normal: { through: string; to: Pair } }
  /** A helper point on the bisector of the angle AVB (vertex in the middle): V + u(VA) + u(VB). */
  | { bisect: readonly [string, string, string] }
);

/** A circle of the figure: its centre and a point on it, or its radius. */
export type CircleRef = { centre: string; through: string } | { centre: string; radius: number };

/** An object a point can be on: a segment, a line (two of its points), a circle. */
export type Carrier = { segment: Pair } | { line: Pair } | { circle: CircleRef };

const circleRefs = (c: CircleRef): string[] => ('through' in c ? [c.centre, c.through] : [c.centre]);
const carrierRefs = (c: Carrier): string[] =>
  'segment' in c ? [...c.segment] : 'line' in c ? [...c.line] : circleRefs(c.circle);

export interface Model {
  readonly defs: readonly PointDef[];
  /** True when one point is free: the figure has 6 positions. */
  readonly free: boolean;
}

/** A position of the figure: every point's coordinates. */
export type Position = ReadonlyMap<string, P2>;

const ID = /^[A-Za-z][A-Za-z0-9_']{0,5}$/;

function refsOf(d: PointDef): string[] {
  if ('mid' in d) {
    return [...d.mid];
  }
  if ('inter' in d) {
    return [...d.inter[0], ...d.inter[1]];
  }
  if ('along' in d) {
    return [...d.along];
  }
  if ('parallel' in d) {
    return [d.parallel.through, ...d.parallel.to, ...d.meets];
  }
  if ('perpendicular' in d) {
    return [d.perpendicular.through, ...d.perpendicular.to, ...d.meets];
  }
  if ('foot' in d) {
    return [d.foot.of, ...d.foot.on];
  }
  if ('translate' in d) {
    return [d.translate.of, ...d.translate.by];
  }
  if ('rotate' in d) {
    return [d.rotate.of, d.rotate.about];
  }
  if ('polar' in d) {
    return [d.polar.centre];
  }
  if ('second' in d) {
    return [d.second.from, d.second.toward, d.second.centre];
  }
  if ('centroid' in d) {
    return [...d.centroid];
  }
  if ('on' in d) {
    return carrierRefs(d.on);
  }
  if ('cut' in d) {
    return [...d.cut.line, ...circleRefs(d.cut.circle)];
  }
  if ('circles' in d) {
    return [...circleRefs(d.circles[0]), ...circleRefs(d.circles[1])];
  }
  if ('normal' in d) {
    return [d.normal.through, ...d.normal.to];
  }
  if ('bisect' in d) {
    return [...d.bisect];
  }
  return [];
}

/** True for a point that moves from one position to the next by itself (free, or free on an object). */
const moves = (d: PointDef): boolean => 'free' in d || 'on' in d;

/** Reads the list of points: unique ids, each built only from earlier ones. */
export function makeModel(defs: readonly PointDef[]): Model {
  if (defs.length === 0) {
    throw new EngineError('geo2d: a figure needs points');
  }
  const seen = new Set<string>();
  for (const d of defs) {
    if (!ID.test(d.id)) {
      throw new EngineError(`geo2d: ${d.id} is not a point name`);
    }
    if (seen.has(d.id)) {
      throw new EngineError(`geo2d: two points named ${d.id}`);
    }
    for (const r of refsOf(d)) {
      if (!seen.has(r)) {
        throw new EngineError(`geo2d: ${d.id} is built from ${r}, which is not defined before it`);
      }
    }
    if ('along' in d && !Number.isFinite(d.k)) {
      throw new EngineError(`geo2d: ${d.id} needs a finite k`);
    }
    if ('on' in d && !Number.isFinite(d.t)) {
      throw new EngineError(`geo2d: ${d.id} needs a finite t`);
    }
    for (const c of circlesOfDef(d)) {
      if ('radius' in c && !(c.radius > 0 && Number.isFinite(c.radius))) {
        throw new EngineError(`geo2d: ${d.id}: a circle needs a positive radius`);
      }
    }
    seen.add(d.id);
  }
  return { defs, free: defs.some(moves) };
}

function circlesOfDef(d: PointDef): CircleRef[] {
  if ('on' in d && 'circle' in d.on) {
    return [d.on.circle];
  }
  if ('cut' in d) {
    return [d.cut.circle];
  }
  if ('circles' in d) {
    return [...d.circles];
  }
  return [];
}

/** The centre and radius of a circle in a position. */
export function circleIn(pos: Position, c: CircleRef): { o: P2; r: number } {
  const o = at(pos, c.centre);
  return { o, r: 'through' in c ? dist(o, at(pos, c.through)) : c.radius };
}

/** The point at t on an object: k of [AB] or (AB), degrees on a circle. */
export function pointOn(pos: Position, c: Carrier, t: number): P2 {
  if ('circle' in c) {
    const { o, r } = circleIn(pos, c.circle);
    return add(o, rot(pt(r, 0), t));
  }
  const [a, b] = 'segment' in c ? c.segment : c.line;
  const pa = at(pos, a);
  return add(pa, mul(t, vec(pa, at(pos, b))));
}

/** The t of the point of the object nearest to M (a segment: kept within [0, 1]). */
export function paramOn(pos: Position, c: Carrier, m: P2): number {
  if ('circle' in c) {
    const { o } = circleIn(pos, c.circle);
    const deg = (Math.atan2(m.y - o.y, m.x - o.x) * 180) / Math.PI;
    return (deg + 360) % 360;
  }
  const [a, b] = 'segment' in c ? c.segment : c.line;
  const pa = at(pos, a);
  const u = vec(pa, at(pos, b));
  const k = dot(vec(pa, m), u) / dot(u, u);
  return 'segment' in c ? Math.max(0, Math.min(1, k)) : k;
}

/** The meeting points of the line through P directed by u and a circle, in the order of u (none: they do not meet). */
export function lineCircleBoth(p: P2, u: V2, o: P2, r: number): P2[] {
  const a = dot(u, u);
  const b = 2 * dot(vec(o, p), u);
  const c = dot(vec(o, p), vec(o, p)) - r * r;
  const disc = b * b - 4 * a * c;
  const tol = GEO_EPS * Math.max(1, b * b, Math.abs(4 * a * c));
  if (disc < -tol) {
    return [];
  }
  const s = Math.sqrt(Math.max(0, disc));
  return [add(p, mul((-b - s) / (2 * a), u)), add(p, mul((-b + s) / (2 * a), u))];
}

/** The meeting points of two circles: left of the way from o1 to o2 first, then right (none: they do not meet). */
export function circleCircle(o1: P2, r1: number, o2: P2, r2: number): P2[] {
  const d = dist(o1, o2);
  if (d === 0 || d > r1 + r2 + GEO_EPS * d || d < Math.abs(r1 - r2) - GEO_EPS * d) {
    return [];
  }
  const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
  const u = unit(vec(o1, o2));
  const m = add(o1, mul(a, u));
  const n = { x: -u.y, y: u.x };
  return [add(m, mul(h, n)), add(m, mul(-h, n))];
}

/** The number of positions of a free figure. */
export const POSITIONS = 6;
/** Free points stay this far apart, and the triangles they make keep angles at least this wide. */
const MIN_GAP = 1.5;
const MIN_ANGLE = 15;
const BOX = 10;

function place(defs: readonly PointDef[], free: ReadonlyMap<string, P2>, ts: ReadonlyMap<string, number> = new Map()): Map<string, P2> {
  const at = new Map<string, P2>();
  const get = (id: string) => at.get(id)!;
  const line = ([a, b]: Pair): [P2, V2] => [get(a), vec(get(a), get(b))];
  const meet = (id: string, p: P2, u: V2, q: P2, w: V2): P2 => {
    const m = inter(p, u, q, w);
    if (!m) {
      throw new EngineError(`geo2d: ${id}: the two lines are parallel`);
    }
    return m;
  };
  for (const d of defs) {
    let p: P2;
    if ('free' in d) {
      p = free.get(d.id)!;
    } else if ('at' in d) {
      p = pt(d.at[0], d.at[1]);
    } else if ('mid' in d) {
      p = mid(get(d.mid[0]), get(d.mid[1]));
    } else if ('inter' in d) {
      const [p1, u] = line(d.inter[0]);
      const [p2, w] = line(d.inter[1]);
      p = meet(d.id, p1, u, p2, w);
    } else if ('along' in d) {
      const [a, u] = line(d.along);
      p = add(a, mul(d.k, u));
    } else if ('parallel' in d) {
      const [q, w] = line(d.meets);
      p = meet(d.id, get(d.parallel.through), line(d.parallel.to)[1], q, w);
    } else if ('perpendicular' in d) {
      const [q, w] = line(d.meets);
      const u = line(d.perpendicular.to)[1];
      p = meet(d.id, get(d.perpendicular.through), { x: -u.y, y: u.x }, q, w);
    } else if ('foot' in d) {
      p = foot(get(d.foot.of), get(d.foot.on[0]), get(d.foot.on[1]));
    } else if ('translate' in d) {
      p = add(get(d.translate.of), line(d.translate.by)[1]);
    } else if ('rotate' in d) {
      const o = get(d.rotate.about);
      p = add(o, mul(d.rotate.scale ?? 1, rot(vec(o, get(d.rotate.of)), d.rotate.deg)));
    } else if ('polar' in d) {
      p = add(get(d.polar.centre), rot(pt(d.polar.r, 0), d.polar.deg));
    } else if ('second' in d) {
      const from = get(d.second.from);
      p = lineCircle(from, vec(from, get(d.second.toward)), get(d.second.centre));
    } else if ('on' in d) {
      p = pointOn(at, d.on, ts.get(d.id) ?? d.t);
    } else if ('cut' in d) {
      const [p1, u] = line(d.cut.line);
      const { o, r } = circleIn(at, d.cut.circle);
      const both = lineCircleBoth(p1, u, o, r);
      if (both.length === 0) {
        throw new EngineError(`geo2d: ${d.id}: the line does not meet the circle`);
      }
      p = both[d.pick === 'first' ? 0 : 1]!;
    } else if ('circles' in d) {
      const c1 = circleIn(at, d.circles[0]);
      const c2 = circleIn(at, d.circles[1]);
      const both = circleCircle(c1.o, c1.r, c2.o, c2.r);
      if (both.length === 0) {
        throw new EngineError(`geo2d: ${d.id}: the two circles do not meet`);
      }
      p = both[d.side === 'left' ? 0 : 1]!;
    } else if ('normal' in d) {
      const u = line(d.normal.to)[1];
      p = add(get(d.normal.through), { x: -u.y, y: u.x });
    } else if ('bisect' in d) {
      const v = get(d.bisect[1]);
      p = add(v, add(unit(vec(v, get(d.bisect[0]))), unit(vec(v, get(d.bisect[2])))));
    } else {
      p = centroid(d.centroid.map(get));
    }
    if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) {
      throw new EngineError(`geo2d: ${d.id} has no position`);
    }
    at.set(d.id, p);
  }
  return at;
}

/** Free points that make a figure a student would draw: apart, no flat triangle. */
function wellShaped(ps: readonly P2[]): boolean {
  for (let i = 0; i < ps.length; i++) {
    for (let j = i + 1; j < ps.length; j++) {
      if (dist(ps[i]!, ps[j]!) < MIN_GAP) {
        return false;
      }
      for (let k = j + 1; k < ps.length; k++) {
        const [a, b, c] = [ps[i]!, ps[j]!, ps[k]!];
        if (Math.min(angleDeg(b, a, c), angleDeg(a, b, c), angleDeg(a, c, b)) < MIN_ANGLE) {
          return false;
        }
      }
    }
  }
  return true;
}

/**
 * The figure's positions: one when nothing is free; else the drawing first
 * (each free point at its `at`, or a random spot), then random positions
 * that keep the shape well drawn and in which every point exists.
 */
export function positionsOf(model: Model, count = POSITIONS, seed = 7): Position[] {
  if (!model.free) {
    return [place(model.defs, new Map())];
  }
  const freeDefs = model.defs.filter((d): d is FreeDef => 'free' in d);
  const onDefs = model.defs.filter((d): d is Extract<PointDef, { on: Carrier }> => 'on' in d);
  const next = rng(seed);
  const random = () => pt(Math.round((next() * 2 - 1) * BOX * 100) / 100, Math.round((next() * 2 - 1) * BOX * 100) / 100);
  // A point free on an object: well inside a segment, around a line's two points, anywhere on a circle.
  const randomT = (c: Carrier): number =>
    Math.round(('segment' in c ? 0.15 + 0.7 * next() : 'line' in c ? -0.5 + 2 * next() : 360 * next()) * 1000) / 1000;
  const out: Position[] = [];
  const drawing = new Map(freeDefs.map(d => [d.id, d.at ? pt(d.at[0], d.at[1]) : random()]));
  out.push(place(model.defs, drawing));
  for (let tries = 0; out.length < count && tries < 500; tries++) {
    const free = new Map(freeDefs.map(d => [d.id, random()]));
    if (!wellShaped([...free.values()])) {
      continue;
    }
    const ts = new Map(onDefs.map(d => [d.id, randomT(d.on)]));
    try {
      const pos = place(model.defs, free, ts);
      // A point free on an object stays apart from the object's own points.
      if (onDefs.some(d => carrierRefs(d.on).some(r => dist(pos.get(d.id)!, pos.get(r)!) < MIN_GAP / 3))) {
        continue;
      }
      out.push(pos);
    } catch (e) {
      if (!(e instanceof EngineError)) {
        throw e;
      }
    }
  }
  if (out.length < count) {
    throw new EngineError(`geo2d: only ${out.length} of ${count} positions could be drawn`);
  }
  return out;
}

const at = (pos: Position, id: string): P2 => {
  const p = pos.get(id);
  if (!p) {
    throw new EngineError(`geo2d: no point ${id}`);
  }
  return p;
};

/** The figure's size: the claim tolerance scales with it. */
function scaleOf(pos: Position): number {
  let s = 1;
  for (const p of pos.values()) {
    s = Math.max(s, Math.abs(p.x), Math.abs(p.y));
  }
  return s;
}

/** AB in one position. */
export const lengthIn = (pos: Position, a: string, b: string): number => dist(at(pos, a), at(pos, b));
/** The angle AVB in degrees in one position. */
export const angleIn = (pos: Position, a: string, v: string, b: string): number => angleDeg(at(pos, a), at(pos, v), at(pos, b));
/** The area of the polygon whose vertices are named in order. */
export const areaIn = (pos: Position, ids: readonly string[]): number => polygonArea(ids.map(id => at(pos, id)));

// ---------------------------------------------------------------------------
// Claims on the model.

export type Claim =
  | { kind: 'parallel'; a: Pair; b: Pair }
  | { kind: 'perpendicular'; a: Pair; b: Pair }
  | { kind: 'aligned'; points: readonly [string, string, string, ...string[]] }
  | { kind: 'on_line'; point: string; line: Pair }
  | { kind: 'on_segment'; point: string; segment: Pair; strict?: boolean }
  /** M on the circle of centre O through P (or of radius r). */
  | { kind: 'on_circle'; point: string; centre: string; through?: string; radius?: number }
  | { kind: 'equal_lengths'; a: Pair; b: Pair }
  | { kind: 'midpoint'; point: string; of: Pair }
  | { kind: 'equal_angles'; a: readonly [string, string, string]; b: readonly [string, string, string] };

/** Does the claim hold in this position? */
export function claimAt(pos: Position, c: Claim): boolean {
  const g = (id: string) => at(pos, id);
  const eps = GEO_EPS * scaleOf(pos);
  switch (c.kind) {
    case 'parallel':
      return isParallel(g(c.a[0]), g(c.a[1]), g(c.b[0]), g(c.b[1]), eps);
    case 'perpendicular':
      return isPerpendicular(g(c.a[0]), g(c.a[1]), g(c.b[0]), g(c.b[1]), eps);
    case 'aligned':
      return c.points.slice(2).every(id => isAligned(g(c.points[0]), g(c.points[1]), g(id), eps));
    case 'on_line':
      return isAligned(g(c.line[0]), g(c.line[1]), g(c.point), eps);
    case 'on_segment':
      return onSegment(g(c.point), g(c.segment[0]), g(c.segment[1]), c.strict ?? false, eps);
    case 'on_circle': {
      const r = c.through !== undefined ? dist(g(c.centre), g(c.through)) : c.radius;
      if (r === undefined) {
        throw new EngineError('geo2d: a circle needs a point or a radius');
      }
      return onCircle(g(c.point), g(c.centre), r, eps);
    }
    case 'equal_lengths':
      return close(dist(g(c.a[0]), g(c.a[1])), dist(g(c.b[0]), g(c.b[1])), eps);
    case 'midpoint':
      return isMidpoint(g(c.point), g(c.of[0]), g(c.of[1]), eps);
    case 'equal_angles':
      return close(angleIn(pos, ...c.a), angleIn(pos, ...c.b), eps);
  }
}

export type ClaimVerdict =
  | { holds: 'always' }
  | { holds: 'never' }
  /** True on some positions only («pas toujours vrai»): the first position where it fails. */
  | { holds: 'sometimes'; failsAt: number };

/** The claim on every position of the figure. */
export function checkClaim(model: Model, c: Claim, positions: readonly Position[] = positionsOf(model)): ClaimVerdict {
  const results = positions.map(pos => claimAt(pos, c));
  if (results.every(Boolean)) {
    return { holds: 'always' };
  }
  if (!results.some(Boolean)) {
    return { holds: 'never' };
  }
  return { holds: 'sometimes', failsAt: results.indexOf(false) };
}

/**
 * A value of the figure (a length, an angle, an area) that must be the same
 * in every position: its number, or EngineError when a free figure moves it.
 */
export function fixedValue(positions: readonly Position[], f: (pos: Position) => number, what: string): number {
  const v0 = f(positions[0]!);
  for (const [i, pos] of positions.entries()) {
    if (!close(f(pos), v0, 1e-7)) {
      throw new EngineError(`geo2d: ${what} changes with the figure (position ${i})`);
    }
  }
  return v0;
}

// ---------------------------------------------------------------------------
// What the canvas draws (pack G1, comp.GeometryCanvas): the objects, the
// marks, and placing a point on an object. Every mark is a claim the engine
// checks on every position at load: the content cannot draw a right angle,
// equal ticks or parallel arrows that are not true.

export type LineStyle = 'solid' | 'dashed' | 'thick' | 'thin';

export type FigObject =
  | { segment: Pair; style?: LineStyle }
  /** The whole line (AB), cut at the figure's edge. */
  | { line: Pair; style?: LineStyle }
  /** The ray [AB) from A. */
  | { ray: Pair; style?: LineStyle }
  | { circle: CircleRef; style?: LineStyle; label?: string }
  /** A polygon, its vertices in order (shaded lightly when `fill`). */
  | { polygon: readonly string[]; fill?: boolean; style?: LineStyle };

export type Mark =
  /** A small square at V: the angle AVB is right. */
  | { right: readonly [string, string, string] }
  /** The same number of ticks (1 to 3) on segments of the same length. */
  | { ticks: readonly Pair[]; n: number }
  /** The same number of arrows (1 or 2) on parallel segments. */
  | { arrows: readonly Pair[]; n: number }
  /** Arcs (1 to 3) on equal angles AVB; a label (60°) on the first. */
  | { arc: readonly (readonly [string, string, string])[]; n: number; label?: string }
  /** A text by a segment (6 m) or a point. */
  | { text: string; at: Pair | string };

/** The name a tap on the object writes: AB for a segment, (AB) for a line, [AB) for a ray, its label for a circle. */
export function objectName(o: FigObject): string | null {
  if ('segment' in o) {
    return o.segment.join('');
  }
  if ('line' in o) {
    return `(${o.line.join('')})`;
  }
  if ('ray' in o) {
    return `[${o.ray.join('')})`;
  }
  if ('circle' in o) {
    return o.label ?? null;
  }
  return null;
}

/** The points an object needs. */
export function objectRefs(o: FigObject): string[] {
  if ('segment' in o) {
    return [...o.segment];
  }
  if ('line' in o) {
    return [...o.line];
  }
  if ('ray' in o) {
    return [...o.ray];
  }
  if ('circle' in o) {
    return circleRefs(o.circle);
  }
  return [...o.polygon];
}

const markRefs = (m: Mark): string[] =>
  'right' in m
    ? [...m.right]
    : 'ticks' in m
      ? m.ticks.flat()
      : 'arrows' in m
        ? m.arrows.flat()
        : 'arc' in m
          ? m.arc.flat()
          : typeof m.at === 'string'
            ? [m.at]
            : [...m.at];

/** The claim a mark draws (null: a text, nothing to check). */
function markClaims(m: Mark): Claim[] {
  if ('right' in m) {
    const [a, v, b] = m.right;
    return [{ kind: 'perpendicular', a: [v, a], b: [v, b] }];
  }
  if ('ticks' in m) {
    return m.ticks.slice(1).map(s => ({ kind: 'equal_lengths' as const, a: m.ticks[0]!, b: s }));
  }
  if ('arrows' in m) {
    return m.arrows.slice(1).map(s => ({ kind: 'parallel' as const, a: m.arrows[0]!, b: s }));
  }
  if ('arc' in m) {
    return m.arc.slice(1).map(s => ({ kind: 'equal_angles' as const, a: m.arc[0]!, b: s }));
  }
  return [];
}

/**
 * What is wrong with a figure as content wrote it (an empty list: nothing):
 * an unknown point, a point that cannot be built, a mark that is not true
 * in every position. The canvas refuses such props (the neutral fallback).
 */
export function figureIssues(defs: readonly PointDef[], objects: readonly FigObject[], marks: readonly Mark[]): string[] {
  let model: Model;
  let positions: Position[];
  try {
    model = makeModel(defs);
    positions = positionsOf(model);
  } catch (e) {
    return [e instanceof Error ? e.message : String(e)];
  }
  const ids = new Set(defs.map(d => d.id));
  const issues: string[] = [];
  objects.forEach((o, i) => {
    const missing = objectRefs(o).filter(r => !ids.has(r));
    if (missing.length > 0) {
      issues.push(`object ${i}: no point ${missing.join(', ')}`);
    }
    if ('polygon' in o && o.polygon.length < 3) {
      issues.push(`object ${i}: a polygon needs 3 points`);
    }
  });
  marks.forEach((m, i) => {
    const missing = markRefs(m).filter(r => !ids.has(r));
    if (missing.length > 0) {
      issues.push(`mark ${i}: no point ${missing.join(', ')}`);
      return;
    }
    if (('ticks' in m || 'arc' in m) && !(Number.isInteger(m.n) && m.n >= 1 && m.n <= 3)) {
      issues.push(`mark ${i}: 1 to 3 ticks or arcs`);
    }
    if ('arrows' in m && !(Number.isInteger(m.n) && m.n >= 1 && m.n <= 2)) {
      issues.push(`mark ${i}: 1 or 2 arrows`);
    }
    for (const c of markClaims(m)) {
      const v = checkClaim(model, c, positions);
      if (v.holds !== 'always') {
        issues.push(`mark ${i}: not true on the figure (${v.holds === 'never' ? 'never' : `position ${v.failsAt}`})`);
      }
    }
  });
  return issues;
}

// ---------------------------------------------------------------------------
// Placing a point on an object: the tap snaps to the nearest 1/n of a
// segment (or of the line's two points), or to 360/n degrees on a circle.

/** A segment or a line is cut in 12 (PACK_G_PLAN (b), kind 2), a circle in 24 (15°). */
export const SNAP_SEGMENT = 12;
export const SNAP_CIRCLE = 24;

export const snapCount = (c: Carrier, n?: number): number => n ?? ('circle' in c ? SNAP_CIRCLE : SNAP_SEGMENT);

/** The snapped t of a point of the object near M: j/n of [AB] (or (AB)), or j·360/n degrees. */
export function snapOn(pos: Position, c: Carrier, m: P2, n = snapCount(c)): number {
  const t = paramOn(pos, c, m);
  if ('circle' in c) {
    const step = 360 / n;
    return (Math.round(t / step) * step) % 360;
  }
  return Math.round(t * n) / n;
}

/** How far M is from the object (to know whether a tap meant it). */
export function distanceTo(pos: Position, c: Carrier, m: P2): number {
  return dist(m, pointOn(pos, c, paramOn(pos, c, m)));
}

/** The name of the object as his line writes it: BD, (BD), or the circle's centre. */
export const carrierKey = (c: Carrier): string =>
  'segment' in c ? c.segment.join('') : 'line' in c ? `(${c.line.join('')})` : `C${c.circle.centre}`;

export type PlaceVerdict =
  | { id: string; ok: true }
  /** from_other_end: the right fraction counted from the other end (BP = 2/3 BD in place of 1/3); off: elsewhere. */
  | { id: string; ok: false; why: 'from_other_end' | 'off' };

/**
 * His point on its object against the engine's (a point of the model):
 * right within half a snap step (the same rule as curve_draw).
 */
export function judgeOn(pos: Position, c: Carrier, placedT: number, targetId: string, n = snapCount(c)): PlaceVerdict {
  const target = paramOn(pos, c, at(pos, targetId));
  const half = 'circle' in c ? 180 / n : 1 / (2 * n);
  const gap = (a: number, b: number) => ('circle' in c ? Math.min(Math.abs(a - b), 360 - Math.abs(a - b)) : Math.abs(a - b));
  if (gap(placedT, target) <= half + 1e-9) {
    return { id: targetId, ok: true };
  }
  if (!('circle' in c) && gap(placedT, 1 - target) <= half + 1e-9) {
    return { id: targetId, ok: false, why: 'from_other_end' };
  }
  return { id: targetId, ok: false, why: 'off' };
}

/** A placement as one line: `P[BD]4/12 Q[AB]8/12`, `M[CO]90°` on a circle. */
export function encodeOn(list: readonly { id: string; on: string; t: number; n: number; circle: boolean }[]): string {
  return list
    .map(x => (x.circle ? `${x.id}[${x.on}]${Math.round(x.t)}°` : `${x.id}[${x.on}]${Math.round(x.t * x.n)}/${x.n}`))
    .join(' ');
}

/** Reads `encodeOn`'s line back (null: not such a line). */
export function decodeOn(raw: string): { id: string; on: string; t: number }[] | null {
  const parts = raw.trim().split(/\s+/).filter(Boolean);
  const out: { id: string; on: string; t: number }[] = [];
  for (const part of parts) {
    const m = /^([A-Za-z][A-Za-z0-9_']{0,5})\[([^\]]{1,12})\](?:(-?\d+)\/(\d+)|(\d+(?:\.\d+)?)°)$/.exec(part);
    if (!m) {
      return null;
    }
    const t = m[5] !== undefined ? Number(m[5]) : Number(m[3]) / Number(m[4]);
    if (!Number.isFinite(t) || out.some(x => x.id === m[1])) {
      return null;
    }
    out.push({ id: m[1]!, on: m[2]!, t });
  }
  return out;
}

/** The points a point is built from. */
export const pointRefs = (d: PointDef): string[] => refsOf(d);
