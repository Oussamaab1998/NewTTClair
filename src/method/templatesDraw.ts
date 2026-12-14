/**
 * Pack C, `curve_draw` (docs/content/C_PACK_PLAN.md section 6; the owner
 * chose mockups A and C): the paper asks to PLACE something on its figure
 * and the board checks it. One placement card per entry of `place`
 * (`place1` … `place6`), each holding points (a tap on a grid crossing)
 * and lines (a point, then «avance / monte»); then, on the same figure,
 * reads as `curve_read` makes them (`read1` … `read12`).
 *
 * Every target is computed by src/engine: a point of a curve is the curve's
 * value there, a tangent's slope is the engine's derivative, a text the
 * content writes (`y: "e^2/4"`, `slope: "1+β"`) is evaluated by the safe
 * parser and, where the engine also knows the value, must agree with it. A
 * placement is right within half a grid step (src/engine/placement.ts). The
 * screen gets the board (curves, printed lines and points, the objects to
 * place), never the targets.
 */
import { fnOf, pieceFn, slopeAt, type RealFn } from '../engine/curve';
import { axisGrid, snap, type Axis, type Grid, type PlaceTarget, type Pt } from '../engine/placement';
import { makeSystem, termValue, type SequenceSystem } from '../engine/sequences';
import { EngineError } from '../engine/rational';
import { GridPlacerPropsSchema } from '../components/analysis/gridSchema';
import { PointPlacerPropsSchema } from '../components/geometry/pointPlacerSchema';
import type { Graph, GraphNode } from './graph';
import {
  astOf,
  cachedTemplate,
  constantsOf,
  intervalOf,
  numberOfText,
  pointOf,
  usedCards,
  type Constants,
} from './packCArgs';
import { boardLine, placeComponentOf, type PlaceBoard, type PlaceObject, type PlaceSpec } from './placeLine';
import { CURVE_READ_CARDS } from './templatesCurve';
import { registerTemplate, templateOf, type Args } from './templates';
import { graphOf } from './templatesFunction';

const PLACE_CARDS = Array.from({ length: 6 }, (_, i) => `place${i + 1}`);
const READ_CARDS = CURVE_READ_CARDS.filter(c => c.startsWith('read'));
export const CURVE_DRAW_CARDS = ['look', ...PLACE_CARDS, ...READ_CARDS, 'conclude'] as const;

