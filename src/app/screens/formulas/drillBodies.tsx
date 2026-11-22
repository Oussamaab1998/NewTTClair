/**
 * The tap drills' bodies (Complète, Vrai ou faux, Reconnaître) and their
 * feedback, shared by the drill sessions and the feed's review: the same
 * question looks the same wherever he meets it.
 */
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type {
  CompleteItem,
  DrillItem,
  RecogniseItem,
  TrueFalseItem,
} from '../../../formulas/drills/drills';
import type { Shown } from '../../../formulas/display';
import type { FormulaRule } from '../../../formulas/schema';
import { tapVerdict, type TapChoice } from '../../../formulas/session';
import { MathBlock } from '../../../lesson/math/MathBlock';
import { theme } from '../../../theme';
import { Formula, Note, ShownView, styles } from './parts';

/** How a body draws its question (the feed fits it to the card; the drills use a title-size block). */
export type DrawQuestion = (shown: Shown) => React.ReactNode;
const titleSize: DrawQuestion = shown => <ShownView shown={shown} size="title" />;

function Option({
  selected,
  correct,
  onPress,
  testID,
  fill = false,
  children,
}: {
  selected: boolean;
  /** After the answer: this is the right one (its mark shows). */
  correct: boolean;
  onPress: () => void;
  testID: string;
  /** Fills its grid cell, so the tiles of one row share a height (a ½ makes a tile taller). */
  fill?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Pressable
      style={[local.option, fill && local.optionFill, selected && local.optionOn]}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      testID={testID}
      onPress={onPress}
    >
      {children}
      {correct && <Text style={local.optionMark}>{theme.feedback.success.icon}</Text>}
    </Pressable>
  );
}

export function CompleteBody({
  item,
  tap,
  onTap,
  draw = titleSize,
}: {
  item: CompleteItem;
  tap: TapChoice | null;
  onTap: (c: TapChoice) => void;
  draw?: DrawQuestion;
}) {
  const picked = tap?.kind === 'complete' ? tap.tile : null;
  return (
    <>
      {draw(item.shown)}
      <View style={local.tiles}>
        {item.tiles.map((tile, i) => (
          <View key={i} style={local.tileCell}>
            <Option
              selected={picked === i}
              correct={picked !== null && tile.right}
              onPress={() => onTap({ kind: 'complete', tile: i })}
              testID={`drill-tile-${i}`}
              fill
            >
              {'latex' in tile.shown ? (
                // Centred: a tile can be taller than its formula (its row has a ½).
                <View style={local.tileMath}>
                  <MathBlock latex={tile.shown.latex} fontSize={theme.font.size.reading} />
                </View>
              ) : (
                <Text style={local.tileText}>{tile.shown.text}</Text>
              )}
            </Option>
          </View>
        ))}
      </View>
    </>
  );
}

export function TrueFalseBody({
  item,
  tap,
  onTap,
  draw = titleSize,
}: {
  item: TrueFalseItem;
  tap: TapChoice | null;
  onTap: (c: TapChoice) => void;
  draw?: DrawQuestion;
}) {
  const { t } = useTranslation('formulas');
  const said = tap?.kind === 'true_false' ? tap.saidTrue : null;
  return (
    <>
      {draw(item.shown)}
      <View style={local.tiles}>
        {([true, false] as const).map(v => (
          <View key={String(v)} style={local.tileCell}>
            <Option
              selected={said === v}
              correct={said !== null && v === item.isTrue}
              onPress={() => onTap({ kind: 'true_false', saidTrue: v })}
              testID={`drill-${v ? 'true' : 'false'}`}
              fill
            >
              <Text style={styles.name}>{v ? t('drill.true') : t('drill.false')}</Text>
            </Option>
          </View>
        ))}
      </View>
    </>
  );
}

export function RecogniseBody({
  item,
  tap,
  onTap,
  draw = titleSize,
  collapse = false,
}: {
  item: RecogniseItem;
  tap: TapChoice | null;
  onTap: (c: TapChoice) => void;
  draw?: DrawQuestion;
  /** After the tap, only his pick and the right rule stay (the feed: a page has a fixed height). */
  collapse?: boolean;
}) {
  const picked = tap?.kind === 'recognise' ? tap.ruleId : null;
  const options =
    collapse && picked !== null
      ? item.options.filter(o => o.ruleId === picked || o.right)
      : item.options;
  return (
    <>
      {draw({ latex: item.f })}
      {options.map(o => (
        <Option
          key={o.ruleId}
          selected={picked === o.ruleId}
          correct={picked !== null && o.right}
          onPress={() => onTap({ kind: 'recognise', ruleId: o.ruleId })}
          testID={`drill-option-${o.ruleId}`}
        >
          <MathBlock latex={o.latex} fontSize={theme.font.size.body} />
        </Option>
      ))}
    </>
  );
}

