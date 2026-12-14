/**
 * The lower reason cards (`proof.reasons_lower`, pack G0, D128): the reasons
 * a 1ère to 3ème student writes after « car » (order and algebra rules in
 * part 1; the geometry cards with their conditions come with G1). Each card
 * has the C22 card's fields plus its derja (`say.ar`, with its simple-French
 * twin `say.simple` and the rule as `say.math`), so the help and « Pourquoi ? »
 * can say it in the student's language. A geometry card (part 2, pack G1)
 * also has its `figure`: role letters, the conditions it needs and what it
 * gives, as claims the reader of src/engine/geoClaims.ts knows; an exercise
 * that accepts the card binds the roles to its points and the loader checks
 * every condition on the figure (`checkReason`). Kept apart from reasons.json, which
 * stays equal to its teacher copy (docs/bac/maths/C22_REASONS.json).
 * Everything is `reviewed: false` until a Tunisian teacher reads it.
 */
import { z } from 'zod';

import { RichSchema } from '../schema';
import raw from './lowerCards.json';
import { ReasonCardSchema, type ReasonCard } from './schema';

/** A geometry card's figure (pack G1): claims written with its role letters. */
export const ReasonFigureSchema = z.strictObject({
  roles: z.array(z.string().regex(/^[A-Z]$/)).min(1),
  conditions: z.array(z.string().min(3)),
  gives: z.array(z.string().min(3)).min(1),
});

export const LowerReasonCardSchema = z.strictObject({
  ...ReasonCardSchema.shape,
  level: z.literal('lower'),
  classes: z.array(z.enum(['1s', '2s', '3s'])).min(1),
  say: RichSchema,
  figure: ReasonFigureSchema.optional(),
  reviewed: z.boolean(),
});
export type LowerReasonCard = z.infer<typeof LowerReasonCardSchema>;

export const LowerLibrarySchema = z.strictObject({
  version: z.literal(1),
  reviewed: z.boolean(),
  note: z.string().optional(),
  cards: z.array(LowerReasonCardSchema).min(1),
});

/** The lower cards, or none when the file does not parse (the tests fail then). */
export function lowerReasons(): readonly LowerReasonCard[] {
  const parsed = LowerLibrarySchema.safeParse(raw);
  return parsed.success ? parsed.data.cards : [];
}

/** A geometry card's figure (roles, conditions, gives), or undefined. */
export function reasonFigure(id: string): LowerReasonCard['figure'] {
  return lowerReasons().find(c => c.id === id)?.figure;
}

/** A lower card as a library card (its derja stays in `lowerReasons`). */
export const asReasonCard = (c: LowerReasonCard): ReasonCard => ({
  id: c.id,
  subject: c.subject,
  short: c.short,
  card: c.card,
  used: c.used,
  count: c.count,
  ...(c.check !== undefined && { check: c.check }),
});
