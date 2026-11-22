/**
 * The cards of the feed (mockup «Feed v2», FORMULAS_FEED_PLAN.md F5), each
 * drawn on a NotebookPage by FeedScreen:
 * - a new formula: centred, its condition, how it is said, then
 *   «Je l’apprends» or «Je la connais»;
 * - the review's start, its questions (the drill bodies), its end;
 * - «tout est vu», nothing for his class, and the locked page under an
 *   unanswered question.
 * Every card asks for one act (rule 7): a tap, an answer or a button.
 */
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import { drillItem, type DrillItem } from '../../../../formulas/drills/drills';
import { shownRule, type Shown } from '../../../../formulas/display';
import type { FeedFilter, ReviewCard as ReviewCardData } from '../../../../formulas/feed';
import type { FormulaRule } from '../../../../formulas/schema';
import type { RulePlace, TapChoice } from '../../../../formulas/session';
import { theme } from '../../../../theme';
import {
  CompleteBody,
  RecogniseBody,
  TapFeedback,
  TrueFalseBody,
  type DrawQuestion,
} from '../drillBodies';
import { usePlaceLabel } from '../FormulaList';
import { Button, Note, ShownView, StatusPill } from '../parts';
import { FitFormula } from './FitFormula';

type TagTone = 'quiet' | 'review' | 'draft' | 'done';

/** The locked page points back up to the question. */
const UP_MARK = '↑';

/** A small tag at the top of a card: a word, with a mark where it helps (never colour alone). */
function Tag({ tone, mark, label }: { tone: TagTone; mark?: string; label: string }) {
  const look = TAG[tone];
  return (
    <View style={[tag.box, look.box]}>
      {mark !== undefined && <Text style={[tag.text, look.text]}>{mark}</Text>}
      <Text style={[tag.text, look.text]}>{label}</Text>
    </View>
  );
}

export function NewCard({
  rule,
  place,
  done,
  onMark,
}: {
  rule: FormulaRule;
  place: RulePlace | null;
  done: 'seen' | 'knows' | null;
  onMark: (done: 'seen' | 'knows') => void;
}) {
  const { t } = useTranslation('formulas');
  const placeLabel = usePlaceLabel();
  const say = 'say' in rule ? rule.say : undefined;
  return (
    <>
      <View style={local.tags}>
        <StatusPill status="nouvelle" />
      </View>
      {place && <Text style={local.place}>{placeLabel(place)}</Text>}
      <Text style={local.name}>{rule.name}</Text>
      <FitFormula
        shown={shownRule(rule)}
        size={theme.formulaFeed.formula}
        min={theme.formulaFeed.formulaMin}
        testID="feed-formula"
      />
      {rule.condition !== undefined && (
        <View style={local.condition}>
          <Text style={local.conditionText}>{rule.condition}</Text>
        </View>
      )}
      {say !== undefined && <Text style={local.small}>{t('feed.say', { text: say })}</Text>}
      {done === null ? (
        <View style={local.buttons}>
          <Button label={t('feed.learn')} onPress={() => onMark('seen')} testID="feed-learn" />
          <Button
            label={t('feed.knows')}
            kind="quiet"
            onPress={() => onMark('knows')}
            testID="feed-knows"
          />
        </View>
      ) : done === 'seen' ? (
        <View style={local.wide}>
          <Note tone="ok" title={t('feed.learnt')} testID="feed-done-seen" />
        </View>
      ) : (
        <Text style={local.small} testID="feed-done-knows">
          {t('feed.claimed')}
        </Text>
      )}
    </>
  );
}

/** The review's first card: what is in it, and «Commencer le rappel». */
export function ReviewStartCard({
  review,
  onStart,
}: {
  review: readonly ReviewCardData[];
  onStart: () => void;
}) {
  const { t } = useTranslation('formulas');
  const count = (reason: ReviewCardData['reason']) =>
    review.filter(c => c.reason === reason).length;
  const pieces = (['new', 'carry', 'due', 'fill'] as const)
    .map(reason => [reason, count(reason)] as const)
    .filter(([, n]) => n > 0)
    .map(([reason, n]) => t(`feed.start.${reason}`, { count: n }));
  const joined =
    pieces.length <= 1
      ? (pieces[0] ?? '')
      : `${pieces.slice(0, -1).join(', ')} ${t('feed.start.and')} ${pieces.at(-1)!}`;
  const sentence = joined ? `${joined.charAt(0).toUpperCase()}${joined.slice(1)}.` : '';
  return (
    <>
      <Tag tone="review" label={t('feed.start.pill')} />
      <Text style={local.title}>{t('feed.start.title', { count: review.length })}</Text>
      {sentence !== '' && <Text style={local.small}>{sentence}</Text>}
      <Text style={local.small}>{t('feed.start.noHelp')}</Text>
      <Button label={t('feed.start.go')} onPress={onStart} testID="feed-start" />
    </>
  );
}

