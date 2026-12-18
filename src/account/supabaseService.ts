/**
 * The account server on Supabase (docs/BACKEND_PLAN.md §2, §3), behind the
 * same AccountService as the fake server (fakeService.ts).
 *
 * - The phone is always signed in to Supabase: as an invisible guest (an
 *   anonymous user, src/backend/guest.ts) or as an account.
 * - **Creating the account keeps the guest's id.** Supabase's own
 *   `auth.updateUser({ email, password })` adds a login to the anonymous
 *   user (this needs "Confirm email" off in the project). A pseudo is the
 *   hidden login `<pseudo>@<PSEUDO_LOGIN_DOMAIN>`.
 * - Codes, access and the one active phone live in Postgres functions
 *   (`check_code`, `redeem`, `claim_device`, `account_status`,
 *   `delete_my_account`: supabase/migrations/20261217230000_accounts.sql and
 *   20261217230100_accounts_own_deletes.sql). The phone never reads `codes`.
 * - Signing in replaces the guest's session; if he cancels at the
 *   "other phone" warning, the guest's session is put back (same guest id).
 * - The phone key is `deviceId` (state.ts): the native key that survives
 *   a reinstall (src/account/phoneKey.ts), or an install's old random id.
 *
 * Built on a small view of supabase-js (`AccountBackend`), so Jest needs no
 * network. Never throws: a failure is `offline` (or null / false).
 */
import { z } from 'zod';

import type { StudentClass } from '../app/screens/chapters/chapters';
import { SECTION_IDS, YEARS, trackFor } from '../content/curriculum';
import { normalizeCode } from './code';
import { identifierOfLogin, loginOf, maskIdentifier } from './identifier';
import type { AccountService } from './service';
import { parseOpenings } from './openings';
import { classKey } from './state';
import {
  OPEN_ACCESS,
  PASSWORD_MIN,
  type Access,
  type AuthRefusal,
  type CodeCheck,
  type CodeRefusal,
  type RedeemResult,
  type Session,
} from './types';

/** The part of a Supabase session the service reads. */
export interface BackendSession {
  access_token: string;
  refresh_token: string;
  user: BackendUser;
}
export interface BackendUser {
  id: string;
  email?: string | null;
  new_email?: string | null;
  is_anonymous?: boolean;
}
/** A supabase-js error, as far as the service reads it. */
export interface BackendError {
  message?: string;
  status?: number;
  code?: string;
  name?: string;
}
type Answer<T> = Promise<{ data: T; error: BackendError | null }>;

/** The small part of supabase-js the account service uses. */
export interface AccountBackend {
  /** Signed in (a guest is made if needed): false offline. */
  ensureSession(): Promise<boolean>;
  /** The session kept on the phone, read at once (no network). */
  storedSession(): { user: BackendUser } | null;
  auth: {
    getSession(): Answer<{ session: BackendSession | null }>;
    updateUser(attrs: {
      email?: string;
      password?: string;
    }): Answer<{ user: BackendUser | null }>;
    refreshSession(): Answer<{ session: BackendSession | null }>;
    signInWithPassword(input: {
      email: string;
      password: string;
    }): Answer<{ session: BackendSession | null }>;
    setSession(input: {
      access_token: string;
      refresh_token: string;
    }): Answer<{ session: BackendSession | null }>;
    signOut(opts: { scope: 'local' }): Promise<{ error: BackendError | null }>;
    resetPasswordForEmail(email: string): Answer<unknown>;
  };
  rpc(fn: string, args: Record<string, unknown>): Answer<unknown>;
  /** The `config` table's value for a key (undefined: no row). */
  configValue(key: string): Answer<unknown>;
  /** Writes his own `profiles` row (only the given columns). */
  upsertProfile(row: {
    user_id: string;
    class?: StudentClass | null;
    parents_agree?: boolean;
  }): Promise<{ error: BackendError | null }>;
}

/** The `config` key of the open exercises by class (`{ "4:sciences-experimentales": [...] }`). */
export const OPEN_EXERCISES_KEY = 'open_exercises';

const CODE_REASONS: readonly CodeRefusal[] = [
  'unknown',
  'used',
  'expired',
  'too_many',
];

const obj = (v: unknown): Record<string, unknown> =>
  v && typeof v === 'object' ? (v as Record<string, unknown>) : {};
const num = (v: unknown): number | null =>
  typeof v === 'number' && Number.isFinite(v) ? v : null;

/** A session as the app shows it (null: a guest or a login we cannot read). */
export function sessionOfUser(
  user: BackendUser | null | undefined,
): Session | null {
  if (!user || user.is_anonymous || !user.email) {
    return null;
  }
  const id = identifierOfLogin(user.email);
  return id
    ? { uid: user.id, kind: id.kind, display: maskIdentifier(id) }
    : null;
}

