/**
 * Openings (docs/ADMIN_DASHBOARD_PLAN.md §2b): during an opening the owner
 * made with a card, the home shows it on top: «Ouvert pour toi», its title
 * («Logarithme népérien», «Toute l'app»), «Gratuit jusqu'au dim. 21 déc.» and
 * «Commencer», which opens its chapter (the chapter of its exercise, or the
 * exercise list for the whole app). Nothing with full access. Shown once ⇒
 * an `opening seen` event (ids only).
 */
import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { useAccount } from '../../../account/AccountProvider';
import { isOn, type Opening } from '../../../account/openings';
import { chaptersOfExercise, trackFor } from '../../../content/curriculum';
import type { StudentClass } from '../chapters/chapters';
import { theme } from '../../../theme';
import { OpenLockIcon, shortDate } from '../OpeningTag';
import type { HomeList } from './HomeScreen';

/** Where «Commencer» goes: the opening's chapter, its exercise's chapter in his class, or all. */
export function cardTarget(o: Opening, trackId: string | null): HomeList {
  if (o.chapterId) {
    return { kind: 'chapter', chapterId: o.chapterId };
  }
  const first = o.exercises[0];
  if (first) {
    const chapters = chaptersOfExercise(first);
    const mine =
      chapters.find(c => trackId !== null && c.id.startsWith(`${trackId}.`)) ??
      chapters[0];
    if (mine) {
      return { kind: 'chapter', chapterId: mine.id };
    }
  }
  return { kind: 'all' };
}

export function OpeningCard({
  cls,
  onList,
}: {
  cls: StudentClass | null;
  onList: (list: HomeList) => void;
}) {
  const trackId = cls ? trackFor(cls.year, cls.section)?.id ?? null : null;
  const { t } = useTranslation('openings');
  const { card, cardSeen } = useAccount();
  useEffect(() => {
    if (card) {
      cardSeen(card);
    }
    // Logged once per opening: the id is what counts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [card?.id]);
  // The card is read when the account changes: past its end, it goes.
  if (!card || !isOn(card, Date.now())) {
    return null;
  }
  const date = shortDate(card.endsAt, t as unknown as (key: string) => string);
  return (
    <View
      style={styles.card}
      testID="home-opening"
      accessible={false}
    >
      <View style={styles.top}>
        <OpenLockIcon />
        <Text style={styles.kicker}>{t('card.kicker')}</Text>
      </View>
      <Text style={styles.title} accessibilityLanguage="fr">
        {card.title}
      </Text>
      <Text style={styles.until}>{t('card.until', { date })}</Text>
      <Pressable
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        onPress={() => onList(cardTarget(card, trackId))}
        accessibilityRole="button"
        accessibilityLabel={`${t('card.start')}. ${t('card.a11y', {
          title: card.title,
          date,
        })}`}
        testID="home-opening-start"
      >
        <Text style={styles.buttonText}>{t('card.start')}</Text>
      </Pressable>
    </View>
  );
}

// French lines read left to right (the French frame, theme.frame).
const ltr = {
  textAlign: theme.frame.textAlign,
  writingDirection: 'ltr',
} as const;

const styles = StyleSheet.create({
  card: {
    borderRadius: theme.radius.hero,
    borderWidth: theme.border.line,
    borderColor: theme.feedback.success.text,
    backgroundColor: theme.feedback.success.surface,
    padding: theme.space.lg,
    gap: theme.space.xs,
  },
  top: {
    flexDirection: theme.frame.row,
    alignItems: 'center',
    gap: theme.space.xxs,
  },
  kicker: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.bold,
    color: theme.feedback.success.text,
    ...ltr,
  },
  title: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.ink,
    ...ltr,
  },
  until: { ...theme.font.small, color: theme.color.inkMuted, ...ltr },
  button: {
    alignSelf: theme.frame.startAlign,
    minHeight: theme.size.touch,
    justifyContent: 'center',
    paddingHorizontal: theme.space.lg,
    marginTop: theme.space.xs,
    borderRadius: theme.radius.button,
    backgroundColor: theme.color.inkFill,
  },
  pressed: { opacity: theme.opacity.pressed },
  buttonText: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.textOnInverse,
    ...ltr,
  },
});
