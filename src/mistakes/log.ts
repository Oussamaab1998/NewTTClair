/**
 * «Mes erreurs» (docs/MISTAKES_PLAN.md): the errors the engine named in his
 * work, kept on the phone. For each error (a misconception id): when and
 * where he made it, his line, his corrected line, and his training
 * sessions. The status (Nouvelle, En cours, Réussie) and the day it comes
 * back are computed from these, never stored, and never shown as a score,
 * a level or a count (D8). Pure, except load/save.
 * Damaged or out-of-date data reads as an empty log, never a crash.
 */
import { z } from 'zod';

import type { KeyValueStore } from '../storage/kv';

export const ERRORS_KEY = 'mistakes.v1';
/** The last times he made an error, kept per error. */
export const SEEN_MAX = 5;
/** The last training sessions kept per error. */
export const SESSIONS_MAX = 20;
/** A line or a card id, as kept (his own math lines, no free text). */
const LINE_MAX = 200;

const Line = z.string().max(LINE_MAX);

const SeenSchema = z.object({
  at: z.number(),
  exerciseId: z.string(),
  questionId: z.string(),
  /** The step (a frame id); null when only the node is known (the solo sheet). */
  frameId: z.string().nullable(),
  node: z.string().nullable(),
  /** `line`: a line he wrote; `pick`: a card he picked (`line` is the card id). */
  kind: z.enum(['line', 'pick']),
  line: Line,
  /** His right line on the same step, written after. */
  fixed: Line.nullable(),
});
export type ErrorSeen = z.infer<typeof SeenSchema>;

export const PRACTICE_ANSWERS = [
  'right',
  'same',
  'other',
  'dont_know',
] as const;
export type PracticeAnswer = (typeof PRACTICE_ANSWERS)[number];

const SessionSchema = z.object({
  at: z.number(),
  answers: z.array(z.enum(PRACTICE_ANSWERS)).min(1).max(10),
});
export type PracticeSession = z.infer<typeof SessionSchema>;

const EntrySchema = z.object({
  id: z.string(),
  seen: z.array(SeenSchema).max(SEEN_MAX),
  practice: z.array(SessionSchema).max(SESSIONS_MAX),
});
export type ErrorEntry = z.infer<typeof EntrySchema>;

const ErrorLogSchema = z.object({
  v: z.literal(1),
  entries: z.record(z.string(), EntrySchema),
});
export type ErrorLog = z.infer<typeof ErrorLogSchema>;

export const emptyErrors = (): ErrorLog => ({ v: 1, entries: {} });

export function loadErrors(store: KeyValueStore): ErrorLog {
  try {
    const raw = store.getString(ERRORS_KEY);
    if (!raw) {
      return emptyErrors();
    }
    const r = ErrorLogSchema.safeParse(JSON.parse(raw));
    return r.success ? r.data : emptyErrors();
  } catch {
    return emptyErrors();
  }
}

export function saveErrors(store: KeyValueStore, log: ErrorLog): void {
  store.set(ERRORS_KEY, JSON.stringify(log));
}

const copy = (log: ErrorLog): ErrorLog =>
  JSON.parse(JSON.stringify(log)) as ErrorLog;

/** One error the engine named in an act of his. */
export interface ErrorNote {
  id: string;
  at: number;
  exerciseId: string;
  questionId: string;
  frameId: string | null;
  node: string | null;
  kind: ErrorSeen['kind'];
  line: string;
}

/** He made it (again): one more time, or the same line again at once (kept once). */
export function noteError(log: ErrorLog, n: ErrorNote): ErrorLog {
  const out = copy(log);
  const entry = out.entries[n.id] ?? { id: n.id, seen: [], practice: [] };
  const last = entry.seen.at(-1);
  const line = n.line.slice(0, LINE_MAX);
  if (
    last &&
    last.exerciseId === n.exerciseId &&
    last.questionId === n.questionId &&
    last.node === n.node &&
    last.line === line &&
    last.fixed === null
  ) {
    last.at = n.at;
  } else {
    entry.seen = [
      ...entry.seen,
      {
        at: n.at,
        exerciseId: n.exerciseId,
        questionId: n.questionId,
        frameId: n.frameId,
        node: n.node,
        kind: n.kind,
        line,
        fixed: null,
      },
    ].slice(-SEEN_MAX);
  }
  out.entries[n.id] = entry;
  return out;
}

