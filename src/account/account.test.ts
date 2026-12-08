import { CATALOG } from '../app/exercises';
import { trackFor } from '../content/curriculum';
import { memoryStore } from '../storage/kv';
import { badCodeChars, formatCode, isCodeShape, normalizeCode } from './code';
import { fakeAccountService } from './fakeService';
import {
  formatPhone,
  loginOf,
  maskIdentifier,
  parseEmail,
  parsePhone,
} from './identifier';
import {
  defaultOpen,
  guestState,
  isOpenFor,
  loadAccount,
  saveAccount,
  ACCOUNT_KEY,
} from './state';

describe('the activation code as he types it', () => {
  it('lower case, spaces and a dash are the same code', () => {
    expect(normalizeCode(' k7qm-4xpr ')).toBe('K7QM4XPR');
    expect(formatCode('k7qm4x')).toBe('K7QM-4X');
    expect(isCodeShape('k7qm 4xpr')).toBe(true);
  });
  it('a code has no 0, O, 1, I or L', () => {
    expect(isCodeShape('K7QM4XP0')).toBe(false);
    expect(badCodeChars('KOL14XPR')).toEqual(['O', 'L', '1']);
  });
});

describe('the e-mail or the phone', () => {
  it('a Tunisian number: 8 digits, +216 or 00216 accepted', () => {
    expect(parsePhone('98 123 456')).toEqual({
      kind: 'phone',
      phone: '98123456',
    });
    expect(parsePhone('+216 98.123.456')).toEqual({
      kind: 'phone',
      phone: '98123456',
    });
    expect(parsePhone('9812345')).toBeNull();
    expect(formatPhone('98123456')).toBe('98 123 456');
  });
  it('an e-mail; the hidden phone login is never an e-mail he can type', () => {
    expect(parseEmail(' Sami@Gmail.com ')).toEqual({
      kind: 'email',
      email: 'sami@gmail.com',
    });
    expect(parseEmail('sami@gmail')).toBeNull();
    const phone = parsePhone('98123456')!;
    expect(loginOf(phone)).toBe('21698123456@tel.tteclair.app');
    expect(parseEmail(loginOf(phone))).toBeNull();
  });
  it('the profile shows it partly hidden', () => {
    expect(maskIdentifier(parsePhone('98123456')!)).toBe('+216 •• ••• 456');
    expect(maskIdentifier(parseEmail('sami@gmail.com')!)).toBe(
      's•••@gmail.com',
    );
  });
});

