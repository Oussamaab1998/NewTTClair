/**
 * «Des questions ?» under the help level (D111, docs/HELP_QUESTIONS_PLAN.md,
 * mockup «MathClair · Aide du prof» boards H to J): the step's three
 * prepared questions, folded in one line, then the list; a tap shows his
 * question as his bubble and its PREPARED answer at once (free, no call),
 * with «Je reprends ma ligne», «Explique autrement» (the AI, D110, when the
 * board has it) and «Ça t'a aidé ?». The other questions stay listed; one
 * already read shows ✓. Draws nothing on a step without questions.
 */
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import type { HelpLevel } from '../../../../ai/help';
import type { HelpQuestion, Ladder } from '../../../../content/help/schema';
import type { Rich } from '../../../../content/schema';
import { RichView } from '../../../../lesson/feed/RichView';
import { MathBlock } from '../../../../lesson/math/MathBlock';
import { theme } from '../../../../theme';
import { useAiHelpContext } from './useAiHelp';

const OPEN_MARK = '▴';
const FOLDED_MARK = '▾';
const ROW_MARK = '‹';
const READ_MARK = '✓';
/** A speech bubble with a question mark. */
const QUESTION_ICON =
  'M4 5h16v11H9l-5 4z M10 9.2a2 2 0 1 1 2.6 1.9c-.4.2-.6.6-.6 1v.4 M12 14.6h.01';

