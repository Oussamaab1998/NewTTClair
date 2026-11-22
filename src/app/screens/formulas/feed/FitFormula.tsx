/**
 * A formula on a feed card that never runs under the rail or off the page
 * (fit.ts): it is measured once at its base size, off screen, then drawn at
 * the size that fits, on two lines after "=", or in a sideways scroll. A
 * theorem's sentence wraps like text.
 */
import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { Shown } from '../../../../formulas/display';
import { MathBlock } from '../../../../lesson/math/MathBlock';
import { ScrollingMath } from '../../../../lesson/math/ScrollingMath';
import { theme } from '../../../../theme';
import { fitFormula, splitAtEquals, type Natural } from './fit';

export function FitFormula({
  shown,
  size,
  min,
  testID,
}: {
  shown: Shown;
  size: number;
  min: number;
  testID?: string;
}) {
  if ('text' in shown) {
    return (
      <Text style={styles.statement} testID={testID}>
        {shown.text}
      </Text>
    );
  }
  return <FitLatex latex={shown.latex} size={size} min={min} {...(testID !== undefined && { testID })} />;
}

function FitLatex({
  latex,
  size,
  min,
  testID,
}: {
  latex: string;
  size: number;
  min: number;
  testID?: string;
}) {
  const lines = useMemo(() => splitAtEquals(latex), [latex]);
  const [box, setBox] = useState(0);
  const [widths, setWidths] = useState<{ whole?: number; a?: number; b?: number }>({});
  const natural: Natural | null =
    widths.whole === undefined || (lines !== null && (widths.a === undefined || widths.b === undefined))
      ? null
      : {
          whole: widths.whole,
          lines: lines !== null ? [widths.a ?? 0, widths.b ?? 0] : null,
        };
  const fit = fitFormula(box, natural, size, min);
  const measured = (key: 'whole' | 'a' | 'b') => (w: number) =>
    setWidths(x => (x[key] === w ? x : { ...x, [key]: w }));

  return (
    <View
      style={styles.box}
      onLayout={e => {
        const w = e.nativeEvent.layout.width;
        setBox(b => (b === w ? b : w));
      }}
      testID={testID}
    >
      {fit.kind === 'one' && <MathBlock latex={latex} fontSize={fit.size} />}
      {fit.kind === 'two' && lines && (
        <View testID={testID !== undefined ? `${testID}-two` : undefined}>
          <MathBlock latex={lines[0]} fontSize={fit.size} />
          <MathBlock latex={lines[1]} fontSize={fit.size} />
        </View>
      )}
      {fit.kind === 'scroll' && (
        <ScrollingMath latex={latex} fontSize={fit.size} {...(testID !== undefined && { testID })} />
      )}
      {natural === null && (
        // Off screen, at the base size and without a width limit: the natural widths.
        <View
          style={styles.measure}
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <Measured latex={latex} size={size} onWidth={measured('whole')} />
          {lines && <Measured latex={lines[0]} size={size} onWidth={measured('a')} />}
          {lines && <Measured latex={lines[1]} size={size} onWidth={measured('b')} />}
        </View>
      )}
    </View>
  );
}

function Measured({
  latex,
  size,
  onWidth,
}: {
  latex: string;
  size: number;
  onWidth: (w: number) => void;
}) {
  return (
    <View style={styles.fitContent} onLayout={e => onWidth(e.nativeEvent.layout.width)}>
      <MathBlock latex={latex} fontSize={size} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignSelf: 'stretch', alignItems: 'center' },
  measure: {
    position: 'absolute',
    top: 0,
    ...theme.mathSide.startEdge(0),
    width: theme.formulaFeed.measureWidth,
    opacity: 0,
    alignItems: 'flex-start',
  },
  fitContent: { direction: 'ltr' },
  statement: { ...theme.font.paper, color: theme.color.textPrimary, textAlign: 'center' },
});
