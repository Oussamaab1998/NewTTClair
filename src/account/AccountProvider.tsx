/**
 * The account on this phone, for the screens (D95): its state, «isOpen»
 * for an exercise, and the actions (check a code, create the account with
 * it, use a code, sign in, sign out, delete, reset a password). Every
 * action goes to the AccountService (a fake server until Firebase), saves
 * the state on the phone, and logs an `account` or `code` event.
 *
 * Without this provider (tests, demo screens), `useAccount()` gives an app
 * where everything is open: the lock exists only where the app turns it on
 * (`gate`), as the home is on in App and off in tests.
 */
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState } from 'react-native';

import type { StudentClass } from '../app/screens/chapters/chapters';
import {
  loadStudentClass,
  saveStudentClass,
} from '../app/screens/chapters/studentClass';
import { CATALOG, summaryOf, type CatalogEntry } from '../app/exercises';
import { trackFor } from '../content/curriculum';
import type { KeyValueStore } from '../storage/kv';
import type { DistributiveOmit, Event, EventDraft } from '../telemetry/events';
import { defaultClock, EventLog } from '../telemetry/log';
import type { AccountService } from './service';
import {
  classKey,
  deviceId as deviceIdOf,
  guestState,
  isFull,
  isOpenFor,
  loadAccount,
  openList,
  saveAccount,
  signedIn,
  signedOut,
  type AccountState,
} from './state';
import type { AuthResult, CodeCheck, Identifier, RedeemResult } from './types';
import { cardOpening, openingFor, type Opening } from './openings';

export interface AccountApi {
  /** The lock is on (App); off, everything is open. */
  gate: boolean;
  state: AccountState;
  isOpen: (exerciseId: string) => boolean;
  /** «3 exercices ouverts sur 4». */
  counts: { open: number; total: number };
  /** A full access that has not ended. */
  full: boolean;
  /** Set when another phone took the account (the app says so once). */
  signedOutElsewhere: boolean;
  dismissSignedOutElsewhere: () => void;
  checkCode: (code: string) => Promise<CodeCheck>;
  /** A new account, then the code tied to it (the code was checked first). */
  createWithCode: (input: {
    identifier: Identifier;
    password: string;
    parentsAgree: boolean;
    code: string;
  }) => Promise<
    | { ok: true; validUntil: number }
    | { ok: false; step: 'create'; result: AuthResult }
    | { ok: false; step: 'redeem'; result: RedeemResult }
  >;
  /** A signed-in account uses a code. */
  redeem: (code: string) => Promise<RedeemResult>;
  signIn: (input: {
    identifier: Identifier;
    password: string;
    takeOver: boolean;
  }) => Promise<AuthResult>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<boolean>;
  resetPassword: (email: string) => Promise<boolean>;
  /** The class changed: kept with the account too. */
  classChanged: (cls: StudentClass) => void;
  /**
   * The opening that opens this exercise now, when only an opening does
   * (not his full access, not the 3 open ones): its tag «Ouvert · encore 3 j».
   */
  openingOf: (exerciseId: string) => Opening | null;
  /** The opening for the home's card (none with full access). */
  card: Opening | null;
  /** The card was shown (logged once per opening on this phone). */
  cardSeen: (o: Opening) => void;
  /** An exercise opens: logged when only an opening opens it. */
  started: (exerciseId: string) => void;
}

/** The openings whose card this phone already logged as seen. */
const SEEN_KEY = 'openings.seen.v1';

const noop = async () => {};
const OPEN_EVERYTHING: AccountApi = {
  gate: false,
  state: guestState(),
  isOpen: () => true,
  counts: { open: 0, total: 0 },
  full: false,
  signedOutElsewhere: false,
  dismissSignedOutElsewhere: () => {},
  checkCode: async () => ({ ok: false, reason: 'offline' }),
  createWithCode: async () => ({
    ok: false,
    step: 'create',
    result: { ok: false, reason: 'offline' },
  }),
  redeem: async () => ({ ok: false, reason: 'offline' }),
  signIn: async () => ({ ok: false, reason: 'offline' }),
  signOut: noop,
  deleteAccount: async () => false,
  resetPassword: async () => false,
  classChanged: () => {},
  openingOf: () => null,
  card: null,
  cardSeen: () => {},
  started: () => {},
};

const AccountContext = createContext<AccountApi>(OPEN_EVERYTHING);

export const useAccount = (): AccountApi => useContext(AccountContext);

