/**
 * «Dis ta ligne» (docs/VOICE_PLAN.md, boards 2a and 2b): while he speaks, the
 * words and the level; then «C'est ça ?» with 1 to 3 written versions. It
 * takes the place of the chips and keys; nothing is judged here.
 */
import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { MathLine } from '../lesson/lines/MathEditor';
import { theme } from '../theme';
import type { DownloadResult } from './speech';
import type { Candidate } from './spokenMath';

export type VoiceState =
  /** `ready`: the recognizer hears; before, «Un instant…» (words would be lost). */
  | { kind: 'listening'; words: string; level: number; ready: boolean }
  | { kind: 'reading' }
  | { kind: 'choosing'; heard: string; candidates: Candidate[] }
  | { kind: 'error'; code: string }
  /** French is not on the phone: offer to download it (once). */
  | { kind: 'download' }
  | { kind: 'downloading'; percent: number | null }
  | { kind: 'downloaded'; result: DownloadResult };

/** The words that remove the ambiguity (taught while he speaks). */
const USEFUL = ['sur', 'puissance', 'fin de la puissance', 'parenthèse'];

/** Level bars drawn while he speaks. */
const BARS = 7;

const V = theme.size.voice;

/** Uneven bar heights, so the row reads as a voice level. */
const barHeight = (i: number) => V.barMin + ((i * V.barStep) % V.barRange);

export function MicIcon({
  color,
  size = theme.size.voice.micIcon,
}: {
  color: string;
  size?: number;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0z"
        stroke={color}
        strokeWidth={theme.border.thick}
      />
      <Path
        d="M5 11a7 7 0 0 0 14 0M12 18v3"
        stroke={color}
        strokeWidth={theme.border.thick}
        strokeLinecap="round"
      />
    </Svg>
  );
}

/**
 * The three moments of a spoken line as a small road (« Cahier vivant »
 * mockup 2e): «Un instant…», «Je t'écoute», «Ton choix». Done ✓, the current
 * one in highlighter (and bold: not colour alone). Decorative for screen
 * readers: each panel's title already says where he is.
 */
function VoiceRoad({ at, dark }: { at: 0 | 1 | 2; dark: boolean }) {
  const { t } = useTranslation();
  const labels = [
    t('worksheet.voice.wait'),
    t('worksheet.voice.listening'),
    t('worksheet.voice.choice'),
  ];
  return (
    <View
      style={styles.road}
      accessible={false}
      importantForAccessibility="no-hide-descendants"
    >
      {labels.map((label, i) => (
        <React.Fragment key={label}>
          {i > 0 && (
            <View style={[styles.roadLine, dark && styles.roadLineDark]} />
          )}
          <View style={styles.roadStep}>
            <View
              style={[
                styles.roadDot,
                i < at && styles.roadDotDone,
                i === at && styles.roadDotNow,
              ]}
            >
              {i < at && (
                <Text style={styles.roadTick}>
                  {theme.feedback.success.icon}
                </Text>
              )}
            </View>
            <Text
              style={[
                styles.roadLabel,
                dark && styles.onDarkMuted,
                i === at && styles.roadLabelNow,
                i === at && dark && styles.onDark,
              ]}
              numberOfLines={1}
            >
              {label}
            </Text>
          </View>
        </React.Fragment>
      ))}
    </View>
  );
}

