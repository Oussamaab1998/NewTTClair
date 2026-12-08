/**
 * GridPlacer props (pack C, `tpl.curve_draw`; the owner chose mockups A and
 * C, docs/content/mockups/curve_draw_mockups.html): the paper's grid, its
 * curves, lines and points, and the objects the student places. `targets`
 * (task mode) come from the engine, never from an LLM: the board passes
 * none and judges his line itself (src/method/placeLine.ts).
 */
import { z } from 'zod';

import { FnIdSchema, IntervalSchema } from './schemas';

const Num = z.number().refine(Number.isFinite, { message: 'a finite number' });
/** A name in his line: a letter (Latin or Greek: Δ), then letters, digits, _ or '. */
const ObjectId = z.string().regex(/^[A-Za-z\u0391-\u03c9][A-Za-z0-9\u0391-\u03c9_']{0,5}$/u);
const Label = z.string().min(1).max(12);

/** At most this many squares on an axis (a phone's width). */
export const MAX_SQUARES = 40;

const PtSchema = z.strictObject({ x: Num, y: Num });

export const PlaceTargetSchema = z.discriminatedUnion('kind', [
  z.strictObject({ kind: z.literal('point'), id: ObjectId, x: Num, y: Num }),
  z.strictObject({
    kind: z.literal('line'),
    id: ObjectId,
    slope: z.union([Num, z.literal('vertical')]),
    through: PtSchema,
    anchor: z.enum(['given', 'any']).default('given'),
  }),
]);

export const GridPlacerPropsSchema = z
  .strictObject({
    grid: z.strictObject({
      x: IntervalSchema,
      y: IntervalSchema,
      /** The value of one square on each axis. */
      stepX: z.number().positive().default(1),
      stepY: z.number().positive().default(1),
    }),
    curves: z
      .array(
        z.strictObject({
          fn: FnIdSchema,
          name: Label,
          from: Num.optional(),
          to: Num.optional(),
        }),
      )
      .max(4)
      .default([]),
    /** Printed lines: `slope: null` is vertical (x = x0). */
    lines: z
      .array(z.strictObject({ label: Label, slope: Num.nullable(), x0: Num, y0: Num }))
      .max(4)
      .default([]),
    points: z.array(z.strictObject({ label: Label, x: Num, y: Num })).max(8).default([]),
    objects: z
      .array(z.strictObject({ id: ObjectId, label: Label, kind: z.enum(['point', 'line']) }))
      .min(1)
      .max(6),
    /** Task mode: the engine's targets; the component checks and reports a result. */
    targets: z.array(PlaceTargetSchema).max(6).optional(),
    /** A placement to start from or to show (his line, `A(3;3) (T):(2;0)(3;2)`). */
    placed: z.string().max(400).optional(),
  })
  .superRefine((p, ctx) => {
    const squares = (i: readonly number[], s: number) => (i[1]! - i[0]!) / s;
    if (squares(p.grid.x, p.grid.stepX) > MAX_SQUARES || squares(p.grid.y, p.grid.stepY) > MAX_SQUARES) {
      ctx.addIssue({ code: 'custom', path: ['grid'], message: `more than ${MAX_SQUARES} squares` });
    }
    const ids = p.objects.map(o => o.id);
    if (new Set(ids).size !== ids.length) {
      ctx.addIssue({ code: 'custom', path: ['objects'], message: 'two objects with one id' });
    }
    for (const t of p.targets ?? []) {
      const o = p.objects.find(x => x.id === t.id);
      if (!o || o.kind !== t.kind) {
        ctx.addIssue({ code: 'custom', path: ['targets'], message: `no ${t.kind} ${t.id} to place` });
      }
    }
  });
export type GridPlacerProps = z.output<typeof GridPlacerPropsSchema>;
