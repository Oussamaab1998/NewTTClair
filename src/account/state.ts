/**
 * What this phone knows of the account (D95), kept in the KeyValueStore so
 * the app works offline: the signed-in session (or none: a guest), the
 * access and its end date, the server's open list for his class, and this
 * phone's id. Damaged data reads as a guest, never a crash. Pure, except
 * load/save.
 */
import { z } from 'zod';

import { summaryOf, type CatalogEntry } from '../app/exercises';
import type { StudentClass } from '../app/screens/chapters/chapters';
import { trackFor } from '../content/curriculum';
import type { KeyValueStore } from '../storage/kv';
import { OPEN_ACCESS, type Access, type Session } from './types';

export const ACCOUNT_KEY = 'account.v1';
export const DEVICE_KEY = 'device.v1';
/** Exercises open without a code. */
export const OPEN_COUNT = 3;

const StateSchema = z.object({
  session: z
    .object({
      uid: z.string(),
      kind: z.enum(['email', 'pseudo']),
      display: z.string(),
    })
    .nullable(),
  access: z.object({
    plan: z.enum(['open', 'full']),
    validUntil: z.number().nullable(),
  }),
  /** The server's open list, by class key, when it sent one. */
  open: z.record(z.string(), z.array(z.string())),
});
export type AccountState = z.infer<typeof StateSchema>;

export const guestState = (): AccountState => ({
  session: null,
  access: OPEN_ACCESS,
  open: {},
});

export function loadAccount(store: KeyValueStore): AccountState {
  try {
    const raw = store.getString(ACCOUNT_KEY);
    const r = raw ? StateSchema.safeParse(JSON.parse(raw)) : null;
    return r?.success ? r.data : guestState();
  } catch {
    return guestState();
  }
}

export function saveAccount(store: KeyValueStore, s: AccountState): void {
  store.set(ACCOUNT_KEY, JSON.stringify(s));
}

/** This phone's id, made once (the server's «active phone» of an account). */
export function deviceId(store: KeyValueStore): string {
  const have = store.getString(DEVICE_KEY);
  if (have) {
    return have;
  }
  const id = `d-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 10)}`;
  store.set(DEVICE_KEY, id);
  return id;
}

export const signedIn = (
  s: AccountState,
  session: Session,
  access: Access,
): AccountState => ({ ...s, session, access });

/** Signed out (or another phone took the account): a guest again; the open list stays. */
export const signedOut = (s: AccountState): AccountState => ({
  ...s,
  session: null,
  access: OPEN_ACCESS,
});

/** A full access that has not ended. */
export function isFull(a: Access, now: number): boolean {
  return a.plan === 'full' && a.validUntil !== null && a.validUntil > now;
}

export const classKey = (cls: StudentClass) =>
  `${cls.year}:${cls.section ?? '-'}`;

/**
 * The app's own open list for a class, when the server sent none: the
 * first 3 exercises of his class (in the order of its programme), then
 * the app's other exercises in catalog order to make 3.
 */
export function defaultOpen(
  cls: StudentClass | null,
  catalog: readonly CatalogEntry[],
): string[] {
  const inApp = catalog.filter(e => summaryOf(e).ok).map(e => e.id);
  const track = cls ? trackFor(cls.year, cls.section) : null;
  const ofClass = track
    ? track.chapters.flatMap(c => c.exercises.map(e => e.id))
    : [];
  const ordered = [...ofClass, ...inApp].filter(
    (id, i, all) => inApp.includes(id) && all.indexOf(id) === i,
  );
  return ordered.slice(0, OPEN_COUNT);
}

/** The open list for his class: the server's, else the app's default. */
export function openList(
  s: AccountState,
  cls: StudentClass | null,
  catalog: readonly CatalogEntry[],
): string[] {
  const fromServer = cls ? s.open[classKey(cls)] : undefined;
  return fromServer ?? defaultOpen(cls, catalog);
}

/** Can this exercise open now? */
export function isOpenFor(
  exerciseId: string,
  s: AccountState,
  cls: StudentClass | null,
  catalog: readonly CatalogEntry[],
  now: number,
): boolean {
  return (
    isFull(s.access, now) || openList(s, cls, catalog).includes(exerciseId)
  );
}
