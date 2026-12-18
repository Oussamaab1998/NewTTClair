/**
 * The Supabase account service on a fake Supabase (no network): the guest
 * keeps his id when he makes his login, codes and the one-phone rule come
 * from the server's functions, and every failure is said, never thrown.
 */
import { PSEUDO_LOGIN_DOMAIN } from '../config/accounts';
import { parseEmail, parsePseudo } from './identifier';
import {
  authRefusal,
  supabaseAccountService,
  type AccountBackend,
  type BackendError,
  type BackendSession,
  type BackendUser,
} from './supabaseService';
import type { Identifier } from './types';

const PASSWORD = 'motdepasse8';
const DEVICE = 'd-phone-one';
const sc = { year: '4s' as const, section: 'sciences-experimentales' as const };
const pseudo = parsePseudo('Ali_23') as Identifier;

interface FakeUser extends BackendUser {
  password?: string;
}

/** A small Supabase: users, sessions, and the answers of the SQL functions. */
function fakeSupabase(opts: { confirmEmail?: boolean } = {}) {
  const users = new Map<string, FakeUser>();
  let n = 0;
  const newSession = (u: FakeUser): BackendSession => ({
    access_token: `at-${u.id}-${++n}`,
    refresh_token: `rt-${u.id}-${n}`,
    user: { ...u },
  });
  const guest: FakeUser = { id: 'guest-1', is_anonymous: true, email: null };
  users.set(guest.id, guest);
  let current: BackendSession | null = newSession(guest);
  let online = true;
  const rpcAnswers: Record<string, (args: Record<string, unknown>) => unknown> =
    {};
  const calls: { fn: string; args: Record<string, unknown> }[] = [];
  const profiles: Record<string, unknown>[] = [];
  const setSessions: string[] = [];
  let config: unknown;

  const net = <T>(v: T) =>
    online
      ? Promise.resolve(v)
      : Promise.reject(new Error('Network request failed'));
  const err = (e: BackendError) => ({
    data: { user: null, session: null },
    error: e,
  });

  const backend: AccountBackend = {
    ensureSession: async () => online && current !== null,
    storedSession: () => (current ? { user: current.user } : null),
    auth: {
      getSession: async () => ({ data: { session: current }, error: null }),
      updateUser: async attrs => {
        await net(null);
        if (!current) {
          return err({ status: 401, code: 'no_authorization' });
        }
        const email = attrs.email!;
        if ([...users.values()].some(u => u.email === email)) {
          return err({ status: 422, code: 'email_exists' });
        }
        const u = users.get(current.user.id)!;
        if (opts.confirmEmail) {
          u.new_email = email; // waits for a mail; still a guest
        } else {
          u.email = email;
          if (attrs.password !== undefined) {
            u.password = attrs.password;
          }
          u.is_anonymous = false;
        }
        current = { ...current, user: { ...u } };
        return { data: { user: { ...u } }, error: null };
      },
      refreshSession: async () => {
        await net(null);
        current = current ? newSession(users.get(current.user.id)!) : null;
        return { data: { session: current }, error: null };
      },
      signInWithPassword: async ({ email, password }) => {
        await net(null);
        const u = [...users.values()].find(x => x.email === email);
        if (!u || u.password !== password) {
          return err({
            status: 400,
            code: 'invalid_credentials',
            message: 'Invalid login credentials',
          });
        }
        current = newSession(u);
        return { data: { session: current }, error: null };
      },
      setSession: async ({ access_token }) => {
        setSessions.push(access_token);
        const id = access_token.split('-').slice(1, -1).join('-');
        const u = users.get(id);
        current = u ? newSession(u) : null;
        return { data: { session: current }, error: null };
      },
      signOut: async () => {
        current = null;
        return { error: null };
      },
      resetPasswordForEmail: async () => {
        await net(null);
        return { data: {}, error: null };
      },
    },
    rpc: async (fn, args) => {
      await net(null);
      calls.push({ fn, args });
      const answer = rpcAnswers[fn];
      return answer
        ? { data: answer(args), error: null }
        : { data: null, error: { code: 'PGRST202', message: 'not found' } };
    },
    configValue: async () => {
      await net(null);
      return { data: config, error: null };
    },
    upsertProfile: async row => {
      await net(null);
      profiles.push(row);
      return { error: null };
    },
  };
  return {
    backend,
    users,
    calls,
    profiles,
    setSessions,
    rpcAnswers,
    current: () => current,
    setOnline: (v: boolean) => {
      online = v;
    },
    setConfig: (v: unknown) => {
      config = v;
    },
    addAccount: (id: string, email: string) =>
      users.set(id, { id, email, password: PASSWORD, is_anonymous: false }),
  };
}

