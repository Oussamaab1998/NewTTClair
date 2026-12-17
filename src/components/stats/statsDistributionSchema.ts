/**
 * StatsDistribution props (pack L, `comp.StatsDistribution`; the owner chose
 * mockup A «Je tape sur la grille», docs/content/mockups/stats-distribution-
 * mockups.html, docs/content/PACK_L_PLAN.md (c)). Slice L1 draws the scatter
 * mode: a repère with the paper's graduations, the cloud, mean points and a
 * fitted line already drawn, and one task: the cloud (tap each point), a mean
 * point (one tap) or the line (two taps). `targets` (task mode) come from the
 * engine, never from an LLM: the board passes none and judges his line itself
 * (src/method/placeLine.ts: `M1(1;12) M2(2;15)`, `G(3,5;19)`, `(D):(0;8)(8;32)`).
 */
import { z } from 'zod';

import { IntervalSchema } from '../analysis/schemas';
import { MAX_SQUARES } from '../analysis/gridSchema';

const Num = z.number().refine(Number.isFinite, { message: 'a finite number' });
const Id = z.string().regex(/^[A-Za-z][A-Za-z0-9_']{0,5}$/);
const Label = z.string().min(1).max(12);
const Pt = z.strictObject({ x: Num, y: Num });
/** Most points a cloud has (the bank's largest: 12). */
export const MAX_CLOUD = 20;

export const StatsDistributionPropsSchema = z
  .strictObject({
    mode: z.enum(['scatter']),
    grid: z.strictObject({
      x: IntervalSchema,
      y: IntervalSchema,
      stepX: z.number().positive().default(1),
      stepY: z.number().positive().default(1),
    }),
    /** The axes' names as the paper writes them (rang xᵢ, chiffre d'affaires yᵢ): math, LTR. */
    xLabel: z.string().min(1).max(24).optional(),
    yLabel: z.string().min(1).max(24).optional(),
    /** The cloud, already drawn. */
    cloud: z.array(Pt).max(MAX_CLOUD).default([]),
    /** Mean points already drawn (G, G1, G2). */
    marks: z.array(z.strictObject({ label: Label, x: Num, y: Num })).max(4).default([]),
    /** Fitted lines already drawn: y = a x + b. */
    lines: z.array(z.strictObject({ label: Label, a: Num, b: Num })).max(3).default([]),
    /** What he draws (none: a picture, readonly). `count`: how many points the cloud has. */
    task: z
      .strictObject({
        draw: z.enum(['cloud', 'point', 'line']),
        id: Id,
        label: Label,
        count: z.number().int().min(1).max(MAX_CLOUD).optional(),
      })
      .optional(),
    /** Task mode: the engine's answer; the component checks and reports a result. */
    targets: z
      .strictObject({
        cloud: z.array(Pt).max(MAX_CLOUD).optional(),
        point: Pt.optional(),
        line: z.strictObject({ a: Num, b: Num }).optional(),
      })
      .optional(),
    /** A placement to start from or to show (his line). */
    placed: z.string().max(600).optional(),
  })
  .superRefine((p, ctx) => {
    const squares = (i: readonly number[], s: number) => (i[1]! - i[0]!) / s;
    if (squares(p.grid.x, p.grid.stepX) > MAX_SQUARES || squares(p.grid.y, p.grid.stepY) > MAX_SQUARES) {
      ctx.addIssue({ code: 'custom', path: ['grid'], message: `more than ${MAX_SQUARES} squares` });
    }
    const inside = (q: { x: number; y: number }) =>
      q.x >= p.grid.x[0]! && q.x <= p.grid.x[1]! && q.y >= p.grid.y[0]! && q.y <= p.grid.y[1]!;
    if (![...p.cloud, ...p.marks].every(inside)) {
      ctx.addIssue({ code: 'custom', path: ['cloud'], message: 'a point is off the grid' });
    }
    if (p.task?.draw === 'cloud' && p.task.count === undefined) {
      ctx.addIssue({ code: 'custom', path: ['task', 'count'], message: 'a cloud task says how many points' });
    }
  });

export type StatsDistributionProps = z.infer<typeof StatsDistributionPropsSchema>;
