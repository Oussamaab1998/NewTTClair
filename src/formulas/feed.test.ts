import type { SectionId, Year } from '../content/curriculum';
import { memoryStore } from '../storage/kv';
import { FormulaCardFields, FormulaCheckFields, FormulaViewFields } from './events';
import {
  ALL,
  FEED_KEY,
  REVIEW_MAX,
  canGoBack,
  canGoNext,
  currentCard,
  feedAnswer,
  feedBack,
  feedChapters,
  feedFilter,
  feedMark,
  feedNext,
  feedProgress,
  inReview,
  loadFeed,
  reviewMisses,
  saveFeed,
  startFeed,
  type FeedCard,
  type FeedContext,
  type FeedFilter,
  type FeedState,
  type FeedStep,
  type Recorded,
  type ReviewCard,
} from './feed';
import {
  addDays,
  dayStart,
  emptyFormulas,
  ruleState,
  type AnswerVerdict,
  type CardVerdict,
} from './log';
import { placeOf } from './session';
import { THEMES } from './themes';
import { visibleRules } from './visible';

const day = (n: number, hour = 10) => new Date(2026, 10, n, hour).getTime();

const THIRD = [
  'deriv.power_x',
  'deriv.sqrt_x',
  'deriv.inv_x',
  'deriv.sum',
  'deriv.scalar',
  'deriv.product',
  'deriv.inv_v',
  'deriv.quotient',
  'deriv.power_u',
];
const BAC = ['deriv.sqrt_u', 'deriv.exp_u', 'deriv.ln_u'];

/**
 * One student scrolling the feed: the state and the log move together, like
 * the screen. The engine's tests use decision 8's rules (his year and the
 * year before, `merged = false`): fixed sets with and without reminders. The
 * app's merged view has its own tests at the end.
 */
class Student {
  state: FeedState;
  ctx: FeedContext;
  recorded: Recorded[] = [];

  constructor(
    readonly year: Year,
    readonly section: SectionId | null,
    seed = 1,
    filter: FeedFilter = ALL,
    merged = false,
  ) {
    this.ctx = {
      visible: visibleRules(THEMES, year, section, merged),
      year,
      section,
      log: emptyFormulas(),
      now: day(1),
    };
    this.state = startFeed(this.ctx, seed, filter);
  }

  private apply(step: FeedStep): this {
    this.state = step.state;
    this.ctx = { ...this.ctx, log: step.log };
    this.recorded.push(...step.recorded);
    return this;
  }

  card = (): FeedCard => currentCard(this.state);
  kinds = (): FeedCard['kind'][] => this.state.cards.map(c => c.kind);
  news = (): string[] =>
    this.state.cards.flatMap(c => (c.kind === 'new' ? [c.ruleId] : []));
  review = (): ReviewCard[] =>
    this.state.cards.filter((c): c is ReviewCard => c.kind === 'review');

  next = () => this.apply(feedNext(this.state, this.ctx));
  mark = (done: CardVerdict) => this.apply(feedMark(this.state, this.ctx, done));
  answer = (verdict: AnswerVerdict, trapId?: string) =>
    this.apply(feedAnswer(this.state, this.ctx, verdict, trapId));
  on = (n: number, hour = 10) => {
    this.ctx = { ...this.ctx, now: day(n, hour) };
    return this;
  };

  /** Through the new cards to the review start (a tap from `choose`, else swiped past). */
  passNew(choose: (id: string) => CardVerdict | null = () => null): this {
    while (this.card().kind === 'new') {
      const card = this.card() as Extract<FeedCard, { kind: 'new' }>;
      const done = choose(card.ruleId);
      if (done) {
        this.mark(done);
      }
      this.next();
    }
    return this;
  }

  /** From here to the end of the review, answering each formula with `verdict`. */
  answerAll(verdict: (id: string) => AnswerVerdict = () => 'right'): this {
    while (this.card().kind !== 'reviewEnd') {
      const card = this.card();
      if (card.kind === 'review') {
        this.answer(verdict(card.ruleId));
      }
      this.next();
    }
    return this;
  }

