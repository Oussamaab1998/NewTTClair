/**
 * A finished step, folded to one line above the step card: a check, its
 * title, and his own work on it (his line, the word he found, his plan);
 * a step reused from an earlier question says so. A step he finished here
 * opens in place on a tap (its exchanges: his answers and the replies) and
 * folds again (owner, 2026-11-22: the new step stays alone, the finished
 * ones stay in the timeline). With nothing kept (a resumed question), the
 * tap opens «الطريق» where the whole step is.
 */
import React, { memo } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import type { BoardStep } from '../../../hybrid/board';
import type { Exchange } from './useHybridSession';
import { ExchangeView } from './StepCard';
import { RichView } from '../../../lesson/feed/RichView';
import { MathBlock } from '../../../lesson/math/MathBlock';
import { lineLatex } from '../../../method/lineChain';
import { theme } from '../../../theme';
import { Glyphs, Sweep, popStyle, useCloseFlourish } from './closeFlourish';

const CHECK = '✓';
const FOLDED = '◂';
const OPENED = '▾';
/** Between the steps of his plan, toward the reading end. */
const THEN = '←';

export const CollapsedStep = memo(function CollapsedStepImpl({
  step,
  fromLabel,
  onPress,
  exchanges = NONE,
  open = false,
  onToggle,
  celebrate = false,
}: {
  step: BoardStep;
  /** The earlier question's label, for a step he reused from it. */
  fromLabel: string | null;
  /** No exchange kept: «الطريق» opens. */
  onPress: () => void;
  /** What was said on the step while he did it here. */
  exchanges?: readonly Exchange[];
  open?: boolean;
  onToggle?: (key: string) => void;
  /** He just closed it here with his own right answer: the flourish plays once (closeFlourish.tsx). */
  celebrate?: boolean;
}) {
  const { t } = useTranslation();
  const flourish = useCloseFlourish(celebrate);
  const last = step.work.lines[step.work.lines.length - 1];
  const foldable = exchanges.length > 0 && onToggle !== undefined;
  const shown = foldable && open;
  return (
    <View style={[styles.box, shown && styles.boxOpen]}>
      {flourish && <Sweep t={flourish} />}
      <Pressable
        style={styles.row}
        accessibilityRole="button"
        accessibilityLabel={t(
          foldable
            ? shown
              ? 'hybrid.collapsed.fold'
              : 'hybrid.collapsed.unfold'
            : 'hybrid.collapsed.open',
        )}
        {...(foldable && { accessibilityState: { expanded: shown } })}
        testID={`collapsed-${step.key}`}
        onPress={foldable ? () => onToggle(step.key) : onPress}
      >
        <Animated.View
          style={[styles.mark, flourish && popStyle(flourish)]}
          testID={flourish ? `collapsed-${step.key}-celebrate` : undefined}
        >
          <Text style={styles.markText}>{CHECK}</Text>
          {flourish && <Glyphs t={flourish} />}
        </Animated.View>
        <View style={styles.title}>
          {step.short ? (
            <RichView
              rich={step.short}
              fontSize={theme.font.size.small}
              fontFamily={theme.font.family.ui.bold}
              numberOfLines={1}
            />
          ) : (
            <Text style={styles.titleText} numberOfLines={1}>
              {t(`hybrid.kind.${step.kind}`)}
            </Text>
          )}
          {fromLabel !== null && (
            <View style={styles.from} testID={`collapsed-${step.key}-reused`}>
              <Text style={styles.fromText}>{t('hybrid.road.from')}</Text>
              <Text style={styles.fromLabel}>{fromLabel}</Text>
            </View>
          )}
        </View>
        <View style={styles.work}>
          {last !== undefined && (
            <MathBlock
              latex={foldedLatex(last)}
              fontSize={
                foldedLength(last) > LONG_LINE
                  ? theme.font.size.caption
                  : theme.font.size.small
              }
            />
          )}
          {step.work.word !== null && (
            <Text style={styles.word} numberOfLines={1}>
              {step.work.word}
            </Text>
          )}
          {step.work.plan.length > 0 && (
            <View style={styles.plan}>
              {step.work.plan.map((r, i) => (
                <React.Fragment key={i}>
                  {i > 0 && <Text style={styles.then}>{THEN}</Text>}
                  <RichView
                    rich={r}
                    fontSize={theme.font.size.small}
                    numberOfLines={1}
                  />
                </React.Fragment>
              ))}
            </View>
          )}
        </View>
        {foldable && (
          <Text style={styles.chevron} testID={`collapsed-${step.key}-chevron`}>
            {shown ? OPENED : FOLDED}
          </Text>
        )}
      </Pressable>
      {shown && (
        <View style={styles.body} testID={`collapsed-${step.key}-body`}>
          {exchanges.map(x => (
            <ExchangeView key={x.id} x={x} live={null} />
          ))}
        </View>
      )}
    </View>
  );
});

