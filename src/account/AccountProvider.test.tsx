import { act, renderHook, waitFor } from '@testing-library/react-native';
import React from 'react';

import { CATALOG } from '../app/exercises';
import { saveStudentClass } from '../app/screens/chapters/studentClass';
import { memoryStore } from '../storage/kv';
import type { Event } from '../telemetry/events';
import { AccountProvider, useAccount } from './AccountProvider';
import { fakeAccountService } from './fakeService';
import { parseEmail, parsePhone } from './identifier';
import { deviceId, loadAccount } from './state';

function setup() {
  const store = memoryStore();
  saveStudentClass(store, { year: '4s', section: 'sciences-experimentales' });
  const service = fakeAccountService(store);
  const events: Event[] = [];
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <AccountProvider
      service={service}
      store={store}
      eventSink={{ append: e => events.push(...e) }}
    >
      {children}
    </AccountProvider>
  );
  return { store, service, events, wrapper };
}

describe('the account on this phone', () => {
  it('without the provider everything is open (tests, demo screens)', async () => {
    const { result } = await renderHook(() => useAccount());
    expect(result.current.gate).toBe(false);
    expect(result.current.isOpen('bac2022c-ex4')).toBe(true);
  });

  it('a guest has 3 open exercises of his class; a code with an account opens everything', async () => {
    const { store, events, wrapper } = setup();
    const { result } = await renderHook(() => useAccount(), { wrapper });
    // The total is every exercise of the app (it grows with each new one).
    const total = CATALOG.filter(e => e.result.ok).length;
    expect(result.current.counts).toEqual({ open: 3, total });
    expect(result.current.isOpen('bac2022p-sc-ex2')).toBe(true);
    const closed = ['bac2022c-ex2', 'bac2022c-ex4'].filter(
      id => !result.current.isOpen(id),
    );
    expect(closed).toHaveLength(1);

    expect(await result.current.checkCode('k7qm-4xpr')).toMatchObject({
      ok: true,
    });
    let r: Awaited<ReturnType<typeof result.current.createWithCode>> | null =
      null;
    await act(async () => {
      r = await result.current.createWithCode({
        identifier: parseEmail('sami@gmail.com')!,
        password: 'motdepasse',
        parentsAgree: true,
        code: 'K7QM-4XPR',
      });
    });
    expect(r).toMatchObject({ ok: true });
    expect(result.current.full).toBe(true);
    expect(result.current.isOpen('bac2022c-ex4')).toBe(true);
    expect(loadAccount(store).session?.display).toBe('s•••@gmail.com');
    // The events never carry the code, the e-mail or the password.
    expect(events.map(e => [e.t, 'action' in e ? e.action : ''])).toEqual([
      ['code', 'checked'],
      ['account', 'created'],
      ['code', 'accepted'],
    ]);
    const text = JSON.stringify(events);
    expect(text).not.toMatch(/K7QM|sami|motdepasse/i);
  });

  it('another phone takes the account: this one is signed out at its next refresh and says so', async () => {
    const { store, service, wrapper } = setup();
    const phone = parsePhone('98123456')!;
    const { result, rerender } = await renderHook(() => useAccount(), {
      wrapper,
    });
    await act(async () => {
      await result.current.createWithCode({
        identifier: phone,
        password: 'motdepasse',
        parentsAgree: true,
        code: 'M8VX-3KQD',
      });
    });
    expect(result.current.state.session).not.toBeNull();
    // The other phone signs in and takes over (same fake server).
    await service.signIn({
      identifier: phone,
      password: 'motdepasse',
      deviceId: `${deviceId(store)}-other`,
      takeOver: true,
    });
    await act(async () => {
      await result.current.signIn({
        identifier: phone,
        password: 'wrong',
        takeOver: false,
      });
    });
    // Coming back to the app refreshes: simulated by remounting.
    await rerender({});
    const second = await renderHook(() => useAccount(), { wrapper });
    await waitFor(() => expect(second.result.current.state.session).toBeNull());
    expect(second.result.current.signedOutElsewhere).toBe(true);
    expect(second.result.current.full).toBe(false);
  });
});
