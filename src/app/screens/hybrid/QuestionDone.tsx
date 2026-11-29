/**
 * The end of a question (« Cahier vivant » mockup 2c, docs/REDESIGN_PLAN.md
 * stage 5): a teacher's tick stamped on the card, « Question finie » under
 * the highlighter, his sentence, then what comes next. When he wrote it
 * alone (owner's default 6), a short burst of maths glyphs rises once above
 * the card: about 0.6 s, none with "reduce motion" (then they simply show).
 * The glyphs and the stamp are decorative; the heading says it is done.
 */
import React, { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { theme } from '../../../theme';
import { Marker } from '../../brand/Marker';
import { Glyphs, popStyle, useCloseFlourish } from './closeFlourish';

const GLYPHS = [
  { g: 'π', top: '30%', turn: '-14deg', tone: 'pen' },
  { g: '∩', top: '0%', turn: '10deg', tone: 'amber' },
  { g: '√', top: '42%', turn: '-6deg', tone: 'teal' },
  { g: 'Σ', top: '4%', turn: '16deg', tone: 'pen' },
  { g: '½', top: '38%', turn: '-12deg', tone: 'amber' },
  { g: '×', top: '6%', turn: '20deg', tone: 'teal' },
  { g: '=', top: '44%', turn: '-20deg', tone: 'pen' },
] as const;

/** The stamp is a little crooked, as stamped by hand. */
const STAMP_TURN = '-10deg';

const TONE = {
  pen: theme.color.pen,
  amber: theme.color.draft.border,
  teal: theme.color.subject.probability,
} as const;

function Burst() {
  const rise = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then(still => {
        if (!live) {
          return;
        }
        if (still) {
          rise.setValue(1);
        } else {
          Animated.timing(rise, {
            toValue: 1,
            duration: theme.feed.burstMs,
            useNativeDriver: true,
          }).start();
        }
      })
      .catch(() => rise.setValue(1));
    return () => {
      live = false;
    };
  }, [rise]);
  return (
    <View
      style={styles.burst}
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      testID="question-done-burst"
    >
      {GLYPHS.map(x => (
        <Animated.Text
          key={x.g}
          style={[
            styles.glyph,
            {
              top: x.top,
              color: TONE[x.tone],
              opacity: rise,
              transform: [
                { rotate: x.turn },
                {
                  translateY: rise.interpolate({
                    inputRange: [0, 1],
                    outputRange: [theme.space.xxl, 0],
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

export function QuestionDone({
  heading,
  line,
  burst,
  pop = false,
  children,
  testID,
}: {
  heading: string;
  line: string | null;
  /** He wrote the question alone (« Ma copie »). */
  burst: boolean;
  /** He finished it here, now (not a question opened again): the stamp pops once (closeFlourish.tsx). */
  pop?: boolean;
  children?: React.ReactNode;
  testID: string;
}) {
  // Mounted once per finished question: the burst plays then, never again.
  const [withBurst] = useState(burst);
  const flourish = useCloseFlourish(pop);
  return (
    <View testID={testID}>
      {withBurst && <Burst />}
      <View style={styles.card}>
        <View style={styles.top}>
          <Animated.View
            style={[styles.stamp, flourish && popStyle(flourish, STAMP_TURN)]}
            testID={flourish ? `${testID}-pop` : undefined}
          >
            <Text style={styles.tick}>{theme.feedback.success.icon}</Text>
            {flourish && <Glyphs t={flourish} />}
          </Animated.View>
          <View style={styles.words}>
            <Marker style={styles.heading} end>
              {heading}
            </Marker>
            {line !== null && <Text style={styles.line}>{line}</Text>}
          </View>
        </View>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  burst: {
    height: theme.size.burst,
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  glyph: {
    fontFamily: theme.font.family.math.family,
    fontWeight: theme.font.weight.semibold,
    fontSize: theme.font.size.title + theme.space.xxs,
  },
  card: {
    backgroundColor: theme.color.card,
    borderRadius: theme.radius.hero,
    borderWidth: theme.border.thin,
    borderColor: theme.color.border,
    padding: theme.space.xxl,
    gap: theme.space.lg,
  },
  top: {
    flexDirection: theme.reading.row,
    alignItems: 'center',
    gap: theme.space.lg,
  },
  // The teacher's tick: a green ring, a little crooked, as stamped by hand.
  stamp: {
    width: theme.size.stamp,
    height: theme.size.stamp,
    borderRadius: theme.size.stamp / 2,
    borderWidth: theme.border.focus,
    borderColor: theme.color.correct.ink,
    backgroundColor: theme.color.correct.bg,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: STAMP_TURN }],
  },
  tick: {
    fontFamily: theme.font.family.ui.extraBold,
    fontSize: theme.font.size.title + theme.space.sm,
    color: theme.color.correct.ink,
  },
  words: { flex: 1, gap: theme.space.xxs },
  heading: {
    ...theme.font.screenTitle,
    color: theme.color.ink,
    writingDirection: 'ltr',
  },
  line: {
    ...theme.font.body,
    color: theme.color.correct.text,
    textAlign: 'right',
  },
});
