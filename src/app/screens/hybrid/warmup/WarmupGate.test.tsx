/**
 * The warm-up gate: an explanation of what we check and why, then the
 * exercise's own questions once before the exercise (a progress bar and the
 * topic of each), «ما نعرفش» and skip, no mark on any answer, the general
 * sentence at the end, then the lesson; the second time the lesson opens at
 * once.
 */
import React from 'react';
import { Text } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';

import '../../../../i18n';
import i18n from '../../../../i18n';
import { loadProfile } from '../../../../ai/profile/profile';
import { CATALOG } from '../../../exercises';
import type { Rich } from '../../../../content/schema';
import { saveProfile, emptyProfile } from '../../../../ai/profile/profile';
import { setWarmupKind } from '../../../../ai/profile/kinds';
import type { Event } from '../../../../telemetry/events';
import { memoryStore, type KeyValueStore } from '../../../../storage/kv';
import { WarmupGate } from './WarmupGate';

beforeAll(() => i18n.changeLanguage('ar-TN'));

const ex2 = CATALOG.find(e => e.id === 'bac2022c-ex2')!;
const loaded = ex2.result.ok ? ex2.result.loaded : null;

/** A student who already answered «Quand tu bloques…» (D125). */
function answered(): KeyValueStore {
  const store = memoryStore();
  saveProfile(store, setWarmupKind(emptyProfile(0), 'unsure'));
  return store;
}

function gate(store = answered(), events?: Event[]) {
  return (
    <WarmupGate
      exerciseId="bac2022c-ex2"
      warmup={loaded!.exercise.warmup}
      title={loaded!.exercise.title as Rich}
      onBack={jest.fn()}
      store={store}
      {...(events && { eventSink: { append: e => events.push(...e) } })}
    >
      <Text testID="lesson">lesson</Text>
    </WarmupGate>
  );
}

async function begin(store = answered()) {
  await render(gate(store));
  await fireEvent.press(screen.getByTestId('warmup-begin'));
}

