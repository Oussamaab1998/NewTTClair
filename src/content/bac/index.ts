/**
 * The bac papers of the Bac tab (C4, D117): one record per session, made by
 * docs/bac/maths/papers.py from the session notes (`papers.json`, never
 * edited by hand). Newest first; in a year, the principale first.
 *
 * The wording is the note's transcription (French, `$…$` math, reviewed:
 * false). No official correction is ever stored or shown (D117).
 */
import { z } from 'zod';

import { chapterById, type SectionId } from '../curriculum';
import raw from './papers.json';

const Id = z.string().regex(/^[A-Za-z0-9_.-]+$/);

export const BacExerciseSchema = z.strictObject({
  n: z.number().int().min(1).max(6),
  points: z.number().positive(),
  /** The curriculum chapter it belongs to (`4s-m.fonction-logarithme`). */
  chapter: Id,
  others: z.array(Id),
  /** One line about it (French, `$…$` math). */
  line: z.string().min(1),
  /** The app exercise built from it, or null (« Bientôt dans MathClair »). */
  appId: Id.nullable(),
  /** Its wording, line by line (markdown, `$…$` math; blank lines separate). */
  wording: z.array(z.string()),
});
export type BacExercise = z.infer<typeof BacExerciseSchema>;

export const BacPaperSchema = z.strictObject({
  /** `2024-principale`. */
  id: z.string().regex(/^\d{4}-(principale|controle)$/),
  year: z.number().int(),
  session: z.enum(['principale', 'controle']),
  section: z.enum(['mathematiques']),
  hours: z.number().int().positive(),
  coefficient: z.number().int().positive(),
  /** An annexe to hand in with the copy (its figures). */
  annexe: z.boolean(),
  exercises: z.array(BacExerciseSchema).min(3).max(6),
});
export type BacPaper = z.infer<typeof BacPaperSchema>;

export const BacPapersSchema = z.strictObject({
  reviewed: z.literal(false),
  source: z.string(),
  papers: z.array(BacPaperSchema).min(1),
});

export const BAC_PAPERS: readonly BacPaper[] =
  BacPapersSchema.parse(raw).papers;

/** The sections whose papers are in the app (the others: « Bientôt »). */
export const BAC_SECTIONS: readonly SectionId[] = ['mathematiques'];

export function papersOf(section: SectionId): BacPaper[] {
  return BAC_PAPERS.filter(p => p.section === section);
}

export function paperById(id: string): BacPaper | null {
  return BAC_PAPERS.find(p => p.id === id) ?? null;
}

/** A chapter's French title, or its id when the curriculum does not have it. */
export function chapterTitle(id: string): string {
  return chapterById(id)?.title.fr ?? id;
}

export interface BacChapter {
  chapter: string;
  /** Its bac exercises, newest first. */
  exercises: { paper: BacPaper; exercise: BacExercise }[];
}

/** The papers' main chapters, the most frequent first (« Par chapitre »). */
export function bacChapters(papers: readonly BacPaper[]): BacChapter[] {
  const by = new Map<string, BacChapter>();
  for (const paper of papers) {
    for (const exercise of paper.exercises) {
      const c = by.get(exercise.chapter) ?? {
        chapter: exercise.chapter,
        exercises: [],
      };
      c.exercises.push({ paper, exercise });
      by.set(exercise.chapter, c);
    }
  }
  return [...by.values()].sort(
    (a, b) =>
      b.exercises.length - a.exercises.length ||
      chapterTitle(a.chapter).localeCompare(chapterTitle(b.chapter), 'fr'),
  );
}

/** The papers by year, newest first, each year's sessions in order. */
export function papersByYear(
  papers: readonly BacPaper[],
): { year: number; papers: BacPaper[] }[] {
  const years = [...new Set(papers.map(p => p.year))].sort((a, b) => b - a);
  return years.map(year => ({
    year,
    papers: papers.filter(p => p.year === year),
  }));
}
