/**
 * Pack G1, `geo_place` (docs/content/PACK_G_PLAN.md (b) kinds 1 and 2):
 * «Construire», «Placer», «Faire une figure» on a plane figure. One card per
 * entry of `place` (`place1` … `place4`); in each, he taps the marked
 * object (a segment, a line, a circle) of the figure (comp.GeometryCanvas)
 * and the point snaps to the nearest 1/12 (15° on a circle). His line is
 * the placement (`P[BD]4/12`); the board judges it with the model.
 *
 * `figure` is the exercise's list of points (the same list as the claim
 * and value templates), with each point to place as a hidden point built
 * by its construction: its position is the engine's, never a number the
 * content writes. The screen gets the figure without the points still to
 * place (and anything built from them); a point placed on an earlier card
 * is shown on the next ones. Checked when the graph is built: the point is
 * on its object (right within half a snap step, as curve_draw),
 * and the board's props pass the canvas.
 */
import {
  carrierKey,
  distanceTo,
  makeModel,
  objectRefs,
  pointRefs,
  positionsOf,
  snapCount,
  type Carrier,
  type FigObject,
  type Mark,
  type PointDef,
} from '../engine/geo2d';
import { EngineError } from '../engine/rational';
import { GeometryCanvasPropsSchema } from '../components/geometry/geometryCanvasSchema';
import type { Graph, GraphNode } from './graph';
import { cachedTemplate, usedCards } from './packCArgs';
import type { PlaceBoard, PlaceSpec } from './placeLine';
import { registerTemplate, type Args } from './templates';
import { graphOf } from './templatesFunction';

const PLACE_CARDS = Array.from({ length: 4 }, (_, i) => `place${i + 1}`);
export const GEO_PLACE_CARDS = ['look', ...PLACE_CARDS, 'conclude'] as const;

const rec = (v: unknown, what: string): Record<string, unknown> => {
  if (v === null || typeof v !== 'object' || Array.isArray(v)) {
    throw new EngineError(`${what} must be an object`);
  }
  return v as Record<string, unknown>;
};

/** Mark refs, as the canvas reads them. */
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

/** A grid the figure board does not use (PlaceBoard's grid fields). */
const NO_GRID = { x: [0, 1], y: [0, 1], stepX: 1, stepY: 1 } as unknown as PlaceBoard['grid'];

function buildGeoPlace(args: Args): Graph {
  if (!Array.isArray(args.figure) || args.figure.length === 0) {
    throw new EngineError('geo_place needs figure (the list of points)');
  }
  const defs = args.figure as PointDef[];
  const objects = (Array.isArray(args.objects) ? args.objects : []) as (FigObject & { id?: string })[];
  const marks = (Array.isArray(args.marks) ? args.marks : []) as Mark[];
  const pos = positionsOf(makeModel(defs))[0]!;
  const place = args.place;
  if (!Array.isArray(place) || place.length === 0 || place.length > PLACE_CARDS.length) {
    throw new EngineError(`geo_place place must be a list of 1 to ${PLACE_CARDS.length} steps`);
  }
  const steps = (place as unknown[]).map((raw, i) => {
    const s = rec(raw, `geo_place place[${i}]`);
    if (!Array.isArray(s.points) || s.points.length === 0 || s.points.length > 4) {
      throw new EngineError(`geo_place place[${i}].points must be a list of 1 to 4 points`);
    }
    return (s.points as unknown[]).map((rp, j) => {
      const p = rec(rp, `geo_place place[${i}].points[${j}]`);
      const id = String(p.id);
      const on = p.on as Carrier;
      const n = snapCount(on, typeof p.n === 'number' ? p.n : undefined);
      const label = typeof p.label === 'string' ? p.label : id;
      const d = defs.find(x => x.id === id);
      if (!d || d.hidden !== true) {
        throw new EngineError(`geo_place ${id}: the point to place must be a hidden point of the figure`);
      }
      if (distanceTo(pos, on, pos.get(id)!) > 1e-9 * Math.max(1, ...[...pos.values()].map(q => Math.hypot(q.x, q.y)))) {
        throw new EngineError(`geo_place ${id} is not on ${carrierKey(on)}`);
      }
      return { id, label, on, n };
    });
  });

  const nodes: GraphNode[] = steps.map((points, i) => {
    // Hidden from this card: its points, the later cards' points, and all built from them.
    const gone = new Set(steps.slice(i).flat().map(x => x.id));
    for (const d of defs) {
      if (pointRefs(d).some(r => gone.has(r))) {
        gone.add(d.id);
      }
    }
    const placedBefore = new Set(steps.slice(0, i).flat().map(x => x.id));
    const boardDefs = defs
      .filter(d => !gone.has(d.id))
      .map(d => (placedBefore.has(d.id) ? ({ ...d, hidden: false } as PointDef) : d));
    for (const x of points) {
      const c = x.on;
      const refs = 'segment' in c ? c.segment : 'line' in c ? c.line : 'through' in c.circle ? [c.circle.centre, c.circle.through] : [c.circle.centre];
      if (refs.some(r => gone.has(r))) {
        throw new EngineError(`geo_place ${x.id}: its object is built from a point still to place`);
      }
    }
    const figure = {
      points: boardDefs,
      objects: objects.filter(o => !objectRefs(o).some(r => gone.has(r))),
      marks: marks.filter(m => !markRefs(m).some(r => gone.has(r))),
      ...(args.labels !== undefined && { labels: args.labels }),
      place: points.map(x => ({ id: x.id, label: x.label, on: x.on, n: x.n })),
    };
    const ok = GeometryCanvasPropsSchema.safeParse(figure);
    if (!ok.success) {
      throw new EngineError(`geo_place place[${i}]: the canvas refuses this figure (${ok.error.issues[0]?.message ?? ''})`);
    }
    const board: PlaceBoard = {
      grid: NO_GRID,
      curves: [],
      lines: [],
      points: [],
      objects: points.map(x => ({ id: x.id, label: x.label, kind: 'point' as const })),
      figure: figure as unknown as Record<string, unknown>,
    };
    const spec: PlaceSpec = { board, targets: [], figure: { defs, place: points } };
    const card = PLACE_CARDS[i]!;
    return {
      id: card,
      planCard: card,
      role: 'result',
      unit: 'ratio',
      value: [0, 1],
      forms: [],
      bareOk: false,
      inputs: [],
      shape: { kind: 'product', of: [] },
      main: true,
      label: points.map(x => x.label).join(', '),
      nameKey: 'curveNode.place',
      place: spec,
    } as GraphNode;
  });
  return graphOf('geo_place', usedCards(GEO_PLACE_CARDS, nodes, ['look', 'conclude']), nodes);
}

export const GEO_PLACE_TEMPLATE_IDS = ['geo_place'] as const;

registerTemplate(cachedTemplate('geo_place', GEO_PLACE_CARDS, buildGeoPlace, () => []));
