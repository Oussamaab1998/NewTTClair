/**
 * ArithBoards props (pack K, `comp.ArithBoards`; the owner chose mockup A
 * «Tableau et échelle», docs/content/mockups/arith-boards-mockups.html):
 *
 * - `residues`: the table of residues of expr modulo n, x ≡ 0 … n − 1 on top;
 *   with `task`, he fills the second row from a pad of residues, «Vérifier»
 *   checks it with the engine and the finished table is sent as his line
 *   (`residues(x^(2);5)=0;1;4;4;1`, judged again by src/method/arithLine.ts);
 * - `ladder`: Euclid's ladder of a and b (dividende, diviseur, quotient,
 *   reste), one row at a time, the last non-zero remainder ringed, and
 *   «Remonter» lighting the rows back up for Bézout;
 * - `cycle`: the residues of base^k modulo n, k = 0, 1, 2 …, the period
 *   bracketed.
 *
 * Every number comes from src/engine/arith.ts, computed here from the props;
 * the props never carry an answer (lesson-only: src/ai/prompt/catalogAi.ts).
 */
import { z } from 'zod';

const Whole = z.number().int().min(0).max(1000000000);

export const ArithBoardsPropsSchema = z.discriminatedUnion('board', [
  z.strictObject({
    board: z.literal('residues'),
    letter: z.string().regex(/^[a-z]$/).default('x'),
    /** The expression in the letter, as the line reader writes it (x^(2)+x). */
    expr: z.string().min(1).max(60),
    modulus: z.number().int().min(2).max(12),
    /** He fills the table (the board puts it in place of the pad). */
    task: z.boolean().default(false),
    /** His table as a line: replay, or a read-only picture. */
    filled: z.string().max(200).optional(),
    /** Read-only with no `filled`: the engine's row is shown (a help picture). */
    reveal: z.boolean().default(true),
  }),
  z.strictObject({
    board: z.literal('ladder'),
    a: Whole,
    b: Whole.min(1),
    /** Rows shown at first (the rest one tap at a time); absent: all of them. */
    shown: z.number().int().min(0).max(12).optional(),
    /** The «Remonter» button (Bézout read back up the ladder). */
    back: z.boolean().default(false),
  }),
  z.strictObject({
    board: z.literal('cycle'),
    base: z.number().int().min(-1000).max(1000),
    modulus: z.number().int().min(2).max(30),
    /** Powers shown at first, k = 0 … count − 1 (the rest one tap at a time). */
    count: z.number().int().min(1).max(12).default(6),
  }),
]);

export type ArithBoardsProps = z.output<typeof ArithBoardsPropsSchema>;
