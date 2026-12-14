/**
 * TrigCircle props (pack F2, `comp.TrigCircle`; the owner chose mockup A
 * «Toucher les graduations» on 2026-12-12,
 * docs/content/mockups/trig-circle-mockups.html): the graduations (every
 * π/12 by default), the points' names in the order of the question (none:
 * points with no name, at most `maxPoints`), and in task mode the engine's
 * placement. `target` comes from the engine, never from an LLM: the board
 * passes none and judges his line itself (src/method/circleLine.ts).
 */
import { z } from 'zod';

import { decodePlacement, POINT_NAME } from '../../engine/trigCircle';

/** A placement line (`A(-π/6) B(2π/3)` or `(π/6) (5π/6)`). */
const PlacementText = z
  .string()
  .max(200)
  .refine(s => decodePlacement(s) !== null, { message: 'a placement the circle can draw' });

export const TrigCirclePropsSchema = z
  .strictObject({
    /** Graduations every π/division. */
    division: z.union([z.literal(4), z.literal(6), z.literal(12)]).default(12),
    /** The points' names in the order he places them (A, B, C); none for points with no name. */
    names: z.array(z.string().regex(POINT_NAME)).min(1).max(6).optional(),
    /** With no names: how many points at most. */
    maxPoints: z.number().int().min(1).max(8).default(4),
    /** Task mode: the engine's placement; the component checks and reports a result. */
    target: PlacementText.optional(),
    /** A placement to start from or to show (his line). */
    placed: PlacementText.optional(),
  })
  .superRefine((p, ctx) => {
    if (p.names && new Set(p.names).size !== p.names.length) {
      ctx.addIssue({ code: 'custom', path: ['names'], message: 'each name once' });
    }
    for (const key of ['target', 'placed'] as const) {
      const pts = p[key] === undefined ? null : decodePlacement(p[key]);
      if (!pts) {
        continue;
      }
      const named = pts.some(x => x.name !== null);
      if (named !== (p.names !== undefined)) {
        ctx.addIssue({ code: 'custom', path: [key], message: 'named points need names, and only then' });
      } else if (p.names && pts.some(x => !p.names!.includes(x.name!))) {
        ctx.addIssue({ code: 'custom', path: [key], message: 'a name that is not in names' });
      } else if (!p.names && pts.length > p.maxPoints) {
        ctx.addIssue({ code: 'custom', path: [key], message: 'more points than maxPoints' });
      }
      const step = 1 / p.division;
      if (pts.some(x => Math.abs(x.at[0] / x.at[1] / step - Math.round(x.at[0] / x.at[1] / step)) > 1e-9)) {
        ctx.addIssue({ code: 'custom', path: [key], message: 'every point on a graduation' });
      }
    }
  });

export type TrigCircleProps = z.infer<typeof TrigCirclePropsSchema>;
