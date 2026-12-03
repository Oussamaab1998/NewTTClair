/**
 * «Profil» (mockups 6g guest, 6h account). A guest: his open exercises,
 * «J'ai un code», «Se connecter». An account: who is signed in (partly
 * hidden), his access and its date, this phone, «Se déconnecter» and
 * «Supprimer mon compte» (asked first). Both: his class with «Changer»,
 * «Ce qui t'aide» with «Commencer toujours par» (D125), «Mes erreurs», and
 * «Mode nuit» (owner, 2026-11-22: he changes it whenever he
 * wants; the app restarts to load the colours, src/app/nightMode.ts).
 */
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { useAccount } from '../../../account/AccountProvider';
import { CURRICULUM } from '../../../content/curriculum';
import type { KeyValueStore } from '../../../storage/kv';
import { theme } from '../../../theme';
import { restartForColours, saveNightChoice } from '../../nightMode';
import { loadStudentClass } from '../chapters/studentClass';
import { HelpKindsCard } from './HelpKindsCard';
import {
  AccountScreen,
  AlertLine,
  Button,
  CHECK_MARK,
  Dialog,
  Notice,
  PersonIcon,
  styles as shared,
  useFormatDay,
} from './parts';

/** As the home writes it: «Bac · Sciences expérimentales». */
const SEP = ' · ';
/** The row opens «Mes erreurs» (French row: the mark at its end, pointing on). */
const ROW_MARK = '›';