type AccountDraft = DistributiveOmit<
  Extract<EventDraft, { t: 'account' | 'code' | 'opening' }>,
  'questionId' | 'stepId'
>;

export function AccountProvider({
  service,
  store,
  catalog = CATALOG,
  gate = true,
  now = Date.now,
  eventSink,
  children,
}: {
  service: AccountService;
  store: KeyValueStore;
  catalog?: readonly CatalogEntry[];
  gate?: boolean;
  now?: () => number;
  eventSink?: { append(events: readonly Event[]): void };
  children: React.ReactNode;
}) {
  const [state, setState] = useState<AccountState>(() => loadAccount(store));
  const [device] = useState(() => deviceIdOf(store));
  const [signedOutElsewhere, setSignedOutElsewhere] = useState(false);
  const stateRef = useRef(state);
  const put = useCallback(
    (next: AccountState) => {
      stateRef.current = next;
      saveAccount(store, next);
      setState(next);
    },
    [store],
  );

  const events = useRef<EventLog | null>(null);
  const log = useCallback(
    (d: AccountDraft) => {
      if (!eventSink && !gate) {
        return;
      }
      try {
        events.current ??= new EventLog(
          {
            sessionId: `account-${Date.now().toString(36)}`,
            studentId: 'local-anon',
            exerciseId: 'account',
            contentVersion: 'account-v1',
          },
          defaultClock,
          eventSink,
        );
        events.current.append([
          { ...d, questionId: 'account', stepId: d.action } as EventDraft,
        ]);
      } catch {
        // The account never stops for its notes.
      }
    },
    [eventSink, gate],
  );

  // The server's open list for his class, and whether this phone is still
  // the account's phone: at start and each time the app comes back.
  // Each answer is applied to the state as it is when it arrives: a sign-in,
  // sign-out or code used while waiting is never undone by an older copy.
  const refresh = useCallback(async () => {
    const cls = loadStudentClass(store);
    if (cls) {
      try {
        const list = await service.openExercises(cls);
        if (list) {
          const latest = stateRef.current;
          put({ ...latest, open: { ...latest.open, [classKey(cls)]: list } });
        }
      } catch {
        // Offline: the kept list stays.
      }
    }
    if (service.openings) {
      try {
        const track = cls ? trackFor(cls.year, cls.section)?.id ?? null : null;
        const list = await service.openings(track);
        if (list) {
          put({ ...stateRef.current, openings: list });
        }
      } catch {
        // Offline: the kept openings stay, each until its end time.
      }
    }
    const asked = stateRef.current;
    if (!asked.session) {
      return;
    }
    try {
      const r = await service.refresh(device);
      const latest = stateRef.current;
      if (!r || latest.session?.uid !== asked.session.uid) {
        return;
      }
      if (!r.active) {
        put(signedOut(latest));
        setSignedOutElsewhere(true);
        log({ t: 'account', action: 'signed_out_elsewhere' });
      } else if (latest.access === asked.access) {
        put({ ...latest, access: r.access });
      }
    } catch {
      // Offline: the kept access stays until its end date.
    }
  }, [service, store, device, put, log]);

  useEffect(() => {
    if (!gate) {
      return;
    }
    refresh();
    const sub = AppState.addEventListener('change', s => {
      if (s === 'active') {
        refresh();
      }
    });
    return () => sub.remove();
  }, [gate, refresh]);

  const api = useMemo((): AccountApi => {
    const cls = loadStudentClass(store);
    const total = catalog.filter(e => summaryOf(e).ok).length;
    const isFullNow = isFull(state.access, now());
    // Open only by an opening: not full, not one of the open list.
    const openingOf = (id: string): Opening | null =>
      !gate || isFullNow || openList(state, cls, catalog).includes(id)
        ? null
        : openingFor(id, state.openings ?? [], now());
    return {
      gate,
      state,
      isOpen: id =>
        !gate || isOpenFor(id, state, loadStudentClass(store), catalog, now()),
      counts: {
        open: isFullNow ? total : openList(state, cls, catalog).length,
        total,
      },
      full: isFullNow,
      signedOutElsewhere,
      dismissSignedOutElsewhere: () => setSignedOutElsewhere(false),
      openingOf,
      card: gate && !isFullNow ? cardOpening(state.openings ?? [], now()) : null,
      cardSeen: o => {
        let seen: string[] = [];
        try {
          const raw = store.getString(SEEN_KEY);
          const parsed: unknown = raw ? JSON.parse(raw) : [];
          seen = Array.isArray(parsed)
            ? parsed.filter((x): x is string => typeof x === 'string')
            : [];
        } catch {
          seen = [];
        }
        if (seen.includes(o.id)) {
          return;
        }
        store.set(SEEN_KEY, JSON.stringify([...seen, o.id].slice(-50)));
        log({ t: 'opening', action: 'seen', openingId: o.id });
      },
      started: id => {
        const o = openingOf(id);
        if (o) {
          log({ t: 'opening', action: 'start', openingId: o.id, target: id });
        }
      },
      checkCode: async code => {
        let r: CodeCheck;
        try {
          r = await service.checkCode(code, device);
        } catch {
          r = { ok: false, reason: 'offline' };
        }
        log(
          r.ok
            ? { t: 'code', action: 'checked' }
            : { t: 'code', action: 'refused', reason: r.reason },
        );
        return r;
      },
      createWithCode: async input => {
        let created: AuthResult;
        try {
          created = await service.createAccount({
            identifier: input.identifier,
            password: input.password,
            parentsAgree: input.parentsAgree,
            cls: loadStudentClass(store),
            deviceId: device,
          });
        } catch {
          created = { ok: false, reason: 'offline' };
        }
        if (!created.ok) {
          return { ok: false, step: 'create', result: created };
        }
        log({ t: 'account', action: 'created', kind: input.identifier.kind });
        let next = signedIn(stateRef.current, created.session, created.access);
        put(next);
        let redeemed: RedeemResult;
        try {
          redeemed = await service.redeemCode(input.code, device);
        } catch {
          redeemed = { ok: false, reason: 'offline' };
        }
        if (!redeemed.ok) {
          log({ t: 'code', action: 'refused', reason: redeemed.reason });
          return { ok: false, step: 'redeem', result: redeemed };
        }
        log({ t: 'code', action: 'accepted' });
        next = { ...next, access: redeemed.access };
        put(next);
        return { ok: true, validUntil: redeemed.access.validUntil ?? now() };
      },
      redeem: async code => {
        let r: RedeemResult;
        try {
          r = await service.redeemCode(code, device);
        } catch {
          r = { ok: false, reason: 'offline' };
        }
        if (r.ok) {
          log({ t: 'code', action: 'accepted' });
          put({ ...stateRef.current, access: r.access });
        } else {
          log({ t: 'code', action: 'refused', reason: r.reason });
        }
        return r;
      },
      signIn: async input => {
        let r: AuthResult & { cls?: StudentClass | null };
        try {
          r = await service.signIn({ ...input, deviceId: device });
        } catch {
          r = { ok: false, reason: 'offline' };
        }
        if (r.ok) {
          log({
            t: 'account',
            action: input.takeOver ? 'took_over' : 'signed_in',
            kind: input.identifier.kind,
          });
          if (r.cls) {
            saveStudentClass(store, r.cls);
          }
          put(signedIn(stateRef.current, r.session, r.access));
        }
        return r;
      },
      signOut: async () => {
        try {
          await service.signOut();
        } catch {
          // Signed out here whatever the server says.
        }
        log({ t: 'account', action: 'signed_out' });
        put(signedOut(stateRef.current));
      },
      deleteAccount: async () => {
        let ok = false;
        try {
          ok = (await service.deleteAccount()).ok;
        } catch {
          ok = false;
        }
        if (ok) {
          log({ t: 'account', action: 'deleted' });
          put(signedOut(stateRef.current));
        }
        return ok;
      },
      resetPassword: async email => {
        try {
          return (await service.resetPassword(email)).ok;
        } catch {
          return false;
        }
      },
      classChanged: picked => {
        service.saveClass(picked).catch(() => {});
        refresh();
      },
    };
  }, [
    gate,
    state,
    catalog,
    store,
    now,
    service,
    device,
    signedOutElsewhere,
    put,
    log,
    refresh,
  ]);

  return (
    <AccountContext.Provider value={api}>{children}</AccountContext.Provider>
  );
}

/** «31 juillet 2027», with the month names of the i18n file. */
export function formatDay(
  ms: number,
  t: (key: string, o?: Record<string, unknown>) => string,
): string {
  const d = new Date(ms);
  return t('account.date', {
    day: d.getDate(),
    month: t(`account.months.m${d.getMonth() + 1}`),
    year: d.getFullYear(),
  });
}
