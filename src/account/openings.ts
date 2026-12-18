/**
 * Openings («Ouvertures», docs/ADMIN_DASHBOARD_PLAN.md §2b): the owner opens
 * part of the app for free for a few days from his dashboard. The server's
 * `openings_now(track)` sends the phone the openings for his class and kind
 * (on now, or starting within 7 days); the phone keeps them and checks the
 * clock itself, so an opening ends on time with no network. Pure.
 */
import { z } from 'zod';

export const OpeningSchema = z.object({
  id: z.string().min(1).max(64),
  what: z.enum(['all', 'class', 'chapter', 'exercise']),
  chapterId: z.string().max(100).nullable(),
  /** The exercises open; empty for 'all' and 'class' (everything). */
  exercises: z.array(z.string().max(100)).max(300),
  title: z.string().min(1).max(80),
  card: z.boolean(),
  startsAt: z.number(),
  endsAt: z.number(),
});
export type Opening = z.infer<typeof OpeningSchema>;

/** The server's answer, or null when it does not read (the kept list stays). */
export function parseOpenings(data: unknown): Opening[] | null {
  const r = z.array(z.unknown()).safeParse(data);
  if (!r.success) {
    return null;
  }
  // One bad row never hides the others.
  return r.data.flatMap(x => {
    const o = OpeningSchema.safeParse(x);
    return o.success ? [o.data] : [];
  });
}

export const isOn = (o: Opening, now: number) =>
  o.startsAt <= now && now < o.endsAt;

const covers = (o: Opening, exerciseId: string) =>
  o.exercises.length === 0 || o.exercises.includes(exerciseId);

/** The opening that opens this exercise now (the one that ends last), or null. */
export function openingFor(
  exerciseId: string,
  list: readonly Opening[],
  now: number,
): Opening | null {
  return (
    list
      .filter(o => isOn(o, now) && covers(o, exerciseId))
      .sort((a, b) => b.endsAt - a.endsAt)[0] ?? null
  );
}

/** The opening for the home's card: on now, with a card (the one that ends first). */
export function cardOpening(
  list: readonly Opening[],
  now: number,
): Opening | null {
  return (
    list
      .filter(o => o.card && isOn(o, now))
      .sort((a, b) => a.endsAt - b.endsAt)[0] ?? null
  );
}

const DAY = 86_400_000;
/** Tunisia is UTC+1 all year. */
const TUNIS = 3_600_000;
const tunisDay = (t: number) => Math.floor((t + TUNIS) / DAY);

/**
 * Calendar days left, counted in Tunisia, today included: 1 = it ends
 * today («aujourd'hui»), 3 = today and the next two days.
 */
export function daysLeft(o: Opening, now: number): number {
  // An end at midnight belongs to the day before.
  return Math.max(1, tunisDay(o.endsAt - 1) - tunisDay(now) + 1);
}
