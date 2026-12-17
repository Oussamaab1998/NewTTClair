/**
 * The account screens as one flow (D95, mockups 6c to 6h): the code, «Crée
 * ton compte», «Compte activé», «Se connecter», «Mot de passe oublié», the
 * profile. It fills its parent (a page of LessonScreen). Uses
 * `useAccount()` (src/account/AccountProvider.tsx).
 *
 * The flow keeps its own short history: the back button returns to the
 * screen before (from the first one, `onClose`). «Compte activé» starts a
 * new history (back closes), and so does the profile after a code that did
 * not activate.
 */
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { appStore } from '../../../storage/appStore';
import { CodeScreen } from './CodeScreen';
import { CreateAccountScreen } from './CreateAccountScreen';
import { DoneScreen } from './DoneScreen';
import { ForgotScreen } from './ForgotScreen';
import type { IdKind } from './parts';
import { ProfileScreen } from './ProfileScreen';
import { SignInScreen } from './SignInScreen';

export type AccountRoute =
  | 'code'
  | 'create'
  | 'done'
  | 'signin'
  | 'forgot'
  | 'profile';

export interface AccountFlowProps {
  /** Where it opens. */
  initial: AccountRoute;
  /** The locked exercise that opened it (the code screen names it; «Compte activé» opens it). */
  exerciseId?: string | null;
  /** Back to where it was opened (home, a list). */
  onClose: () => void;
  /** «Ouvrir « … »» on «Compte activé». */
  onOpenExercise?: (exerciseId: string) => void;
  /** The profile's «Mes erreurs». */
  onErrors?: () => void;
  /** The profile's «Changer» (the class picker). */
  onChangeClass?: () => void;
  /** Signed in (from «Se connecter»): the onboarding can end, his class came back. */
  onSignedIn?: () => void;
}

export function AccountFlow(p: AccountFlowProps) {
  const [stack, setStack] = useState<readonly AccountRoute[]>([p.initial]);
  /** The good code, from the code screen to «Crée ton compte». */
  const [code, setCode] = useState<string | null>(null);
  /** The access's end date, for «Compte activé». */
  const [until, setUntil] = useState<number | null>(null);
  /** E-mail or pseudo, from «Se connecter» to «Mot de passe oublié». */
  const [kind, setKind] = useState<IdKind>('email');
  const exerciseId = p.exerciseId ?? null;

  const go = (r: AccountRoute) => setStack(s => [...s, r]);
  const restart = (r: AccountRoute) => setStack([r]);
  const back = () => {
    if (stack.length > 1) {
      setStack(s => s.slice(0, -1));
    } else {
      p.onClose();
    }
  };

  const route = stack[stack.length - 1] ?? p.initial;
  // «Crée ton compte» needs a good code: without one, the code comes first.
  const shown = route === 'create' && code === null ? 'code' : route;

  const screen = () => {
    switch (shown) {
      case 'code':
        return (
          <CodeScreen
            exerciseId={exerciseId}
            initialCode={code ?? ''}
            onBack={back}
            onLater={p.onClose}
            onGood={c => {
              setCode(c);
              // Opened at «create» without a code, this screen stood in for it.
              if (route !== 'create') {
                go('create');
              }
            }}
            onRedeemed={v => {
              setUntil(v);
              restart('done');
            }}
          />
        );
      case 'create':
        return (
          <CreateAccountScreen
            code={code ?? ''}
            onBack={back}
            onDone={v => {
              setUntil(v);
              restart('done');
            }}
            onSignIn={() => go('signin')}
            onProfile={() => restart('profile')}
          />
        );
      case 'done':
        return (
          <DoneScreen
            validUntil={until}
            exerciseId={exerciseId}
            onOpenExercise={p.onOpenExercise}
            onHome={p.onClose}
          />
        );
      case 'signin':
        return (
          <SignInScreen
            onBack={back}
            onForgot={k => {
              setKind(k);
              go('forgot');
            }}
            onHaveCode={() => go('code')}
            onSignedIn={() => {
              p.onSignedIn?.();
              p.onClose();
            }}
          />
        );
      case 'forgot':
        return <ForgotScreen initialKind={kind} onBack={back} />;
      case 'profile':
        return (
          <ProfileScreen
            store={appStore()}
            onBack={back}
            onHaveCode={() => go('code')}
            onSignIn={() => go('signin')}
            onChangeClass={p.onChangeClass}
            onErrors={p.onErrors}
          />
        );
    }
  };

  return (
    <View style={styles.flow} testID="account-flow">
      {screen()}
    </View>
  );
}

const styles = StyleSheet.create({ flow: { flex: 1 } });
