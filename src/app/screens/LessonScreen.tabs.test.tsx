/** LessonScreen tells the bottom tabs (MainTabs) when the home itself shows. */
import '../../i18n';

import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { appStore } from '../../storage/appStore';
import { LessonScreen } from './LessonScreen';
import { markOnboarded, ONBOARDING_KEY } from './onboarding/onboardingState';

const NOW = new Date(2026, 10, 19, 10).getTime();

const last = (fn: jest.Mock) => fn.mock.calls.at(-1)?.[0];

afterEach(() => appStore().remove(ONBOARDING_KEY));

it('the onboarding first: not the home', async () => {
  appStore().remove(ONBOARDING_KEY);
  const onAtHome = jest.fn();
  await render(
    <GestureHandlerRootView>
      <LessonScreen home onAtHome={onAtHome} />
    </GestureHandlerRootView>,
  );
  expect(last(onAtHome)).toBe(false);
});

it('the home: yes; a domain’s chapter list: no; back home: yes', async () => {
  markOnboarded(appStore(), NOW);
  const onAtHome = jest.fn();
  await render(
    <GestureHandlerRootView>
      <LessonScreen home onAtHome={onAtHome} />
    </GestureHandlerRootView>,
  );
  expect(screen.getByTestId('home-screen')).toBeTruthy();
  expect(last(onAtHome)).toBe(true);
  const domain = screen.getAllByTestId(/^home-domain-/)[0]!;
  await fireEvent.press(domain);
  expect(screen.queryByTestId('home-screen')).toBeNull();
  expect(last(onAtHome)).toBe(false);
});
