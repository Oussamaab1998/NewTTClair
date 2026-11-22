/**
 * «Mes erreurs» (mockup 5b): his errors grouped by chapter, filtered by
 * status. Each card: the status (a shape and a word), where he made it, its
 * French title, his line crossed out, his own fix if he wrote one, and
 * «Revoir». No score, no level, no count (D8). «S'entraîner» comes with the
 * training (docs/MISTAKES_PLAN.md, stage 4).
 * « Cahier vivant » (mockup 3b, docs/REDESIGN_PLAN.md stage 7): read left to
 * right (a French tab screen, default 1), the filters as one segmented
 * control, each error a corrected copy with the red-pencil margin line.
 */
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { RichView } from '../../../lesson/feed/RichView';
import {
  ERROR_FILTERS,
  errorGroups,
  type ErrorFilter,
  type ErrorView,
} from '../../../mistakes/view';
import { theme } from '../../../theme';
import { ErrorLine, StatusPill } from './parts';

const BACK_MARK = '←';

export function MistakesHeader({
  title,
  subtitle,
  onBack,
}: {
  title: string;
  subtitle: string;
  onBack: () => void;
}) {
  const { t } = useTranslation();
  return (
    <View style={styles.header}>
      <Pressable
        style={styles.headerButton}
        accessibilityRole="button"
        accessibilityLabel={t('errors.back')}
        testID="errors-back"
        onPress={onBack}
      >
        <Text style={styles.headerMark}>{BACK_MARK}</Text>
      </Pressable>
      <View style={styles.headerTitle}>
        <Text style={styles.headerText}>{title}</Text>
        <Text style={styles.headerSub}>{subtitle}</Text>
      </View>
    </View>
  );
}

function ErrorCard({ v, onReview }: { v: ErrorView; onReview: () => void }) {
  const { t } = useTranslation();
  return (
    <View style={styles.card} testID={`error-card-${v.id}`}>
      <View style={styles.margin} />
      <View style={styles.cardTop}>
        <StatusPill status={v.status} />
        <Text style={styles.where} numberOfLines={1}>
          {t('errors.where', {
            exercise: v.exerciseName,
            question: v.questionLabel,
          })}
        </Text>
      </View>
      <Text style={styles.title}>{v.title}</Text>
      {v.his.kind === 'line' ? (
        <ErrorLine raw={v.his.raw} kind="wrote" />
      ) : (
        <View style={styles.picked}>
          <Text style={styles.pickedLabel}>{t('errors.picked')}</Text>
          <RichView rich={v.his.text} />
        </View>
      )}
      {v.fixed !== null && <ErrorLine raw={v.fixed} kind="fixed" />}
      <Pressable
        style={styles.review}
        accessibilityRole="button"
        testID={`error-review-${v.id}`}
        onPress={onReview}
      >
        <Text style={styles.reviewText}>{t('errors.review')}</Text>
      </Pressable>
    </View>
  );
}

export function MistakesList({
  views,
  filter,
  onFilter,
  onReview,
  onBack,
}: {
  views: readonly ErrorView[];
  filter: ErrorFilter;
  onFilter: (f: ErrorFilter) => void;
  onReview: (id: string) => void;
  onBack: () => void;
}) {
  const { t } = useTranslation();
  const groups = errorGroups(views, filter);
  return (
    <View style={styles.root} testID="errors-list">
      <MistakesHeader
        title={t('errors.title')}
        subtitle={t('errors.subtitle')}
        onBack={onBack}
      />
      <ScrollView contentContainerStyle={styles.content}>
        {views.length === 0 ? (
          <View style={styles.empty} testID="errors-empty">
            <Text style={styles.title}>{t('errors.emptyTitle')}</Text>
            <Text style={styles.text}>{t('errors.emptyText')}</Text>
          </View>
        ) : (
          <>
            <View
              style={styles.filters}
              accessibilityRole="radiogroup"
              accessibilityLabel={t('errors.filtersA11y')}
            >
              {ERROR_FILTERS.map(f => (
                <Pressable
                  key={f}
                  style={[styles.filter, f === filter && styles.filterOn]}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: f === filter }}
                  testID={`errors-filter-${f}`}
                  onPress={() => onFilter(f)}
                >
                  <Text
                    style={[
                      styles.filterText,
                      f === filter && styles.filterTextOn,
                    ]}
                  >
                    {t(`errors.filters.${f}`)}
                  </Text>
                </Pressable>
              ))}
            </View>
            {groups.map(g => (
              <View key={g.group} style={styles.group}>
                <Text style={styles.groupTitle}>{g.group}</Text>
                {g.items.map(v => (
                  <ErrorCard key={v.id} v={v} onReview={() => onReview(v.id)} />
                ))}
              </View>
            ))}
          </>
        )}
      </ScrollView>
    </View>
  );
}