export function ProfileScreen({
  store,
  onBack,
  onHaveCode,
  onSignIn,
  onChangeClass,
  onErrors,
}: {
  /** Where his class is kept (the app's settings store). */
  store: KeyValueStore;
  onBack: () => void;
  onHaveCode: () => void;
  onSignIn: () => void;
  onChangeClass?: (() => void) | undefined;
  onErrors?: (() => void) | undefined;
}) {
  const { t } = useTranslation();
  const day = useFormatDay();
  const account = useAccount();
  const session = account.state.session;
  const [confirmDelete, setConfirmDelete] = useState(false);
  // «Mode nuit»: the set in use now; after a change, his new choice (and a
  // note when the app cannot restart by itself).
  const [nightOn, setNightOn] = useState(theme.isNight);
  const [nightLater, setNightLater] = useState(false);
  const switchNight = (on: boolean) => {
    setNightOn(on);
    saveNightChoice(store, on);
    setNightLater(!restartForColours());
  };
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const cls = loadStudentClass(store);
  const sectionName = cls
    ? CURRICULUM.sections.find(x => x.id === cls.section)?.fr
    : undefined;
  const classLine = cls
    ? [
        t(`chapters.yearShort.${cls.year}`),
        ...(sectionName ? [sectionName] : []),
      ].join(SEP)
    : null;
  const until = account.state.access.validUntil;
  const openLine = t('account.profile.guestOpen', {
    open: account.counts.open,
    total: account.counts.total,
  });

  const signOut = async () => {
    setBusy(true);
    await account.signOut();
    setBusy(false);
  };
  const remove = async () => {
    setBusy(true);
    setFailed(false);
    const ok = await account.deleteAccount();
    setBusy(false);
    setConfirmDelete(false);
    setFailed(!ok);
  };

  return (
    <AccountScreen
      testID="account-profile"
      title={t('account.profile.title')}
      onBack={onBack}
      overlay={
        confirmDelete && (
          <Dialog
            title={t('account.profile.deleteTitle')}
            text={t('account.profile.deleteText')}
            confirm={t('account.profile.deleteConfirm')}
            cancel={t('account.profile.deleteCancel')}
            danger
            busy={busy}
            onConfirm={remove}
            onCancel={() => setConfirmDelete(false)}
            testID="account-delete"
          />
        )
      }
    >
      {account.signedOutElsewhere && (
        <Notice
          text={t('account.profile.signedOutElsewhere')}
          onClose={account.dismissSignedOutElsewhere}
          testID="account-elsewhere"
        />
      )}
      {session === null ? (
        <View style={shared.card} testID="account-profile-guest">
          <View style={shared.row}>
            <PersonIcon />
            <View style={shared.grow}>
              <Text style={shared.title}>
                {t('account.profile.guestTitle')}
              </Text>
              <Text style={shared.muted}>{openLine}</Text>
            </View>
          </View>
          <Text style={shared.text}>{t('account.profile.guestText')}</Text>
          <Button
            label={t('account.profile.haveCode')}
            onPress={onHaveCode}
            testID="account-profile-code"
          />
          <Button
            kind="secondary"
            label={t('account.profile.signIn')}
            onPress={onSignIn}
            testID="account-profile-signin"
          />
        </View>
      ) : (
        <>
          <View style={shared.card} testID="account-profile-account">
            <View style={shared.row}>
              <PersonIcon />
              <View style={shared.grow}>
                <Text style={shared.title}>{t('account.profile.account')}</Text>
                <Text style={shared.text} testID="account-profile-display">
                  {session.display}
                </Text>
              </View>
            </View>
          </View>
          <Text style={shared.section}>{t('account.profile.myAccess')}</Text>
          <View style={shared.card} testID="account-profile-access">
            {account.full && until !== null ? (
              <>
                <View style={shared.row}>
                  <View style={styles.tag}>
                    <Text style={styles.tagText}>{CHECK_MARK}</Text>
                    <Text style={styles.tagText}>
                      {t('account.profile.full')}
                    </Text>
                  </View>
                  <Text style={[shared.text, shared.grow]}>
                    {t('account.profile.until', {
                      date: day(until),
                    })}
                  </Text>
                </View>
                <Text style={shared.muted}>
                  {t('account.profile.afterEnd')}
                </Text>
              </>
            ) : (
              <>
                <Text style={shared.title}>
                  {t('account.profile.openPlan')}
                </Text>
                <Text style={shared.muted}>{openLine}</Text>
                <Button
                  label={t('account.profile.haveCode')}
                  onPress={onHaveCode}
                  testID="account-profile-code"
                />
              </>
            )}
          </View>
          <Text style={shared.section}>{t('account.profile.device')}</Text>
          <View style={shared.card}>
            <Text style={shared.text}>{t('account.profile.deviceText')}</Text>
          </View>
        </>
      )}
      <Text style={shared.section}>{t('account.profile.class')}</Text>
      <View style={[shared.card, shared.rowSpread]}>
        {classLine !== null && (
          <Text
            style={[shared.title, shared.grow]}
            testID="account-profile-class"
          >
            {classLine}
          </Text>
        )}
        {onChangeClass && (
          <Pressable
            style={styles.change}
            accessibilityRole="button"
            testID="account-profile-change"
            onPress={onChangeClass}
          >
            <Text style={shared.linkText}>{t('account.profile.change')}</Text>
          </Pressable>
        )}
      </View>
      {/* D125: what helps him when he is stuck, and his own first kind. */}
      <HelpKindsCard store={store} />
      {onErrors && (
        <>
          <Text style={shared.section}>{t('account.profile.shortcuts')}</Text>
          <Pressable
            style={[shared.card, shared.rowSpread, styles.shortcut]}
            accessibilityRole="button"
            testID="account-profile-errors"
            onPress={onErrors}
          >
            <Text style={[shared.title, shared.grow]}>
              {t('account.profile.errors')}
            </Text>
            <Text style={shared.muted}>{ROW_MARK}</Text>
          </Pressable>
        </>
      )}
      <Text style={shared.section}>{t('account.profile.display')}</Text>
      <View
        style={[shared.card, shared.rowSpread]}
        testID="account-profile-night"
      >
        <View style={shared.grow}>
          <Text style={shared.title}>{t('account.profile.night')}</Text>
          <Text style={shared.muted}>{t('account.profile.nightText')}</Text>
        </View>
        <Switch
          value={nightOn}
          onValueChange={switchNight}
          trackColor={{
            false: theme.color.borderControl,
            true: theme.color.penFill,
          }}
          accessibilityLabel={t('account.profile.night')}
          testID="account-profile-night-switch"
        />
      </View>
      {nightLater && (
        <Text style={shared.muted} testID="account-profile-night-later">
          {t('account.profile.nightLater')}
        </Text>
      )}
      {failed && (
        <AlertLine
          text={t('account.signIn.offline')}
          testID="account-profile-failed"
        />
      )}
      {session !== null && (
        <>
          <Button
            kind="secondary"
            label={t('account.profile.signOut')}
            disabled={busy}
            onPress={signOut}
            testID="account-profile-signout"
          />
          <Button
            kind="danger"
            label={t('account.profile.delete')}
            disabled={busy}
            onPress={() => setConfirmDelete(true)}
            testID="account-profile-delete"
          />
        </>
      )}
    </AccountScreen>
  );
}

const styles = StyleSheet.create({
  tag: {
    flexDirection: theme.mathSide.row,
    alignItems: 'center',
    gap: theme.space.xxs,
    borderRadius: theme.radius.chip,
    borderWidth: theme.border.line,
    borderColor: theme.color.correct.ink,
    backgroundColor: theme.color.correct.bg,
    paddingHorizontal: theme.space.sm,
    paddingVertical: theme.space.xxxs,
  },
  tagText: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.correct.text,
  },
  change: {
    minHeight: theme.size.touch,
    minWidth: theme.size.touch,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.space.sm,
  },
  shortcut: { minHeight: theme.size.touch },
});
