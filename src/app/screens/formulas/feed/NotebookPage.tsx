/**
 * One page of the feed (mockup «Feed v2»): a ruled notebook page with its
 * margin line, white for a new formula and pale blue for the review. The
 * left column is kept free on every card for the rail, so nothing is ever
 * drawn under it.
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { PaperBackground } from '../../../../lesson/paper/PaperBackground';
import { theme } from '../../../../theme';

export function NotebookPage({
  height,
  review = false,
  rail,
  children,
  testID,
}: {
  height: number;
  review?: boolean;
  /** The help rail, in the column kept free on the left. */
  rail?: React.ReactNode;
  children: React.ReactNode;
  testID?: string;
}) {
  return (
    <View style={[styles.page, review && styles.review, { height }]} testID={testID}>
      <PaperBackground style="ruled" />
      <View style={styles.margin} pointerEvents="none" />
      <View style={styles.row}>
        <View style={styles.railColumn}>{rail}</View>
        <View style={styles.body}>{children}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { backgroundColor: theme.color.formulaPage.page, overflow: 'hidden' },
  review: { backgroundColor: theme.color.formulaPage.review },
  margin: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    ...theme.mathSide.startEdge(theme.formulaFeed.marginAt),
    width: theme.formulaFeed.marginWidth,
    backgroundColor: theme.color.formulaPage.margin,
  },
  row: { flex: 1, flexDirection: theme.mathSide.row },
  railColumn: { width: theme.formulaFeed.railColumn },
  body: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.space.lg,
    paddingVertical: theme.space.section,
    paddingHorizontal: theme.layout.gutter,
  },
});
