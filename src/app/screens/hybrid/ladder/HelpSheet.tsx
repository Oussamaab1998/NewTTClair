/**
 * «Je ne sais pas» as a bottom sheet (« Cahier vivant » mockup 2b,
 * docs/REDESIGN_PLAN.md stage 4, owner's default 5): the three levels shown
 * as rungs at the top (L'idée → Un exemple résolu → La méthode), the level
 * just opened under them (the ladder's own view, same content), then «J'ai
 * compris, j'écris» or the next level. Levels 1 and 2 only: the third gives
 * the line to fill, which stays on the step where he writes. Nothing here
 * counts or decides: the step card still sends the same «ما نعرفش» act.
 *
 * A modal of its own, so its selection layer lives inside it (like the
 * board's sheets): a long press in the help still asks the teacher.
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

import type { Ladder } from '../../../../content/help/schema';
import { theme } from '../../../../theme';
import { AskProvider } from '../teacher/AskProvider';
import type { AskRequest } from '../teacher/types';
import { LadderView } from './LadderView';

const RUNGS = ['idea', 'example', 'method'] as const;
const CLOSE_MARK = '×';

export function HelpSheet({
  open,
  ladder,
  level,
  lines,
  waiting,
  nextLabel,
  exerciseId,
  onAsk,
  onMore,
  onClose,
}: {
  open: boolean;
  ladder: Ladder;
  level: number;
  lines: boolean;
  waiting: boolean;
  /** The step card's own label for the next level. */
  nextLabel: string;
  exerciseId: string;
  onAsk: ((r: AskRequest) => void) | undefined;
  onMore: () => void;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const body = (
    <LadderView
      ladder={ladder}
      level={level}
      lines={lines}
      disabled={waiting}
      busy={false}
      onLine={() => {}}
    />
  );
  return (
    <Modal
      visible={open}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      testID="help-modal"
    >
      <View style={styles.root}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessible={false}
          testID="help-scrim"
        />
        <View style={styles.sheet} testID="help-sheet">
          <View style={styles.handle} />
          <View style={styles.head}>
            <Text style={styles.title} accessibilityRole="header">
              {t('hybrid.ladder.sheetTitle')}
            </Text>
            <Pressable
              onPress={onClose}
              style={styles.close}
              accessibilityRole="button"
              accessibilityLabel={t('hybrid.sheet.close')}
              testID="help-close"
            >
              <Text style={styles.closeMark}>{CLOSE_MARK}</Text>
            </Pressable>
          </View>
          <View
            style={styles.rungs}
            accessibilityLabel={t(`hybrid.ladder.of${level as 1 | 2 | 3}`)}
            accessible
          >
            {RUNGS.map((r, i) => {
              const n = i + 1;
              const on = n === level;
              const past = n < level;
              return (
                <View
                  key={r}
                  style={[
                    styles.rung,
                    on && styles.rungOn,
                    past && styles.rungPast,
                  ]}
                >
                  <View style={[styles.num, on && styles.numOn]}>
                    <Text style={[styles.numText, on && styles.numTextOn]}>
                      {past ? theme.feedback.success.icon : String(n)}
                    </Text>
                  </View>
                  <Text
                    style={[styles.rungText, on && styles.rungTextOn]}
                    numberOfLines={2}
                  >
                    {t(`hybrid.ladder.${r}`)}
                  </Text>
                </View>
              );
            })}
          </View>
          <ScrollView
            style={styles.body}
            contentContainerStyle={styles.bodyContent}
          >
            {onAsk ? (
              <AskProvider exerciseId={exerciseId} onAsk={onAsk}>
                {body}
              </AskProvider>
            ) : (
              body
            )}
          </ScrollView>
          <View style={styles.actions}>
            <Pressable
              style={({ pressed }) => [
                styles.primary,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              testID="help-understood"
              onPress={onClose}
            >
              <Text style={styles.primaryText}>
                {t('hybrid.ladder.understood')}
              </Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [
                styles.secondary,
                waiting && styles.off,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityState={{ disabled: waiting }}
              disabled={waiting}
              testID="help-more"
              onPress={onMore}
            >
              <Text style={styles.secondaryText}>{nextLabel}</Text>
            </Pressable>
            <Text style={styles.free}>{t('hybrid.ladder.free')}</Text>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: theme.color.scrim,
  },
  sheet: {
    maxHeight: '86%',
    backgroundColor: theme.color.paper,
    borderTopLeftRadius: theme.radius.sheetTop,
    borderTopRightRadius: theme.radius.sheetTop,
    paddingHorizontal: theme.layout.gutter,
    paddingTop: theme.space.sm,
    paddingBottom: theme.space.sheetBottom,
    gap: theme.space.md,
  },
  handle: {
    alignSelf: 'center',
    width: theme.size.touch,
    height: theme.space.xxs + theme.space.xxxs,
    borderRadius: theme.radius.xs,
    backgroundColor: theme.color.borderControl,
  },
  head: {
    flexDirection: theme.reading.row,
    alignItems: 'center',
    gap: theme.space.sm,
  },
  title: {
    flex: 1,
    ...theme.font.header,
    fontFamily: theme.font.family.ui.extraBold,
    color: theme.color.ink,
    textAlign: 'right',
    writingDirection: 'ltr',
  },
  close: {
    width: theme.size.touch,
    height: theme.size.touch,
    borderRadius: theme.size.touch / 2,
    backgroundColor: theme.color.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeMark: { ...theme.font.header, color: theme.color.ink },
  // The rungs in reading order: the first level at the right.
  rungs: { flexDirection: theme.reading.row, gap: theme.space.xs },
  rung: {
    flex: 1,
    minHeight: theme.size.touch + theme.space.lg,
    borderRadius: theme.radius.chip,
    backgroundColor: theme.color.wash,
    padding: theme.space.sm,
    gap: theme.space.xxs,
  },
  rungOn: { backgroundColor: theme.color.inkFill },
  rungPast: { backgroundColor: theme.color.correct.bg },
  num: {
    width: theme.size.toneIcon,
    height: theme.size.toneIcon,
    borderRadius: theme.size.toneIcon / 2,
    borderWidth: theme.border.line,
    borderColor: theme.color.inkEdge,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: theme.reading.startAlign,
  },
  numOn: {
    backgroundColor: theme.color.highlighter,
    borderColor: theme.color.highlighter,
  },
  numText: {
    fontFamily: theme.font.family.ui.bold,
    fontSize: theme.font.size.caption,
    color: theme.color.ink,
  },
  numTextOn: { color: theme.color.ink },
  rungText: {
    fontFamily: theme.font.family.ui.bold,
    fontSize: theme.font.size.footnote,
    lineHeight: theme.font.size.footnote + theme.space.xs,
    color: theme.color.ink,
    textAlign: 'right',
    writingDirection: 'ltr',
  },
  rungTextOn: { color: theme.color.textOnAccent },
  body: { flexGrow: 0 },
  bodyContent: { paddingBottom: theme.space.sm },
  actions: { gap: theme.space.sm },
  primary: {
    minHeight: theme.size.touch + theme.space.md,
    borderRadius: theme.radius.button,
    backgroundColor: theme.color.inkFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryText: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.extraBold,
    color: theme.color.textOnAccent,
    writingDirection: 'ltr',
  },
  secondary: {
    minHeight: theme.size.touch + theme.space.xs,
    borderRadius: theme.radius.button,
    backgroundColor: theme.color.wash,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.space.lg,
  },
  secondaryText: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.ink,
    textAlign: 'center',
    writingDirection: 'ltr',
  },
  free: {
    ...theme.font.small,
    color: theme.color.inkMuted,
    textAlign: 'center',
    writingDirection: 'ltr',
  },
  off: { opacity: theme.opacity.disabled },
  pressed: { opacity: theme.opacity.pressed },
});
