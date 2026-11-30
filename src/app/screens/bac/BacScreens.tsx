/**
 * The « Bac » tab's screens (C4, D117 as changed by the owner): one whole
 * paper (the tab opens on it), « Tous les sujets » by year or by chapter,
 * one chapter's bac exercises, an exercise not built yet (its wording,
 * « Bientôt dans MathClair », « Me prévenir ») and the whole wording
 * (« Voir le sujet »). French frame, left to right (D96); the wording is
 * exam French with its formulas drawn by KaTeX. No correction is shown.
 */
import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  bacChapters,
  chapterTitle,
  papersByYear,
  type BacChapter,
  type BacExercise,
  type BacPaper,
} from '../../../content/bac';
import { chapterById } from '../../../content/curriculum';
import { KatexWording } from '../../../lesson/math/KatexWording';
import { theme } from '../../../theme';
import { ChapterDomainIcon, ClockIcon } from '../chapters/icons';

const BACK_MARK = '←';
const CHEVRON = '›';
const CHECK = theme.feedback.success.icon;

/** « 4,5 »: the French decimal comma. */
export const pointsText = (p: number): string => String(p).replace('.', ',');

/** Where he is in an exercise of a paper. */
export type BacState =
  | { kind: 'soon' }
  | { kind: 'new' }
  | { kind: 'started'; done: number; total: number }
  | { kind: 'done' };

function StateChip({ state }: { state: BacState }) {
  const { t } = useTranslation();
  const text =
    state.kind === 'soon'
      ? t('bac.state.soon')
      : state.kind === 'done'
      ? t('bac.marked', { mark: CHECK, text: t('bac.state.done') })
      : state.kind === 'started'
      ? t('bac.state.resume', { done: state.done, total: state.total })
      : t('bac.state.start');
  return (
    <View
      style={[
        styles.chip,
        state.kind === 'soon'
          ? styles.chipSoon
          : state.kind === 'done'
          ? styles.chipDone
          : styles.chipGo,
      ]}
    >
      {state.kind === 'soon' && (
        <ClockIcon size={theme.font.size.callout} color={theme.color.inkMuted} />
      )}
      <Text
        style={[
          styles.chipText,
          state.kind === 'soon'
            ? styles.chipSoonText
            : state.kind === 'done'
            ? styles.chipDoneText
            : styles.chipGoText,
        ]}
      >
        {text}
      </Text>
    </View>
  );
}

function BackButton({
  onPress,
  testID,
  toAll = false,
}: {
  onPress: () => void;
  testID: string;
  /** « ← Tous les sujets » (the paper); else « ← Retour ». */
  toAll?: boolean;
}) {
  const { t } = useTranslation();
  return (
    <Pressable
      style={styles.back}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={t('bac.backA11y')}
      testID={testID}
      hitSlop={theme.space.sm}
    >
      <Text style={styles.backText}>{t(toAll ? 'bac.backLabel' : 'bac.backPlain', { mark: BACK_MARK })}</Text>
    </Pressable>
  );
}

function SectionChip({
  label,
  onChange,
}: {
  label: string;
  onChange: () => void;
}) {
  const { t } = useTranslation();
  return (
    <View style={styles.sectionRow}>
      <Text style={styles.sectionLabel}>{t('bac.sectionChip', { section: label })}</Text>
      <Pressable
        style={styles.change}
        accessibilityRole="button"
        testID="bac-change"
        onPress={onChange}
      >
        <Text style={styles.changeText}>{t('bac.change')}</Text>
      </Pressable>
    </View>
  );
}

// ---------------------------------------------------------------------------
// One paper (the tab's first screen)

export interface PaperViewProps {
  paper: BacPaper;
  sectionLabel: string;
  stateOf: (e: BacExercise) => BacState;
  onAll: () => void;
  onExercise: (e: BacExercise) => void;
  onWording: () => void;
}

