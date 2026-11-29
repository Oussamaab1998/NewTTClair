/**
 * The small "well done" when he closes a step, a part of his copy or the
 * question with his own right answer (owner, 2026-11-24, after the UX test:
 * a right answer must feel different from a wrong one). Its check pops, a
 * highlighter stroke sweeps under it and fades, a few maths glyphs rise and
 * fade: once, about 0.8 s, where it closed. Never on a question opened
 * again, never after the full solution was shown; with "reduce motion"
 * nothing moves (the end state shows). Decorative: the check says it.
 */
import React, { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { theme } from '../../../theme';

/** How long the whole flourish lasts (ms). */
export const CLOSE_MS = 800;

/**
 * The flourish's clock, 0 to 1, when `play` is true at mount (it plays once;
 * a later change does nothing), else null.
 */
export function useCloseFlourish(play: boolean): Animated.Value | null {
  const [on] = useState(play);
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!on) {
      return;
    }
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then(still => {
        if (!live) {
          return;
        }
        if (still) {
          t.setValue(1);
          return;
        }
        Animated.timing(t, {
          toValue: 1,
          duration: CLOSE_MS,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }).start();
      })
      .catch(() => t.setValue(1));
    return () => {
      live = false;
    };
  }, [on, t]);
  return on ? t : null;
}

/**
 * The check's pop: small, a little over, then its size. `turn` keeps a
 * rotation the check already has (a transform replaces the style's).
 */
export const popStyle = (t: Animated.Value, turn?: string) => ({
  transform: [
    ...(turn !== undefined ? [{ rotate: turn }] : []),
    {
      scale: t.interpolate({
        inputRange: [0, 0.3, 0.55, 1],
        outputRange: [0.4, 1.3, 1, 1],
      }),
    },
  ],
});

/** The highlighter stroke under a row: it sweeps from the reading start, then fades. */
export function Sweep({
  t,
  style,
}: {
  t: Animated.Value;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Animated.View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
      testID="close-sweep"
      style={[
        styles.sweep,
        style,
        {
          opacity: t.interpolate({
            inputRange: [0, 0.6, 1],
            outputRange: [1, 1, 0],
          }),
          transform: [
            {
              scaleX: t.interpolate({
                inputRange: [0, 0.4, 1],
                outputRange: [0, 1, 1],
              }),
            },
          ],
        },
      ]}
    />
  );
}

// Close to the check: they rise over it, never across the step's title.
const GLYPHS = [
  { g: '+', dx: -10, at: 0.1 },
  { g: '=', dx: 2, at: 0.2 },
  { g: '∞', dx: 14, at: 0.15 },
  { g: '✓', dx: -4, at: 0.25 },
] as const;

/** A few maths glyphs that rise from the check and fade (over the check, absolutely placed). */
export function Glyphs({ t }: { t: Animated.Value }) {
  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
      style={styles.glyphs}
      testID="close-glyphs"
    >
      {GLYPHS.map(x => (
        <Animated.Text
          key={x.g}
          style={[
            styles.glyph,
            {
              opacity: t.interpolate({
                inputRange: [0, x.at, x.at + 0.2, 1],
                outputRange: [0, 0, 1, 0],
              }),
              transform: [
                {
                  translateX: t.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, x.dx],
                  }),
                },
                {
                  translateY: t.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, -theme.space.xxl],
                  }),
                },
              ],
            },
          ]}
        >
          {x.g}
        </Animated.Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  sweep: {
    position: 'absolute',
    // The same inset on both sides: no side carries meaning here.
    start: theme.space.md,
    end: theme.space.md,
    bottom: theme.space.xs,
    height: theme.space.md,
    borderRadius: theme.radius.chip,
    backgroundColor: theme.color.highlighter,
    // From the reading start (the right, in the Arabic frame).
    transformOrigin: 'right',
  },
  glyphs: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glyph: {
    position: 'absolute',
    fontFamily: theme.font.family.math.family,
    fontSize: theme.font.size.body,
    color: theme.color.correct.ink,
  },
});
