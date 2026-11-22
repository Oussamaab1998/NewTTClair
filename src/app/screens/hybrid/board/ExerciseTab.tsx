/**
 * «التمرين»: the exam paper as printed (French, left to right): the
 * statement, its figure when it has one (a tree, exactly as printed: an
 * empty branch stays empty), every question (the one now highlighted,
 * finished ones ✓) with its part's opening above a part's first one,
 * the data and the words he found underlined, and the results: the one the
 * statement gives, and those of the questions he finished.
 */
import React from 'react';
import { StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { useTranslation } from 'react-i18next';

import type { ExerciseSheet, MarkedRich } from '../../../../hybrid/board';
import { MarkedStatement } from '../../../../lesson/feed/MarkedStatement';
import { QuestionRow, ResultTag } from '../../../../lesson/feed/paperParts';
import { RichView } from '../../../../lesson/feed/RichView';
import { theme } from '../../../../theme';
import { FigureView } from '../FigureView';

const DONE_MARK = '✓';
/** A result the statement gives (not his to prove from nothing): an open diamond. */
const GIVEN_MARK = '◇';

function Marked({ m, testID }: { m: MarkedRich; testID: string }) {
  return (
    <>
      {m.rich.fr !== undefined && (
        <MarkedStatement text={m.rich.fr} marks={m.marks} testID={testID} />
      )}
      {m.rich.math !== undefined && (
        <RichView rich={{ math: m.rich.math }} variant="paper" />
      )}
    </>
  );
}

export function ExerciseTab({
  sheet,
  now,
}: {
  sheet: ExerciseSheet;
  /** The question he is at: its actions in its card, a tap on the card, its place. */
  now?: {
    actions: React.ReactNode;
    onPress: () => void;
    onLayout?: (e: LayoutChangeEvent) => void;
  };
}) {
  const { t } = useTranslation();
  const given = sheet.results.filter(r => r.why === 'given');
  const proven = sheet.results.filter(r => r.why === 'proven');
  return (
    <View style={styles.wrap} testID="exercise-tab">
      <View style={styles.legend}>
        <Text style={[styles.legendText, styles.data]}>
          {t('hybrid.exercise.data')}
        </Text>
        <Text style={[styles.legendText, styles.tapped]}>
          {t('hybrid.exercise.tapped')}
        </Text>
      </View>
      {(sheet.statement || sheet.figure) && (
        <View style={styles.statement} testID="exercise-statement">
          {sheet.statement && (
            <Marked m={sheet.statement} testID="exercise-statement-text" />
          )}
          {sheet.figure && (
            <FigureView
              spec={sheet.figure}
              signature="printed"
              testID="exercise-figure"
            />
          )}
        </View>
      )}
      {sheet.questions.map(q => {
        const opening = q.heading !== null || q.intro.length > 0;
        // The place of the question he is at: its part's opening when it has
        // one, so the screen that scrolls to it shows what the question means.
        const place = q.state === 'current' ? now?.onLayout : undefined;
        return (
          <React.Fragment key={q.id}>
            {opening && (
              <View
                style={styles.statement}
                onLayout={place}
                testID={`board-intro-${q.id}`}
              >
                {q.heading?.fr !== undefined && (
                  <Text style={styles.heading} accessibilityRole="header">
                    {q.heading.fr}
                  </Text>
                )}
                {q.intro.map((w, i) => (
                  <Marked key={i} m={w} testID={`board-intro-${q.id}-${i}`} />
                ))}
              </View>
            )}
            <QuestionRow
              q={{ id: q.id, label: q.label, status: 'available' }}
              state={q.state}
              onLayout={opening ? undefined : place}
              testID={`board-q-${q.id}-${q.state}`}
              {...(q.state === 'current' &&
                now && { actions: now.actions, onPress: now.onPress })}
              wording={q.wording.map((w, i) => (
                <Marked key={i} m={w} testID={`board-q-${q.id}-text-${i}`} />
              ))}
            />
          </React.Fragment>
        );
      })}
      {given.length > 0 && (
        <View style={styles.results} testID="exercise-given">
          <Text style={styles.resultsTitle}>{t('hybrid.exercise.given')}</Text>
          {given.map(r => (
            <ResultTag
              key={r.id}
              id={r.id}
              statement={r.statement}
              mark={GIVEN_MARK}
              testID={`board-result-${r.id}-given`}
            />
          ))}
        </View>
      )}
      {proven.length > 0 && (
        <View style={styles.results} testID="exercise-proven">
          <Text style={styles.resultsTitle}>{t('hybrid.exercise.proven')}</Text>
          {proven.map(r => (
            <ResultTag
              key={r.id}
              id={r.id}
              statement={r.statement}
              mark={DONE_MARK}
              testID={`board-result-${r.id}-proven`}
            />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: theme.space.md },
  legend: {
    flexDirection: theme.reading.row,
    gap: theme.space.md,
  },
  legendText: {
    ...theme.font.small,
    color: theme.color.textSecondary,
    writingDirection: 'ltr',
  },
  data: { textDecorationLine: 'underline' },
  tapped: {
    textDecorationLine: 'underline',
    fontFamily: theme.font.family.ui.bold,
    backgroundColor: theme.color.highlighterSoft,
  },
  statement: {
    backgroundColor: theme.color.card,
    borderWidth: theme.border.line,
    borderColor: theme.color.border,
    borderRadius: theme.radius.card,
    padding: theme.space.lg,
  },
  heading: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.ink,
    writingDirection: 'ltr',
  },
  results: { gap: theme.space.sm, alignItems: theme.reading.startAlign },
  resultsTitle: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.ink,
    writingDirection: 'ltr',
  },
});
