/**
 * The onboarding's last page (D114, canvas «Derja ou français simple»,
 * board 1): the language of the tutor's explanations. Each choice shows the
 * same sentence in its language, with the formula that stays the same. The
 * choice applies at once and is kept; «Derja | FR» on the lesson board
 * changes it later.
 */
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ONBOARDING } from '../../../content/onboardingExamples';
import type { ExplainLanguage } from '../../../i18n/explain';
import { RichText } from '../../../lesson/blocks/RichText';
import { MathBlock } from '../../../lesson/math/MathBlock';
import { theme } from '../../../theme';

export function LanguageStep({
  value,
  onChange,
}: {
  value: ExplainLanguage;
  onChange: (lang: ExplainLanguage) => void;
}) {
  const { t } = useTranslation();
  const ex = ONBOARDING.language;
  const card = (lang: ExplainLanguage, body: React.ReactNode) => {
    const on = value === lang;
    return (
      <Pressable
        onPress={() => onChange(lang)}
        style={[styles.card, on && styles.cardOn]}
        accessibilityRole="radio"
        accessibilityState={{ selected: on }}
        testID={`onboarding-language-${lang}`}
      >
        <View style={styles.cardHead}>
          <View style={[styles.dot, on && styles.dotOn]} />
          <View style={styles.cardTitles}>
            <Text style={styles.cardTitle}>
              {t(`onboarding.language.${lang}`)}
            </Text>
            <Text style={styles.cardSub}>
              {t(`onboarding.language.${lang}Sub`)}
            </Text>
          </View>
        </View>
        <View style={styles.sample}>{body}</View>
        <MathBlock latex={ex.math} fontSize={theme.font.size.reading} />
      </Pressable>
    );
  };
  return (
    <View style={styles.root} accessibilityRole="radiogroup">
      <Text style={styles.title}>{t('onboarding.language.title')}</Text>
      <Text style={styles.lead}>{t('onboarding.language.lead')}</Text>
      {card(
        'ar',
        <RichText runs={ex.derja} style={styles.derja} />,
      )}
      {card(
        'fr',
        <Text style={styles.french} accessibilityLanguage="fr">
          {ex.french}
        </Text>,
      )}
      <Text style={styles.later}>{t('onboarding.language.later')}</Text>
    </View>
  );
}

// French lines of the frame, at the reading start like the other pages.
const ltrStart = { textAlign: 'right', writingDirection: 'ltr' } as const;

const styles = StyleSheet.create({
  root: { gap: theme.space.lg },
  title: { ...theme.font.screenTitle, color: theme.color.ink, ...ltrStart },
  lead: { ...theme.font.small, color: theme.color.inkMuted, ...ltrStart },
  card: {
    gap: theme.space.sm,
    padding: theme.space.lg,
    borderRadius: theme.radius.card,
    borderWidth: theme.border.thin,
    borderColor: theme.color.border,
    backgroundColor: theme.color.card,
  },
  cardOn: {
    borderWidth: theme.border.thick,
    borderColor: theme.color.penFill,
    backgroundColor: theme.color.surfaceMuted,
  },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.md,
  },
  dot: {
    width: theme.space.xl,
    height: theme.space.xl,
    borderRadius: theme.space.xl,
    borderWidth: theme.border.thick,
    borderColor: theme.color.inkMuted,
    backgroundColor: theme.color.card,
  },
  dotOn: {
    borderWidth: theme.space.xs,
    borderColor: theme.color.penFill,
  },
  cardTitles: { flex: 1, gap: theme.space.xxs },
  cardTitle: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.ink,
    ...ltrStart,
  },
  cardSub: { ...theme.font.small, color: theme.color.inkMuted, ...ltrStart },
  sample: {
    padding: theme.space.md,
    borderRadius: theme.radius.button,
    backgroundColor: theme.color.paper,
  },
  derja: {
    fontSize: theme.font.size.reading,
    fontFamily: theme.font.family.ui.regular,
    color: theme.color.ink,
  },
  french: {
    fontSize: theme.font.size.reading,
    fontFamily: theme.font.family.ui.regular,
    color: theme.color.ink,
    writingDirection: 'ltr',
    textAlign: 'left',
  },
  later: {
    ...theme.font.small,
    color: theme.color.inkMuted,
    textAlign: 'center',
    writingDirection: 'ltr',
  },
});
