import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { useAccount } from '../../account/AccountProvider';
import { PaperBackground } from '../../lesson/paper/PaperBackground';
import { MathBlock } from '../../lesson/math/MathBlock';
import { doneParts, type DoneRecord } from '../../state/doneParts';
import type { EventStore } from '../../telemetry/eventStore';
import { clearExerciseProgress } from '../../hybrid/records';
import { exerciseOpening } from '../../content/paper';
import type { KeyValueStore } from '../../storage/kv';
import { appStore } from '../../storage/appStore';
import { theme } from '../../theme';
import {
  DEV_REVEAL_MS,
  devRevealAvailable,
  devToolsEnabled,
  setDevTools,
} from '../devFlags';
import {
  CATALOG,
  exerciseName,
  paperOfEntry,
  partLabel,
  pickerChips,
  resumeTarget,
  statementLead,
  type CatalogEntry,
  type PickerChip,
  type Opened,
} from '../exercises';
import type * as DevOnly from '../dev';
import { paperStyle } from '../paperStyle';
import { ResetDialog } from '../ResetDialog';
import { exerciseStarted } from '../startedExercise';
import { StartActions } from './StartActions';
import { LockTag } from './LockTag';
import { OpeningTag } from './OpeningTag';

/** Debug builds only (launch arguments); Metro drops it in release. */
const devOnly: typeof DevOnly | null = __DEV__
  ? (require('../dev') as typeof DevOnly)
  : null;

const DONE_MARK = '✓';
const BACK_MARK = '→';

interface ExercisePickerProps {
  onOpen: (opened: Opened) => void;
  /** «Voir l'énoncé»: the whole exercise as printed (the paper screen). */
  onPaper?: (exerciseId: string) => void;
  catalog?: readonly CatalogEntry[];
  /**
   * Stored sessions and the done-parts record: done parts are read on mount
   * and again after «Recommencer» (which needs both).
   */
  eventStore?: Pick<EventStore, 'load' | 'append'>;
  doneRecord?: Pick<DoneRecord, 'all' | 'clearExercise'>;
  /** Where the hybrid lesson keeps its question records (cleared on reset). */
  progressStore?: KeyValueStore;
  /** Opened from the home: its back button, and what the list holds (a domain, a session). */
  onBack?: () => void;
  subtitle?: string;
}

/**
 * One card per exercise (DESIGN.md §4.1): subject tag, «Exercice n», the
 * statement's key line, its French name, the part chips (done ✓, current,
 * available, not built yet) and «Continuer à la question X». All the words
 * are French (owner, 2026-11-19). Everything from the JSON and the
 * stored sessions; no points, difficulty or tab bar (no such data / features).
 * Mounted again after each lesson, so done parts are fresh then.
 */
export function ExercisePicker({
  onOpen,
  onPaper,
  catalog = CATALOG,
  eventStore,
  doneRecord,
  progressStore,
  onBack,
  subtitle,
}: ExercisePickerProps) {
  const { t } = useTranslation();
  const readDone = () => doneParts(eventStore?.load() ?? [], doneRecord);
  const [done, setDone] = useState(readDone);
  const [paper] = useState(paperStyle);
  // «Recommencer»: the exercise whose reset dialog is open (`-devDemo
  // resetDialog` opens it for exercise 4, screenshots).
  const [resetFor, setResetFor] = useState<CatalogEntry | null>(() =>
    devOnly?.devDemoAtLaunch() === 'resetDialog'
      ? catalog.find(e => e.id === 'bac2022c-ex4') ?? null
      : null,
  );
  const canReset = eventStore !== undefined && doneRecord !== undefined;
  const resetExercise = resetFor ? paperOfEntry(resetFor) : null;
  return (
    <View style={styles.root}>
      <PaperBackground style={paper} />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.list}
        testID="exercise-picker"
      >
        {onBack && (
          <Pressable
            style={styles.back}
            accessibilityRole="button"
            accessibilityLabel={t('hybrid.back')}
            testID="picker-back"
            onPress={onBack}
            hitSlop={theme.space.sm}
          >
            <Text style={styles.backMark}>{BACK_MARK}</Text>
          </Pressable>
        )}
        <Pressable
          disabled={!devRevealAvailable()}
          delayLongPress={DEV_REVEAL_MS}
          onLongPress={() => setDevTools(!devToolsEnabled())}
          testID="picker-title"
        >
          <Text style={styles.heading}>{t('picker.title')}</Text>
          {subtitle !== undefined && (
            <Text style={styles.subtitle} testID="picker-subtitle">
              {subtitle}
            </Text>
          )}
        </Pressable>
        {catalog.map(e => (
          <ExerciseCard
            key={e.id}
            entry={e}
            done={done}
            onOpen={onOpen}
            onPaper={onPaper}
            onReset={canReset ? () => setResetFor(e) : undefined}
            store={progressStore ?? appStore()}
          />
        ))}
        <View style={styles.more} testID="picker-more-soon">
          <Text style={styles.moreText}>{t('picker.moreSoon')}</Text>
        </View>
      </ScrollView>
      {canReset && (
        <ResetDialog
          exercise={resetExercise}
          eventStore={eventStore}
          doneRecord={doneRecord}
          onClose={reset => {
            setResetFor(null);
            if (reset && resetExercise) {
              clearExerciseProgress(
                progressStore ?? appStore(),
                resetExercise.id,
                resetExercise.parts.map(q => q.id),
              );
            }
            if (reset) {
              setDone(readDone());
            }
          }}
        />
      )}
    </View>
  );
}

