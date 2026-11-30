/**
 * «نكتب الحل وحدي» (student test 2026-11-18, mockup 1b): he writes the
 * question alone, like in the exam, line by line. The worksheet keeps his
 * lines with the engine's mark on each (✓ a step finished, ✗ a known slip);
 * under it, what the board says about his last line: the step counts, it is
 * right so far, or it does not count (a known slip's own text). The paper
 * folds above («الورقة»). «تعطّلت؟» opens the hand-over (Handoff.tsx).
 *
 * A question whose copy has sentences (D100: the domain, the conclusion...)
 * shows « Ma copie » in its numbered parts (CopyParts.tsx); the question
 * ends when every part is written. At the end: the whole copy, and what
 * comes next.
 */
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from 'react-native';

import type { SkillLevel } from '../../../../ai/profile/profile';
import type { ExerciseSheet } from '../../../../hybrid/board';
import type {
  ConductorState,
  SoloPart,
} from '../../../../hybrid/conductor/types';
import { MathBlock } from '../../../../lesson/math/MathBlock';
import { lineLatex } from '../../../../method/lineChain';
import { theme } from '../../../../theme';
import { QuestionDone } from '../QuestionDone';
import { ExerciseTab } from '../board/ExerciseTab';
import { LineEntry } from '../LineEntry';
import { PartView } from '../StepCard';
import type { Exchange } from '../useHybridSession';
import type { ProofAct } from '../../../../proof/state';
import { CopyParts, SentenceSheet, partKey } from './CopyParts';
import type { StepNotation } from '../../../../method/graph';

export interface SoloSheetProps {
  paper: () => ExerciseSheet;
  state: ConductorState;
  /** The line step a hand-over would start on (its keys: C(n,k), x...). */
  stepKey: string | null;
  givens: readonly string[];
  /** Expressions the statement prints: the piece chips of a line with x. */
  printed?: readonly string[];
  levelOf: (node: string | null) => SkillLevel;
  lettersOf: (cardKey: string | null) => 'x' | 'n' | null;
  /** The keys a plan card's lines need beyond their letters (relations, α, lim), or null. */
  notationOf?: (cardKey: string | null) => StepNotation | null;
  /** The question asks a count: the dénombrement keys (!, C, A, powers). */
  countingKeys?: boolean;
  /** His solo lines and their marks, oldest first. */
  sheet: readonly Exchange[];
  readback: { literal: string; grouped: string } | null;
  waiting: boolean;
  onLine: (raw: string) => void;
  onReadback: (choice: 'grouped' | 'literal') => void;
  onStuck: () => void;
  /** « Ma copie » in its parts (D100); empty: the sheet is lines only. */
  parts?: readonly SoloPart[];
  /** A sentence chosen for a part of the copy. */
  onPick?: (frameId: string, optionId: string) => void;
  /** An act on a proof part of the copy (C1), and « Vérifier ma preuve ». */
  onProof?: (frameId: string, act: ProofAct) => void;
  onProofCheck?: (frameId: string) => void;
  /** The question is written to its end. */
  done?: boolean;
  /** What comes after the end (the errors met, the next question). */
  ended?: React.ReactNode;
}

/** His acts that are lines (the word under the copy is about his last line). */
const LINE_REASONS: ReadonlySet<string> = new Set([
  'solo_credit',
  'solo_note',
  'solo_wrong',
  'unreadable',
]);
const NO_PARTS: readonly SoloPart[] = [];
/** What just appeared is measured after its layout is in (ms). */
const SETTLE_MS = 80;

/**
 * Where the sheet scrolls to show `[top, bottom]` (content coordinates), or
 * null when it is in view already. Below the view, its bottom sits at the
 * bottom of the view (the dock is under the sheet), unless it is taller than
 * the view: its top then. Above the view, its top at the top.
 */