const close = (a: number, b: number, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
const rec = (v: unknown, what: string): Record<string, unknown> => {
  if (v === null || typeof v !== 'object' || Array.isArray(v)) {
    throw new EngineError(`${what} must be an object`);
  }
  return v as Record<string, unknown>;
};

/** A drawn curve: its function for the engine, its pieces for the screen. */
interface DrawnCurve {
  name: string;
  f: RealFn;
  pieces: { expr: string; from: number; to: number }[];
}

function curveOf(o: Record<string, unknown>, name: string, constants: Constants, what: string): DrawnCurve {
  if (Array.isArray(o.pieces)) {
    const pieces = (o.pieces as unknown[]).map((raw, i) => {
      const p = rec(raw, `${what} pieces[${i}]`);
      return { expr: String(p.expr), on: intervalOf(p.on, constants, `${what} pieces[${i}].on`) };
    });
    return {
      name,
      f: pieceFn(pieces.map(p => ({ f: fnOf(astOf(p.expr, what)), on: p.on }))),
      pieces: pieces.map(p => ({ expr: p.expr, from: p.on.from, to: p.on.to })),
    };
  }
  if (typeof o.expr !== 'string') {
    throw new EngineError(`${what} needs expr or pieces`);
  }
  const on = intervalOf(o.on ?? 'R', constants, `${what} on`);
  return { name, f: fnOf(astOf(o.expr, what)), pieces: [{ expr: o.expr, from: on.from, to: on.to }] };
}

/**
 * Pack G0 (`comp.PointPlacer`): a graduated line in place of the grid,
 * `axis: {from, to, step}`. Points only, each placed by its abscissa.
 */
function axisOf(args: Args): Axis | null {
  if (args.axis === undefined) {
    return null;
  }
  const a = rec(args.axis, 'curve_draw axis');
  const from = a.from;
  const to = a.to;
  const step = a.step ?? 1;
  if (typeof from !== 'number' || typeof to !== 'number' || typeof step !== 'number' || !(from < to) || !(step > 0)) {
    throw new EngineError('curve_draw axis must be {from, to, step} with from < to and step > 0');
  }
  if (args.grid !== undefined || args.expr !== undefined || args.pieces !== undefined || args.curves !== undefined || args.lines !== undefined) {
    throw new EngineError('curve_draw axis is a graduated line: no grid, curve or line');
  }
  return { from, to, step };
}

function gridOf(args: Args): Grid {
  const axis = axisOf(args);
  if (axis) {
    return axisGrid(axis);
  }
  const g = rec(args.grid, 'curve_draw grid');
  const pair = (v: unknown, what: string): [number, number] => {
    if (!Array.isArray(v) || v.length !== 2 || !v.every(n => typeof n === 'number' && Number.isFinite(n)) || v[0] >= v[1]) {
      throw new EngineError(`curve_draw grid.${what} must be [a, b] with a < b`);
    }
    return [v[0], v[1]];
  };
  const step = typeof g.step === 'number' ? g.step : 1;
  const stepX = typeof g.stepX === 'number' ? g.stepX : step;
  const stepY = typeof g.stepY === 'number' ? g.stepY : step;
  return { x: pair(g.x, 'x'), y: pair(g.y, 'y'), stepX, stepY };
}

const inGrid = (g: Grid, p: Pt) => p.x >= g.x[0] && p.x <= g.x[1] && p.y >= g.y[0] && p.y <= g.y[1];

function buildCurveDraw(args: Args): Graph {
  const constants = constantsOf(args);
  const axis = axisOf(args);
  const grid = gridOf(args);
  // Pack G0: the points (n ; uₙ) of a sequence, each term from the engine.
  const sequences: SequenceSystem | null = args.sequences === undefined ? null : makeSystem(args.sequences);
  const name = typeof args.name === 'string' ? args.name : 'f';
  const curves: DrawnCurve[] = [];
  if (args.expr !== undefined || args.pieces !== undefined) {
    curves.push(curveOf(args, name, constants, 'curve_draw'));
  }
  for (const [i, raw] of (Array.isArray(args.curves) ? (args.curves as unknown[]) : []).entries()) {
    const c = rec(raw, `curve_draw curves[${i}]`);
    curves.push(curveOf(c, typeof c.name === 'string' ? c.name : `g${i}`, constants, `curve_draw curves[${i}]`));
  }
  const curveNamed = (n: unknown, what: string): DrawnCurve => {
    const c = n === undefined ? curves[0] : curves.find(x => x.name === n);
    if (!c) {
      throw new EngineError(`${what}: no curve ${String(n ?? name)} to read the point on`);
    }
    return c;
  };
  const valueOn = (c: DrawnCurve, x: number, what: string): number => {
    const y = c.f(x);
    if (!Number.isFinite(y)) {
      throw new EngineError(`${what}: ${c.name} is not defined at ${x}`);
    }
    return y;
  };
  /** A point's y: the text, checked against the curve when it names one; else the curve's value. */
  const yOf = (o: Record<string, unknown>, x: number, what: string): number => {
    if (axis) {
      if (o.y !== undefined || o.on !== undefined || o.term !== undefined) {
        throw new EngineError(`${what}: a point of a graduated line has its abscissa only`);
      }
      return 0;
    }
    if (o.term !== undefined) {
      const seq = String(o.term);
      if (!sequences || !Number.isInteger(x) || x < 0) {
        throw new EngineError(`${what}: a term needs sequences and a whole index (${x})`);
      }
      const y = termValue(sequences, seq, x);
      if (!Number.isFinite(y)) {
        throw new EngineError(`${what}: ${seq}(${x}) has no value`);
      }
      if (o.y !== undefined && !close(typeof o.y === 'number' ? o.y : numberOfText(String(o.y), constants, `${what} y`), y, 1e-9)) {
        throw new EngineError(`${what}: y = ${String(o.y)} is not ${seq}(${x}) = ${y}`);
      }
      return y;
    }
    if (o.y !== undefined) {
      const y = typeof o.y === 'number' ? o.y : numberOfText(String(o.y), constants, `${what} y`);
      if (o.on !== undefined) {
        const want = valueOn(curveNamed(o.on, what), x, what);
        if (!close(y, want, 1e-7)) {
          throw new EngineError(`${what}: y = ${String(o.y)} is not ${String(o.on)}(${x}) = ${want}`);
        }
      }
      return y;
    }
    return valueOn(curveNamed(o.on, what), x, what);
  };

  // Printed lines and points (the statement's figure).
  const lines = (Array.isArray(args.lines) ? (args.lines as unknown[]) : []).map((raw, i) => {
    const l = rec(raw, `curve_draw lines[${i}]`);
    const what = `curve_draw lines[${i}]`;
    if (l.vertical !== undefined) {
      return boardLine(String(l.label), { x: pointOf(l.vertical, constants, what), y: 0 }, 'vertical');
    }
    const t = rec(l.through, `${what} through`);
    const x = pointOf(t.x, constants, what);
    return boardLine(String(l.label), { x, y: yOf(t, x, what) }, numberOfText(String(l.slope), constants, `${what} slope`));
  });
  const points = (Array.isArray(args.points) ? (args.points as unknown[]) : []).map((raw, i) => {
    const q = rec(raw, `curve_draw points[${i}]`);
    const x = pointOf(q.x, constants, `curve_draw points[${i}]`);
    return { label: String(q.label), x, y: yOf(q, x, `curve_draw points[${i}]`) };
  });

  const boardCurves = curves.flatMap(c =>
    c.pieces.map(p => ({
      fn: `expr:${p.expr}`,
      name: c.name,
      ...(Number.isFinite(p.from) && { from: p.from }),
      ...(Number.isFinite(p.to) && { to: p.to }),
    })),
  );

  const place = args.place;
  if (!Array.isArray(place) || place.length === 0 || place.length > PLACE_CARDS.length) {
    throw new EngineError(`curve_draw place must be a list of 1 to ${PLACE_CARDS.length} steps`);
  }
  const nodes: GraphNode[] = [];
  for (const [i, rawStep] of (place as unknown[]).entries()) {
    const step = rec(rawStep, `curve_draw place[${i}]`);
    const objs = step.objects;
    if (!Array.isArray(objs) || objs.length === 0) {
      throw new EngineError(`curve_draw place[${i}].objects must be a list`);
    }
    const objects: PlaceObject[] = [];
    const targets: PlaceTarget[] = [];
    for (const [j, rawObj] of (objs as unknown[]).entries()) {
      const o = rec(rawObj, `curve_draw place[${i}].objects[${j}]`);
      const what = `curve_draw ${String(o.id)}`;
      const id = String(o.id);
      const label = typeof o.label === 'string' ? o.label : o.kind === 'line' ? `(${id})` : id;
      if (o.kind === 'point') {
        const x = pointOf(o.x, constants, what);
        const target = { kind: 'point' as const, id, x, y: yOf(o, x, what) };
        targets.push(target);
        objects.push({ id, label, kind: 'point' });
      } else if (o.kind === 'line' && !axis) {
        targets.push(lineTarget(o, id, what));
        objects.push({ id, label, kind: 'line' });
      } else {
        throw new EngineError(axis ? `${what}: a graduated line takes points only` : `${what}: kind must be point or line`);
      }
    }
    for (const t of targets) {
      const at = t.kind === 'point' ? { x: t.x, y: t.y } : t.through;
      if (!inGrid(grid, at)) {
        throw new EngineError(`curve_draw ${t.id}: (${at.x}, ${at.y}) is outside the grid`);
      }
      if (t.kind === 'line' && t.slope !== 'vertical' && t.anchor === 'given') {
        // A line from a given point: one step of the grid's choices must reach it.
        reachable(grid, t);
      }
    }
    const board: PlaceBoard = { grid, curves: boardCurves, lines, points, objects, ...(axis && { axis }) };
    // The screen validates the same props: a board it would refuse is refused here.
    const ok = (axis ? PointPlacerPropsSchema : GridPlacerPropsSchema).safeParse(placeComponentOf(board).props);
    if (!ok.success) {
      throw new EngineError(`curve_draw place[${i}]: the grid refuses this board (${ok.error.issues[0]?.message ?? ''})`);
    }
    const card = PLACE_CARDS[i]!;
    nodes.push(placeNode(card, card, { board, targets }));
  }

  if (Array.isArray(args.reads) && args.reads.length > 0) {
    const read = templateOf('curve_read');
    if (!read || curves.length === 0) {
      throw new EngineError('curve_draw reads need the curve (expr or pieces)');
    }
    const g = read.build(
      {
        ...(args.expr !== undefined && { expr: args.expr, ...(args.on !== undefined && { on: args.on }) }),
        ...(args.pieces !== undefined && { pieces: args.pieces }),
        ...(args.constants !== undefined && { constants: args.constants }),
        name,
        reads: args.reads,
        ...(args.facts !== undefined && { facts: args.facts }),
      },
      { inputs: {} },
    );
    nodes.push(...g.nodes);
  }
  return graphOf('curve_draw', usedCards(CURVE_DRAW_CARDS, nodes, ['look', 'conclude']), nodes);

  function lineTarget(o: Record<string, unknown>, id: string, what: string): PlaceTarget {
    if (o.vertical !== undefined) {
      return { kind: 'line', id, slope: 'vertical', through: { x: pointOf(o.vertical, constants, what), y: 0 }, anchor: 'any' };
    }
    if (o.tangentAt !== undefined) {
      const c = curveNamed(o.on, what);
      const x = pointOf(o.tangentAt, constants, what);
      const m = slopeAt(c.f, x);
      if (!Number.isFinite(m)) {
        throw new EngineError(`${what}: ${c.name} has no finite slope at ${x}`);
      }
      if (o.slope !== undefined && !close(numberOfText(String(o.slope), constants, `${what} slope`), m, 1e-6)) {
        throw new EngineError(`${what}: slope ${String(o.slope)} is not ${c.name}'(${x}) = ${m}`);
      }
      return { kind: 'line', id, slope: Math.abs(m) < 1e-9 ? 0 : m, through: { x, y: valueOn(c, x, what) }, anchor: 'given' };
    }
    const t = rec(o.through, `${what} through`);
    const x = pointOf(t.x, constants, what);
    if (o.slope === undefined) {
      throw new EngineError(`${what}: a line needs tangentAt, vertical, or through and slope`);
    }
    return {
      kind: 'line',
      id,
      slope: numberOfText(String(o.slope), constants, `${what} slope`),
      through: { x, y: yOf(t, x, what) },
      anchor: o.anchor === 'any' ? 'any' : 'given',
    };
  }
}

/** Some step «avance r ≤ 6, monte m» of the grid follows the line within half a square. */
function reachable(g: Grid, t: Extract<PlaceTarget, { kind: 'line' }>): void {
  const m = t.slope as number;
  for (let run = 1; run <= 6; run++) {
    const rise = (m * run * g.stepX) / g.stepY;
    const best = Math.round(rise);
    if (Math.abs(best) <= 12 && Math.abs(best - rise) < 0.5 - 1e-9) {
      return;
    }
  }
  throw new EngineError(`curve_draw ${t.id}: slope ${m} is too steep for the grid's steps`);
}

function placeNode(id: string, card: string, place: PlaceSpec): GraphNode {
  return {
    id,
    planCard: card,
    role: 'result',
    unit: 'ratio',
    value: [0, 1],
    forms: [],
    bareOk: false,
    inputs: [],
    shape: { kind: 'product', of: [] },
    main: true,
    label: place.board.objects.map(o => o.label).join(', '),
    nameKey: 'curveNode.place',
    place,
  };
}

/** The grid node a target snaps to (a tool for content: is the target on a crossing?). */
export const nodeOf = (g: Grid, p: Pt): Pt => snap(g, p.x, p.y);

export const DRAW_TEMPLATE_IDS = ['curve_draw'] as const;

registerTemplate(cachedTemplate('curve_draw', CURVE_DRAW_CARDS, buildCurveDraw, () => []));
