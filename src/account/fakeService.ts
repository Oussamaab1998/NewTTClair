/**
 * A fake account server (D95, docs/ACCOUNTS_PLAN.md section 9): the rules of
 * the real one, kept in a KeyValueStore, so the app can be built and tried
 * before the Firebase project exists. Never in a release build (it holds
 * its codes in clear).
 * - Codes: `K7QM-4XPR`, `M8VX-3KQD`, `P4RW-9NJT` are good until 31 July
 *   2027; `H3NB-7WZA` is used; `R5TC-9MEX` has expired.
 * - 5 wrong codes an hour per phone; one code per account.
 * - One phone at a time: signing in elsewhere asks first, then takes over.
 */
import type { StudentClass } from '../app/screens/chapters/chapters';
import type { KeyValueStore } from '../storage/kv';
import { normalizeCode } from './code';
import { loginOf, maskIdentifier } from './identifier';
import type { AccountService } from './service';
import { classKey } from './state';
import {
  OPEN_ACCESS,
  PASSWORD_MIN,
  type Access,
  type Identifier,
  type Session,
} from './types';

export const FAKE_SERVER_KEY = 'account.fakeServer.v1';
const HOUR = 60 * 60 * 1000;
const TRIES_PER_HOUR = 5;

interface FakeAccount {
  uid: string;
  identifier: Identifier;
  password: string;
  access: Access;
  activeDevice: string;
  cls: StudentClass | null;
  parentsAgree: boolean;
}
interface FakeCode {
  validUntil: number;
  usedBy: string | null;
}
interface FakeData {
  accounts: Record<string, FakeAccount>;
  codes: Record<string, FakeCode>;
  /** Wrong code tries by phone (times). */
  tries: Record<string, number[]>;
  /** The account signed in on this phone. */
  current: string | null;
  /** The server's open list by class (`4s:sciences-experimentales`); empty: the app's default. */
  open: Record<string, string[]>;
}

const END_2027 = new Date(2027, 6, 31, 23, 59, 59).getTime();
const END_2025 = new Date(2025, 6, 31, 23, 59, 59).getTime();

export function fakeSeed(): FakeData {
  return {
    accounts: {},
    codes: {
      K7QM4XPR: { validUntil: END_2027, usedBy: null },
      M8VX3KQD: { validUntil: END_2027, usedBy: null },
      P4RW9NJT: { validUntil: END_2027, usedBy: null },
      H3NB7WZA: { validUntil: END_2027, usedBy: 'someone-else' },
      R5TC9MEX: { validUntil: END_2025, usedBy: null },
    },
    tries: {},
    current: null,
    open: {},
  };
}

export function fakeAccountService(
  store: KeyValueStore,
  opts: { now?: () => number; latencyMs?: number } = {},
): AccountService {
  const now = opts.now ?? Date.now;
  const load = (): FakeData => {
    try {
      const raw = store.getString(FAKE_SERVER_KEY);
      return raw ? (JSON.parse(raw) as FakeData) : fakeSeed();
    } catch {
      return fakeSeed();
    }
  };
  const save = (d: FakeData) => store.set(FAKE_SERVER_KEY, JSON.stringify(d));
  const wait = () => new Promise<void>(r => setTimeout(r, opts.latencyMs ?? 0));
  const sessionOf = (a: FakeAccount): Session => ({
    uid: a.uid,
    kind: a.identifier.kind,
    display: maskIdentifier(a.identifier),
  });
  const accessNow = (a: FakeAccount): Access =>
    a.access.plan === 'full' && (a.access.validUntil ?? 0) < now()
      ? OPEN_ACCESS
      : a.access;
  const checkIn = (d: FakeData, code: string, deviceId: string) => {
    const tries = (d.tries[deviceId] ?? []).filter(t => t > now() - HOUR);
    if (tries.length >= TRIES_PER_HOUR) {
      return { ok: false as const, reason: 'too_many' as const };
    }
    const c = d.codes[normalizeCode(code)];
    const refusal = !c
      ? ('unknown' as const)
      : c.usedBy !== null
      ? ('used' as const)
      : c.validUntil < now()
      ? ('expired' as const)
      : null;
    if (refusal) {
      d.tries[deviceId] = [...tries, now()];
      return { ok: false as const, reason: refusal };
    }
    return { ok: true as const, validUntil: c!.validUntil };
  };

  return {
    async openExercises(cls) {
      await wait();
      return load().open[classKey(cls)] ?? null;
    },
    async checkCode(code, deviceId) {
      await wait();
      const d = load();
      const r = checkIn(d, code, deviceId);
      save(d);
      return r;
    },
    async createAccount(input) {
      await wait();
      const d = load();
      const login = loginOf(input.identifier);
      if (d.accounts[login]) {
        return { ok: false, reason: 'exists' };
      }
      if (input.password.length < PASSWORD_MIN) {
        return { ok: false, reason: 'weak_password' };
      }
      const a: FakeAccount = {
        uid: `u${Object.keys(d.accounts).length + 1}-${now().toString(36)}`,
        identifier: input.identifier,
        password: input.password,
        access: OPEN_ACCESS,
        activeDevice: input.deviceId,
        cls: input.cls,
        parentsAgree: input.parentsAgree,
      };
      d.accounts[login] = a;
      d.current = login;
      save(d);
      return { ok: true, session: sessionOf(a), access: accessNow(a) };
    },
    async redeemCode(code, deviceId) {
      await wait();
      const d = load();
      const a = d.current ? d.accounts[d.current] : undefined;
      if (!a) {
        return { ok: false, reason: 'signed_out' };
      }
      const r = checkIn(d, code, deviceId);
      if (!r.ok) {
        save(d);
        return r;
      }
      d.codes[normalizeCode(code)]!.usedBy = a.uid;
      a.access = { plan: 'full', validUntil: r.validUntil };
      save(d);
      return { ok: true, access: a.access };
    },
    async signIn(input) {
      await wait();
      const d = load();
      const a = d.accounts[loginOf(input.identifier)];
      if (!a || a.password !== input.password) {
        return { ok: false, reason: 'wrong_credentials' };
      }
      if (a.activeDevice !== input.deviceId && !input.takeOver) {
        return { ok: false, reason: 'other_device' };
      }
      a.activeDevice = input.deviceId;
      d.current = loginOf(input.identifier);
      save(d);
      return {
        ok: true,
        session: sessionOf(a),
        access: accessNow(a),
        cls: a.cls,
      };
    },
    async signOut() {
      const d = load();
      d.current = null;
      save(d);
    },
    async deleteAccount() {
      await wait();
      const d = load();
      if (!d.current) {
        return { ok: false };
      }
      delete d.accounts[d.current];
      d.current = null;
      save(d);
      return { ok: true };
    },
    async refresh(deviceId) {
      await wait();
      const d = load();
      const a = d.current ? d.accounts[d.current] : undefined;
      return a
        ? { access: accessNow(a), active: a.activeDevice === deviceId }
        : null;
    },
    async resetPassword() {
      await wait();
      return { ok: true };
    },
    async saveClass(cls) {
      const d = load();
      const a = d.current ? d.accounts[d.current] : undefined;
      if (a) {
        a.cls = cls;
        save(d);
      }
    },
    current() {
      const d = load();
      const a = d.current ? d.accounts[d.current] : undefined;
      return a ? sessionOf(a) : null;
    },
  };
}