/** Why Supabase refused a new login, in the app's words. */
export function authRefusal(e: BackendError | null | undefined): AuthRefusal {
  const code = e?.code ?? '';
  const message = (e?.message ?? '').toLowerCase();
  if (
    code === 'email_exists' ||
    code === 'user_already_exists' ||
    message.includes('already been registered') ||
    message.includes('already registered')
  ) {
    return 'exists';
  }
  if (code === 'weak_password' || message.includes('password should')) {
    return 'weak_password';
  }
  if (
    code === 'email_address_invalid' ||
    code === 'validation_failed' ||
    message.includes('invalid format') ||
    message.includes('is invalid')
  ) {
    return 'invalid_identifier';
  }
  if (code === 'invalid_credentials' || message.includes('invalid login')) {
    return 'wrong_credentials';
  }
  return 'offline';
}

function codeAnswer(data: unknown): CodeCheck {
  const d = obj(data);
  const until = num(d.valid_until);
  if (d.ok === true && until !== null) {
    return { ok: true, validUntil: until };
  }
  const reason = CODE_REASONS.find(r => r === d.reason);
  return { ok: false, reason: reason ?? 'offline' };
}

function accessOf(d: Record<string, unknown>): Access {
  const until = num(d.valid_until);
  return d.plan === 'full' && until !== null
    ? { plan: 'full', validUntil: until }
    : OPEN_ACCESS;
}

const ClassSchema = z.strictObject({
  year: z.enum(YEARS),
  section: z.enum(SECTION_IDS).nullable(),
});

/** His class kept with the account, if it is one the app knows (never trusted as is). */
function classOf(v: unknown): StudentClass | null {
  const r = ClassSchema.safeParse(v);
  return r.success && trackFor(r.data.year, r.data.section) ? r.data : null;
}