export function revealOffset(
  top: number,
  bottom: number,
  view: { height: number; offset: number },
  margin: number,
): number | null {
  if (view.height <= 0) {
    return null;
  }
  const from = top - margin;
  const to = bottom + margin;
  if (from >= view.offset && to <= view.offset + view.height) {
    return null;
  }
  if (from < view.offset) {
    // Above the view: its top at the top.
    return Math.max(0, from);
  }
  return Math.max(0, Math.min(from, to - view.height));
}

/** What the board says about his last line (and the copy's sentences still to choose). */
function LastWord({
  x,
  sentencesLeft,
}: {
  x: Exchange;
  sentencesLeft: number;
}) {
  const { t, i18n } = useTranslation();
  // Derja or French (D114): at the right, or read left to right.
  const side = theme.textSide(i18n.dir() === 'rtl');
  const right = x.reason === 'solo_credit' || x.reason === 'solo_note';
  // The board's own notes and explanations of a line that does not count.
  const explained =
    x.said?.kind === 'parts'
      ? x.said.parts.filter(p => p.kind === 'feedback' || p.kind === 'note')
      : [];
  const text =
    x.reason === 'solo_credit'
      ? t('hybrid.solo.credit')
      : x.reason === 'solo_note'
      ? t('hybrid.solo.note')
      : x.reason === 'unreadable'
      ? t('hybrid.solo.unreadable')
      : t('hybrid.solo.wrong');
  return (
    <View
      style={[styles.word, right ? styles.wordRight : styles.wordWrong]}
      testID={`solo-word-${x.reason}`}
    >
      <View style={[styles.wordRow, { flexDirection: side.row }]}>
        <Text style={[styles.wordMark, right && styles.wordMarkRight]}>
          {right ? theme.feedback.success.icon : theme.feedback.warning.icon}
        </Text>
        <Text style={[styles.wordText, { textAlign: side.textAlign }]}>
          {text}
        </Text>
      </View>
      {!right && explained.map((p, i) => <PartView key={i} part={p} />)}
      {x.reason === 'solo_credit' && sentencesLeft > 0 && (
        <Text
          style={[styles.wordLeft, { textAlign: side.textAlign }]}
          testID="solo-word-sentences-left"
        >
          {sentencesLeft === 1
            ? t('hybrid.solo.sentenceLeftOne')
            : t('hybrid.solo.sentenceLeftMore')}
        </Text>
      )}
    </View>
  );
}

/** The end of a question written alone: it is done (with the glyph burst), then what comes next. */
function DoneCard({ ended }: { ended: React.ReactNode }) {
  const { t } = useTranslation();
  return (
    <QuestionDone
      heading={t('hybrid.solo.doneHead')}
      line={t('hybrid.solo.doneAll')}
      burst
      testID="solo-done"
    >
      {ended}
    </QuestionDone>
  );
}

