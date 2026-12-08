/**
 * The interval argument `on` of the analysis templates («pour tout x de I»):
 * "R", or `{ from, to, fromOpen?, toOpen? }`. An end is a number, a constant
 * as text ("pi/2", "e"), or ±inf. Shared by templatesRelation.ts (where the
 * claim holds) and templatesFunction.ts (where lines and derivatives are
 * compared, Pack 0, docs/content/MISSING_PIECES.md).
 */
import { constantPoint } from '../engine/constantPoint';
import { EngineError } from '../engine/rational';
import type { Interval } from '../engine/relation';
import type { Args } from './templates';

/** An end of an interval: a number, a number as text, or ±inf. */
function end(v: unknown, key: string): number {
  if (typeof v === 'number' && Number.isFinite(v)) {
    return v;
  }
  if (v === '+inf' || v === 'inf') {
    return Infinity;
  }
  if (v === '-inf') {
    return -Infinity;
  }
  if (typeof v === 'string') {
    const n = constantPoint(v)?.value;
    if (n !== undefined) {
      return n;
    }
  }
  throw new EngineError(`template argument ${key} must be a number or ±inf`);
}

/**
 * The interval `on`: "R", or `{ from, to, fromOpen?, toOpen? }` (an
 * infinite end is always open; a finite end is open unless it says).
 */
export function interval(args: Args, key = 'on'): Interval {
  const v = args[key];
  if (v === 'R' || v === undefined) {
    return {
      from: -Infinity,
      to: Infinity,
      fromOpen: true,
      toOpen: true,
    };
  }
  if (v === null || typeof v !== 'object') {
    throw new EngineError(`template argument ${key} must be "R" or {from, to}`);
  }
  const o = v as Record<string, unknown>;
  const from = end(o.from, `${key}.from`);
  const to = end(o.to, `${key}.to`);
  if (!(from < to)) {
    throw new EngineError(`template argument ${key} needs from < to`);
  }
  return {
    from,
    to,
    fromOpen: !Number.isFinite(from) || o.fromOpen !== false,
    toOpen: !Number.isFinite(to) || o.toOpen !== false,
  };
}

/** The interval `on` when the content gives one; none otherwise. */
export const optionalInterval = (args: Args, key = 'on'): Interval | undefined =>
  args[key] === undefined ? undefined : interval(args, key);
