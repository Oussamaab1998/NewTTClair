/**
 * What the screens that list every exercise need from each one, without
 * loading it: loading checks the whole exercise (zod, answers, method steps),
 * and doing that for every exercise held the first screen back (launch time,
 * docs/PERFORMANCE.md). `npm run catalog:index` writes these summaries to
 * catalogIndex.generated.json; catalogSummary.test.ts fails when that file
 * no longer matches the content. An exercise missing from the file is
 * summarised from its loaded content instead: slower, never wrong.
 */
import type { LoadResult } from '../content/loader';
import { allPaperQuestions } from '../content/schema';

type Exercise = Extract<LoadResult, { ok: true }>['loaded']['exercise'];

export type CatalogSummary =
  | { ok: false }
  | {
      ok: true;
      titleFr: string;
      subject: Exercise['subject'];
      section?: NonNullable<Exercise['section']>;
      number: number;
      /** The authored parts, in order. */
      parts: string[];
      /** It has a warm-up (asked once before the exercise). */
      warmup: boolean;
      /** It has an exam paper (the paper screen). */
      paper: boolean;
      /** The paper's own label of each question that has one, by part id. */
      paperLabels: Record<string, string>;
    };

export function summarize(result: LoadResult): CatalogSummary {
  if (!result.ok) {
    return { ok: false };
  }
  const x = result.loaded.exercise;
  return {
    ok: true,
    titleFr: x.title.fr,
    subject: x.subject,
    ...(x.section !== undefined ? { section: x.section } : {}),
    number: x.number,
    parts: x.parts.map(p => p.id),
    warmup: x.warmup !== undefined,
    paper: x.paper !== undefined,
    paperLabels: x.paper
      ? Object.fromEntries(
          allPaperQuestions(x.paper).map(q => [q.id, q.label] as const),
        )
      : {},
  };
}