export const listStyles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.color.backgroundApp },
  content: {
    padding: theme.layout.gutter,
    gap: theme.space.lg,
    paddingBottom: theme.space.section,
  },
});

const styles = StyleSheet.create({
  ...listStyles,
  header: {
    flexDirection: theme.frame.row,
    alignItems: 'center',
    paddingHorizontal: theme.layout.gutter,
    paddingTop: theme.space.md,
    paddingBottom: theme.space.xs,
    gap: theme.space.md,
  },
  headerButton: {
    width: theme.size.touch,
    height: theme.size.touch,
    borderRadius: theme.size.touch / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.color.surfaceCard,
  },
  headerMark: { ...theme.font.header, color: theme.color.textPrimary },
  headerTitle: { flex: 1 },
  headerText: {
    ...theme.font.screenTitle,
    color: theme.color.textPrimary,
    textAlign: theme.frame.textAlign,
  },
  headerSub: {
    ...theme.font.small,
    color: theme.color.textSecondary,
    textAlign: theme.frame.textAlign,
  },
  // One segmented control on a sunken track (mockup 3b).
  filters: {
    flexDirection: theme.frame.row,
    gap: theme.space.xxs,
    padding: theme.space.xxs,
    borderRadius: theme.radius.button,
    backgroundColor: theme.color.sunken,
  },
  filter: {
    flex: 1,
    minHeight: theme.size.touch - theme.space.xxs,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.space.xxs,
    borderRadius: theme.radius.chip,
  },
  filterOn: { backgroundColor: theme.color.card },
  filterText: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.medium,
    color: theme.color.textPrimary,
  },
  filterTextOn: { fontFamily: theme.font.family.ui.extraBold },
  group: { gap: theme.space.sm },
  groupTitle: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.extraBold,
    letterSpacing: theme.font.paperSource.letterSpacing,
    color: theme.color.textSecondary,
    textAlign: theme.frame.textAlign,
  },
  // A corrected copy: white, the red-pencil margin line down its start side.
  card: {
    backgroundColor: theme.color.card,
    borderRadius: theme.radius.tile,
    paddingVertical: theme.space.xl,
    paddingHorizontal: theme.space.xl,
    paddingStart: theme.space.section + theme.space.md,
    gap: theme.space.sm,
    overflow: 'hidden',
  },
  margin: {
    position: 'absolute',
    ...theme.frame.startEdge(theme.space.section - theme.space.xxs),
    top: 0,
    bottom: 0,
    width: theme.border.line,
    backgroundColor: theme.color.error.noteBorder,
  },
  cardTop: {
    flexDirection: theme.mathSide.row,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.space.sm,
  },
  where: {
    ...theme.font.small,
    color: theme.color.textSecondary,
    flexShrink: 1,
  },
  title: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.extraBold,
    color: theme.color.textPrimary,
  },
  text: { ...theme.font.body, color: theme.color.textPrimary },
  picked: { gap: theme.space.xxs },
  pickedLabel: { ...theme.font.small, color: theme.color.error.ink },
  review: {
    minHeight: theme.size.touch + theme.space.xs,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: theme.radius.button,
    backgroundColor: theme.color.inkFill,
  },
  reviewText: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.extraBold,
    color: theme.color.textOnAccent,
  },
  empty: { gap: theme.space.sm, padding: theme.space.lg },
});
