import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import '../../../i18n';
import { AccountProvider } from '../../../account/AccountProvider';
import { fakeAccountService } from '../../../account/fakeService';
import { explainLanguage, setExplainLanguage } from '../../../i18n/explain';
import { memoryStore } from '../../../storage/kv';
import { OnboardingScreen } from './OnboardingScreen';
import { ONBOARDING_KEY, isOnboarded, markOnboarded } from './onboardingState';

async function renderIt(p: Partial<React.ComponentProps<typeof OnboardingScreen>> = {}) {
  const onDone = jest.fn();
  await render(<OnboardingScreen onDone={onDone} still {...p} />);
  return onDone;
}
const next = () => fireEvent.press(screen.getByTestId('onboarding-next'));

describe('onboarding', () => {
  it('asks the class first; «نكمّلو» without one says so and stays', async () => {
    await renderIt();
    expect(screen.getByTestId('onboarding-class')).toBeOnTheScreen();
    expect(screen.getByText('Tu es en quelle classe ?')).toBeOnTheScreen();
    expect(screen.queryByTestId('onboarding-skip')).toBeNull();
    await next();
    expect(screen.getByTestId('onboarding-nudge')).toBeOnTheScreen();
    expect(screen.getByTestId('onboarding-class')).toBeOnTheScreen();
    // A year from 2ème on still needs its section.
    await fireEvent.press(screen.getByTestId('class-year-3s'));
    expect(screen.queryByTestId('onboarding-nudge')).toBeNull();
    await next();
    expect(screen.getByTestId('onboarding-nudge')).toBeOnTheScreen();
  });

  it('Bac Maths: the real bac analysis question as a map, then the real urn line by line', async () => {
    const onDone = await renderIt();
    await fireEvent.press(screen.getByTestId('class-year-4s'));
    await fireEvent.press(screen.getByTestId('class-section-mathematiques'));
    await next();
    expect(screen.getByTestId('onboarding-map')).toBeOnTheScreen();
    expect(screen.getByText(/Session de contrôle · Mathématiques · Exercice 4/)).toBeOnTheScreen();
    expect(screen.getByText('Bac · Mathématiques')).toBeOnTheScreen();
    expect(screen.getByText('يفهّمك السؤال قبل ما تحلّ')).toBeOnTheScreen();
    expect(screen.getByText('lim f(x) = 0   (x → +∞)')).toBeOnTheScreen();
    await next();
    expect(screen.getByTestId('onboarding-lines')).toBeOnTheScreen();
    expect(screen.getByText('p(A) = 2/10')).toBeOnTheScreen();
    expect(screen.getByText('p(A) = 1/10')).toBeOnTheScreen();
    expect(screen.getByText('ama fama zouz kour fihom 0 ?')).toBeOnTheScreen();
    expect(screen.getByLabelText('p(A) = 2/10, سطر فيه غلطة')).toBeOnTheScreen();
    expect(screen.getByTestId('onboarding-next')).toHaveTextContent('Continuer');
    await next();
    // The last page: the language of the explanations (D114).
    expect(screen.getByText('Les explications du prof, tu les préfères en :')).toBeOnTheScreen();
    expect(screen.getByTestId('onboarding-next')).toHaveTextContent('Commencer');
    await next();
    expect(onDone).toHaveBeenCalledWith({ year: '4s', section: 'mathematiques' });
  });

  it('the language page: each choice shows its sentence; French applies at once', async () => {
    await renderIt();
    await fireEvent.press(screen.getByTestId('class-year-4s'));
    await fireEvent.press(screen.getByTestId('class-section-mathematiques'));
    await next();
    await next();
    await next();
    expect(screen.getByText('Près de 0, où va chaque terme ?')).toBeOnTheScreen();
    expect(
      screen.getByTestId('onboarding-language-ar').props.accessibilityState,
    ).toMatchObject({ selected: true });
    await fireEvent.press(screen.getByTestId('onboarding-language-fr'));
    expect(explainLanguage()).toBe('fr');
    expect(
      screen.getByTestId('onboarding-language-fr').props.accessibilityState,
    ).toMatchObject({ selected: true });
    setExplainLanguage('ar');
  });

  it('1ère has no section: its own examples (affine function, median)', async () => {
    const onDone = await renderIt();
    await fireEvent.press(screen.getByTestId('class-year-1s'));
    await next();
    expect(screen.getByText(/f est une fonction affine/)).toBeOnTheScreen();
    expect(screen.getByText('1ère année')).toBeOnTheScreen();
    await next();
    expect(screen.getByText('Me = 15')).toBeOnTheScreen();
    expect(screen.getByText('Médiane')).toBeOnTheScreen();
    // «تخطّي» finishes with the class too.
    await fireEvent.press(screen.getByTestId('onboarding-skip'));
    expect(onDone).toHaveBeenCalledWith({ year: '1s', section: null });
  });

  it('starts on a saved class; the dots go back, never ahead', async () => {
    await renderIt({ initial: { year: '4s', section: 'sciences-experimentales' } });
    expect(screen.getByTestId('class-year-4s')).toBeSelected();
    expect(screen.getByTestId('class-section-sciences-experimentales')).toBeSelected();
    await fireEvent.press(screen.getByTestId('onboarding-dot-2'));
    expect(screen.getByTestId('onboarding-class')).toBeOnTheScreen();
    await next();
    await next();
    expect(screen.getByText('p(A ∩ F) = 2/3 × 1/4 = 1/6')).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId('onboarding-dot-1'));
    expect(screen.getByTestId('onboarding-map')).toBeOnTheScreen();
  });

  it('changing the year drops a section the new year does not have', async () => {
    await renderIt({ initial: { year: '3s', section: 'mathematiques' } });
    await fireEvent.press(screen.getByTestId('class-year-2s'));
    expect(screen.getByTestId('class-section-sciences')).not.toBeSelected();
    await next();
    expect(screen.getByTestId('onboarding-nudge')).toBeOnTheScreen();
  });
});

describe('«Se connecter» on the class page', () => {
  it('only with the lock on, on the class page; it calls onSignIn', async () => {
    const onSignIn = jest.fn();
    const store = memoryStore();
    await render(
      <AccountProvider
        service={fakeAccountService(memoryStore())}
        store={store}
        eventSink={{ append() {} }}
      >
        <OnboardingScreen onDone={jest.fn()} onSignIn={onSignIn} still />
      </AccountProvider>,
    );
    expect(screen.getByTestId('onboarding-sign-in')).toHaveTextContent(
      'J’ai déjà un compte · Se connecter',
    );
    await fireEvent.press(screen.getByTestId('onboarding-sign-in'));
    expect(onSignIn).toHaveBeenCalledTimes(1);
    // The next pages (the examples) do not offer it.
    await fireEvent.press(screen.getByTestId('class-year-1s'));
    await next();
    expect(screen.queryByTestId('onboarding-sign-in')).toBeNull();
  });

  it('without the lock: never', async () => {
    await renderIt({ onSignIn: jest.fn() });
    expect(screen.queryByTestId('onboarding-sign-in')).toBeNull();
  });
});

describe('onboarding record', () => {
  it('is done once marked; damaged data shows it again', () => {
    const kv = memoryStore();
    expect(isOnboarded(kv)).toBe(false);
    markOnboarded(kv, 123);
    expect(isOnboarded(kv)).toBe(true);
    kv.set(ONBOARDING_KEY, '{');
    expect(isOnboarded(kv)).toBe(false);
  });
});
