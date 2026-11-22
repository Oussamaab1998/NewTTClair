/**
 * A closed exercise's tag (D95, mockup 6b): a lock shape and the word
 * «Verrouillé», never a colour alone. Its row stays pressable: the tap opens
 * the code screen (LessonScreen's guard). Shown only when the account's lock
 * is on (`useAccount().gate`), so screens without the provider are unchanged.
 */
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { useTranslation } from 'react-i18next';

import { theme } from '../../theme';

const VIEW = '0 0 24 24';

/** A padlock (react-native-svg, 24-unit grid). Decorative: the word says it. */
export function LockIcon({
  size = theme.font.size.small,
  color = theme.color.ink,
}: {
  size?: number;
  color?: string;
}) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox={VIEW}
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
        d="M8 11V8a4 4 0 0 1 8 0v3"
        fill="none"
        stroke={color}
        strokeWidth={theme.border.thick}
        strokeLinecap="round"
      />
    </Svg>
  );
}

/** The lock and «Verrouillé»; read as «<title>, verrouillé. Un code d’activation l’ouvre.» */
export function LockTag({ title, testID }: { title: string; testID?: string }) {
  const { t } = useTranslation();
  return (
    <View
      style={styles.tag}
      accessible
      accessibilityLabel={t('account.lock.a11y', { title })}
      testID={testID}
    >
      <LockIcon />
      <Text style={styles.text}>{t('account.lock.locked')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  // The word in French (LTR), the lock before it.
  tag: {
    flexDirection: theme.mathSide.row,
    alignItems: 'center',
    gap: theme.space.xxs,
    paddingHorizontal: theme.space.xs,
    borderRadius: theme.radius.tag,
    borderWidth: theme.border.line,
    borderColor: theme.color.borderControl,
    backgroundColor: theme.color.surfaceMuted,
  },
  text: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.ink,
    writingDirection: 'ltr',
  },
});
