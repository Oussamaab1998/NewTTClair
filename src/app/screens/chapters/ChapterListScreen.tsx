/**
 * «Chapitres»: the student's official chapter list (« Cahier vivant » mockup
 * 1b, docs/REDESIGN_PLAN.md stage 6): the class, one quiet line of counts,
 * the chapters that have exercises now (or an honest «in the works» card),
 * then the whole programme as a route by domain, with a one-line domain
 * filter. A chapter without exercises is a short row on the route that says
 * «Bientôt» with a clock and a dashed stop (never colour alone). All the
 * words are French (owner, 2026-11-19), read left to right (default 1).
 */
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import type { Domain } from '../../../content/curriculum';
import { theme } from '../../../theme';
import type { ChapterList, ChapterRow } from './chapters';
import {
  ChapterDomainIcon,
  ClockIcon,
  PencilIcon,
  SchoolIcon,
  HourglassIcon,
} from './icons';

const BACK_MARK = '←';
const OPEN_MARK = '›';
const SEP = ' · ';

export interface ChapterListScreenProps {
  list: ChapterList;
  /** "Bac · Sciences expérimentales" (an LTR run). */
  classLabel: string;
  filter: Domain | 'all';
  onFilter: (f: Domain | 'all') => void;
  onChangeClass: () => void;
  onOpenChapter: (chapterId: string) => void;
  onBack?: () => void;
}

