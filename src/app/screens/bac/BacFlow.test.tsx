import '../../../i18n';

import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import { memoryStore, type KeyValueStore } from '../../../storage/kv';
import type { Event } from '../../../telemetry/events';
import { BacFlow, LAST_PAPER_KEY, NOTIFY_KEY } from './BacFlow';

const NO_EVENTS = { load: () => [] as Event[] };
const NO_DONE = { all: () => ({}) };

async function open(
  opts: { store?: KeyValueStore; section?: 'mathematiques' | 'sciences-experimentales' } = {},
) {
  const store = opts.store ?? memoryStore();
  const events: Event[] = [];
  const onOpenExercise = jest.fn();
  const onAtRoot = jest.fn();
  await render(
    <BacFlow
      section={opts.section ?? 'mathematiques'}
      store={store}
      eventStore={NO_EVENTS}
      doneRecord={NO_DONE}
      eventSink={{ append: e => events.push(...e) }}
      onOpenExercise={onOpenExercise}
      onAtRoot={onAtRoot}
    />,
  );
  return { store, events, onOpenExercise, onAtRoot };
}

const actions = (events: Event[]) =>
  events.flatMap(e => (e.t === 'bac' ? [`${e.action}:${e.stepId}`] : []));

describe('the «Bac» tab', () => {
  it('opens on the newest paper the first time: its header and its 4 exercises', async () => {
    const { events, onAtRoot } = await open();
    expect(screen.getByTestId('bac-paper-2026-principale')).toBeTruthy();
    expect(screen.getByText('Session principale 2026')).toBeTruthy();
    expect(screen.getByText('Durée : 4 h · Coefficient : 4')).toBeTruthy();
    expect(screen.getByText('Exercice 1 · 5,5 points')).toBeTruthy();
    // Exercise 4 (bac2026p-ex4, bac Maths wave 1) is built; the other three are not yet.
    expect(screen.getAllByText('Bientôt')).toHaveLength(3);
    expect(screen.getAllByText('Commencer')).toHaveLength(1);
    expect(actions(events)).toEqual(['paper:2026-principale']);
    expect(onAtRoot).toHaveBeenLastCalledWith(true);
  });

  it('opens on the paper he worked on last', async () => {
    const store = memoryStore();
    store.set(LAST_PAPER_KEY, '2022-controle');
    await open({ store });
    expect(screen.getByTestId('bac-paper-2022-controle')).toBeTruthy();
    expect(screen.getAllByText('Commencer')).toHaveLength(2);
  });

  it('« Tous les sujets » by year, by chapter; a built exercise opens in the lesson', async () => {
    const { store, events, onOpenExercise } = await open();
    await fireEvent.press(screen.getByTestId('bac-all'));
    expect(screen.getByTestId('bac-all-screen')).toBeTruthy();
    expect(screen.getByTestId('bac-session-2018-controle')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('bac-mode-chapter'));
    await fireEvent.press(screen.getByTestId('bac-chapter-4s-m.probabilites'));
    expect(screen.getByTestId('bac-chapter-screen-4s-m.probabilites')).toBeTruthy();
    await fireEvent.press(
      screen.getByTestId('bac-chapter-exercise-2022-controle-2'),
    );
    expect(onOpenExercise).toHaveBeenCalledWith('bac2022c-ex2');
    expect(store.getString(LAST_PAPER_KEY)).toBe('2022-controle');
    expect(events.filter(e => e.t === 'bac').map(e => e.t === 'bac' && e.action)).toEqual([
      'paper',
      'all',
      'view',
      'chapter',
      'exercise',
    ]);
  });

  it('an exercise not built yet: its wording, « Bientôt dans MathClair », « Me prévenir »', async () => {
    const { store, events } = await open();
    await fireEvent.press(screen.getByTestId('bac-exercise-3'));
    expect(screen.getByTestId('bac-soon-2026-principale-3')).toBeTruthy();
    expect(screen.getByText('Bientôt dans MathClair')).toBeTruthy();
    expect(screen.getByTestId('bac-soon-wording')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('bac-notify'));
    expect(screen.getByTestId('bac-notified')).toBeTruthy();
    expect(store.getString(NOTIFY_KEY)).toBe('["2026-principale/3"]');
    expect(actions(events).slice(-2)).toEqual([
      'soon:2026-principale',
      'notify:2026-principale',
    ]);
    await fireEvent.press(screen.getByTestId('bac-soon-back'));
    expect(screen.getByTestId('bac-paper-2026-principale')).toBeTruthy();
  });

  it('« Voir le sujet »: the whole wording, then back to the paper', async () => {
    await open();
    await fireEvent.press(screen.getByTestId('bac-wording'));
    expect(screen.getByTestId('bac-wording-2026-principale')).toBeTruthy();
    expect(screen.getByText('Exercice 4 · 6,5 points')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('bac-wording-back'));
    expect(screen.getByTestId('bac-paper-2026-principale')).toBeTruthy();
  });

  it('a section without papers says « Bientôt », and can show the Maths papers', async () => {
    await open({ section: 'sciences-experimentales' });
    expect(screen.getByTestId('bac-other-section')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('bac-see-maths'));
    expect(screen.getByTestId('bac-all-screen')).toBeTruthy();
  });
});
