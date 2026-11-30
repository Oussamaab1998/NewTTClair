import '../../../i18n';

import { act, fireEvent, render, screen } from '@testing-library/react-native';
import React, { useEffect, useState } from 'react';
import { Pressable, Text } from 'react-native';

import { memoryStore } from '../../../storage/kv';
import { saveStudentClass } from '../chapters/studentClass';
import { MainTabs } from './MainTabs';

/** A stand-in for the home: «open» starts a lesson (no more home), «back» ends it. */
function FakeHome({ onAtHome }: { onAtHome: (at: boolean) => void }) {
  const [inLesson, setInLesson] = useState(false);
  useEffect(() => onAtHome(!inLesson), [inLesson, onAtHome]);
  return inLesson ? (
    <Pressable testID="fake-back" onPress={() => setInLesson(false)}>
      <Text>lesson</Text>
    </Pressable>
  ) : (
    <Pressable testID="fake-open" onPress={() => setInLesson(true)}>
      <Text>home</Text>
    </Pressable>
  );
}

async function open(
  cls: Parameters<typeof saveStudentClass>[1] = {
    year: '3s',
    section: 'mathematiques',
  },
) {
  const store = memoryStore();
  saveStudentClass(store, cls);
  await render(
    <MainTabs
      store={store}
      home={onAtHome => <FakeHome onAtHome={onAtHome} />}
    />,
  );
  return store;
}

const BAC = { year: '4s', section: 'mathematiques' } as const;
const bar = () => screen.queryByTestId('main-tab-home');

describe('the bottom tabs', () => {
  it('on the home of a bac class: «Accueil», «Bac», «Formules», «Mes erreurs», the home chosen', async () => {
    await open(BAC);
    for (const label of ['Accueil', 'Bac', 'Formules', 'Mes erreurs']) {
      expect(screen.getByText(label)).toBeTruthy();
    }
    expect(screen.getByTestId('main-tab-home')).toHaveProp(
      'accessibilityState',
      { selected: true },
    );
  });

  it('no «Bac» for 1ère, 2ème or 3ème (D124)', async () => {
    for (const cls of [
      { year: '1s', section: null },
      { year: '2s', section: 'sciences' },
      { year: '3s', section: 'mathematiques' },
      { year: '3s', section: 'sciences-experimentales' },
    ] as const) {
      await open(cls);
      expect(screen.getByTestId('main-tab-formulas')).toBeTruthy();
      expect(screen.queryByTestId('main-tab-bac')).toBeNull();
      expect(screen.queryByText('Bac')).toBeNull();
    }
  });

  it('«Bac» comes and goes with his class; an open «Bac» falls back to «Accueil»', async () => {
    const store = await open();
    expect(screen.queryByTestId('main-tab-bac')).toBeNull();
    await act(async () => saveStudentClass(store, BAC));
    await fireEvent.press(screen.getByTestId('main-tab-bac'));
    expect(screen.getByTestId('bac-paper-2026-principale')).toBeTruthy();
    await act(async () =>
      saveStudentClass(store, { year: '3s', section: 'mathematiques' }),
    );
    expect(screen.queryByTestId('main-tab-bac')).toBeNull();
    expect(screen.queryByTestId('bac-paper-2026-principale')).toBeNull();
    expect(screen.getByTestId('main-tab-home')).toHaveProp(
      'accessibilityState',
      { selected: true },
    );
  });

  it('hidden during a lesson, back after it', async () => {
    await open();
    await fireEvent.press(screen.getByTestId('fake-open'));
    expect(bar()).toBeNull();
    await fireEvent.press(screen.getByTestId('fake-back'));
    expect(bar()).toBeTruthy();
  });

  it('«Formules»: the feed with the bar; «Toutes» opens the list, hidden during training', async () => {
    await open();
    await fireEvent.press(screen.getByTestId('main-tab-formulas'));
    expect(screen.getByTestId('formulas-feed')).toBeTruthy();
    expect(bar()).toBeTruthy();
    await fireEvent.press(screen.getByTestId('feed-list'));
    expect(screen.getByTestId('formulas-list')).toBeTruthy();
    expect(screen.getByText('3ème · Fonction dérivée')).toBeTruthy();
    expect(bar()).toBeNull();
    await fireEvent.press(screen.getByTestId('formula-row-deriv.quotient'));
    await fireEvent.press(screen.getByTestId('formula-card-train'));
    expect(screen.getByTestId('formulas-drill')).toBeTruthy();
    expect(bar()).toBeNull();
    // Closing the training goes back to the card, the list, then the feed: the bar is back.
    await fireEvent.press(screen.getByTestId('formulas-back'));
    await fireEvent.press(screen.getByTestId('formulas-back'));
    await fireEvent.press(screen.getByTestId('formulas-back'));
    expect(screen.getByTestId('formulas-feed')).toBeTruthy();
    expect(bar()).toBeTruthy();
  });

  it('«Mes erreurs»: the list; its back button goes home', async () => {
    await open();
    await fireEvent.press(screen.getByTestId('main-tab-errors'));
    expect(screen.getByTestId('errors-list')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('errors-back'));
    expect(screen.getByTestId('fake-open')).toBeTruthy();
    expect(screen.getByTestId('main-tab-home')).toHaveProp(
      'accessibilityState',
      { selected: true },
    );
  });

  it('«Bac»: the newest paper with the bar; « Tous les sujets » keeps it', async () => {
    await open(BAC);
    await fireEvent.press(screen.getByTestId('main-tab-bac'));
    expect(screen.getByTestId('bac-paper-2026-principale')).toBeTruthy();
    expect(bar()).toBeTruthy();
    await fireEvent.press(screen.getByTestId('bac-all'));
    expect(screen.getByTestId('bac-all-screen')).toBeTruthy();
    expect(bar()).toBeTruthy();
  });

  it('the home keeps its place while another tab is open', async () => {
    await open();
    await fireEvent.press(screen.getByTestId('fake-open'));
    await fireEvent.press(screen.getByTestId('fake-back'));
    await fireEvent.press(screen.getByTestId('main-tab-formulas'));
    await fireEvent.press(screen.getByTestId('main-tab-home'));
    expect(screen.getByTestId('fake-open')).toBeTruthy();
  });
});
