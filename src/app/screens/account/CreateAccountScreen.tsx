/**
 * «Crée ton compte» (mockup 6d), after a good code: an e-mail or a pseudo
 * (BACKEND_PLAN §2), a password, «Mes parents sont d'accord». The form
 * is checked before anything is sent; then the account is created and the
 * code tied to it. If the code fails after the account exists, he is
 * signed in without the full access: he is told so and sent to his profile.
 */
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';

import { useAccount } from '../../../account/AccountProvider';
import { formatCode } from '../../../account/code';
import { parseEmail, parsePseudo } from '../../../account/identifier';
import {
  PASSWORD_MIN,
  type AuthRefusal,
  type CodeRefusal,
} from '../../../account/types';
import {
  AccountScreen,
  AlertLine,
  Button,
  CHECK_MARK,
  CheckRow,
  EmailField,
  KindSwitch,
  PasswordField,
  PseudoField,
  styles,
  type IdKind,
} from './parts';

type FormError =
  | 'invalid_email'
  | 'invalid_pseudo'
  | 'pseudo_taken'
  | 'weak_password'
  | 'parents'
  | 'exists'
  | 'offline';

/** What the server's refusal says to him. */
function serverError(reason: AuthRefusal, kind: IdKind): FormError {
  switch (reason) {
    case 'exists':
      return kind === 'pseudo' ? 'pseudo_taken' : 'exists';
    case 'weak_password':
      return 'weak_password';
    case 'invalid_identifier':
      return kind === 'email' ? 'invalid_email' : 'invalid_pseudo';
    default:
      return 'offline';
  }
}

export function CreateAccountScreen({
  code,
  onBack,
  onDone,
  onSignIn,
  onProfile,
}: {
  /** The good code (normalized), checked on the code screen. */
  code: string;
  onBack: () => void;
  /** Created and activated: everything open until this date. */
  onDone: (validUntil: number) => void;
  /** «J'ai déjà un compte · Se connecter». */
  onSignIn: () => void;
  /** Created, but the code did not activate: his profile. */
  onProfile: () => void;
}) {
  const { t } = useTranslation();
  const account = useAccount();
  const [kind, setKind] = useState<IdKind>('email');
  const [email, setEmail] = useState('');
  const [pseudo, setPseudo] = useState('');
  const [password, setPassword] = useState('');
  const [parents, setParents] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<FormError | null>(null);
  const [redeemFailed, setRedeemFailed] = useState<
    CodeRefusal | 'signed_out' | null
  >(null);

  const edit =
    <T,>(set: (v: T) => void) =>
    (v: T) => {
      set(v);
      setError(null);
    };

  const submit = async () => {
    if (busy) {
      return;
    }
    const identifier =
      kind === 'email' ? parseEmail(email) : parsePseudo(pseudo);
    const local: FormError | null = !identifier
      ? kind === 'email'
        ? 'invalid_email'
        : 'invalid_pseudo'
      : password.length < PASSWORD_MIN
      ? 'weak_password'
      : !parents
      ? 'parents'
      : null;
    if (local !== null || !identifier) {
      setError(local);
      return;
    }
    setBusy(true);
    setError(null);
    const r = await account.createWithCode({
      identifier,
      password,
      parentsAgree: parents,
      code,
    });
    setBusy(false);
    if (r.ok) {
      onDone(r.validUntil);
    } else if (r.step === 'create') {
      setError(r.result.ok ? 'offline' : serverError(r.result.reason, kind));
    } else {
      setRedeemFailed(r.result.ok ? 'offline' : r.result.reason);
    }
  };

  if (redeemFailed !== null) {
    // Signed in now, without the full access: his profile says what is open
    // and lets him try a code again.
    return (
      <AccountScreen
        testID="account-create"
        title={t('account.create.title')}
        onBack={onProfile}
      >
        <AlertLine
          text={t('account.create.errors.redeem', {
            reason: t(`account.code.refused.${redeemFailed}`),
          })}
          testID="account-create-redeem-failed"
        />
        <Button
          label={t('account.profile.title')}
          onPress={onProfile}
          testID="account-create-profile"
        />
      </AccountScreen>
    );
  }

  return (
    <AccountScreen
      testID="account-create"
      title={t('account.create.title')}
      onBack={onBack}
    >
      <View style={styles.ok} testID="account-create-code-ok">
        <Text style={styles.okMark}>{CHECK_MARK}</Text>
        <View style={styles.grow}>
          <Text style={styles.okText}>{t('account.create.codeOk')}</Text>
          <Text style={styles.okNote}>{t('account.create.codeOkNote')}</Text>
          <Text style={styles.code}>{formatCode(code)}</Text>
        </View>
      </View>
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
        <PseudoField value={pseudo} onChange={edit(setPseudo)} hint />
      )}
      <PasswordField value={password} onChange={edit(setPassword)} isNew hint />
      <CheckRow
        checked={parents}
        onToggle={() => {
          setParents(p => !p);
          setError(null);
        }}
        label={t('account.create.parents')}
        testID="account-parents"
      />
      {error !== null && (
        <AlertLine
          text={t(`account.create.errors.${error}`)}
          testID="account-create-error"
        />
      )}
      <Button
        label={t(busy ? 'account.create.submitting' : 'account.create.submit')}
        disabled={busy}
        onPress={submit}
        testID="account-create-submit"
      />
      <Text style={styles.muted}>{t('account.create.privacy')}</Text>
      <Button
        kind="link"
        label={t('account.create.haveAccount')}
        onPress={onSignIn}
        testID="account-create-signin"
      />
    </AccountScreen>
  );
}
