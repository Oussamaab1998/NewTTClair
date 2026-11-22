/**
 * A question opens on the exam paper (student test 2026-11-18, mockup 1a):
 * the statement as printed, its figure, every question with this one
 * highlighted, then how he wants to work it: «نكتب الحل وحدي» (like in the
 * exam, each line judged on its own) or «نمشيو خطوة بخطوة» (the steps, with
 * the teacher). He can switch later; a long press on any word or symbol
 * asks the teacher. The question's map is in «الطريق».
 * « Cahier vivant » (mockup 1c, docs/REDESIGN_PLAN.md stage 6): the two
 * ways are two tiles side by side on a white panel, each with its picture.
 */
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import type { ExerciseSheet } from '../../../../hybrid/board';
import { theme } from '../../../../theme';
import { ExerciseTab } from '../board/ExerciseTab';

export function PaperFirst({
  sheet,
  soloPossible,
  waiting,
  onSolo,
  onSteps,
}: {
  sheet: ExerciseSheet;
  /** The question has a line he can write (else only the steps). */
  soloPossible: boolean;
  waiting: boolean;
  onSolo: () => void;
  onSteps: () => void;
}) {
  const { t } = useTranslation();
  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
      testID="paper-first"
    >
      <Text style={styles.title} accessibilityRole="header">
        {t('hybrid.paper.title')}
      </Text>
      <ExerciseTab sheet={sheet} />
      <View style={styles.panel}>
        <Text style={styles.ask}>{t('hybrid.paper.ask')}</Text>
        <View style={styles.tiles}>
          {soloPossible && (
            <Pressable
              style={({ pressed }) => [
                styles.choice,
                styles.primary,
                waiting && styles.off,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityState={{ disabled: waiting }}
              disabled={waiting}
              testID="paper-solo"
              onPress={onSolo}
            >
              <View style={[styles.picture, styles.pictureSolo]}>
                <Glyph d={PEN} />
              </View>
              <Text style={[styles.choiceTitle, styles.onInk]}>
                {t('hybrid.paper.solo')}
              </Text>
              <Text style={[styles.choiceSub, styles.onInkMuted]}>
                {t('hybrid.paper.soloSub')}
              </Text>
            </Pressable>
          )}
          <Pressable
            style={({ pressed }) => [
              styles.choice,
              styles.secondary,
              waiting && styles.off,
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
            accessibilityState={{ disabled: waiting }}
            disabled={waiting}
            testID="paper-steps"
            onPress={onSteps}
          >
            <View style={styles.picture}>
              <Glyph d={STEPS} />
            </View>
            <Text style={styles.choiceTitle}>{t('hybrid.paper.steps')}</Text>
            <Text style={styles.choiceSub}>{t('hybrid.paper.stepsSub')}</Text>
          </Pressable>
        </View>
        <Text style={styles.note}>{t('hybrid.paper.note')}</Text>
      </View>
    </ScrollView>
  );
}

/** The two ways' pictures (decorative): a pen, and steps. */
const PEN = 'M12 20h9 M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z';
const STEPS = 'M3 20h5v-5h5v-5h5V5h3';

function Glyph({ d }: { d: string }) {
  const size = theme.size.toneIcon - theme.space.xxxs;
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
    >
      <Path
        d={d}
        fill="none"
        stroke={theme.color.ink}
        strokeWidth={theme.border.thick}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

const rtl = { writingDirection: 'rtl', textAlign: 'right' } as const;
// French lines (LTR) at the reading start of the right-to-left frame.
const frEnd = { textAlign: 'right', writingDirection: 'ltr' } as const;

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: {
    padding: theme.layout.gutter,
    gap: theme.space.md,
    paddingBottom: theme.space.section,
  },
  title: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.textSecondary,
    ...frEnd,
  },
  panel: {
    marginTop: theme.space.sm,
    backgroundColor: theme.color.card,
    borderRadius: theme.radius.sheetTop,
    padding: theme.space.xxl,
    gap: theme.space.md,
  },
  ask: {
    ...theme.font.header,
    fontFamily: theme.font.family.ui.extraBold,
    color: theme.color.ink,
    ...rtl,
  },
  tiles: { flexDirection: theme.reading.row, gap: theme.space.md },
  choice: {
    flex: 1,
    minHeight: theme.size.touch * 3,
    borderRadius: theme.radius.tile,
    padding: theme.space.xl,
    gap: theme.space.xs,
  },
  primary: { backgroundColor: theme.color.inkFill },
  secondary: { backgroundColor: theme.color.wash },
  picture: {
    width: theme.size.touch - theme.space.xxs,
    height: theme.size.touch - theme.space.xxs,
    borderRadius: theme.radius.xl,
    backgroundColor: theme.color.card,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: theme.reading.startAlign,
    marginBottom: theme.space.xxs,
  },
  pictureSolo: { backgroundColor: theme.color.highlighter },
  choiceTitle: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.extraBold,
    color: theme.color.textPrimary,
    ...frEnd,
  },
  choiceSub: {
    ...theme.font.small,
    color: theme.color.textSecondary,
    ...frEnd,
  },
  onInk: { color: theme.color.textOnAccent },
  onInkMuted: { color: theme.color.onInk.muted },
  note: {
    ...theme.font.small,
    color: theme.color.textSecondary,
    ...rtl,
  },
  off: { opacity: theme.opacity.disabled },
  pressed: { opacity: theme.opacity.pressed },
});
