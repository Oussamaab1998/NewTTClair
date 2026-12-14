/**
 * TableBuilder props (pack B2, `comp.TableBuilder`; the owner chose mockup A
 * «Ligne par ligne», docs/content/mockups/table-builder-mockups.html): a
 * sign, variation or values table, built one row at a time, each row checked
 * before the next one opens.
 *
 * `model` is the engine's table (src/engine/signTable.ts), computed when
 * the graph is built from the content's factors; never from an LLM (the
 * component is lesson-only: src/ai/prompt/catalogAi.ts). The screen checks
 * each row with the engine's judge and sends the finished table as one line;
 * the board judges that line again (src/method/tableLine.ts).
 */
import { z } from 'zod';

const Tex = z.string().min(1).max(80);
const Point = z.strictObject({
  value: z.number().refine(Number.isFinite, { message: 'a finite number' }),
  tex: Tex,
  forms: z.array(z.string().min(1).max(40)).min(1).max(6),
});
const Sign = z.enum(['+', '-']);
const Mark = z.enum(['0', '‖', '']);

const SignRow = z.strictObject({
  id: z.string().regex(/^(r[1-9]|p)$/),
  label: Tex,
  expr: z.string().min(1).max(80).optional(),
  signs: z.array(Sign).min(1).max(9),
  marks: z.array(Mark).max(8),
});

export const SignModelSchema = z
  .strictObject({
    kind: z.literal('sign'),
    points: z.array(Point).max(8),
    ends: z.tuple([Tex, Tex]),
    rows: z.array(SignRow).min(1).max(5),
  })
  .superRefine((m, ctx) => {
    for (const r of m.rows) {
      if (r.signs.length !== m.points.length + 1 || r.marks.length !== m.points.length) {
        ctx.addIssue({ code: 'custom', path: ['rows'], message: `row ${r.id} does not fit the values of x` });
      }
    }
  });

export const VariationModelSchema = z.strictObject({
  kind: z.literal('variation'),
  points: z.array(Point).max(6),
  ends: z.tuple([Tex, Tex]),
  label: Tex,
  arrows: z.array(z.enum(['up', 'down'])).min(1).max(7),
  values: z.array(Point.nullable()).max(6),
});

export const ValuesModelSchema = z.strictObject({
  kind: z.literal('values'),
  points: z.array(Point).min(1).max(8),
  label: Tex,
  values: z.array(Point).min(1).max(8),
});

export const TableModelSchema = z.union([SignModelSchema, VariationModelSchema, ValuesModelSchema]);

export const TableBuilderPropsSchema = z.strictObject({
  /** The engine's table. */
  model: TableModelSchema,
  /** He types the values of x (the point of the question); false: the row of x is printed. */
  typedX: z.boolean().default(true),
  /** His table as one line (`tableau x: … | r1: …`): replay, or a read-only picture. */
  filled: z.string().max(400).optional(),
  /** Read-only with no `filled`: the engine's table is shown whole (a help picture). */
  reveal: z.boolean().default(false),
});
export type TableBuilderProps = z.output<typeof TableBuilderPropsSchema>;
