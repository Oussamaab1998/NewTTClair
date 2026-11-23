/**
 * «Pas encore clair ? Demande au prof :» under a help level (D110, mockup
 * «MathClair · Aide du prof» boards A to F): the two buttons, the wait, the
 * answer card (its chips, the blocks, the component, «Je reprends ma
 * ligne», «Ça t'a aidé ? Oui · Non»), earlier answers folded to one line,
 * and a line in place of the buttons when no answer can come (the month
 * spent, no connection, refused by the checks). Draws nothing without the
 * board's provider (AiHelpContext) or a help AI.
 */
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { nextMonthNumber } from '../../../../ai/budget/monthly';
import type { HelpKind, HelpLevel } from '../../../../ai/help';
import { ComponentHost } from '../../../../components/ComponentHost';
import type { Ladder } from '../../../../content/help/schema';
import { theme } from '../../../../theme';
import { AnswerBlocks } from '../teacher/TeacherScreen';
import { useAiHelpContext, type HelpEntry } from './useAiHelp';

const FOLDED_MARK = '◂';
/** Two cards, one behind the other. */
const EXAMPLE_ICON =
  'M5 7h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z M9 4h10a2 2 0 0 1 2 2v10';
/** A speech bubble with two lines. */
const EXPLAIN_ICON = 'M4 5h16v11H9l-5 4z M8 9h8 M8 12h5';

