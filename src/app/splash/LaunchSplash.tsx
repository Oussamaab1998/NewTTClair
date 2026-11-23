/**
 * The launch splash (D108): over the app's first screen, the MathClair logo
 * draws itself (axes, the curve's M point by point, the highlighter), then
 * the name and the tagline; once drawn and once the app is ready, it fades
 * into the app. A tap skips to the end. With the phone's « Reduce motion »
 * on, the finished logo shows still. The timeline: ./splashTimeline.ts.
 *
 * The native launch screens (iOS LaunchScreen.storyboard, Android's window
 * and Android 12+ splash) are plain paper, the colour of the first frame.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Animated, {
  type SharedValue,
  Easing,
  cancelAnimation,
  runOnJS,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, G, Path, Pattern, Rect } from 'react-native-svg';

import { theme } from '../../theme';
import {
  ARROWS,
  AXES,
  AXES_LENGTH,
  BAND,
  CURVE,
  CURVE_LENGTH,
  DRAWN_AT,
  FADE_MS,
  POINTS,
  POINT_RADIUS,
  POINT_TIMES,
  POP_MS,
  STILL_MS,
  T,
  easeInOut,
  easeOut,
  popScale,
  progress,
} from './splashTimeline';

const APath = Animated.createAnimatedComponent(Path);
const ACircle = Animated.createAnimatedComponent(Circle);
const ARect = Animated.createAnimatedComponent(Rect);

const C = theme.color;
const S = theme.splash;
const CELL = theme.layout.grid;
const GRID_PATH = `M${CELL} 0 V${CELL} H0`;

export interface LaunchSplashProps {
  /** Called once it has faded out: unmount it. */
  onDone: () => void;
  /** He tapped to skip (the app logs it). */
  onSkip?: () => void;
  /** False while the app is not ready: the drawn logo waits. Default true. */
  ready?: boolean;
}

/** One marked point of the curve: pops when the pen reaches it. */
function Point({ t, index }: { t: SharedValue<number>; index: number }) {
  const at = POINT_TIMES[index] ?? 0;
  const [cx, cy] = POINTS[index] ?? [0, 0];
  const props = useAnimatedProps(() => ({
    r: POINT_RADIUS * popScale(progress(t.value, at, at + POP_MS)),
  }));
  return <ACircle cx={cx} cy={cy} fill={C.pen} animatedProps={props} />;
}

