/**
 * The language of the explanations (D114, canvas «Derja ou français
 * simple»): one choice per student, kept, followed live by every sentence
 * that has a French twin, by the app's texts, by «Derja | FR» and by
 * «En français» in the selection.
 */
import './index';

import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import {
  LanguageChip,
  hasFrenchTwins,
} from '../app/screens/hybrid/LanguageChip';
import { Selector } from '../app/screens/hybrid/teacher/Selector';
import { RichSchema, type Rich } from '../content/schema';
import { RichView } from '../lesson/feed/RichView';
import { memoryStore, type KeyValueStore } from '../storage/kv';
import { theme } from '../theme';
import {
  EXPLAIN_KEY,
  explainLanguage,
  hasChosenExplainLanguage,
  initExplainLanguage,
  setExplainLanguage,
} from './explain';
import i18n from './index';

const TWIN: Rich = {
  ar: [{ ar: 'قريب من الصفر، كل ' }, { fr: 'terme' }, { ar: ' وين يمشي؟' }],
  simple: 'Près de 0, où va chaque terme ?',
  math: 'x \\to 0^{+}',
};

let store: KeyValueStore;
beforeEach(() => {
  store = memoryStore();
  initExplainLanguage(store);
});
afterEach(() => {
  setExplainLanguage('ar');
});

describe('the choice', () => {
  it('derja until he chooses; his choice is kept and the app texts follow', () => {
    expect(explainLanguage()).toBe('ar');
    expect(hasChosenExplainLanguage(store)).toBe(false);
    expect(i18n.language).toBe('ar-TN');
    setExplainLanguage('fr');
    expect(explainLanguage()).toBe('fr');
    expect(store.getString(EXPLAIN_KEY)).toBe('fr');
    expect(hasChosenExplainLanguage(store)).toBe(true);
    expect(i18n.language).toBe('fr');
    // The next launch reads it back.
    initExplainLanguage(store);
    expect(explainLanguage()).toBe('fr');
  });

  it('a damaged value is derja', () => {
    store.set(EXPLAIN_KEY, 'klingon');
    initExplainLanguage(store);
    expect(explainLanguage()).toBe('ar');
    expect(hasChosenExplainLanguage(store)).toBe(false);
  });
});

describe('a sentence with its French twin', () => {
  it('derja by default; the twin in French, the formula the same', async () => {
    await render(<RichView rich={TWIN} testID="r" />);
    expect(screen.queryByTestId('r-simple')).toBeNull();
    expect(screen.getByTestId('r')).toHaveTextContent(/وين يمشي/);
    setExplainLanguage('fr');
    await render(<RichView rich={TWIN} testID="r" />);
    expect(screen.getByTestId('r-simple')).toHaveTextContent(
      'Près de 0, où va chaque terme ?',
    );
    expect(screen.getByTestId('r')).not.toHaveTextContent(/وين يمشي/);
    expect(screen.getByTestId('r-math')).toBeOnTheScreen();
  });

  it('a sentence not translated yet stays in derja', async () => {
    setExplainLanguage('fr');
    await render(
      <RichView rich={{ ar: [{ ar: 'نشوفو كل قطعة' }] }} testID="r" />,
    );
    expect(screen.queryByTestId('r-simple')).toBeNull();
    expect(screen.getByTestId('r')).toHaveTextContent(/نشوفو/);
  });

  it('the twin is French only, and only beside a derja sentence', () => {
    expect(RichSchema.safeParse(TWIN).success).toBe(true);
    const alone = RichSchema.safeParse({ simple: 'Près de 0' });
    expect(alone.success).toBe(false);
    expect(JSON.stringify(alone.error?.issues)).toMatch(/simple_without_ar/);
    const arabic = RichSchema.safeParse({
      ar: [{ ar: 'قريب' }],
      simple: 'قريب de 0',
    });
    expect(JSON.stringify(arabic.error?.issues)).toMatch(/arabic_in_simple/);
  });
});

describe('«Derja | FR» on the lesson board', () => {
  it('switches at once, says which is on', async () => {
    await render(<LanguageChip />);
    expect(
      screen.getByTestId('language-chip-ar').props.accessibilityState,
    ).toMatchObject({ selected: true });
    await fireEvent.press(screen.getByTestId('language-chip-fr'));
    expect(explainLanguage()).toBe('fr');
    expect(
      screen.getByTestId('language-chip-fr').props.accessibilityState,
    ).toMatchObject({ selected: true });
  });

  it('shows only where the content has French twins', () => {
    expect(hasFrenchTwins({ parts: [{ text: TWIN }] })).toBe(true);
    expect(hasFrenchTwins({ parts: [{ text: { ar: [{ ar: 'x' }] } }] })).toBe(
      false,
    );
    expect(hasFrenchTwins(undefined, { simple: 3 })).toBe(false);
  });
});

describe('«En français» in the selection', () => {
  const open = (french?: string) =>
    render(
      <Selector
        source={{ kind: 'ar', runs: TWIN.ar! }}
        {...(french !== undefined && { french })}
        frame={{ x: 16, y: 120, width: 340, height: 60 }}
        point={null}
        font={{
          fontSize: theme.font.size.body,
          fontFamily: theme.font.family.ui.regular,
          paper: false,
        }}
        onAsk={jest.fn()}
        onDismiss={jest.fn()}
      />,
    );

  it('shows the paragraph in French when it has a twin', async () => {
    await open(TWIN.simple);
    expect(screen.queryByTestId('select-french-text')).toBeNull();
    await fireEvent.press(screen.getByTestId('select-french'));
    expect(screen.getByTestId('select-french-text')).toHaveTextContent(
      /En français.*Près de 0, où va chaque terme \?/,
    );
  });

  it('is not offered without one', async () => {
    await open();
    expect(screen.queryByTestId('select-french')).toBeNull();
  });
});
