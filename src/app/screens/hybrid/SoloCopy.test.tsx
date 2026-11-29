/**
 * « Ma copie » in its parts on the board (D100, mockups A1 to A4): the
 * copy's sentences chosen in a sheet over the copy, the conclusion locked
 * until its calculation, a wrong sentence answered with its trap's
 * explanation, and the whole copy at the end with what comes next.
 */
import '../../../i18n';

import {
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react-native';
import React from 'react';

import { createDoneRecord } from '../../../state/doneParts';
import { memoryStore } from '../../../storage/kv';
import { CATALOG } from '../../exercises';
import { HybridLessonScreen } from './HybridLessonScreen';

const entry = CATALOG.find(e => e.id === 'bac2022c-ex4')!;
const loaded = entry.result.ok ? entry.result.loaded : null;

const last = (id: string) => screen.getAllByTestId(id).at(-1)!;
const tap = (id: string) => fireEvent.press(last(id));
/** The worksheet keys for a number line (÷ opens a denominator, = leaves it). */
const KEY: Record<string, string> = { '÷': 'div' };
async function write(line: string) {
  for (const ch of line) {
    await tap(`worksheet-key-${KEY[ch] ?? ch}`);
  }
  await tap('worksheet-submit');
}

async function soloOn(questionId: string) {
  const onNext = jest.fn();
  const onBack = jest.fn();
  await render(
    <HybridLessonScreen
      loaded={loaded!}
      raw={entry.raw}
      questionId={questionId}
      onBack={onBack}
      onNext={onNext}
      store={memoryStore()}
      doneRecord={createDoneRecord(memoryStore())}
    />,
  );
  await tap('paper-solo');
  return { onNext, onBack };
}

describe('« Ma copie » in its parts', () => {
  it('« f est paire »: the domain, the calculation, and the conclusion locked until the calculation', async () => {
    await soloOn('A1');
    const parts = within(screen.getByTestId('solo-parts'));
    expect(parts.getByTestId('solo-part-mA1.c_domain-open')).toBeOnTheScreen();
    expect(parts.getByTestId('solo-part-calc-open')).toBeOnTheScreen();
    expect(
      parts.getByTestId('solo-part-mA1.c_conclude-locked'),
    ).toBeOnTheScreen();
    expect(
      parts.getByText("S'ouvre quand le calcul est fini"),
    ).toBeOnTheScreen();
    expect(screen.queryByTestId('solo-choose-mA1.c_conclude')).toBeNull();
    // The domain's sentences are exam French.
    await tap('solo-choose-mA1.c_domain');
    const sheet = within(screen.getByTestId('solo-chooser'));
    expect(sheet.getByText('Pour tout réel x, −x ∈ ℝ.')).toBeOnTheScreen();
  });

  it('a wrong sentence keeps the sheet open with its trap; the right one writes the part', async () => {
    await soloOn('A4');
    await tap('solo-choose-mA4.c_sym');
    await tap('solo-option-k_origin');
    expect(screen.getByTestId('solo-chooser-wrong')).toBeOnTheScreen();
    expect(screen.getByText('الجملة هاذي ما تتحسبش.')).toBeOnTheScreen();
    await tap('solo-option-k_axis');
    expect(screen.queryByTestId('solo-chooser')).toBeNull();
    expect(screen.getByTestId('solo-part-mA4.c_sym-done')).toBeOnTheScreen();
    // Closed here: its chip plays the small flourish (closeFlourish.tsx).
    expect(
      within(screen.getByTestId('solo-part-mA4.c_sym-done')).getByTestId(
        'solo-part-celebrate',
      ),
    ).toBeOnTheScreen();
    expect(
      screen.getByText(
        "f est paire, donc (ζ) est symétrique par rapport à l'axe des ordonnées.",
      ),
    ).toBeOnTheScreen();
    expect(screen.queryByTestId('solo-done')).toBeNull();
  });

  it('every part written: the whole copy, « Question finie » and what comes next', async () => {
    const { onBack } = await soloOn('A4');
    await tap('solo-choose-mA4.c_sym');
    await tap('solo-option-k_axis');
    await tap('solo-choose-mA4.c_asym');
    await tap('solo-option-k_both');
    await write('1÷1+1=1÷2');
    expect(screen.getByTestId('solo-part-calc-done')).toBeOnTheScreen();
    expect(screen.getByTestId('solo-done')).toBeOnTheScreen();
    expect(screen.getByText('Ce que tu as écrit seul')).toBeOnTheScreen();
    expect(screen.queryByTestId('solo-stuck')).toBeNull();
    // A4 is the last question of Partie A: back to the exercises.
    await tap('hybrid-back-to-list');
    expect(onBack).toHaveBeenCalled();
  });

  it('the calculation done with a sentence left: the word says a sentence is left', async () => {
    await soloOn('A3b');
    await write('1÷1+1=1÷2');
    expect(screen.getByTestId('solo-word-sentences-left')).toBeOnTheScreen();
    expect(screen.queryByTestId('solo-done')).toBeNull();
  });
});
