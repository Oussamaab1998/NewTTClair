/**
 * What the home screen shows (owner, 2026-11-17: design A, "continue first"),
 * computed from what the app already keeps: the catalog, the done parts, the
 * lesson board's question records, the event log and the warm-ups. Pure.
 *
 * - The hero: «Reprends là où tu en étais» on the most recent unfinished
 *   exercise (at the question he was on, else the first one not done); with
 *   nothing started, «Pour commencer» and the first exercise of his class;
 *   his class has none yet (1ère, a section with no paper yet): «Les
 *   exercices de ta classe arrivent» (owner, 2026-11-17: never push a bac
 *   exercise on him); everything done: «Tu as fini tous les exercices». The
 *   suggestion is never a locked exercise (D95): with every open one of his
 *   class done, the hero says so too, and the access strip under it says
 *   what a code opens.
 * - The domains (probability, analysis, sequences, complex: the `domain` ids
 *   of the curriculum map) with their exercises and progress; a domain with
 *   no exercise yet is «Bientôt».
 * - No effort counts and no exam-session cards (owner, 2026-11-19: removed).
 *   The exam session of an exercise still names its source in the hero.
 */
import { summaryOf, type CatalogEntry } from '../../exercises';
import { partKey } from '../../../state/doneParts';

export const HOME_DOMAINS = [
  'probability',
  'analysis',
  'sequences',
  'complex',
] as const;
export type HomeDomain = (typeof HOME_DOMAINS)[number];

export type SessionKind = 'principale' | 'controle';
export interface ExamSession {
  /** `bac2022p`: the id prefix of its exercises. */
  id: string;
  kind: SessionKind;
  year: number;
}

/** The exam session of an exercise, from its id (`bac2022c-ex2`), or null. */
export function examSession(exerciseId: string): ExamSession | null {
  const m = /^bac(\d{4})([pc])(?:-|$)/.exec(exerciseId);
  if (!m) {
    return null;
  }
  return {
    id: `bac${m[1]}${m[2]}`,
    kind: m[2] === 'p' ? 'principale' : 'controle',
    year: Number(m[1]),
  };
}

/** Something he did on a question, and when. */
export interface Activity {
  exerciseId: string;
  questionId: string;
  at: number;
}

export type HomeHero =
  | {
      kind: 'resume';
      exerciseId: string;
      partId: string;
      done: number;
      total: number;
    }
  | {
      kind: 'start';
      exerciseId: string;
      partId: string;
      /** Its warm-up comes first (he has not done it). */
      warmup: boolean;
    }
  | { kind: 'allDone' }
  /** His class has no exercise yet. */
  | { kind: 'soon' };

export interface HomeDomainCard {
  domain: HomeDomain;
  exercises: number;
  done: number;
  total: number;
}

export interface HomeData {
  hero: HomeHero;
  /** He has started an exercise («Bonjour»; new: «Bienvenue»). */
  returning: boolean;
  domains: HomeDomainCard[];
}

export interface HomeInput {
  catalog: readonly CatalogEntry[];
  done: ReadonlySet<string>;
  activity: readonly Activity[];
  warmupSeen: (exerciseId: string) => boolean;
  /**
   * The exercises of his class (from the curriculum map): the suggestion is
   * one of them. Null: any exercise.
   */
  forClass: ReadonlySet<string> | null;
  /**
   * Can this exercise open now (the account's lock, D95)? The suggestion
   * skips the closed ones; resuming one he started stays (its tap goes
   * through the guard). Absent: everything is open.
   */
  isOpen?: (exerciseId: string) => boolean;
}

export function homeData(input: HomeInput): HomeData {
  // Summaries: the home lists every exercise without loading one (launch time).
  const exercises = input.catalog.flatMap(e => {
    const s = summaryOf(e);
    return s.ok ? [{ ...s, id: e.id }] : [];
  });
  const partsOf = (id: string) => exercises.find(x => x.id === id)?.parts ?? [];
  const isDone = (exerciseId: string, partId: string) =>
    input.done.has(partKey(exerciseId, partId));
  const doneCount = (id: string) =>
    partsOf(id).filter(p => isDone(id, p)).length;
  const finished = (id: string) =>
    partsOf(id).length > 0 && doneCount(id) === partsOf(id).length;

  // The last thing he did in each exercise (only questions that exist).
  const last = new Map<string, Activity>();
  for (const a of input.activity) {
    if (!partsOf(a.exerciseId).includes(a.questionId)) {
      continue;
    }
    const before = last.get(a.exerciseId);
    if (!before || a.at > before.at) {
      last.set(a.exerciseId, a);
    }
  }
  const started = exercises.filter(x => last.has(x.id) || doneCount(x.id) > 0);

  const hero = ((): HomeHero => {
    const open = started
      .filter(x => !finished(x.id))
      .sort((a, b) => (last.get(b.id)?.at ?? 0) - (last.get(a.id)?.at ?? 0));
    const resume = open[0];
    if (resume) {
      const was = last.get(resume.id)?.questionId;
      const partId =
        was !== undefined && !isDone(resume.id, was)
          ? was
          : partsOf(resume.id).find(p => !isDone(resume.id, p))!;
      return {
        kind: 'resume',
        exerciseId: resume.id,
        partId,
        done: doneCount(resume.id),
        total: partsOf(resume.id).length,
      };
    }
    const mine = exercises.filter(
      x => input.forClass === null || input.forClass.has(x.id),
    );
    if (mine.length === 0) {
      return { kind: 'soon' };
    }
    const pick = mine.find(
      x => !started.includes(x) && (input.isOpen?.(x.id) ?? true),
    );
    if (pick) {
      return {
        kind: 'start',
        exerciseId: pick.id,
        partId: pick.parts[0]!,
        warmup: pick.warmup && !input.warmupSeen(pick.id),
      };
    }
    return { kind: 'allDone' };
  })();

  const domains = HOME_DOMAINS.map((domain): HomeDomainCard => {
    const of = exercises.filter(x => x.subject === domain);
    return {
      domain,
      exercises: of.length,
      done: of.reduce((n, x) => n + doneCount(x.id), 0),
      total: of.reduce((n, x) => n + x.parts.length, 0),
    };
  });

  return { hero, returning: started.length > 0, domains };
}

/** The exercises of a domain (the picker behind a home card). */
export function catalogOf(
  catalog: readonly CatalogEntry[],
  only: { domain: HomeDomain },
): CatalogEntry[] {
  return catalog.filter(e => {
    const s = summaryOf(e);
    return s.ok && s.subject === only.domain;
  });
}
