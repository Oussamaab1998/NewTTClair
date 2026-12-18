/**
 * The «Formules» feed (owner, 2026-11-19, mockups «Feed v2»; plan
 * FORMULAS_FEED_PLAN.md, F5): the tab's first screen. A vertical full-screen
 * feed over his formulas (his year and the year before), five new ones and
 * then a review that cannot be skipped, one act per card, on a notebook
 * page. Everything it decides comes from the pure engine
 * (src/formulas/feed.ts); this screen draws it, saves the record and the
 * feed after every act (so «reprendre» continues the same batch), and sends
 * the «Formules» events.
 *
 * - Top: the chapter chips (they wait during a review), the rhythm
 *   («Nouvelles · 3 / 5», «Rappel · 2 / 6») and «Toutes» (the list).
 * - The pager stops under an unanswered review question: one more swipe
 *   springs back with «Réponds d’abord pour continuer». Once the review has
 *   started, the formulas above it are gone (their answers are on them).
 * - After the review's end card, the next batch's first card is already
 *   there: a swipe goes on, like a feed.
 * - New cards have the rail on the left: «Exemple» and «Piège» open a small
 *   sheet from the rule's own content; «TTeClair» opens the teacher screen
 *   with the formula as the question (only when a teacher is given).
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Dimensions, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import type { SectionId, Year } from '../../../../content/curriculum';
import { drillItem } from '../../../../formulas/drills/drills';
import { shownExample, shownRule } from '../../../../formulas/display';
import {
  ALL,
  currentCard,
  feedAnswer,
  feedBack,
  feedChapters,
  feedFilter,
  feedFloor,
  feedMark,
  feedNext,
  feedProgress,
  feedReach,
  inReview,
  loadFeed,
  reviewMisses,
  saveFeed,
  type FeedCard,
  type FeedContext,
  type FeedFilter,
  type FeedState,
  type FeedStep,
  type Recorded,
  type ReviewCard,
} from '../../../../formulas/feed';
import { loadFormulas, saveFormulas, type FormulaLog } from '../../../../formulas/log';
import type { FormulaRule } from '../../../../formulas/schema';
import { placeOf, tapVerdict, typable, type TapChoice } from '../../../../formulas/session';
import { THEMES } from '../../../../formulas/themes';
import { tracksFor, visibleRules } from '../../../../formulas/visible';
import type { KeyValueStore } from '../../../../storage/kv';
import { theme } from '../../../../theme';
import { TeacherScreen, type AskRequest, type TeacherAi } from '../../hybrid/teacher';
import { noteFormulasTeacher } from '../../../toolEvents';
import { TapFeedback } from '../drillBodies';
import type { FormulaEventDraft } from '../FormulasFlow';
import { RuleExample, RuleTraps } from '../RuleCard';
import {
  BankDoneCard,
  EmptyCard,
  LockedCard,
  NewCard,
  ReviewEndCard,
  ReviewQuestion,
  ReviewStartCard,
} from './FeedCards';
import { FeedPager } from './FeedPager';
import { HelpSheet } from './HelpSheet';
import { NotebookPage } from './NotebookPage';
import { Rail, type RailButton } from './Rail';

type Page =
  | { key: string; kind: 'card'; index: number; card: FeedCard }
  | { key: string; kind: 'locked' }
  /** The next batch's first card, under the review's end. */
  | { key: string; kind: 'peek'; card: FeedCard };

const newCount = (s: FeedState) => s.cards.filter(c => c.kind === 'new').length;

function eventOf(r: Recorded): FormulaEventDraft {
  const a = r.answer;
  if (a.mode === 'card') {
    return { t: 'formula_card', ruleId: r.ruleId, verdict: a.verdict };
  }
  const trap = a.trapId !== undefined ? { trapId: a.trapId } : {};
  if (a.mode === 'drill' || a.kind === 'calc' || a.verdict === 'dont_know') {
    return { t: 'formula_drill', ruleId: r.ruleId, kind: a.kind, verdict: a.verdict, ...trap };
  }
  return {
    t: 'formula_check',
    action: 'answer',
    ruleId: r.ruleId,
    kind: a.kind,
    verdict: a.verdict,
    ...trap,
  };
}