describe('the warm-up gate', () => {
  it('explains first: why, and what it checks for this exercise', async () => {
    await render(gate());
    expect(screen.getByTestId('warmup-screen')).toBeOnTheScreen();
    expect(screen.getByTestId('warmup-intro')).toBeOnTheScreen();
    expect(
      screen.getByText('نحبّو نعرفو مستواك في الحاجات اللي يحتاجها هالتمرين.'),
    ).toBeOnTheScreen();
    for (const topic of [
      'dénombrement',
      'événement contraire',
      'produit nul',
      'espérance',
    ]) {
      expect(screen.getByText(topic)).toBeOnTheScreen();
    }
    expect(screen.queryByTestId('warmup-q-w_pairs')).toBeNull();
    expect(screen.queryByTestId('warmup-progress')).toBeNull();
    expect(screen.queryByTestId('lesson')).toBeNull();
  });

  it('«نبداو التسخين» opens the first question, with its topic and the progress', async () => {
    await begin();
    expect(screen.queryByTestId('warmup-intro')).toBeNull();
    expect(screen.getByTestId('warmup-q-w_pairs')).toBeOnTheScreen();
    expect(screen.getByTestId('warmup-topic-w_pairs')).toHaveTextContent(
      /dénombrement/,
    );
    expect(screen.getByLabelText('Question 1 sur 4')).toBeOnTheScreen();
    expect(screen.getByText('1 / 4')).toBeOnTheScreen();
  });

  it('«ما نعرفش» moves on to the easier question, with no mark', async () => {
    await begin();
    await fireEvent.press(screen.getByTestId('warmup-dont-know'));
    expect(screen.getByTestId('warmup-q-w_list')).toBeOnTheScreen();
    expect(screen.getByText('2 / 5')).toBeOnTheScreen();
  });

  it('skip ends it with the general sentence, then the lesson; seen once', async () => {
    const store = answered();
    await begin(store);
    await fireEvent.press(screen.getByTestId('warmup-dont-know'));
    await fireEvent.press(screen.getByTestId('warmup-skip'));
    expect(screen.getByTestId('warmup-done-text')).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId('warmup-start'));
    expect(screen.getByTestId('lesson')).toBeOnTheScreen();
    const p = loadProfile(store);
    expect(p?.warmups?.['bac2022c-ex2']?.answers[0]).toMatchObject({
      id: 'w_pairs',
      verdict: 'dont_know',
    });
    await render(gate(store));
    expect(screen.getByTestId('lesson')).toBeOnTheScreen();
    expect(screen.queryByTestId('warmup-screen')).toBeNull();
  });

  it('its decision data: each answer\'s verdict, never what he wrote, then the end (EVENTS_PLAN §5.2)', async () => {
    const store = answered();
    const events: Event[] = [];
    await render(gate(store, events));
    await fireEvent.press(screen.getByTestId('warmup-begin'));
    await fireEvent.press(screen.getByTestId('warmup-dont-know'));
    await fireEvent.press(screen.getByTestId('warmup-skip'));
    await fireEvent.press(screen.getByTestId('warmup-start'));
    const answers = loadProfile(store)!.warmups!['bac2022c-ex2']!.answers;
    const warm = events.filter(e => e.t === 'warmup');
    expect(warm.map(e => [e.stepId, e.action, e.verdict, e.asked])).toEqual([
      ...answers.map(a => [a.id, 'answered', a.verdict, undefined]),
      ['end', 'done', undefined, answers.filter(a => a.verdict !== 'skipped').length],
    ]);
    expect(warm[0]).toMatchObject({
      exerciseId: 'bac2022c-ex2',
      questionId: 'warmup',
      stepId: 'w_pairs',
      verdict: 'dont_know',
    });
    expect(new Set(warm.map(e => e.sessionId)).size).toBe(1);
  });

  it('skip on the explanation goes straight to the lesson, nothing asked', async () => {
    const store = answered();
    await render(gate(store));
    await fireEvent.press(screen.getByTestId('warmup-skip-all'));
    expect(screen.getByTestId('lesson')).toBeOnTheScreen();
    expect(
      loadProfile(store)?.warmups?.['bac2022c-ex2']?.answers.map(
        a => a.verdict,
      ),
    ).toEqual(['skipped', 'skipped', 'skipped', 'skipped']);
  });

  it('a pick question shows its cards', async () => {
    await begin();
    await fireEvent.press(screen.getByTestId('warmup-dont-know'));
    await fireEvent.press(screen.getByTestId('warmup-dont-know'));
    await fireEvent.press(screen.getByTestId('warmup-dont-know'));
    await fireEvent.press(screen.getByTestId('warmup-dont-know'));
    expect(screen.getByTestId('warmup-q-w_zero')).toBeOnTheScreen();
    expect(screen.getByTestId('warmup-cards')).toBeOnTheScreen();
  });

  it('the first warm-up he meets asks once what helps him (D125)', async () => {
    const store = memoryStore();
    const events: Event[] = [];
    await render(gate(store, events));
    expect(screen.getByTestId('warmup-kind')).toBeOnTheScreen();
    expect(
      screen.getByText(
        "Quand tu bloques en maths, qu'est-ce qui t'aide le plus ?",
      ),
    ).toBeOnTheScreen();
    expect(screen.queryByTestId('warmup-screen')).toBeNull();
    await fireEvent.press(screen.getByTestId('warmup-kind-example'));
    // Then the exercise's own warm-up.
    expect(screen.getByTestId('warmup-intro')).toBeOnTheScreen();
    expect(loadProfile(store)?.explain?.warmup).toBe('example');
    expect(
      events.map(e => (e.t === 'explain_pref' ? [e.source, e.choice] : null)),
    ).toEqual([['warmup', 'example']]);
    // Never asked again.
    await render(gate(store));
    expect(screen.queryByTestId('warmup-kind')).toBeNull();
    expect(screen.getByTestId('warmup-intro')).toBeOnTheScreen();
  });

  it('«Je ne sais pas encore» counts as asked', async () => {
    const store = memoryStore();
    await render(gate(store));
    await fireEvent.press(screen.getByTestId('warmup-kind-unsure'));
    expect(loadProfile(store)?.explain?.warmup).toBe('unsure');
    expect(screen.getByTestId('warmup-intro')).toBeOnTheScreen();
  });
});
