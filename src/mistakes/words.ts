/**
 * The words of «Mes erreurs» (docs/MISTAKES_PLAN.md, stage 2), as rules
 * that return what is wrong (empty: fine). words.test.ts runs them on every
 * exercise of the app, and `npm run check:exercise` on one being written:
 * - every error the board can name has its `title` and its `why`;
 * - simple French: the board's rules for student text (studentFacingIssues:
 *   «partie», «combiner»…), no Arabic, no question, no number but the 1 of
 *   «1 moins»; a title is a name (no full stop), a why is sentences (ends
 *   with one);
 * - titles differ within an exercise.
 */
import type { LoadedExercise } from '../content/loader';
import type { Misconception } from '../content/schema';
import { studentFacingIssues } from '../method/words';
import { namedErrors } from './named';

/** What is wrong with one error's words (it has none: nothing to say here). */
export function wordIssues(m: Misconception): string[] {
  if (m.title === undefined && m.why === undefined) {
    return [];
  }
  const out: string[] = [];
  for (const [what, text] of [
    ['title', m.title],
    ['why', m.why],
  ] as const) {
    if (text === undefined) {
      out.push(`${m.id}: no ${what}`);
      continue;
    }
    for (const issue of studentFacingIssues({ fr: text })) {
      out.push(`${m.id} ${what}: ${issue}`);
    }
    if (/[\u0600-\u06FF]/.test(text)) {
      out.push(`${m.id} ${what}: Arabic`);
    }
    if (/[?؟]/.test(text)) {
      out.push(`${m.id} ${what}: a question`);
    }
    if (/[02-9]|1\d|\d1/.test(text)) {
      out.push(`${m.id} ${what}: a number other than 1`);
    }
  }
  if (m.title?.endsWith('.')) {
    out.push(`${m.id} title: ends with a full stop`);
  }
  if (m.why !== undefined && !m.why.endsWith('.')) {
    out.push(`${m.id} why: does not end with a full stop`);
  }
  return out;
}

/** Every error an exercise can name: worded, in simple French, titles apart. */
export function exerciseWordIssues(
  loaded: LoadedExercise,
  raw: unknown,
): string[] {
  const out: string[] = [];
  const titles = new Map<string, string>();
  for (const id of namedErrors(loaded, raw)) {
    const m = loaded.misconceptions.get(id);
    if (!m) {
      out.push(`${id}: not in the misconception library`);
      continue;
    }
    if (!m.title || !m.why) {
      out.push(`${id}: no French title and why yet («Mes erreurs»)`);
      continue;
    }
    out.push(...wordIssues(m));
    const other = titles.get(m.title);
    if (other !== undefined) {
      out.push(`${id}: same title as ${other}`);
    }
    titles.set(m.title, id);
  }
  return out;
}
