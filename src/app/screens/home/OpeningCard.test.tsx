/**
 * Openings (docs/ADMIN_DASHBOARD_PLAN.md §2b) on screen: the home's card
 * «Ouvert pour toi … Commencer» and the «Ouvert · encore N jours» tag that
 * takes the lock's place, in French, words and not a colour alone.
 */
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import '../../../i18n';
import i18n from '../../../i18n';
import { AccountProvider } from '../../../account/AccountProvider';
import { fakeAccountService } from '../../../account/fakeService';
import type { Opening } from '../../../account/openings';
import { memoryStore } from '../../../storage/kv';
import { saveStudentClass } from '../chapters/studentClass';
import { OpeningTag } from '../OpeningTag';
import { cardTarget, OpeningCard } from './OpeningCard';

beforeAll(() => i18n.changeLanguage('fr'));

const H = 3_600_000;

function opening(over: Partial<Opening> = {}): Opening {
  const now = Date.now();
  return {
    id: 'o1',
    what: 'chapter',
    chapterId: '4s-m.fonction-logarithme',
    exercises: ['4s-m-ln-ex1'],
    title: 'Logarithme népérien',
    card: true,
    startsAt: now - H,
    endsAt: now + 50 * H,
    ...over,
  };
}

async function show(list: Opening[]) {
  const store = memoryStore();
  const cls = { year: '4s', section: 'mathematiques' } as const;
  saveStudentClass(store, cls);
  const onList = jest.fn();
  await render(
    <AccountProvider
      service={{ ...fakeAccountService(store), openings: async () => list }}
      store={store}
    >
      <OpeningCard cls={cls} onList={onList} />
      <OpeningTag exerciseId="4s-m-ln-ex1" title="Logarithme népérien" testID="tag" />
    </AccountProvider>,
  );
  return { onList };
}

describe('openings on screen', () => {
  it('the card says until when and «Commencer» opens its chapter; the tag counts the days', async () => {
    const { onList } = await show([opening()]);
    expect(await screen.findByText('Ouvert pour toi')).toBeOnTheScreen();
    expect(screen.getByText('Logarithme népérien')).toBeOnTheScreen();
    expect(screen.getByText(/^Gratuit jusqu’au /)).toBeOnTheScreen();
    // 50 hours from now: 3 or 4 calendar days, today included.
    expect(screen.getByTestId('tag')).toHaveTextContent(
      /^Ouvert · encore [34] jours$/,
    );
    await fireEvent.press(screen.getByTestId('home-opening-start'));
    expect(onList).toHaveBeenCalledWith({
      kind: 'chapter',
      chapterId: '4s-m.fonction-logarithme',
    });
  });

  it('no card when the owner said no card, nothing after its end', async () => {
    await show([
      opening({ card: false }),
      opening({ id: 'old', startsAt: Date.now() - 9 * H, endsAt: Date.now() - H }),
    ]);
    expect(await screen.findByTestId('tag')).toBeOnTheScreen();
    expect(screen.queryByTestId('home-opening')).toBeNull();
  });

  it('«Commencer»: an exercise goes to its chapter in his class, the whole app to the list', () => {
    const ex = cardTarget(
      opening({ what: 'exercise', chapterId: null, exercises: ['4s-m-ln-ex1'] }),
      '4s-m',
    );
    expect(ex).toEqual({ kind: 'chapter', chapterId: expect.stringMatching(/^4s-m\./) });
    expect(
      cardTarget(opening({ what: 'all', chapterId: null, exercises: [] }), '4s-m'),
    ).toEqual({ kind: 'all' });
  });
});