export function ChapterListScreen(p: ChapterListScreenProps) {
  const { t } = useTranslation();
  const total = p.list.track.chapters.length;
  const groups = p.list.groups.filter(
    g => p.filter === 'all' || g.domain === p.filter,
  );
  const availableLine = `${p.list.available.length} ${t(
    'chapters.withExercises',
  )}`;
  const totalLine = `${total} ${t('chapters.inProgramme')}`;
  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
      testID="chapter-list"
    >
      <View style={styles.headRow}>
        {p.onBack && (
          <Pressable
            style={styles.back}
            onPress={p.onBack}
            accessibilityRole="button"
            accessibilityLabel={t('hybrid.back')}
            testID="chapters-back"
            hitSlop={theme.space.sm}
          >
            <Text style={styles.backMark}>{BACK_MARK}</Text>
          </Pressable>
        )}
        <View style={styles.grow} />
        <Pressable
          style={({ pressed }) => [styles.classChip, pressed && styles.pressed]}
          onPress={p.onChangeClass}
          accessibilityRole="button"
          accessibilityLabel={`${t('chapters.changeA11y')}: ${p.classLabel}`}
          testID="chapters-change-class"
        >
          <SchoolIcon size={theme.font.size.callout} color={theme.color.pen} />
          <Text style={styles.classText}>{p.classLabel}</Text>
          <Text style={styles.changeText}>{t('chapters.change')}</Text>
        </Pressable>
      </View>
      <Text style={styles.title} accessibilityRole="header">
        {t('chapters.title')}
      </Text>
      <View style={styles.counts}>
        <Text
          style={styles.countText}
          testID="tile-available"
          accessibilityLabel={`${p.list.available.length} ${t(
            'chapters.withExercises',
          )}`}
        >
          {availableLine}
        </Text>
        <Text style={styles.countText}>{SEP}</Text>
        <Text
          style={styles.countText}
          testID="tile-total"
          accessibilityLabel={totalLine}
        >
          {totalLine}
        </Text>
      </View>
      {p.list.available.length > 0 ? (
        <>
          <Text style={styles.section}>{t('chapters.startNow')}</Text>
          {p.list.available.map(r => (
            <NowCard key={r.chapter.id} row={r} onOpen={p.onOpenChapter} />
          ))}
        </>
      ) : (
        <View style={styles.empty} testID="chapters-empty">
          <HourglassIcon
            size={theme.size.homeIcon}
            color={theme.color.borderControl}
          />
          <Text style={styles.emptyTitle}>{t('chapters.emptyTitle')}</Text>
          <Text style={styles.emptyBody}>{t('chapters.emptyBody')}</Text>
        </View>
      )}
      <Text style={styles.section}>{t('chapters.wholeProgramme')}</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filtersScroll}
        contentContainerStyle={styles.filters}
      >
        {(['all', ...p.list.groups.map(g => g.domain)] as const).map(f => {
          const on = p.filter === f;
          return (
            <Pressable
              key={f}
              style={[styles.filter, on && styles.filterOn]}
              onPress={() => p.onFilter(f)}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              testID={`chapters-filter-${f}`}
            >
              {f !== 'all' && (
                <ChapterDomainIcon
                  domain={f}
                  size={theme.font.size.callout}
                  color={on ? theme.color.textOnAccent : theme.color.ink}
                />
              )}
              <Text style={[styles.filterText, on && styles.filterTextOn]}>
                {f === 'all' ? t('chapters.all') : t(`chapters.domain.${f}`)}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
      {groups.map(g => (
        <View
          key={g.domain}
          style={styles.group}
          testID={`chapters-group-${g.domain}`}
        >
          <View style={styles.groupHead}>
            <ChapterDomainIcon
              domain={g.domain}
              size={theme.font.size.callout}
              color={theme.color.inkMuted}
            />
            <Text style={styles.groupTitle}>
              {t(`chapters.domain.${g.domain}`)}
            </Text>
          </View>
          <View style={styles.route}>
            <View style={styles.routeLine} />
            {g.rows.map(r => (
              <Row key={r.chapter.id} row={r} onOpen={p.onOpenChapter} />
            ))}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

function IconSquare({ row, muted }: { row: ChapterRow; muted?: boolean }) {
  return (
    <View style={[styles.icon, muted && styles.iconMuted]}>
      <ChapterDomainIcon
        domain={row.chapter.domain}
        size={theme.font.size.title}
        color={muted ? theme.color.inkDisabled : theme.color.pen}
      />
    </View>
  );
}

/** A chapter that has exercises: a big white card with its progress. */
function NowCard({
  row,
  onOpen,
}: {
  row: ChapterRow;
  onOpen: (id: string) => void;
}) {
  const { t } = useTranslation();
  const share = row.totalParts ? row.doneParts / row.totalParts : 0;
  return (
    <Pressable
      style={({ pressed }) => [styles.now, pressed && styles.pressed]}
      onPress={() => onOpen(row.chapter.id)}
      accessibilityRole="button"
      accessibilityLabel={`${row.chapter.title.fr}, ${t('chapters.progress', {
        done: row.doneParts,
        total: row.totalParts,
      })}`}
      testID={`chapter-now-${row.chapter.id}`}
    >
      <View style={styles.rowLine}>
        <IconSquare row={row} />
        <View style={styles.nowText}>
          <Text style={styles.nowDomain}>
            {t(`chapters.domain.${row.chapter.domain}`)}
          </Text>
          <Text style={styles.nowTitle}>{row.chapter.title.fr}</Text>
        </View>
        <Text style={styles.openMark}>{OPEN_MARK}</Text>
      </View>
      <View style={styles.progressLine}>
        <View style={styles.bar}>
          <View
            style={[styles.barFill, { width: `${Math.round(share * 100)}%` }]}
          />
        </View>
        <Text style={styles.progressText}>
          {t('chapters.progress', {
            done: row.doneParts,
            total: row.totalParts,
          })}
        </Text>
      </View>
    </Pressable>
  );
}

/** A stop on the route: a chapter with its question count, or «Bientôt» on one short line. */
function Row({
  row,
  onOpen,
}: {
  row: ChapterRow;
  onOpen: (id: string) => void;
}) {
  const { t } = useTranslation();
  const soon = row.exercises.length === 0;
  return (
    <Pressable
      style={({ pressed }) => [
        styles.row,
        soon && styles.rowSoon,
        pressed && styles.pressed,
      ]}
      onPress={() => onOpen(row.chapter.id)}
      accessibilityRole="button"
      accessibilityLabel={`${row.chapter.title.fr}, ${
        soon
          ? t('chapters.soon')
          : t('chapters.questionsA11y', { n: row.totalParts })
      }`}
      testID={`chapter-row-${row.chapter.id}`}
    >
      <View style={[styles.stop, soon && styles.stopSoon]} />
      <View style={[styles.rowCard, soon && styles.rowCardSoon]}>
        <Text style={[styles.rowTitle, soon && styles.rowTitleSoon]}>
          {row.chapter.title.fr}
        </Text>
        {soon ? (
          <View style={[styles.tag, styles.tagSoon]}>
            <ClockIcon
              size={theme.font.size.small}
              color={theme.color.inkMuted}
            />
            <Text style={styles.tagSoonText}>{t('chapters.soon')}</Text>
          </View>
        ) : (
          <View style={[styles.tag, styles.tagOk]}>
            <PencilIcon
              size={theme.font.size.small}
              color={theme.color.correct.text}
            />
            <Text style={styles.tagOkText}>{row.totalParts}</Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}

// French lines, left to right (the French frame, theme.frame).
const ltr = {
  textAlign: theme.frame.textAlign,
  writingDirection: 'ltr',
} as const;
const STOP = theme.size.handoffMark;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.color.paper },
  content: {
    padding: theme.layout.gutter,
    paddingBottom: theme.space.scrollEnd,
    gap: theme.space.sm,
  },
  grow: { flex: 1 },
  headRow: {
    flexDirection: theme.frame.row,
    alignItems: 'center',
    gap: theme.space.md,
  },
  back: {
    width: theme.size.touch,
    height: theme.size.touch,
    borderRadius: theme.size.touch / 2,
    backgroundColor: theme.color.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backMark: { ...theme.font.header, color: theme.color.ink },
  title: {
    ...theme.font.screenTitle,
    fontSize: theme.font.size.title + theme.space.md,
    lineHeight: theme.font.size.title + theme.space.section,
    color: theme.color.ink,
    marginTop: theme.space.sm,
    ...ltr,
  },
  classChip: {
    flexDirection: theme.frame.row,
    alignItems: 'center',
    gap: theme.space.xs,
    minHeight: theme.size.touch - theme.space.xxs,
    paddingHorizontal: theme.space.lg,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.color.card,
  },
  classText: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.ink,
    writingDirection: 'ltr',
  },
  changeText: {
    fontFamily: theme.font.family.ui.bold,
    fontSize: theme.font.size.small,
    color: theme.color.pen,
    writingDirection: 'ltr',
  },
  pressed: { opacity: theme.opacity.pressed },
  counts: { flexDirection: theme.frame.row, flexWrap: 'wrap' },
  countText: { ...theme.font.small, color: theme.color.inkMuted, ...ltr },
  section: {
    ...theme.font.header,
    fontFamily: theme.font.family.ui.extraBold,
    color: theme.color.ink,
    marginTop: theme.space.lg,
    ...ltr,
  },
  now: {
    backgroundColor: theme.color.card,
    borderRadius: theme.radius.tile,
    padding: theme.space.xxl,
    gap: theme.space.md,
  },
  rowLine: {
    flexDirection: theme.frame.row,
    alignItems: 'center',
    gap: theme.space.md,
  },
  nowText: { flex: 1 },
  nowDomain: { ...theme.font.small, color: theme.color.inkMuted, ...ltr },
  nowTitle: {
    fontFamily: theme.font.family.ui.extraBold,
    fontSize: theme.font.size.bodyLarge,
    lineHeight: theme.font.lineHeight.body,
    color: theme.color.ink,
    ...ltr,
  },
  openMark: { ...theme.font.header, color: theme.color.pen },
  progressLine: {
    flexDirection: theme.frame.row,
    alignItems: 'center',
    gap: theme.space.sm,
  },
  bar: {
    flex: 1,
    height: theme.size.progressBar,
    borderRadius: theme.radius.xs,
    backgroundColor: theme.color.sunken,
    overflow: 'hidden',
  },
  // Fills from the reading start (left, in the French frame).
  barFill: {
    alignSelf: theme.frame.startAlign,
    height: '100%',
    backgroundColor: theme.color.subject.probability,
  },
  progressText: {
    ...theme.font.small,
    color: theme.color.inkMuted,
    writingDirection: 'ltr',
  },
  empty: {
    marginTop: theme.space.lg,
    alignItems: 'center',
    gap: theme.space.xs,
    padding: theme.space.xxl,
    borderRadius: theme.radius.tile,
    borderWidth: theme.border.line,
    borderStyle: 'dashed',
    borderColor: theme.color.borderControl,
    backgroundColor: theme.color.card,
  },
  emptyTitle: {
    fontFamily: theme.font.family.ui.bold,
    fontSize: theme.font.size.callout,
    lineHeight: theme.font.lineHeight.body,
    color: theme.color.ink,
    textAlign: 'center',
    writingDirection: 'ltr',
  },
  emptyBody: {
    ...theme.font.small,
    color: theme.color.inkMuted,
    textAlign: 'center',
    writingDirection: 'ltr',
  },
  // One line of domains; it scrolls sideways past the screen's edge.
  filtersScroll: { marginHorizontal: -theme.layout.gutter },
  filters: {
    flexDirection: theme.frame.row,
    gap: theme.space.xs,
    paddingHorizontal: theme.layout.gutter,
  },
  filter: {
    flexDirection: theme.frame.row,
    alignItems: 'center',
    gap: theme.space.xs,
    minHeight: theme.size.touch - theme.space.xxs,
    paddingHorizontal: theme.space.lg,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.color.card,
  },
  filterOn: { backgroundColor: theme.color.inkFill },
  filterText: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.ink,
    writingDirection: 'ltr',
  },
  filterTextOn: { color: theme.color.textOnAccent },
  group: { gap: theme.space.xs, marginTop: theme.space.md },
  groupHead: {
    flexDirection: theme.frame.row,
    alignItems: 'center',
    gap: theme.space.xs,
  },
  groupTitle: {
    fontFamily: theme.font.family.ui.extraBold,
    fontSize: theme.font.size.footnote,
    letterSpacing: theme.font.paperSource.letterSpacing,
    color: theme.color.inkMuted,
    writingDirection: 'ltr',
  },
  // The route: a line down the start side, one stop per chapter.
  route: { gap: theme.space.xs },
  routeLine: {
    position: 'absolute',
    ...theme.frame.startEdge((STOP - theme.size.roadLine) / 2),
    top: STOP / 2,
    bottom: STOP / 2,
    width: theme.size.roadLine,
    borderRadius: theme.size.roadLine,
    backgroundColor: theme.color.sunken,
  },
  row: {
    flexDirection: theme.frame.row,
    alignItems: 'center',
    gap: theme.space.md,
    minHeight: theme.size.touch,
  },
  rowSoon: { minHeight: theme.size.touch },
  stop: {
    width: STOP,
    height: STOP,
    borderRadius: STOP / 2,
    borderWidth: theme.border.focus,
    borderColor: theme.color.subject.probability,
    backgroundColor: theme.color.card,
  },
  stopSoon: {
    borderWidth: theme.border.line,
    borderStyle: 'dashed',
    borderColor: theme.color.borderControl,
    backgroundColor: theme.color.paper,
  },
  rowCard: {
    flex: 1,
    flexDirection: theme.frame.row,
    alignItems: 'center',
    gap: theme.space.md,
    minHeight: theme.size.touch,
    backgroundColor: theme.color.card,
    borderRadius: theme.radius.card,
    paddingVertical: theme.space.sm,
    paddingHorizontal: theme.space.lg,
  },
  rowCardSoon: {
    backgroundColor: 'transparent',
    paddingHorizontal: 0,
  },
  icon: {
    width: theme.size.homeIcon,
    height: theme.size.homeIcon,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.color.deepDive.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconMuted: { backgroundColor: theme.color.track },
  rowTitle: {
    flex: 1,
    fontFamily: theme.font.family.ui.bold,
    fontSize: theme.font.size.callout,
    lineHeight: theme.font.lineHeight.body,
    color: theme.color.ink,
    ...ltr,
  },
  rowTitleSoon: {
    fontFamily: theme.font.family.ui.medium,
    color: theme.color.inkMuted,
  },
  tag: {
    flexDirection: theme.frame.row,
    alignItems: 'center',
    gap: theme.space.xxxs,
    borderRadius: theme.radius.tag,
    paddingHorizontal: theme.space.xs,
    paddingVertical: theme.space.xxxs,
  },
  tagSoon: { backgroundColor: theme.color.sunken },
  tagSoonText: {
    ...theme.font.small,
    color: theme.color.ink,
    writingDirection: 'ltr',
  },
  tagOk: { backgroundColor: theme.color.correct.bg },
  tagOkText: {
    fontFamily: theme.font.family.ui.bold,
    fontSize: theme.font.size.small,
    color: theme.color.correct.text,
  },
});
