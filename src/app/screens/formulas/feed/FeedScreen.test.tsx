import '../../../../i18n';

import { fireEvent, render, screen, within } from '@testing-library/react-native';
import React from 'react';

import { drillItem, type DrillItem } from '../../../../formulas/drills/drills';
import {
  FEED_KEY,
  startFeed,
  type FeedContext,
  type FeedState,
  type ReviewCard,
} from '../../../../formulas/feed';
import { emptyFormulas, loadFormulas, ruleState } from '../../../../formulas/log';
import { ruleById, THEMES } from '../../../../formulas/themes';
import { visibleRules } from '../../../../formulas/visible';
import { noTeacher } from '../../hybrid/teacher';
import { memoryStore, type KeyValueStore } from '../../../../storage/kv';
import type { FormulaEventDraft } from '../FormulasFlow';
import { FeedScreen } from './FeedScreen';

// The FlatList renders only its first pages under Jest (its window moves on
// native scroll metrics). A stand-in renders every page and reports a swipe
// as the real one does; it shows the page FeedScreen asks for, so a spring
// back is seen. The real pager's scrolling is checked on the simulator.
jest.mock('./FeedPager', () => {
  const { ScrollView, View } = require('react-native');
  return {
    FeedPager: (p: {
      pages: { key: string }[];
      index: number;
      height: number;
      renderPage: (page: { key: string }, i: number) => React.ReactElement;
      onSettle: (i: number) => void;
    }) => (
      <ScrollView
        testID="feed-pager"
        onMomentumScrollEnd={(e: { nativeEvent: { contentOffset: { y: number } } }) =>
          p.onSettle(Math.round(e.nativeEvent.contentOffset.y / p.height))
        }
      >
        <View testID={`pager-at-${p.index}`} />
        {p.pages.map((page, i) => (
          <View key={page.key}>{p.renderPage(page, i)}</View>
        ))}
      </ScrollView>
    ),
  };
});

const NOW = new Date(2026, 10, 19, 10).getTime();
const SEED = 7;
const H = 700;
const W = 390;

const visible = visibleRules(THEMES, '4s', 'mathematiques');
const pool = visible.map(v => v.rule);
const ctx: FeedContext = {
  visible,
  year: '4s',
  section: 'mathematiques',
  log: emptyFormulas(),
  now: NOW,
};
/** The feed this screen starts with (same seed): the engine says which cards come. */
const first: FeedState = startFeed(ctx, SEED);
const newIds = first.cards.flatMap(c => (c.kind === 'new' ? [c.ruleId] : []));
const nameOf = (id: string) => ruleById(id)!.name;

async function open(store: KeyValueStore = memoryStore(), withTeacher = false) {
  const events: FormulaEventDraft[] = [];
  const onList = jest.fn();
  const onCalc = jest.fn();
  await render(
    <FeedScreen
      store={store}
      year="4s"
      section="mathematiques"
      now={() => NOW}
      newSeed={() => SEED}
      {...(withTeacher && { teacher: noTeacher })}
      onEvent={e => events.push(e)}
      onList={onList}
      onCalc={onCalc}
    />,
  );
  await fireEvent(screen.getByTestId('feed-pager-box'), 'layout', {
    nativeEvent: { layout: { x: 0, y: 0, width: W, height: H } },
  });
  return { store, events, onList, onCalc };
}

/** A swipe that settles on page `k` of the pager (the list's own index). */
async function swipeTo(k: number) {
  await fireEvent(screen.getByTestId('feed-pager'), 'momentumScrollEnd', {
    nativeEvent: { contentOffset: { x: 0, y: k * H } },
  });
}

const saved = (store: KeyValueStore): FeedState =>
  JSON.parse(store.getString(FEED_KEY)!) as FeedState;

/** Taps the right answer of a review question on page `index` (the card's index in the batch). */
async function answerRight(index: number, card: ReviewCard) {
  const item: DrillItem = drillItem(ruleById(card.ruleId)!, card.drill, pool, card.seed);
  const page = within(screen.getByTestId(`feed-page-${index}`));
  if (item.kind === 'complete') {
    await fireEvent.press(page.getByTestId(`drill-tile-${item.tiles.findIndex(t => t.right)}`));
  } else if (item.kind === 'true_false') {
    await fireEvent.press(page.getByTestId(item.isTrue ? 'drill-true' : 'drill-false'));
  } else if (item.kind === 'recognise') {
    await fireEvent.press(page.getByTestId(`drill-option-${item.ruleId}`));
  }
}

