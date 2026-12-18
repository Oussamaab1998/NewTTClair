/**
 * The chapter list the decision-data reports need (docs/EVENTS_PLAN.md §7.2,
 * E4): for each class (track) its chapters in order, each with the exercises
 * a phone can play (the curriculum's list, kept to the lessons of the
 * manifest) with the questions that count for the chapter (its `parts`, else
 * all: as src/app/screens/chapters/chapters.ts), and each exercise's
 * questions (the app's list, appPaperQuestions). "Chapter finished" = every
 * question it counts done; "exercise done" = every question of it done.
 *
 * Sent by `npm run content:upload` after the manifest, to
 * `public.analytics_set_chapters` (secret key only); `--dry-run` prints the counts.
 */
import fs from 'node:fs';
import path from 'node:path';

import { CURRICULUM } from '../../src/content/curriculum';
import type { Manifest } from '../../src/content/lessons/pack';
import { appPaperQuestions } from '../../src/content/paper';
import { keyHeaders, PROJECT_URL } from '../content/bucket';

export interface ChapterRow {
  track: string;
  chapter_id: string;
  pos: number;
  title: string;
  exercises: { id: string; questions: string[] }[];
}
export interface ExerciseRow {
  id: string;
  questions: string[];
}
export interface ChaptersPayload {
  chapters: ChapterRow[];
  exercises: ExerciseRow[];
}

/** The payload, from the curriculum and the questions of each playable exercise. */
export function chaptersPayload(
  questionsOf: ReadonlyMap<string, readonly string[]>,
): ChaptersPayload {
  const chapters: ChapterRow[] = [];
  for (const track of CURRICULUM.tracks) {
    track.chapters.forEach((c, i) => {
      chapters.push({
        track: track.id,
        chapter_id: c.id,
        pos: i + 1,
        title: c.title.fr,
        exercises: c.exercises.flatMap(e => {
          const all = questionsOf.get(e.id) ?? [];
          const questions = (e.parts ?? all).filter(q => all.includes(q));
          return questions.length > 0 ? [{ id: e.id, questions }] : [];
        }),
      });
    });
  }
  const exercises = [...questionsOf]
    .filter(([, q]) => q.length > 0)
    .map(([id, questions]) => ({ id, questions: [...questions] }))
    .sort((a, b) => a.id.localeCompare(b.id));
  return { chapters, exercises };
}

/** Each lesson of the manifest: its questions, read from its pack in `dir`. */
export function questionsOfManifest(
  m: Manifest,
  dir: string,
): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const l of m.lessons) {
    const pack = JSON.parse(fs.readFileSync(path.join(dir, l.path), 'utf8')) as {
      exercise: Parameters<typeof appPaperQuestions>[0];
    };
    out.set(
      l.id,
      appPaperQuestions(pack.exercise).map(q => q.id),
    );
  }
  return out;
}

/** Sends it (replaces the server's list). Throws on failure; never prints the key. */
export async function sendChapters(
  key: string,
  payload: ChaptersPayload,
): Promise<{ chapters: number; exercises: number }> {
  const res = await fetch(`${PROJECT_URL}/rest/v1/rpc/analytics_set_chapters`, {
    method: 'POST',
    headers: { ...keyHeaders(key), 'content-type': 'application/json' },
    body: JSON.stringify({ p: payload }),
  });
  if (!res.ok) {
    const why = (await res.text().catch(() => '')).slice(0, 300);
    throw new Error(`analytics_set_chapters: HTTP ${res.status} ${why}`);
  }
  return (await res.json()) as { chapters: number; exercises: number };
}
