/**
 * AreaUnderCurve props (pack D, `comp.AreaUnderCurve`; the owner chose
 * mockup A «Les quatre bords» with B's tap-to-hatch as a mode,
 * docs/content/mockups/area-under-curve-mockups.html): the figure (curves,
 * the axis, the vertical lines x = …), the unit, and the mode. `target`
 * (task mode) comes from the engine, never from an LLM: the board passes
 * none and judges his line itself (src/method/areaLine.ts).
 */
import { z } from 'zod';

import { AXIS_ID, EDGE_ID } from '../../engine/area';
import { FnIdSchema, IntervalSchema } from './schemas';

const Num = z.number().refine(Number.isFinite, { message: 'a finite number' });
const Label = z.string().min(1).max(12);
/** A curve's id in his line: a letter (Latin or Greek), then letters, digits, _ or '. */
const CurveId = z
  .string()
  .regex(/^[A-Za-zΑ-ω][A-Za-z0-9Α-ω_']{0,5}$/u)
  .refine(v => v !== AXIS_ID && v !== EDGE_ID, { message: 'axe and bord are reserved' });
/** A vertical line's id in his line: its abscissa as the paper writes it (0, 2, π/2, α, −1, 0,5). */
const CutId = z
  .string()
  .regex(/^[A-Za-z0-9Α-ωπ/'−,-]{1,8}$/u)
  .refine(v => v !== AXIS_ID && v !== EDGE_ID, { message: 'axe and bord are reserved' });
const BorderId = z.string().min(1).max(8);

export const AreaRegionSchema = z.strictObject({
  top: BorderId,
  bottom: BorderId,
  from: CutId,
  to: CutId,
});

export const AreaUnderCurvePropsSchema = z
  .strictObject({
    /** borders: he names the four borders (A); hatch: he taps inside the region (B). */
    mode: z.enum(['borders', 'hatch']).default('borders'),
    /** The figure's window. */
    window: z.strictObject({ x: IntervalSchema, y: IntervalSchema }),
    curves: z
      .array(
        z.strictObject({
          id: CurveId,
          /** As the paper names it: 𝒫, (C), D, 𝒞_f. */
          label: Label,
          fn: FnIdSchema,
          /** Its expression as printed in the integral (−x² + 3x); none: its label. */
          print: z.string().min(1).max(40).optional(),
          from: Num.optional(),
          to: Num.optional(),
        }),
      )
      .min(1)
      .max(3),
    /** The x-axis is a border he may choose. */
    axis: z.boolean().default(true),
    /** The vertical lines x = … he may choose (the paper's, and the curves' meeting points). */
    cuts: z
      .array(z.strictObject({ id: CutId, label: Label, x: Num }))
      .min(2)
      .max(6),
    /** One unit is `x` cm across and `y` cm up: 1 u.a. = x × y cm². */
    unit: z.strictObject({ x: z.number().positive(), y: z.number().positive() }).optional(),
    /** Task mode: the engine's region; the component checks and reports a result. */
    target: AreaRegionSchema.optional(),
    /** A region to start from or to show (his line, `haut=P; bas=D; x=0..2`). */
    region: z.string().max(120).optional(),
  })
  .superRefine((p, ctx) => {
    const ids = [...p.curves.map(c => c.id), ...(p.axis ? [AXIS_ID] : [])];
    if (new Set(p.curves.map(c => c.id)).size !== p.curves.length) {
      ctx.addIssue({ code: 'custom', path: ['curves'], message: 'two curves with one id' });
    }
    const cutIds = p.cuts.map(c => c.id);
    if (new Set(cutIds).size !== cutIds.length) {
      ctx.addIssue({ code: 'custom', path: ['cuts'], message: 'two lines with one id' });
    }
    for (const c of p.cuts) {
      if (c.x < p.window.x[0]! || c.x > p.window.x[1]!) {
        ctx.addIssue({ code: 'custom', path: ['cuts'], message: `x = ${c.label} is outside the window` });
      }
    }
    const t = p.target;
    if (t) {
      if (!ids.includes(t.top) || !ids.includes(t.bottom) || t.top === t.bottom) {
        ctx.addIssue({ code: 'custom', path: ['target'], message: 'the target borders are not on the figure' });
      }
      if (!cutIds.includes(t.from) || !cutIds.includes(t.to) || t.from === t.to) {
        ctx.addIssue({ code: 'custom', path: ['target'], message: 'the target lines are not on the figure' });
      }
    }
  });
export type AreaUnderCurveProps = z.output<typeof AreaUnderCurvePropsSchema>;
