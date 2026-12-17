/**
 * The LocusTracer's model (pack H3, `comp.LocusTracer`; the owner chose
 * mockup A «Je bouge, ça trace», docs/content/PACK_H_PLAN.md (f) 1).
 *
 * M moves on its path (a circle, a segment or a line of the figure) in
 * steps computed once: 6° on a circle, 1/24 of a segment, 1/12 of AB on a
 * line. N is M's image by the content's map (src/engine/transformations.ts),
 * computed for every step at once, so nothing is computed while the finger
 * moves. A point the content takes away from the path («𝒞 privé de A»)
 * never carries M, and its image is drawn as an empty ring: the missing point.
 */
import { pointOn, type Carrier, type P2, type PointDef, type Position } from '../../engine/geo2d';
import { EngineError } from '../../engine/rational';
import { applyAt, mapIn, readTrObject, type TrMapDef } from '../../engine/transformations';
import { trScope } from '../../method/transformLine';

export interface LocusSpec {
  points: readonly PointDef[];
  maps: Readonly<Record<string, TrMapDef>>;
  mover: { id: string; on: Carrier; minus?: readonly string[]; range?: readonly [number, number] };
  image: { id: string; map: string };
}

export interface LocusModel {
  /** The figure's drawing (the content's first position). */
  pos: Position;
  /** M at each step (null: a point taken away), and its image N. */
  m: readonly (P2 | null)[];
  n: readonly (P2 | null)[];
  /** A circle: the last step is next to the first. */
  closed: boolean;
  /** The images of the points taken away from the path: no M gives them. */
  missing: readonly { id: string; at: P2 }[];
  /** The steps M may stand on. */
  allowed: number;
}

const CIRCLE_STEP = 6;
const SEGMENT_STEPS = 24;
const LINE_STEPS_PER_UNIT = 12;
const TOL = 1e-7;

/** The path's steps, in the carrier's parameter (degrees on a circle, k of AB on a line or a segment). */
function stepsOf(on: Carrier, range?: readonly [number, number]): { ts: number[]; closed: boolean } {
  if ('circle' in on) {
    return { ts: Array.from({ length: 360 / CIRCLE_STEP }, (_, k) => k * CIRCLE_STEP), closed: true };
  }
  if ('segment' in on) {
    return { ts: Array.from({ length: SEGMENT_STEPS + 1 }, (_, k) => k / SEGMENT_STEPS), closed: false };
  }
  const [a, b] = range ?? [-1, 2];
  if (!(b > a)) {
    throw new EngineError('LocusTracer: a line range must go up');
  }
  const count = Math.round((b - a) * LINE_STEPS_PER_UNIT);
  return { ts: Array.from({ length: count + 1 }, (_, k) => a + (k * (b - a)) / count), closed: false };
}

/** The model of the props (throws EngineError on a content mistake: an unknown map, a point that is not on the path). */
export function locusModel(spec: LocusSpec): LocusModel {
  const scope = trScope({ figure: spec.points, tr: { maps: spec.maps } });
  const pos = scope.fig.positions[0]!;
  const e = readTrObject(spec.image.map, scope);
  if (!e || e.k !== 'map') {
    throw new EngineError(`LocusTracer: «${spec.image.map}» is not a map`);
  }
  const f = mapIn(scope, 0, e.m);
  const { ts, closed } = stepsOf(spec.mover.on, spec.mover.range);
  const away = (spec.mover.minus ?? []).map(id => {
    const p = pos.get(id);
    if (!p) {
      throw new EngineError(`LocusTracer: no point ${id}`);
    }
    return { id, p };
  });
  const m = ts.map(t => {
    const p = pointOn(pos, spec.mover.on, t);
    return away.some(a => Math.hypot(a.p.x - p.x, a.p.y - p.y) <= TOL * (1 + Math.hypot(p.x, p.y))) ? null : p;
  });
  return {
    pos,
    m,
    n: m.map(p => (p ? applyAt(f, p) : null)),
    closed,
    missing: away.map(a => ({ id: a.id, at: applyAt(f, a.p) })),
    allowed: m.filter(p => p !== null).length,
  };
}

/** The steps from a to b along the path (the shorter way round a circle), both ends in. */
export function stepsBetween(model: Pick<LocusModel, 'm' | 'closed'>, a: number, b: number): number[] {
  const len = model.m.length;
  if (!model.closed) {
    const d = b >= a ? 1 : -1;
    return Array.from({ length: Math.abs(b - a) + 1 }, (_, k) => a + k * d);
  }
  const fwd = (((b - a) % len) + len) % len;
  const back = len - fwd;
  return fwd <= back
    ? Array.from({ length: fwd + 1 }, (_, k) => (a + k) % len)
    : Array.from({ length: back + 1 }, (_, k) => (((a - k) % len) + len) % len);
}

/** The share of the path he has gone over (0 to 1). */
export function coverageOf(model: Pick<LocusModel, 'm' | 'allowed'>, visited: ReadonlySet<number>): number {
  let n = 0;
  for (const i of visited) {
    if (model.m[i]) {
      n += 1;
    }
  }
  return model.allowed === 0 ? 0 : n / model.allowed;
}

/** The step nearest to a point of the model (where his finger is). */
export function nearestStep(model: Pick<LocusModel, 'm'>, p: P2): number | null {
  let best: { i: number; d: number } | null = null;
  model.m.forEach((q, i) => {
    if (q) {
      const d = Math.hypot(q.x - p.x, q.y - p.y);
      if (!best || d < best.d) {
        best = { i, d };
      }
    }
  });
  return best === null ? null : (best as { i: number }).i;
}

/**
 * His finger at step i: M goes there along the path, through every step in
 * between (they count as gone over), and stops before a missing point (he
 * cannot drag M through it). Null when M does not move.
 */
export function dragTo(model: Pick<LocusModel, 'm' | 'closed'>, at: number, visited: ReadonlySet<number>, i: number): { at: number; visited: Set<number> } | null {
  if (i === at) {
    return null;
  }
  const path = stepsBetween(model, at, i);
  const stop = path.findIndex(k => model.m[k] === null);
  const reach = stop === -1 ? path : path.slice(0, stop);
  const end = reach[reach.length - 1];
  if (end === undefined || end === at) {
    return null;
  }
  const next = new Set(visited);
  reach.forEach(k => next.add(k));
  return { at: end, visited: next };
}