export function VoicePanel({
  state,
  onDone,
  onCancel,
  onPick,
  onAgain,
  onKeyboard,
  onDownload,
  testID,
}: {
  state: VoiceState;
  onDone: () => void;
  onCancel: () => void;
  onPick: (c: Candidate, index: number) => void;
  onAgain: () => void;
  onKeyboard: () => void;
  /** Start (or retry) the French download. */
  onDownload: () => void;
  testID: string;
}) {
  const { t } = useTranslation();
  if (state.kind === 'listening') {
    const lit = Math.round(Math.min(1, Math.max(0, state.level)) * BARS);
    return (
      <View style={[styles.panel, styles.dark]} testID={`${testID}-listening`}>
        <VoiceRoad at={state.ready ? 1 : 0} dark />
        <View style={styles.titleRow}>
          {!state.ready && (
            <ActivityIndicator
              color={theme.color.textOnAccent}
              testID={`${testID}-wait`}
            />
          )}
          <Text
            style={[styles.title, styles.onDark]}
            accessibilityLiveRegion="polite"
          >
            {t(
              state.ready
                ? 'worksheet.voice.listening'
                : 'worksheet.voice.wait',
            )}
          </Text>
        </View>
        <View style={styles.words} testID={`${testID}-words`}>
          <Text
            style={[
              styles.wordsText,
              state.ready ? styles.onDark : styles.onDarkMuted,
            ]}
          >
            {state.words.length > 0
              ? state.words
              : t(
                  state.ready
                    ? 'worksheet.voice.sayIt'
                    : 'worksheet.voice.waitHint',
                )}
          </Text>
        </View>
        <View style={styles.bars} accessible={false}>
          {Array.from({ length: BARS }, (_, i) => (
            <View
              key={i}
              style={[
                styles.bar,
                i < lit && styles.barOn,
                { height: barHeight(i) },
              ]}
            />
          ))}
        </View>
        <View style={styles.useful}>
          <Text style={[styles.small, styles.onDarkMuted]}>
            {t('worksheet.voice.words')}
          </Text>
          {USEFUL.map(w => (
            <Text key={w} style={styles.usefulWord}>
              {w}
            </Text>
          ))}
        </View>
        <View style={styles.row}>
          <Pressable
            onPress={onCancel}
            style={[styles.button, styles.buttonDark]}
            accessibilityRole="button"
            testID={`${testID}-cancel`}
          >
            <Text style={[styles.buttonLabel, styles.onDark]}>
              {t('worksheet.voice.cancel')}
            </Text>
          </Pressable>
          <Pressable
            onPress={onDone}
            style={[styles.button, styles.buttonPen]}
            accessibilityRole="button"
            testID={`${testID}-done`}
          >
            <Text style={[styles.buttonLabel, styles.onDark]}>
              {t('worksheet.voice.done')}
            </Text>
          </Pressable>
        </View>
      </View>
    );
  }
  if (state.kind === 'reading') {
    return (
      <View style={[styles.panel, styles.center]} testID={`${testID}-reading`}>
        <ActivityIndicator color={theme.color.pen} />
        <Text style={styles.small}>{t('worksheet.voice.reading')}</Text>
      </View>
    );
  }
  const again = (
    <Pressable
      onPress={onAgain}
      style={[styles.button, styles.buttonLight]}
      accessibilityRole="button"
      testID={`${testID}-again`}
    >
      <MicIcon color={theme.color.ink} size={18} />
      <Text style={styles.buttonLabel}>{t('worksheet.voice.again')}</Text>
    </Pressable>
  );
  const keyboard = (
    <Pressable
      onPress={onKeyboard}
      style={[styles.button, styles.buttonLight]}
      accessibilityRole="button"
      testID={`${testID}-keyboard`}
    >
      <Text style={styles.buttonLabel}>{t('worksheet.voice.keyboard')}</Text>
    </Pressable>
  );
  const download = (label: 'start' | 'retry') => (
    <Pressable
      onPress={onDownload}
      style={[styles.button, styles.buttonPen]}
      accessibilityRole="button"
      testID={`${testID}-download-${label}`}
    >
      <Text style={[styles.buttonLabel, styles.onDark]}>
        {t(`worksheet.voice.download.${label}`)}
      </Text>
    </Pressable>
  );
  if (state.kind === 'download') {
    return (
      <View style={styles.panel} testID={`${testID}-download`}>
        <Text style={styles.title}>{t('worksheet.voice.download.title')}</Text>
        <Text style={styles.message}>{t('worksheet.voice.download.body')}</Text>
        <View style={styles.row}>
          <Pressable
            onPress={onKeyboard}
            style={[styles.button, styles.buttonLight]}
            accessibilityRole="button"
            testID={`${testID}-download-later`}
          >
            <Text style={styles.buttonLabel}>
              {t('worksheet.voice.download.later')}
            </Text>
          </Pressable>
          {download('start')}
        </View>
      </View>
    );
  }
  if (state.kind === 'downloading') {
    return (
      <View style={styles.panel} testID={`${testID}-downloading`}>
        <View style={styles.center}>
          <ActivityIndicator color={theme.color.pen} />
          <Text style={styles.message}>
            {state.percent === null
              ? t('worksheet.voice.download.progress')
              : t('worksheet.voice.download.percent', {
                  percent: Math.round(state.percent),
                })}
          </Text>
        </View>
        <View style={styles.row}>{keyboard}</View>
      </View>
    );
  }
  if (state.kind === 'downloaded') {
    return (
      <View style={styles.panel} testID={`${testID}-downloaded`}>
        <Text style={styles.message}>
          {t(`worksheet.voice.download.${state.result}`)}
        </Text>
        <View style={styles.row}>
          {keyboard}
          {state.result === 'done' && (
            <Pressable
              onPress={onAgain}
              style={[styles.button, styles.buttonPen]}
              accessibilityRole="button"
              testID={`${testID}-say`}
            >
              <MicIcon color={theme.color.textOnAccent} size={18} />
              <Text style={[styles.buttonLabel, styles.onDark]}>
                {t('worksheet.voice.download.say')}
              </Text>
            </Pressable>
          )}
          {state.result === 'failed' && download('retry')}
        </View>
      </View>
    );
  }
  if (state.kind === 'error') {
    const known = ['no_permission', 'no_speech', 'no_on_device'].includes(
      state.code,
    );
    return (
      <View style={styles.panel} testID={`${testID}-error`}>
        <Text style={styles.message}>
          {t(
            known
              ? (`worksheet.voice.error.${
                  state.code as 'no_permission' | 'no_speech' | 'no_on_device'
                }` as const)
              : 'worksheet.voice.error.other',
          )}
        </Text>
        <View style={styles.row}>
          {keyboard}
          {state.code !== 'no_permission' && again}
        </View>
      </View>
    );
  }
  return (
    <View style={styles.panel} testID={`${testID}-choosing`}>
      <VoiceRoad at={2} dark={false} />
      <View style={styles.heard}>
        <Text style={styles.small}>{t('worksheet.voice.heard')}</Text>
        <Text style={styles.heardText} testID={`${testID}-heard`}>
          {t('worksheet.voice.quote', { words: state.heard })}
        </Text>
      </View>
      {state.candidates.length > 0 ? (
        <>
          <Text style={styles.title}>{t('worksheet.voice.meant')}</Text>
          {state.candidates.map((c, i) => (
            <Pressable
              key={c.raw}
              onPress={() => onPick(c, i)}
              style={({ pressed }) => [
                styles.candidate,
                i === 0 && styles.candidateFirst,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={c.raw}
              testID={`${testID}-candidate-${i}`}
            >
              <Text style={[styles.letter, i === 0 && styles.letterFirst]}>
                {String.fromCharCode(65 + i)}
              </Text>
              <View style={styles.candidateMath}>
                <MathLine nodes={c.nodes} />
              </View>
              {i === 0 && state.candidates.length > 1 && (
                <Text style={styles.likely}>{t('worksheet.voice.likely')}</Text>
              )}
            </Pressable>
          ))}
        </>
      ) : (
        <>
          <Text style={styles.message} testID={`${testID}-none`}>
            {t('worksheet.voice.none')}
          </Text>
          <Text style={styles.small}>{t('worksheet.voice.tip')}</Text>
        </>
      )}
      <View style={styles.row}>
        {keyboard}
        {again}
      </View>
    </View>
  );
}

const DOT = theme.size.handoffMark;

const styles = StyleSheet.create({
  panel: { gap: theme.space.sm, direction: 'ltr' },
  road: { flexDirection: 'row', alignItems: 'center', gap: theme.space.xxs },
  roadStep: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.xxs,
  },
  roadLine: {
    flex: 1,
    height: theme.border.thick,
    backgroundColor: theme.color.sunken,
  },
  roadLineDark: { backgroundColor: theme.color.onInk.track },
  roadDot: {
    width: DOT,
    height: DOT,
    borderRadius: DOT / 2,
    borderWidth: theme.border.line,
    borderColor: theme.color.borderControl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roadDotDone: {
    backgroundColor: theme.color.correct.bg,
    borderColor: theme.color.correct.ink,
  },
  roadDotNow: {
    backgroundColor: theme.color.highlighter,
    borderColor: theme.color.inkEdge,
    borderWidth: theme.border.thick,
  },
  roadTick: {
    fontFamily: theme.font.family.ui.bold,
    fontSize: theme.font.size.tiny,
    lineHeight: theme.font.size.tiny + theme.space.xxxs,
    color: theme.color.correct.ink,
  },
  roadLabel: {
    fontFamily: theme.font.family.ui.medium,
    fontSize: theme.font.size.caption,
    color: theme.color.inkMuted,
    writingDirection: 'ltr',
  },
  roadLabelNow: {
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.ink,
  },
  dark: {
    backgroundColor: theme.color.inkFill,
    borderRadius: theme.radius.sheet,
    padding: theme.space.md,
  },
  center: { alignItems: 'center', paddingVertical: theme.space.lg },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: theme.space.xs },
  title: {
    fontFamily: theme.font.family.ui.bold,
    fontSize: theme.font.size.body,
    color: theme.color.ink,
    writingDirection: 'ltr',
  },
  onDark: { color: theme.color.textOnAccent },
  onDarkMuted: { color: theme.color.onInk.muted },
  words: {
    minHeight: V.wordsMinHeight,
    borderRadius: theme.radius.button,
    backgroundColor: theme.color.onInk.track,
    padding: theme.space.sm,
    justifyContent: 'center',
  },
  wordsText: {
    fontFamily: theme.font.family.ui.regular,
    fontSize: theme.font.size.body,
    writingDirection: 'ltr',
  },
  bars: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.space.xxs,
    height: V.barsRow,
  },
  bar: {
    width: V.bar,
    borderRadius: V.bar / 2,
    backgroundColor: theme.color.onInk.track,
  },
  barOn: { backgroundColor: theme.color.onInk.muted },
  useful: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.space.xs,
  },
  usefulWord: {
    fontFamily: theme.font.family.ui.bold,
    fontSize: theme.font.size.small,
    color: theme.color.textOnAccent,
    backgroundColor: theme.color.onInk.track,
    paddingHorizontal: theme.space.xs,
    paddingVertical: theme.space.xxxs,
    borderRadius: theme.radius.xs,
    overflow: 'hidden',
  },
  small: {
    fontFamily: theme.font.family.ui.regular,
    fontSize: theme.font.size.small,
    color: theme.color.inkMuted,
    writingDirection: 'ltr',
  },
  message: {
    fontFamily: theme.font.family.ui.regular,
    fontSize: theme.font.size.body,
    color: theme.color.ink,
    writingDirection: 'ltr',
  },
  heard: {
    padding: theme.space.sm,
    borderRadius: theme.radius.button,
    backgroundColor: theme.color.surfaceMuted,
    gap: theme.space.xxxs,
  },
  heardText: {
    fontFamily: theme.font.family.ui.regular,
    fontSize: theme.font.size.small,
    color: theme.color.ink,
    writingDirection: 'ltr',
  },
  candidate: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.sm,
    minHeight: theme.size.touch,
    padding: theme.space.sm,
    borderRadius: theme.radius.button,
    borderWidth: theme.border.line,
    borderColor: theme.color.border,
    backgroundColor: theme.color.card,
  },
  candidateFirst: {
    borderColor: theme.color.penEdge,
    backgroundColor: theme.color.surfaceMuted,
  },
  pressed: { backgroundColor: theme.color.highlighterSoft },
  letter: {
    width: V.letter,
    height: V.letter,
    borderRadius: V.letter / 2,
    overflow: 'hidden',
    textAlign: 'center',
    lineHeight: V.letter,
    fontFamily: theme.font.family.ui.bold,
    fontSize: theme.font.size.small,
    color: theme.color.ink,
    backgroundColor: theme.color.track,
  },
  letterFirst: {
    color: theme.color.textOnAccent,
    backgroundColor: theme.color.penFill,
  },
  candidateMath: { flex: 1 },
  likely: {
    fontFamily: theme.font.family.ui.bold,
    fontSize: theme.font.size.caption,
    color: theme.color.pen,
  },
  row: { flexDirection: 'row', gap: theme.space.sm },
  button: {
    flex: 1,
    flexDirection: 'row',
    gap: theme.space.xs,
    minHeight: theme.size.touch,
    borderRadius: theme.radius.button,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDark: { backgroundColor: theme.color.onInk.track },
  buttonPen: { backgroundColor: theme.color.penFill },
  buttonLight: { backgroundColor: theme.color.surfaceMuted },
  buttonLabel: {
    fontFamily: theme.font.family.ui.bold,
    fontSize: theme.font.size.small,
    color: theme.color.ink,
  },
});
