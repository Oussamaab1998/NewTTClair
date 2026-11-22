/**
 * The end of a question (mockup 5a): the errors the engine named in it (two
 * at most), each with its French title, his line crossed out, his own fix,
 * the rule, «Revoir» and «Toutes mes erreurs». «S'entraîner maintenant»
 * comes with the training (docs/MISTAKES_PLAN.md, stage 4).
 */
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { ErrorView } from '../../../mistakes/view';
import { theme } from '../../../theme';
import { ErrorLine } from './parts';

/** Shape cue of the card (not text: no i18n). */
const MARK = '!';
/** Errors shown at the end of a question; the others are in «Mes erreurs». */
export const ERRORS_MET_MAX = 2;

export function ErrorsMet({
  errors,
  onReview,
  onAll,
}: {
  errors: readonly ErrorView[];
  onReview: (id: string) => void;
  onAll: () => void;
}) {
  const { t } = useTranslation();
  return (
    <>
      {errors.slice(0, ERRORS_MET_MAX).map(v => (
        <View key={v.id} style={styles.card} testID={`errors-met-${v.id}`}>
          <View style={styles.top}>
            <Text style={styles.mark}>{MARK}</Text>
            <Text style={styles.head}>{t('errors.end.title')}</Text>
            <Text style={styles.tag}>{t('errors.end.added')}</Text>
          </View>
          <Text style={styles.title}>{v.title}</Text>
          {v.his.kind === 'line' && (
            <View style={styles.lines}>
              <ErrorLine raw={v.his.raw} kind="wrote" label />
              {v.fixed !== null && (
                <ErrorLine raw={v.fixed} kind="fixed" label />
              )}
            </View>
          )}
          <Text style={styles.text}>{v.why}</Text>
          <Pressable
            style={styles.primary}
            accessibilityRole="button"
            testID={`errors-met-review-${v.id}`}
            onPress={() => onReview(v.id)}
          >
            <Text style={styles.primaryText}>{t('errors.review')}</Text>
          </Pressable>
          <Pressable
            style={styles.secondary}
            accessibilityRole="button"
            testID="errors-met-all"
            onPress={onAll}
          >
            <Text style={styles.secondaryText}>{t('errors.end.all')}</Text>
          </Pressable>
        </View>
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: theme.space.lg,
    gap: theme.space.sm,
    borderRadius: theme.radius.card,
    borderWidth: theme.border.line,
    borderColor: theme.color.draft.border,
    backgroundColor: theme.color.draft.bg,
  },
  top: {
    flexDirection: theme.mathSide.row,
    alignItems: 'center',
    gap: theme.space.sm,
  },
  mark: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.draft.text,
  },
  head: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.textPrimary,
    flex: 1,
  },
  tag: {
    ...theme.font.small,
    color: theme.color.textPrimary,
    borderWidth: theme.border.thin,
    borderColor: theme.color.inkEdge,
    borderRadius: theme.radius.tag,
    paddingHorizontal: theme.space.xs,
  },
  title: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.textPrimary,
  },
  lines: {
    gap: theme.space.xs,
    padding: theme.space.sm,
    borderRadius: theme.radius.chip,
    backgroundColor: theme.color.card,
  },
  text: { ...theme.font.body, color: theme.color.textPrimary },
  primary: {
    minHeight: theme.size.touch,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: theme.radius.button,
    backgroundColor: theme.color.inkFill,
  },
  primaryText: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.textOnAccent,
  },
  secondary: {
    minHeight: theme.size.touch,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: theme.radius.button,
    borderWidth: theme.border.line,
    borderColor: theme.color.inkEdge,
  },
  secondaryText: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.textPrimary,
  },
});