function QuestionIcon({ size = 20 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d={QUESTION_ICON}
        stroke={theme.color.pen}
        strokeWidth={theme.border.thick}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/** A Rich as plain text (the AI's request, never shown). */
const plainOf = (r: Rich | undefined): string =>
  r === undefined
    ? ''
    : [
        ...(r.ar ?? []).map(run => ('ar' in run ? run.ar : run.fr)),
        ...(r.fr !== undefined ? [r.fr] : []),
        ...(r.math !== undefined ? [r.math] : []),
      ].join(' ');

/** The question and its prepared answer, as the AI reads them. */
export const questionAbout = (x: HelpQuestion): string =>
  [
    `Question: ${plainOf(x.ask)}`,
    `Prepared answer: ${[
      ...x.answer.text.map(plainOf),
      ...(x.answer.lines ?? []).map(
        l => `${l.say ? `${plainOf(l.say)} ` : ''}${l.math}`,
      ),
      plainOf(x.answer.after),
    ]
      .filter(Boolean)
      .join(' / ')}`,
  ].join('\n');

function Row({
  q,
  read,
  onPress,
}: {
  q: HelpQuestion;
  read: boolean;
  onPress: () => void;
}) {
  const { t } = useTranslation();
  return (
    <Pressable
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityHint={read ? t('hybrid.questions.read') : undefined}
      testID={`questions-row-${q.id}`}
      onPress={onPress}
    >
      <View style={styles.rowText}>
        <RichView rich={q.ask} fontSize={theme.font.size.callout} />
      </View>
      <Text style={styles.rowMark}>{read ? READ_MARK : ROW_MARK}</Text>
    </Pressable>
  );
}

function Answer({
  q,
  canExplain,
  helped,
  onBack,
  onExplain,
  onFeedback,
}: {
  q: HelpQuestion;
  canExplain: boolean;
  helped: boolean | null;
  onBack: () => void;
  onExplain: () => void;
  onFeedback: (yes: boolean) => void;
}) {
  const { t } = useTranslation();
  return (
    <View style={styles.answerWrap} testID={`questions-answer-${q.id}`}>
      <View style={styles.bubble}>
        <RichView
          rich={q.ask}
          fontSize={theme.font.size.callout}
          color={theme.color.textOnAccent}
        />
      </View>
      <View style={styles.card}>
        <View style={styles.header}>
          <View style={styles.tile}>
            <QuestionIcon />
          </View>
          <View style={styles.headerWords}>
            <Text style={styles.title} accessibilityRole="header">
              {t('hybrid.questions.answerTitle')}
            </Text>
            <Text style={styles.subtitle}>
              {t('hybrid.questions.prepared')}
            </Text>
          </View>
        </View>
        {q.answer.text.map((r, i) => (
          <RichView key={`t${i}`} rich={r} fontSize={theme.font.size.callout} />
        ))}
        {(q.answer.lines ?? []).map((l, i) => (
          <View key={`l${i}`} style={styles.line}>
            {l.say && (
              <RichView rich={l.say} fontSize={theme.font.size.callout} />
            )}
            <View style={styles.math}>
              <MathBlock latex={l.math} fontSize={theme.font.size.reading} />
            </View>
          </View>
        ))}
        {q.answer.after && (
          <RichView rich={q.answer.after} fontSize={theme.font.size.callout} />
        )}
        <Pressable
          style={({ pressed }) => [styles.back, pressed && styles.pressed]}
          accessibilityRole="button"
          testID="questions-back"
          onPress={onBack}
        >
          <Text style={styles.backText}>{t('hybrid.questions.back')}</Text>
        </Pressable>
        {/* Its own line: beside «Ça t'a aidé ?», «Non» left the card on a
            402-point phone. */}
        {canExplain && (
          <Pressable
            style={({ pressed }) => [styles.explain, pressed && styles.pressed]}
            accessibilityRole="button"
            testID="questions-explain"
            onPress={onExplain}
          >
            <Text style={styles.explainText}>
              {t('hybrid.questions.explain')}
            </Text>
          </Pressable>
        )}
        <View style={styles.feedback}>
          <Text style={styles.helped}>{t('hybrid.questions.helped')}</Text>
          {([true, false] as const).map(yes => (
            <Pressable
              key={String(yes)}
              style={[styles.yesNo, helped === yes && styles.yesNoOn]}
              accessibilityRole="button"
              accessibilityState={{ selected: helped === yes }}
              testID={yes ? 'questions-yes' : 'questions-no'}
              onPress={() => onFeedback(yes)}
            >
              <Text
                style={[styles.yesNoText, helped === yes && styles.yesNoTextOn]}
              >
                {t(yes ? 'hybrid.questions.yes' : 'hybrid.questions.no')}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}

export function QuestionsPanel({
  frameId,
  level,
  ladder,
}: {
  frameId: string;
  /** The level open now: «Explique autrement» asks about it. */
  level: HelpLevel;
  ladder: Ladder;
}) {
  const { t } = useTranslation();
  const help = useAiHelpContext();
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState<string | null>(null);
  const [read, setRead] = useState<ReadonlySet<string>>(new Set());
  const [helped, setHelped] = useState<Record<string, boolean>>({});
  const questions = ladder.questions;
  if (!questions || questions.length === 0) {
    return null;
  }
  const current = questions.find(q => q.id === shown) ?? null;
  const toggle = () => {
    if (!open) {
      help?.questionEvent(frameId, 'open');
    }
    setOpen(!open);
  };
  const tap = (q: HelpQuestion) => {
    setShown(q.id);
    setRead(r => new Set(r).add(q.id));
    help?.questionEvent(frameId, 'tap', { questionId: q.id });
  };
  const others = questions.filter(q => q.id !== shown);
  return (
    <View style={styles.wrap} testID="questions">
      <Pressable
        style={({ pressed }) => [
          styles.fold,
          open && styles.foldOpen,
          pressed && styles.pressed,
        ]}
        accessibilityRole="button"
        accessibilityLabel={t('hybrid.questions.foldA11y')}
        accessibilityState={{ expanded: open }}
        testID="questions-fold"
        onPress={toggle}
      >
        <QuestionIcon />
        <Text style={styles.foldText}>
          {open ? t('hybrid.questions.title') : t('hybrid.questions.fold')}
        </Text>
        {!open && <Text style={styles.count}>{String(questions.length)}</Text>}
        <Text style={styles.foldMark}>{open ? OPEN_MARK : FOLDED_MARK}</Text>
      </Pressable>
      {open && current && (
        <Answer
          q={current}
          canExplain={help?.enabled === true && !help.pending}
          helped={helped[current.id] ?? null}
          onBack={() => setShown(null)}
          onExplain={() => {
            help?.questionEvent(frameId, 'explain', { questionId: current.id });
            help?.ask({
              frameId,
              level,
              kind: 'explain',
              ladder,
              solution: null,
              about: questionAbout(current),
            });
            setShown(null);
          }}
          onFeedback={yes => {
            setHelped(h => ({ ...h, [current.id]: yes }));
            help?.questionEvent(frameId, 'feedback', {
              questionId: current.id,
              helped: yes,
            });
          }}
        />
      )}
      {open && current && others.length > 0 && (
        <Text style={styles.othersLabel}>{t('hybrid.questions.others')}</Text>
      )}
      {open &&
        others.map(q => (
          <Row key={q.id} q={q} read={read.has(q.id)} onPress={() => tap(q)} />
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: theme.space.sm },
  fold: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.sm,
    minHeight: theme.size.touch,
    paddingHorizontal: theme.space.md,
    borderWidth: theme.border.thick,
    borderColor: theme.color.borderControl,
    borderStyle: 'dashed',
    borderRadius: theme.radius.card,
    backgroundColor: theme.color.card,
  },
  foldOpen: { borderStyle: 'solid', borderColor: theme.color.penEdge },
  foldText: {
    flex: 1,
    ...theme.font.body,
    fontFamily: theme.font.family.ui.extraBold,
    color: theme.color.ink,
    writingDirection: 'ltr',
    textAlign: 'right',
  },
  count: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.extraBold,
    color: theme.color.textOnAccent,
    backgroundColor: theme.color.penFill,
    borderRadius: theme.radius.chip,
    paddingHorizontal: theme.space.sm,
    overflow: 'hidden',
  },
  foldMark: { color: theme.color.textSecondary },
  pressed: { opacity: theme.opacity.pressed },
  row: {
    flexDirection: theme.reading.row,
    alignItems: 'center',
    gap: theme.space.sm,
    minHeight: theme.size.touch + theme.space.sm,
    paddingHorizontal: theme.space.md,
    paddingVertical: theme.space.sm,
    borderWidth: theme.border.line,
    borderColor: theme.color.border,
    borderRadius: theme.radius.card,
    backgroundColor: theme.color.card,
  },
  rowText: { flex: 1 },
  rowMark: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.extraBold,
    color: theme.color.pen,
  },
  othersLabel: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.extraBold,
    color: theme.color.textSecondary,
    writingDirection: 'ltr',
    textAlign: 'right',
  },
  answerWrap: { gap: theme.space.sm },
  bubble: {
    alignSelf: theme.reading.startAlign,
    maxWidth: '88%',
    backgroundColor: theme.color.inkFill,
    borderRadius: theme.radius.card,
    paddingHorizontal: theme.space.md,
    paddingVertical: theme.space.sm,
  },
  card: {
    backgroundColor: theme.color.card,
    borderWidth: theme.border.thick,
    borderColor: theme.color.penEdge,
    borderRadius: theme.radius.card,
    padding: theme.space.lg,
    gap: theme.space.md,
  },
  header: {
    flexDirection: theme.reading.row,
    alignItems: 'center',
    gap: theme.space.md,
  },
  tile: {
    width: theme.size.ladderTile,
    height: theme.size.ladderTile,
    borderRadius: theme.radius.chip,
    backgroundColor: theme.color.wash,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerWords: { flex: 1, gap: theme.space.xxxs },
  title: {
    ...theme.font.body,
    fontSize: theme.font.size.bodyLarge,
    fontFamily: theme.font.family.ui.extraBold,
    color: theme.color.ink,
    writingDirection: 'ltr',
    textAlign: 'right',
  },
  subtitle: {
    ...theme.font.small,
    color: theme.color.textSecondary,
    writingDirection: 'ltr',
    textAlign: 'right',
  },
  line: { gap: theme.space.xs },
  math: {
    backgroundColor: theme.color.paper,
    borderRadius: theme.radius.chip,
    padding: theme.space.sm,
    alignItems: 'center',
  },
  back: {
    minHeight: theme.size.touch,
    borderRadius: theme.radius.card,
    backgroundColor: theme.color.penFill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.space.sm,
  },
  backText: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.extraBold,
    color: theme.color.textOnAccent,
    textAlign: 'center',
  },
  feedback: {
    flexDirection: theme.reading.row,
    alignItems: 'center',
    gap: theme.space.sm,
  },
  explain: {
    minHeight: theme.size.touch,
    borderRadius: theme.radius.card,
    backgroundColor: theme.color.wash,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.space.md,
  },
  explainText: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.extraBold,
    color: theme.color.ink,
    textAlign: 'center',
  },
  helped: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.textSecondary,
  },
  yesNo: {
    minHeight: theme.size.touch,
    minWidth: theme.size.touch,
    borderRadius: theme.radius.chip,
    borderWidth: theme.border.line,
    borderColor: theme.color.borderControl,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.space.sm,
  },
  yesNoOn: {
    backgroundColor: theme.color.inkFill,
    borderColor: theme.color.inkEdge,
  },
  yesNoText: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.ink,
  },
  yesNoTextOn: { color: theme.color.textOnAccent },
});
