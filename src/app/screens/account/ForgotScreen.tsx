/**
 * «Mot de passe oublié». An e-mail account gets a reset e-mail; a pseudo
 * account is reset by the team (its login is a hidden e-mail that receives
 * nothing: BACKEND_PLAN §2). The team's contact is not given yet, so the
 * pseudo side is words only.
 */
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';

import { useAccount } from '../../../account/AccountProvider';
import { parseEmail } from '../../../account/identifier';
import {
  AccountScreen,
  AlertLine,
  Button,
  CHECK_MARK,
  EmailField,
  KindSwitch,
  styles,
  type IdKind,
} from './parts';

export function ForgotScreen({
  initialKind,
  onBack,
}: {
  initialKind: IdKind;
  onBack: () => void;
}) {
  const { t } = useTranslation();
  const account = useAccount();
  const [kind, setKind] = useState<IdKind>(initialKind);
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<'invalid_email' | 'offline' | null>(null);

  const send = async () => {
    if (busy) {
      return;
    }
    const id = parseEmail(email);
    if (!id || id.kind !== 'email') {
      setError('invalid_email');
      return;
    }
    setBusy(true);
    setError(null);
    const ok = await account.resetPassword(id.email);
    setBusy(false);
    if (ok) {
      setSent(true);
    } else {
      setError('offline');
    }
  };

  return (
    <AccountScreen
      testID="account-forgot"
      title={t('account.forgot.title')}
      onBack={onBack}
    >
      <KindSwitch
        kind={kind}
        onKind={k => {
          setKind(k);
          setError(null);
        }}
      />
      {kind === 'pseudo' ? (
        <Text style={styles.text} testID="account-forgot-pseudo">
          {t('account.forgot.pseudoText')}
        </Text>
      ) : sent ? (
        <View style={styles.ok} accessibilityRole="alert">
          <Text style={styles.okMark}>{CHECK_MARK}</Text>
          <Text
            style={[styles.okText, styles.grow]}
            testID="account-forgot-sent"
          >
            {t('account.forgot.sent')}
          </Text>
        </View>
      ) : (
        <>
          <Text style={styles.text}>{t('account.forgot.emailText')}</Text>
          <EmailField
            value={email}
            onChange={v => {
              setEmail(v);
              setError(null);
            }}
          />
          {error !== null && (
            <AlertLine
              text={t(
                error === 'offline'
                  ? 'account.signIn.offline'
                  : 'account.create.errors.invalid_email',
              )}
              testID="account-forgot-error"
            />
          )}
          <Button
            label={t('account.forgot.send')}
            disabled={busy || email.trim().length === 0}
            onPress={send}
            testID="account-forgot-send"
          />
        </>
      )}
    </AccountScreen>
  );
}
