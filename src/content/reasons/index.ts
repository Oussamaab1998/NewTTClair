/**
 * The reason library, loaded once (schema.ts). A file that does not parse
 * gives an empty library: proof steps then show only their own cards, and
 * reasons.test.ts fails, so it never ships broken.
 */
import raw from './reasons.json';
import {
  ReasonLibrarySchema,
  type ReasonCard,
  type ReasonLibrary,
  type ReasonSubject,
} from './schema';

function load(): ReasonLibrary {
  const parsed = ReasonLibrarySchema.safeParse(raw);
  return parsed.success
    ? parsed.data
    : { version: 1, reviewed: false, cards: [], shapes: [] };
}

const LIBRARY = load();
const BY_ID: ReadonlyMap<string, ReasonCard> = new Map(
  LIBRARY.cards.map(c => [c.id, c]),
);

export function reasonLibrary(): ReasonLibrary {
  return LIBRARY;
}

export function reasonById(id: string): ReasonCard | undefined {
  return BY_ID.get(id);
}

/** A subject's cards, most used first (the « Autre raison… » list). */
export function reasonsOf(subject: ReasonSubject): readonly ReasonCard[] {
  return LIBRARY.cards
    .filter(c => c.subject === subject)
    .sort((a, b) => b.count - a.count || a.short.localeCompare(b.short));
}

/** Cards whose name or statement contains the search (accents ignored). */
export function searchReasons(
  query: string,
  subject?: ReasonSubject,
): readonly ReasonCard[] {
  const q = fold(query.trim());
  const pool = subject ? reasonsOf(subject) : LIBRARY.cards;
  if (q === '') {
    return pool;
  }
  return pool.filter(c => fold(c.short).includes(q) || fold(c.card).includes(q));
}

function fold(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
}
