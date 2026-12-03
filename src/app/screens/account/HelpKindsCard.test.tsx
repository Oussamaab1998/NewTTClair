/**
 * «Ce qui t'aide» in his profile (D125): each kind's «x fois sur y», the
 * kind that helps most, what the app does with it, and «Commencer toujours
 * par» saved in his profile with an `explain_pref` event.
 */
import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import '../../../i18n';
import i18n from '../../../i18n';
import { applyKindOutcome } from '../../../ai/profile/kinds';
import {
  emptyProfile,
  loadProfile,
  saveProfile,
  type StudentProfile,
} from '../../../ai/profile/profile';
import { memoryStore } from '../../../storage/kv';
import type { Event } from '../../../telemetry/events';
import { HelpKindsCard } from './HelpKindsCard';

beforeAll(() => i18n.changeLanguage('fr'));

const outcomes = (
  p: StudentProfile,
  kind: 'picture' | 'example' | 'rule',
  helped: number,
  shown: number,
): StudentProfile => {
  let out = p;
  for (let i = 0; i < shown; i += 1) {
    out = applyKindOutcome(out, kind, i < helped);
  }
  return out;
};

test('a new student: «Pas encore» everywhere, and the app says it learns', async () => {
  await render(<HelpKindsCard store={memoryStore()} />);
  expect(screen.getByText("Ce qui t'aide")).toBeTruthy();
  expect(screen.getAllByText('Pas encore')).toHaveLength(3);
  expect(screen.queryByTestId('account-helps-lead')).toBeNull();
  expect(screen.getByTestId('account-helps-note')).toHaveTextContent(
    "Pour l'instant, on commence par un dessin. L'app apprend en te regardant travailler.",
  );
  expect(screen.getByTestId('account-helps-first-value')).toHaveTextContent(
    'Automatique',
  );
});

test('his counts, the kind that helps most, and what the app does', async () => {
  let p = emptyProfile(0);
  p = outcomes(p, 'picture', 4, 5);
  p = outcomes(p, 'example', 2, 4);
  p = outcomes(p, 'rule', 1, 4);
  const store = memoryStore();
  saveProfile(store, p);
  await render(<HelpKindsCard store={store} />);
  expect(screen.getByText('4 fois sur 5')).toBeTruthy();
  expect(screen.getByText('2 fois sur 4')).toBeTruthy();
  expect(screen.getByText('1 fois sur 4')).toBeTruthy();
  expect(screen.getByTestId('account-helps-lead')).toHaveTextContent(
    "t'aide le plus",
  );
  expect(screen.getByTestId('account-helps-picture')).toHaveTextContent(
    /t'aide le plus/,
  );
  expect(screen.getByTestId('account-helps-note')).toHaveTextContent(
    "Alors on te montre d'abord un dessin. Les deux autres restent à un geste.",
  );
});

test('«Commencer toujours par»: his kind, saved and logged; «Automatique» undoes it', async () => {
  const store = memoryStore();
  const events: Event[] = [];
  await render(
    <HelpKindsCard
      store={store}
      eventSink={{ append: e => events.push(...e) }}
    />,
  );
  expect(screen.queryByTestId('account-helps-first-rule')).toBeNull();
  await fireEvent.press(screen.getByTestId('account-helps-first'));
  await fireEvent.press(screen.getByTestId('account-helps-first-rule'));
  expect(loadProfile(store)?.explain?.first).toBe('rule');
  expect(screen.getByTestId('account-helps-first-value')).toHaveTextContent(
    'Règle',
  );
  expect(screen.getByTestId('account-helps-note')).toHaveTextContent(
    'Tu as choisi de commencer par la règle. Les deux autres restent à un geste.',
  );
  await fireEvent.press(screen.getByTestId('account-helps-first'));
  await fireEvent.press(screen.getByTestId('account-helps-first-auto'));
  expect(loadProfile(store)?.explain?.first).toBeUndefined();
  expect(
    events.map(e => (e.t === 'explain_pref' ? [e.source, e.choice] : null)),
  ).toEqual([
    ['profile', 'rule'],
    ['profile', 'auto'],
  ]);
});
