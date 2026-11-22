/**
 * «Revoir» (mockup 5c): one error, and he acts on it (rule 7).
 * - The engine found the wrong part of his line: he taps it. Right: «Oui,
 *   ici.» and the rule. Two misses: the part is shown, then the rule.
 * - No single part, but he wrote the right line after: he taps the right
 *   one of the two lines.
 * - Otherwise (or a card he picked): the rule, and «J'ai compris».
 * The right line is only ever his own fix (rule 6). A probability above 1
 * or below 0 gets the engine's word on it. Every act is an event.
 */
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { RichView } from '../../../lesson/feed/RichView';
import { MathBlock } from '../../../lesson/math/MathBlock';
import { lineLatex as lineOf } from '../../../method/lineChain';
import type { ErrorView } from '../../../mistakes/view';
import { theme } from '../../../theme';
import { listStyles, MistakesHeader } from './MistakesList';
import { ErrorLine } from './parts';

/** Misses before the wrong part is shown to him. */
export const TAP_MISSES = 2;

export type ReviewAct =
  | { action: 'tap'; correct: boolean }
  | { action: 'pick'; correct: boolean }
  | { action: 'understood' };

type Phase = 'ask' | 'found' | 'shown';

export function MistakeReview({
  v,
  onAct,
  onBack,
}: {
  v: ErrorView;
  onAct: (a: ReviewAct) => void;
  onBack: () => void;
}) {
  const { t } = useTranslation();
  const [phase, setPhase] = useState<Phase>('ask');
  const [misses, setMisses] = useState(0);
  const [tapped, setTapped] = useState<number | null>(null);
  // The two lines to choose from, his first or second (by the error id, fixed).
  const [choice, setChoice] = useState<'his' | 'fixed' | null>(null);

  const parts = v.his.kind === 'line' ? v.his.parts : null;
  const mode: 'tap' | 'choose' | 'read' =
    parts && v.wrong !== null
      ? 'tap'
      : v.his.kind === 'line' && v.fixed !== null
      ? 'choose'
      : 'read';
  const done = phase !== 'ask';

  const tap = (i: number) => {
    if (done) {
      return;
    }
    const right = i === v.wrong;
    setTapped(i);
    onAct({ action: 'tap', correct: right });
    if (right) {
      setPhase('found');
    } else if (misses + 1 >= TAP_MISSES) {
      setPhase('shown');
    } else {
      setMisses(misses + 1);
    }
  };
  const choose = (which: 'his' | 'fixed') => {
    if (done) {
      return;
    }
    setChoice(which);
    onAct({ action: 'pick', correct: which === 'fixed' });
    setPhase(which === 'fixed' ? 'found' : 'shown');
  };

  const hisFirst = v.id.length % 2 === 0;
  const lines =
    v.his.kind === 'line' && v.fixed !== null
      ? ((hisFirst
          ? [
              ['his', v.his.raw],
              ['fixed', v.fixed],
            ]
          : [
              ['fixed', v.fixed],
              ['his', v.his.raw],
            ]) as ['his' | 'fixed', string][])
      : [];

  return (
    <View style={listStyles.root} testID="error-review">
      <MistakesHeader
        title={t('errors.reviewTitle')}
        subtitle={t('errors.where', {
          exercise: v.exerciseName,
          question: v.questionLabel,
        })}
        onBack={onBack}
      />
      <ScrollView contentContainerStyle={listStyles.content}>
        <View style={styles.card}>
          <Text style={styles.title}>{v.title}</Text>

          {mode === 'tap' && parts && (
            <>
              <Text style={styles.prompt}>{t('errors.tapPrompt')}</Text>
              <View style={styles.parts} accessibilityRole="none">
                {parts.map((p, i) => {
                  const isWrong = i === v.wrong;
                  const look = [
                    styles.part,
                    tapped === i && !isWrong && styles.partMissed,
                    done && isWrong && styles.partWrong,
                  ];
                  return (
                    <Pressable
                      key={`${i}:${p.raw}`}
                      style={look}
                      accessibilityRole="button"
                      accessibilityLabel={p.raw}
                      accessibilityState={{ selected: tapped === i }}
                      disabled={done}
                      testID={`error-part-${i}`}
                      onPress={() => tap(i)}
                    >
                      <MathBlock
                        latex={p.latex}
                        fontSize={theme.font.size.reading}
                      />
                    </Pressable>
                  );
                })}
              </View>
              {!done && misses > 0 && (
                <Text style={styles.miss} testID="error-tap-miss">
                  {t('errors.tapWrong')}
                </Text>
              )}
            </>
          )}

          {mode === 'choose' && (
            <>
              <Text style={styles.prompt}>{t('errors.choosePrompt')}</Text>
              {lines.map(([which, raw]) => (
                <Pressable
                  key={which}
                  style={[
                    styles.choice,
                    choice === which &&
                      (which === 'fixed'
                        ? styles.choiceRight
                        : styles.partMissed),
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={raw}
                  disabled={done}
                  testID={`error-choose-${which}`}
                  onPress={() => choose(which)}
                >
                  <MathBlock
                    latex={lineOf(raw)}
                    fontSize={theme.font.size.reading}
                  />
                </Pressable>
              ))}
            </>
          )}

          {mode === 'read' &&
            (v.his.kind === 'line' ? (
              <ErrorLine raw={v.his.raw} kind="wrote" label />
            ) : (
              <View style={styles.picked}>
                <Text style={styles.pickedLabel}>{t('errors.picked')}</Text>
                <RichView rich={v.his.text} />
              </View>
            ))}

          {(done || mode === 'read') && (
            <View style={styles.rule} testID="error-rule">
              {mode === 'tap' && (
                <Text style={styles.ruleHead}>
                  {t(phase === 'found' ? 'errors.tapRight' : 'errors.tapShown')}
                </Text>
              )}
              {mode === 'choose' && (
                <Text style={styles.ruleHead}>
                  {t(
                    choice === 'fixed'
                      ? 'errors.chooseRight'
                      : 'errors.chooseWrong',
                  )}
                </Text>
              )}
              {mode === 'read' && (
                <Text style={styles.ruleHead}>{t('errors.rule')}</Text>
              )}
              <Text style={styles.text}>{v.why}</Text>
              {mode === 'tap' && v.fixed !== null && (
                <ErrorLine raw={v.fixed} kind="fixed" label />
              )}
            </View>
          )}

          {(done || mode === 'read') && v.outOfRange !== null && (
            <View style={styles.whyNot} testID="error-out-of-range">
              <Text style={styles.ruleHead}>{t('errors.whyNot')}</Text>
              <Text style={styles.text}>
                {t(`errors.outOfRange.${v.outOfRange}`)}
              </Text>
            </View>
          )}
        </View>

        {mode === 'read' && !done ? (
          <Pressable
            style={styles.primary}
            accessibilityRole="button"
            testID="error-understood"
            onPress={() => {
              onAct({ action: 'understood' });
              setPhase('found');
            }}
          >
            <Text style={styles.primaryText}>{t('errors.understood')}</Text>
          </Pressable>
        ) : (
          done && (
            <Pressable
              style={styles.secondary}
              accessibilityRole="button"
              testID="error-to-list"
              onPress={onBack}
            >
              <Text style={styles.secondaryText}>{t('errors.toList')}</Text>
            </Pressable>
          )
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.color.card,
    borderRadius: theme.radius.card,
    borderWidth: theme.border.active,
    borderColor: theme.color.inkEdge,
    padding: theme.space.lg,
    gap: theme.space.lg,
  },
  title: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.textPrimary,
  },
  prompt: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.textPrimary,
  },
  parts: {
    flexDirection: theme.mathSide.row,
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: theme.space.xs,
  },
  part: {
    minWidth: theme.size.touch,
    minHeight: theme.size.touch,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.space.xs,
    borderRadius: theme.radius.chip,
    borderWidth: theme.border.line,
    borderColor: theme.color.borderControl,
    backgroundColor: theme.color.card,
  },
  partMissed: {
    borderColor: theme.color.error.ink,
    backgroundColor: theme.color.error.noteBg,
  },
  partWrong: {
    borderWidth: theme.border.selected,
    borderColor: theme.color.penEdge,
    backgroundColor: theme.color.highlighterSoft,
  },
  miss: { ...theme.font.small, color: theme.color.error.noteText },
  choice: {
    minHeight: theme.size.touch,
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.space.sm,
    borderRadius: theme.radius.chip,
    borderWidth: theme.border.line,
    borderColor: theme.color.borderControl,
    backgroundColor: theme.color.card,
  },
  choiceRight: {
    borderColor: theme.color.correct.ink,
    backgroundColor: theme.color.correct.bg,
  },
  picked: { gap: theme.space.xxs },
  pickedLabel: { ...theme.font.small, color: theme.color.error.ink },
  rule: {
    gap: theme.space.xs,
    padding: theme.space.lg,
    borderRadius: theme.radius.card,
    borderWidth: theme.border.line,
    borderColor: theme.color.correct.ink,
    backgroundColor: theme.color.correct.bg,
  },
  ruleHead: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.textPrimary,
  },
  text: { ...theme.font.body, color: theme.color.textPrimary },
  whyNot: {
    gap: theme.space.xs,
    padding: theme.space.lg,
    borderRadius: theme.radius.card,
    backgroundColor: theme.color.surfaceMuted,
  },
  primary: {
    minHeight: theme.size.touch,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: theme.radius.button,
    backgroundColor: theme.color.inkFill,
  },
  primaryText: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.textOnAccent,
  },
  secondary: {
    minHeight: theme.size.touch,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: theme.radius.button,
    borderWidth: theme.border.line,
    borderColor: theme.color.penEdge,
    backgroundColor: theme.color.card,
  },
  secondaryText: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.pen,
  },
});