function ExerciseCard({
  entry,
  done,
  onOpen,
  onPaper,
  onReset,
  store,
}: {
  entry: CatalogEntry;
  done: ReadonlySet<string>;
  onOpen: (opened: Opened) => void;
  onPaper: ((exerciseId: string) => void) | undefined;
  /** «Recommencer» (shown once the exercise is started). */
  onReset: (() => void) | undefined;
  /** Where the lesson board keeps his questions (started or not). */
  store: KeyValueStore;
}) {
  const { t } = useTranslation();
  // Closed without a code (the lock is on in App only): a tag; its taps
  // still go to `onOpen`, whose guard opens the code screen.
  const locked = !useAccount().isOpen(entry.id);
  // The paper is enough: a lesson not downloaded yet still has its card (§6.11).
  const exercise = paperOfEntry(entry);
  if (!exercise) {
    // Content CI catches this; never crash in the app.
    const errors = entry.result.ok ? [] : entry.result.errors;
    return (
      <View style={styles.error} testID={`exercise-${entry.id}-error`}>
        <Text style={styles.errorTitle}>{t('lesson.loadError')}</Text>
        <Text style={styles.mono}>{entry.id}</Text>
        {errors.map(e => (
          <Text key={e} style={styles.mono}>
            {e}
          </Text>
        ))}
      </View>
    );
  }
  const opening = exerciseOpening(exercise);
  const lead = opening ? statementLead(opening) : null;
  const chips = pickerChips(exercise, done);
  const next = resumeTarget(exercise, done);
  const open = (partId: string) => onOpen({ exerciseId: entry.id, partId });
  const started = exerciseStarted(store, exercise, done);
  const goLabel = next.resume
    ? `${t('picker.resumeFrom')} ${partLabel(next.partId)}`
    : started
    ? t('home.resume')
    : t('picker.start');
  return (
    <View style={styles.card} testID={`exercise-${entry.id}`}>
      {/* Reading order: the tags (subject, section, draft), then «Exercice n». */}
      <View style={styles.top}>
        <View style={styles.tags}>
          <Text
            style={[
              styles.subject,
              { backgroundColor: theme.color.subject[exercise.subject] },
            ]}
            testID={`subject-${entry.id}`}
          >
            {t(`picker.subject.${exercise.subject}`)}
          </Text>
          {exercise.section !== undefined && (
            <Text style={styles.sectionTag} testID={`section-${entry.id}`}>
              {t(`picker.section.${exercise.section}`)}
            </Text>
          )}
          {!exercise.reviewed && (
            <Text
              style={styles.draftTag}
              accessibilityLabel={t('lesson.unreviewed')}
            >
              {t('lesson.draftTag')}
            </Text>
          )}
          {locked ? (
            <LockTag
              title={exerciseName(exercise.title.fr)}
              testID={`lock-${entry.id}`}
            />
          ) : (
            <OpeningTag
              exerciseId={entry.id}
              title={exerciseName(exercise.title.fr)}
              testID={`opening-${entry.id}`}
            />
          )}
        </View>
        <Text style={styles.number}>
          {t('lesson.exerciseLabel', { n: exercise.number })}
        </Text>
      </View>
      {lead &&
        ('math' in lead ? (
          <View style={styles.lead}>
            <MathBlock latex={lead.math} />
          </View>
        ) : (
          <Text style={styles.leadFr} accessibilityLanguage="fr">
            {lead.fr}
          </Text>
        ))}
      <Text
        style={styles.title}
        accessibilityLanguage="fr"
        testID={`name-${entry.id}`}
      >
        {exerciseName(exercise.title.fr)}
      </Text>
      <View style={styles.chips}>
        {chips.map(c => (
          <PartChip key={c.id} chip={c} onOpen={open} />
        ))}
      </View>
      {onPaper && (
        // Quiet: the primary action stays the button below.
        <Pressable
          onPress={() => onPaper(entry.id)}
          style={styles.quietLink}
          accessibilityRole="button"
          testID={`paper-screen-${entry.id}`}
        >
          <Text style={styles.quietLinkText}>{t('picker.viewPaper')}</Text>
        </Pressable>
      )}
      <StartActions
        started={started}
        goLabel={goLabel}
        onGo={() => open(next.partId)}
        onReset={onReset}
        goTestID={`resume-${entry.id}`}
        resetTestID={`reset-${entry.id}`}
      />
    </View>
  );
}

