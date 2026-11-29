/**
 * The help «ما نعرفش» opens on a step (student test 2026-11-18, mockups
 * 2a-2c), one level per press, each one giving and never asking:
 * 1. «الفكرة»: the idea in words, with the step's symbols one per row;
 * 2. «مثال محلول»: a small example solved in front of him (its own
 *    numbers, a counted tree when there is one), the rule it shows, the
 *    bridge back to the exercise;
 * 3. «الطريقة على أعدادنا»: the method on the exercise's numbers, the
 *    general formula and, on a step where he writes a line, the line to
 *    fill (FillLine).
 * The levels already read fold to one line each (he can open one again);
 * the one just opened is shown whole. Content: src/content/help.
 */
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import type { Ladder } from '../../../../content/help/schema';
import type { Rich } from '../../../../content/schema';
import { RichView } from '../../../../lesson/feed/RichView';
import { MathBlock } from '../../../../lesson/math/MathBlock';
import { theme } from '../../../../theme';
import { AiHelpPanel } from '../aihelp/AiHelpPanel';
import { QuestionsPanel } from '../aihelp/QuestionsPanel';
import { FigureView } from '../FigureView';
import { FillLine } from './FillLine';

const FOLDED_MARK = '◂';
const OPEN_MARK = '▾';
const LEVELS = [1, 2, 3] as const;
type Level = (typeof LEVELS)[number];

const KIND: Record<Level, 'idea' | 'example' | 'method'> = {
  1: 'idea',
  2: 'example',
  3: 'method',
};

/** A row of the legend: the symbol, then what it says. */
function Legend({
  rows,
  testID,
}: {
  rows: readonly { math: string; text: Rich }[];
  testID: string;
}) {
  return (
    <View style={styles.legend} testID={testID}>
      {rows.map((r, i) => (
        <View key={i} style={styles.legendRow}>
          <View style={styles.symbol}>
            <MathBlock latex={r.math} fontSize={theme.font.size.bodyLarge} />
          </View>
          <View style={styles.legendText}>
            <RichView rich={r.text} fontSize={theme.font.size.callout} />
          </View>
        </View>
      ))}
    </View>
  );
}

function Paragraphs({ list }: { list: readonly Rich[] }) {
  return (
    <>
      {list.map((r, i) => (
        <RichView key={i} rich={r} fontSize={theme.font.size.callout} />
      ))}
    </>
  );
}

/** Each level's picture (decorative): a bulb, a notebook, the stairs. */
const PICTURE: Record<Level, string> = {
  1: 'M9 18h6 M10 21h4 M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z',
  2: 'M5 4h14v16H5z M9 9h6 M9 13h4',
  3: 'M3 20h5v-5h5v-5h5V5h3',
};

/** A level's picture on its tile (help design A: no stepper, owner 2026-11-22). */
function Tile({ level, small = false }: { level: Level; small?: boolean }) {
  const size = small ? theme.size.ladderMark : theme.size.toneIcon;
  return (
    <View
      style={[
        styles.tile,
        small && styles.tileSmall,
        level === 1 && styles.tileIdea,
        level === 2 && styles.tileExample,
        level === 3 && styles.tileMethod,
      ]}
    >
      <Svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        accessible={false}
        importantForAccessibility="no-hide-descendants"
      >
        <Path
          d={PICTURE[level]}
          fill="none"
          stroke={theme.color.ink}
          strokeWidth={theme.border.thick}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    </View>
  );
}

function Title({ level }: { level: Level }) {
  const { t } = useTranslation();
  return (
    <View style={styles.titleRow}>
      <Tile level={level} />
      <View style={styles.titleWords}>
        <Text style={styles.title} accessibilityRole="header">
          {t(`hybrid.ladder.${KIND[level]}`)}
        </Text>
        <Text style={styles.subtitle}>
          {t(`hybrid.ladder.${KIND[level]}Sub`)}
        </Text>
      </View>
    </View>
  );
}

/** «Règle»: a rule or a formula, framed, with its tag. */
function Rule({
  children,
  testID,
}: {
  children: React.ReactNode;
  testID?: string;
}) {
  const { t } = useTranslation();
  return (
    <View style={styles.rule} {...(testID && { testID })}>
      <Text style={styles.ruleTag}>{t('hybrid.ladder.rule')}</Text>
      <View style={styles.ruleBody}>{children}</View>
    </View>
  );
}

/** A step of the method, numbered when there are several. */
function MethodStep({ n, rich }: { n: number | null; rich: Rich }) {
  return (
    <View style={styles.step}>
      {n !== null && (
        <View style={styles.stepNumber}>
          <Text style={styles.stepNumberText}>{n}</Text>
        </View>
      )}
      <View style={styles.stepText}>
        <RichView rich={rich} fontSize={theme.font.size.callout} />
      </View>
    </View>
  );
}

