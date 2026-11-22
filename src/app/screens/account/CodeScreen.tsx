/**
 * «Entre ton code d'activation» (mockup 6c). One field: what he types is
 * shown as `K7QM-4XPR` (lower case, spaces and the dash are the same code);
 * a character no code holds is named at once. A guest's code is checked
 * (not used) and carried to «Crée ton compte»; a signed-in account uses it
 * at once. A refusal says why (section 4 of docs/ACCOUNTS_PLAN.md).
 */
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, TextInput, View } from 'react-native';

import { useAccount } from '../../../account/AccountProvider';
import {
  badCodeChars,
  CODE_LENGTH,
  formatCode,
  isCodeShape,
  normalizeCode,
} from '../../../account/code';
import type { CodeRefusal } from '../../../account/types';
import {
  AccountScreen,
  AlertLine,
  Button,
  exerciseTitle,
  styles,
} from './parts';

/** Room for a pasted code with spaces; what is kept is normalized to 8 characters. */
const FIELD_MAX = CODE_LENGTH * 2;
const CHARS_SEP = ', ';

export function CodeScreen({
  exerciseId,
  initialCode,
  onBack,
  onLater,
  onGood,
  onRedeemed,
}: {
  exerciseId: string | null;
  /** The code he already typed (back from «Crée ton compte»). */
  initialCode: string;
  onBack: () => void;
  onLater: () => void;
  /** A guest's good code (not used yet), for «Crée ton compte». */
  onGood: (code: string) => void;
  /** A signed-in account used the code: everything is open until this date. */
  onRedeemed: (validUntil: number | null) => void;
}) {
  const { t } = useTranslation();
  const account = useAccount();
  const signedIn = account.state.session !== null;
  const [typed, setTyped] = useState(initialCode);
  const [busy, setBusy] = useState(false);
  const [refusal, setRefusal] = useState<CodeRefusal | 'signed_out' | null>(
    null,
  );
  const bad = badCodeChars(typed);
  const ready = isCodeShape(typed);
  const locked = exerciseTitle(exerciseId);

  const submit = async () => {
    if (!ready || busy) {
      return;
    }
    const code = normalizeCode(typed);
    setBusy(true);
    setRefusal(null);
    if (signedIn) {
      const r = await account.redeem(code);
      setBusy(false);
      if (r.ok) {
        onRedeemed(r.access.validUntil);
      } else {
        setRefusal(r.reason);
      }
    } else {
      const r = await account.checkCode(code);
      setBusy(false);
      if (r.ok) {
        onGood(code);
      } else {
        setRefusal(r.reason);
      }
    }
  };

  return (
    <AccountScreen
      testID="account-code"
      title={t('account.code.title')}
      onBack={onBack}
    >
      {locked !== null && (
        <Text style={styles.title} testID="account-code-locked">
          {t('account.code.locked', { title: locked })}
        </Text>
      )}
      <Text style={styles.text}>
        {t(signedIn ? 'account.code.textSignedIn' : 'account.code.text')}
      </Text>
      <View style={styles.field}>
        <Text style={styles.label}>{t('account.code.field')}</Text>
        <TextInput
          style={[styles.input, styles.code]}
          value={formatCode(typed)}
          onChangeText={v => {
            setTyped(v);
            setRefusal(null);
          }}
          accessibilityLabel={t('account.code.field')}
          autoCapitalize="characters"
          autoCorrect={false}
          autoComplete="off"
          spellCheck={false}
          maxLength={FIELD_MAX}
          returnKeyType="done"
          onSubmitEditing={submit}
          testID="account-code-field"
        />
        <Text style={styles.hint}>{t('account.code.hint')}</Text>
      </View>
      {bad.length > 0 && (
        <AlertLine
          text={t('account.code.badChars', { chars: bad.join(CHARS_SEP) })}
          testID="account-code-bad"
        />
      )}
      {refusal !== null && (
        <AlertLine
          text={t(`account.code.refused.${refusal}`)}
          testID="account-code-refused"
        />
      )}
      <Button
        label={t(
          busy
            ? 'account.code.checking'
            : signedIn
            ? 'account.code.activate'
            : 'account.code.check',
        )}
        disabled={!ready || busy}
        onPress={submit}
        testID="account-code-submit"
      />
      <Button
        kind="link"
        label={t('account.code.later')}
        onPress={onLater}
        testID="account-code-later"
      />
    </AccountScreen>
  );
}
