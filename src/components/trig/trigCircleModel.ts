/**
 * The tap model of `comp.TrigCircle` (mockup A): a tap on a free graduation
 * puts the next point there (the first name not yet used, in the question's
 * order), a tap on a point takes it away. Pure; each change carries the
 * event the component emits (null: nothing changed).
 */
import { tickAngle, tickOf, type CirclePoint, type Division } from '../../engine/trigCircle';

export interface Placed {
  /** null for a point with no name. */
  name: string | null;
  /** Its graduation, 0 ≤ k < 2 × division. */
  k: number;
}

export interface Change {
  points: Placed[];
  event: { name: 'put_point' | 'remove_point'; payload: { name?: string; k: number } } | null;
}

export interface Room {
  names?: readonly string[];
  maxPoints: number;
}

export function tapTick(points: readonly Placed[], k: number, room: Room): Change {
  const here = points.find(p => p.k === k);
  if (here) {
    return {
      points: points.filter(p => p !== here),
      event: { name: 'remove_point', payload: { ...(here.name !== null && { name: here.name }), k } },
    };
  }
  if (room.names) {
    const name = room.names.find(n => !points.some(p => p.name === n));
    if (name === undefined) {
      return { points: [...points], event: null };
    }
    return { points: [...points, { name, k }], event: { name: 'put_point', payload: { name, k } } };
  }
  if (points.length >= room.maxPoints) {
    return { points: [...points], event: null };
  }
  return { points: [...points, { name: null, k }], event: { name: 'put_point', payload: { k } } };
}

/** Every point is placed (named) or at least one is (no names). */
export const isComplete = (points: readonly Placed[], room: Room): boolean =>
  room.names ? room.names.every(n => points.some(p => p.name === n)) : points.length > 0;

/** His points as the engine reads them, in the question's order of names. */
export function circlePointsOf(points: readonly Placed[], d: Division, room: Room): CirclePoint[] {
  const order = (p: Placed) => (room.names && p.name !== null ? room.names.indexOf(p.name) : 0);
  return [...points]
    .sort((a, b) => order(a) - order(b) || a.k - b.k)
    .map(p => ({ name: p.name, at: tickAngle(p.k, d) }));
}

/** A placement read back onto graduations (replay, `placed`); points off a graduation are dropped. */
export const placedOf = (pts: readonly CirclePoint[], d: Division): Placed[] =>
  pts.flatMap(p => {
    const k = tickOf(p.at, d);
    return k === null ? [] : [{ name: p.name, k }];
  });