export function supabaseAccountService(
  backend: AccountBackend,
  opts: { log?: (message: string) => void } = {},
): AccountService {
  const log = opts.log ?? (() => {});
  let current: Session | null = (() => {
    try {
      return sessionOfUser(backend.storedSession()?.user);
    } catch {
      return null;
    }
  })();

  const session = async (): Promise<BackendSession | null> => {
    try {
      const r = await backend.auth.getSession();
      return r.data.session;
    } catch {
      return null;
    }
  };

  const rpc = async (
    fn: string,
    args: Record<string, unknown>,
  ): Promise<Record<string, unknown> | null> => {
    try {
      const r = await backend.rpc(fn, args);
      if (r.error) {
        log(`${fn}: ${r.error.code ?? r.error.status ?? 'error'}`);
        return null;
      }
      return obj(r.data);
    } catch {
      return null;
    }
  };

  /** Signed out on this phone only; the guest comes back by itself (src/backend). */
  const signOutHere = async () => {
    try {
      await backend.auth.signOut({ scope: 'local' });
    } catch {
      // Signed out here whatever the server says.
    }
    current = null;
  };

  return {
    async openExercises(cls) {
      try {
        const r = await backend.configValue(OPEN_EXERCISES_KEY);
        if (r.error) {
          return null;
        }
        const list = obj(r.data)[classKey(cls)];
        return Array.isArray(list) && list.every(x => typeof x === 'string')
          ? (list as string[])
          : null;
      } catch {
        return null;
      }
    },

    async openings(track) {
      try {
        if (!(await backend.ensureSession())) {
          return null;
        }
        const r = await backend.rpc('openings_now', { p_track: track });
        return r.error ? null : parseOpenings(r.data);
      } catch {
        return null;
      }
    },

    async checkCode(code, deviceId) {
      if (!(await backend.ensureSession())) {
        return { ok: false, reason: 'offline' };
      }
      const d = await rpc('check_code', {
        p_code: normalizeCode(code),
        p_device: deviceId,
      });
      return d ? codeAnswer(d) : { ok: false, reason: 'offline' };
    },

    async createAccount(input) {
      if (input.password.length < PASSWORD_MIN) {
        return { ok: false, reason: 'weak_password' };
      }
      if (!(await backend.ensureSession())) {
        return { ok: false, reason: 'offline' };
      }
      const before = await session();
      if (!before) {
        return { ok: false, reason: 'offline' };
      }
      if (!before.user.is_anonymous) {
        // Already an account on this phone (the app thought it a guest).
        return { ok: false, reason: 'exists' };
      }
      const login = loginOf(input.identifier);
      let user: BackendUser | null = null;
      try {
        const r = await backend.auth.updateUser({
          email: login,
          password: input.password,
        });
        if (r.error) {
          log(`updateUser: ${r.error.code ?? r.error.status ?? 'error'}`);
          return { ok: false, reason: authRefusal(r.error) };
        }
        user = r.data.user;
      } catch {
        return { ok: false, reason: 'offline' };
      }
      if (!user || user.is_anonymous || user.email !== login) {
        // Supabase waits for a confirmation e-mail ("Confirm email" is on):
        // the login is not usable. Said as a failure, never as success.
        log('updateUser: login not confirmed (is "Confirm email" on?)');
        return { ok: false, reason: 'offline' };
      }
      // A new token without `is_anonymous` (row-level security reads it).
      try {
        await backend.auth.refreshSession();
      } catch {
        // The old token still works for the functions (they read auth.users).
      }
      const made = sessionOfUser(user) ?? {
        uid: user.id,
        kind: input.identifier.kind,
        display: maskIdentifier(input.identifier),
      };
      current = made;
      try {
        const p = await backend.upsertProfile({
          user_id: user.id,
          class: input.cls,
          parents_agree: input.parentsAgree,
        });
        if (p.error) {
          log(`profile: ${p.error.code ?? 'error'}`);
        }
      } catch {
        // His class is sent again with the next change.
      }
      await rpc('claim_device', {
        p_device: input.deviceId,
        p_take_over: true,
      });
      return { ok: true, session: made, access: OPEN_ACCESS };
    },

    async redeemCode(code, deviceId): Promise<RedeemResult> {
      const d = await rpc('redeem', {
        p_code: normalizeCode(code),
        p_device: deviceId,
      });
      if (!d) {
        return { ok: false, reason: 'offline' };
      }
      if (d.ok === true) {
        const access = accessOf(d);
        return access.plan === 'full'
          ? { ok: true, access }
          : { ok: false, reason: 'offline' };
      }
      if (d.reason === 'signed_out') {
        return { ok: false, reason: 'signed_out' };
      }
      const refused = codeAnswer(d);
      return { ok: false, reason: refused.ok ? 'offline' : refused.reason };
    },

    async signIn(input) {
      const guest = await session();
      let signed: BackendSession | null = null;
      try {
        const r = await backend.auth.signInWithPassword({
          email: loginOf(input.identifier),
          password: input.password,
        });
        if (r.error) {
          const why = authRefusal(r.error);
          return {
            ok: false,
            reason: why === 'offline' ? 'offline' : 'wrong_credentials',
          };
        }
        signed = r.data.session;
      } catch {
        return { ok: false, reason: 'offline' };
      }
      if (!signed) {
        return { ok: false, reason: 'offline' };
      }
      const back = async () => {
        // Not signed in after all: the guest's own session comes back.
        if (guest?.user.is_anonymous) {
          try {
            const r = await backend.auth.setSession({
              access_token: guest.access_token,
              refresh_token: guest.refresh_token,
            });
            if (!r.error) {
              return;
            }
          } catch {
            // fall through: signed out, a new guest comes by itself
          }
        }
        await signOutHere();
      };
      const claim = await rpc('claim_device', {
        p_device: input.deviceId,
        p_take_over: input.takeOver,
      });
      if (!claim || claim.ok !== true) {
        await back();
        return {
          ok: false,
          reason: claim?.reason === 'other_device' ? 'other_device' : 'offline',
        };
      }
      const status = await rpc('account_status', { p_device: input.deviceId });
      const made = sessionOfUser(signed.user) ?? {
        uid: signed.user.id,
        kind: input.identifier.kind,
        display: maskIdentifier(input.identifier),
      };
      current = made;
      return {
        ok: true,
        session: made,
        access: status ? accessOf(status) : OPEN_ACCESS,
        cls: status ? classOf(status.class) : null,
      };
    },

    async signOut() {
      await signOutHere();
    },

    async deleteAccount() {
      const d = await rpc('delete_my_account', {});
      if (d?.ok !== true) {
        return { ok: false };
      }
      await signOutHere();
      return { ok: true };
    },

    async refresh(deviceId) {
      const s = await session();
      if (!s) {
        return null; // offline, or not signed in yet: keep what the phone has
      }
      if (s.user.is_anonymous) {
        // The account's session is gone from this phone (another phone took
        // it over and its session was ended): a guest now.
        current = null;
        return { access: OPEN_ACCESS, active: false };
      }
      const d = await rpc('account_status', { p_device: deviceId });
      if (!d) {
        return null;
      }
      if (d.signed_in !== true || d.active !== true) {
        await signOutHere();
        return { access: OPEN_ACCESS, active: false };
      }
      return { access: accessOf(d), active: true };
    },

    async resetPassword(email) {
      try {
        const r = await backend.auth.resetPasswordForEmail(email);
        return { ok: !r.error };
      } catch {
        return { ok: false };
      }
    },

    async saveClass(cls) {
      const s = await session();
      if (!s || s.user.is_anonymous) {
        return;
      }
      try {
        await backend.upsertProfile({ user_id: s.user.id, class: cls });
      } catch {
        // Sent again with the next change.
      }
    },

    current() {
      return current;
    },
  };
}
