/**
 * Which rules a student sees.
 *
 * - For now (owner, 2026-11-19, «merged for now»): every rule, all years and
 *   sections together (`MERGED`). A rule of a year before his is still a
 *   reminder («Rappel de 3ème», due at once); his year's and later years'
 *   rules wait until he meets them.
 * - Decision 8 (owner 2026-11-19), kept behind `MERGED = false`: the rules of
 *   his own year, and the rules of the year before as reminders.
 *
 * His class comes from `student.class.v1` and the curriculum map. 1ère has
 * no year before in the app.
 */
import {
  CURRICULUM,
  YEARS,
  trackFor,
  type SectionId,
  type Track,
  type Year,
} from '../content/curriculum';
import type { FormulaRule, FormulaTheme } from './schema';

/** Every year and section sees every rule, merged (owner, 2026-11-19, «for now»). */
export const MERGED = true;

export interface VisibleRule {
  rule: FormulaRule;
  /** A rule of a year before his: due at once, as a reminder. */
  reminder: boolean;
}

/** His year's track, and the year before's (the same section where it has sections). */
export function tracksFor(
  year: Year,
  section: SectionId | null,
): { own: Track | null; before: Track | null } {
  const own = trackFor(year, section);
  const prevYear = YEARS[YEARS.indexOf(year) - 1];
  if (prevYear === undefined) {
    return { own, before: null };
  }
  const candidates = CURRICULUM.tracks.filter(t => t.year === prevYear);
  const before =
    candidates.length === 1
      ? candidates[0]!
      : (candidates.find(t => section !== null && t.sections.includes(section)) ?? null);
  return { own, before };
}

const inTrack = (rule: FormulaRule, track: Track | null): boolean =>
  track !== null && track.chapters.some(c => rule.chapters.includes(c.id));

const yearRank = (y: Year): number => YEARS.indexOf(y);

/**
 * Where a rule sits when it is in neither his track nor the year before's
 * (merged view): its chapter in the track closest to him, his section's
 * first, then the earliest year, then the map's order.
 */
export function nearestTrack(
  rule: FormulaRule,
  section: SectionId | null,
): Track | null {
  const tracks = CURRICULUM.tracks.filter(t => inTrack(rule, t));
  const mine = (t: Track) => section !== null && t.sections.includes(section);
  return (
    [...tracks].sort(
      (a, b) =>
        Number(mine(b)) - Number(mine(a)) ||
        yearRank(a.year) - yearRank(b.year),
    )[0] ?? null
  );
}

export function visibleRules(
  themes: readonly FormulaTheme[],
  year: Year,
  section: SectionId | null,
  merged: boolean = MERGED,
): VisibleRule[] {
  const { own, before } = tracksFor(year, section);
  return themes.flatMap(t =>
    t.rules.flatMap((rule): VisibleRule[] => {
      if (inTrack(rule, own)) {
        return [{ rule, reminder: false }];
      }
      if (inTrack(rule, before)) {
        return [{ rule, reminder: true }];
      }
      if (!merged) {
        return [];
      }
      const home = nearestTrack(rule, section);
      return home ? [{ rule, reminder: yearRank(home.year) < yearRank(year) }] : [];
    }),
  );
}
