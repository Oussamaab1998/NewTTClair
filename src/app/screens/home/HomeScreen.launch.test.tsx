/**
 * Launch time (docs/PERFORMANCE.md): the home is the first screen, and it
 * shows every exercise from its summary, without loading one. Loading
 * checks the whole exercise; doing it for all of them held the first frame
 * back. Its own file: no other test has loaded the catalog's exercises yet.
 */
import React from 'react';
import { render, screen } from '@testing-library/react-native';

import '../../../i18n';
import * as loader from '../../../content/loader';
import { memoryStore } from '../../../storage/kv';
import { HomeScreen } from './HomeScreen';

it('the home renders without loading an exercise', async () => {
  const load = jest.spyOn(loader, 'loadExercise');
  await render(
    <HomeScreen
      onOpen={jest.fn()}
      onPaper={jest.fn()}
      onList={jest.fn()}
      eventStore={{ load: () => [] }}
      doneRecord={{ all: () => ({}) }}
      store={memoryStore()}
    />,
  );
  expect(screen.getByTestId('home-hero-start')).toBeOnTheScreen();
  expect(screen.getByTestId('home-hero-title')).toHaveTextContent(
    'Probabilités',
  );
  expect(load).not.toHaveBeenCalled();
});
