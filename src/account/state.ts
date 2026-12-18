/**
 * What this phone knows of the account (D95), kept in the KeyValueStore so
 * the app works offline: the signed-in session (or none: a guest), the
 * access and its end date, the server's open list for his class, and this
 * phone's key. Damaged data reads as a guest, never a crash. Pure, except
 * load/save.
 */
import { z } from 'zod';

import { summaryOf, type CatalogEntry } from '../app/exercises';
import type { StudentClass } from '../app/screens/chapters/chapters';
import { trackFor } from '../content/curriculum';
import type { KeyValueStore } from '../storage/kv';
import { openingFor, OpeningSchema } from './openings';
import { nativePhoneKey } from './phoneKey';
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
  /** The owner's openings for his class and kind (openings.ts); kept offline. */
  openings: z.array(OpeningSchema).optional(),
});
export type AccountState = z.infer<typeof StateSchema>;

export const guestState = (): AccountState => ({
  session: null,
  access: OPEN_ACCESS,
  open: {},
  openings: [],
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

/** A key the server takes: 8 to 128 characters (check_code, claim_device…). */
const usableKey = (v: string | null | undefined): v is string =>
  typeof v === 'string' && v.length >= 8 && v.length <= 128;

/**
 * This phone's key (the server's «active phone» of an account, the per-phone
 * guest AI month, the wrong-code tries).
 * 1. An id this install already used (`device.v1`: the old random id, or a
 *    fallback): kept, so nobody already signed in is signed out by the
 *    change. A reinstall clears it.
 * 2. Else the native key (src/account/phoneKey.ts): the same after a
 *    reinstall. Not stored: read again at each start.
 * 3. Else (no native module, or it failed): a random id, made once.
 */
export function deviceId(
  store: KeyValueStore,
  native: () => string | null = nativePhoneKey,
): string {
  const have = store.getString(DEVICE_KEY);
  if (usableKey(have)) {
    return have;
  }
  const key = native();
  if (usableKey(key)) {
    return key;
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
    isFull(s.access, now) ||
    openList(s, cls, catalog).includes(exerciseId) ||
    openingFor(exerciseId, s.openings ?? [], now) !== null
  );
}
