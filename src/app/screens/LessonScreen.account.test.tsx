/**
 * The account's lock in the app (D95, docs/ACCOUNTS_PLAN.md), with its
 * provider on as App has it in debug builds: the home's access strip and
 * profile button, a locked card's tag and the guard that opens the code
 * screen instead of the lesson, the onboarding's «Se connecter». The account
 * screens are another file's: a stand-in shows which one opened.
 */
import React from 'react';
import {
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import '../../i18n';
import i18n from '../../i18n';
import { AccountProvider } from '../../account/AccountProvider';
import { fakeAccountService } from '../../account/fakeService';
import { ACCOUNT_KEY, guestState, saveAccount } from '../../account/state';
import { createDoneRecord } from '../../state/doneParts';
import { appStore } from '../../storage/appStore';
import { memoryStore } from '../../storage/kv';
import { createKvEventStore } from '../../telemetry/eventStore';
import { fixedClock } from '../../telemetry/log';
import { CATALOG } from '../exercises';
import { saveStudentClass, STUDENT_CLASS_KEY } from './chapters/studentClass';
import { LessonScreen } from './LessonScreen';
import {
  isOnboarded,
  markOnboarded,
  ONBOARDING_KEY,
} from './onboarding/onboardingState';

// The old lesson's screens are tested on the frozen ex2 0.5.0 (ex2 1.0.0
// moved to the hybrid board, docs/EX2_EX4_UPGRADE_PROGRESS.md).
jest.mock('../../content/exercises/bac2022c-ex2.json', () =>
  jest.requireActual('../../content/fixtures/ex2.v050.json'),
);
jest.mock('../../content/exercises/bac2022c-ex2.misconceptions.json', () =>
  jest.requireActual('../../content/fixtures/ex2Misconceptions.v050.json'),
);
// A stand-in for the account screens: which one opened, and its callbacks.
jest.mock('./account/AccountFlow', () => {
  const R = require('react');
  const { Pressable, Text, View } = require('react-native');
  const button = (testID: string, onPress?: () => void) =>
    R.createElement(Pressable, {
      testID,
      onPress,
      accessibilityRole: 'button',
    });
  return {
    AccountFlow: (p: {
      initial: string;
      exerciseId?: string | null;
      onClose: () => void;
      onOpenExercise?: (id: string) => void;
      onErrors?: () => void;
      onChangeClass?: () => void;
      onSignedIn?: () => void;
    }) =>
      R.createElement(
        View,
        { testID: 'account-flow' },
        R.createElement(
          Text,
          { testID: 'account-route' },
          `${p.initial}|${p.exerciseId ?? ''}`,
        ),
        button('mock-close', p.onClose),
        button('mock-errors', p.onErrors),
        button('mock-class', p.onChangeClass),
        button('mock-signed-in', p.onSignedIn),
        // An exercise of his class (Bac Sc. exp.), open to a guest.
        button('mock-open-ex2', () => p.onOpenExercise?.('bac2022c-sc-ex2')),
      ),
  };
});

const NOW = new Date(2026, 10, 19, 10).getTime();
const END_2027 = new Date(2027, 6, 31, 23, 59, 59).getTime();
/** Exercises that load (the strip's «sur N»). */
const TOTAL = CATALOG.filter(e => e.result.ok).length;

beforeAll(() => i18n.changeLanguage('ar-TN'));
// LessonScreen reads the app's store (an in-memory MMKV in Jest): start clean.
beforeEach(() => {
  const kv = appStore();
  for (const key of [ACCOUNT_KEY, STUDENT_CLASS_KEY, ONBOARDING_KEY]) {
    kv.remove(key);
  }
  saveStudentClass(kv, { year: '4s', section: 'sciences-experimentales' });
});

async function renderApp(
  p: Partial<React.ComponentProps<typeof LessonScreen>> = {},
  gate = true,
) {
  const kv = appStore();
  const lesson = (
    <LessonScreen
      clock={fixedClock()}
      llm={null}
      eventStore={createKvEventStore(memoryStore())}
      doneRecord={createDoneRecord(memoryStore())}
      {...p}
    />
  );
  await render(
    <GestureHandlerRootView>
      {gate ? (
        <AccountProvider
          service={fakeAccountService(memoryStore())}
          store={kv}
          eventSink={{ append() {} }}
          now={() => NOW}
        >
          {lesson}
        </AccountProvider>
      ) : (
        lesson
      )}
    </GestureHandlerRootView>,
  );
}

const route = () => screen.getByTestId('account-route');

describe('the home with the lock on', () => {
  beforeEach(() => markOnboarded(appStore(), NOW));

  it('a guest: «3 exercices ouverts sur N», and «J’ai un code» opens the code screen', async () => {
    await renderApp({ home: true });
    const strip = screen.getByTestId('home-access-open');
    expect(strip).toHaveTextContent(`3 exercices ouverts sur ${TOTAL}`, {
      exact: false,
    });
    expect(strip).toHaveTextContent(/Un code d’activation ouvre le reste/);
    await fireEvent.press(screen.getByTestId('home-have-code'));
    expect(route()).toHaveTextContent('code|');
    await fireEvent.press(screen.getByTestId('mock-close'));
    expect(screen.getByTestId('home-screen')).toBeOnTheScreen();
  });

  it('a code used: «Accès complet» until its date, no «J’ai un code»', async () => {
    saveAccount(appStore(), {
      session: { uid: 'u1', kind: 'email', display: 's•••@gmail.com' },
      access: { plan: 'full', validUntil: END_2027 },
      open: {},
    });
    await renderApp({ home: true });
    const strip = screen.getByTestId('home-access-full');
    expect(strip).toHaveTextContent(/Accès complet/);
    expect(strip).toHaveTextContent(/jusqu’au 31 juillet 2027/);
    expect(screen.queryByTestId('home-have-code')).toBeNull();
  });

  it('the profile button opens the profile; «Mes erreurs» and «Changer» come back to it', async () => {
    await renderApp({ home: true });
    await fireEvent.press(screen.getByLabelText('Profil'));
    expect(route()).toHaveTextContent('profile|');
    await fireEvent.press(screen.getByTestId('mock-errors'));
    expect(screen.getByTestId('errors-flow')).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId('errors-back'));
    expect(route()).toHaveTextContent('profile|');
    // «Changer»: the class picker, the new class kept, back to the profile.
    await fireEvent.press(screen.getByTestId('mock-class'));
    expect(screen.getByTestId('class-picker')).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId('class-section-mathematiques'));
    await fireEvent.press(screen.getByTestId('class-next'));
    expect(route()).toHaveTextContent('profile|');
    expect(appStore().getString(STUDENT_CLASS_KEY)).toBe(
      '{"year":"4s","section":"mathematiques"}',
    );
  });

  it('without the provider: no strip, no profile button (as before)', async () => {
    await renderApp({ home: true }, false);
    expect(screen.getByTestId('home-screen')).toBeOnTheScreen();
    expect(screen.queryByTestId('home-access-open')).toBeNull();
    expect(screen.queryByTestId('home-profile')).toBeNull();
  });
});

