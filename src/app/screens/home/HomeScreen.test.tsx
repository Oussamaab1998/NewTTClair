/**
 * The home screen, all in French: a new student gets «Bienvenue» and one
 * suggested exercise (its warm-up first); a returning one gets «Reprends là
 * où tu en étais» at the question he was on. No effort counts and no
 * exam-session cards (owner, 2026-11-19). The domain cards open the chapters;
 * the sheet opens the exam paper.
 */
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import '../../../i18n';
import i18n from '../../../i18n';
import { CATALOG, summaryOf } from '../../exercises';
import { partKey } from '../../../state/doneParts';
import { memoryStore } from '../../../storage/kv';
import { HomeScreen } from './HomeScreen';
import { saveStudentClass } from '../chapters/studentClass';

beforeAll(() => i18n.changeLanguage('ar-TN'));

const NOW = new Date(2026, 10, 19, 10).getTime();

function home(over: Partial<React.ComponentProps<typeof HomeScreen>> = {}) {
  const onOpen = jest.fn();
  const onPaper = jest.fn();
  const onList = jest.fn();
  const el = (
    <HomeScreen
      onOpen={onOpen}
      onPaper={onPaper}
      onList={onList}
      eventStore={{ load: () => [] }}
      doneRecord={{ all: () => ({}) }}
      store={memoryStore()}
      {...over}
    />
  );
  return { el, onOpen, onPaper, onList };
}

describe('the home screen', () => {
  it('a new student: welcome, one suggested exercise with its warm-up, in French', async () => {
    const h = home();
    await render(h.el);
    expect(screen.getByText('Bienvenue')).toBeOnTheScreen();
    expect(screen.getByTestId('home-hero-start')).toBeOnTheScreen();
    expect(screen.getByText('Pour commencer')).toBeOnTheScreen();
    // Its French name, never the Arabic title.
    expect(screen.getByTestId('home-hero-title')).toHaveTextContent(
      'Probabilités',
    );
    expect(
      screen.getByText(
        "Avant l'exercice, quelques petites questions pour savoir par où commencer avec toi.",
      ),
    ).toBeOnTheScreen();
    expect(
      screen.getByText('Contrôle 2022 · Maths · Exercice 2'),
    ).toBeOnTheScreen();
    expect(screen.getByText('Commencer')).toBeOnTheScreen();
    // No class picked yet: the bac Maths.
    expect(screen.getByTestId('home-class')).toHaveTextContent(
      'Bac · Mathématiques',
    );
    await fireEvent.press(screen.getByTestId('home-start'));
    expect(h.onOpen).toHaveBeenCalledWith({
      exerciseId: 'bac2022c-ex2',
      partId: '1a',
    });
  });

  it('a returning student: «Reprends là où tu en étais» at his question', async () => {
    const store = memoryStore();
    const h = home({
      store,
      doneRecord: {
        all: () => ({
          [partKey('bac2022c-ex2', '1a')]: {
            firstDoneAt: NOW,
            contentVersion: 'x',
          },
        }),
      },
    });
    await render(h.el);
    expect(screen.getByText('Bonjour')).toBeOnTheScreen();
    expect(screen.getByTestId('home-hero-resume')).toBeOnTheScreen();
    expect(screen.getByText('Reprends là où tu en étais')).toBeOnTheScreen();
    expect(
      screen.getByText('Contrôle 2022 · Maths · Exercice 2 · Question 1.b'),
    ).toBeOnTheScreen();
    expect(
      screen.getByLabelText('1 sur 6 questions terminées'),
    ).toBeOnTheScreen();
    expect(screen.getByText('Continuer')).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId('home-resume'));
    expect(h.onOpen).toHaveBeenCalledWith({
      exerciseId: 'bac2022c-ex2',
      partId: '1b',
    });
    await fireEvent.press(screen.getByTestId('home-paper'));
    expect(h.onPaper).toHaveBeenCalledWith('bac2022c-ex2');
  });

  it('the domains open their chapters; the empty ones are «Bientôt»; no counts, no session cards', async () => {
    const h = home();
    await render(h.el);
    // Counted from the app's exercises (a new one changes the number, not the test).
    const probability = CATALOG.filter(e => {
      const s = summaryOf(e);
      return s.ok && s.subject === 'probability';
    }).length;
    expect(screen.getByTestId('home-domain-probability')).toHaveTextContent(
      new RegExp(`Probabilités${probability} exercicesDénombrement, lois`),
    );
    expect(screen.getByTestId('home-soon-sequences')).toHaveTextContent(
      /SuitesBientôt/,
    );
    expect(screen.getByText('Chapitres')).toBeOnTheScreen();
    expect(screen.queryByTestId('home-stats')).toBeNull();
    expect(screen.queryByTestId('home-session-bac2022p')).toBeNull();
    expect(screen.queryByText('Sujets du bac')).toBeNull();
    await fireEvent.press(screen.getByTestId('home-domain-analysis'));
    expect(h.onList).toHaveBeenCalledWith({
      kind: 'domain',
      domain: 'analysis',
    });
  });

  it('reads his class from the class picker: its line and its first suggestion', async () => {
    const store = memoryStore();
    saveStudentClass(store, { year: '4s', section: 'sciences-experimentales' });
    const h = home({ store });
    await render(h.el);
    expect(screen.getByTestId('home-class')).toHaveTextContent(
      'Bac · Sciences expérimentales',
    );
    expect(
      screen.getByText('Contrôle 2022 · Sc. exp. · Exercice 2'),
    ).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId('home-start'));
    expect(h.onOpen).toHaveBeenCalledWith({
      exerciseId: 'bac2022c-sc-ex2',
      partId: '1',
    });
  });

  it('a class with no exercise yet (1ère): «Les exercices de ta classe arrivent», the bac ones one link away', async () => {
    const store = memoryStore();
    saveStudentClass(store, { year: '1s', section: null });
    const h = home({ store });
    await render(h.el);
    expect(screen.getByTestId('home-class')).toHaveTextContent('1ère année');
    expect(screen.getByTestId('home-hero-soon')).toHaveTextContent(
      /Les exercices de ta classe arrivent/,
    );
    expect(screen.queryByTestId('home-start')).toBeNull();
    await fireEvent.press(screen.getByTestId('home-see-bac'));
    expect(h.onList).toHaveBeenCalledWith({ kind: 'all' });
  });
});