/** One line for a level already read: its picture and name (opens it again). */
function Folded({
  level,
  open,
  onToggle,
}: {
  level: Level;
  open: boolean;
  onToggle: () => void;
}) {
  const { t } = useTranslation();
  return (
    <Pressable
      style={styles.folded}
      accessibilityRole="button"
      accessibilityState={{ expanded: open }}
      testID={`ladder-fold-${level}`}
      onPress={onToggle}
    >
      <Tile level={level} small />
      <Text style={styles.foldLabel}>{t(`hybrid.ladder.${KIND[level]}`)}</Text>
      <Text style={styles.foldMark}>{open ? OPEN_MARK : FOLDED_MARK}</Text>
    </Pressable>
  );
}

function IdeaCard({ ladder }: { ladder: Ladder }) {
  return (
    <View style={styles.card} testID="ladder-level-1">
      <Title level={1} />
      <Paragraphs list={ladder.idea.text} />
      {ladder.idea.legend && (
        <Legend rows={ladder.idea.legend} testID="ladder-idea-legend" />
      )}
    </View>
  );
}

function ExampleCard({ ladder }: { ladder: Ladder }) {
  const ex = ladder.example;
  return (
    <View style={styles.card} testID="ladder-level-2">
      <Title level={2} />
      <Paragraphs list={ex.story} />
      {ex.legend && <Legend rows={ex.legend} testID="ladder-example-legend" />}
      {ex.figure && (
        <FigureView
          spec={ex.figure}
          signature="ladder-example"
          testID="ladder-example-figure"
        />
      )}
      {ex.lines.map((l, i) => (
        <View key={i} style={styles.solved} testID={`ladder-example-line-${i}`}>
          {l.say && (
            <RichView rich={l.say} fontSize={theme.font.size.callout} />
          )}
          <View style={styles.math}>
            <MathBlock latex={l.math} fontSize={theme.font.size.reading} />
          </View>
        </View>
      ))}
      <Rule testID="ladder-example-rule">
        <RichView
          rich={ex.rule}
          fontSize={theme.font.size.body}
          fontFamily={theme.font.family.ui.bold}
        />
      </Rule>
      <RichView rich={ex.bridge} fontSize={theme.font.size.callout} />
    </View>
  );
}

function MethodCard({
  ladder,
  lines,
  disabled,
  busy,
  onLine,
  revealed,
}: {
  ladder: Ladder;
  lines: boolean;
  disabled: boolean;
  busy: boolean;
  onLine: (raw: string) => void;
  /** The solution is shown: the line to fill moves under it, empty (StepCard). */
  revealed: boolean;
}) {
  const m = ladder.method;
  // Its sentences as numbered steps (help design A); the general formula,
  // as a «Règle», after the first one, where it was written.
  const numbered = m.text.length > 1;
  return (
    <View style={styles.method} testID="ladder-level-3">
      <View style={styles.card}>
        <Title level={3} />
        {m.text.map((r, i) => (
          <React.Fragment key={i}>
            <MethodStep n={numbered ? i + 1 : null} rich={r} />
            {i === 0 && m.formula !== undefined && (
              <Rule>
                <View style={styles.math}>
                  <MathBlock
                    latex={m.formula}
                    fontSize={theme.font.size.bodyLarge}
                  />
                </View>
              </Rule>
            )}
          </React.Fragment>
        ))}
      </View>
      {lines && m.fill && !revealed && (
        <FillLine
          fill={m.fill}
          disabled={disabled}
          busy={busy}
          onLine={onLine}
        />
      )}
    </View>
  );
}