/** From the first card to the review start: swiped past, without a tap. */
async function toReviewStart() {
  for (let k = 1; k <= newIds.length; k++) {
    await swipeTo(k);
  }
  expect(screen.getByTestId('feed-start')).toBeTruthy();
}

describe('the feed: new formulas', () => {
  it('opens on the first new formula, with the rhythm, the chips and the rail', async () => {
    const { events } = await open();
    const page = within(screen.getByTestId('feed-page-0'));
    expect(page.getByText(nameOf(newIds[0]!))).toBeTruthy();
    expect(page.getByTestId('formula-status-nouvelle')).toBeTruthy();
    expect(screen.getByText('Nouvelles · 1 / 5')).toBeTruthy();
    expect(screen.getByTestId('feed-chip-all')).toHaveProp('accessibilityState', {
      selected: true,
      disabled: false,
    });
    expect(screen.getByText('Rappel 3ème')).toBeTruthy();
    // No teacher given: «Exemple» and «Piège» only.
    expect(page.getByTestId('feed-rail-example')).toBeTruthy();
    expect(page.getByTestId('feed-rail-trap')).toBeTruthy();
    expect(page.queryByTestId('feed-rail-teacher')).toBeNull();
    expect(events).toEqual([{ t: 'formula_view', what: 'feed' }]);
  });

  it('with a teacher, the rail has «TTeClair» too', async () => {
    await open(memoryStore(), true);
    expect(within(screen.getByTestId('feed-page-0')).getByTestId('feed-rail-teacher')).toBeTruthy();
  });

  it('«Je l’apprends» is recorded at once; swiped past counts as seen', async () => {
    const { store, events } = await open();
    await fireEvent.press(within(screen.getByTestId('feed-page-0')).getByTestId('feed-learn'));
    expect(screen.getByTestId('feed-done-seen')).toBeTruthy();
    expect(loadFormulas(store).entries[newIds[0]!]!.answers).toEqual([
      { at: NOW, mode: 'card', kind: 'card', verdict: 'seen' },
    ]);
    expect(events.at(-1)).toEqual({ t: 'formula_card', ruleId: newIds[0], verdict: 'seen' });

    await swipeTo(1);
    await fireEvent.press(within(screen.getByTestId('feed-page-1')).getByTestId('feed-knows'));
    expect(screen.getByText('Prouve-le au rappel : elle passe en premier.')).toBeTruthy();
    await swipeTo(2);
    expect(screen.getByText('Nouvelles · 3 / 5')).toBeTruthy();
    await swipeTo(3);
    const third = loadFormulas(store).entries[newIds[2]!]!;
    expect(third.answers.map(a => a.verdict)).toEqual(['seen']);
    expect(ruleState(third, NOW, true).status).toBe('en_cours');
    expect(saved(store).claimed).toEqual([newIds[1]]);
  });

  it('«Exemple» and «Piège» open a sheet from the rule; it closes', async () => {
    await open();
    await fireEvent.press(within(screen.getByTestId('feed-page-0')).getByTestId('feed-rail-example'));
    expect(screen.getByTestId('feed-sheet-example')).toBeTruthy();
    expect(screen.getByTestId('formula-example')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('feed-sheet-close'));
    expect(screen.queryByTestId('feed-sheet-example')).toBeNull();
    await fireEvent.press(within(screen.getByTestId('feed-page-0')).getByTestId('feed-rail-trap'));
    expect(screen.getByTestId('formula-card-traps')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('feed-sheet-scrim'));
    expect(screen.queryByTestId('feed-sheet-trap')).toBeNull();
  });

  it('«Toutes» opens the list', async () => {
    const { onList } = await open();
    await fireEvent.press(screen.getByTestId('feed-list'));
    expect(onList).toHaveBeenCalledTimes(1);
  });
});