describe('the fake server keeps the real rules', () => {
  const at = new Date(2026, 10, 19, 10).getTime();
  const make = () => {
    const store = memoryStore();
    return { store, s: fakeAccountService(store, { now: () => at }) };
  };
  const phone = parsePhone('98123456')!;

  it('a code: good, used, expired, unknown; checking does not use it', async () => {
    const { s } = make();
    expect(await s.checkCode('k7qm-4xpr', 'A')).toMatchObject({ ok: true });
    expect(await s.checkCode('K7QM4XPR', 'A')).toMatchObject({ ok: true });
    expect(await s.checkCode('H3NB-7WZA', 'A')).toEqual({
      ok: false,
      reason: 'used',
    });
    expect(await s.checkCode('R5TC-9MEX', 'A')).toEqual({
      ok: false,
      reason: 'expired',
    });
    expect(await s.checkCode('ZZZZ-ZZZZ', 'A')).toEqual({
      ok: false,
      reason: 'unknown',
    });
  });

  it('5 wrong codes in an hour: it waits', async () => {
    const { s } = make();
    for (let i = 0; i < 5; i++) {
      await s.checkCode('ZZZZ-ZZZZ', 'A');
    }
    expect(await s.checkCode('K7QM-4XPR', 'A')).toEqual({
      ok: false,
      reason: 'too_many',
    });
    expect(await s.checkCode('K7QM-4XPR', 'B')).toMatchObject({ ok: true });
  });

  it('an account with a code: everything open until the code’s date; the code is used once', async () => {
    const { s } = make();
    const created = await s.createAccount({
      identifier: phone,
      password: 'motdepasse',
      parentsAgree: true,
      cls: null,
      deviceId: 'A',
    });
    expect(created).toMatchObject({ ok: true, access: { plan: 'open' } });
    const r = await s.redeemCode('K7QM-4XPR', 'A');
    expect(r).toMatchObject({ ok: true, access: { plan: 'full' } });
    expect(await s.redeemCode('K7QM-4XPR', 'A')).toEqual({
      ok: false,
      reason: 'used',
    });
    expect(
      await s.createAccount({
        identifier: phone,
        password: 'motdepasse',
        parentsAgree: true,
        cls: null,
        deviceId: 'A',
      }),
    ).toEqual({ ok: false, reason: 'exists' });
  });

  it('one phone at a time: another phone asks first, then takes over', async () => {
    const { s } = make();
    await s.createAccount({
      identifier: phone,
      password: 'motdepasse',
      parentsAgree: true,
      cls: null,
      deviceId: 'A',
    });
    expect(
      await s.signIn({
        identifier: phone,
        password: 'wrong',
        deviceId: 'B',
        takeOver: false,
      }),
    ).toEqual({ ok: false, reason: 'wrong_credentials' });
    expect(
      await s.signIn({
        identifier: phone,
        password: 'motdepasse',
        deviceId: 'B',
        takeOver: false,
      }),
    ).toEqual({ ok: false, reason: 'other_device' });
    expect(
      await s.signIn({
        identifier: phone,
        password: 'motdepasse',
        deviceId: 'B',
        takeOver: true,
      }),
    ).toMatchObject({ ok: true });
    expect(await s.refresh('A')).toMatchObject({ active: false });
    expect(await s.refresh('B')).toMatchObject({ active: true });
  });

  it('a short password is refused', async () => {
    const { s } = make();
    expect(
      await s.createAccount({
        identifier: phone,
        password: 'court',
        parentsAgree: true,
        cls: null,
        deviceId: 'A',
      }),
    ).toEqual({ ok: false, reason: 'weak_password' });
  });
});

describe('the open exercises', () => {
  const sc = {
    year: '4s' as const,
    section: 'sciences-experimentales' as const,
  };
  const ids = CATALOG.map(e => e.id);

  it('the first 3 of his class, then the app’s others to make 3', () => {
    const open = defaultOpen(sc, CATALOG);
    expect(open).toHaveLength(3);
    expect(open.every(id => ids.includes(id))).toBe(true);
    // His class's exercises come first, in the order of its chapters (the
    // shared ln exercise, then the bac Sc. exp. papers), then the app's others.
    const ofClass = trackFor(sc.year, sc.section)!.chapters.flatMap(c =>
      c.exercises.map(e => e.id),
    );
    expect(ofClass.length).toBeGreaterThanOrEqual(2);
    expect(open.slice(0, Math.min(3, ofClass.length))).toEqual(
      ofClass.slice(0, 3),
    );
  });

  it('no class yet: the first 3 of the app', () => {
    expect(defaultOpen(null, CATALOG)).toEqual(ids.slice(0, 3));
  });

  it('the server’s list wins; a full access opens everything until its date', () => {
    const now = new Date(2026, 10, 19).getTime();
    const s = {
      ...guestState(),
      open: { '4s:sciences-experimentales': ['bac2022c-ex4'] },
    };
    expect(isOpenFor('bac2022c-ex4', s, sc, CATALOG, now)).toBe(true);
    expect(isOpenFor('bac2022p-sc-ex2', s, sc, CATALOG, now)).toBe(false);
    const full = {
      ...s,
      access: { plan: 'full' as const, validUntil: now + 1000 },
    };
    expect(isOpenFor('bac2022p-sc-ex2', full, sc, CATALOG, now)).toBe(true);
    expect(isOpenFor('bac2022p-sc-ex2', full, sc, CATALOG, now + 2000)).toBe(
      false,
    );
  });

  it('the state reads back; damaged data is a guest', () => {
    const store = memoryStore();
    const s = {
      ...guestState(),
      session: {
        uid: 'u1',
        kind: 'phone' as const,
        display: '+216 •• ••• 456',
      },
    };
    saveAccount(store, s);
    expect(loadAccount(store)).toEqual(s);
    store.set(ACCOUNT_KEY, '{"session":3}');
    expect(loadAccount(store)).toEqual(guestState());
  });
});