  /** A whole batch: the new cards swiped past, every answer right, on to the next batch. */
  batch(verdict?: (id: string) => AnswerVerdict): this {
    return this.passNew().answerAll(verdict).next();
  }

  stateOf = (id: string) =>
    ruleState(
      this.ctx.log.entries[id],
      this.ctx.now,
      this.ctx.visible.find(v => v.rule.id === id)!.reminder,
    );
}

const ordered = (s: Student, ids: readonly string[]) =>
  ids.map(id => placeOf(THEMES[0]!.rules.find(r => r.id === id)!, s.year, s.section)!.order);

describe('the rhythm: 5 new formulas, then their review', () => {
  it('a new Bac student: his 3 Bac rules in textbook order, then 2 of 3ème, then the review', () => {
    const s = new Student('4s', 'mathematiques');
    expect(s.kinds()).toEqual([
      'new', 'new', 'new', 'new', 'new',
      'reviewStart',
      'review', 'review', 'review', 'review', 'review',
      'reviewEnd',
    ]);
    const news = s.news();
    expect(news.slice(0, 3).sort()).toEqual([...BAC].sort());
    const own = ordered(s, news.slice(0, 3));
    expect(own).toEqual([...own].sort((a, b) => a - b));
    // The 3ème chapter's rules in the theme file's order.
    expect(news.slice(3)).toEqual(['deriv.power_x', 'deriv.sqrt_x']);
    expect(
      s.state.cards.flatMap(c => (c.kind === 'new' ? [c.reminder] : [])),
    ).toEqual([false, false, false, true, true]);

    const review = s.review();
    expect(s.state.cards[5]).toEqual({ kind: 'reviewStart', size: 5 });
    expect(review.map(c => c.ruleId).sort()).toEqual([...news].sort());
    expect(review.every(c => c.reason === 'new' && c.counts === 'check' && !c.claimed)).toBe(true);
    expect(review.every(c => c.drill !== ('calc' as string))).toBe(true);
  });

  it('then the rest of the year before, 5 at a time, until all are seen', () => {
    const s = new Student('4s', 'mathematiques').batch();
    expect(s.news()).toEqual(THIRD.slice(2, 7));
    expect(s.state.batch).toBe(1);
    s.batch();
    expect(s.news()).toEqual(THIRD.slice(7));
  });

  it('a 3ème student: his own rules only (2ème has no derivatives)', () => {
    const s = new Student('3s', 'mathematiques');
    expect(s.news()).toEqual(THIRD.slice(0, 5));
    expect(s.state.cards.every(c => c.kind !== 'new' || !c.reminder)).toBe(true);
    expect(s.batch().news()).toEqual(THIRD.slice(5));
  });

  it('the top bar counts the new cards, then the review', () => {
    const s = new Student('3s', 'mathematiques');
    expect(feedProgress(s.state)).toEqual({ phase: 'new', n: 1, of: 5 });
    s.next().next();
    expect(feedProgress(s.state)).toEqual({ phase: 'new', n: 3, of: 5 });
    s.passNew();
    expect(feedProgress(s.state)).toBeNull();
    s.next();
    expect(feedProgress(s.state)).toEqual({ phase: 'review', n: 1, of: 5 });
  });
});

describe('what a new card records', () => {
  it('swiped past is «vue»: En cours, due the next day', () => {
    const s = new Student('3s', 'mathematiques').next();
    expect(s.recorded).toEqual([
      {
        ruleId: 'deriv.power_x',
        answer: { at: day(1), mode: 'card', kind: 'card', verdict: 'seen' },
      },
    ]);
    expect(s.stateOf('deriv.power_x')).toEqual({ status: 'en_cours', due: addDays(day(1), 1) });
  });

  it('a tap records once; changing it records the change', () => {
    const s = new Student('3s', 'mathematiques').mark('seen').mark('seen').mark('knows');
    expect(s.recorded.map(r => r.answer.verdict)).toEqual(['seen', 'knows']);
    s.next();
    expect(s.recorded).toHaveLength(2);
    expect(s.state.claimed).toEqual(['deriv.power_x']);
  });
});

