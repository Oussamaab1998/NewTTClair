/** The push sheet over the home (mockup A, docs/PUSH_PLAN.md §4). */
import '../../../i18n';

import { fireEvent, render, screen } from '@testing-library/react-native';
import React, { useEffect, useState } from 'react';
import { Pressable, Text } from 'react-native';

import type { NativePush, PushPermission } from '../../../push/native';
import { createPush, type PushEvent } from '../../../push/push';
import { memoryStore } from '../../../storage/kv';
import { saveStudentClass } from '../chapters/studentClass';
import { MainTabs } from '../tabs/MainTabs';

/** A stand-in for the home: «open» starts a lesson, «back» ends it. */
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

async function setup(answer: PushPermission = 'granted') {
  const state = { perm: 'undetermined' as PushPermission, asked: 0, finished: 0 };
  const native: NativePush = {
    platform: 'ios',
    permission: async () => state.perm,
    requestPermission: async () => {
      state.asked += 1;
      state.perm = answer;
      return answer;
    },
    token: async () => 'fcm-token-000000000000000001',
    onTokenRefresh: () => () => {},
    initialTap: async () => null,
    onTap: () => () => {},
  };
  const events: PushEvent[] = [];
  const push = createPush({
    native,
    kv: memoryStore(),
    rpc: async () => true,
    userId: () => 'user-1',
    classKey: () => '4s:mathematiques',
    now: () => 1_000_000,
    note: e => events.push(e),
  });
  const store = memoryStore();
  saveStudentClass(store, { year: '4s', section: 'mathematiques' });
  await render(
    <MainTabs
      store={store}
      home={onAtHome => <FakeHome onAtHome={onAtHome} />}
      push={() => push}
      finished={() => state.finished}
    />,
  );
  const lessonDone = async () => {
    await fireEvent.press(screen.getByTestId('fake-open'));
    state.finished += 1;
    await fireEvent.press(screen.getByTestId('fake-back'));
  };
  const actions = () => events.map(e => ('action' in e ? e.action : e.t));
  return { state, lessonDone, actions };
}

const sheet = () => screen.queryByTestId('push-ask-yes');

it('not before a finished exercise; after it, «Oui» asks the phone', async () => {
  const s = await setup();
  expect(sheet()).toBeNull();
  await s.lessonDone();
  expect(await screen.findByText('Je te préviens quand il y a du nouveau ?')).toBeTruthy();
  expect(screen.getByText('✓ Premier exercice fini')).toBeTruthy();
  await fireEvent.press(screen.getByTestId('push-ask-yes'));
  expect(sheet()).toBeNull();
  expect(s.state.asked).toBe(1);
  expect(s.actions()).toEqual(['offer', 'asked', 'answered']);
  // Answered: never again.
  await s.lessonDone();
  expect(sheet()).toBeNull();
});

it('«Plus tard» closes it without the phone question', async () => {
  const s = await setup();
  await s.lessonDone();
  await screen.findByTestId('push-ask-later');
  await fireEvent.press(screen.getByTestId('push-ask-later'));
  expect(sheet()).toBeNull();
  expect(s.state.asked).toBe(0);
  expect(s.actions()).toEqual(['offer', 'later']);
  // Not again the same week.
  await s.lessonDone();
  expect(sheet()).toBeNull();
});
