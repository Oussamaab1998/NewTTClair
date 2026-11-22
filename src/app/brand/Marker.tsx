/**
 * A word under the highlighter (« Cahier vivant », docs/REDESIGN_PLAN.md): a
 * marker band behind the lower half of the text, as a pen would draw it,
 * instead of a block behind the whole line box. One per screen, on the word
 * that matters. Decorative: the text itself is what is read.
 */
import React from 'react';
import { StyleSheet, Text, View, type TextStyle } from 'react-native';

import { theme } from '../../theme';

export function Marker({
  children,
  style,
  testID,
  end = false,
}: {
  children: React.ReactNode;
  style: TextStyle | TextStyle[];
  testID?: string;
  /** At the reading end of its line (a French heading in the right-to-left lesson). */
  end?: boolean;
}) {
  return (
    <View style={[styles.wrap, end && styles.end]}>
      <View
        style={styles.band}
        accessible={false}
        importantForAccessibility="no-hide-descendants"
      />
      <Text style={style} testID={testID}>
        {children}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignSelf: theme.frame.startAlign },
  end: { alignSelf: theme.frame.endAlign },
  band: {
    position: 'absolute',
    // Flush at the start, so it never runs over the word before (the wordmark).
    ...theme.frame.startEdge(0),
    ...theme.frame.endEdge(-theme.space.xxs),
    bottom: '14%',
    height: '42%',
    borderRadius: theme.radius.xs,
    backgroundColor: theme.color.highlighter,
  },
});