export function LadderView({
  ladder,
  level,
  lines,
  disabled,
  busy,
  onLine,
  frameId,
  revealed = false,
}: {
  ladder: Ladder;
  /** The levels opened so far (1 to 3); 0 shows nothing. */
  level: number;
  /** A step where he writes a line (the third level has a line to fill). */
  lines: boolean;
  disabled: boolean;
  busy: boolean;
  onLine: (raw: string) => void;
  /**
   * The step: «Demande au prof» sits under the level just opened (D110);
   * absent: no help buttons. Once the solution is shown they move under it
   * (StepCard).
   */
  frameId?: string;
  revealed?: boolean;
}) {
  const [opened, setOpened] = useState<ReadonlySet<Level>>(new Set());
  if (level < 1) {
    return null;
  }
  const now = Math.min(level, 3) as Level;
  const toggle = (l: Level) =>
    setOpened(o => {
      const next = new Set(o);
      if (!next.delete(l)) {
        next.add(l);
      }
      return next;
    });
  const card = (l: Level) =>
    l === 1 ? (
      <IdeaCard ladder={ladder} />
    ) : l === 2 ? (
      <ExampleCard ladder={ladder} />
    ) : (
      <MethodCard
        ladder={ladder}
        lines={lines}
        disabled={disabled}
        busy={busy}
        onLine={onLine}
        revealed={revealed}
      />
    );
  return (
    <View style={styles.wrap} testID={`ladder-${now}`}>
      {LEVELS.filter(l => l < now).map(l => (
        <View key={l} style={styles.wrap}>
          <Folded level={l} open={opened.has(l)} onToggle={() => toggle(l)} />
          {opened.has(l) && card(l)}
        </View>
      ))}
      {card(now)}
      {frameId !== undefined && !revealed && (
        <AiHelpPanel frameId={frameId} level={now} ladder={ladder} />
      )}
      {/* «Des questions ?»: the step's prepared questions (D111); under the
          solution once it is shown (StepCard). */}
      {frameId !== undefined && !revealed && (
        <QuestionsPanel frameId={frameId} level={now} ladder={ladder} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: theme.space.sm },
  // Help design A (owner, 2026-11-22): a white card, not a tinted box.
  card: {
    backgroundColor: theme.color.card,
    borderWidth: theme.border.line,
    borderColor: theme.color.border,
    borderRadius: theme.radius.card,
    padding: theme.space.lg,
    gap: theme.space.md,
  },
  method: { gap: theme.space.md },
  titleRow: {
    flexDirection: theme.reading.row,
    alignItems: 'center',
    gap: theme.space.md,
  },
  tile: {
    width: theme.size.ladderTile,
    height: theme.size.ladderTile,
    borderRadius: theme.radius.chip,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileSmall: {
    width: theme.size.ladderTile - theme.space.sm,
    height: theme.size.ladderTile - theme.space.sm,
  },
  tileIdea: { backgroundColor: theme.color.highlighterSoft },
  tileExample: { backgroundColor: theme.color.correct.bg },
  tileMethod: { backgroundColor: theme.color.wash },
  titleWords: { flex: 1, gap: theme.space.xxxs },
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
  step: {
    flexDirection: theme.reading.row,
    alignItems: 'flex-start',
    gap: theme.space.sm,
  },
  stepNumber: {
    width: theme.size.ladderStep,
    height: theme.size.ladderStep,
    borderRadius: theme.size.ladderStep / 2,
    borderWidth: theme.border.line,
    borderColor: theme.color.inkEdge,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: theme.space.xxs,
  },
  stepNumberText: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.extraBold,
    color: theme.color.ink,
  },
  stepText: { flex: 1 },
  legend: {
    backgroundColor: theme.color.paper,
    borderRadius: theme.radius.chip,
    padding: theme.space.sm,
    gap: theme.space.xs,
  },
  legendRow: {
    flexDirection: theme.reading.row,
    alignItems: 'center',
    gap: theme.space.md,
  },
  symbol: {
    minWidth: theme.size.legendSymbol,
    alignItems: 'center',
    direction: 'ltr',
  },
  legendText: { flex: 1 },
  solved: { gap: theme.space.xxs },
  math: { direction: 'ltr', alignItems: 'center' },
  rule: {
    gap: theme.space.xs,
    borderWidth: theme.border.line,
    borderColor: theme.color.inkEdge,
    borderRadius: theme.radius.chip,
    padding: theme.space.sm,
  },
  ruleTag: {
    alignSelf: theme.reading.startAlign,
    ...theme.font.small,
    fontSize: theme.font.size.caption,
    fontFamily: theme.font.family.ui.extraBold,
    color: theme.color.textOnAccent,
    backgroundColor: theme.color.inkFill,
    borderRadius: theme.radius.tag,
    overflow: 'hidden',
    paddingHorizontal: theme.space.sm,
    writingDirection: 'ltr',
  },
  ruleBody: { gap: theme.space.xxs },
  folded: {
    flexDirection: theme.reading.row,
    alignItems: 'center',
    gap: theme.space.sm,
    minHeight: theme.size.touch,
    borderWidth: theme.border.line,
    borderColor: theme.color.border,
    borderRadius: theme.radius.button,
    backgroundColor: theme.color.card,
    paddingHorizontal: theme.space.md,
  },
  foldMark: { ...theme.font.small, color: theme.color.textSecondary },
  foldLabel: {
    flex: 1,
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.textPrimary,
    writingDirection: 'ltr',
    textAlign: 'right',
  },
});
