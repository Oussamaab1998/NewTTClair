/**
 * The question's steps as a small road in the lesson header (« Cahier
 * vivant » mockup 2a, docs/REDESIGN_PLAN.md stage 3): done ✓ in pen, the
 * current one in highlighter, the rest hollow; joined by a line. In reading
 * order, like the header. The label says where he is («Étape 2 sur 3»).
 */
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import type { RoadStatus } from '../../../../hybrid/tour/tour';
import { theme } from '../../../../theme';

export function StepRoad({
  steps,
  testID = 'step-road',
}: {
  steps: readonly { status: RoadStatus }[];
  testID?: string;
}) {
  const { t } = useTranslation();
  if (steps.length < 2) {
    return null;
  }
  const now = steps.findIndex(s => s.status === 'now');
  const done = steps.filter(s => s.status === 'done').length;
  const at = now >= 0 ? now + 1 : Math.min(done + 1, steps.length);
  return (
    <View
      style={styles.road}
      accessible
      accessibilityLabel={t('hybrid.stepRoad', { n: at, total: steps.length })}
      testID={testID}
    >
      {steps.map((s, i) => (
        <React.Fragment key={i}>
          {i > 0 && (
            <View
              style={[styles.line, s.status !== 'later' && styles.lineOn]}
            />
          )}
          <View
            style={[
              styles.node,
              s.status === 'done' && styles.done,
              s.status === 'now' && styles.now,
            ]}
          >
            {s.status === 'done' && <Text style={styles.tick}>{theme.feedback.success.icon}</Text>}
          </View>
        </React.Fragment>
      ))}
    </View>
  );
}

const NODE = theme.size.handoffMark - theme.space.xs;

const styles = StyleSheet.create({
  road: {
    flexDirection: theme.reading.row,
    alignItems: 'center',
    marginTop: theme.space.xxs,
  },
  line: {
    flex: 1,
    height: theme.size.roadLine,
    borderRadius: theme.size.roadLine,
    backgroundColor: theme.color.sunken,
  },
  lineOn: { backgroundColor: theme.color.penFill },
  node: {
    width: NODE,
    height: NODE,
    borderRadius: NODE / 2,
    borderWidth: theme.border.line,
    borderColor: theme.color.borderControl,
    backgroundColor: theme.color.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  done: { backgroundColor: theme.color.penFill, borderColor: theme.color.penEdge },
  now: {
    width: NODE + theme.space.xxs,
    height: NODE + theme.space.xxs,
    borderRadius: NODE,
    borderWidth: theme.border.focus,
    borderColor: theme.color.inkEdge,
    backgroundColor: theme.color.highlighter,
  },
  tick: {
    fontFamily: theme.font.family.ui.bold,
    fontSize: theme.font.size.micro,
    lineHeight: theme.font.size.micro + theme.space.xxxs,
    color: theme.color.textOnAccent,
  },
});
