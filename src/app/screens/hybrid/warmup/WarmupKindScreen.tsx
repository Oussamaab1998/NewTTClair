/**
 * The warm-up question on what helps him (D125, mockup «First guess in the
 * warm-up»), asked once in his life, before the first warm-up he meets:
 * «Quand tu bloques en maths, qu'est-ce qui t'aide le plus ?». One tap
 * answers (a kind, or «Je ne sais pas encore»); his answer opens levels 1
 * and 2 on that kind until what he does says otherwise.
 */
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Line, Path } from 'react-native-svg';

import type { WarmupKindAnswer } from '../../../../ai/profile/kinds';
import {
  EXPLANATION_KINDS,
  type ExplanationKind,
} from '../../../../content/help/schema';
import { theme } from '../../../../theme';

const BACK_MARK = '→';

/** A small picture of each kind (decorative): a curve, numbers, a rule. */
function Thumb({ kind }: { kind: ExplanationKind }) {
  if (kind === 'picture') {
    return (
      <Svg
        width={theme.size.touch * 1.6}
        height={theme.size.touch * 1.2}
        viewBox="0 0 80 60"
        accessible={false}
        importantForAccessibility="no-hide-descendants"
      >
        <Line x1="6" y1="20" x2="78" y2="20" stroke={theme.color.inkMuted} />
        <Line x1="8" y1="2" x2="8" y2="58" stroke={theme.color.inkMuted} />
        <Path
          d="M9 56 C10 30 18 22 40 17 S70 12 78 11"
          fill="none"
          stroke={theme.color.penEdge}
          strokeWidth={theme.border.thick}
        />
      </Svg>
    );
  }
  const text =
    kind === 'example'
      ? 'x\u2003ln x\n0,1\u2003\u22122,30\n0,01\u2003\u22124,61'
      : 'a + (\u2212\u221e) = \u2212\u221e';
  return (
    <Text
      style={styles.thumbMath}
      accessible={false}
      importantForAccessibility="no-hide-descendants"
    >
      {text}
    </Text>
  );
}

export function WarmupKindScreen({
  onAnswer,
  onBack,
}: {
  onAnswer: (a: WarmupKindAnswer) => void;
  onBack: () => void;
}) {
  const { t } = useTranslation();
  return (
    <View style={styles.root} testID="warmup-kind">
      <View style={styles.header}>
        <Pressable
          style={styles.headerButton}
          accessibilityRole="button"
          accessibilityLabel={t('hybrid.back')}
          testID="warmup-kind-back"
          onPress={onBack}
          hitSlop={theme.space.sm}
        >
          <Text style={styles.headerMark}>{BACK_MARK}</Text>
        </Pressable>
        <Text style={styles.overline}>{t('warmup.introTitle')}</Text>
      </View>
      <ScrollView
        style={styles.body}
        contentContainerStyle={styles.bodyContent}
      >
        <Text style={styles.title} accessibilityRole="header">
          {t('warmupKind.question')}
        </Text>
        <Text style={styles.muted}>{t('warmupKind.noWrong')}</Text>
        {EXPLANATION_KINDS.map(k => (
          <Pressable
            key={k}
            style={({ pressed }) => [styles.option, pressed && styles.pressed]}
            accessibilityRole="button"
            testID={`warmup-kind-${k}`}
            onPress={() => onAnswer(k)}
          >
            <View style={styles.thumb}>
              <Thumb kind={k} />
            </View>
            <View style={styles.optionText}>
              <Text style={styles.optionTitle}>
                {t(`warmupKind.${k}.title`)}
              </Text>
              <Text style={styles.muted}>{t(`warmupKind.${k}.text`)}</Text>
            </View>
          </Pressable>
        ))}
        <Pressable
          style={styles.unsure}
          accessibilityRole="button"
          testID="warmup-kind-unsure"
          onPress={() => onAnswer('unsure')}
        >
          <Text style={styles.unsureText}>{t('warmupKind.unsure')}</Text>
        </Pressable>
        <Text style={[styles.muted, styles.foot]}>{t('warmupKind.foot')}</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.layout.gutter,
    paddingVertical: theme.space.lg,
    gap: theme.space.md,
    backgroundColor: theme.color.card,
    borderBottomColor: theme.color.border,
    borderBottomWidth: theme.border.thin,
  },
  headerButton: {
    minWidth: theme.size.touch,
    minHeight: theme.size.touch,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.button,
    borderWidth: theme.border.medium,
    borderColor: theme.color.border,
  },
  headerMark: { ...theme.font.header, color: theme.color.ink },
  overline: {
    flex: 1,
    fontFamily: theme.font.family.ui.bold,
    fontSize: theme.font.size.title,
    lineHeight: theme.font.lineHeight.relaxed,
    color: theme.color.ink,
    writingDirection: 'ltr',
  },
  body: { flex: 1 },
  bodyContent: {
    padding: theme.layout.gutter,
    gap: theme.space.lg,
  },
  title: {
    ...theme.font.header,
    color: theme.color.ink,
    textAlign: 'left',
    writingDirection: 'ltr',
  },
  muted: {
    ...theme.font.small,
    color: theme.color.textSecondary,
    textAlign: 'left',
    writingDirection: 'ltr',
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.xl,
    backgroundColor: theme.color.card,
    borderWidth: theme.border.medium,
    borderColor: theme.color.border,
    borderRadius: theme.radius.card,
    padding: theme.space.lg,
    minHeight: theme.size.touch,
  },
  pressed: { opacity: theme.opacity.pressed },
  thumb: {
    width: theme.size.touch * 2.2,
    height: theme.size.touch * 1.6,
    borderRadius: theme.radius.chip,
    backgroundColor: theme.color.wash,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbMath: {
    ...theme.font.paper,
    fontSize: theme.font.size.caption,
    lineHeight: theme.font.size.caption * 1.35,
    color: theme.color.ink,
    textAlign: 'center',
    writingDirection: 'ltr',
  },
  optionText: { flex: 1, gap: theme.space.xxs },
  optionTitle: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.extraBold,
    color: theme.color.ink,
    textAlign: 'left',
    writingDirection: 'ltr',
  },
  unsure: {
    alignSelf: 'center',
    minHeight: theme.size.touch,
    justifyContent: 'center',
    paddingHorizontal: theme.space.lg,
  },
  unsureText: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.pen,
    writingDirection: 'ltr',
  },
  foot: { textAlign: 'center' },
});