describe('the review gate', () => {
  it('stops under an unanswered question, springs back, then goes on once answered', async () => {
    const { store, events } = await open();
    await toReviewStart();
    const rs = newIds.length;
    await fireEvent.press(screen.getByTestId('feed-start'));
    expect(saved(store).at).toBe(rs + 1);
    expect(within(screen.getByTestId('feed-rhythm')).getByText('Rappel · 1 / 5')).toBeTruthy();
    expect(events.filter(e => e.t === 'formula_check')).toEqual([
      { t: 'formula_check', action: 'start', items: 5 },
    ]);
    // The formulas above are gone; the page under the question is locked.
    expect(screen.queryByTestId('feed-page-0')).toBeNull();
    expect(screen.getByTestId('feed-page-locked')).toBeTruthy();
    expect(screen.getByTestId('pager-at-0')).toBeTruthy();
    await swipeTo(1);
    expect(screen.getByText('Réponds d’abord pour continuer')).toBeTruthy();
    expect(saved(store).at).toBe(rs + 1);
    expect(screen.getByTestId('pager-at-0')).toBeTruthy();

    // The chips wait too.
    await fireEvent.press(screen.getByTestId('feed-chip-reminders'));
    expect(screen.getByText('Finis le rappel d’abord')).toBeTruthy();
    expect(saved(store).filter).toEqual({ kind: 'all' });

    const question = saved(store).cards[rs + 1] as ReviewCard;
    const PROMPT = /^(Complète la formule\.|Cette égalité est-elle vraie \?|Quelle règle pour dériver f \?)$/;
    expect(within(screen.getByTestId(`feed-page-${rs + 1}`)).getByText(PROMPT)).toBeTruthy();
    await answerRight(rs + 1, question);
    const page = within(screen.getByTestId(`feed-page-${rs + 1}`));
    expect(page.getByTestId('drill-feedback')).toBeTruthy();
    // Answered: the question line gives its room to the feedback.
    expect(page.queryByText(PROMPT)).toBeNull();
    expect(loadFormulas(store).entries[question.ruleId]!.answers.at(-1)).toMatchObject({
      mode: 'check',
      kind: question.drill,
      verdict: 'right',
    });
    expect(events.at(-1)).toMatchObject({ t: 'formula_check', action: 'answer', ruleId: question.ruleId, verdict: 'right' });
    await swipeTo(1);
    expect(saved(store).at).toBe(rs + 2);
    expect(within(screen.getByTestId('feed-rhythm')).getByText('Rappel · 2 / 5')).toBeTruthy();
  });

  it('after the review: the end card, then the next batch under it', async () => {
    const { store, events } = await open();
    await toReviewStart();
    await fireEvent.press(screen.getByTestId('feed-start'));
    const rs = newIds.length;
    for (let k = 0; k < 5; k++) {
      const s = saved(store);
      await answerRight(s.at, s.cards[s.at] as ReviewCard);
      await swipeTo(k + 1);
    }
    expect(screen.getByTestId('feed-end-all-right')).toBeTruthy();
    expect(events.at(-1)).toEqual({ t: 'formula_check', action: 'end', items: 5 });
    // The next batch: the rest of 3ème, 5 new ones.
    expect(screen.getByText('5 nouvelles formules')).toBeTruthy();
    expect(screen.getByTestId('feed-end-calc')).toBeTruthy();
    await swipeTo(6);
    const next = saved(store);
    expect(next.batch).toBe(1);
    expect(next.at).toBe(0);
    expect(within(screen.getByTestId('feed-page-0')).getByText(nameOf((next.cards[0] as { ruleId: string }).ruleId))).toBeTruthy();
    expect(rs).toBe(5);
  });

  it('«S’entraîner : Calcule» offers the batch’s rules he can type', async () => {
    const { store, onCalc } = await open();
    await toReviewStart();
    await fireEvent.press(screen.getByTestId('feed-start'));
    for (let k = 0; k < 5; k++) {
      const s = saved(store);
      await answerRight(s.at, s.cards[s.at] as ReviewCard);
      await swipeTo(k + 1);
    }
    await fireEvent.press(screen.getByTestId('feed-end-calc'));
    const ids = onCalc.mock.calls[0]![0] as string[];
    expect(ids.length).toBeGreaterThan(0);
    expect(ids.every(id => newIds.includes(id))).toBe(true);
  });
});

describe('resume («reprendre»)', () => {
  it('opens where he stopped, in the same batch', async () => {
    const store = memoryStore();
    await open(store);
    await swipeTo(1);
    await swipeTo(2);
    await screen.unmount();
    await open(store);
    expect(screen.getByText('Nouvelles · 3 / 5')).toBeTruthy();
    expect(within(screen.getByTestId('feed-page-2')).getByText(nameOf(newIds[2]!))).toBeTruthy();
  });

  it('a chip: a new batch of that chapter', async () => {
    const store = memoryStore();
    await open(store);
    await fireEvent.press(screen.getByTestId('feed-chip-4s-m.fonction-logarithme'));
    const s = saved(store);
    expect(s.filter).toEqual({ kind: 'chapter', chapterId: '4s-m.fonction-logarithme' });
    expect(s.cards[0]).toMatchObject({ kind: 'new', ruleId: 'deriv.ln_u' });
    expect(screen.getByTestId('feed-chip-4s-m.fonction-logarithme')).toHaveProp('accessibilityState', {
      selected: true,
      disabled: false,
    });
  });
});
