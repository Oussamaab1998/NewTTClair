import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';

import App from '../App';
import { defaultOpen } from '../src/account/state';
import { setDevTools } from '../src/app/devFlags';
import { CATALOG } from '../src/app/exercises';
import { chaptersOfExercise } from '../src/content/curriculum';

// The old lesson's screens are tested on the frozen ex4 0.1.0 (question A1):
// ex4 1.0.0 moved Partie A to the hybrid board (docs/EX2_EX4_UPGRADE_PROGRESS.md).
jest.mock('../src/content/exercises/bac2022c-ex4.json', () =>
  jest.requireActual('../src/content/fixtures/ex4.v010.json'),
);
jest.mock('../src/content/exercises/bac2022c-ex4.misconceptions.json', () =>
  jest.requireActual('../src/content/fixtures/ex4Misconceptions.v010.json'),
);

afterEach(() => act(() => setDevTools(false)));

test('hides the dev tools until a long press on the lesson title', async () => {
  await render(<App />);
  // First launch: the onboarding (class, two examples, the language of the
  // explanations), then the home.
  expect(screen.getByTestId('onboarding')).toBeOnTheScreen();
  await fireEvent.press(screen.getByTestId('class-year-4s'));
  await fireEvent.press(screen.getByTestId('class-section-mathematiques'));
  await fireEvent.press(screen.getByTestId('onboarding-next'));
  expect(screen.getByTestId('onboarding-map')).toBeOnTheScreen();
  await fireEvent.press(screen.getByTestId('onboarding-next'));
  expect(screen.getByTestId('onboarding-lines')).toBeOnTheScreen();
  await fireEvent.press(screen.getByTestId('onboarding-next'));
  expect(screen.getByTestId('onboarding-language-ar')).toBeOnTheScreen();
  await fireEvent.press(screen.getByTestId('onboarding-next'));
  // The home; a chapter card opens that chapter straight on its exercises
  // (the onboarding's class); back returns home. The exercise: one a guest
  // of this class can open (the app's default open list), Exercice 2 when
  // it is in it.
  const open = defaultOpen({ year: '4s', section: 'mathematiques' }, CATALOG);
  const exerciseId = open.find(id => id === 'bac2022c-ex2') ?? open[0]!;
  const chapterId = chaptersOfExercise(exerciseId)[0]!.id;
  expect(screen.getByTestId('home-screen')).toBeOnTheScreen();
  await fireEvent.press(screen.getByTestId(`home-chapter-${chapterId}`));
  expect(screen.getByTestId(`chapter-${chapterId}`)).toBeOnTheScreen();
  await fireEvent.press(screen.getByTestId('chapter-back'));
  expect(screen.getByTestId('home-screen')).toBeOnTheScreen();
  // Again, then an exercise of the chapter.
  await fireEvent.press(screen.getByTestId(`home-chapter-${chapterId}`));
  await fireEvent.press(screen.getByTestId(`chapter-go-${exerciseId}`));
  expect(screen.getByTestId('lesson-screen')).toBeOnTheScreen();
  expect(screen.queryByTestId('tab-demo')).toBeNull();
  expect(screen.queryByTestId('toggle-events')).toBeNull();
  expect(screen.queryByTestId('part-A1')).toBeNull();

  await fireEvent(screen.getByTestId('lesson-title'), 'longPress');
  expect(screen.getByTestId('part-A1')).toBeOnTheScreen();
  expect(screen.getByTestId('toggle-events')).toBeOnTheScreen();
  await fireEvent.press(screen.getByTestId('tab-demo'));
  expect(screen.getByTestId('lesson-ui-demo')).toBeOnTheScreen();
  await fireEvent.press(screen.getByTestId('tab-proba'));
  expect(screen.getByTestId('probability-demo')).toBeOnTheScreen();
  // The intentional fallback test case, labelled as such.
  expect(screen.getAllByTestId('component-fallback')).toHaveLength(1);
  expect(
    screen.getByText('fallback test (intentional: k = 9 > 5 balls)'),
  ).toBeOnTheScreen();
  await fireEvent.press(screen.getByTestId('tab-bidi'));
  expect(screen.getByTestId('bidi-test-screen')).toBeOnTheScreen();
  // One long walk through the whole app (home, class, chapters, lesson, demo
  // tabs): ~4 s alone, 17-19 s under a parallel full run.
}, 30_000);