const ok = (validUntil: number) => () => ({
  ok: true,
  valid_until: validUntil,
});

describe('the Supabase account service', () => {
  it('a code: the server says; offline and unknown answers are «offline»', async () => {
    const f = fakeSupabase();
    const s = supabaseAccountService(f.backend);
    f.rpcAnswers.check_code = ok(1_900_000_000_000);
    expect(await s.checkCode('k7qm-4xpr', DEVICE)).toEqual({
      ok: true,
      validUntil: 1_900_000_000_000,
    });
    expect(f.calls[0]).toEqual({
      fn: 'check_code',
      args: { p_code: 'K7QM4XPR', p_device: DEVICE },
    });
    for (const reason of ['unknown', 'used', 'expired', 'too_many']) {
      f.rpcAnswers.check_code = () => ({ ok: false, reason });
      expect(await s.checkCode('K7QM4XPR', DEVICE)).toEqual({
        ok: false,
        reason,
      });
    }
    f.rpcAnswers.check_code = () => ({ ok: false, reason: 'signed_out' });
    expect(await s.checkCode('K7QM4XPR', DEVICE)).toEqual({
      ok: false,
      reason: 'offline',
    });
    f.setOnline(false);
    expect(await s.checkCode('K7QM4XPR', DEVICE)).toEqual({
      ok: false,
      reason: 'offline',
    });
  });

  it('the account is the guest himself: same id, a hidden pseudo login, his class, this phone', async () => {
    const f = fakeSupabase();
    f.rpcAnswers.claim_device = () => ({ ok: true });
    const s = supabaseAccountService(f.backend);
    expect(s.current()).toBeNull();
    const r = await s.createAccount({
      identifier: pseudo,
      password: PASSWORD,
      parentsAgree: true,
      cls: sc,
      deviceId: DEVICE,
    });
    expect(r).toEqual({
      ok: true,
      session: { uid: 'guest-1', kind: 'pseudo', display: 'ali_23' },
      access: { plan: 'open', validUntil: null },
    });
    expect(f.users.get('guest-1')).toMatchObject({
      email: `ali_23@${PSEUDO_LOGIN_DOMAIN}`,
      is_anonymous: false,
    });
    expect(f.profiles).toEqual([
      { user_id: 'guest-1', class: sc, parents_agree: true },
    ]);
    expect(f.calls).toContainEqual({
      fn: 'claim_device',
      args: { p_device: DEVICE, p_take_over: true },
    });
    expect(s.current()?.uid).toBe('guest-1');
  });

  it('a pseudo already taken, a short password, offline: refused, the guest stays a guest', async () => {
    const f = fakeSupabase();
    f.addAccount('other', `ali_23@${PSEUDO_LOGIN_DOMAIN}`);
    const s = supabaseAccountService(f.backend);
    const input = {
      identifier: pseudo,
      password: PASSWORD,
      parentsAgree: true,
      cls: null,
      deviceId: DEVICE,
    };
    expect(await s.createAccount(input)).toEqual({
      ok: false,
      reason: 'exists',
    });
    expect(await s.createAccount({ ...input, password: 'court' })).toEqual({
      ok: false,
      reason: 'weak_password',
    });
    f.setOnline(false);
    expect(
      await s.createAccount({ ...input, identifier: parsePseudo('sami')! }),
    ).toEqual({ ok: false, reason: 'offline' });
    expect(f.users.get('guest-1')?.is_anonymous).toBe(true);
    expect(s.current()).toBeNull();
  });

  it('"Confirm email" on: the login waits for a mail, so it is never called a success', async () => {
    const f = fakeSupabase({ confirmEmail: true });
    const s = supabaseAccountService(f.backend);
    const r = await s.createAccount({
      identifier: parseEmail('sami@gmail.com')!,
      password: PASSWORD,
      parentsAgree: true,
      cls: null,
      deviceId: DEVICE,
    });
    expect(r).toEqual({ ok: false, reason: 'offline' });
    expect(s.current()).toBeNull();
  });

  it('redeem: the access comes back; a refusal says why', async () => {
    const f = fakeSupabase();
    const s = supabaseAccountService(f.backend);
    f.rpcAnswers.redeem = () => ({
      ok: true,
      plan: 'full',
      valid_until: 1_900_000_000_000,
    });
    expect(await s.redeemCode('K7QM-4XPR', DEVICE)).toEqual({
      ok: true,
      access: { plan: 'full', validUntil: 1_900_000_000_000 },
    });
    f.rpcAnswers.redeem = () => ({ ok: false, reason: 'used' });
    expect(await s.redeemCode('K7QM-4XPR', DEVICE)).toEqual({
      ok: false,
      reason: 'used',
    });
    f.rpcAnswers.redeem = () => ({ ok: false, reason: 'signed_out' });
    expect(await s.redeemCode('K7QM-4XPR', DEVICE)).toEqual({
      ok: false,
      reason: 'signed_out',
    });
    f.setOnline(false);
    expect(await s.redeemCode('K7QM-4XPR', DEVICE)).toEqual({
      ok: false,
      reason: 'offline',
    });
  });

  it('signing in: a wrong password is said; his access and class come back', async () => {
    const f = fakeSupabase();
    f.addAccount('acc-1', `ali_23@${PSEUDO_LOGIN_DOMAIN}`);
    f.rpcAnswers.claim_device = () => ({ ok: true });
    f.rpcAnswers.account_status = () => ({
      signed_in: true,
      plan: 'full',
      valid_until: 1_900_000_000_000,
      active: true,
      class: sc,
    });
    const s = supabaseAccountService(f.backend);
    expect(
      await s.signIn({
        identifier: pseudo,
        password: 'faux-mot-de-passe',
        deviceId: DEVICE,
        takeOver: false,
      }),
    ).toEqual({ ok: false, reason: 'wrong_credentials' });
    expect(f.current()?.user.id).toBe('guest-1');
    const r = await s.signIn({
      identifier: pseudo,
      password: PASSWORD,
      deviceId: DEVICE,
      takeOver: false,
    });
    expect(r).toEqual({
      ok: true,
      session: { uid: 'acc-1', kind: 'pseudo', display: 'ali_23' },
      access: { plan: 'full', validUntil: 1_900_000_000_000 },
      cls: sc,
    });
  });

  it('open on another phone: asked first, and the guest gets his own session back', async () => {
    const f = fakeSupabase();
    f.addAccount('acc-1', 'sami@gmail.com');
    f.rpcAnswers.claim_device = args =>
      args.p_take_over
        ? { ok: true, took_over: true }
        : { ok: false, reason: 'other_device' };
    f.rpcAnswers.account_status = () => ({
      signed_in: true,
      plan: 'open',
      active: true,
      class: { year: 'nope', section: null },
    });
    const s = supabaseAccountService(f.backend);
    const input = {
      identifier: parseEmail('sami@gmail.com')!,
      password: PASSWORD,
      deviceId: DEVICE,
    };
    expect(await s.signIn({ ...input, takeOver: false })).toEqual({
      ok: false,
      reason: 'other_device',
    });
    expect(f.setSessions).toHaveLength(1);
    expect(f.current()?.user.id).toBe('guest-1');
    expect(s.current()).toBeNull();

    const r = await s.signIn({ ...input, takeOver: true });
    expect(r.ok && r.session.uid).toBe('acc-1');
    // A class the app does not know is never used.
    expect(r.ok && 'cls' in r && r.cls).toBeNull();
  });

  it('refresh: still the active phone, taken by another phone, or offline', async () => {
    const f = fakeSupabase();
    f.addAccount('acc-1', 'sami@gmail.com');
    f.rpcAnswers.claim_device = () => ({ ok: true });
    let active = true;
    f.rpcAnswers.account_status = () => ({
      signed_in: true,
      plan: 'full',
      valid_until: 1_900_000_000_000,
      active,
    });
    const s = supabaseAccountService(f.backend);
    await s.signIn({
      identifier: parseEmail('sami@gmail.com')!,
      password: PASSWORD,
      deviceId: DEVICE,
      takeOver: false,
    });
    expect(await s.refresh(DEVICE)).toEqual({
      access: { plan: 'full', validUntil: 1_900_000_000_000 },
      active: true,
    });
    f.setOnline(false);
    expect(await s.refresh(DEVICE)).toBeNull();
    f.setOnline(true);
    active = false;
    expect(await s.refresh(DEVICE)).toEqual({
      access: { plan: 'open', validUntil: null },
      active: false,
    });
    expect(f.current()).toBeNull(); // signed out here
    expect(s.current()).toBeNull();
  });

  it('refresh: a guest session where the account was means the account left this phone', async () => {
    const f = fakeSupabase();
    const s = supabaseAccountService(f.backend);
    expect(await s.refresh(DEVICE)).toEqual({
      access: { plan: 'open', validUntil: null },
      active: false,
    });
  });

  it('«Supprimer mon compte»: signed out after; a refusal keeps him signed in', async () => {
    const f = fakeSupabase();
    f.addAccount('acc-1', 'sami@gmail.com');
    f.rpcAnswers.claim_device = () => ({ ok: true });
    f.rpcAnswers.account_status = () => ({
      signed_in: true,
      plan: 'open',
      active: true,
    });
    const s = supabaseAccountService(f.backend);
    await s.signIn({
      identifier: parseEmail('sami@gmail.com')!,
      password: PASSWORD,
      deviceId: DEVICE,
      takeOver: false,
    });
    expect(await s.deleteAccount()).toEqual({ ok: false }); // function missing
    expect(s.current()?.uid).toBe('acc-1');
    f.rpcAnswers.delete_my_account = () => ({ ok: true });
    expect(await s.deleteAccount()).toEqual({ ok: true });
    expect(s.current()).toBeNull();
    expect(f.current()).toBeNull();
  });

  it('the open list of his class comes from `config`; anything else is no list', async () => {
    const f = fakeSupabase();
    const s = supabaseAccountService(f.backend);
    expect(await s.openExercises(sc)).toBeNull();
    f.setConfig({ '4s:sciences-experimentales': ['a', 'b', 'c'] });
    expect(await s.openExercises(sc)).toEqual(['a', 'b', 'c']);
    f.setConfig({ '4s:sciences-experimentales': ['a', 3] });
    expect(await s.openExercises(sc)).toBeNull();
    f.setOnline(false);
    expect(await s.openExercises(sc)).toBeNull();
  });

  it('the openings come from `openings_now` with his track; offline keeps the list', async () => {
    const f = fakeSupabase();
    const s = supabaseAccountService(f.backend);
    const row = {
      id: 'o1',
      what: 'chapter',
      chapterId: '4s-m.ln',
      exercises: ['4s-m-ln-ex1'],
      title: 'Logarithme népérien',
      card: true,
      startsAt: 1,
      endsAt: 2,
    };
    f.rpcAnswers.openings_now = () => [row, { bad: true }];
    expect(await s.openings?.('4s-m')).toEqual([row]);
    expect(f.calls.at(-1)).toEqual({
      fn: 'openings_now',
      args: { p_track: '4s-m' },
    });
    f.setOnline(false);
    expect(await s.openings?.(null)).toBeNull();
  });

  it('at launch, a kept account session is known at once; a guest is not an account', () => {
    const f = fakeSupabase();
    expect(supabaseAccountService(f.backend).current()).toBeNull();
    const kept: AccountBackend = {
      ...f.backend,
      storedSession: () => ({
        user: {
          id: 'acc-9',
          email: `ali_23@${PSEUDO_LOGIN_DOMAIN}`,
          is_anonymous: false,
        },
      }),
    };
    expect(supabaseAccountService(kept).current()).toEqual({
      uid: 'acc-9',
      kind: 'pseudo',
      display: 'ali_23',
    });
  });

  it('Supabase errors read as the app’s reasons', () => {
    expect(authRefusal({ code: 'email_exists' })).toBe('exists');
    expect(
      authRefusal({
        message: 'A user with this email address has already been registered',
      }),
    ).toBe('exists');
    expect(authRefusal({ code: 'weak_password' })).toBe('weak_password');
    expect(authRefusal({ code: 'email_address_invalid' })).toBe(
      'invalid_identifier',
    );
    expect(authRefusal({ code: 'invalid_credentials' })).toBe(
      'wrong_credentials',
    );
    expect(authRefusal({ name: 'AuthRetryableFetchError', status: 0 })).toBe(
      'offline',
    );
  });
});