/** A review question: the drill body, then its feedback once answered. */
export function ReviewQuestion({
  card,
  rule,
  pool,
  n,
  of,
  tap,
  onTap,
  onCounter,
}: {
  card: ReviewCardData;
  rule: FormulaRule;
  pool: readonly FormulaRule[];
  n: number;
  of: number;
  /** The tap he made here (null: not yet, or answered before a resume). */
  tap: TapChoice | null;
  onTap: (item: DrillItem, choice: TapChoice) => void;
  /** «Voir le contre-exemple» (a false equality's counter-example, in a sheet). */
  onCounter: () => void;
}) {
  const { t } = useTranslation('formulas');
  const item = useMemo(
    () => drillItem(rule, card.drill, pool, card.seed),
    [rule, card.drill, card.seed, pool],
  );
  const tapIt = (choice: TapChoice) => {
    if (card.verdict === null) {
      onTap(item, choice);
    }
  };
  const draw: DrawQuestion = shown => (
    <FitFormula
      shown={shown}
      size={theme.formulaFeed.question}
      min={theme.formulaFeed.questionMin}
      testID="feed-question"
    />
  );
  const reasonTag = card.claimed
    ? t('feed.tag.claimed')
    : card.reason === 'new'
      ? null
      : t(`feed.tag.${card.reason}`);
  return (
    <>
      {reasonTag !== null ? (
        <Tag tone="draft" mark={theme.feedback.warning.icon} label={reasonTag} />
      ) : (
        <Tag tone="review" label={t('feed.reviewCount', { n, of })} />
      )}
      {/* Answered: the question line gives its room to the feedback (a page has a fixed height). */}
      {card.verdict === null && <Text style={local.prompt}>{t(`drill.prompt.${card.drill}`)}</Text>}
      <View style={local.wide} testID={`feed-review-${item.kind}`}>
        {item.kind === 'complete' && <CompleteBody item={item} tap={tap} onTap={tapIt} draw={draw} />}
        {item.kind === 'true_false' && <TrueFalseBody item={item} tap={tap} onTap={tapIt} draw={draw} />}
        {item.kind === 'recognise' && !(card.verdict !== null && tap === null) && (
          // Answered before a resume (his pick is not kept): the right rule is in the note below.
          <RecogniseBody item={item} tap={tap} onTap={tapIt} draw={draw} collapse />
        )}
        {tap !== null ? (
          <TapFeedback item={item} rule={rule} tap={tap} compact onMore={onCounter} />
        ) : (
          card.verdict !== null && <AnsweredNote item={item} correct={card.verdict === 'right'} />
        )}
      </View>
    </>
  );
}

/** Answered before he left (the tap itself is not kept): the verdict and the right formula. */
function AnsweredNote({ item, correct }: { item: DrillItem; correct: boolean }) {
  const { t } = useTranslation('formulas');
  if (correct) {
    return <Note tone="ok" title={t('drill.right')} testID="drill-feedback" />;
  }
  const answer: Shown | null =
    item.kind === 'recognise'
      ? (() => {
          const good = item.options.find(o => o.right);
          return good ? { latex: good.latex } : null;
        })()
      : item.kind === 'calc'
        ? null
        : item.answer;
  return (
    <Note tone="err" title={t('feed.answered')} testID="drill-feedback">
      {answer && <ShownView shown={answer} size="reading" />}
    </Note>
  );
}