/**
 * What follows a tap. `compact` (the feed's review, where a page has a fixed
 * height): the verdict, why, and the right formula; a counter-example is one
 * tap away (`onMore`) instead of on the page.
 */
export function TapFeedback({
  item,
  rule,
  tap,
  compact = false,
  onMore,
}: {
  item: DrillItem;
  rule: FormulaRule;
  tap: TapChoice;
  compact?: boolean;
  onMore?: () => void;
}) {
  const { t } = useTranslation('formulas');
  const right = tapVerdict(item, tap).verdict === 'right';
  if (item.kind === 'complete') {
    return right ? (
      <Note tone="ok" title={t('drill.right')} testID="drill-feedback">
        {!compact && 'say' in rule && rule.say !== undefined && (
          <Text style={styles.text}>{rule.say}</Text>
        )}
      </Note>
    ) : (
      <Note tone="err" title={t('drill.notQuite')} testID="drill-feedback">
        <ShownView shown={item.answer} size="reading" />
      </Note>
    );
  }
  if (item.kind === 'true_false') {
    if (item.isTrue) {
      return (
        <Note
          tone={right ? 'ok' : 'err'}
          title={right ? t('drill.isRule') : t('drill.wasRule')}
          testID="drill-feedback"
        />
      );
    }
    const c = item.counterexample;
    const trap = rule.traps.find(x => x.id === item.trapId);
    if (compact) {
      return (
        <Note
          tone={right ? 'ok' : 'err'}
          title={t(right ? 'feed.falseRight' : 'feed.falseWrong')}
          testID="drill-feedback"
        >
          {trap && <Text style={styles.text}>{trap.why}</Text>}
          <ShownView shown={item.answer} size="reading" />
          {c && onMore && (
            <Pressable
              accessibilityRole="button"
              hitSlop={theme.space.sm}
              onPress={onMore}
              testID="drill-counter-more"
            >
              <Text style={local.more}>{t('feed.counter')}</Text>
            </Pressable>
          )}
        </Note>
      );
    }
    return (
      <Note
        tone={right ? 'ok' : 'err'}
        title={
          c && c.x !== null
            ? t(right ? 'drill.counter' : 'drill.counterWrong', { x: c.x })
            : t(right ? 'drill.counterNoX' : 'drill.counterWrongNoX')
        }
        testID="drill-feedback"
      >
        {c && (
          <>
            {c.parts.map(p => (
              <Formula key={p} latex={p} />
            ))}
            <Formula latex={c.truth} />
            <Formula latex={c.trap} />
          </>
        )}
        {trap && <Text style={styles.text}>{trap.why}</Text>}
        <ShownView shown={item.answer} size="reading" />
      </Note>
    );
  }
  if (item.kind === 'recognise') {
    const good = item.options.find(o => o.right);
    return right ? (
      <Note tone="ok" title={t('drill.recogniseRight')} testID="drill-feedback">
        {!compact &&
          item.parts.map(p => (
            <Formula key={p} latex={p} />
          ))}
      </Note>
    ) : compact ? (
      // The right rule is on the page, marked ✓.
      <Note tone="err" title={t('feed.recogniseWrong')} testID="drill-feedback" />
    ) : (
      <Note tone="err" title={t('drill.recogniseWrong')} testID="drill-feedback">
        {good && <Formula latex={good.latex} />}
      </Note>
    );
  }
  return null;
}

export function CheckMark({ correct }: { correct: boolean }) {
  const { t } = useTranslation('formulas');
  return (
    <Note
      tone={correct ? 'ok' : 'err'}
      title={correct ? t('drill.right') : t('check.noted')}
      testID="check-mark"
    />
  );
}

const local = StyleSheet.create({
  more: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.pen,
    textDecorationLine: 'underline',
  },
  tiles: { flexDirection: theme.mathSide.row, flexWrap: 'wrap', gap: theme.space.sm },
  tileCell: { flexBasis: '45%', flexGrow: 1 },
  option: {
    minHeight: theme.size.touch,
    flexDirection: theme.mathSide.row,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.space.xs,
    paddingHorizontal: theme.space.md,
    paddingVertical: theme.space.xs,
    borderRadius: theme.radius.button,
    borderWidth: theme.border.line,
    borderColor: theme.color.borderControl,
    backgroundColor: theme.color.card,
  },
  optionFill: { flexGrow: 1 },
  tileMath: { alignSelf: 'center' },
  optionOn: {
    backgroundColor: theme.color.highlighter,
    borderColor: theme.color.inkEdge,
    borderWidth: theme.border.active,
  },
  tileText: { ...theme.font.small, color: theme.color.textPrimary, textAlign: 'center' },
  optionMark: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.correct.ink,
  },
});
