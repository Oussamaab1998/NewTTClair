/**
 * A placement step on the board (`tpl.curve_draw`, pack C): what the grid
 * shows and what the engine expects. His placement arrives as one line
 * (src/engine/placement.ts `encodePlacement`) and is judged here, never by
 * value. The screen gets the board only (`PlaceBoard`), never the targets.
 */
import {
  decodeAxisPlacement,
  decodePlacement,
  judgePlacement,
  type Axis,
  type Grid,
  type PlaceTarget,
  type PlaceWhy,
  type Pt,
} from '../engine/placement';
import {
  carrierKey,
  decodeOn,
  judgeOn,
  makeModel,
  positionsOf,
  type Carrier,
  type PointDef,
} from '../engine/geo2d';
import { judgeCloud } from '../engine/stats';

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
  /**
   * A graduated line (pack G0, `comp.PointPlacer`): points only, each placed
   * by its abscissa (`grid` is then the line as one row, `axisGrid`).
   */
  axis?: Axis;
  /**
   * A plane figure (pack G1, `comp.GeometryCanvas`): its props with the
   * points to place and no target (the target points are not in it); the
   * grid fields are then unused.
   */
  figure?: Record<string, unknown>;
  /** The complex plane (pack J4, `comp.ComplexPlane`): the same grid with Re and Im axes, points only. */
  complex?: true;
  /** A statistics chart (pack L, `comp.StatsDistribution`): what it shows and what he draws, never the targets. */
  stats?: StatsPlace;
}

/** Pack L: a statistics drawing (the cloud, a mean point, the fitted line by two taps). */
export interface StatsPlace {
  mode: 'scatter';
  draw: 'cloud' | 'point' | 'line';
  /** How many points the cloud has (he sees the count, not the points). */
  count: number;
  /** Already drawn: the cloud, mean points (G, G1, G2), the fitted line. */
  printed: { cloud?: Pt[]; marks: { label: string; x: number; y: number }[]; line?: { label: string; a: number; b: number } };
  xLabel?: string;
  yLabel?: string;
}

export interface PlaceSpec {
  board: PlaceBoard;
  targets: PlaceTarget[];
  /** On a plane figure: the whole model (with the target points) and what goes where. */
  figure?: { defs: PointDef[]; place: { id: string; label: string; on: Carrier; n: number }[] };
  /** Pack L: a cloud of points, judged as a set (any order, no names). */
  stats?: { cloud: Pt[]; grid: Grid };
}

export type PlaceCode =
  | 'place_x'
  | 'place_y'
  | 'place_both'
  | 'place_line_point'
  | 'place_line_slope'
  | 'place_missing'
  /** On a plane figure (pack G1): the right fraction counted from the other end; elsewhere on its object. */
  | 'place_other_end'
  | 'place_off';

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
  if (spec.figure) {
    return judgeFigureLine(spec.figure, raw);
  }
  if (spec.stats) {
    return judgeCloudLine(spec.stats, spec.board.objects[0]?.label ?? '', raw);
  }
  const placed = spec.board.axis ? decodeAxisPlacement(raw) : decodePlacement(raw);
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

/**
 * His points on a plane figure (`P[BD]4/12`) against the model's, in the
 * step's order: the first one missing, on another object, or off.
 */
function judgeFigureLine(f: NonNullable<PlaceSpec['figure']>, raw: string): PlaceJudgement {
  const placed = decodeOn(raw);
  if (!placed) {
    return { kind: 'unreadable' };
  }
  const pos = positionsOf(makeModel(f.defs))[0]!;
  for (const x of f.place) {
    const his = placed.find(p => p.id === x.id);
    if (!his || his.on !== carrierKey(x.on)) {
      return { kind: 'wrong', id: x.id, label: x.label, code: 'place_missing' };
    }
    const v = judgeOn(pos, x.on, his.t, x.id, x.n);
    if (!v.ok) {
      return { kind: 'wrong', id: x.id, label: x.label, code: v.why === 'from_other_end' ? 'place_other_end' : 'place_off' };
    }
  }
  return { kind: 'right' };
}

/**
 * Pack L: his cloud (`M1(1;12) M2(2;15) …`, names ignored) against the data's
 * points: each of his points must be one of them, within half a square, each
 * used once; then none may be missing.
 */
function judgeCloudLine(c: NonNullable<PlaceSpec['stats']>, label: string, raw: string): PlaceJudgement {
  const placed = decodePlacement(raw);
  if (!placed || placed.some(p => p.kind !== 'point')) {
    return { kind: 'unreadable' };
  }
  const v = judgeCloud(c.grid, c.cloud, placed);
  return v === null
    ? { kind: 'right' }
    : v.why === 'off'
      ? { kind: 'wrong', id: v.id ?? 'M', label, code: 'place_off' }
      : { kind: 'wrong', id: 'M', label, code: 'place_missing' };
}

/** The component props of a statistics board (task mode: no target in them). */
export function statsComponentProps(board: PlaceBoard): Record<string, unknown> {
  const s = board.stats!;
  const o = board.objects[0]!;
  return {
    mode: s.mode,
    grid: { x: [...board.grid.x], y: [...board.grid.y], stepX: board.grid.stepX, stepY: board.grid.stepY },
    ...(s.xLabel !== undefined && { xLabel: s.xLabel }),
    ...(s.yLabel !== undefined && { yLabel: s.yLabel }),
    ...(s.printed.cloud && { cloud: s.printed.cloud }),
    marks: s.printed.marks,
    ...(s.printed.line && { lines: [s.printed.line] }),
    task: { draw: s.draw, id: o.id, label: o.label, ...(s.draw === 'cloud' && { count: s.count }) },
  };
}

/** A printed line through a point with a slope (vertical: `null`). */
export const boardLine = (label: string, through: Pt, slope: number | 'vertical') => ({
  label,
  slope: slope === 'vertical' ? null : slope,
  x0: through.x,
  y0: through.y,
});

/**
 * The component that shows a placement board: the grid (`GridPlacer`), or a
 * graduated line (`PointPlacer`, pack G0) with the board's points on it.
 */
export function placeComponentOf(board: PlaceBoard): {
  component: 'GridPlacer' | 'PointPlacer' | 'GeometryCanvas' | 'ComplexPlane' | 'StatsDistribution';
  props: object;
} {
  if (board.stats) {
    return { component: 'StatsDistribution', props: statsComponentProps(board) };
  }
  if (board.figure) {
    return { component: 'GeometryCanvas', props: board.figure };
  }
  if (board.complex) {
    return {
      component: 'ComplexPlane',
      props: {
        grid: { re: board.grid.x, im: board.grid.y, step: board.grid.stepX },
        points: board.points.map(q => ({ id: q.label, re: q.x, im: q.y })),
        place: board.objects.map(o => ({ id: o.id, label: o.label })),
      },
    };
  }
  if (!board.axis) {
    return { component: 'GridPlacer', props: board };
  }
  return {
    component: 'PointPlacer',
    props: {
      axis: 'line',
      line: board.axis,
      points: board.points.map(q => ({ label: q.label, x: q.x })),
      objects: board.objects.map(o => ({ id: o.id, label: o.label })),
    },
  };
}
