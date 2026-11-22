/**
 * The vertical full-screen pager of the feed (FORMULAS_FEED_PLAN.md, F5): a
 * FlatList with paging, every page the same height (no measuring while he
 * swipes) and a small window, so it stays smooth on cheap Android phones.
 * It only reports where a swipe settled; FeedScreen decides what that means
 * (the review gate, the next batch). `listKey` changes remount it at
 * `index` (a new batch, or the review shutting the formulas above it).
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, Platform, StyleSheet, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';

export interface PagerPage {
  key: string;
}

export function FeedPager<P extends PagerPage>({
  listKey,
  pages,
  index,
  height,
  renderPage,
  onSettle,
}: {
  listKey: string;
  pages: readonly P[];
  /** The page he is on (the list follows it when it changes from outside: a button). */
  index: number;
  height: number;
  renderPage: (page: P, index: number) => React.ReactElement;
  onSettle: (index: number) => void;
}) {
  const list = useRef<FlatList<P>>(null);
  // The page the list shows now, to tell a button's move from a swipe.
  const shown = useRef(index);
  // Bumped by every swipe: after it, the list goes where FeedScreen says
  // (the same page when the gate held it, so it springs back).
  const [swipes, setSwipes] = useState(0);
  useEffect(() => {
    shown.current = index;
    // A remount starts at `index` (initialScrollIndex).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listKey]);

  useEffect(() => {
    if (shown.current !== index && index >= 0 && index < pages.length) {
      shown.current = index;
      list.current?.scrollToIndex({ index, animated: true });
    }
  }, [index, pages.length, swipes]);

  const settle = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const at = Math.round(e.nativeEvent.contentOffset.y / height);
      shown.current = at;
      onSettle(at);
      setSwipes(n => n + 1);
    },
    [height, onSettle],
  );

  const layout = useCallback(
    (_: ArrayLike<P> | null | undefined, i: number) => ({ length: height, offset: height * i, index: i }),
    [height],
  );

  return (
    <FlatList
      key={listKey}
      ref={list}
      style={styles.list}
      data={pages}
      keyExtractor={p => p.key}
      renderItem={({ item, index: i }) => renderPage(item, i)}
      getItemLayout={layout}
      initialScrollIndex={Math.max(0, Math.min(index, pages.length - 1))}
      pagingEnabled
      decelerationRate="fast"
      showsVerticalScrollIndicator={false}
      onMomentumScrollEnd={settle}
      windowSize={3}
      initialNumToRender={2}
      maxToRenderPerBatch={2}
      removeClippedSubviews={Platform.OS === 'android'}
      testID="feed-pager"
    />
  );
}

const styles = StyleSheet.create({
  list: { flex: 1 },
});
