import '../../../i18n';

import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import {
  emptyErrors,
  noteError,
  noteFix,
  saveErrors,
  type ErrorNote,
} from '../../../mistakes/log';
import { memoryStore } from '../../../storage/kv';
import type { Event } from '../../../telemetry/events';
import { MistakesFlow } from './MistakesFlow';

const EX = 'bac2022p-sc-ex2';
const note = (over: Partial<ErrorNote>): ErrorNote => ({
  id: 'mut.adds_along_path',
  at: 1,
  exerciseId: EX,
  questionId: 't1',
  frameId: 'mt1.c_path',
  node: 'a_and_f',
  kind: 'line',
  line: '2/3+1/4=11/12',
  ...over,
});

function seeded() {
  const store = memoryStore();
  let log = noteError(emptyErrors(), note({}));
  log = noteFix(log, {
    exerciseId: EX,
    questionId: 't1',
    node: 'a_and_f',
    line: '2/3*1/4=1/6',
  });
  log = noteError(
    log,
    note({
      id: 'mut.multiplies_paths',
      at: 2,
      frameId: 'mt1.c_split',
      node: null,
      kind: 'pick',
      line: 'k_product',
    }),
  );
  saveErrors(store, log);
  return store;
}

async function open(initialId: string | null = null) {
  const events: Event[] = [];
  const onClose = jest.fn();
  await render(
    <MistakesFlow
      store={seeded()}
      initialId={initialId}
      onClose={onClose}
      eventSink={{ append: e => events.push(...e) }}
    />,
  );
  return { events, onClose };
}

describe('«Mes erreurs»', () => {
  it('lists his errors with their French title, where, his line and his fix', async () => {
    const { events } = await open();
    expect(screen.getByTestId('errors-list')).toBeTruthy();
    expect(
      screen.getByText('Additionner les branches d’un même chemin'),
    ).toBeTruthy();
    expect(
      screen.getAllByText('Arbre de probabilité · Question 1').length,
    ).toBe(2);
    expect(screen.getAllByTestId('error-status-nouvelle')).toHaveLength(2);
    expect(events.map(e => e.t === 'error_review' && e.action)).toEqual([
      'list',
    ]);
  });

  it('a filter with nothing in it shows nothing; «Toutes» brings them back', async () => {
    const { events } = await open();
    await fireEvent.press(screen.getByTestId('errors-filter-reussie'));
    expect(screen.queryByTestId('error-card-mut.adds_along_path')).toBeNull();
    await fireEvent.press(screen.getByTestId('errors-filter-all'));
    expect(screen.getByTestId('error-card-mut.adds_along_path')).toBeTruthy();
    expect(
      events.flatMap(e =>
        e.t === 'error_review' && e.filter ? [e.filter] : [],
      ),
    ).toEqual(['reussie', 'all']);
  });

  it('«Revoir»: he taps the wrong part of his line; a miss first, then the rule', async () => {
    const { events } = await open();
    await fireEvent.press(
      screen.getByTestId('error-review-mut.adds_along_path'),
    );
    expect(
      screen.getByText('Touche ce qui est faux dans ta ligne.'),
    ).toBeTruthy();
    await fireEvent.press(screen.getByTestId('error-part-0'));
    expect(screen.getByTestId('error-tap-miss')).toBeTruthy();
    expect(screen.queryByTestId('error-rule')).toBeNull();
    await fireEvent.press(screen.getByTestId('error-part-1'));
    expect(screen.getByText('Oui, ici.')).toBeTruthy();
    expect(
      screen.getByText(
        'Sur un même chemin, on multiplie les branches. On additionne seulement des chemins différents.',
      ),
    ).toBeTruthy();
    expect(
      events.flatMap(e =>
        e.t === 'error_review' && e.action === 'tap' ? [e.correct] : [],
      ),
    ).toEqual([false, true]);
    await fireEvent.press(screen.getByTestId('error-to-list'));
    expect(screen.getByTestId('errors-list')).toBeTruthy();
  });

  it('two misses: the wrong part is shown, with the rule', async () => {
    await open('mut.adds_along_path');
    await fireEvent.press(screen.getByTestId('error-part-0'));
    await fireEvent.press(screen.getByTestId('error-part-2'));
    expect(screen.getByText('C’est ici.')).toBeTruthy();
    expect(screen.getByTestId('error-rule')).toBeTruthy();
  });

  it('a card he picked: the card and the rule, then «J’ai compris»', async () => {
    const { events } = await open('mut.multiplies_paths');
    expect(screen.getByText('Tu as choisi')).toBeTruthy();
    expect(screen.getByTestId('error-rule')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('error-understood'));
    expect(screen.getByTestId('error-to-list')).toBeTruthy();
    expect(events.map(e => e.t === 'error_review' && e.action)).toEqual([
      'open',
      'understood',
    ]);
  });

  it('no error yet: it says where they will come from', async () => {
    await render(
      <MistakesFlow
        store={memoryStore()}
        onClose={() => {}}
        eventSink={{ append: () => {} }}
      />,
    );
    expect(screen.getByTestId('errors-empty')).toBeTruthy();
  });

  it('back closes it', async () => {
    const { onClose } = await open();
    await fireEvent.press(screen.getByTestId('errors-back'));
    expect(onClose).toHaveBeenCalled();
  });
});
