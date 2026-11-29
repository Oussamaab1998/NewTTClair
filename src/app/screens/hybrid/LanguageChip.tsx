/**
 * «Derja | FR» on the lesson board (D114, canvas «Derja ou français
 * simple», board 2): the language of the tutor's explanations, switched at
 * once and kept for the next lessons. Only where the exercise has French
 * twins: a switch that changes nothing would look broken.
 */
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  setExplainLanguage,
  useExplainLanguage,
  type ExplainLanguage,
} from '../../../i18n/explain';
import { theme } from '../../../theme';

const CHOICES: readonly ExplainLanguage[] = ['ar', 'fr'];

export function LanguageChip() {
  const { t } = useTranslation();
  const now = useExplainLanguage();
  return (
    <View
      style={styles.group}
      accessibilityRole="radiogroup"
      accessibilityLabel={t('hybrid.language.a11y')}
      testID="language-chip"
    >
      {CHOICES.map(lang => {
        const on = lang === now;
        return (
          <Pressable
            key={lang}
            onPress={() => setExplainLanguage(lang)}
            style={[styles.choice, on && styles.choiceOn]}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            hitSlop={theme.space.sm}
            testID={`language-chip-${lang}`}
          >
            <Text style={[styles.text, on && styles.textOn]}>
              {t(`hybrid.language.${lang}`)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Whether a content file has French twins (`"simple"`) anywhere. */
export function hasFrenchTwins(...raws: readonly unknown[]): boolean {
  const walk = (v: unknown): boolean =>
    Array.isArray(v)
      ? v.some(walk)
      : v !== null && typeof v === 'object'
      ? Object.entries(v).some(
          ([k, x]) => (k === 'simple' && typeof x === 'string') || walk(x),
        )
      : false;
  return raws.some(walk);
}

const styles = StyleSheet.create({
  group: {
    // At the reading end of the card's header, away from «Maintenant».
    alignSelf: theme.reading.endAlign,
    flexDirection: 'row',
    gap: theme.space.xxs,
    padding: theme.space.xxs,
    borderRadius: theme.radius.chip,
    backgroundColor: theme.color.surfaceMuted,
  },
  choice: {
    // With its hitSlop, a touch target of at least 44 pt.
    minHeight: theme.space.xxl * 2,
    paddingHorizontal: theme.space.md,
    borderRadius: theme.radius.chip,
    alignItems: 'center',
    justifyContent: 'center',
  },
  choiceOn: { backgroundColor: theme.color.inkFill },
  text: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.textPrimary,
    writingDirection: 'ltr',
  },
  textOn: { color: theme.color.textOnAccent },
});
