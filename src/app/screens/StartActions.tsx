/**
 * How an exercise is opened (owner, 2026-11-22, with the redesign): «Commencer»
 * before he starts it; once started, «Continuer» (to the question he is at)
 * and «Recommencer» side by side. Used by the exercise list, a chapter's
 * exercises and the exam paper screen. «Recommencer» opens the reset dialog
 * (D25: it asks first; his history is kept).
 */
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { theme } from '../../theme';

export function StartActions({
  started,
  goLabel,
  onGo,
  onReset,
  goTestID,
  resetTestID,
}: {
  started: boolean;
  /** «Continuer à la question 1.b», «Continuer», «Commencer» (the caller knows which). */
  goLabel: string;
  onGo: () => void;
  /** Absent: no reset here (tests without stores). */
  onReset: (() => void) | undefined;
  goTestID: string;
  resetTestID: string;
}) {
  const { t } = useTranslation();
  return (
    <View style={styles.row}>
      <Pressable
        onPress={onGo}
        style={({ pressed }) => [styles.go, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel={goLabel}
        testID={goTestID}
      >
        <Text style={styles.goText} numberOfLines={2}>
          {goLabel}
        </Text>
      </Pressable>
      {started && onReset && (
        <Pressable
          onPress={onReset}
          style={({ pressed }) => [styles.reset, pressed && styles.pressed]}
          accessibilityRole="button"
          testID={resetTestID}
        >
          <Text style={styles.resetText}>{t('reset.link')}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  // Reading order: «Continuer» first (at the right), «Recommencer» after it.
  row: { flexDirection: theme.reading.row, gap: theme.space.sm },
  go: {
    flex: 1,
    minHeight: theme.size.touch + theme.space.xs,
    borderRadius: theme.radius.button,
    backgroundColor: theme.color.inkFill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.space.md,
  },
  goText: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.extraBold,
    color: theme.color.textOnAccent,
    textAlign: 'center',
    writingDirection: 'ltr',
  },
  reset: {
    minHeight: theme.size.touch + theme.space.xs,
    borderRadius: theme.radius.button,
    backgroundColor: theme.color.wash,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.space.lg,
  },
  resetText: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.ink,
    writingDirection: 'ltr',
  },
  pressed: { opacity: theme.opacity.pressed },
});