export function FeedScreen({
  store,
  year,
  section,
  now = Date.now,
  newSeed = () => Math.floor(Math.random() * 1_000_000),
  teacher,
  onEvent,
  onList,
  onCalc,
  onCovered,
}: {
  store: KeyValueStore;
  year: Year;
  section: SectionId | null;
  now?: () => number;
  newSeed?: () => number;
  /** The live teacher; without it the rail has «Exemple» and «Piège» only. */
  teacher?: TeacherAi;
  onEvent?: (e: FormulaEventDraft) => void;
  /** «Toutes»: every formula, in the list. */
  onList: () => void;
  /** «S’entraîner : Calcule» on these rules (derivatives he can type). */
  onCalc: (ruleIds: string[]) => void;
  /** The teacher screen covers the feed (the bottom tabs hide). */
  onCovered?: (covered: boolean) => void;
}) {
  const { t } = useTranslation('formulas');
  const visible = useMemo(() => visibleRules(THEMES, year, section), [year, section]);
  const pool = useMemo(() => visible.map(v => v.rule), [visible]);
  const rules = useMemo(() => new Map(pool.map(r => [r.id, r])), [pool]);
  const ctxOf = useCallback(
    (log: FormulaLog): FeedContext => ({ visible, year, section, log, now: now() }),
    [visible, year, section, now],
  );

  const [both, setBoth] = useState(() => {
    const log = loadFormulas(store);
    return { log, feed: loadFeed(store, ctxOf(log), newSeed()) };
  });
  // The latest values, for callbacks that run between renders (a swipe over two pages).
  const cur = useRef(both);
  const emitRef = useRef(onEvent);
  emitRef.current = onEvent;
  const emit = useCallback((e: FormulaEventDraft) => emitRef.current?.(e), []);

  const [taps, setTaps] = useState<ReadonlyMap<string, TapChoice>>(new Map());
  const [sheet, setSheet] = useState<'example' | 'trap' | 'counter' | null>(null);
  const [teacherOpen, setTeacherOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [height, setHeight] = useState(() => Dimensions.get('window').height);

  useEffect(() => {
    emit({ t: 'formula_view', what: 'feed' });
  }, [emit]);
  useEffect(() => {
    onCovered?.(teacherOpen);
  }, [teacherOpen, onCovered]);

  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const say = useCallback((text: string) => {
    setToast(text);
    if (toastTimer.current) {
      clearTimeout(toastTimer.current);
    }
    toastTimer.current = setTimeout(() => setToast(null), theme.formulaFeed.toastMs);
  }, []);
  useEffect(
    () => () => {
      if (toastTimer.current) {
        clearTimeout(toastTimer.current);
      }
    },
    [],
  );

  /** One act on the feed: the engine's answer is saved, sent and shown. */
  const act = useCallback(
    (f: (feed: FeedState, ctx: FeedContext) => FeedStep | FeedState) => {
      const { feed, log } = cur.current;
      const out = f(feed, ctxOf(log));
      const step: FeedStep = 'state' in out ? out : { state: out, log, recorded: [] };
      if (step.state === feed && step.log === log) {
        return;
      }
      if (step.log !== log) {
        saveFormulas(store, step.log);
      }
      if (step.state !== feed) {
        saveFeed(store, step.state);
      }
      cur.current = { feed: step.state, log: step.log };
      setBoth(cur.current);
      step.recorded.forEach(r => emit(eventOf(r)));
      const before = currentCard(feed);
      const after = currentCard(step.state);
      const size = step.state.cards.filter(c => c.kind === 'review').length;
      if (before.kind === 'reviewStart' && after.kind === 'review') {
        emit({ t: 'formula_check', action: 'start', items: size });
      }
      if (after.kind === 'reviewEnd' && before.kind !== 'reviewEnd') {
        emit({ t: 'formula_check', action: 'end', items: size });
      }
    },
    [ctxOf, emit, store],
  );

  const { feed, log } = both;
  const floor = feedFloor(feed);
  const reach = feedReach(feed);
  const last = feed.cards.length - 1;
  const gated = feed.cards[reach]?.kind === 'review';
  // The next batch, built now (pure) so its first card waits under the end card.
  const peek = useMemo(
    () =>
      !gated && feed.cards[last]?.kind === 'reviewEnd'
        ? feedNext({ ...feed, at: last }, ctxOf(log)).state
        : null,
    [feed, log, gated, last, ctxOf],
  );

  const pages = useMemo((): Page[] => {
    const cards = feed.cards
      .slice(floor, reach + 1)
      .map((card, i): Page => ({ key: `${feed.batch}:${floor + i}`, kind: 'card', index: floor + i, card }));
    const tail: Page[] = gated
      ? [{ key: `${feed.batch}:locked`, kind: 'locked' }]
      : peek
        ? [{ key: `${feed.batch}:peek`, kind: 'peek', card: peek.cards[0]! }]
        : [];
    return [...cards, ...tail];
  }, [feed, floor, reach, gated, peek]);

  /** Where a swipe settled: walk the engine there, or spring back at the gate. */
  const onSettle = useCallback(
    (listIndex: number) => {
      const page = pages[listIndex];
      if (!page) {
        return;
      }
      if (page.kind === 'locked') {
        // The pager springs back to the question.
        say(t('feed.gate'));
        return;
      }
      if (page.kind === 'peek') {
        act((s, ctx) => {
          let step: FeedStep = { state: s, log: ctx.log, recorded: [] };
          for (let i = 0; i <= s.cards.length && step.state.batch === s.batch; i++) {
            const next = feedNext(step.state, { ...ctx, log: step.log });
            if (next.state === step.state) {
              break;
            }
            step = { ...next, recorded: [...step.recorded, ...next.recorded] };
          }
          return step;
        });
        return;
      }
      act((s, ctx) => {
        let step: FeedStep = { state: s, log: ctx.log, recorded: [] };
        while (step.state.at < page.index) {
          const next = feedNext(step.state, { ...ctx, log: step.log });
          if (next.state.at <= step.state.at) {
            break;
          }
          step = { ...next, recorded: [...step.recorded, ...next.recorded] };
        }
        let back = step.state;
        while (back.at > page.index && feedBack(back) !== back) {
          back = feedBack(back);
        }
        return { ...step, state: back };
      });
    },
    [pages, act, say, t],
  );

  const card = currentCard(feed);
  const currentRule = 'ruleId' in card ? rules.get(card.ruleId) : undefined;
  const tapKey = (batch: number, index: number) => `${batch}:${index}`;

  const chips = useMemo(() => {
    const ctx = ctxOf(log);
    const own = feedChapters(ctx).filter(c => !c.reminder);
    const before = tracksFor(year, section).before;
    const anyReminder = visible.some(v => v.reminder);
    return [
      { key: 'all', label: t('feed.all'), filter: ALL },
      ...own.map(c => ({
        key: c.chapter.id,
        // Merged view: another year's chapter says its year («Bac · Dérivabilité»).
        label:
          c.year === year
            ? c.chapter.title.fr
            : t('group', { year: t(`years.${c.year}`), chapter: c.chapter.title.fr }),
        filter: { kind: 'chapter', chapterId: c.chapter.id } as FeedFilter,
      })),
      ...(anyReminder && before
        ? [
            {
              key: 'reminders',
              label: t('feed.reminders', { year: t(`years.${before.year}`) }),
              filter: { kind: 'reminders' } as FeedFilter,
            },
          ]
        : []),
    ];
    // The chapters change only with his class.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, year, section, t]);

  const reviewCards = feed.cards.filter((c): c is ReviewCard => c.kind === 'review');
  const calcRules = useMemo(
    () =>
      [...new Set(feed.cards.flatMap(c => ('ruleId' in c ? [c.ruleId] : [])))].filter(id => {
        const r = rules.get(id);
        return r !== undefined && typable(r);
      }),
    [feed.cards, rules],
  );

  const railFor = (rule: FormulaRule): RailButton[] => [
    ...(shownExample(rule).length > 0 ? (['example'] as const) : []),
    ...(rule.traps.length > 0 ? (['trap'] as const) : []),
    ...(teacher ? (['teacher'] as const) : []),
  ];

  const renderCard = (c: FeedCard, index: number, live: boolean) => {
    switch (c.kind) {
      case 'new': {
        const rule = rules.get(c.ruleId);
        if (!rule) {
          return null;
        }
        return (
          <NewCard
            rule={rule}
            place={placeOf(rule, year, section)}
            done={c.done}
            onMark={done => {
              if (live) {
                act((s, ctx) => (s.at === index ? feedMark(s, ctx, done) : s));
              }
            }}
          />
        );
      }
      case 'reviewStart':
        return (
          <ReviewStartCard
            review={reviewCards}
            onStart={() => live && act((s, ctx) => (s.at === index ? feedNext(s, ctx) : s))}
          />
        );
      case 'review': {
        const rule = rules.get(c.ruleId);
        if (!rule) {
          return null;
        }
        const n = reviewCards.indexOf(c) + 1;
        return (
          <ReviewQuestion
            card={c}
            rule={rule}
            pool={pool}
            n={n}
            of={reviewCards.length}
            tap={taps.get(tapKey(feed.batch, index)) ?? null}
            onCounter={() => feed.at === index && setSheet('counter')}
            onTap={(item, choice) => {
              if (!live || feed.at !== index) {
                return;
              }
              const v = tapVerdict(item, choice);
              setTaps(m => new Map(m).set(tapKey(feed.batch, index), choice));
              act((s, ctx) => (s.at === index ? feedAnswer(s, ctx, v.verdict, v.trapId) : s));
            }}
          />
        );
      }
      case 'reviewEnd':
        return (
          <ReviewEndCard
            missed={reviewMisses(feed).map(id => rules.get(id)?.name ?? id)}
            next={
              peek && !peek.reviewOnly
                ? { kind: 'new', count: newCount(peek) }
                : { kind: 'review' }
            }
            onNext={() => live && onSettle(pages.length - 1)}
            {...(calcRules.length > 0 && { onCalc: () => onCalc(calcRules) })}
          />
        );
      case 'bankDone':
        return (
          <BankDoneCard
            filter={feed.filter}
            onNext={() => live && act((s, ctx) => (s.at === index ? feedNext(s, ctx) : s))}
          />
        );
      case 'empty':
        return <EmptyCard />;
    }
  };

  const renderPage = (page: Page) => {
    if (page.kind === 'locked') {
      return (
        <NotebookPage height={height} review testID="feed-page-locked">
          <LockedCard />
        </NotebookPage>
      );
    }
    const c = page.card;
    const live = page.kind === 'card';
    const index = page.kind === 'card' ? page.index : 0;
    const rule = 'ruleId' in c ? rules.get(c.ruleId) : undefined;
    const rail =
      live && c.kind === 'new' && rule ? (
        <Rail
          buttons={railFor(rule)}
          onPress={b => {
            if (feed.at !== index) {
              return;
            }
            if (b === 'teacher') {
              setTeacherOpen(true);
            } else {
              setSheet(b);
            }
          }}
        />
      ) : undefined;
    return (
      <NotebookPage
        height={height}
        review={c.kind !== 'new'}
        rail={rail}
        testID={page.kind === 'card' ? `feed-page-${page.index}` : 'feed-page-peek'}
      >
        {renderCard(c, index, live)}
      </NotebookPage>
    );
  };

  const progress = feedProgress(feed);
  const locked = inReview(feed);
  const ask: AskRequest | null = currentRule
    ? (() => {
        const shown = shownRule(currentRule);
        return 'latex' in shown
          ? { kind: 'meaning', pressed: { kind: 'math', text: shown.latex }, entryId: null }
          : { kind: 'darija', pressed: { kind: 'fr', text: shown.text }, entryId: null };
      })()
    : null;

  return (
    <View style={styles.root} testID="formulas-feed">
      <View style={styles.top}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
          accessibilityLabel={t('feed.chipsA11y')}
        >
          {chips.map(chip => {
            const on = sameChip(chip.filter, feed.filter);
            return (
              <Pressable
                key={chip.key}
                style={[styles.chip, on && styles.chipOn, locked && !on && styles.chipWaiting]}
                // Drawn small (mockup), touched at 44 pt.
                hitSlop={CHIP_SLOP}
                accessibilityRole="button"
                accessibilityState={{ selected: on, disabled: locked }}
                testID={`feed-chip-${chip.key}`}
                onPress={() => {
                  if (on) {
                    return;
                  }
                  if (locked) {
                    say(t('feed.chipsWait'));
                    return;
                  }
                  act((s, ctx) => feedFilter(s, ctx, chip.filter));
                }}
              >
                <Text style={[styles.chipText, on && styles.chipTextOn]} numberOfLines={1}>
                  {chip.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
        <View style={styles.rhythm}>
          <View style={[styles.rhythmMain, progress === null && styles.hidden]} testID="feed-rhythm">
            <Text style={styles.rhythmText}>
              {progress
                ? t(progress.phase === 'new' ? 'feed.newCount' : 'feed.reviewCount', {
                    n: progress.n,
                    of: progress.of,
                  })
                : ' '}
            </Text>
            <View style={styles.segments}>
              {Array.from({ length: progress?.of ?? 0 }, (_, i) => (
                <View
                  key={i}
                  style={[
                    styles.segment,
                    progress && i < progress.n && (progress.phase === 'new' ? styles.segmentNew : styles.segmentReview),
                  ]}
                />
              ))}
            </View>
          </View>
          <Pressable
            style={styles.listButton}
            hitSlop={theme.space.lg}
            accessibilityRole="button"
            testID="feed-list"
            onPress={onList}
          >
            <Text style={styles.listText}>{t('feed.list')}</Text>
          </Pressable>
        </View>
      </View>
      <View
        style={styles.pager}
        testID="feed-pager-box"
        onLayout={e => {
          const h = Math.round(e.nativeEvent.layout.height);
          setHeight(x => (x === h || h <= 0 ? x : h));
        }}
      >
        <FeedPager
          listKey={`${feed.batch}:${floor}:${height}`}
          pages={pages}
          index={feed.at - floor}
          height={height}
          renderPage={renderPage}
          onSettle={onSettle}
        />
        {toast !== null && (
          <View style={styles.toast} pointerEvents="none" accessibilityLiveRegion="polite" testID="feed-toast">
            <Text style={styles.toastText}>{toast}</Text>
          </View>
        )}
        {sheet !== null && currentRule && (
          <FeedSheet
            what={sheet}
            card={card}
            rule={currentRule}
            pool={pool}
            tap={taps.get(tapKey(feed.batch, feed.at)) ?? null}
            maxHeight={height * theme.formulaFeed.sheetMaxShare}
            onClose={() => setSheet(null)}
          />
        )}
      </View>
      {teacherOpen && teacher && (
        <TeacherScreen
          visible
          onClose={() => setTeacherOpen(false)}
          exerciseId="formulas"
          question={null}
          ai={teacher}
          initial={ask}
          onEvent={noteFormulasTeacher}
        />
      )}
    </View>
  );
}

/** The sheet of the card he is on: the rule's example or traps, or a review answer's counter-example. */
function FeedSheet({
  what,
  card,
  rule,
  pool,
  tap,
  maxHeight,
  onClose,
}: {
  what: 'example' | 'trap' | 'counter';
  card: FeedCard;
  rule: FormulaRule;
  pool: readonly FormulaRule[];
  tap: TapChoice | null;
  maxHeight: number;
  onClose: () => void;
}) {
  const { t } = useTranslation('formulas');
  if (what === 'counter') {
    if (card.kind !== 'review' || tap === null) {
      return null;
    }
    const item = drillItem(rule, card.drill, pool, card.seed);
    return (
      <HelpSheet
        title={t('feed.counterTitle')}
        subtitle={rule.name}
        maxHeight={maxHeight}
        onClose={onClose}
        testID="feed-sheet-counter"
      >
        <TapFeedback item={item} rule={rule} tap={tap} />
      </HelpSheet>
    );
  }
  if (card.kind !== 'new') {
    return null;
  }
  return (
    <HelpSheet
      title={t(`feed.rail.${what}`)}
      subtitle={rule.name}
      maxHeight={maxHeight}
      onClose={onClose}
      testID={`feed-sheet-${what}`}
    >
      {what === 'example' ? <RuleExample rule={rule} /> : <RuleTraps rule={rule} />}
    </HelpSheet>
  );
}

/** A chip is drawn 34 pt high; 6 pt more above and below make the touch target (rule 7). */
const CHIP_SLOP = { top: theme.space.xs, bottom: theme.space.xs };

const sameChip = (a: FeedFilter, b: FeedFilter) =>
  a.kind === b.kind && (a.kind !== 'chapter' || (b.kind === 'chapter' && a.chapterId === b.chapterId));

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.color.formulaPage.page },
  top: {
    gap: theme.space.xxs,
    paddingTop: theme.space.xs,
    paddingBottom: theme.space.xs,
    borderBottomWidth: theme.border.line,
    borderBottomColor: theme.color.borderDefault,
    backgroundColor: theme.color.surfaceCard,
  },
  chips: {
    flexDirection: theme.mathSide.row,
    gap: theme.space.xs,
    paddingHorizontal: theme.layout.gutter,
  },
  chip: {
    minHeight: theme.size.askChipMinHeight,
    justifyContent: 'center',
    paddingHorizontal: theme.space.lg,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.color.card,
  },
  chipOn: { backgroundColor: theme.color.inkFill },
  chipWaiting: { opacity: theme.opacity.disabled },
  chipText: { ...theme.font.small, fontFamily: theme.font.family.ui.bold, color: theme.color.textPrimary },
  chipTextOn: { color: theme.color.textOnAccent },
  rhythm: {
    flexDirection: theme.reading.row,
    alignItems: 'center',
    gap: theme.space.sm,
    paddingHorizontal: theme.layout.gutter,
  },
  rhythmMain: { flex: 1, flexDirection: theme.reading.row, alignItems: 'center', gap: theme.space.sm },
  hidden: { opacity: 0 },
  rhythmText: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.textPrimary,
  },
  segments: { flex: 1, flexDirection: theme.reading.row, gap: theme.space.xxxs },
  segment: {
    flex: 1,
    height: theme.formulaFeed.segment,
    borderRadius: theme.radius.xs,
    backgroundColor: theme.color.track,
  },
  segmentNew: { backgroundColor: theme.color.penFill },
  segmentReview: { backgroundColor: theme.color.correct.fill },
  listButton: { justifyContent: 'center', paddingHorizontal: theme.space.md },
  listText: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.pen,
    textDecorationLine: 'underline',
  },
  pager: { flex: 1 },
  toast: {
    position: 'absolute',
    bottom: theme.space.section,
    alignSelf: 'center',
    backgroundColor: theme.color.inkFill,
    borderRadius: theme.radius.lg,
    paddingHorizontal: theme.space.lg,
    paddingVertical: theme.space.xs,
  },
  toastText: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.textOnAccent,
  },
});