describe('the review gate', () => {
  it('does not go past an unanswered review card', () => {
    const s = new Student('3s', 'mathematiques').passNew().next();
    expect(s.card().kind).toBe('review');
    expect(canGoNext(s.state)).toBe(false);
    const held = s.state;
    s.next();
    expect(s.state).toBe(held);
    s.answer('wrong');
    expect(canGoNext(s.state)).toBe(true);
    // Once only.
    s.answer('right');
    expect(s.review()[0]!.verdict).toBe('wrong');
  });

  it('once the review has started, no scrolling back up to the formulas', () => {
    const s = new Student('3s', 'mathematiques').next().next();
    expect(canGoBack(s.state)).toBe(true);
    expect(feedBack(s.state).at).toBe(1);
    s.passNew();
    expect(s.card().kind).toBe('reviewStart');
    expect(canGoBack(s.state)).toBe(true);
    s.next();
    expect(canGoBack(s.state)).toBe(false);
    expect(feedBack(s.state)).toBe(s.state);
    s.answer('right').next();
    expect(feedBack(s.state).at).toBe(s.state.at - 1);
  });

  it('the chips wait until the review is done', () => {
    const s = new Student('4s', 'mathematiques').passNew().next();
    expect(inReview(s.state)).toBe(true);
    expect(feedFilter(s.state, s.ctx, { kind: 'reminders' })).toBe(s.state);
    s.answerAll();
    expect(inReview(s.state)).toBe(false);
    expect(feedFilter(s.state, s.ctx, { kind: 'reminders' })).not.toBe(s.state);
  });

  it('nothing for his class: one «empty» card, and the feed stays', () => {
    const s = new Student('1s', null);
    expect(s.kinds()).toEqual(['empty']);
    expect(canGoNext(s.state)).toBe(false);
    const held = s.state;
    expect(s.next().state).toBe(held);
  });
});

describe('what the review records', () => {
  it('the 5 just seen are checks: right today is the 3-day step, never Retenue on one day', () => {
    const s = new Student('3s', 'mathematiques').passNew().answerAll();
    const id = THIRD[0]!;
    expect(s.recorded.filter(r => r.ruleId === id).map(r => r.answer.mode)).toEqual([
      'card',
      'check',
    ]);
    expect(s.stateOf(id)).toEqual({ status: 'en_cours', due: addDays(day(1), 3) });
  });

  it('a trap is recorded with its name', () => {
    const s = new Student('3s', 'mathematiques').passNew().next();
    s.answer('trap', 'order_swapped');
    expect(s.recorded.at(-1)!.answer).toMatchObject({ mode: 'check', verdict: 'trap', trapId: 'order_swapped' });
    expect(s.review()[0]).toMatchObject({ verdict: 'trap', trapId: 'order_swapped' });
  });

  it('a miss comes back in the next review, as training (it is due tomorrow)', () => {
    const s = new Student('3s', 'mathematiques').passNew();
    const missed = s.review()[1]!.ruleId;
    s.answerAll(id => (id === missed ? 'wrong' : 'right'));
    expect(reviewMisses(s.state)).toEqual([missed]);
    expect(s.stateOf(missed)).toEqual({ status: 'en_cours', due: addDays(day(1), 1) });

    s.next();
    const again = s.review().find(c => c.ruleId === missed)!;
    expect(again).toMatchObject({ reason: 'carry', counts: 'drill' });
    expect(s.review()).toHaveLength(4 + 1);
    s.passNew().answerAll();
    expect(s.stateOf(missed)).toEqual({ status: 'en_cours', due: addDays(day(1), 1) });
    // Right this time: it is not carried a third time.
    s.next();
    expect(s.state.carry).toEqual([]);
    expect(s.review().some(c => c.reason === 'carry')).toBe(false);
  });

  it('«Je la connais»: asked first; the claim alone is only En cours', () => {
    const s = new Student('3s', 'mathematiques');
    const claimed = [THIRD[2]!, THIRD[4]!];
    s.passNew(id => (claimed.includes(id) ? 'knows' : 'seen'));
    expect(s.stateOf(THIRD[2]!)).toEqual({ status: 'en_cours', due: addDays(day(1), 1) });
    const first = s.review().slice(0, 2);
    expect(first.map(c => c.ruleId).sort()).toEqual([...claimed].sort());
    expect(first.every(c => c.claimed)).toBe(true);
    expect(s.review().slice(2).some(c => c.claimed)).toBe(false);
    s.answerAll();
    expect(s.state.claimed).toEqual([]);
    expect(s.stateOf(THIRD[2]!)).toEqual({ status: 'en_cours', due: addDays(day(1), 3) });
  });

  it('a claim taken back is not asked first', () => {
    const s = new Student('3s', 'mathematiques').mark('knows').mark('seen');
    expect(s.state.claimed).toEqual([]);
    expect(s.review().some(c => c.claimed)).toBe(false);
  });
});

