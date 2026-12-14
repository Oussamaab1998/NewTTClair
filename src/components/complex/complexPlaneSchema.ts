/**
 * ComplexPlane props (pack J4, `comp.ComplexPlane`; the owner chose mockup A
 * «Repère + affixes», docs/content/mockups/complex-plane-mockups.html,
 * docs/content/PACK_J_PLAN.md (c) J4): the plane with its Re and Im axes and
 * its grid, the paper's points (by their coordinates, computed from their
 * affixes by the engine), segments and circles between them, and the points
 * the student places on the grid's crossings. `targets` (task mode) come
 * from the engine, never from an LLM: the board passes none and judges his
 * line itself (src/method/placeLine.ts, the same line as comp.PointPlacer:
 * `A(2;3)`).
 */
import { z } from 'zod';

import { IntervalSchema } from '../analysis/schemas';
import { MAX_SQUARES } from '../analysis/gridSchema';

const Num = z.number().refine(Number.isFinite, { message: 'a finite number' });
/** A point's name: A, B', M1, W (geo2d's rule). */
const Id = z.string().regex(/^[A-Za-z][A-Za-z0-9_']{0,5}$/);
const Label = z.string().min(1).max(12);
const Pair = z.tuple([Id, Id]);

export const ComplexPlanePropsSchema = z
  .strictObject({
    grid: z.strictObject({
      re: IntervalSchema,
      im: IntervalSchema,
      /** The value of one square on both axes (a repère orthonormé). */
      step: z.number().positive().default(1),
    }),
    /** The paper's points, drawn: re + i·im. */
    points: z.array(z.strictObject({ id: Id, label: Label.optional(), re: Num, im: Num })).max(10).default([]),
    /** Drawn between the paper's points (or placed ones once placed). */
    objects: z
      .array(
        z.union([
          z.strictObject({ segment: Pair }),
          z.strictObject({ line: Pair }),
          z.strictObject({ ray: Pair }),
          z.strictObject({ circle: z.strictObject({ centre: Id, through: Id }) }),
          z.strictObject({ polygon: z.array(Id).min(3).max(6) }),
        ]),
      )
      .max(8)
      .default([]),
    /** The points he places, one after the other (up to 6; none: a picture, readonly). */
    place: z.array(z.strictObject({ id: Id, label: Label.optional() })).max(6).default([]),
    /** Task mode: the engine's crossings; the component checks and reports a result. */
    targets: z.array(z.strictObject({ id: Id, re: Num, im: Num })).max(6).optional(),
    /** A placement to start from or to show (his line, `A(2;3) B(1;-2)`). */
    placed: z.string().max(200).optional(),
  })
  .superRefine((p, ctx) => {
    const squares = (i: readonly number[]) => (i[1]! - i[0]!) / p.grid.step;
    if (squares(p.grid.re) > MAX_SQUARES || squares(p.grid.im) > MAX_SQUARES) {
      ctx.addIssue({ code: 'custom', path: ['grid'], message: `more than ${MAX_SQUARES} squares` });
    }
    const placeIds = p.place.map(x => x.id);
    const all = [...p.points.map(x => x.id), ...placeIds];
    if (new Set(all).size !== all.length) {
      ctx.addIssue({ code: 'custom', path: ['place'], message: 'two points with one id' });
    }
    for (const o of p.objects) {
      const refs = 'segment' in o ? o.segment : 'line' in o ? o.line : 'ray' in o ? o.ray : 'circle' in o ? [o.circle.centre, o.circle.through] : o.polygon;
      for (const r of refs) {
        if (!all.includes(r)) {
          ctx.addIssue({ code: 'custom', path: ['objects'], message: `no point ${r}` });
        }
      }
    }
    for (const t of p.targets ?? []) {
      if (!placeIds.includes(t.id)) {
        ctx.addIssue({ code: 'custom', path: ['targets'], message: `no point ${t.id} to place` });
      }
    }
  });
export type ComplexPlaneProps = z.output<typeof ComplexPlanePropsSchema>;