const NONE: readonly Exchange[] = [];

/**
 * A step's work can be several lines (a chain written line by line, or the
 * two sign lines of an encadrement, joined with "\n"): two are drawn side by
 * side with a gap, never glued into one formula («f(0,47) < 0f(0,48) > 0»);
 * longer ones show their last line, the step's end.
 */
const foldedParts = (work: string): string[] => {
  const parts = work.split('\n').filter(p => p.trim() !== '');
  return parts.length <= 2 ? parts : parts.slice(-1);
};
const foldedLatex = (work: string): string =>
  foldedParts(work).map(lineLatex).join(' \\quad ');
const foldedLength = (work: string): number =>
  foldedParts(work).join('  ').length;
/** Past this many characters the folded line is drawn smaller (a long lim chain). */
const LONG_LINE = 34;

const styles = StyleSheet.create({
  box: {
    borderRadius: theme.radius.chip,
    borderWidth: theme.border.line,
    borderColor: theme.color.border,
    backgroundColor: theme.color.card,
  },
  boxOpen: { borderRadius: theme.radius.card },
  row: {
    flexDirection: theme.reading.row,
    alignItems: 'center',
    gap: theme.space.sm,
    minHeight: theme.size.touch,
    paddingHorizontal: theme.space.md,
    paddingVertical: theme.space.xxs,
  },
  chevron: {
    ...theme.font.body,
    color: theme.color.textSecondary,
  },
  body: {
    gap: theme.space.md,
    paddingHorizontal: theme.space.lg,
    paddingBottom: theme.space.lg,
  },
  mark: {
    width: theme.space.xl,
    height: theme.space.xl,
    borderRadius: theme.space.xl,
    backgroundColor: theme.color.penFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markText: {
    color: theme.color.textOnAccent,
    fontSize: theme.font.size.small,
  },
  title: { flexShrink: 0 },
  titleText: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.textPrimary,
    writingDirection: 'ltr',
  },
  work: {
    flex: 1,
    flexDirection: theme.reading.row,
    alignItems: 'center',
    overflow: 'hidden',
  },
  word: {
    ...theme.font.paper,
    color: theme.color.ink,
    writingDirection: 'ltr',
  },
  plan: {
    flexDirection: theme.reading.row,
    alignItems: 'center',
    gap: theme.space.xxs,
  },
  then: { ...theme.font.small, color: theme.color.textSecondary },
  // French words then their value («Question 1.b»): left to right, at the reading start (right).
  from: {
    flexDirection: theme.mathSide.row,
    alignItems: 'center',
    gap: theme.space.xxs,
  },
  fromText: {
    ...theme.font.small,
    color: theme.color.textSecondary,
    writingDirection: 'ltr',
  },
  fromLabel: {
    ...theme.font.small,
    color: theme.color.textSecondary,
    writingDirection: 'ltr',
  },
});