export function SoloSheet(p: SoloSheetProps) {
  const { t, i18n } = useTranslation();
  // Its notes are derja or French (D114): at the right, or at the left.
  const sub = [
    styles.sub,
    { textAlign: theme.textSide(i18n.dir() === 'rtl').textAlign },
  ];
  const [paperOpen, setPaperOpen] = useState(false);
  const paper = useMemo(
    () => (paperOpen ? p.paper() : null),
    // The paper is computed when it opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [paperOpen],
  );
  // «Ligne suivante»: a French run (LTR) in the sheet's Arabic label line.
  const label = useMemo(() => ({ ar: [{ fr: t('hybrid.solo.line') }] }), [t]);
  const parts = p.parts ?? NO_PARTS;
  const done = p.done === true;
  const last = p.sheet[p.sheet.length - 1];
  // The part he chooses a sentence for, and his last choice there.
  const [chooser, setChooser] = useState<string | null>(null);
  const [tried, setTried] = useState<string | null>(null);
  const chooserAt = parts.findIndex(
    x => x.kind === 'sentence' && x.frameId === chooser,
  );
  const chooserPart = parts[chooserAt];
  const open =
    chooserPart?.kind === 'sentence' && chooserPart.status === 'open'
      ? chooserPart
      : null;
  // A right sentence writes the part: the chooser closes by itself.
  useEffect(() => {
    if (chooser !== null && open === null) {
      setChooser(null);
      setTried(null);
    }
  }, [chooser, open]);
  const pickWrong =
    open !== null && tried !== null && last?.reason === 'solo_pick_wrong'
      ? tried
      : null;
  const explained =
    pickWrong !== null && last?.said?.kind === 'parts'
      ? last.said.parts.filter(x => x.kind === 'feedback' || x.kind === 'note')
      : [];
  const sentencesLeft = parts.filter(
    x => x.kind === 'sentence' && x.status !== 'done',
  ).length;
  const openParts = parts.filter(x => x.status === 'open').length;
  const anyDone = parts.some(x => x.status === 'done');
  const doneParts = parts.filter(x => x.status === 'done').length;
  // The parts closed when the sheet opened: no flourish for them.
  const [doneAtOpen] = useState(
    () => new Set(parts.filter(x => x.status === 'done').map(x => partKey(x))),
  );
  const closedHere = useMemo(
    () =>
      new Set(
        parts
          .filter(x => x.status === 'done' && !doneAtOpen.has(partKey(x)))
          .map(x => partKey(x)),
      ),
    [parts, doneAtOpen],
  );

  // What he just did comes into view (UX test 2026-11-24, B6): the word on
  // his line under the copy, else the next part to write once one is done.
  // Both are below the view when they appear (the dock is under the sheet).
  const scroll = useRef<ScrollViewInstance>(null);
  const view = useRef({ height: 0, offset: 0 });
  const dragging = useRef(false);
  const copyY = useRef(0);
  const partTops = useRef(new Map<string, number>());
  const wordAt = useRef<{ top: number; bottom: number } | null>(null);
  const seen = useRef({ last: last?.id, done: doneParts });
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) {
        clearTimeout(timer.current);
      }
    },
    [],
  );
  const bring = useCallback((top: number, bottom: number) => {
    if (dragging.current) {
      return;
    }
    const y = revealOffset(top, bottom, view.current, theme.space.md);
    if (y !== null) {
      scroll.current?.scrollTo({ y, animated: true });
    }
  }, []);
  const lastId = last?.id;
  const lastIsLine = last !== undefined && LINE_REASONS.has(last.reason);
  useEffect(() => {
    const s = seen.current;
    const newLine = lastId !== s.last && lastIsLine;
    const partDone = doneParts > s.done;
    s.last = lastId;
    s.done = doneParts;
    if (!newLine && !partDone) {
      return;
    }
    const next = parts.find(x => x.status === 'open');
    if (timer.current) {
      clearTimeout(timer.current);
    }
    timer.current = setTimeout(() => {
      timer.current = null;
      const word = wordAt.current;
      const nextTop =
        next !== undefined ? partTops.current.get(partKey(next)) : undefined;
      if (newLine && word) {
        bring(word.top, word.bottom);
      } else if (partDone && nextTop !== undefined) {
        // The next part's head, near the top of the view.
        const top = copyY.current + nextTop;
        bring(top, top + view.current.height / 3);
      }
    }, SETTLE_MS);
  }, [lastId, lastIsLine, doneParts, parts, bring]);
  const entry = (
    <LineEntry
      active
      onLine={p.onLine}
      step={{ id: 'solo', label, node: null, key: p.stepKey }}
      state={p.state}
      level={p.levelOf(null)}
      disabled={p.waiting}
      busy={p.waiting}
      givens={p.givens}
      {...(p.printed && { printed: p.printed })}
      letters={p.lettersOf(p.stepKey)}
      notation={p.notationOf?.(p.stepKey) ?? null}
      {...(p.countingKeys && { countingKeys: true })}
    />
  );
  return (
    <ScrollView
      ref={scroll}
      style={styles.root}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      onLayout={e => {
        view.current.height = e.nativeEvent.layout.height;
      }}
      onScroll={(e: NativeSyntheticEvent<NativeScrollEvent>) => {
        view.current.offset = e.nativeEvent.contentOffset.y;
      }}
      onScrollBeginDrag={() => {
        dragging.current = true;
      }}
      onScrollEndDrag={() => {
        dragging.current = false;
      }}
      scrollEventThrottle={100}
      testID="solo-sheet"
    >
      <Pressable
        style={styles.paperToggle}
        accessibilityRole="button"
        accessibilityState={{ expanded: paperOpen }}
        testID="solo-paper"
        onPress={() => setPaperOpen(o => !o)}
      >
        <Text style={styles.paperToggleText}>
          {paperOpen ? t('hybrid.solo.hidePaper') : t('hybrid.solo.showPaper')}
        </Text>
        <Text style={styles.paperToggleText}>{paperOpen ? '▴' : '▾'}</Text>
      </Pressable>
      {paper && <ExerciseTab sheet={paper} />}
      <View style={styles.head}>
        <Text style={styles.title} accessibilityRole="header">
          {done && parts.length > 0
            ? t('hybrid.solo.doneTitle')
            : t('hybrid.solo.title')}
        </Text>
        {!done && <Text style={sub}>{t('hybrid.solo.sub')}</Text>}
      </View>
      {parts.length > 0 ? (
        <View
          onLayout={(e: LayoutChangeEvent) => {
            copyY.current = e.nativeEvent.layout.y;
          }}
        >
          <CopyParts
            parts={parts}
            waiting={p.waiting}
            calc={entry}
            {...(p.onProof && { onProof: p.onProof })}
            {...(p.onProofCheck && { onProofCheck: p.onProofCheck })}
            onChoose={id => {
              setTried(null);
              setChooser(id);
            }}
            onPartLayout={(key, y) => partTops.current.set(key, y)}
            closedHere={closedHere}
          />
        </View>
      ) : (
        <View style={styles.page}>{entry}</View>
      )}
      {!done && openParts > 1 && !anyDone && (
        <Text style={sub}>{t('hybrid.solo.anyOrder')}</Text>
      )}
      {p.readback && (
        <View style={styles.readback} testID="solo-readback">
          <Text style={sub}>{t('method.readback.ask')}</Text>
          {(['grouped', 'literal'] as const).map(c => (
            <Pressable
              key={c}
              style={styles.choice}
              accessibilityRole="button"
              testID={`solo-readback-${c}`}
              onPress={() => p.onReadback(c)}
            >
              <Text style={[sub, styles.fr]}>
                {t(`method.readback.${c}`)}
              </Text>
              <MathBlock
                latex={lineLatex(
                  c === 'grouped' ? p.readback!.grouped : p.readback!.literal,
                )}
                fontSize={theme.font.size.body}
              />
            </Pressable>
          ))}
        </View>
      )}
      {last && !p.readback && LINE_REASONS.has(last.reason) && (
        <View
          key={last.id}
          onLayout={(e: LayoutChangeEvent) => {
            const { y, height } = e.nativeEvent.layout;
            wordAt.current = { top: y, bottom: y + height };
          }}
        >
          <LastWord x={last} sentencesLeft={sentencesLeft} />
        </View>
      )}
      {done ? (
        <DoneCard ended={p.ended} />
      ) : (
        <Pressable
          style={[styles.stuck, p.waiting && styles.off]}
          accessibilityRole="button"
          disabled={p.waiting}
          testID="solo-stuck"
          onPress={p.onStuck}
        >
          <Text style={styles.stuckText}>{t('hybrid.solo.stuck')}</Text>
        </Pressable>
      )}
      <SentenceSheet
        part={open}
        n={chooserAt + 1}
        wrong={pickWrong}
        explained={explained}
        waiting={p.waiting}
        onPick={optionId => {
          if (open && p.onPick) {
            setTried(optionId);
            p.onPick(open.frameId, optionId);
          }
        }}
        onClose={() => {
          setChooser(null);
          setTried(null);
        }}
      />
    </ScrollView>
  );
}