describe('older formulas that are due', () => {
  it('up to 2 join a batch review on the day they are due, as checks', () => {
    const s = new Student('4s', 'mathematiques').passNew().answerAll();
    // Right on day 1: due on day 4.
    s.on(4).next();
    const review = s.review();
    expect(review.filter(c => c.reason === 'new')).toHaveLength(5);
    const due = review.filter(c => c.reason === 'due');
    expect(due).toHaveLength(2);
    expect(due.every(c => c.counts === 'check')).toBe(true);
    // His own year first on the same due day (dueRules).
    expect(due.every(c => BAC.includes(c.ruleId))).toBe(true);
  });

  it('not before their day', () => {
    const s = new Student('4s', 'mathematiques').passNew().answerAll().on(3).next();
    expect(s.review().every(c => c.reason === 'new')).toBe(true);
  });
});

describe('when nothing new is left', () => {
  it('reviews only: «bankDone» once, then rounds of 5, the longest unseen first, as training', () => {
    const s = new Student('3s', 'mathematiques').batch();
    const firstFive = THIRD.slice(0, 5);
    s.on(2).passNew().answerAll().next();
    expect(s.state.reviewOnly).toBe(true);
    expect(s.kinds()).toEqual([
      'bankDone',
      'reviewStart',
      'review', 'review', 'review', 'review', 'review',
      'reviewEnd',
    ]);
    // Right on day 1 (due day 4): not due on day 2, so filler, seen longest ago first.
    const review = s.review();
    expect(review.map(c => c.ruleId).sort()).toEqual([...firstFive].sort());
    expect(review.every(c => c.reason === 'fill' && c.counts === 'drill')).toBe(true);
    s.on(2, 18).next().answerAll();
    // Scrolling on does not make it Retenue before its day.
    expect(s.stateOf(firstFive[0]!)).toEqual({ status: 'en_cours', due: addDays(day(1), 3) });

    // The next round: no «bankDone» again; the 4 answered at 10:00 before the 5 answered at 18:00.
    s.next();
    expect(s.kinds()[0]).toBe('reviewStart');
    const ids = s.review().map(c => c.ruleId);
    expect(ids.slice(0, 4).sort()).toEqual(THIRD.slice(5).sort());
    expect(firstFive).toContain(ids[4]);
  });

  it('on their day, the due ones first, and they count', () => {
    const s = new Student('3s', 'mathematiques').batch().batch().on(4);
    // The batch was built on day 1; the next one sees day 4.
    s.passNew().answerAll().next();
    const due = s.review().filter(c => c.reason === 'due');
    expect(due.length).toBeGreaterThan(0);
    expect(due.every(c => c.counts === 'check')).toBe(true);
    expect(s.review().slice(0, due.length)).toEqual(due);
  });
});

