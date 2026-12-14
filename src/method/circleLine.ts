/**
 * A circle step on the board (`comp.TrigCircle`, pack F2): the circle the
 * screen shows and the placement the engine expects. His placement arrives
 * as one line (`A(-π/6) B(2π/3) C(π/4)`, src/engine/trigCircle.ts) and is
 * judged here point by point, modulo 2π, never by a float. The screen gets
 * the board only (`CircleBoard`), never the target.
 */
import { decodePlacement, judgePlacement, type CircleWhy } from '../engine/trigCircle';
import type { TrigCircleProps } from '../components/trig/trigCircleSchema';

/** What the screen draws (its props with no target): the graduations and the names. */
export type CircleBoard = Omit<TrigCircleProps, 'target' | 'placed'>;

export interface CircleSpec {
  board: CircleBoard;
  /** The engine's placement (`A(-π/6) B(2π/3)`). */
  target: string;
}

export type CircleCode = 'circle_count' | 'circle_place' | 'circle_name';

export type CircleJudgement =
  | { kind: 'unreadable' }
  | { kind: 'right' }
  /** What is off, and the point it is about (empty for a point missing with no name). */
  | { kind: 'wrong'; code: CircleCode; label: string };

const CODE: Record<CircleWhy, CircleCode> = {
  count: 'circle_count',
  place: 'circle_place',
  name: 'circle_name',
};

export function judgeCircleLine(spec: CircleSpec, raw: string): CircleJudgement {
  const got = decodePlacement(raw);
  const want = decodePlacement(spec.target);
  if (!got || !want || got.length === 0) {
    return { kind: 'unreadable' };
  }
  const v = judgePlacement(want, got);
  return v.ok ? { kind: 'right' } : { kind: 'wrong', code: CODE[v.why], label: v.at.replace('-', '−') };
}
