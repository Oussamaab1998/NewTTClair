/**
 * «Se connecter» (mockup 6f): his e-mail or pseudo and his password bring
 * his class and his access back. One phone at a time: when the account is
 * open on another phone, a warning asks first; «Continuer ici» takes it over
 * (the other phone is signed out).
 */
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Text } from 'react-native';

import { useAccount } from '../../../account/AccountProvider';
import { parseEmail, parsePseudo } from '../../../account/identifier';
import type { Identifier } from '../../../account/types';
import {
  AccountScreen,
  AlertLine,
  Button,
  Dialog,
  EmailField,
  KindSwitch,
  PasswordField,
  PseudoField,
  styles,
  type IdKind,
} from './parts';

type SignInError = 'wrong' | 'offline' | 'invalid_email' | 'invalid_pseudo';

export function SignInScreen({
  onBack,
  onForgot,
  onHaveCode,
  onSignedIn,
}: {
  onBack: () => void;
  /** «Mot de passe oublié», with the kind he chose. */
  onForgot: (kind: IdKind) => void;
  /** «J'ai un code». */
  onHaveCode: () => void;
  onSignedIn: () => void;
}) {
  const { t } = useTranslation();
  const account = useAccount();
  const [kind, setKind] = useState<IdKind>('email');
  const [email, setEmail] = useState('');
  const [pseudo, setPseudo] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<SignInError | null>(null);
  /** The account is open on another phone: asked before taking it over. */
  const [other, setOther] = useState<Identifier | null>(null);

  const typedId = kind === 'email' ? email.trim() : pseudo.trim();
  const ready = typedId.length > 0 && password.length > 0 && !busy;

  const send = async (identifier: Identifier, takeOver: boolean) => {
    setBusy(true);
    setError(null);
    const r = await account.signIn({ identifier, password, takeOver });
    setBusy(false);
    if (r.ok) {
      setOther(null);
      onSignedIn();
      return;
    }
    if (r.reason === 'other_device' && !takeOver) {
      setOther(identifier);
      return;
    }
    setOther(null);
    setError(r.reason === 'offline' ? 'offline' : 'wrong');
  };

  const submit = () => {
    if (!ready) {
      return;
    }
    const identifier =
      kind === 'email' ? parseEmail(email) : parsePseudo(pseudo);
    if (!identifier) {
      setError(kind === 'email' ? 'invalid_email' : 'invalid_pseudo');
      return;
    }
    send(identifier, false);
  };

  const errorText = (e: SignInError) => {
    switch (e) {
      case 'wrong':
        return t('account.signIn.wrong');
      case 'offline':
        return t('account.signIn.offline');
      case 'invalid_email':
        return t('account.create.errors.invalid_email');
      case 'invalid_pseudo':
        return t('account.create.errors.invalid_pseudo');
    }
  };

  const edit = (set: (v: string) => void) => (v: string) => {
    set(v);
    setError(null);
  };

  return (
    <AccountScreen
      testID="account-signin"
      title={t('account.signIn.title')}
      subtitle={t('account.signIn.subtitle')}
      onBack={onBack}
      overlay={
        other !== null && (
          <Dialog
            title={t('account.signIn.otherTitle')}
            text={t('account.signIn.otherText')}
            confirm={t('account.signIn.otherContinue')}
            cancel={t('account.signIn.otherCancel')}
            busy={busy}
            onConfirm={() => send(other, true)}
            onCancel={() => setOther(null)}
            testID="account-other-device"
          />
        )
      }
    >
      <KindSwitch
        kind={kind}
        onKind={k => {
          setKind(k);
          setError(null);
        }}
      />
      {kind === 'email' ? (
        <EmailField value={email} onChange={edit(setEmail)} />
      ) : (
        <PseudoField value={pseudo} onChange={edit(setPseudo)} />
      )}
      <PasswordField
        value={password}
        onChange={edit(setPassword)}
        isNew={false}
      />
      <Button
        kind="link"
        label={t('account.signIn.forgot')}
        onPress={() => onForgot(kind)}
        testID="account-signin-forgot"
      />
      {error !== null && (
        <AlertLine text={errorText(error)} testID="account-signin-error" />
      )}
      <Button
        label={t(busy ? 'account.signIn.submitting' : 'account.signIn.submit')}
        disabled={!ready}
        onPress={submit}
        testID="account-signin-submit"
      />
      <Text style={styles.muted}>{t('account.signIn.noAccount')}</Text>
      <Button
        kind="secondary"
        label={t('account.profile.haveCode')}
        onPress={onHaveCode}
        testID="account-signin-code"
      />
    </AccountScreen>
  );
}
