/**
 * A lesson package (docs/BACKEND_PLAN.md §6.9, §6.10): everything an
 * exercise needs to be played, in one JSON file downloaded from Supabase
 * Storage. The paper stays in the app; the lesson travels.
 *
 * This schema only checks the package's shape. The pieces themselves are
 * checked by their own schemas before a package is kept (accept.ts).
 */
import { z } from 'zod';

const Id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

/** The tutor notes of one question (src/ai/packs/notes.ts `QuestionNotes`). */
export const QuestionNotesSchema = z.strictObject({
  route: z.array(z.string()),
  notationAfter: z.string().nullable(),
  skills: z.array(z.string()),
  prerequisites: z.array(z.string()),
  components: z.array(z.strictObject({ name: z.string(), when: z.string() })),
  hybridOnly: z.literal(true).optional(),
});

/**
 * An exercise's tutor notes file in the repo, src/content/notes/<id>.json
 * (docs/BACKEND_PLAN.md §6.12 «Every class»). Only `questions` travels in the package.
 */
export const NotesFileSchema = z.strictObject({
  /** The authors' remarks on the exercise; never sent to the model. */
  about: z.array(z.string()).optional(),
  questions: z.record(z.string(), QuestionNotesSchema),
});

export const LESSON_PACK_FORMAT = 1;

export const LessonPackSchema = z.strictObject({
  format: z.literal(LESSON_PACK_FORMAT),
  id: Id,
  /** The package's own version: a hash of its content (the manifest says which one is current). */
  version: z.string().regex(/^[0-9a-f]{16}$/),
  /** The exercise's authored version (events log it). */
  contentVersion: z.string().min(1),
  exercise: z.unknown(),
  misconceptions: z.unknown(),
  help: z.unknown().nullable(),
  trips: z.unknown().nullable(),
  notes: z.record(z.string(), QuestionNotesSchema).nullable(),
});
export type LessonPack = z.infer<typeof LessonPackSchema>;

/** One line of the manifest: where the current package of an exercise is. */
export const ManifestEntrySchema = z.strictObject({
  id: Id,
  version: z.string().regex(/^[0-9a-f]{16}$/),
  contentVersion: z.string().min(1),
  /** Relative to the content base URL: `lessons/<id>/<version>.json`. */
  path: z.string().regex(/^lessons\/[a-z0-9-]+\/[0-9a-f]{16}\.json$/),
  bytes: z.number().int().positive(),
});
export type ManifestEntry = z.infer<typeof ManifestEntrySchema>;

export const ManifestSchema = z.strictObject({
  format: z.literal(LESSON_PACK_FORMAT),
  createdAt: z.iso.datetime(),
  lessons: z.array(ManifestEntrySchema),
});
export type Manifest = z.infer<typeof ManifestSchema>;
