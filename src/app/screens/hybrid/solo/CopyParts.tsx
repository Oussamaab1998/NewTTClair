/**
 * « Ma copie » in its parts (D100, mockups A1 to A4): the copy's sentences
 * he chooses (L'ensemble, La conclusion...) around the calculation he writes,
 * numbered in the exam's order. A sentence after the calculation is locked
 * until the calculation is done. The chooser is a sheet over the copy: the
 * French sentences of the pick (with its traps), and, after a wrong one, the
 * trap's own explanation. Labels in French, the tutor's sentences in derja
 * (D96); the copy's sentences are exam French, left to right.
 */
import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  Animated,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
} from 'react-native';

import type { SoloPart } from '../../../../hybrid/conductor/types';
import { RichView } from '../../../../lesson/feed/RichView';
import { MathBlock } from '../../../../lesson/math/MathBlock';
import type { ReplyPart } from '../../../../method/replies';
import { lineLatex } from '../../../../method/lineChain';
import type { ProofAct } from '../../../../proof/state';
import { theme } from '../../../../theme';
import { LockIcon } from '../../LockTag';
import { ProofFrame } from '../proof/ProofFrame';
import { PartView } from '../StepCard';
import { Glyphs, Sweep, popStyle, useCloseFlourish } from '../closeFlourish';

type Sentence = Extract<SoloPart, { kind: 'sentence' }>;

const CHECK = theme.feedback.success.icon;
const CROSS = theme.feedback.danger.icon;

/** The chip at the end of a part's head: what the part asks, or ✓ when it is done. */
function Chip({
  part,
  flourish,
}: {
  part: SoloPart;
  /** The part just closed here: the chip pops (closeFlourish.tsx). */
  flourish: Animated.Value | null;
}) {
  const { t } = useTranslation();
  const done = part.status === 'done';
  const text = done
    ? part.kind === 'calc'
      ? t('hybrid.solo.chipWritten')
      : t('hybrid.solo.chipRight')
    : part.kind === 'calc'
    ? t('hybrid.solo.chipLines')
    : part.kind === 'proof'
    ? t('hybrid.solo.chipProof')
    : t('hybrid.solo.chipSentence');
  return (
    <Animated.View
      style={[
        styles.chip,
        done
          ? styles.chipDone
          : part.status === 'locked'
          ? styles.chipLocked
          : styles.chipOpen,
        flourish && popStyle(flourish),
      ]}
      testID={flourish ? 'solo-part-celebrate' : undefined}
    >
      {flourish && <Glyphs t={flourish} />}
      {done && (
        <Text style={[styles.chipText, styles.chipDoneText]}>{CHECK}</Text>
      )}
      <Text
        style={[
          styles.chipText,
          done
            ? styles.chipDoneText
            : part.status === 'locked'
            ? styles.chipLockedText
            : styles.chipOpenText,
        ]}
      >
        {text}
      </Text>
    </Animated.View>
  );
}

function PartHead({
  n,
  part,
  celebrate,
}: {
  n: number;
  part: SoloPart;
  /** He closed this part here, now (keyed by status: it plays when it closes). */
  celebrate: boolean;
}) {
  const { t } = useTranslation();
  const flourish = useCloseFlourish(celebrate);
  const title = part.kind === 'calc' ? t('hybrid.solo.calc') : part.title;
  const locked = part.status === 'locked';
  return (
    <View
      style={styles.head}
      accessible
      accessibilityLabel={t('hybrid.solo.partA11y', { n, title })}
    >
      <View style={[styles.badge, locked && styles.badgeLocked]}>
        <Text style={[styles.badgeText, locked && styles.badgeTextLocked]}>
          {n}
        </Text>
      </View>
      {flourish && <Sweep t={flourish} />}
      <Text style={[styles.title, locked && styles.titleLocked]}>{title}</Text>
      <Chip part={part} flourish={flourish} />
    </View>
  );
}