const rtl = { writingDirection: 'rtl', textAlign: 'right' } as const;
// French lines (LTR) at the reading start of the right-to-left frame.
const frEnd = { textAlign: 'right', writingDirection: 'ltr' } as const;

const styles = StyleSheet.create({
  // A French label (LTR) where the style is shared with derja sentences.
  fr: { writingDirection: 'ltr' },
  root: { flex: 1 },
  content: {
    padding: theme.layout.gutter,
    gap: theme.space.md,
    paddingBottom: theme.space.section,
  },
  paperToggle: {
    flexDirection: theme.reading.row,
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: theme.size.touch,
    paddingHorizontal: theme.space.lg,
    borderRadius: theme.radius.button,
    borderWidth: theme.border.line,
    borderColor: theme.color.border,
    backgroundColor: theme.color.card,
  },
  paperToggleText: {
    ...theme.font.body,
    color: theme.color.textPrimary,
    ...frEnd,
  },
  head: { gap: theme.space.xxs },
  title: {
    ...theme.font.header,
    color: theme.color.ink,
    ...frEnd,
  },
  sub: { ...theme.font.small, color: theme.color.textSecondary },
  page: {
    backgroundColor: theme.color.card,
    borderColor: theme.color.inkEdge,
    borderWidth: theme.border.active,
    borderRadius: theme.radius.card,
    padding: theme.space.lg,
  },
  readback: { gap: theme.space.sm },
  choice: {
    minHeight: theme.size.touch,
    padding: theme.space.sm,
    borderRadius: theme.radius.chip,
    borderWidth: theme.border.line,
    borderColor: theme.color.borderControl,
    backgroundColor: theme.color.card,
    gap: theme.space.xs,
  },
  word: {
    borderRadius: theme.radius.chip,
    padding: theme.space.md,
    gap: theme.space.xs,
  },
  wordRight: { backgroundColor: theme.color.correct.bg },
  wordWrong: {
    backgroundColor: theme.color.draft.bg,
    borderWidth: theme.border.line,
    borderColor: theme.color.draft.border,
  },
  wordRow: {
    alignItems: 'center',
    gap: theme.space.sm,
  },
  wordMark: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.draft.text,
  },
  wordMarkRight: { color: theme.color.correct.ink },
  wordText: { ...theme.font.body, color: theme.color.textPrimary, flex: 1 },
  stuck: {
    minHeight: theme.size.touch,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: theme.radius.button,
    borderWidth: theme.border.line,
    borderColor: theme.color.borderControl,
    backgroundColor: theme.color.card,
    paddingHorizontal: theme.space.lg,
  },
  stuckText: { ...theme.font.body, color: theme.color.textPrimary, ...frEnd },
  off: { opacity: theme.opacity.disabled },
  wordLeft: { ...theme.font.body, color: theme.color.textPrimary },
  done: {
    backgroundColor: theme.color.correct.bg,
    borderRadius: theme.radius.card,
    padding: theme.space.xxl,
    gap: theme.space.sm,
  },
  doneMark: {
    width: theme.size.toneIcon,
    height: theme.size.toneIcon,
    borderRadius: theme.size.toneIcon / 2,
    backgroundColor: theme.color.correct.fill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneMarkText: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.textOnAccent,
  },
  doneHead: {
    ...theme.font.header,
    color: theme.color.correct.text,
    flex: 1,
    ...frEnd,
  },
  doneText: { ...theme.font.body, color: theme.color.correct.text, ...rtl },
});
