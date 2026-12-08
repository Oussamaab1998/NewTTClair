/**
 * A placement step on the board (`tpl.curve_draw`, pack C): what the grid
 * shows and what the engine expects. His placement arrives as one line
 * (src/engine/placement.ts `encodePlacement`) and is judged here, never by
 * value. The screen gets the board only (`PlaceBoard`), never the targets.
 */
import {
  decodePlacement,
  judgePlacement,
  type Grid,
  type PlaceTarget,
  type PlaceWhy,
  type Pt,
} from '../engine/placement';

export interface PlaceObject {
  /** The name in his line (`A`, `T`). */
  id: string;
  /** As the paper writes it (`A`, `(T)`, `(T_A)`). */
  label: string;
  kind: 'point' | 'line';
}

/** What the grid draws: the paper's curves, lines and points, and what he places. */
export interface PlaceBoard {
  grid: Grid;
  /** Curves as engine function ids (`expr:…`), each on its own interval (an open end: none). */
  curves: { fn: string; name: string; from?: number; to?: number }[];
  /** Printed lines (asymptotes, a given line): `slope: null` is vertical. */
  lines: { label: string; slope: number | null; x0: number; y0: number }[];
  /** Printed points (O, F, a point of the statement). */
  points: { label: string; x: number; y: number }[];
  objects: PlaceObject[];
}

export interface PlaceSpec {
  board: PlaceBoard;
  targets: PlaceTarget[];
}

export type PlaceCode =
  | 'place_x'
  | 'place_y'
  | 'place_both'
  | 'place_line_point'
  | 'place_line_slope'
  | 'place_missing';

export type PlaceJudgement =
  | { kind: 'unreadable' }
  | { kind: 'right' }
  /** The first object that is off, in the step's order, and what is off. */
  | { kind: 'wrong'; id: string; label: string; code: PlaceCode };

const CODE: Record<PlaceWhy, PlaceCode> = {
  // The abscissa is off (the ordinate is right), and so on.
  x: 'place_x',
  y: 'place_y',
  both: 'place_both',
  line_point: 'place_line_point',
  line_slope: 'place_line_slope',
  missing: 'place_missing',
  kind: 'place_missing',
};

export function judgePlaceLine(spec: PlaceSpec, raw: string): PlaceJudgement {
  const placed = decodePlacement(raw);
  if (!placed) {
    return { kind: 'unreadable' };
  }
  const v = judgePlacement(spec.board.grid, spec.targets, placed);
  if (v.ok) {
    return { kind: 'right' };
  }
  const first = v.verdicts.find(x => !x.ok);
  if (!first || first.ok) {
    return { kind: 'right' };
  }
  const label = spec.board.objects.find(o => o.id === first.id)?.label ?? first.id;
  return { kind: 'wrong', id: first.id, label, code: CODE[first.why] };
}

/** A printed line through a point with a slope (vertical: `null`). */
export const boardLine = (label: string, through: Pt, slope: number | 'vertical') => ({
  label,
  slope: slope === 'vertical' ? null : slope,
  x0: through.x,
  y0: through.y,
});
