/**
 * The names-only list of the formulas and rules to write (docs/FORMULAS_FEED_PLAN.md,
 * stage F2): for each year and chapter, the rules a student must know, with an
 * id, a French name, a kind and the curriculum chapters that teach them. It is
 * for the owner and a maths teacher to check before anyone writes full entries
 * (stage F3), so nothing here is shown to students. Data in
 * src/content/formulas/list.json, `reviewed: false`; the readable version is
 * docs/formulas/LIST.md (tools/formulas/listMd.ts).
 *
 * An item names, for each section that teaches it, the chapter of the year
 * that first teaches it there; later years get it as a reminder
 * (FORMULAS_PLAN.md, decision 8). Where sections first meet a rule in
 * different years, the one item cites chapters of both years.
 */
import { z } from 'zod';

import { CURRICULUM, type Track } from '../content/curriculum';
import raw from '../content/formulas/list.json';
import type { RuleKind } from './schema';

/** The four rule kinds of the format v2 (schema.ts). */
export const LIST_KINDS = [
  'derivative',
  'identity',
  'limit',
  'theorem',
] as const satisfies readonly RuleKind[];
export type ListKind = (typeof LIST_KINDS)[number];

const ThemeId = z.string().regex(/^[a-z][a-z0-9_]*$/);

export const ListItemSchema = z.strictObject({
  /** "<theme>.<slug>", e.g. "ln.produit". */
  id: z.string().regex(/^[a-z][a-z0-9_]*\.[a-z0-9_]+$/),
  /** The usual textbook name, in short French. */
  name: z.string().min(1).max(100),
  kind: z.enum(LIST_KINDS),
  /** Curriculum chapter ids, all of one school year. */
  chapters: z.array(z.string().min(1)).min(1),
  /** What to check when it is not sure the programme teaches it there. */
  doubt: z.string().min(1).max(400).optional(),
});
export type ListItem = z.infer<typeof ListItemSchema>;

export const FormulaListSchema = z.strictObject({
  v: z.literal(1),
  reviewed: z.boolean(),
  note: z.string().min(1),
  /** Theme prefix → its French label. */
  themes: z.record(ThemeId, z.string().min(1)),
  items: z.array(ListItemSchema).min(1),
});
export type FormulaList = z.infer<typeof FormulaListSchema>;

/** The bundled list. Parsed at import: a broken file is a build bug, caught by tests. */
export const FORMULA_LIST: FormulaList = FormulaListSchema.parse(raw);

/** The theme prefix of an id ("ln.produit" → "ln"). */
export function themeOf(id: string): string {
  return id.slice(0, id.indexOf('.'));
}

const byChapter = new Map<string, ListItem[]>();
for (const item of FORMULA_LIST.items) {
  for (const c of item.chapters) {
    const items = byChapter.get(c);
    if (items) {
      items.push(item);
    } else {
      byChapter.set(c, [item]);
    }
  }
}

/** The items taught in a chapter, in list order (empty for an unknown id). */
export function itemsOfChapter(chapterId: string): readonly ListItem[] {
  return byChapter.get(chapterId) ?? [];
}

/** The items of a track, chapter by chapter in textbook order, each once. */
export function itemsOfTrack(track: Track | string): ListItem[] {
  const t =
    typeof track === 'string'
      ? CURRICULUM.tracks.find(x => x.id === track)
      : track;
  if (!t) {
    return [];
  }
  const seen = new Set<string>();
  const out: ListItem[] = [];
  for (const c of t.chapters) {
    for (const item of itemsOfChapter(c.id)) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        out.push(item);
      }
    }
  }
  return out;
}
