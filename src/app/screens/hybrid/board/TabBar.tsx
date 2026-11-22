/**
 * The three sheets of the board as three segments, in reading order (the
 * first at the right): «التمرين», «الطريق», «اللي لقيناه». Under the strip
 * each opens its sheet; inside the sheet the one shown is selected (bold
 * and a bar under it: not colour alone). A segment can flash for a moment
 * (his road went into «الطريق» at «نبداو»): selected look and a dot.
 */
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useTranslation } from 'react-i18next';

import { theme } from '../../../../theme';

export const BOARD_TABS = ['exercise', 'road', 'found'] as const;
export type BoardTab = (typeof BOARD_TABS)[number];

export function TabBar({
  selected,
  onSelect,
  flash = null,
  testID = 'board-tabs',
}: {
  /** The sheet shown, null under the strip (the segments are openers). */
  selected: BoardTab | null;
  onSelect: (tab: BoardTab) => void;
  /** A segment to draw the eye to for a moment. */
  flash?: BoardTab | null;
  testID?: string;
}) {
  const { t } = useTranslation();
  return (
    <View
      style={styles.bar}
      accessibilityRole="tablist"
      accessibilityLabel={t('hybrid.tabs.label')}
      testID={testID}
    >
      {BOARD_TABS.map(tab => {
        const on = tab === selected || tab === flash;
        return (
          <Pressable
            key={tab}
            style={[styles.tab, on && styles.tabOn]}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            testID={`${testID}-${tab}`}
            onPress={() => onSelect(tab)}
          >
            <View style={styles.label}>
              {tab === flash && (
                <Text
                  style={[styles.text, styles.textOn]}
                  accessibilityLabel={t('hybrid.road.saved')}
                  testID={`${testID}-${tab}-flash`}
                >
                  {FLASH_MARK}
                </Text>
              )}
              <TabGlyph tab={tab} />
              <Text
                style={[styles.text, on && styles.textOn]}
                numberOfLines={1}
              >
                {t(`hybrid.tabs.${tab}`)}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const FLASH_MARK = '●';

/** The sheet's small picture (decorative): the copy, the road, a tick. */
const GLYPH: Record<BoardTab, string> = {
  exercise: 'M6 3h9l4 4v14H6z M9 11h7 M9 15h7',
  road: 'M3 20h5v-5h5v-5h5V5h3',
  found: 'M5 12l5 5 9-10',
};

function TabGlyph({ tab }: { tab: BoardTab }) {
  const size = theme.font.size.callout;
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
    >
      <Path
        d={GLYPH[tab]}
        fill="none"
        stroke={theme.color.ink}
        strokeWidth={theme.border.thick}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: theme.reading.row,
    gap: theme.space.xxs,
    padding: theme.space.xxs,
    borderRadius: theme.radius.button,
    backgroundColor: theme.color.sunken,
  },
  tab: {
    flex: 1,
    minHeight: theme.size.touch - theme.space.xxs,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.chip,
    paddingHorizontal: theme.space.xs,
  },
  tabOn: { backgroundColor: theme.color.card },
  text: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.medium,
    color: theme.color.textPrimary,
    writingDirection: 'ltr',
  },
  textOn: { fontFamily: theme.font.family.ui.extraBold },
  label: {
    flexDirection: theme.reading.row,
    alignItems: 'center',
    gap: theme.space.xs,
  },
});
