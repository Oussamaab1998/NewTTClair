/** A tapped notification opens its target in LessonScreen (docs/PUSH_PLAN.md §4). */
import '../../i18n';

import { render, screen } from '@testing-library/react-native';
import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import type { PushTap } from '../../push/data';
import { appStore } from '../../storage/appStore';
import {
  saveStudentClass,
  STUDENT_CLASS_KEY,
} from './chapters/studentClass';
import { LessonScreen } from './LessonScreen';
import { markOnboarded, ONBOARDING_KEY } from './onboarding/onboardingState';

const NOW = new Date(2026, 10, 19, 10).getTime();
const NID = '7b0f5c1e-2d4a-4c8e-9f3b-1a2b3c4d5e6f';

beforeEach(() => {
  markOnboarded(appStore(), NOW);
  saveStudentClass(appStore(), { year: '4s', section: 'mathematiques' });
});
afterEach(() => {
  appStore().remove(ONBOARDING_KEY);
  appStore().remove(STUDENT_CLASS_KEY);
});

const screenWith = (tap: PushTap | null, key: number) => (
  <GestureHandlerRootView>
    <LessonScreen home pushRequest={tap ? { tap, key } : null} />
  </GestureHandlerRootView>
);

it('a chapter push opens the chapter; a home push brings the home back', async () => {
  const { rerender } = await render(screenWith(null, 0));
  const card = screen.getAllByTestId(/^home-chapter-/)[0]!;
  const chapterId = String(card.props.testID).replace('home-chapter-', '');

  await rerender(
    screenWith({ notificationId: NID, target: 'chapter', targetId: chapterId }, 1),
  );
  expect(screen.queryByTestId('home-screen')).toBeNull();
  expect(screen.getByTestId('chapter-back')).toBeTruthy();

  await rerender(screenWith({ notificationId: NID, target: 'home', targetId: null }, 2));
  expect(screen.getByTestId('home-screen')).toBeTruthy();
});

it('an unknown chapter opens the home', async () => {
  const { rerender } = await render(screenWith(null, 0));
  await rerender(
    screenWith({ notificationId: NID, target: 'chapter', targetId: 'no-such-chapter' }, 1),
  );
  expect(screen.getByTestId('home-screen')).toBeTruthy();
});
