/**
 * «Ton compte est activé» (mockup 6e): a big check, the end date, what is
 * open now; «Ouvrir « … »» when a locked exercise opened the flow, and
 * «Retour à l'accueil».
 */
import React from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import { useAccount } from '../../../account/AccountProvider';
import { theme } from '../../../theme';
import {
  AccountScreen,
  Button,
  CHECK_MARK,
  exerciseTitle,
  styles as shared,
  useFormatDay,
} from './parts';

const POINTS = [
  'account.done.point1',
  'account.done.point2',
  'account.done.point3',
] as const;

export function DoneScreen({
  validUntil,
  exerciseId,
  onOpenExercise,
  onHome,
}: {
  /** The access's end date (from the code); else the account's. */
  validUntil: number | null;
  exerciseId: string | null;
  onOpenExercise?: ((exerciseId: string) => void) | undefined;
  onHome: () => void;
}) {
  const { t } = useTranslation();
  const day = useFormatDay();
  const account = useAccount();
  const until = validUntil ?? account.state.access.validUntil;
  const name = exerciseTitle(exerciseId);
  const canOpen = exerciseId && name !== null && onOpenExercise;
  return (
    <AccountScreen testID="account-done" onBack={onHome}>
      <View style={styles.top}>
        <View style={styles.badge}>
          <Text style={styles.badgeMark}>{CHECK_MARK}</Text>
        </View>
        <Text style={styles.title} accessibilityRole="header">
          {t('account.done.title')}
        </Text>
        {until !== null && (
          <Text style={styles.text} testID="account-done-text">
            {t('account.done.text', { date: day(until) })}
          </Text>
        )}
      </View>
      <View style={shared.card}>
        <Text style={shared.section}>{t('account.done.what')}</Text>
        {POINTS.map(k => (
          <View key={k} style={shared.row}>
            <Text style={shared.okMark}>{CHECK_MARK}</Text>
            <Text style={[shared.text, shared.grow]}>{t(k)}</Text>
          </View>
        ))}
      </View>
      {canOpen ? (
        <>
          <Button
            label={t('account.done.open', { title: name })}
            onPress={() => onOpenExercise(exerciseId)}
            testID="account-done-open"
          />
          <Button
            kind="secondary"
            label={t('account.done.home')}
            onPress={onHome}
            testID="account-done-home"
          />
        </>
      ) : (
        <Button
          label={t('account.done.home')}
          onPress={onHome}
          testID="account-done-home"
        />
      )}
    </AccountScreen>
  );
}

const styles = StyleSheet.create({
  top: {
    alignItems: 'center',
    gap: theme.space.sm,
    paddingVertical: theme.space.lg,
  },
  badge: {
    width: theme.size.warmupBadge,
    height: theme.size.warmupBadge,
    borderRadius: theme.size.warmupBadge / 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: theme.border.thick,
    borderColor: theme.color.correct.ink,
    backgroundColor: theme.color.correct.bg,
  },
  badgeMark: {
    ...theme.font.screenTitle,
    color: theme.color.correct.ink,
  },
  title: {
    ...theme.font.screenTitle,
    color: theme.color.textPrimary,
    textAlign: 'center',
    writingDirection: 'ltr',
  },
  text: {
    ...theme.font.body,
    color: theme.color.textPrimary,
    textAlign: 'center',
    writingDirection: 'ltr',
  },
});