describe('a locked exercise in the list', () => {
  // The server's open list for his class names the three open here, so the
  // test does not move each time D128 adds an exercise to the class.
  beforeEach(() =>
    saveAccount(appStore(), {
      ...guestState(),
      open: {
        '4s:sciences-experimentales': [
          '4s-ln-ex2',
          'bac2022c-sc-ex2',
          'bac2022p-sc-ex2',
        ],
      },
    }),
  );

  it('shows its lock; a tap opens the code screen for it, never the lesson', async () => {
    await renderApp();
    const card = screen.getByTestId('exercise-bac2022c-ex4');
    expect(within(card).getByTestId('lock-bac2022c-ex4')).toHaveTextContent(
      'Verrouillé',
    );
    expect(
      within(card).getByLabelText(
        /, verrouillé\. Un code d’activation l’ouvre\./,
      ),
    ).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId('resume-bac2022c-ex4'));
    expect(screen.queryByTestId('lesson-screen')).toBeNull();
    expect(route()).toHaveTextContent('code|bac2022c-ex4');
    // Back: the list again.
    await fireEvent.press(screen.getByTestId('mock-close'));
    expect(screen.getByTestId('exercise-picker')).toBeOnTheScreen();
  });

  it('an open card has no lock and opens its lesson as before', async () => {
    await renderApp();
    // His class's 3 (the server's list above) are open; the Maths papers
    // are not.
    expect(screen.queryByTestId('lock-bac2022c-sc-ex2')).toBeNull();
    expect(screen.getByTestId('lock-bac2022c-ex2')).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId('resume-bac2022c-sc-ex2'));
    expect(screen.getByTestId('lesson-screen')).toBeOnTheScreen();
  });

  it('«Ouvrir» on «Compte activé» opens the exercise at its first part not done', async () => {
    await renderApp();
    await fireEvent.press(screen.getByTestId('resume-bac2022c-ex4'));
    await fireEvent.press(screen.getByTestId('mock-open-ex2'));
    expect(screen.getByTestId('lesson-screen')).toBeOnTheScreen();
    // Nothing done yet: bac2022c-sc-ex2 opens at its first part, «1».
    expect(screen.getByTestId('lesson-part')).toHaveTextContent(/^1$/);
  });

  it('a locked exercise asked at launch (`-devPart`) opens the code screen', async () => {
    await renderApp({ initialPart: 'bac2022c-ex4/A1' });
    expect(screen.queryByTestId('lesson-screen')).toBeNull();
    expect(route()).toHaveTextContent('code|bac2022c-ex4');
  });

  it('without the provider: no lock, everything opens', async () => {
    await renderApp({}, false);
    expect(screen.queryByTestId('lock-bac2022c-ex4')).toBeNull();
  });
});

describe('the onboarding with the lock on', () => {
  it('«Se connecter» opens the sign-in; signed in, the onboarding is done', async () => {
    await renderApp({ home: true });
    expect(screen.getByTestId('onboarding')).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId('onboarding-sign-in'));
    expect(route()).toHaveTextContent('signin|');
    await fireEvent.press(screen.getByTestId('mock-signed-in'));
    expect(isOnboarded(appStore())).toBe(true);
    await fireEvent.press(screen.getByTestId('mock-close'));
    expect(screen.getByTestId('home-screen')).toBeOnTheScreen();
  });

  it('without the provider: no «Se connecter»', async () => {
    await renderApp({ home: true }, false);
    expect(screen.getByTestId('onboarding')).toBeOnTheScreen();
    expect(screen.queryByTestId('onboarding-sign-in')).toBeNull();
  });
});
