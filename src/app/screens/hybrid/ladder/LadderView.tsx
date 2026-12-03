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
 *
 * D125 (docs/HELP_KINDS_PLAN.md): when the step has its `kinds`, levels 1
 * and 2 come in three kinds, «Dessin», «Exemple», «Règle», as tabs; the
 * kind of `kindOrder` opens first (his profile's, stage 3) and he can switch
 * with one tap. Each level logs the kind it opened with and every switch
 * (`help_kind`). Level 3 is the same for everyone.
 */
import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import type {
  ExplanationKind,
  Kinds,
  Ladder,
} from '../../../../content/help/schema';
import {
  DEFAULT_KIND_ORDER,
  type KindOrder,
  type KindWhy,
} from '../../../../ai/profile/kinds';
import type { Rich } from '../../../../content/schema';
import { RichView } from '../../../../lesson/feed/RichView';
import { MathBlock } from '../../../../lesson/math/MathBlock';
import { theme } from '../../../../theme';
import { AiHelpPanel } from '../aihelp/AiHelpPanel';
import { QuestionsPanel } from '../aihelp/QuestionsPanel';
import { useAiHelpContext } from '../aihelp/useAiHelp';
import { FigureView } from '../FigureView';
import { FillLine } from './FillLine';
import { KIND_ICON } from './kindIcons';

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

function Title({ level, kinds = false }: { level: Level; kinds?: boolean }) {
  const { t } = useTranslation();
  // Level 2 in three kinds is not only «un exemple résolu» (D125).
  const name = kinds && level === 2 ? 'explain' : KIND[level];
  return (
    <View style={styles.titleRow}>
      <Tile level={level} />
      <View style={styles.titleWords}>
        <Text style={styles.title} accessibilityRole="header">
          {t(`hybrid.ladder.${name}`)}
        </Text>
        <Text style={styles.subtitle}>{t(`hybrid.ladder.${name}Sub`)}</Text>
      </View>
    </View>
  );
}

/** Why a kind opens first (D125): his profile, his warm-up answer, his choice. */
export { DEFAULT_KIND_ORDER };
export type { KindOrder, KindWhy };
type KindLevel = 1 | 2;

/** The three tabs; the one he reads is filled. */
function KindTabs({
  level,
  order,
  selected,
  onSelect,
}: {
  level: KindLevel;
  order: readonly ExplanationKind[];
  selected: ExplanationKind;
  onSelect: (k: ExplanationKind) => void;
}) {
  const { t } = useTranslation();
  return (
    <View
      style={styles.tabs}
      accessibilityRole="tablist"
      accessibilityLabel={t('hybrid.ladder.kinds.label')}
    >
      {order.map(k => {
        const on = k === selected;
        const color = on ? theme.color.textOnAccent : theme.color.ink;
        return (
          <Pressable
            key={k}
            style={[styles.tab, on && styles.tabOn]}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            testID={`ladder-kind-${level}-${k}`}
            onPress={() => onSelect(k)}
          >
            <Svg
              width={theme.size.ladderMark}
              height={theme.size.ladderMark}
              viewBox="0 0 24 24"
              accessible={false}
              importantForAccessibility="no-hide-descendants"
            >
              <Path
                d={KIND_ICON[k]}
                fill="none"
                stroke={color}
                strokeWidth={theme.border.thick}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
            <Text style={[styles.tabLabel, on && styles.tabLabelOn]}>
              {t(`hybrid.ladder.kinds.${k}`)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** One line under the tabs: why this kind came first (none by default). */
function WhyLine({ why, kind }: { why: KindWhy; kind: ExplanationKind }) {
  const { t } = useTranslation();
  if (why === 'default') {
    return null;
  }
  return (
    <View style={styles.why} testID="ladder-kind-why">
      <View style={styles.whyDot} />
      <Text style={styles.whyText}>
        {t(`hybrid.ladder.why.${why}`, {
          kind: t(`hybrid.ladder.kindWith.${kind}`),
        })}
      </Text>
    </View>
  );
}

/** Solved or rule lines: a short sentence, then the line, left to right. */
function Lines({
  lines,
  testID,
}: {
  lines: readonly { say?: Rich | undefined; math: string }[];
  testID: string;
}) {
  return (
    <>
      {lines.map((l, i) => (
        <View key={i} style={styles.solved} testID={`${testID}-${i}`}>
          {l.say && (
            <RichView rich={l.say} fontSize={theme.font.size.callout} />
          )}
          <View style={styles.math}>
            <MathBlock latex={l.math} fontSize={theme.font.size.reading} />
          </View>
        </View>
      ))}
    </>
  );
}

/** «Dessin»: what to look at, then the picture. */
function PictureBody({
  picture,
  level,
}: {
  picture: Kinds['idea']['picture'] | Kinds['example']['picture'];
  level: KindLevel;
}) {
  return (
    <>
      <Paragraphs list={picture.say} />
      <FigureView
        spec={picture.figure}
        signature={`ladder-kind-${level}-picture`}
        testID={`ladder-kind-${level}-figure`}
      />
      {picture.legend && (
        <Legend rows={picture.legend} testID={`ladder-kind-${level}-legend`} />
      )}
    </>
  );
}

/** Level 1 or 2 of a step with its kinds: the tabs, then the kind he reads. */
function KindCard({
  level,
  ladder,
  kinds,
  kind,
  first,
  why,
  order,
  onSelect,
}: {
  level: KindLevel;
  ladder: Ladder;
  kinds: Kinds;
  kind: ExplanationKind;
  first: ExplanationKind;
  why: KindWhy;
  order: readonly ExplanationKind[];
  onSelect: (k: ExplanationKind) => void;
}) {
  const body =
    level === 1 ? (
      kind === 'picture' ? (
        <PictureBody picture={kinds.idea.picture} level={1} />
      ) : kind === 'example' ? (
        <>
          <Lines lines={kinds.idea.example.lines} testID="ladder-kind-1-line" />
          {kinds.idea.example.after && (
            <RichView
              rich={kinds.idea.example.after}
              fontSize={theme.font.size.callout}
            />
          )}
        </>
      ) : (
        <IdeaBody ladder={ladder} />
      )
    ) : kind === 'picture' ? (
      <PictureBody picture={kinds.example.picture} level={2} />
    ) : kind === 'example' ? (
      <ExampleBody ladder={ladder} />
    ) : (
      <>
        <Rule testID="ladder-kind-2-rule-box">
          <Lines lines={kinds.example.rule.lines} testID="ladder-kind-2-line" />
        </Rule>
        {kinds.example.rule.note && (
          <RichView
            rich={kinds.example.rule.note}
            fontSize={theme.font.size.callout}
          />
        )}
      </>
    );
  return (
    <View style={styles.card} testID={`ladder-level-${level}`}>
      <Title level={level} kinds />
      <KindTabs
        level={level}
        order={order}
        selected={kind}
        onSelect={onSelect}
      />
      {kind === first && <WhyLine why={why} kind={kind} />}
      <View
        style={styles.kindBody}
        testID={`ladder-kind-${level}-body-${kind}`}
      >
        {body}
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

/** Level 1's words and legend (level 1's «Règle» in three kinds). */
function IdeaBody({ ladder }: { ladder: Ladder }) {
  return (
    <>
      <Paragraphs list={ladder.idea.text} />
      {ladder.idea.legend && (
        <Legend rows={ladder.idea.legend} testID="ladder-idea-legend" />
      )}
    </>
  );
}

function IdeaCard({ ladder }: { ladder: Ladder }) {
  return (
    <View style={styles.card} testID="ladder-level-1">
      <Title level={1} />
      <IdeaBody ladder={ladder} />
    </View>
  );
}

/** Level 2's solved example (level 2's «Exemple» in three kinds). */
function ExampleBody({ ladder }: { ladder: Ladder }) {
  const ex = ladder.example;
  return (
    <>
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
    </>
  );
}

function ExampleCard({ ladder }: { ladder: Ladder }) {
  return (
    <View style={styles.card} testID="ladder-level-2">
      <Title level={2} />
      <ExampleBody ladder={ladder} />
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
  kindOrder: orderGiven,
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
  /** Which kind opens first, and why (D125); absent: his profile's (the board's help). */
  kindOrder?: KindOrder;
}) {
  const [opened, setOpened] = useState<ReadonlySet<Level>>(new Set());
  const [chosen, setChosen] = useState<
    Partial<Record<KindLevel, ExplanationKind>>
  >({});
  const help = useAiHelpContext();
  // Taken once when the step's ladder opens: a reading that ends on level 1
  // may change his profile, never the kind level 1 already opened on.
  const [kindOrder] = useState<KindOrder>(
    () => orderGiven ?? help?.kindOrder() ?? DEFAULT_KIND_ORDER,
  );
  const shown = useRef(new Set<KindLevel>());
  const first = kindOrder.order[0] ?? 'picture';
  const now = Math.min(Math.max(level, 0), 3) as Level | 0;
  const kinds = ladder.kinds;
  // A level in three kinds says once which kind it opened with.
  useEffect(() => {
    if (
      kinds === undefined ||
      frameId === undefined ||
      (now !== 1 && now !== 2) ||
      shown.current.has(now)
    ) {
      return;
    }
    shown.current.add(now);
    help?.kindEvent({
      frameId,
      level: now,
      action: 'shown',
      kind: first,
      why: kindOrder.why,
    });
  }, [now, kinds, frameId, help, first, kindOrder.why]);
  if (now < 1) {
    return null;
  }
  const kindOf = (l: KindLevel) => chosen[l] ?? first;
  const select = (l: KindLevel, k: ExplanationKind) => {
    const from = kindOf(l);
    if (k === from) {
      return;
    }
    setChosen(c => ({ ...c, [l]: k }));
    if (frameId !== undefined) {
      help?.kindEvent({ frameId, level: l, action: 'switched', kind: k, from });
    }
  };
  const toggle = (l: Level) =>
    setOpened(o => {
      const next = new Set(o);
      if (!next.delete(l)) {
        next.add(l);
      }
      return next;
    });
  const card = (l: Level) =>
    kinds !== undefined && (l === 1 || l === 2) ? (
      <KindCard
        level={l}
        ladder={ladder}
        kinds={kinds}
        kind={kindOf(l)}
        first={first}
        why={kindOrder.why}
        order={kindOrder.order}
        onSelect={k => select(l, k)}
      />
    ) : l === 1 ? (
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
      {card(now as Level)}
      {frameId !== undefined && !revealed && (
        <AiHelpPanel frameId={frameId} level={now as Level} ladder={ladder} />
      )}
      {/* «Des questions ?»: the step's prepared questions (D111); under the
          solution once it is shown (StepCard). */}
      {frameId !== undefined && !revealed && (
        <QuestionsPanel
          frameId={frameId}
          level={now as Level}
          ladder={ladder}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: theme.space.sm },
  // D125: the three kinds as one segmented row, always left to right
  // («Dessin» first on the left, in derja too: owner, 2026-12-03).
  tabs: {
    flexDirection: 'row',
    gap: theme.space.xxs,
    backgroundColor: theme.color.wash,
    borderRadius: theme.radius.button,
    padding: theme.space.xxs,
  },
  tab: {
    flex: 1,
    minHeight: theme.size.touch,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.space.xs,
    borderRadius: theme.radius.chip,
  },
  tabOn: { backgroundColor: theme.color.inkFill },
  tabLabel: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.ink,
    writingDirection: 'ltr',
  },
  tabLabelOn: {
    fontFamily: theme.font.family.ui.extraBold,
    color: theme.color.textOnAccent,
  },
  // Left to right like the tabs above it (owner, 2026-12-03).
  why: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.xs,
  },
  whyDot: {
    width: theme.space.sm,
    height: theme.space.sm,
    borderRadius: theme.space.sm / 2,
    backgroundColor: theme.color.correct.fill,
  },
  whyText: {
    flex: 1,
    ...theme.font.small,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.correct.ink,
    writingDirection: 'ltr',
    textAlign: 'left',
  },
  kindBody: { gap: theme.space.md },
  // Help design A (owner, 2026-11-22): a white card, not a tinted box.
  card: {
    backgroundColor: theme.color.card,
    borderWidth: theme.border.line,
    borderColor: theme.color.border,
    borderRadius: theme.radius.card,
    // It sits inside the step card: narrow sides (owner, 2026-12-03).
    paddingVertical: theme.space.lg,
    paddingHorizontal: theme.space.sm,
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
