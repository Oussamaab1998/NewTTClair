/**
 * Every error the board can name in an exercise (docs/MISTAKES_PLAN.md):
 * the slips of its method graphs (their own roads and their traps), the
 * known wrong values of its content, and the cards that carry a
 * misconception. «Mes erreurs» shows an error with its French `title` and
 * `why`; words.test.ts checks they are written for these.
 */
import type { LoadedExercise, ResolvedAnswer } from '../content/loader';

export function namedErrors(loaded: LoadedExercise, raw: unknown): string[] {
  const ids = new Set<string>();
  for (const a of loaded.answers.values()) {
    const answer = a as ResolvedAnswer;
    if (answer.kind !== 'method' || !('table' in answer)) {
      continue;
    }
    for (const c of [...answer.table.kept, ...(answer.table.traps ?? [])]) {
      ids.add(`mut.${c.id}`);
    }
    for (const x of answer.extra) {
      ids.add(x.misconceptionId);
    }
  }
  const walk = (v: unknown): void => {
    if (Array.isArray(v)) {
      v.forEach(walk);
    } else if (v && typeof v === 'object') {
      const id = (v as { misconceptionId?: unknown }).misconceptionId;
      if (typeof id === 'string') {
        ids.add(id);
      }
      Object.values(v).forEach(walk);
    }
  };
  walk(raw);
  return [...ids].sort();
}
