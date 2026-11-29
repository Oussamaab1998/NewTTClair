/**
 * A question opens on the exam paper (student test 2026-11-18, mockup 1a):
 * the statement as printed, its figure, every question with this one
 * highlighted. The two ways sit in the highlighted question's card, where
 * he taps (owner, 2026-11-22, canvas «Starting a question», design A):
 * «Pas à pas, avec le prof» (the steps; a tap on the card does it too) and
 * «J'écris la solution seul» (like in the exam, each line judged on its
 * own). He can switch later; a long press on any word or symbol asks the
 * teacher. A later question opens scrolled to its card. The question's map
 * is in «الطريق».
 */
import React, { useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ScrollViewInstance,
} from 'react-native';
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
  const { t, i18n } = useTranslation();
  // The note is derja or French (D114): at the right, or at the left.
  const side = theme.textSide(i18n.dir() === 'rtl');
  const scroll = useRef<ScrollViewInstance>(null);
  const tabY = useRef<number | null>(null);
  const nowY = useRef<number | null>(null);
  const scrolled = useRef(false);
  // A later question: its card at the top (the statement a scroll away).
  const later = sheet.questions.findIndex(q => q.state === 'current') > 0;
  const toNow = useCallback(() => {
    if (
      !later ||
      scrolled.current ||
      tabY.current === null ||
      nowY.current === null
    ) {
      return;
    }
    scrolled.current = true;
    scroll.current?.scrollTo({
      y: Math.max(0, tabY.current + nowY.current - theme.space.md),
      animated: false,
    });
  }, [later]);

  const actions = (
    <View style={styles.actions}>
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
        testID="paper-steps"
        onPress={onSteps}
      >
        <Glyph d={STEPS} color={theme.color.highlighter} />
        <View style={styles.label}>
          <Text style={[styles.choiceTitle, styles.onInk]}>
            {t('hybrid.paper.steps')}
          </Text>
          <Text style={[styles.choiceSub, styles.onInkMuted]}>
            {t('hybrid.paper.stepsSub')}
          </Text>
        </View>
        <Text style={[styles.arrow, styles.onInk]}>{ARROW}</Text>
      </Pressable>
      {soloPossible && (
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
          testID="paper-solo"
          onPress={onSolo}
        >
          <Glyph d={PEN} color={theme.color.ink} />
          <View style={styles.label}>
            <Text style={styles.choiceTitle}>{t('hybrid.paper.solo')}</Text>
            <Text style={styles.choiceSub}>{t('hybrid.paper.soloSub')}</Text>
          </View>
        </Pressable>
      )}
      <Text style={[styles.note, { textAlign: side.textAlign }]}>
        {t('hybrid.paper.note')}
      </Text>
    </View>
  );

  return (
    <ScrollView
      ref={scroll}
      style={styles.root}
      contentContainerStyle={styles.content}
      testID="paper-first"
    >
      <Text style={styles.title} accessibilityRole="header">
        {t('hybrid.paper.title')}
      </Text>
      <View
        onLayout={e => {
          tabY.current = e.nativeEvent.layout.y;
          toNow();
        }}
      >
        <ExerciseTab
          sheet={sheet}
          now={{
            actions,
            onPress: () => {
              if (!waiting) {
                onSteps();
              }
            },
            onLayout: e => {
              nowY.current = e.nativeEvent.layout.y;
              toNow();
            },
          }}
        />
      </View>
    </ScrollView>
  );
}

/** The two ways' pictures (decorative): steps, and a pen. */
const STEPS = 'M3 20h5v-5h5v-5h5V5h3';
const PEN = 'M12 20h9 M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z';
const ARROW = '→';

function Glyph({ d, color }: { d: string; color: string }) {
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
        stroke={color}
        strokeWidth={theme.border.thick}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

// French lines (LTR) at the reading start of the right-to-left frame.
const frEnd = { textAlign: 'right', writingDirection: 'ltr' } as const;
// A French button reads left to right: picture, words, arrow.
const frStart = {
  textAlign: theme.frame.textAlign,
  writingDirection: 'ltr',
} as const;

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
  actions: { gap: theme.space.sm },
  choice: {
    flexDirection: theme.frame.row,
    alignItems: 'center',
    gap: theme.space.md,
    minHeight: theme.size.touch + theme.space.md,
    paddingHorizontal: theme.space.lg,
    paddingVertical: theme.space.sm,
    borderRadius: theme.radius.button,
  },
  primary: { backgroundColor: theme.color.inkFill },
  secondary: {
    backgroundColor: theme.color.card,
    borderWidth: theme.border.line,
    borderColor: theme.color.inkEdge,
  },
  label: { flex: 1, gap: theme.space.xxxs },
  choiceTitle: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.extraBold,
    color: theme.color.textPrimary,
    ...frStart,
  },
  choiceSub: {
    ...theme.font.small,
    color: theme.color.textSecondary,
    ...frStart,
  },
  arrow: { ...theme.font.header },
  onInk: { color: theme.color.textOnAccent },
  onInkMuted: { color: theme.color.onInk.muted },
  // Derja or French (D114): no forced direction, each reads from its first
  // letter, so a French full stop stays at its end; its side follows.
  note: {
    ...theme.font.small,
    color: theme.color.textSecondary,
  },
  off: { opacity: theme.opacity.disabled },
  pressed: { opacity: theme.opacity.pressed },
});
