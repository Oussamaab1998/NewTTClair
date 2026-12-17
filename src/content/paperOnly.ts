/**
 * An exercise's paper without its lesson (docs/BACKEND_PLAN.md §6.11): what
 * the cards and the exam paper screen show (title, number, points, source,
 * statement, figure, the paper's questions, the parts' ids and goals).
 *
 * Release builds carry only this for the exercises whose lesson is
 * downloaded: Metro puts src/content/papers/<id>.json where the exercise's
 * file was (tools/metro/lessonResolver.js). `npm run content:papers` writes
 * those files from the loaded exercises (`\val{…}` already computed);
 * paperOnly.test.ts fails when one is stale.
 */
import { z } from 'zod';

import { ExerciseSchema, QuestionSchema, type Exercise } from './schema';

/** The marker of a paper file: `load()` returned a paper, not a lesson. */
export const PAPER_ONLY_FORMAT = 1;

const S = ExerciseSchema.shape;

/** The fields are the exercise schema's own, so a paper reads as its exercise does. */
export const PaperExerciseSchema = z.strictObject({
  id: S.id,
  contentVersion: S.contentVersion,
  title: S.title,
  number: S.number,
  subject: S.subject,
  section: S.section,
  statement: S.statement,
  figure: S.figure,
  paper: S.paper,
  reviewed: S.reviewed,
  parts: z
    .array(
      z.strictObject({
        id: QuestionSchema.shape.id,
        goal: QuestionSchema.shape.goal,
      }),
    )
    .min(1),
});

export type PaperExercise = z.infer<typeof PaperExerciseSchema>;

const PaperFileSchema = PaperExerciseSchema.extend({
  paperOnly: z.literal(PAPER_ONLY_FORMAT),
});

const PICKED = [
  'id',
  'contentVersion',
  'title',
  'number',
  'subject',
  'section',
  'statement',
  'figure',
  'paper',
  'reviewed',
] as const;

/** The paper of a loaded exercise. */
export function paperOf(exercise: Exercise): PaperExercise {
  const out: Record<string, unknown> = {};
  for (const k of PICKED) {
    if (exercise[k] !== undefined) {
      out[k] = exercise[k];
    }
  }
  out.parts = exercise.parts.map(p => ({ id: p.id, goal: p.goal }));
  return out as PaperExercise;
}

/** The paper file of a loaded exercise (computed values already in its text): the tool writes it. */
export const paperFileOf = (exercise: Exercise): Record<string, unknown> => ({
  paperOnly: PAPER_ONLY_FORMAT,
  ...paperOf(exercise),
});

/** Is this what `load()` returned a paper file (not a lesson)? */
export const isPaperFile = (raw: unknown): boolean =>
  raw !== null && typeof raw === 'object' && 'paperOnly' in raw;

/** The paper of a paper file, or null when it does not read (never throws). */
export function readPaperFile(raw: unknown): PaperExercise | null {
  const r = PaperFileSchema.safeParse(raw);
  if (!r.success) {
    return null;
  }
  const paper: Partial<typeof r.data> = { ...r.data };
  delete paper.paperOnly;
  return paper as PaperExercise;
}
