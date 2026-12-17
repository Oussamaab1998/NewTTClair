/**
 * LocusTracer props (pack H3, `comp.LocusTracer`; the owner chose mockup A
 * «Je bouge, ça trace», docs/content/mockups/locus-tracer-mockups.html,
 * docs/content/PACK_H_PLAN.md (f) 1):
 * - `points`, `objects`, `marks`, `labels`: the figure, as GeometryCanvas's
 *   (the engine computes every point and checks every mark);
 * - `maps`: the exercise's maps, as the method block's `tr.maps`
 *   (src/engine/transformations.ts `TrMapDef`);
 * - `mover`: the point he drags (M) and its path: a circle, a segment or a
 *   line of the figure; `minus`: points taken away from the path («𝒞 privé
 *   de A»); `range`: how far a line goes (in k of AB, default −1 to 2);
 * - `image`: the point that follows (N) and the map that gives it («r», «t∘h»);
 * - `cover`: the share of the path after which he is asked to name the set.
 *
 * It never names the set: the board's cards do (the trace is his evidence).
 */
import { z } from 'zod';

import { figureIssues, type FigObject, type Mark, type PointDef } from '../../engine/geo2d';
import { locusModel, type LocusSpec } from './locusModel';
import { CarrierSchema, DIRS, MarkSchema, ObjectSchema, PointDefSchema } from './geometryCanvasSchema';

const Id = z.string().regex(/^[A-Za-z][A-Za-z0-9_']{0,5}$/);
const MapName = z.string().regex(/^[a-z][0-9]?'?$/);
const MapDef = z.union([
  z.string().min(1).max(60),
  z.strictObject({ from: z.tuple([Id, Id]), to: z.tuple([Id, Id]), direct: z.boolean() }),
]);

export const LocusTracerPropsSchema = z
  .strictObject({
    points: z.array(PointDefSchema).min(1).max(24),
    objects: z.array(ObjectSchema).max(24).default([]),
    marks: z.array(MarkSchema).max(16).default([]),
    labels: z.record(Id, z.enum(DIRS)).optional(),
    maps: z.record(MapName, MapDef).default({}),
    mover: z.strictObject({
      id: Id,
      on: CarrierSchema,
      minus: z.array(Id).max(3).optional(),
      range: z.tuple([z.number(), z.number()]).optional(),
    }),
    image: z.strictObject({ id: Id, map: z.string().min(1).max(60) }),
    cover: z.number().min(0.3).max(1).default(0.8),
    /** Starts as the strip at the top of the board (a tap opens it). */
    folded: z.boolean().default(false),
  })
  .superRefine((p, ctx) => {
    const defs = p.points as unknown as PointDef[];
    for (const issue of figureIssues(defs, p.objects as unknown as FigObject[], p.marks as unknown as Mark[])) {
      ctx.addIssue({ code: 'custom', path: ['points'], message: issue });
    }
    const ids = new Set(defs.map(d => d.id));
    for (const id of [p.mover.id, p.image.id]) {
      if (ids.has(id)) {
        ctx.addIssue({ code: 'custom', path: ['mover'], message: `${id} moves: it is not a point of the figure` });
      }
    }
    try {
      locusModel(p as unknown as LocusSpec);
    } catch (e) {
      ctx.addIssue({ code: 'custom', path: ['image'], message: e instanceof Error ? e.message : 'the trace does not build' });
    }
  });
export type LocusTracerProps = z.output<typeof LocusTracerPropsSchema>;