/** His right line on a node: the errors he made there, not fixed yet, get it. */
export function noteFix(
  log: ErrorLog,
  f: { exerciseId: string; questionId: string; node: string; line: string },
): ErrorLog {
  let changed = false;
  const out = copy(log);
  for (const entry of Object.values(out.entries)) {
    for (const s of entry.seen) {
      if (
        s.fixed === null &&
        s.exerciseId === f.exerciseId &&
        s.questionId === f.questionId &&
        s.node === f.node
      ) {
        s.fixed = f.line.slice(0, LINE_MAX);
        changed = true;
      }
    }
  }
  return changed ? out : log;
}

/** A training session on an error (S'entraîner): his answers, in order. */
export function notePractice(
  log: ErrorLog,
  id: string,
  session: PracticeSession,
): ErrorLog {
  const entry = log.entries[id];
  if (!entry || session.answers.length === 0) {
    return log;
  }
  const out = copy(log);
  out.entries[id]!.practice = [...entry.practice, session].slice(-SESSIONS_MAX);
  return out;
}

/** «ابدا من جديد»: what he did in this exercise goes; an error with nothing left goes too. */
export function forgetExercise(log: ErrorLog, exerciseId: string): ErrorLog {
  const out: ErrorLog = { v: 1, entries: {} };
  for (const [id, entry] of Object.entries(log.entries)) {
    const seen = entry.seen.filter(s => s.exerciseId !== exerciseId);
    if (seen.length > 0) {
      out.entries[id] = { ...entry, seen };
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Status and the day it comes back.

export type ErrorStatus = 'nouvelle' | 'en_cours' | 'reussie';

/** A «Réussie» error comes back once, this many days after its second good day. */
export const CHECK_AFTER_DAYS = 7;

/** Local midnight of a moment (days are his days, not UTC's). */
export function dayStart(ms: number): number {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

const nextDay = (ms: number): number => {
  const d = new Date(dayStart(ms));
  d.setDate(d.getDate() + 1);
  return d.getTime();
};

const addDays = (ms: number, days: number): number => {
  const d = new Date(dayStart(ms));
  d.setDate(d.getDate() + days);
  return d.getTime();
};

/** A session where every answer is right. */
export const isGood = (s: PracticeSession): boolean =>
  s.answers.every(a => a === 'right');

export interface ErrorState {
  status: ErrorStatus;
  /** When it is to be trained or reviewed again (null: nothing more to do). */
  due: number | null;
}

/**
 * - Nouvelle: never trained. Due at once.
 * - En cours: trained, not yet right on two different days since he last
 *   made it (a session with a miss starts the count again). Due the next day.
 * - Réussie: right on two different days. Comes back once, a week after the
 *   second day; a good session from then on closes it (due: null).
 * Made again in an exercise: only the sessions after that count, and it is
 * «En cours», due at once (it is not new: he has trained on it).
 */
export function errorState(entry: ErrorEntry): ErrorState {
  const lastSeen = Math.max(0, ...entry.seen.map(s => s.at));
  if (entry.practice.length === 0) {
    return { status: 'nouvelle', due: lastSeen };
  }
  const after = entry.practice
    .filter(s => s.at >= lastSeen)
    .sort((a, b) => a.at - b.at);
  if (after.length === 0) {
    return { status: 'en_cours', due: lastSeen };
  }
  let goodDays: number[] = [];
  let reussieAt: number | null = null;
  let checked = false;
  for (const s of after) {
    if (!isGood(s)) {
      goodDays = [];
      reussieAt = null;
      checked = false;
      continue;
    }
    const day = dayStart(s.at);
    if (reussieAt !== null) {
      if (day >= addDays(reussieAt, CHECK_AFTER_DAYS)) {
        checked = true;
      }
      continue;
    }
    if (!goodDays.includes(day)) {
      goodDays.push(day);
    }
    if (goodDays.length >= 2) {
      reussieAt = day;
    }
  }
  if (reussieAt !== null) {
    return {
      status: 'reussie',
      due: checked ? null : addDays(reussieAt, CHECK_AFTER_DAYS),
    };
  }
  return { status: 'en_cours', due: nextDay(after.at(-1)!.at) };
}

/** The errors to train or review today (oldest due first). */
export function dueErrors(log: ErrorLog, now: number): ErrorEntry[] {
  return Object.values(log.entries)
    .map(e => ({ e, s: errorState(e) }))
    .filter(x => x.s.due !== null && x.s.due <= now)
    .sort((a, b) => a.s.due! - b.s.due!)
    .map(x => x.e);
}
