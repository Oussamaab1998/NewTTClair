/**
 * «Mes erreurs» as the AI reads it (D110, docs/AI_HELP_PLAN.md §3): his
 * errors on the skills of the question he is on (and their older
 * prerequisites), newest first, each with its French title, its status, his
 * line and his fixed line. Only what the engine named and his own maths
 * lines: no free text, nothing personal (CLAUDE.md rule 8). Pure and
 * deterministic; short (about 1,000 characters at most).
 */
import { errorState, type ErrorLog, type ErrorStatus } from './log';

/** Errors given to the AI at most. */
export const ERRORS_DIGEST_MAX = 5;
const LINE_CHARS = 120;

/** What the AI needs of a misconception (from the exercise it was made in). */
export interface ErrorFacts {
  title: string;
  skillId: string;
}

export interface ErrorsDigest {
  /** Model-facing English with his lines; '' when there is nothing to say. */
  text: string;
  /** The error ids given, newest first. */
  ids: string[];
}

const STATUS: Record<ErrorStatus, string> = {
  nouvelle: 'new',
  en_cours: 'in training',
  reussie: 'mastered',
};

const clip = (s: string): string =>
  s.length > LINE_CHARS ? `${s.slice(0, LINE_CHARS - 1)}…` : s;

export function errorsDigest(
  log: ErrorLog,
  o: {
    /** The question's skills and their prerequisites. */
    skills: readonly string[];
    exerciseId: string;
    /** The facts of an error made in an exercise (null: unknown there). */
    facts: (id: string, exerciseId: string) => ErrorFacts | null;
  },
): ErrorsDigest {
  const skills = new Set(o.skills);
  const rows = Object.values(log.entries)
    .flatMap(entry => {
      const seen = entry.seen.at(-1);
      if (!seen) {
        return [];
      }
      const f = o.facts(entry.id, seen.exerciseId);
      if (!f || !skills.has(f.skillId)) {
        return [];
      }
      return [{ entry, seen, f }];
    })
    .sort((a, b) => b.seen.at - a.seen.at || (a.entry.id < b.entry.id ? -1 : 1))
    .slice(0, ERRORS_DIGEST_MAX);
  if (rows.length === 0) {
    return { text: '', ids: [] };
  }
  const lines = rows.map(({ entry, seen, f }) => {
    const where =
      seen.exerciseId === o.exerciseId ? 'this exercise' : 'another exercise';
    const his =
      seen.kind === 'line'
        ? `his line: ${clip(seen.line)}`
        : 'a card he picked';
    const fixed = seen.fixed ? `; fixed later: ${clip(seen.fixed)}` : '';
    return `- «${f.title}» (${f.skillId}; ${
      STATUS[errorState(entry).status]
    }; ${where}): ${his}${fixed}`;
  });
  return {
    text: `His errors in «Mes erreurs» on these skills (engine-named, newest first; build on them, never list them back to him):\n${lines.join(
      '\n',
    )}`,
    ids: rows.map(r => r.entry.id),
  };
}