describe('the chips', () => {
  it('list his chapters with formulas in textbook order, then the year before', () => {
    const s = new Student('4s', 'mathematiques');
    const chips = feedChapters(s.ctx);
    expect(chips.map(c => [c.chapter.id, c.reminder])).toEqual([
      ...chips.filter(c => !c.reminder).map(c => [c.chapter.id, false]),
      ['3s-m.fonction-derivee', true],
    ]);
    expect(chips.filter(c => !c.reminder).map(c => c.chapter.id).sort()).toEqual(
      ['4s-m.derivabilite', '4s-m.fonction-exponentielle', '4s-m.fonction-logarithme'].sort(),
    );
  });

  it('a chapter: its formulas only, then reviews of that chapter', () => {
    const s = new Student('4s', 'mathematiques', 1, {
      kind: 'chapter',
      chapterId: '4s-m.fonction-logarithme',
    });
    expect(s.news()).toEqual(['deriv.ln_u']);
    expect(s.review().map(c => c.ruleId)).toEqual(['deriv.ln_u']);
    s.batch();
    expect(s.kinds()).toEqual(['bankDone', 'reviewStart', 'review', 'reviewEnd']);
    expect(s.review().map(c => c.ruleId)).toEqual(['deriv.ln_u']);
  });

  it('«Rappels»: the year before only', () => {
    const s = new Student('4s', 'mathematiques', 1, { kind: 'reminders' });
    expect(s.news()).toEqual(THIRD.slice(0, 5));
  });

  it('a chip before the review: what he saw goes into the next review, as checks', () => {
    const s = new Student('4s', 'mathematiques').next().next();
    const saw = s.news().slice(0, 2);
    s.state = feedFilter(s.state, s.ctx, { kind: 'reminders' });
    expect(s.news()).toEqual(THIRD.slice(0, 5));
    const carried = s.review().filter(c => c.reason === 'carry');
    expect(carried.map(c => c.ruleId).sort()).toEqual([...saw].sort());
    expect(carried.every(c => c.counts === 'check')).toBe(true);
    // The same chip again changes nothing.
    expect(feedFilter(s.state, s.ctx, { kind: 'reminders' })).toBe(s.state);
  });
});

describe('the same seed, the same feed', () => {
  it('is deterministic, and the seed changes the review order', () => {
    const ctx = new Student('3s', 'mathematiques').ctx;
    expect(startFeed(ctx, 7)).toEqual(startFeed(ctx, 7));
    const orders = new Set(
      Array.from({ length: 10 }, (_, seed) =>
        startFeed(ctx, seed)
          .cards.flatMap(c => (c.kind === 'review' ? [c.ruleId] : []))
          .join(),
      ),
    );
    expect(orders.size).toBeGreaterThan(1);
  });
});

