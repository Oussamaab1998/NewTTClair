/**
 * The help rail on the left of a new formula (owner, 2026-11-19, «A, side
 * rail»): «Exemple», «Piège» and «TTeClair», each a circle with a line icon
 * and its word under it (never an icon alone). It sits in the column every
 * card keeps free (NotebookPage), so it never covers the formula. A button
 * shows only when there is something behind it.
 */
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { theme } from '../../../../theme';

export type RailButton = 'example' | 'trap' | 'teacher';

export function Rail({
  buttons,
  onPress,
}: {
  buttons: readonly RailButton[];
  onPress: (b: RailButton) => void;
}) {
  const { t } = useTranslation('formulas');
  if (buttons.length === 0) {
    return null;
  }
  return (
    <View style={styles.rail} pointerEvents="box-none" testID="feed-rail">
      {buttons.map(b => (
        <Pressable
          key={b}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel={t(`feed.rail.${b}`)}
          testID={`feed-rail-${b}`}
          onPress={() => onPress(b)}
        >
          <View style={styles.circle}>
            <RailIcon name={b} />
          </View>
          <Text style={styles.label} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={theme.font.minScale}>
            {t(`feed.rail.${b}`)}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const line = {
  fill: 'none',
  stroke: theme.color.ink,
  strokeWidth: theme.border.thick,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

function RailIcon({ name }: { name: RailButton }) {
  const size = theme.size.toneIcon;
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
    >
      {name === 'example' && (
        // A bulb.
        <>
          <Path d="M9 18h6M10 21h4" {...line} />
          <Path d="M8.5 15.5A6 6 0 1 1 15.5 15.5c-.6.5-1 1.3-1 2.1v.4h-5v-.4c0-.8-.4-1.6-1-2.1z" {...line} />
        </>
      )}
      {name === 'trap' && (
        // A warning triangle.
        <>
          <Path d="M12 4l9 16H3z" {...line} />
          <Path d="M12 10v4" {...line} />
          <Circle cx="12" cy="17" r="0.6" {...line} />
        </>
      )}
      {name === 'teacher' && (
        // A speech bubble.
        <Path d="M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-8l-4 3v-3H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" {...line} />
      )}
    </Svg>
  );
}

const styles = StyleSheet.create({
  rail: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    ...theme.mathSide.startEdge(0),
    width: theme.formulaFeed.railColumn,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.formulaFeed.railGap,
  },
  button: {
    width: theme.formulaFeed.railColumn,
    minHeight: theme.size.touch,
    alignItems: 'center',
    gap: theme.space.xxxs,
  },
  pressed: { opacity: theme.opacity.pressed },
  circle: {
    width: theme.formulaFeed.railButton,
    height: theme.formulaFeed.railButton,
    borderRadius: theme.radius.pill,
    borderWidth: theme.border.medium,
    borderColor: theme.color.borderDefault,
    backgroundColor: theme.color.surfaceCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    ...theme.font.small,
    fontSize: theme.font.size.tiny,
    lineHeight: theme.font.lineHeight.body,
    color: theme.color.textSecondary,
  },
});