export function ReviewEndCard({
  missed,
  next,
  onNext,
  onCalc,
}: {
  /** The names of the formulas he missed. */
  missed: readonly string[];
  /** What the next swipe brings: new formulas (how many), or another review. */
  next: { kind: 'new'; count: number } | { kind: 'review' };
  onNext: () => void;
  /** «S’entraîner : Calcule» (only when a formula of this batch can be computed). */
  onCalc?: () => void;
}) {
  const { t } = useTranslation('formulas');
  return (
    <>
      <Tag tone="done" mark={theme.feedback.success.icon} label={t('feed.end.pill')} />
      <Text style={local.title}>{t('feed.end.title')}</Text>
      {missed.length > 0 ? (
        <View style={local.wide} testID="feed-end-missed">
          <Note tone="draft" title={t('feed.end.missed')}>
            {missed.map(name => (
              <Text key={name} style={local.missed}>
                {name}
              </Text>
            ))}
          </Note>
        </View>
      ) : (
        <Text style={local.small} testID="feed-end-all-right">
          {t('feed.end.allRight')}
        </Text>
      )}
      <View style={local.column}>
        <Button
          label={
            next.kind === 'new' ? t('feed.end.more', { count: next.count }) : t('feed.end.again')
          }
          onPress={onNext}
          testID="feed-end-next"
        />
        {onCalc && (
          <Button label={t('feed.end.calc')} kind="quiet" onPress={onCalc} testID="feed-end-calc" />
        )}
      </View>
    </>
  );
}

export function BankDoneCard({ filter, onNext }: { filter: FeedFilter; onNext: () => void }) {
  const { t } = useTranslation('formulas');
  return (
    <>
      <Tag tone="done" mark={theme.feedback.success.icon} label={t('feed.bank.pill')} />
      <Text style={local.title}>{t(`feed.bank.${filter.kind}`)}</Text>
      <Text style={local.small}>{t('feed.bank.text')}</Text>
      <Button label={t('feed.bank.go')} onPress={onNext} testID="feed-bank-next" />
    </>
  );
}

export function EmptyCard() {
  const { t } = useTranslation('formulas');
  return (
    <Text style={local.small} testID="feed-empty">
      {t('feed.empty')}
    </Text>
  );
}

/** Under an unanswered question: a swipe here springs back. */
export function LockedCard() {
  const { t } = useTranslation('formulas');
  return (
    <>
      <Text style={local.arrow}>{UP_MARK}</Text>
      <Text style={local.small}>{t('feed.locked')}</Text>
    </>
  );
}

const local = StyleSheet.create({
  tags: { flexDirection: theme.reading.row, gap: theme.space.xs },
  place: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.textSecondary,
    textAlign: 'center',
  },
  name: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.extraBold,
    color: theme.color.textPrimary,
    textAlign: 'center',
  },
  title: { ...theme.font.header, color: theme.color.textPrimary, textAlign: 'center' },
  prompt: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.textPrimary,
    textAlign: 'center',
  },
  small: { ...theme.font.small, color: theme.color.textSecondary, textAlign: 'center' },
  condition: {
    borderRadius: theme.radius.lg,
    borderWidth: theme.border.medium,
    borderColor: theme.color.draft.border,
    backgroundColor: theme.color.draft.bg,
    paddingHorizontal: theme.space.md,
  },
  conditionText: { ...theme.font.small, color: theme.color.draft.text, textAlign: 'center' },
  buttons: {
    flexDirection: theme.reading.row,
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: theme.space.sm,
  },
  column: { alignSelf: 'stretch', gap: theme.space.sm },
  wide: { alignSelf: 'stretch', gap: theme.space.md },
  arrow: { ...theme.font.header, color: theme.color.textSecondary },
  /** Small: up to 5 names must fit a short phone's page. */
  missed: { ...theme.font.small, color: theme.color.textPrimary },
});

const tag = StyleSheet.create({
  box: {
    flexDirection: theme.mathSide.row,
    alignItems: 'center',
    gap: theme.space.xxs,
    borderRadius: theme.radius.tag,
    borderWidth: theme.border.line,
    paddingHorizontal: theme.space.sm,
  },
  text: { ...theme.font.small, fontFamily: theme.font.family.ui.bold },
});

const TAG = {
  quiet: StyleSheet.create({
    box: { borderColor: theme.color.borderControl, backgroundColor: theme.color.surfaceCard },
    text: { color: theme.color.textSecondary },
  }),
  review: StyleSheet.create({
    box: { borderColor: theme.color.penEdge, backgroundColor: theme.color.penFill },
    text: { color: theme.color.textOnAccent },
  }),
  draft: StyleSheet.create({
    box: { borderColor: theme.color.draft.border, backgroundColor: theme.color.draft.bg },
    text: { color: theme.color.draft.text },
  }),
  done: StyleSheet.create({
    box: { borderColor: theme.color.correct.ink, backgroundColor: theme.color.correct.bg },
    text: { color: theme.color.correct.text },
  }),
} as const;
