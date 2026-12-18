import { act, renderHook, waitFor } from '@testing-library/react-native';
import React from 'react';

import { CATALOG, summaryOf } from '../app/exercises';
import { saveStudentClass } from '../app/screens/chapters/studentClass';
import { memoryStore } from '../storage/kv';
import type { Event } from '../telemetry/events';
import { AccountProvider, useAccount } from './AccountProvider';
import { fakeAccountService } from './fakeService';
import { parseEmail, parsePseudo } from './identifier';
import { defaultOpen, deviceId, loadAccount } from './state';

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
    // Counted from the summaries, as the provider does: loading every
    // exercise here made the test slower than its 5 s limit.
    const total = CATALOG.filter(e => summaryOf(e).ok).length;
    expect(result.current.counts).toEqual({ open: 3, total });
    // The first 3 of his class (Bac Sc. exp.) in programme order are open
    // (D128 adds shared ones to it); the Maths papers stay closed.
    const open = defaultOpen(
      { year: '4s', section: 'sciences-experimentales' },
      CATALOG,
    );
    expect(open).toHaveLength(3);
    for (const id of open) expect(result.current.isOpen(id)).toBe(true);
    expect(result.current.isOpen('bac2022c-ex2')).toBe(false);
    expect(result.current.isOpen('bac2022c-ex4')).toBe(false);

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
    const pseudo = parsePseudo('ali_23')!;
    const { result, rerender } = await renderHook(() => useAccount(), {
      wrapper,
    });
    await act(async () => {
      await result.current.createWithCode({
        identifier: pseudo,
        password: 'motdepasse',
        parentsAgree: true,
        code: 'M8VX-3KQD',
      });
    });
    expect(result.current.state.session).not.toBeNull();
    // The other phone signs in and takes over (same fake server).
    await service.signIn({
      identifier: pseudo,
      password: 'motdepasse',
      deviceId: `${deviceId(store)}-other`,
      takeOver: true,
    });
    await act(async () => {
      await result.current.signIn({
        identifier: pseudo,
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

  it('an opening the owner made opens its exercise until its end, with a card and its events', async () => {
    const { store, service, events } = setup();
    const H = 3_600_000;
    let clock = Date.UTC(2026, 11, 18, 9);
    const asked: (string | null)[] = [];
    const opening = {
      id: 'o-ex4',
      what: 'exercise' as const,
      chapterId: null,
      exercises: ['bac2022c-ex4'],
      title: 'Bac 2022 · Exercice 4',
      card: true,
      startsAt: clock - H,
      endsAt: clock + 48 * H,
    };
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <AccountProvider
        service={{
          ...service,
          openings: async track => {
            asked.push(track);
            return [opening];
          },
        }}
        store={store}
        now={() => clock}
        eventSink={{ append: e => events.push(...e) }}
      >
        {children}
      </AccountProvider>
    );
    const { result } = await renderHook(() => useAccount(), { wrapper });
    await waitFor(() => expect(result.current.isOpen('bac2022c-ex4')).toBe(true));
    // Asked with his track (Bac Sc. exp.).
    expect(asked[0]).toBe('4s-se');
    expect(result.current.openingOf('bac2022c-ex4')?.id).toBe('o-ex4');
    expect(result.current.isOpen('bac2022c-ex2')).toBe(false);
    // One of his 3 open exercises is not «open by the opening».
    const mine = defaultOpen(
      { year: '4s', section: 'sciences-experimentales' },
      CATALOG,
    )[0]!;
    expect(result.current.openingOf(mine)).toBeNull();
    expect(result.current.card?.id).toBe('o-ex4');

    // «seen» once per opening on this phone; «start» for its exercise only.
    await act(async () => {
      result.current.cardSeen(opening);
      result.current.cardSeen(opening);
      result.current.started('bac2022c-ex4');
      result.current.started(mine);
    });
    const marks = events
      .filter(e => e.t === 'opening')
      .map(e => (e.t === 'opening' ? [e.action, e.openingId, e.target] : []));
    expect(marks).toEqual([
      ['seen', 'o-ex4', undefined],
      ['start', 'o-ex4', 'bac2022c-ex4'],
    ]);
    // Kept on the phone: it ends on time with no network.
    expect(loadAccount(store).openings).toHaveLength(1);
    clock += 49 * H;
    await act(async () => {
      result.current.classChanged({
        year: '4s',
        section: 'sciences-experimentales',
      });
    });
    await waitFor(() => expect(result.current.isOpen('bac2022c-ex4')).toBe(false));
    expect(result.current.openingOf('bac2022c-ex4')).toBeNull();
  });
});
