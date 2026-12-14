/**
 * PointPlacer props (pack G0, `comp.PointPlacer`, docs/content/PACK_G_PLAN.md):
 * placing points only, with no curve: in a repère (the grid of pack C's
 * GridPlacer, `axis: "plane"`) or on a graduated line (one axis,
 * `axis: "line"`). `targets` (task mode) come from the engine, never from
 * an LLM: the board passes none and judges his line itself
 * (src/method/placeLine.ts).
 */
import { z } from 'zod';

import { IntervalSchema } from '../analysis/schemas';
import { MAX_SQUARES } from '../analysis/gridSchema';

const Num = z.number().refine(Number.isFinite, { message: 'a finite number' });
/** A name in his line: a letter, then letters, digits, _ or '. */
const ObjectId = z.string().regex(/^[A-Za-zΑ-ω][A-Za-z0-9Α-ω_']{0,5}$/u);
const Label = z.string().min(1).max(12);
const Objects = z
  .array(z.strictObject({ id: ObjectId, label: Label }))
  .min(1)
  .max(8);
/** A placement to start from or to show (his line: `A(2,5) B(−1)` or `A(3;3)`). */
const Placed = z.string().max(400).optional();

export const PointPlacerPropsSchema = z
  .discriminatedUnion('axis', [
    z.strictObject({
      axis: z.literal('line'),
      line: z.strictObject({
        from: Num,
        to: Num,
        /** The value of one graduation. */
        step: z.number().positive().default(1),
        /** A number under every n-th graduation (default: about ten numbers). */
        labelEvery: z.number().int().positive().optional(),
      }),
      points: z.array(z.strictObject({ label: Label, x: Num })).max(8).default([]),
      objects: Objects,
      targets: z.array(z.strictObject({ id: ObjectId, x: Num })).max(8).optional(),
      placed: Placed,
    }),
    z.strictObject({
      axis: z.literal('plane'),
      grid: z.strictObject({
        x: IntervalSchema,
        y: IntervalSchema,
        stepX: z.number().positive().default(1),
        stepY: z.number().positive().default(1),
      }),
      points: z.array(z.strictObject({ label: Label, x: Num, y: Num })).max(8).default([]),
      objects: Objects,
      targets: z.array(z.strictObject({ id: ObjectId, x: Num, y: Num })).max(8).optional(),
      placed: Placed,
    }),
  ])
  .superRefine((p, ctx) => {
    if (p.axis === 'line') {
      if (!(p.line.from < p.line.to)) {
        ctx.addIssue({ code: 'custom', path: ['line'], message: 'the line needs from < to' });
      } else if ((p.line.to - p.line.from) / p.line.step > MAX_SQUARES + 1e-9) {
        ctx.addIssue({ code: 'custom', path: ['line'], message: `more than ${MAX_SQUARES} graduations` });
      }
    } else {
      const squares = (i: readonly number[], s: number) => (i[1]! - i[0]!) / s;
      if (squares(p.grid.x, p.grid.stepX) > MAX_SQUARES || squares(p.grid.y, p.grid.stepY) > MAX_SQUARES) {
        ctx.addIssue({ code: 'custom', path: ['grid'], message: `more than ${MAX_SQUARES} squares` });
      }
    }
    const ids = p.objects.map(o => o.id);
    if (new Set(ids).size !== ids.length) {
      ctx.addIssue({ code: 'custom', path: ['objects'], message: 'two objects with one id' });
    }
    for (const t of p.targets ?? []) {
      if (!ids.includes(t.id)) {
        ctx.addIssue({ code: 'custom', path: ['targets'], message: `no point ${t.id} to place` });
      }
    }
  });
export type PointPlacerProps = z.output<typeof PointPlacerPropsSchema>;
export type LinePlacerProps = Extract<PointPlacerProps, { axis: 'line' }>;
