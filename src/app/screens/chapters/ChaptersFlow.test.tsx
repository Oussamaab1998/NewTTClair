import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react-native';

import '../../../i18n';
import { AccountProvider } from '../../../account/AccountProvider';
import { fakeAccountService } from '../../../account/fakeService';
import { saveAccount } from '../../../account/state';
import { memoryStore } from '../../../storage/kv';
import { chapterList } from './chapters';
import { ChaptersFlow } from './ChaptersFlow';
import { saveStudentClass } from './studentClass';
import { emptyTrackForTest } from './emptyClass.testHelper';

const doneRecord = (...keys: string[]) => ({
  all: () =>
    Object.fromEntries(keys.map(k => [k, { firstDoneAt: 1, contentVersion: 'x' }])),
});

async function renderFlow(p: Partial<React.ComponentProps<typeof ChaptersFlow>> = {}) {
  const onOpen = jest.fn();
  const onBack = jest.fn();
  await render(
    <ChaptersFlow onOpen={onOpen} onBack={onBack} store={memoryStore()} {...p} />,
  );
  return { onOpen, onBack };
}

describe('chapter picker', () => {
  it('asks the class the first time, keeps it, then lists the chapters', async () => {
    const store = memoryStore();
    await renderFlow({ store });
    expect(screen.getByTestId('class-picker')).toBeOnTheScreen();
    expect(screen.getByTestId('class-next')).toBeDisabled();
    // 1ère has no section: ready at once.
    await fireEvent.press(screen.getByTestId('class-year-1s'));
    expect(screen.queryByTestId('class-section-mathematiques')).toBeNull();
    expect(screen.getByTestId('class-next')).toBeEnabled();
    // Bac needs its section.
    await fireEvent.press(screen.getByTestId('class-year-4s'));
    expect(screen.getByTestId('class-next')).toBeDisabled();
    await fireEvent.press(screen.getByTestId('class-section-sciences-experimentales'));
    await fireEvent.press(screen.getByTestId('class-next'));
    expect(screen.getByTestId('chapter-list')).toBeOnTheScreen();
    expect(store.getString('student.class.v1')).toBe(
      '{"year":"4s","section":"sciences-experimentales"}',
    );
    expect(screen.getByTestId('chapters-change-class')).toHaveTextContent(
      /Bac · Sciences expérimentales/,
    );
    expect(screen.getByTestId('tile-total')).toHaveTextContent(/17/);
    // Its chapters with an exercise, counted from the catalog (D128 adds more).
    const available = chapterList(
      { year: '4s', section: 'sciences-experimentales' },
      new Set(),
    )!.available.length;
    expect(screen.getByTestId('tile-available')).toHaveTextContent(
      new RegExp(`\\b${available}\\b`),
    );
  });

  it('chapters with exercises first; the others say «Bientôt»', async () => {
    const store = memoryStore();
    saveStudentClass(store, { year: '4s', section: 'sciences-experimentales' });
    await renderFlow({ store, doneRecord: doneRecord('bac2022c-sc-ex2/1') });
    const finite = screen.getByTestId('chapter-now-4s-se.probabilites-ensemble-fini');
    // 1 part done; the total grows as exercises join the chapter (D128).
    expect(finite).toHaveTextContent(/›1\/\d+$/);
    // A chapter with no exercise yet, found in the catalog (D128 fills them one by one).
    const empty = chapterList({ year: '4s', section: 'sciences-experimentales' }, new Set())!
      .groups.flatMap(g => g.rows)
      .find(r => r.exercises.length === 0);
    if (empty) {
      expect(screen.getByTestId(`chapter-row-${empty.chapter.id}`)).toHaveTextContent(/Bientôt/);
    }
    expect(
      screen.getByTestId('chapter-row-4s-se.variables-aleatoires'),
    ).not.toHaveTextContent(/Bientôt/);
  });

  it('a home domain card starts on that filter; «Tous» shows every domain', async () => {
    const store = memoryStore();
    saveStudentClass(store, { year: '4s', section: 'mathematiques' });
    await renderFlow({ store, domain: 'probability' });
    expect(screen.getByTestId('chapters-group-probability')).toBeOnTheScreen();
    expect(screen.queryByTestId('chapters-group-analysis')).toBeNull();
    await fireEvent.press(screen.getByTestId('chapters-filter-all'));
    expect(screen.getByTestId('chapters-group-analysis')).toBeOnTheScreen();
    expect(screen.getByTestId('chapters-group-arithmetic')).toBeOnTheScreen();
  });

  it('a chapter shows only its parts of an exercise and opens the next one', async () => {
    const store = memoryStore();
    saveStudentClass(store, { year: '4s', section: 'sciences-experimentales' });
    const { onOpen } = await renderFlow({
      store,
      doneRecord: doneRecord('bac2022c-sc-ex2/3a'),
    });
    await fireEvent.press(screen.getByTestId('chapter-now-4s-se.variables-aleatoires'));
    const card = screen.getByTestId('chapter-exercise-bac2022c-sc-ex2');
    expect(within(card).getByText('Seulement les questions de ce chapitre')).toBeOnTheScreen();
    // A bar and the question he is at, no question chips (owner, 2026-11-22).
    expect(within(card).queryByTestId(/^chapter-part-/)).toBeNull();
    expect(within(card).getByTestId('chapter-progress-bac2022c-sc-ex2')).toHaveTextContent(
      'Question 3.b',
    );
    expect(within(card).getByText(/Session de contrôle/)).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId('chapter-go-bac2022c-sc-ex2'));
    expect(onOpen).toHaveBeenLastCalledWith({ exerciseId: 'bac2022c-sc-ex2', partId: '3b' });
    await fireEvent.press(screen.getByTestId('chapter-back'));
    expect(screen.getByTestId('chapter-list')).toBeOnTheScreen();
  });

  it('a chapter without exercises says «Bientôt»', async () => {
    const store = memoryStore();
    saveStudentClass(store, { year: '4s', section: 'mathematiques' });
    await renderFlow({ store });
    await fireEvent.press(screen.getByTestId('chapter-row-4s-m.coniques'));
    expect(screen.getByTestId('chapter-soon')).toBeOnTheScreen();
  });

  // Every class has exercises now (D128): 2ème is emptied for this test only.
  it('a class with no exercises yet gets the honest card, not an empty list', async () => {
    const restore = emptyTrackForTest('2s-sc');
    try {
      const store = memoryStore();
      saveStudentClass(store, { year: '2s', section: 'sciences' });
      await renderFlow({ store });
      expect(screen.getByTestId('chapters-empty')).toBeOnTheScreen();
      expect(screen.getByTestId('chapters-change-class')).toHaveTextContent(/2ème/);
      expect(screen.getByTestId('chapter-row-2s-sc.calcul-dans-r')).toHaveTextContent(/Bientôt/);
    } finally {
      restore();
    }
  });

  it('«Changer» opens the picker on the current class; back keeps it', async () => {
    const store = memoryStore();
    saveStudentClass(store, { year: '3s', section: 'sciences-techniques' });
    const { onBack } = await renderFlow({ store });
    await fireEvent.press(screen.getByTestId('chapters-change-class'));
    expect(screen.getByTestId('class-year-3s')).toBeSelected();
    expect(screen.getByTestId('class-section-sciences-techniques')).toBeSelected();
    await fireEvent.press(screen.getByTestId('class-back'));
    expect(screen.getByTestId('chapter-list')).toBeOnTheScreen();
    expect(onBack).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByTestId('chapters-back'));
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it('the parent keeps the open chapter (a lesson comes back to it)', async () => {
    const store = memoryStore();
    saveStudentClass(store, { year: '4s', section: 'mathematiques' });
    const onChapter = jest.fn();
    await renderFlow({ store, chapterId: '4s-m.probabilites', onChapter });
    expect(screen.getByTestId('chapter-4s-m.probabilites')).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId('chapter-back'));
    expect(onChapter).toHaveBeenLastCalledWith(null);
  });

  it('with the lock on, a closed exercise shows its lock and still opens on tap (the guard is the parent\'s)', async () => {
    const store = memoryStore();
    saveStudentClass(store, { year: '4s', section: 'sciences-experimentales' });
    // The server's open list for his class holds one exercise of this chapter.
    saveAccount(store, {
      session: null,
      access: { plan: 'open', validUntil: null },
      open: { '4s:sciences-experimentales': ['bac2022c-sc-ex2'] },
    });
    const onOpen = jest.fn();
    await render(
      <AccountProvider
        service={fakeAccountService(memoryStore())}
        store={store}
        eventSink={{ append() {} }}
      >
        <ChaptersFlow
          onOpen={onOpen}
          onBack={() => {}}
          store={store}
          chapterId="4s-se.probabilites-ensemble-fini"
        />
      </AccountProvider>,
    );
    const locked = screen.getByTestId('chapter-exercise-bac2022p-sc-ex2');
    expect(
      within(locked).getByTestId('lock-bac2022p-sc-ex2'),
    ).toHaveTextContent('Verrouillé');
    expect(screen.queryByTestId('lock-bac2022c-sc-ex2')).toBeNull();
    await fireEvent.press(screen.getByTestId('chapter-go-bac2022p-sc-ex2'));
    expect(onOpen).toHaveBeenLastCalledWith(
      expect.objectContaining({ exerciseId: 'bac2022p-sc-ex2' }),
    );
  });

  it('a closed exercise\'s paper opens without a code; «Recommencer» only once started (owner, 2026-11-22)', async () => {
    const store = memoryStore();
    saveStudentClass(store, { year: '4s', section: 'sciences-experimentales' });
    saveAccount(store, {
      session: null,
      access: { plan: 'open', validUntil: null },
      open: { '4s:sciences-experimentales': ['bac2022c-sc-ex2'] },
    });
    const onPaper = jest.fn();
    await render(
      <AccountProvider
        service={fakeAccountService(memoryStore())}
        store={store}
        eventSink={{ append() {} }}
      >
        <ChaptersFlow
          onOpen={() => {}}
          onBack={() => {}}
          onPaper={onPaper}
          store={store}
          chapterId="4s-se.probabilites-ensemble-fini"
          eventStore={{ load: () => [], append() {} }}
          doneRecord={{
            ...doneRecord('bac2022c-sc-ex2/1'),
            clearExercise() {},
          }}
        />
      </AccountProvider>,
    );
    // Closed (no code) and never started: its paper still opens.
    await fireEvent.press(screen.getByTestId('chapter-paper-bac2022p-sc-ex2'));
    expect(onPaper).toHaveBeenLastCalledWith('bac2022p-sc-ex2');
    expect(screen.getByTestId('chapter-go-bac2022p-sc-ex2')).toHaveTextContent(
      'Commencer',
    );
    expect(screen.queryByTestId('chapter-reset-bac2022p-sc-ex2')).toBeNull();
    // Started (a part done): «Continuer…» and «Recommencer», which asks first.
    expect(screen.getByTestId('chapter-go-bac2022c-sc-ex2')).toHaveTextContent(
      /Continuer/,
    );
    await fireEvent.press(screen.getByTestId('chapter-reset-bac2022c-sc-ex2'));
    expect(screen.getByText('Recommencer cet exercice ? Ta progression sera effacée.')).toBeOnTheScreen();
  });

  it('without the lock (no provider): no lock tag', async () => {
    const store = memoryStore();
    saveStudentClass(store, { year: '4s', section: 'sciences-experimentales' });
    await renderFlow({ store, chapterId: '4s-se.probabilites-ensemble-fini' });
    expect(screen.queryByTestId('lock-bac2022p-sc-ex2')).toBeNull();
  });
});
