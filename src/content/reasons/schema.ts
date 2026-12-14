/**
 * The reason library (C22, decision D116): one shared list of the reasons a
 * student writes after « car » on a bac copy (theorems, properties,
 * definitions). A proof step (C1, D115) refers to its accepted, partial and
 * tempting reasons by id, never by text, so a teacher's rewording changes
 * nothing else. Source for the teacher: docs/bac/maths/C22_REASONS.json
 * (this folder holds an identical copy, kept equal by reasons.test.ts).
 */
import { z } from 'zod';

export const REASON_SUBJECTS = [
  'analysis',
  'sequences',
  'integrals',
  'probability',
  'arithmetic',
  'complex',
  'transformations',
  'geometry',
  'space',
  // Pack G0 (proof.reasons_lower): the order and algebra rules of 1ère to 3ème.
  'algebra',
] as const;
export type ReasonSubject = (typeof REASON_SUBJECTS)[number];

/** `an.bijection`, `ar.gauss`, `tr.glissante-forme-reduite`… */
export const REASON_ID = /^[a-z]{2}\.[a-z0-9-]+$/;

export const ReasonCardSchema = z.strictObject({
  id: z.string().regex(REASON_ID),
  subject: z.enum(REASON_SUBJECTS),
  /** The name a student uses (2 to 6 words), shown on the card. */
  short: z.string().min(2),
  /** The full statement with its hypotheses, shown on a long press. */
  card: z.string().min(10),
  /** The bac questions (2018 to 2026) that need it. */
  used: z.array(z.string()),
  count: z.number().int().nonnegative(),
  /** A doubt for the teacher to settle first. */
  check: z.string().optional(),
});
export type ReasonCard = z.infer<typeof ReasonCardSchema>;

/** A proof method (récurrence, absurde…): a shape of C1, not a card. */
export const ProofMethodSchema = z.strictObject({
  name: z.string().min(2),
  used: z.array(z.string()),
});

export const ReasonLibrarySchema = z.strictObject({
  version: z.literal(1),
  reviewed: z.boolean(),
  cards: z.array(ReasonCardSchema).min(1),
  shapes: z.array(ProofMethodSchema),
});
export type ReasonLibrary = z.infer<typeof ReasonLibrarySchema>;