/** A part chip: done (✓ + green), current (highlighter), available, or not built yet. */
function PartChip({
  chip,
  onOpen,
}: {
  chip: PickerChip;
  onOpen: (partId: string) => void;
}) {
  const { t } = useTranslation();
  const label = partLabel(chip.id);
  if (chip.state === 'soon') {
    // Clearly unavailable: dashed, muted, no press state at all.
    return (
      <View
        style={[styles.chip, styles.chipSoon]}
        accessible
        accessibilityLabel={`${t('lesson.part')} ${label}, ${t('picker.soon')}`}
        accessibilityState={{ disabled: true }}
        testID={`soon-${chip.id}`}
      >
        <Text style={[styles.chipText, styles.chipTextSoon]}>{label}</Text>
      </View>
    );
  }
  const state =
    chip.state === 'done'
      ? `, ${t('picker.done')}`
      : chip.state === 'current'
      ? `, ${t('picker.current')}`
      : '';
  return (
    <Pressable
      onPress={() => onOpen(chip.id)}
      style={[
        styles.chip,
        chip.state === 'done' && styles.chipDone,
        chip.state === 'current' && styles.chipCurrent,
      ]}
      accessibilityRole="button"
      accessibilityLabel={`${t('lesson.part')} ${label}${state}`}
      testID={`open-${chip.id}`}
    >
      <Text
        style={[styles.chipText, chip.state === 'done' && styles.chipTextDone]}
      >
        {chip.state === 'done' ? `${DONE_MARK}${label}` : label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.color.paper },
  // Transparent: the paper (flat, grid or ruled) is the root's background.
  scroll: { flex: 1 },
  list: {
    paddingHorizontal: theme.layout.gutter,
    paddingVertical: theme.space.lg,
    gap: theme.space.lg,
  },
  back: {
    alignSelf: theme.reading.startAlign,
    minWidth: theme.size.touch,
    minHeight: theme.size.touch,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.button,
    borderWidth: theme.border.medium,
    borderColor: theme.color.border,
    backgroundColor: theme.color.card,
  },
  backMark: { ...theme.font.header, color: theme.color.ink },
  subtitle: {
    fontFamily: theme.font.family.math.family,
    fontSize: theme.font.size.callout,
    lineHeight: theme.font.lineHeight.body,
    color: theme.color.inkMuted,
    textAlign: 'right',
    writingDirection: 'ltr',
  },
  heading: {
    ...theme.font.screenTitle,
    textAlign: 'right',
    writingDirection: 'ltr',
    color: theme.color.ink,
  },
  card: {
    backgroundColor: theme.color.card,
    borderRadius: theme.radius.card,
    borderWidth: theme.border.line,
    borderColor: theme.color.border,
    padding: theme.space.xxl,
    gap: theme.space.md,
  },
  top: {
    flexDirection: theme.reading.row,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  number: {
    ...theme.font.small,
    color: theme.color.inkMuted,
    writingDirection: 'ltr',
  },
  tags: {
    flexDirection: theme.reading.row,
    gap: theme.space.xs,
    alignItems: 'center',
  },
  subject: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.textOnAccent,
    borderRadius: theme.radius.tag,
    overflow: 'hidden',
    paddingHorizontal: theme.space.md,
    writingDirection: 'ltr',
  },
  /** The bac section: an outline tag, quieter than the subject's fill. */
  sectionTag: {
    ...theme.font.small,
    color: theme.color.ink,
    borderColor: theme.color.borderControl,
    borderWidth: theme.border.line,
    borderRadius: theme.radius.tag,
    overflow: 'hidden',
    paddingHorizontal: theme.space.xs,
    writingDirection: 'ltr',
  },
  draftTag: {
    ...theme.font.small,
    color: theme.color.draft.text,
    backgroundColor: theme.color.draft.bg,
    borderColor: theme.color.draft.border,
    borderWidth: theme.border.line,
    borderRadius: theme.radius.tag,
    overflow: 'hidden',
    paddingHorizontal: theme.space.xs,
    writingDirection: 'ltr',
  },
  lead: { alignItems: 'flex-start', direction: 'ltr' },
  leadFr: {
    ...theme.font.paper,
    color: theme.color.ink,
    textAlign: 'left',
    writingDirection: 'ltr',
  },
  title: {
    ...theme.font.body,
    color: theme.color.inkMuted,
    textAlign: 'right',
    writingDirection: 'ltr',
  },
  chips: {
    flexDirection: theme.reading.row,
    flexWrap: 'wrap',
    gap: theme.space.sm,
  },
  chip: {
    minHeight: theme.size.touch,
    minWidth: theme.size.touch,
    paddingHorizontal: theme.space.md,
    borderRadius: theme.radius.chip,
    borderWidth: theme.border.line,
    borderColor: theme.color.borderControl,
    backgroundColor: theme.color.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipDone: {
    borderColor: theme.color.correct.ink,
    backgroundColor: theme.color.correct.bg,
  },
  chipCurrent: {
    borderColor: theme.color.inkEdge,
    backgroundColor: theme.color.highlighter,
  },
  chipSoon: {
    borderStyle: 'dashed',
    borderColor: theme.color.border,
    backgroundColor: theme.color.paper,
  },
  chipText: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.ink,
    writingDirection: 'ltr',
  },
  chipTextDone: { color: theme.color.correct.text },
  chipTextSoon: {
    fontFamily: theme.font.family.ui.regular,
    color: theme.color.inkDisabled,
  },
  // Quiet links («Voir l'énoncé», «Recommencer»): the primary action stays the button.
  quietLink: {
    minHeight: theme.size.touch,
    alignSelf: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.space.lg,
  },
  quietLinkText: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.pen,
    writingDirection: 'ltr',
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
    textAlign: 'center',
    writingDirection: 'ltr',
  },
  more: {
    borderRadius: theme.radius.card,
    borderWidth: theme.border.line,
    borderStyle: 'dashed',
    borderColor: theme.color.borderControl,
    padding: theme.space.xxl,
    alignItems: 'center',
  },
  moreText: {
    ...theme.font.body,
    color: theme.color.inkMuted,
    writingDirection: 'ltr',
  },
  error: {
    backgroundColor: theme.color.error.noteBg,
    borderColor: theme.color.error.noteBorder,
    borderWidth: theme.border.line,
    borderRadius: theme.radius.card,
    padding: theme.space.lg,
    gap: theme.space.xs,
  },
  errorTitle: {
    ...theme.font.body,
    color: theme.color.error.noteText,
    textAlign: 'right',
  },
  mono: {
    fontFamily: theme.font.family.mono,
    fontSize: theme.font.size.micro,
    color: theme.color.error.noteText,
    writingDirection: 'ltr',
  },
});