/** His lines that count, drawn as math, each with its mark. */
function DoneLines({ lines }: { lines: readonly string[] }) {
  const { t } = useTranslation();
  return (
    <View style={styles.lines}>
      {lines.map((raw, i) => (
        <View key={`${i}-${raw}`} style={styles.line}>
          <View style={styles.lineMath}>
            <MathBlock
              latex={lineLatex(raw)}
              fontSize={theme.font.size.bodyLarge}
            />
          </View>
          <View
            style={styles.mark}
            accessible
            accessibilityLabel={t('hybrid.solo.chipRight')}
          >
            <Text style={styles.markText}>{CHECK}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

export interface CopyPartsProps {
  parts: readonly SoloPart[];
  waiting: boolean;
  /** The calculation part's worksheet (the sheet's LineEntry) while it is open. */
  calc: React.ReactNode;
  /** An act on an open proof part (its chain, every slot open), and « Vérifier ma preuve ». */
  onProof?: (frameId: string, act: ProofAct) => void;
  onProofCheck?: (frameId: string) => void;
  onChoose: (frameId: string) => void;
  /** Each part's place on the copy (its key: `calc` or its frame id), to bring it into view. */
  onPartLayout?: (key: string, y: number) => void;
  /** The parts he closed here, now (their keys): their head plays the small flourish. */
  closedHere?: ReadonlySet<string>;
}

/** A part's key on the copy: `calc`, or the frame id of a sentence. */
export const partKey = (part: SoloPart): string =>
  part.kind === 'calc' ? 'calc' : part.frameId;

/** The copy: its numbered parts, in the exam's order. */
export function CopyParts(p: CopyPartsProps) {
  const { t } = useTranslation();
  return (
    <View style={styles.page} testID="solo-parts">
      {p.parts.map((part, i) => (
        <View
          key={partKey(part)}
          {...(p.onPartLayout && {
            onLayout: (e: LayoutChangeEvent) =>
              p.onPartLayout?.(partKey(part), e.nativeEvent.layout.y),
          })}
          style={[styles.part, i < p.parts.length - 1 && styles.partRule]}
          testID={
            part.kind === 'calc'
              ? `solo-part-calc-${part.status}`
              : `solo-part-${part.frameId}-${part.status}`
          }
        >
          <PartHead
            key={part.status}
            n={i + 1}
            part={part}
            celebrate={p.closedHere?.has(partKey(part)) === true}
          />
          {part.kind === 'calc' ? (
            part.status === 'open' ? (
              p.calc
            ) : (
              <DoneLines lines={part.lines} />
            )
          ) : part.status === 'done' ? (
            <Text style={styles.written} accessibilityLanguage="fr">
              {part.kind === 'proof'
                ? (part.written ?? []).join('\n')
                : part.written}
            </Text>
          ) : part.status === 'locked' ? (
            <View style={styles.locked}>
              <LockIcon color={theme.color.inkMuted} />
              <Text style={styles.lockedText}>{t('hybrid.solo.locked')}</Text>
            </View>
          ) : part.kind === 'proof' ? (
            <ProofFrame
              spec={part.spec}
              record={part.record}
              waiting={p.waiting}
              onAct={a => {
                if (a.kind === 'proof') {
                  p.onProof?.(part.frameId, a.act);
                }
              }}
              onCheck={() => p.onProofCheck?.(part.frameId)}
            />
          ) : (
            <Pressable
              style={[styles.choose, p.waiting && styles.off]}
              accessibilityRole="button"
              disabled={p.waiting}
              testID={`solo-choose-${part.frameId}`}
              onPress={() => p.onChoose(part.frameId)}
            >
              <Text style={styles.chooseText}>{t('hybrid.solo.choose')}</Text>
            </Pressable>
          )}
        </View>
      ))}
    </View>
  );
}

export interface SentenceSheetProps {
  /** The part he chooses for (null: closed); its number on the copy. */
  part: Sentence | null;
  n: number;
  /** The sentence he chose last for this part, when it did not count. */
  wrong: string | null;
  /** What the board said about it (the trap's explanation). */
  explained: readonly ReplyPart[];
  waiting: boolean;
  onPick: (optionId: string) => void;
  onClose: () => void;
}

/** The chooser over the copy: the part's French sentences, one counts. */
export function SentenceSheet(p: SentenceSheetProps) {
  const { t } = useTranslation();
  const part = p.part;
  return (
    <Modal
      visible={part !== null}
      transparent
      animationType="slide"
      onRequestClose={p.onClose}
      testID="solo-chooser-modal"
    >
      <View style={styles.sheetRoot}>
        {/* The scrim is a sibling behind the sheet (BoardSheet's lesson). */}
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={p.onClose}
          accessible={false}
          testID="solo-chooser-scrim"
        />
        {part && (
          <View style={styles.sheet} testID="solo-chooser">
            <View style={styles.handle} />
            <View style={styles.head}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{p.n}</Text>
              </View>
              <Text style={styles.sheetTitle} accessibilityRole="header">
                {t('hybrid.solo.chooseTitle', { part: part.title })}
              </Text>
            </View>
            <Text style={styles.sub}>{t('hybrid.solo.chooseSub')}</Text>
            {/* Long sentences and an explanation scroll; «Fermer» stays in reach. */}
            <ScrollView
              style={styles.sheetBody}
              contentContainerStyle={styles.sheetBodyContent}
              testID="solo-chooser-body"
            >
              <View style={styles.options}>
                {part.options.map(o => {
                  const wrong = p.wrong === o.id;
                  return (
                    <Pressable
                      key={o.id}
                      style={[
                        styles.option,
                        wrong && styles.optionWrong,
                        p.waiting && styles.off,
                      ]}
                      accessibilityRole="button"
                      accessibilityState={{ selected: wrong }}
                      accessibilityLanguage="fr"
                      disabled={p.waiting}
                      testID={`solo-option-${o.id}`}
                      onPress={() => p.onPick(o.id)}
                    >
                      {wrong && (
                        <Text
                          style={styles.optionMark}
                          accessibilityLabel={t('hybrid.solo.pickWrong')}
                        >
                          {CROSS}
                        </Text>
                      )}
                      <Text
                        style={[
                          styles.optionText,
                          wrong && styles.optionWrongText,
                        ]}
                      >
                        {o.copy}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              {p.wrong !== null && (
                <View style={styles.why} testID="solo-chooser-wrong">
                  <View style={styles.whyRow}>
                    <Text style={styles.whyMark}>{CROSS}</Text>
                    <Text style={styles.whyTitle}>
                      {t('hybrid.solo.pickWrong')}
                    </Text>
                  </View>
                  {/* The trap's explanation as plain text inside this box (no box in a box). */}
                  {p.explained.map((x, i) =>
                    x.kind === 'feedback' ? (
                      <RichView key={i} rich={x.rich} color={theme.color.ink} />
                    ) : (
                      <PartView key={i} part={x} />
                    ),
                  )}
                  <Text style={styles.whyAgain}>
                    {t('hybrid.solo.pickAgain')}
                  </Text>
                </View>
              )}
            </ScrollView>
            <Pressable
              style={styles.close}
              accessibilityRole="button"
              testID="solo-chooser-close"
              onPress={p.onClose}
            >
              <Text style={styles.closeText}>{t('hybrid.solo.close')}</Text>
            </Pressable>
          </View>
        )}
      </View>
    </Modal>
  );
}

// French labels (LTR) at the reading start of the right-to-left frame.
const frEnd = { textAlign: 'right', writingDirection: 'ltr' } as const;
// The copy's sentences: exam French, left to right, like its lines.
const copyText = { textAlign: 'left', writingDirection: 'ltr' } as const;
const BADGE = theme.size.toneIcon;

const styles = StyleSheet.create({
  page: {
    backgroundColor: theme.color.card,
    borderColor: theme.color.inkEdge,
    borderWidth: theme.border.active,
    borderRadius: theme.radius.card,
    paddingHorizontal: theme.space.lg,
  },
  part: { paddingVertical: theme.space.lg, gap: theme.space.md },
  // Solid: iOS draws a dashed border only when its four sides match.
  partRule: {
    borderBottomWidth: theme.border.line,
    borderBottomColor: theme.color.border,
  },
  head: {
    flexDirection: theme.reading.row,
    alignItems: 'center',
    gap: theme.space.sm,
  },
  badge: {
    width: BADGE,
    height: BADGE,
    borderRadius: BADGE / 2,
    backgroundColor: theme.color.inkFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeLocked: { backgroundColor: theme.color.track },
  badgeText: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.textOnAccent,
  },
  badgeTextLocked: { color: theme.color.inkMuted },
  title: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.ink,
    flex: 1,
    ...frEnd,
  },
  titleLocked: { color: theme.color.inkMuted },
  chip: {
    flexDirection: theme.reading.row,
    alignItems: 'center',
    gap: theme.space.xxs,
    borderRadius: theme.radius.chip,
    paddingHorizontal: theme.space.md,
    paddingVertical: theme.space.xxxs,
  },
  chipOpen: { backgroundColor: theme.color.deepDive.bg },
  chipLocked: { backgroundColor: theme.color.paper },
  chipDone: { backgroundColor: theme.color.correct.bg },
  chipText: { ...theme.font.small, fontFamily: theme.font.family.ui.medium },
  chipOpenText: { color: theme.color.pen },
  chipLockedText: { color: theme.color.inkMuted },
  chipDoneText: {
    color: theme.color.correct.ink,
    fontFamily: theme.font.family.ui.bold,
  },
  written: {
    ...theme.font.paper,
    color: theme.color.ink,
    backgroundColor: theme.color.paper,
    borderRadius: theme.radius.md,
    paddingHorizontal: theme.space.lg,
    paddingVertical: theme.space.sm,
    ...copyText,
  },
  locked: {
    flexDirection: theme.reading.row,
    alignItems: 'center',
    gap: theme.space.sm,
    minHeight: theme.size.touch,
  },
  lockedText: { ...theme.font.small, color: theme.color.inkMuted, ...frEnd },
  choose: {
    minHeight: theme.size.touch,
    borderRadius: theme.radius.lg,
    borderWidth: theme.border.line,
    borderStyle: 'dashed',
    borderColor: theme.color.penEdge,
    backgroundColor: theme.color.deepDive.bg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.space.lg,
  },
  chooseText: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.pen,
  },
  lines: { gap: theme.space.xs },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.sm,
  },
  lineMath: { flex: 1, alignItems: 'flex-start' },
  mark: {
    width: theme.size.toneIcon,
    height: theme.size.toneIcon,
    borderRadius: theme.size.toneIcon / 2,
    backgroundColor: theme.color.correct.fill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markText: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.textOnAccent,
  },
  off: { opacity: theme.opacity.disabled },
  sheetRoot: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: theme.color.scrim,
  },
  sheet: {
    backgroundColor: theme.color.card,
    borderTopLeftRadius: theme.radius.sheetTop,
    borderTopRightRadius: theme.radius.sheetTop,
    paddingHorizontal: theme.layout.gutter,
    paddingTop: theme.space.md,
    paddingBottom: theme.space.sheetBottom,
    gap: theme.space.lg,
    maxHeight: '92%',
  },
  sheetBody: { flexGrow: 0, flexShrink: 1 },
  sheetBodyContent: { gap: theme.space.lg },
  handle: {
    alignSelf: 'center',
    width: theme.size.touch,
    height: theme.space.xxs,
    borderRadius: theme.space.xxs,
    backgroundColor: theme.color.track,
  },
  sheetTitle: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.ink,
    flex: 1,
    ...frEnd,
  },
  sub: { ...theme.font.small, color: theme.color.inkMuted, textAlign: 'right' },
  options: { gap: theme.space.sm },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.md,
    minHeight: theme.size.touch,
    paddingHorizontal: theme.space.xl,
    paddingVertical: theme.space.md,
    borderRadius: theme.radius.lg,
    borderWidth: theme.border.line,
    borderColor: theme.color.borderControl,
    backgroundColor: theme.color.card,
  },
  optionWrong: {
    borderWidth: theme.border.thick,
    borderColor: theme.color.draft.border,
    backgroundColor: theme.color.draft.bg,
  },
  optionMark: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.draft.text,
  },
  optionText: {
    ...theme.font.paper,
    color: theme.color.ink,
    flex: 1,
    ...copyText,
  },
  optionWrongText: { color: theme.color.draft.text },
  why: {
    borderRadius: theme.radius.lg,
    borderWidth: theme.border.line,
    borderColor: theme.color.draft.border,
    backgroundColor: theme.color.draft.bg,
    padding: theme.space.lg,
    gap: theme.space.xs,
  },
  whyRow: {
    flexDirection: theme.reading.row,
    alignItems: 'center',
    gap: theme.space.sm,
  },
  whyMark: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.draft.text,
  },
  whyTitle: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.draft.text,
    flex: 1,
    textAlign: 'right',
  },
  whyAgain: { ...theme.font.small, color: theme.color.ink, textAlign: 'right' },
  close: {
    minHeight: theme.size.touch,
    borderRadius: theme.radius.button,
    borderWidth: theme.border.line,
    borderColor: theme.color.borderControl,
    backgroundColor: theme.color.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: { ...theme.font.body, color: theme.color.ink, ...frEnd },
});
