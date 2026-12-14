/**
 * IntervalBuilder props (pack B2-line, `comp.IntervalBuilder`; the owner chose
 * mockup A «Poser les bornes» on 2026-12-11,
 * docs/content/mockups/interval-builder-mockups.html): the graduated line
 * (G0's line: its first and last graduation and its step, exact: «1/4»),
 * how many pieces a union may have, and in task mode the engine's set.
 * `target` comes from the engine, never from an LLM: the board passes none
 * and judges his line itself (src/method/intervalLine.ts).
 */
import { z } from 'zod';

import { decodeDrawing, readFraction } from '../../engine/intervalDrawing';
import { MAX_SQUARES } from '../analysis/gridSchema';

/** A number of the line: an integer, a decimal, or a fraction as text («7/4», «−2», «0,5»). */
export const LineNumberSchema = z.union([
  z.number().refine(Number.isFinite, { message: 'a finite number' }),
  z.string().refine(s => readFraction(s) !== null, { message: 'a number or a fraction' }),
]);

/** A set in the books' syntax (`[1;7/4]`, `]-∞;-3[∪]1;+∞[`). */
const SetText = z
  .string()
  .max(160)
  .refine(s => decodeDrawing(s) !== null, { message: 'a set the line can draw' });

export const IntervalBuilderPropsSchema = z
  .strictObject({
    line: z.strictObject({
      from: LineNumberSchema,
      to: LineNumberSchema,
      /** The value of one graduation (1, «1/2», «1/4»). */
      step: LineNumberSchema.default(1),
      /** A number under every n-th graduation (default: about ten numbers). */
      labelEvery: z.number().int().positive().optional(),
    }),
    /** How many pieces a union may have (1: an interval). */
    maxPieces: z.number().int().min(1).max(3).default(2),
    /** Task mode: the engine's set; the component checks and reports a result. */
    target: SetText.optional(),
    /** A drawing to start from or to show (his line). */
    placed: SetText.optional(),
  })
  .superRefine((p, ctx) => {
    const from = readFraction(String(p.line.from));
    const to = readFraction(String(p.line.to));
    const step = readFraction(String(p.line.step));
    if (!from || !to || !step || step[0] <= 0) {
      ctx.addIssue({ code: 'custom', path: ['line'], message: 'the line needs numbers and a positive step' });
      return;
    }
    const n = (to[0] / to[1] - from[0] / from[1]) / (step[0] / step[1]);
    if (!(n > 0) || Math.abs(n - Math.round(n)) > 1e-9) {
      ctx.addIssue({ code: 'custom', path: ['line'], message: 'from and to must be a whole number of steps apart' });
    } else if (n > MAX_SQUARES + 1e-9) {
      ctx.addIssue({ code: 'custom', path: ['line'], message: `at most ${MAX_SQUARES} graduations` });
    }
  });

export type IntervalBuilderProps = z.infer<typeof IntervalBuilderPropsSchema>;