describe('resume («reprendre»)', () => {
  it('continues the same batch, at the same card', () => {
    const store = memoryStore();
    const s = new Student('4s', 'mathematiques').next().next().mark('knows');
    saveFeed(store, s.state);
    expect(loadFeed(store, s.ctx, 99)).toEqual(s.state);
  });

  it('nothing saved, or unreadable: a fresh feed', () => {
    const store = memoryStore();
    const s = new Student('4s', 'mathematiques', 5);
    expect(loadFeed(store, s.ctx, 5)).toEqual(s.state);
    store.set(FEED_KEY, '{"v":1,"cards":[]}');
    expect(loadFeed(store, s.ctx, 5)).toEqual(s.state);
    store.set(FEED_KEY, 'not json');
    expect(loadFeed(store, s.ctx, 5)).toEqual(s.state);
  });

  it('his class changed: the batch is dropped, what he saw and still sees comes back', () => {
    const store = memoryStore();
    const bac = new Student('4s', 'mathematiques').passNew();
    saveFeed(store, bac.state);
    const third = new Student('3s', 'mathematiques');
    const ctx = { ...third.ctx, log: bac.ctx.log };
    const resumed = loadFeed(store, ctx, 1);
    expect(resumed.batch).toBe(bac.state.batch + 1);
    expect(resumed.cards.flatMap(c => (c.kind === 'new' ? [c.ruleId] : []))).toEqual(
      THIRD.slice(2, 7),
    );
    const carried = resumed.cards.filter(
      (c): c is ReviewCard => c.kind === 'review' && c.reason === 'carry',
    );
    expect(carried.map(c => c.ruleId).sort()).toEqual(['deriv.power_x', 'deriv.sqrt_x']);
  });

  it('a chip for a chapter he no longer has goes back to «Tout mon programme»', () => {
    const store = memoryStore();
    const bac = new Student('4s', 'mathematiques', 1, {
      kind: 'chapter',
      chapterId: '4s-m.fonction-logarithme',
    });
    saveFeed(store, bac.state);
    const resumed = loadFeed(store, new Student('3s', 'mathematiques').ctx, 1);
    expect(resumed.filter).toEqual(ALL);
    expect(currentCard(resumed)).toMatchObject({ kind: 'new', ruleId: THIRD[0] });
  });
});

describe('the feed events', () => {
  it('a card tap, the feed view, and a review of up to 10', () => {
    expect(FormulaCardFields.safeParse({ t: 'formula_card', ruleId: 'deriv.sum', verdict: 'knows' }).success).toBe(true);
    expect(FormulaCardFields.safeParse({ t: 'formula_card', ruleId: 'deriv.sum', verdict: 'right' }).success).toBe(false);
    expect(FormulaViewFields.safeParse({ t: 'formula_view', what: 'feed' }).success).toBe(true);
    expect(REVIEW_MAX).toBe(10);
    expect(FormulaCheckFields.safeParse({ t: 'formula_check', action: 'start', items: 10 }).success).toBe(true);
    expect(FormulaCheckFields.safeParse({ t: 'formula_check', action: 'start', items: 11 }).success).toBe(false);
  });
});

it('days are his local days', () => {
  expect(dayStart(day(1, 23))).toBe(dayStart(day(1, 1)));
});

describe('merged, for now (owner, 2026-11-19): every year and section sees every formula', () => {
  it('a 3ème student: his 9 first, then the 3 Bac ones, which are not reminders', () => {
    const s = new Student('3s', 'mathematiques', 1, ALL, true);
    expect(s.ctx.visible).toHaveLength(12);
    expect(s.news()).toEqual(THIRD.slice(0, 5));
    s.batch();
    expect(s.news().slice(0, 4)).toEqual(THIRD.slice(5));
    expect(BAC).toContain(s.news()[4]);
    expect(s.state.cards.every(c => c.kind !== 'new' || !c.reminder)).toBe(true);
    // Bac formulas wait until he meets them (not due at once like a reminder).
    expect(s.stateOf('deriv.ln_u')).toEqual({ status: 'nouvelle', due: null });
  });

  it('a 1ère student: all 12, 3ème first, none a reminder; the chips say the year', () => {
    const s = new Student('1s', null, 1, ALL, true);
    expect(s.ctx.visible).toHaveLength(12);
    expect(s.ctx.visible.every(v => !v.reminder)).toBe(true);
    expect(s.news()).toEqual(THIRD.slice(0, 5));
    const chips = feedChapters(s.ctx);
    expect(chips.map(c => c.year)).toEqual(['3s', '4s', '4s', '4s']);
    expect(chips.every(c => !c.reminder)).toBe(true);
  });

  it('a Bac student: the same as before (his 3, then the 9 of 3ème as reminders)', () => {
    const merged = new Student('4s', 'sciences-experimentales', 1, ALL, true);
    const before = new Student('4s', 'sciences-experimentales', 1, ALL, false);
    expect(merged.state).toEqual(before.state);
  });
});
