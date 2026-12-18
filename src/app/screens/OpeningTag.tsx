/**
 * Openings (docs/ADMIN_DASHBOARD_PLAN.md §2b): an exercise the owner opened
 * for free gets this tag in place of the lock: an open padlock and
 * «Ouvert · encore 3 jours» (words, not a colour alone), read as «<title>,
 * ouvert gratuitement jusqu'au dim. 21 déc.». Nothing when no opening opens
 * it (or with full access, or without the account's lock).
 */
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { useTranslation } from 'react-i18next';

import { useAccount } from '../../account/AccountProvider';
import { daysLeft } from '../../account/openings';
import { theme } from '../../theme';

/** «dim. 21 déc.» in Tunisia (UTC+1), with the namespace's short names. */
export function shortDate(
  at: number,
  t: (key: string) => string,
): string {
  const d = new Date(at - 1 + 3_600_000);
  return `${t(`day.d${d.getUTCDay()}`)} ${d.getUTCDate()} ${t(
    `month.m${d.getUTCMonth() + 1}`,
  )}`;
}

/** An open padlock (its shackle lifted). Decorative: the words say it. */
export function OpenLockIcon({
  size = theme.font.size.small,
  color = theme.feedback.success.text,
}: {
  size?: number;
  color?: string;
}) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
    >
      <Rect
        x="5"
        y="11"
        width="14"
        height="10"
        rx="2"
        fill="none"
        stroke={color}
        strokeWidth={theme.border.thick}
      />
      <Path
        d="M8 11V7a4 4 0 0 1 7.6-1.8"
        fill="none"
        stroke={color}
        strokeWidth={theme.border.thick}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function OpeningTag({
  exerciseId,
  title,
  testID,
}: {
  exerciseId: string;
  title: string;
  testID?: string;
}) {
  const { t } = useTranslation('openings');
  const o = useAccount().openingOf(exerciseId);
  if (!o) {
    return null;
  }
  const tr = t as unknown as (key: string) => string;
  return (
    <View
      style={styles.tag}
      accessible
      accessibilityLabel={t('tag.a11y', {
        title,
        date: shortDate(o.endsAt, tr),
      })}
      testID={testID}
    >
      <OpenLockIcon />
      <Text style={styles.text}>
        {t('tag.days', { count: daysLeft(o, Date.now()) })}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  // As LockTag: the word in French (LTR), the padlock before it.
  tag: {
    flexDirection: theme.mathSide.row,
    alignItems: 'center',
    gap: theme.space.xxs,
    paddingHorizontal: theme.space.xs,
    borderRadius: theme.radius.tag,
    borderWidth: theme.border.line,
    borderColor: theme.feedback.success.text,
    backgroundColor: theme.feedback.success.surface,
  },
  text: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.bold,
    color: theme.feedback.success.text,
    writingDirection: 'ltr',
  },
});