export function PaperView(p: PaperViewProps) {
  const { t } = useTranslation();
  const { paper } = p;
  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
      testID={`bac-paper-${paper.id}`}
    >
      <BackButton onPress={p.onAll} testID="bac-all" toAll />
      <View style={styles.header} accessible accessibilityLanguage="fr">
        <Text style={styles.headerSmall}>{t('bac.exam')}</Text>
        <Text style={styles.headerTitle} accessibilityRole="header">
          {t('bac.paperTitle', {
            session: t(`bac.session.${paper.session}`),
            year: paper.year,
          })}
        </Text>
        <Text style={styles.headerSmall}>
          {t('bac.sectionLine', { section: p.sectionLabel })}
        </Text>
        <Text style={styles.headerSmall}>{t('bac.subjectLine')}</Text>
        <Text style={styles.headerSmall}>
          {t('bac.durationLine', {
            hours: paper.hours,
            coefficient: paper.coefficient,
          })}
        </Text>
      </View>
      {paper.exercises.map(e => (
        <Pressable
          key={e.n}
          style={({ pressed }) => [styles.card, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLanguage="fr"
          testID={`bac-exercise-${e.n}`}
          onPress={() => p.onExercise(e)}
        >
          <View style={styles.cardTop}>
            <Text style={styles.cardKicker}>
              {t('bac.wording.exercise', { n: e.n, points: pointsText(e.points) })}
            </Text>
            <StateChip state={p.stateOf(e)} />
          </View>
          <Text style={styles.cardTitle}>{chapterTitle(e.chapter)}</Text>
        </Pressable>
      ))}
      {paper.annexe && <Text style={styles.note}>{t('bac.annexe')}</Text>}
      <Pressable
        style={styles.secondary}
        accessibilityRole="button"
        testID="bac-wording"
        onPress={p.onWording}
      >
        <Text style={styles.secondaryText}>{t('bac.seeWording')}</Text>
      </Pressable>
    </ScrollView>
  );
}

// ---------------------------------------------------------------------------
// « Tous les sujets »

export type AllViewMode = 'year' | 'chapter';

export interface AllViewProps {
  papers: readonly BacPaper[];
  mode: AllViewMode;
  sectionLabel: string;
  onMode: (m: AllViewMode) => void;
  onPaper: (paper: BacPaper) => void;
  onChapter: (chapter: string) => void;
  onChange: () => void;
}

export function AllView(p: AllViewProps) {
  const { t } = useTranslation();
  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
      testID="bac-all-screen"
    >
      <Text style={styles.screenTitle} accessibilityRole="header">
        {t('bac.all.title')}
      </Text>
      <SectionChip label={p.sectionLabel} onChange={p.onChange} />
      {/* Two plain buttons, not segmented tabs (D106). */}
      <View style={styles.modes}>
        {(['year', 'chapter'] as const).map(m => {
          const on = p.mode === m;
          return (
            <Pressable
              key={m}
              style={[styles.mode, on && styles.modeOn]}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              testID={`bac-mode-${m}`}
              onPress={() => p.onMode(m)}
            >
              <Text style={[styles.modeText, on && styles.modeTextOn]}>
                {m === 'year' ? t('bac.all.byYear') : t('bac.all.byChapter')}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {p.mode === 'year'
        ? papersByYear(p.papers).map(y => (
            <View key={y.year} style={styles.year}>
              <Text style={styles.yearTitle}>{y.year}</Text>
              <View style={styles.sessions}>
                {y.papers.map(paper => (
                  <SessionCard
                    key={paper.id}
                    paper={paper}
                    onPress={() => p.onPaper(paper)}
                  />
                ))}
              </View>
            </View>
          ))
        : bacChapters(p.papers).map(c => (
            <ChapterCard
              key={c.chapter}
              chapter={c}
              onPress={() => p.onChapter(c.chapter)}
            />
          ))}
    </ScrollView>
  );
}

function SessionCard({
  paper,
  onPress,
}: {
  paper: BacPaper;
  onPress: () => void;
}) {
  const { t } = useTranslation();
  return (
    <Pressable
      style={({ pressed }) => [styles.session, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLanguage="fr"
      testID={`bac-session-${paper.id}`}
      onPress={onPress}
    >
      <Text style={styles.sessionTitle}>
        {t(`bac.sessionShort.${paper.session}`)}
      </Text>
      {paper.exercises.map(e => (
        <Text key={e.n} style={styles.sessionLine} numberOfLines={1}>
          {t('bac.numbered', { n: e.n, chapter: chapterTitle(e.chapter) })}
        </Text>
      ))}
    </Pressable>
  );
}

function ChapterCard({
  chapter,
  onPress,
}: {
  chapter: BacChapter;
  onPress: () => void;
}) {
  const { t } = useTranslation();
  const domain = chapterById(chapter.chapter)?.domain;
  return (
    <Pressable
      style={({ pressed }) => [styles.chapter, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLanguage="fr"
      testID={`bac-chapter-${chapter.chapter}`}
      onPress={onPress}
    >
      {domain && (
        <View style={styles.chapterIcon}>
          <ChapterDomainIcon domain={domain} color={theme.color.pen} />
        </View>
      )}
      <View style={styles.fill}>
        <Text style={styles.cardTitle}>{chapterTitle(chapter.chapter)}</Text>
        <Text style={styles.headerSmall}>
          {t('bac.all.exercisesCount', { count: chapter.exercises.length })}
        </Text>
      </View>
      <Text style={styles.chevron}>{CHEVRON}</Text>
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// One chapter's bac exercises

export interface ChapterViewProps {
  chapter: BacChapter;
  stateOf: (e: BacExercise) => BacState;
  onBack: () => void;
  onExercise: (paper: BacPaper, e: BacExercise) => void;
}

export function ChapterView(p: ChapterViewProps) {
  const { t } = useTranslation();
  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
      testID={`bac-chapter-screen-${p.chapter.chapter}`}
    >
      <BackButton onPress={p.onBack} testID="bac-chapter-back" />
      <Text style={styles.screenTitle} accessibilityRole="header">
        {chapterTitle(p.chapter.chapter)}
      </Text>
      <Text style={styles.headerSmall}>
        {t('bac.all.exercisesCount', { count: p.chapter.exercises.length })}
      </Text>
      {p.chapter.exercises.map(({ paper, exercise: e }) => (
        <Pressable
          key={`${paper.id}-${e.n}`}
          style={({ pressed }) => [styles.card, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLanguage="fr"
          testID={`bac-chapter-exercise-${paper.id}-${e.n}`}
          onPress={() => p.onExercise(paper, e)}
        >
          <View style={styles.cardTop}>
            <Text style={styles.cardKicker}>
              {t('bac.yearSession', {
                year: paper.year,
                session: t(`bac.sessionShort.${paper.session}`),
              })}
            </Text>
            <StateChip state={p.stateOf(e)} />
          </View>
          <Text style={styles.cardTitle}>
            {t('bac.wording.exercise', { n: e.n, points: pointsText(e.points) })}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

// ---------------------------------------------------------------------------
// An exercise not built yet: its wording, « Bientôt dans MathClair »

export interface SoonViewProps {
  paper: BacPaper;
  exercise: BacExercise;
  notified: boolean;
  onBack: () => void;
  onNotify: () => void;
}

export function SoonView(p: SoonViewProps) {
  const { t } = useTranslation();
  const { paper, exercise: e } = p;
  const others = e.others.map(chapterTitle);
  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
      testID={`bac-soon-${paper.id}-${e.n}`}
    >
      <BackButton onPress={p.onBack} testID="bac-soon-back" />
      <Text style={styles.headerSmall}>
        {t('bac.paperTitle', {
            session: t(`bac.session.${paper.session}`),
            year: paper.year,
          })}
      </Text>
      <Text style={styles.screenTitle} accessibilityRole="header">
        {t('bac.wording.exercise', { n: e.n, points: pointsText(e.points) })}
      </Text>
      <Text style={styles.cardTitle}>{chapterTitle(e.chapter)}</Text>
      {others.length > 0 && (
        <Text style={styles.headerSmall}>
          {t('bac.soon.others', { list: others.join(', ') })}
        </Text>
      )}
      <View style={styles.soonBox}>
        <View style={styles.soonHead}>
          <ClockIcon size={theme.size.toneIcon} color={theme.color.pen} />
          <Text style={styles.soonTitle}>{t('bac.soon.title')}</Text>
        </View>
        <Text style={styles.soonBody}>{t('bac.soon.body')}</Text>
        {p.notified ? (
          <Text style={styles.notified} testID="bac-notified">
            {t('bac.marked', { mark: CHECK, text: t('bac.soon.notified') })}
          </Text>
        ) : (
          <Pressable
            style={styles.primary}
            accessibilityRole="button"
            testID="bac-notify"
            onPress={p.onNotify}
          >
            <Text style={styles.primaryText}>{t('bac.soon.notify')}</Text>
          </Pressable>
        )}
      </View>
      <View style={styles.paperSheet}>
        <KatexWording lines={e.wording} testID="bac-soon-wording" />
      </View>
    </ScrollView>
  );
}

// ---------------------------------------------------------------------------
// « Voir le sujet »: the whole paper's wording

export function WordingView({
  paper,
  onBack,
}: {
  paper: BacPaper;
  onBack: () => void;
}) {
  const { t } = useTranslation();
  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
      testID={`bac-wording-${paper.id}`}
    >
      <BackButton onPress={onBack} testID="bac-wording-back" />
      <Text style={styles.headerSmall}>
        {t('bac.paperTitle', {
            session: t(`bac.session.${paper.session}`),
            year: paper.year,
          })}
      </Text>
      <Text style={styles.screenTitle} accessibilityRole="header">
        {t('bac.wording.title')}
      </Text>
      {paper.exercises.map(e => (
        <View key={e.n} style={styles.paperSheet}>
          <Text style={styles.cardKicker}>
            {t('bac.wording.exercise', {
              n: e.n,
              points: pointsText(e.points),
            })}
          </Text>
          <KatexWording lines={e.wording} />
        </View>
      ))}
    </ScrollView>
  );
}

// ---------------------------------------------------------------------------
// « Changer »: his section (only Mathématiques has its papers for now)

export function SectionSheet({
  visible,
  sections,
  current,
  available,
  onPick,
  onClose,
}: {
  visible: boolean;
  sections: readonly { id: string; label: string }[];
  current: string;
  available: readonly string[];
  onPick: (id: string) => void;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.sheetRoot}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessible={false}
        />
        <View style={styles.sheet} testID="bac-section-sheet">
          <Text style={styles.cardTitle} accessibilityRole="header">
            {t('bac.changeTitle')}
          </Text>
          {sections.map(s => {
            const open = available.includes(s.id);
            const on = s.id === current;
            return (
              <Pressable
                key={s.id}
                style={[styles.sectionOption, on && styles.modeOn, !open && styles.off]}
                accessibilityRole="button"
                accessibilityState={{ selected: on, disabled: !open }}
                disabled={!open}
                testID={`bac-section-${s.id}`}
                onPress={() => onPick(s.id)}
              >
                <Text style={[styles.modeText, on && styles.modeTextOn]}>
                  {s.label}
                </Text>
                {!open && (
                  <Text style={styles.headerSmall}>{t('bac.soonSection')}</Text>
                )}
              </Pressable>
            );
          })}
          <Pressable
            style={styles.secondary}
            accessibilityRole="button"
            onPress={onClose}
          >
            <Text style={styles.secondaryText}>{t('bac.close')}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

/** His section has no papers yet. */
export function OtherSectionView({
  sectionLabel,
  onMaths,
  onChange,
}: {
  sectionLabel: string;
  onMaths: () => void;
  onChange: () => void;
}) {
  const { t } = useTranslation();
  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
      testID="bac-other-section"
    >
      <SectionChip label={sectionLabel} onChange={onChange} />
      <View style={styles.soonBox}>
        <View style={styles.soonHead}>
          <ClockIcon size={theme.size.toneIcon} color={theme.color.pen} />
          <Text style={styles.soonTitle}>{t('bac.otherSection.title')}</Text>
        </View>
        <Text style={styles.soonBody}>{t('bac.otherSection.body')}</Text>
        <Pressable
          style={styles.primary}
          accessibilityRole="button"
          testID="bac-see-maths"
          onPress={onMaths}
        >
          <Text style={styles.primaryText}>{t('bac.otherSection.see')}</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const fr = { textAlign: theme.frame.textAlign, writingDirection: 'ltr' } as const;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.color.paper },
  content: {
    padding: theme.layout.gutter,
    paddingBottom: theme.space.scrollEnd,
    gap: theme.space.md,
  },
  fill: { flex: 1 },
  pressed: { opacity: theme.opacity.pressed },
  off: { opacity: theme.opacity.disabled },
  back: {
    alignSelf: theme.frame.startAlign,
    minHeight: theme.size.touch,
    justifyContent: 'center',
  },
  backText: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.pen,
    ...fr,
  },
  screenTitle: { ...theme.font.screenTitle, color: theme.color.ink, ...fr },
  header: {
    backgroundColor: theme.color.card,
    borderWidth: theme.border.line,
    borderColor: theme.color.border,
    borderRadius: theme.radius.sheet,
    padding: theme.space.lg,
    gap: theme.space.xxs,
  },
  headerTitle: { ...theme.font.header, color: theme.color.ink, ...fr },
  headerSmall: { ...theme.font.small, color: theme.color.inkMuted, ...fr },
  card: {
    backgroundColor: theme.color.card,
    borderWidth: theme.border.line,
    borderColor: theme.color.border,
    borderRadius: theme.radius.sheet,
    padding: theme.space.lg,
    gap: theme.space.xs,
  },
  cardTop: {
    flexDirection: theme.frame.row,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.space.sm,
  },
  cardKicker: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.inkMuted,
    ...fr,
  },
  cardTitle: { ...theme.font.header, color: theme.color.ink, ...fr },
  chip: {
    flexDirection: theme.frame.row,
    alignItems: 'center',
    gap: theme.space.xxs,
    borderRadius: theme.radius.chip,
    paddingHorizontal: theme.space.md,
    paddingVertical: theme.space.xxxs,
  },
  chipGo: { backgroundColor: theme.color.deepDive.bg },
  chipDone: { backgroundColor: theme.color.correct.bg },
  chipSoon: { backgroundColor: theme.color.track },
  chipText: { ...theme.font.small, fontFamily: theme.font.family.ui.medium },
  chipGoText: { color: theme.color.pen },
  chipDoneText: { color: theme.color.correct.ink },
  chipSoonText: { color: theme.color.inkMuted },
  note: { ...theme.font.small, color: theme.color.inkMuted, ...fr },
  secondary: {
    minHeight: theme.size.touch,
    borderRadius: theme.radius.button,
    borderWidth: theme.border.line,
    borderColor: theme.color.borderControl,
    backgroundColor: theme.color.card,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.space.lg,
  },
  secondaryText: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.ink,
  },
  primary: {
    minHeight: theme.size.touch,
    borderRadius: theme.radius.button,
    backgroundColor: theme.color.inkFill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.space.lg,
  },
  primaryText: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.textOnAccent,
  },
  sectionRow: {
    flexDirection: theme.frame.row,
    alignItems: 'center',
    gap: theme.space.sm,
  },
  sectionLabel: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.ink,
    ...fr,
  },
  change: {
    minHeight: theme.size.touch,
    justifyContent: 'center',
    paddingHorizontal: theme.space.sm,
  },
  changeText: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.pen,
    textDecorationLine: 'underline',
  },
  modes: { flexDirection: theme.frame.row, gap: theme.space.sm },
  mode: {
    flex: 1,
    minHeight: theme.size.touch,
    borderRadius: theme.radius.button,
    borderWidth: theme.border.line,
    borderColor: theme.color.borderControl,
    backgroundColor: theme.color.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeOn: { backgroundColor: theme.color.inkFill, borderColor: theme.color.inkFill },
  modeText: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.medium,
    color: theme.color.ink,
  },
  modeTextOn: { color: theme.color.textOnAccent, fontFamily: theme.font.family.ui.bold },
  year: { gap: theme.space.sm, marginTop: theme.space.sm },
  yearTitle: { ...theme.font.header, color: theme.color.ink, ...fr },
  sessions: { flexDirection: theme.frame.row, gap: theme.space.sm },
  session: {
    flex: 1,
    backgroundColor: theme.color.card,
    borderWidth: theme.border.line,
    borderColor: theme.color.border,
    borderRadius: theme.radius.sheet,
    padding: theme.space.md,
    gap: theme.space.xxs,
  },
  sessionTitle: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.ink,
    ...fr,
  },
  sessionLine: { ...theme.font.small, color: theme.color.inkMuted, ...fr },
  chapter: {
    flexDirection: theme.frame.row,
    alignItems: 'center',
    gap: theme.space.md,
    backgroundColor: theme.color.card,
    borderWidth: theme.border.line,
    borderColor: theme.color.border,
    borderRadius: theme.radius.sheet,
    padding: theme.space.lg,
  },
  chapterIcon: {
    width: theme.size.homeIcon,
    height: theme.size.homeIcon,
    borderRadius: theme.radius.md,
    backgroundColor: theme.color.subjectTint.analysis,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chevron: { ...theme.font.header, color: theme.color.inkMuted },
  soonBox: {
    backgroundColor: theme.color.deepDive.bg,
    borderRadius: theme.radius.sheet,
    padding: theme.space.lg,
    gap: theme.space.sm,
  },
  soonHead: {
    flexDirection: theme.frame.row,
    alignItems: 'center',
    gap: theme.space.sm,
  },
  soonTitle: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.ink,
    flex: 1,
    ...fr,
  },
  soonBody: { ...theme.font.small, color: theme.color.ink, ...fr },
  notified: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.correct.ink,
    ...fr,
  },
  paperSheet: {
    backgroundColor: theme.color.card,
    borderWidth: theme.border.line,
    borderColor: theme.color.border,
    borderRadius: theme.radius.sheet,
    padding: theme.space.lg,
    gap: theme.space.sm,
  },
  sheetRoot: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: theme.color.scrim,
  },
  sheet: {
    backgroundColor: theme.color.card,
    borderTopLeftRadius: theme.radius.sheetTop,
    borderTopRightRadius: theme.radius.sheetTop,
    paddingHorizontal: theme.layout.gutter,
    paddingTop: theme.space.lg,
    paddingBottom: theme.space.sheetBottom,
    gap: theme.space.sm,
  },
  sectionOption: {
    minHeight: theme.size.touch,
    borderRadius: theme.radius.button,
    borderWidth: theme.border.line,
    borderColor: theme.color.borderControl,
    backgroundColor: theme.color.card,
    flexDirection: theme.frame.row,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.space.lg,
  },
});
