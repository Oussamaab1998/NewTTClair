/**
 * Small pieces of «Mes erreurs» (mockups 5a to 5c): his line with its mark
 * (a ✗ and a red pencil box when it is the error, a check when it is his fix) and the
 * status pill (a shape and a word, never colour alone). French text reads
 * left to right in its own row; the formula is drawn by the math renderer.
 */
import React from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import { MathBlock } from '../../../lesson/math/MathBlock';
import { lineLatex } from '../../../method/lineChain';
import type { ErrorStatus } from '../../../mistakes/log';
import { theme } from '../../../theme';

/** Shape cues (not text: no i18n). */
const WROTE_MARK = '✗';
const FIXED_MARK = '✓';
const STATUS_MARK: Record<ErrorStatus, string> = {
  nouvelle: '○',
  en_cours: '◐',
  reussie: '✓',
};

export function ErrorLine({
  raw,
  kind,
  label = false,
  testID,
}: {
  raw: string;
  kind: 'wrote' | 'fixed';
  /** The word next to the mark («Tu as écrit», «Correction»). */
  label?: boolean;
  testID?: string;
}) {
  const { t } = useTranslation();
  const wrote = kind === 'wrote';
  const tone = wrote ? styles.wroteTone : styles.fixedTone;
  return (
    <View
      style={styles.line}
      testID={testID}
      accessibilityLabel={`${t(
        wrote ? 'errors.wrote' : 'errors.fixed',
      )} ${raw}`}
    >
      <View style={[styles.mark, label && styles.markWide]}>
        <Text style={[styles.markText, tone]}>
          {wrote ? WROTE_MARK : FIXED_MARK}
        </Text>
        {label && (
          <Text style={[styles.label, tone]}>
            {t(wrote ? 'errors.wrote' : 'errors.fixed')}
          </Text>
        )}
      </View>
      <View style={[styles.math, wrote && styles.mathWrote]}>
        <MathBlock latex={lineLatex(raw)} fontSize={theme.font.size.reading} />
      </View>
    </View>
  );
}

export function StatusPill({ status }: { status: ErrorStatus }) {
  const { t } = useTranslation();
  const look =
    status === 'reussie'
      ? styles.pillDone
      : status === 'en_cours'
      ? styles.pillOn
      : styles.pillNew;
  const text =
    status === 'reussie'
      ? styles.pillDoneText
      : status === 'en_cours'
      ? styles.pillOnText
      : styles.pillNewText;
  return (
    <View style={[styles.pill, look]} testID={`error-status-${status}`}>
      <Text style={[styles.pillText, text]}>{STATUS_MARK[status]}</Text>
      <Text style={[styles.pillText, text]}>
        {t(`errors.status.${status}`)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  line: {
    flexDirection: theme.mathSide.row,
    alignItems: 'center',
    gap: theme.space.sm,
  },
  mark: {
    flexDirection: theme.mathSide.row,
    alignItems: 'center',
    gap: theme.space.xxs,
  },
  markWide: { minWidth: theme.size.touch * 2 },
  markText: { ...theme.font.body },
  label: { ...theme.font.small, fontFamily: theme.font.family.ui.bold },
  wroteTone: { color: theme.color.error.ink },
  fixedTone: { color: theme.color.correct.ink },
  math: {
    justifyContent: 'center',
    paddingHorizontal: theme.space.xs,
    borderRadius: theme.radius.tag,
  },
  /** His wrong line: a red pencil box with the ✗ (a line through fractions would read as a fraction bar). */
  mathWrote: {
    backgroundColor: theme.color.error.noteBg,
    borderWidth: theme.border.thin,
    borderColor: theme.color.error.noteBorder,
  },
  pill: {
    flexDirection: theme.mathSide.row,
    alignItems: 'center',
    gap: theme.space.xxs,
    borderRadius: theme.radius.chip,
    borderWidth: theme.border.line,
    paddingHorizontal: theme.space.sm,
    paddingVertical: theme.space.xxxs,
  },
  pillText: { ...theme.font.small, fontFamily: theme.font.family.ui.bold },
  pillNew: { borderColor: theme.color.inkEdge, backgroundColor: theme.color.card },
  pillNewText: { color: theme.color.ink },
  pillOn: { borderColor: theme.color.penEdge, backgroundColor: theme.color.card },
  pillOnText: { color: theme.color.pen },
  pillDone: {
    borderColor: theme.color.correct.ink,
    backgroundColor: theme.color.correct.bg,
  },
  pillDoneText: { color: theme.color.correct.text },
});