/** Two cards (another example) and a speech bubble (said another way). */
function KindIcon({ kind, size = 20 }: { kind: HelpKind; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d={kind === 'example' ? EXAMPLE_ICON : EXPLAIN_ICON}
        stroke={theme.color.pen}
        strokeWidth={theme.border.thick}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function Tile({ kind }: { kind: HelpKind }) {
  return (
    <View style={styles.tile}>
      <KindIcon kind={kind} />
    </View>
  );
}

function AskRow({
  disabled,
  onAsk,
}: {
  disabled: boolean;
  onAsk: (kind: HelpKind) => void;
}) {
  const { t } = useTranslation();
  return (
    <View style={styles.ask} testID="aihelp-ask">
      <Text style={styles.askLabel}>{t('hybrid.aiHelp.ask')}</Text>
      <View style={styles.askRow}>
        {(['example', 'explain'] as const).map(kind => (
          <Pressable
            key={kind}
            style={({ pressed }) => [
              styles.askButton,
              disabled && styles.off,
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
            accessibilityState={{ disabled }}
            disabled={disabled}
            testID={`aihelp-ask-${kind}`}
            onPress={() => onAsk(kind)}
          >
            <KindIcon kind={kind} />
            <Text style={styles.askText}>{t(`hybrid.aiHelp.${kind}`)}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function Header({ entry }: { entry: HelpEntry }) {
  const { t } = useTranslation();
  return (
    <View style={styles.header}>
      <Tile kind={entry.kind} />
      <View style={styles.headerWords}>
        <Text style={styles.title} accessibilityRole="header">
          {entry.status === 'pending'
            ? t(
                entry.kind === 'example'
                  ? 'hybrid.aiHelp.waitExample'
                  : 'hybrid.aiHelp.waitExplain',
              )
            : t(
                entry.kind === 'example'
                  ? 'hybrid.aiHelp.titleExample'
                  : 'hybrid.aiHelp.titleExplain',
              )}
        </Text>
        <Text style={styles.subtitle}>
          {entry.status === 'pending'
            ? t('hybrid.aiHelp.waitBasedOn')
            : t('hybrid.aiHelp.forYou')}
        </Text>
      </View>
    </View>
  );
}

function WaitCard({
  entry,
  onCancel,
}: {
  entry: HelpEntry;
  onCancel: () => void;
}) {
  const { t } = useTranslation();
  return (
    <View
      style={[styles.card, styles.cardLive]}
      testID="aihelp-wait"
      accessibilityLiveRegion="polite"
    >
      <Header entry={entry} />
      <View style={styles.dots}>
        <View style={styles.dot} />
        <View style={[styles.dot, styles.dotMid]} />
        <View style={[styles.dot, styles.dotLast]} />
      </View>
      <View style={styles.bars}>
        <View style={[styles.bar, styles.bar92]} />
        <View style={[styles.bar, styles.bar78]} />
        <View style={[styles.bar, styles.barTall]} />
      </View>
      <Pressable
        style={styles.cancel}
        accessibilityRole="button"
        testID="aihelp-cancel"
        onPress={onCancel}
      >
        <Text style={styles.cancelText}>{t('hybrid.aiHelp.cancel')}</Text>
      </Pressable>
    </View>
  );
}

function AnswerCard({ entry }: { entry: HelpEntry }) {
  const { t } = useTranslation();
  const help = useAiHelpContext();
  const answer = entry.answer;
  if (!answer || !help) {
    return null;
  }
  const chips = [
    ...(entry.basedOn.warmup ? [t('hybrid.aiHelp.warmup')] : []),
    ...(entry.basedOn.errors ? [t('hybrid.aiHelp.errors')] : []),
  ];
  return (
    <View style={[styles.card, styles.cardLive]} testID="aihelp-answer">
      <Header entry={entry} />
      {chips.length > 0 && (
        <View style={styles.chips} testID="aihelp-chips">
          <Text style={styles.chipsLabel}>{t('hybrid.aiHelp.basedOn')}</Text>
          {chips.map(c => (
            <Text key={c} style={styles.chip}>
              {c}
            </Text>
          ))}
        </View>
      )}
      <AnswerBlocks blocks={answer.blocks} />
      {answer.component && (
        <View style={styles.component} testID="aihelp-component">
          <ComponentHost
            spec={answer.component}
            defaultInstanceId={entry.id}
            mode="interactive"
            onEvent={e => help.componentEvent(entry, e)}
            onError={() => undefined}
          />
        </View>
      )}
      <View style={styles.actions}>
        <Pressable
          style={({ pressed }) => [styles.back, pressed && styles.pressed]}
          accessibilityRole="button"
          testID="aihelp-back"
          onPress={() => help.toggle(entry.id)}
        >
          <Text style={styles.backText}>{t('hybrid.aiHelp.back')}</Text>
        </Pressable>
        {/* «Ça t'a aidé ?» on its own line, at the reading start. */}
        <View style={styles.feedback}>
          <Text style={styles.helped}>{t('hybrid.aiHelp.helped')}</Text>
          {([true, false] as const).map(yes => (
            <Pressable
              key={String(yes)}
              style={[styles.yesNo, entry.helped === yes && styles.yesNoOn]}
              accessibilityRole="button"
              accessibilityState={{ selected: entry.helped === yes }}
              testID={yes ? 'aihelp-yes' : 'aihelp-no'}
              onPress={() => help.feedback(entry.id, yes)}
            >
              <Text
                style={[
                  styles.yesNoText,
                  entry.helped === yes && styles.yesNoTextOn,
                ]}
              >
                {t(yes ? 'hybrid.aiHelp.yes' : 'hybrid.aiHelp.no')}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}

function FoldedAnswer({ entry }: { entry: HelpEntry }) {
  const { t } = useTranslation();
  const help = useAiHelpContext();
  return (
    <Pressable
      style={styles.folded}
      accessibilityRole="button"
      accessibilityState={{ expanded: false }}
      accessibilityHint={t('hybrid.aiHelp.open')}
      testID="aihelp-folded"
      onPress={() => help?.toggle(entry.id)}
    >
      <KindIcon kind={entry.kind} size={16} />
      <Text style={styles.foldedText}>
        {t(
          entry.kind === 'example'
            ? 'hybrid.aiHelp.titleExample'
            : 'hybrid.aiHelp.titleExplain',
        )}
      </Text>
      <Text style={styles.foldedMark}>{FOLDED_MARK}</Text>
    </Pressable>
  );
}

/** The line in place of the buttons when Le prof rests (no amount, no buying word). */
function SpentLine({ until }: { until: 'day' | 'month' }) {
  const { t } = useTranslation();
  return (
    <View style={styles.rest} testID="aihelp-spent">
      <Text style={styles.restTitle}>
        {until === 'day'
          ? t('hybrid.aiHelp.spentDay')
          : t('hybrid.aiHelp.spentMonth', {
              month: t(
                `hybrid.aiHelp.months.${
                  nextMonthNumber(Date.now()) as 1 | 12
                }` as 'hybrid.aiHelp.months.1',
              ),
            })}
      </Text>
      <Text style={styles.restText}>{t('hybrid.aiHelp.spentKeep')}</Text>
    </View>
  );
}

function FailedCard({
  entry,
  onRetry,
}: {
  entry: HelpEntry;
  onRetry: () => void;
}) {
  const { t } = useTranslation();
  if (entry.reason === 'offline') {
    return (
      <View style={[styles.card, styles.cardWarn]} testID="aihelp-offline">
        <Text style={styles.title}>{t('hybrid.aiHelp.offline')}</Text>
        <Text style={styles.subtitle}>{t('hybrid.aiHelp.offlineHint')}</Text>
        <Pressable
          style={({ pressed }) => [styles.retry, pressed && styles.pressed]}
          accessibilityRole="button"
          testID="aihelp-retry"
          onPress={onRetry}
        >
          <Text style={styles.retryText}>{t('hybrid.aiHelp.retry')}</Text>
        </Pressable>
      </View>
    );
  }
  if (entry.reason === 'refused') {
    return (
      <View style={[styles.card, styles.cardLive]} testID="aihelp-refused">
        <Text style={styles.title}>{t('hybrid.aiHelp.refused')}</Text>
        <Text style={styles.subtitle}>{t('hybrid.aiHelp.refusedHint')}</Text>
      </View>
    );
  }
  return null;
}

export function AiHelpPanel({
  frameId,
  level,
  ladder,
  solution = null,
}: {
  frameId: string;
  level: HelpLevel;
  ladder: Ladder;
  solution?: string | null;
}) {
  const help = useAiHelpContext();
  if (!help?.enabled) {
    return null;
  }
  const list = help.entries(frameId, level);
  const last = list.at(-1);
  const budget = help.budget();
  const ask = (kind: HelpKind) =>
    help.ask({ frameId, level, kind, ladder, solution });
  const answering = last?.status === 'ok' && last.open && last.helped !== false;
  const showAsk =
    budget.kind !== 'spent' &&
    help.pressesLeft(frameId, level) > 0 &&
    last?.status !== 'pending' &&
    !answering;
  return (
    <View style={styles.wrap} testID={`aihelp-${level}`}>
      {list.map(e =>
        e.status === 'pending' ? (
          <WaitCard key={e.id} entry={e} onCancel={help.cancel} />
        ) : e.status === 'ok' ? (
          e.open ? (
            <AnswerCard key={e.id} entry={e} />
          ) : (
            <FoldedAnswer key={e.id} entry={e} />
          )
        ) : e === last ? (
          <FailedCard key={e.id} entry={e} onRetry={() => ask(e.kind)} />
        ) : null,
      )}
      {budget.kind === 'spent' ? (
        <SpentLine until={budget.until} />
      ) : (
        showAsk && <AskRow disabled={help.pending} onAsk={ask} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: theme.space.sm },
  ask: {
    borderTopWidth: theme.border.line,
    borderTopColor: theme.color.border,
    borderStyle: 'dashed',
    paddingTop: theme.space.md,
    gap: theme.space.sm,
  },
  askLabel: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.textSecondary,
    writingDirection: 'ltr',
    textAlign: 'right',
  },
  askRow: { flexDirection: 'row', gap: theme.space.sm },
  askButton: {
    flex: 1,
    minHeight: theme.size.touch + theme.space.lg,
    borderRadius: theme.radius.card,
    backgroundColor: theme.color.wash,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.space.xxs,
    paddingHorizontal: theme.space.sm,
  },
  askText: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.extraBold,
    color: theme.color.ink,
    textAlign: 'center',
  },
  off: { opacity: theme.opacity.disabled },
  pressed: { opacity: theme.opacity.pressed },
  card: {
    backgroundColor: theme.color.card,
    borderWidth: theme.border.line,
    borderColor: theme.color.border,
    borderRadius: theme.radius.card,
    padding: theme.space.lg,
    gap: theme.space.md,
  },
  cardLive: {
    borderColor: theme.color.penEdge,
    borderWidth: theme.border.thick,
  },
  cardWarn: {
    borderColor: theme.feedback.warning.text,
    borderWidth: theme.border.thick,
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
  dots: { flexDirection: 'row', gap: theme.space.xs },
  dot: {
    width: theme.space.sm,
    height: theme.space.sm,
    borderRadius: theme.space.xs,
    backgroundColor: theme.color.penFill,
  },
  dotMid: { opacity: theme.opacity.pressed },
  dotLast: { opacity: theme.opacity.disabled },
  bars: { gap: theme.space.sm },
  bar: {
    height: theme.space.md,
    borderRadius: theme.space.sm,
    backgroundColor: theme.color.sunken,
  },
  bar92: { width: '92%' },
  bar78: { width: '78%' },
  barTall: { width: '100%', height: theme.size.touch },
  cancel: {
    alignSelf: theme.reading.startAlign,
    minHeight: theme.size.touch,
    justifyContent: 'center',
    paddingHorizontal: theme.space.md,
  },
  cancelText: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.ink,
    textDecorationLine: 'underline',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.space.xs,
  },
  chipsLabel: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.textSecondary,
  },
  chip: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.ink,
    backgroundColor: theme.color.paper,
    borderWidth: theme.border.line,
    borderColor: theme.color.border,
    borderRadius: theme.radius.chip,
    paddingHorizontal: theme.space.sm,
    paddingVertical: theme.space.xxxs,
    overflow: 'hidden',
  },
  component: { minHeight: theme.size.touch },
  actions: { gap: theme.space.sm },
  feedback: {
    flexDirection: theme.reading.row,
    alignItems: 'center',
    gap: theme.space.sm,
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
  folded: {
    flexDirection: theme.reading.row,
    alignItems: 'center',
    gap: theme.space.sm,
    minHeight: theme.size.touch,
    paddingHorizontal: theme.space.md,
    backgroundColor: theme.color.card,
    borderWidth: theme.border.line,
    borderColor: theme.color.border,
    borderRadius: theme.radius.card,
  },
  foldedText: {
    flex: 1,
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.ink,
    writingDirection: 'ltr',
    textAlign: 'right',
  },
  foldedMark: { color: theme.color.textSecondary },
  rest: {
    borderTopWidth: theme.border.line,
    borderTopColor: theme.color.border,
    borderStyle: 'dashed',
    paddingTop: theme.space.md,
    gap: theme.space.xxs,
  },
  restTitle: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.extraBold,
    color: theme.color.ink,
    writingDirection: 'ltr',
    textAlign: 'right',
  },
  restText: {
    ...theme.font.small,
    color: theme.color.textSecondary,
    writingDirection: 'ltr',
    textAlign: 'right',
  },
  retry: {
    minHeight: theme.size.touch,
    borderRadius: theme.radius.card,
    backgroundColor: theme.color.inkFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryText: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.extraBold,
    color: theme.color.textOnAccent,
  },
});
