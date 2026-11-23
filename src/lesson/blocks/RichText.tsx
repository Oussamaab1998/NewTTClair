import React, { useMemo } from 'react';
import { StyleSheet, Text, type StyleProp, type TextStyle } from 'react-native';

import {
  DEFAULT_ISOLATION,
  toPlainText,
  toSegments,
  type ArRuns,
  type IsolationStrategy,
} from '../rich/runs';
import { theme } from '../../theme';

interface RichTextProps {
  runs: ArRuns;
  strategy?: IsolationStrategy;
  style?: StyleProp<TextStyle>;
  /** One-line uses (ask chips): the paragraph ends with "…". */
  numberOfLines?: number;
  testID?: string;
}

/**
 * An Arabic paragraph (RTL, right aligned) with isolated French terms.
 * Never put formulas here; use MathBlock on its own line.
 */
export function RichText({
  runs,
  strategy = DEFAULT_ISOLATION,
  style,
  numberOfLines,
  testID,
}: RichTextProps) {
  const segments = useMemo(() => toSegments(runs, strategy), [runs, strategy]);

  return (
    <Text
      style={[styles.paragraph, style]}
      accessibilityLanguage="ar"
      accessibilityLabel={toPlainText(runs)}
      {...(numberOfLines !== undefined && { numberOfLines })}
      testID={testID}
    >
      {segments.map((segment, i) =>
        segment.ltr ? (
          <Text
            key={i}
            style={
              GREEK_NAME.test(segment.text)
                ? [styles.ltrRun, styles.greekName]
                : styles.ltrRun
            }
          >
            {segment.text}
          </Text>
        ) : (
          segment.text
        ),
      )}
    </Text>
  );
}

/**
 * A run that is only a Greek name (α, φ, φ′, with its isolates and spaces):
 * drawn in the maths face, italic, as in the formulas. In the bold UI face
 * «α» reads as an «a» (seen on the simulator, 4s-m-ln-ex1 B3).
 */
const GREEK_NAME =
  /^[\u2066-\u2069\u200E\u200F\s]*[\u0370-\u03FF][\u2032\u0027]*[\u2066-\u2069\u200E\u200F\s]*$/;

const styles = StyleSheet.create({
  paragraph: {
    writingDirection: 'rtl',
    textAlign: 'right',
    fontFamily: theme.font.family.ui.regular,
    fontSize: theme.font.size.reading,
    lineHeight: theme.font.lineHeight.reading,
    color: theme.color.textPrimary,
  },
  // iOS honors writingDirection on nested runs; Android ignores it (relies on LRI…PDI).
  ltrRun: { writingDirection: 'ltr' },
  greekName: {
    fontFamily: theme.font.family.math.family,
    fontStyle: theme.font.style.italic,
  },
});