export function LaunchSplash({ onDone, onSkip, ready = true }: LaunchSplashProps) {
  const { t: tr } = useTranslation();
  const still = useReducedMotion();
  const t = useSharedValue(still ? DRAWN_AT : 0);
  const shown = useSharedValue(1);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    if (still) {
      const id = setTimeout(() => setDrawn(true), STILL_MS);
      return () => clearTimeout(id);
    }
    t.value = withTiming(
      DRAWN_AT,
      { duration: DRAWN_AT, easing: Easing.linear },
      finished => {
        if (finished) {
          runOnJS(setDrawn)(true);
        }
      },
    );
    return () => cancelAnimation(t);
  }, [still, t]);

  useEffect(() => {
    if (!drawn || !ready) {
      return;
    }
    shown.value = withTiming(0, { duration: FADE_MS }, finished => {
      if (finished) {
        runOnJS(onDone)();
      }
    });
  }, [drawn, ready, shown, onDone]);

  const skip = useCallback(() => {
    if (drawn) {
      return;
    }
    cancelAnimation(t);
    t.value = DRAWN_AT;
    setDrawn(true);
    onSkip?.();
  }, [drawn, t, onSkip]);

  const all = useAnimatedStyle(() => ({ opacity: shown.value }));
  const grid = useAnimatedStyle(() => ({
    opacity: progress(t.value, T.grid[0], T.grid[1]),
  }));
  const axes = useAnimatedProps(() => ({
    strokeDashoffset:
      AXES_LENGTH * (1 - easeInOut(progress(t.value, T.axes[0], T.axes[1]))),
  }));
  const arrows = useAnimatedProps(() => ({
    opacity: progress(t.value, T.arrows[0], T.arrows[1]),
  }));
  const curve = useAnimatedProps(() => ({
    strokeDashoffset: CURVE_LENGTH * (1 - progress(t.value, T.curve[0], T.curve[1])),
    // Hidden until the pen starts: a round cap would show as a dot.
    opacity: t.value > T.curve[0] ? 1 : 0,
  }));
  const band = useAnimatedProps(() => ({
    width: BAND.long * easeOut(progress(t.value, T.band[0], T.band[1])),
  }));
  const word = useAnimatedStyle(() => {
    const p = easeOut(progress(t.value, T.word[0], T.word[1]));
    return { opacity: p, transform: [{ translateY: S.rise * (1 - p) }] };
  });
  const mark = useAnimatedStyle(() => ({
    width: `${100 * easeOut(progress(t.value, T.highlight[0], T.highlight[1]))}%`,
  }));
  const tagline = useAnimatedStyle(() => ({
    opacity: progress(t.value, T.tagline[0], T.tagline[1]),
  }));

  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.root, all]} testID="launch-splash">
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={skip}
        accessibilityRole="button"
        accessibilityLabel={tr('onboarding.tutorName')}
        accessibilityHint={tr('splash.skipHint')}
        testID="launch-splash-skip"
      >
        <Animated.View style={[StyleSheet.absoluteFill, grid]}>
          <Svg width="100%" height="100%">
            <Defs>
              <Pattern id="splashGrid" width={CELL} height={CELL} patternUnits="userSpaceOnUse">
                <Path d={GRID_PATH} stroke={C.gridLine} strokeWidth={theme.layout.gridLine} fill="none" />
              </Pattern>
            </Defs>
            <Rect width="100%" height="100%" fill="url(#splashGrid)" />
          </Svg>
        </Animated.View>
        <View style={styles.column}>
          <Svg width={S.logo} height={S.logo} viewBox="0 0 100 100">
            <G transform={BAND.tilt}>
              <ARect
                x={BAND.x}
                y={BAND.y}
                height={BAND.thick}
                rx={BAND.corner}
                fill={C.highlighter}
                animatedProps={band}
              />
            </G>
            <APath
              d={AXES}
              fill="none"
              stroke={C.pen}
              strokeWidth={S.axisStroke}
              strokeLinecap="round"
              strokeDasharray={[AXES_LENGTH, AXES_LENGTH]}
              animatedProps={axes}
            />
            <APath
              d={ARROWS}
              fill="none"
              stroke={C.pen}
              strokeWidth={S.axisStroke}
              strokeLinecap="round"
              strokeLinejoin="round"
              animatedProps={arrows}
            />
            <APath
              d={CURVE}
              fill="none"
              stroke={C.ink}
              strokeWidth={S.curveStroke}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={[CURVE_LENGTH, CURVE_LENGTH]}
              animatedProps={curve}
            />
            {POINTS.map((_, i) => (
              <Point key={i} t={t} index={i} />
            ))}
          </Svg>
          <Animated.View style={[styles.word, word]}>
            <Text style={styles.wordText}>{tr('onboarding.brandA')}</Text>
            <View>
              <Animated.View style={[styles.mark, mark]} />
              <Text style={styles.wordText}>{tr('onboarding.brandB')}</Text>
            </View>
          </Animated.View>
          <Animated.Text style={[styles.tagline, tagline]}>{tr('splash.tagline')}</Animated.Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { backgroundColor: C.paper },
  column: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: S.gap,
    paddingBottom: S.lift,
  },
  word: { flexDirection: theme.mathSide.row },
  wordText: { ...S.wordmark, color: C.ink, writingDirection: 'ltr' },
  mark: {
    position: 'absolute',
    ...theme.mathSide.startEdge(0),
    top: S.markTop,
    height: S.markHeight,
    backgroundColor: C.highlighter,
  },
  tagline: { ...S.tagline, color: C.inkMuted, writingDirection: 'ltr' },
});
