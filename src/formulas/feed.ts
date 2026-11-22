/**
 * The «Formules» feed (docs/FORMULAS_FEED_PLAN.md, F4), kept pure: from the
 * record, his rules (decision 8) and the chip filter, the cards of the batch
 * he is in, and what each tap records. The screen (F5) draws one card at a
 * time and calls these; it saves the log and the feed they return.
 *
 * A batch: up to 5 new formulas (never answered), his year's in textbook
 * order with 1 of the year before, then a review: those 5 shuffled, what he
 * missed in the last review, and up to 2 older formulas that are due. The
 * review cannot be skipped: the feed does not go past an unanswered review
 * card, he cannot scroll back up to the formulas once it has started, and the
 * chips wait until it is done. When nothing new is left for the filter, each
 * batch is a review of 5: misses, then due, then those seen longest ago.
 *
 * What counts (the status rules of log.ts are unchanged):
 * - a new card is a `card` answer: `seen` («Je l’apprends», or swiped past)
 *   or `knows` («Je la connais»), so the formula is En cours, due the next
 *   day; a claimed formula is asked first in the review, and the claim alone
 *   never makes it Retenue;
 * - a review answer is a check (like the Vérif rapide) when the formula is
 *   due or has never been checked: the 5 just seen, the due ones. Asking
 *   again what he missed today, or a formula not yet due to fill a round, is
 *   training (`drill`): scrolling on can never make a formula Retenue before
 *   its day.
 */
import { z } from 'zod';

import { chapterById, type Chapter, type SectionId, type Year } from '../content/curriculum';
import { rng } from '../engine/expression/equivalence';
import type { KeyValueStore } from '../storage/kv';
import { dueRules } from './check';
import { kindsFor } from './drills/drills';
import {
  ANSWER_VERDICTS,
  CARD_VERDICTS,
  isDue,
  noteAnswer,
  ruleState,
  type AnswerVerdict,
  type CardVerdict,
  type FormulaAnswer,
  type FormulaLog,
} from './log';
import { placeOf } from './session';
import type { VisibleRule } from './visible';

export const FEED_KEY = 'formulas.feed.v1';
/** New formulas per batch, and how many of them are of the year before. */
export const NEW_PER_BATCH = 5;
export const REMINDERS_PER_BATCH = 1;
/** Older due formulas added to a batch's review, while it stays under REVIEW_ROOM. */
export const OLDER_MAX = 2;
export const REVIEW_ROOM = 7;
/** Misses asked again in one review; the others wait for the next one. */
export const CARRY_MAX = 5;
/** A review when nothing new is left. */
export const REVIEW_ONLY_SIZE = 5;
/** The longest review: 5 just seen and 5 misses. */
export const REVIEW_MAX = NEW_PER_BATCH + CARRY_MAX;

const Id = z.string().min(1);

const FilterSchema = z.discriminatedUnion('kind', [
  /** «Tout mon programme». */
  z.object({ kind: z.literal('all') }),
  z.object({ kind: z.literal('chapter'), chapterId: Id }),
  /** «Rappels»: the year before only. */
  z.object({ kind: z.literal('reminders') }),
]);
export type FeedFilter = z.infer<typeof FilterSchema>;
export const ALL: FeedFilter = { kind: 'all' };

export const REVIEW_DRILLS = ['complete', 'true_false', 'recognise'] as const;
export type ReviewDrill = (typeof REVIEW_DRILLS)[number];
/** Why a formula is in the review: just seen, missed before, due, or to fill a round. */
export const REVIEW_REASONS = ['new', 'carry', 'due', 'fill'] as const;
export type ReviewReason = (typeof REVIEW_REASONS)[number];

const CardSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('new'),
    ruleId: Id,
    reminder: z.boolean(),
    done: z.enum(CARD_VERDICTS).nullable(),
  }),
  z.object({ kind: z.literal('reviewStart'), size: z.number().int().min(1) }),
  z.object({
    kind: z.literal('review'),
    ruleId: Id,
    drill: z.enum(REVIEW_DRILLS),
    seed: z.number().int(),
    reason: z.enum(REVIEW_REASONS),
    /** How the answer is recorded (see the top of this file). */
    counts: z.enum(['check', 'drill']),
    /** He said «Je la connais»: asked first. */
    claimed: z.boolean(),
    verdict: z.enum(ANSWER_VERDICTS).nullable(),
    trapId: Id.optional(),
  }),
  z.object({ kind: z.literal('reviewEnd') }),
  /** Nothing new is left for this filter: reviews from now on. */
  z.object({ kind: z.literal('bankDone') }),
  /** No formula for his class and this filter. */
  z.object({ kind: z.literal('empty') }),
]);
export type FeedCard = z.infer<typeof CardSchema>;
export type ReviewCard = Extract<FeedCard, { kind: 'review' }>;

const FeedStateSchema = z
  .object({
    v: z.literal(1),
    seed: z.number().int(),
    /** Batches built so far (each one draws with its own seed). */
    batch: z.number().int().min(0),
    filter: FilterSchema,
    /** This batch is a review only: nothing new was left. */
    reviewOnly: z.boolean(),
    cards: z.array(CardSchema).min(1),
    at: z.number().int().min(0),
    /** Claimed with «Je la connais», not yet asked. */
    claimed: z.array(Id),
    /** To ask in the next review (missed, or not reviewed when the filter changed). */
    carry: z.array(Id),
  })
  .refine(s => s.at < s.cards.length, { message: 'at is past the last card' });
export type FeedState = z.infer<typeof FeedStateSchema>;

export interface FeedContext {
  /** His rules (visibleRules), every chapter: the filter is applied here. */
  visible: readonly VisibleRule[];
  year: Year;
  section: SectionId | null;
  log: FormulaLog;
  now: number;
}

export interface Recorded {
  ruleId: string;
  answer: FormulaAnswer;
}

/** What a tap gives: the feed, the log with the new answers, and those answers (for events). */
export interface FeedStep {
  state: FeedState;
  log: FormulaLog;
  recorded: Recorded[];
}

const unique = (ids: readonly string[]): string[] => [...new Set(ids)];

const seen = (log: FormulaLog, id: string): boolean =>
  (log.entries[id]?.answers.length ?? 0) > 0;

function matches(v: VisibleRule, filter: FeedFilter): boolean {
  switch (filter.kind) {
    case 'all':
      return true;
    case 'chapter':
      return v.rule.chapters.includes(filter.chapterId);
    case 'reminders':
      return v.reminder;
  }
}

/** His rules in textbook order: year by year, chapter by chapter, then the theme file's order. */
function inTextbookOrder(ctx: FeedContext): VisibleRule[] {
  return ctx.visible
    .map((v, index) => ({
      v,
      index,
      rank: placeOf(v.rule, ctx.year, ctx.section)?.rank ?? Number.MAX_SAFE_INTEGER,
    }))
    .sort((a, b) => a.rank - b.rank || a.index - b.index)
    .map(x => x.v);
}

/** The next new formulas: his year's first, with REMINDERS_PER_BATCH of the year before. */
function pickNew(ctx: FeedContext, filter: FeedFilter): VisibleRule[] {
  const fresh = inTextbookOrder(ctx).filter(
    v => matches(v, filter) && !seen(ctx.log, v.rule.id),
  );
  const before = fresh.filter(v => v.reminder);
  const own = fresh
    .filter(v => !v.reminder)
    .slice(0, NEW_PER_BATCH - Math.min(REMINDERS_PER_BATCH, before.length));
  return [...own, ...before.slice(0, NEW_PER_BATCH - own.length)];
}

function shuffled<T>(xs: readonly T[], r: () => number): T[] {
  const out = [...xs];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

const batchSeed = (seed: number, batch: number): number =>
  (seed + 7919 * (batch + 1)) % 2 ** 32;

/** Claimed formulas first, the rest in their order. */
function orderReview(cards: readonly FeedCard[], claimed: readonly string[]): FeedCard[] {
  const marked = cards.map(c =>
    c.kind === 'review' ? { ...c, claimed: claimed.includes(c.ruleId) } : c,
  );
  const review = marked.filter((c): c is ReviewCard => c.kind === 'review');
  const sorted = [...review.filter(c => c.claimed), ...review.filter(c => !c.claimed)];
  let k = 0;
  return marked.map(c => (c.kind === 'review' ? sorted[k++]! : c));
}

interface Base {
  seed: number;
  batch: number;
  filter: FeedFilter;
  claimed: readonly string[];
  carry: readonly string[];
}

function makeBatch(base: Base, ctx: FeedContext, wasReviewOnly: boolean): FeedState {
  const r = rng(batchSeed(base.seed, base.batch));
  const byId = new Map(ctx.visible.map(v => [v.rule.id, v]));
  const pool = ctx.visible.map(v => v.rule);
  const carryAll = unique(base.carry.filter(id => byId.has(id)));
  const claimed = unique(base.claimed.filter(id => byId.has(id)));
  const carry = carryAll.slice(0, CARRY_MAX);
  const inFilter = ctx.visible.filter(v => matches(v, base.filter));
  const news = pickNew(ctx, base.filter);
  const reviewOnly = news.length === 0;

  const taken = new Set([...news.map(v => v.rule.id), ...carry]);
  const due = dueRules(ctx.log, inFilter, ctx.now)
    .map(d => d.rule.id)
    .filter(id => seen(ctx.log, id) && !taken.has(id));
  let picks: { id: string; reason: ReviewReason }[];
  if (!reviewOnly) {
    const room = Math.max(0, Math.min(OLDER_MAX, REVIEW_ROOM - news.length - carry.length));
    picks = [
      ...shuffled(news, r).map(v => ({ id: v.rule.id, reason: 'new' as const })),
      ...carry.map(id => ({ id, reason: 'carry' as const })),
      ...due.slice(0, room).map(id => ({ id, reason: 'due' as const })),
    ];
  } else {
    const dueTake = due.slice(0, Math.max(0, REVIEW_ONLY_SIZE - carry.length));
    const asked = new Set([...carry, ...dueTake]);
    const last = (id: string) => Math.max(...ctx.log.entries[id]!.answers.map(a => a.at));
    const fill = inFilter
      .map(v => v.rule.id)
      .filter(id => seen(ctx.log, id) && !asked.has(id))
      .sort((a, b) => last(a) - last(b) || a.localeCompare(b));
    picks = [
      ...carry.map(id => ({ id, reason: 'carry' as const })),
      ...dueTake.map(id => ({ id, reason: 'due' as const })),
      ...fill.map(id => ({ id, reason: 'fill' as const })),
    ].slice(0, REVIEW_ONLY_SIZE);
  }

  const review = picks.map(({ id, reason }): ReviewCard => {
    const v = byId.get(id)!;
    const drills = kindsFor(v.rule, pool).filter((k): k is ReviewDrill => k !== 'calc');
    const drill = drills[Math.floor(r() * drills.length)]!;
    const cardSeed = Math.floor(r() * 2 ** 31);
    const entry = ctx.log.entries[id];
    const checked = entry?.answers.some(a => a.mode === 'check') ?? false;
    const counts =
      reason === 'new' || !checked || isDue(ruleState(entry, ctx.now, v.reminder), ctx.now)
        ? 'check'
        : 'drill';
    return { kind: 'review', ruleId: id, drill, seed: cardSeed, reason, counts, claimed: false, verdict: null };
  });

  const cards: FeedCard[] =
    review.length === 0
      ? [{ kind: 'empty' }]
      : orderReview(
          [
            ...news.map((v): FeedCard => ({
              kind: 'new',
              ruleId: v.rule.id,
              reminder: v.reminder,
              done: null,
            })),
            ...(reviewOnly && !wasReviewOnly ? [{ kind: 'bankDone' as const }] : []),
            { kind: 'reviewStart', size: review.length },
            ...review,
            { kind: 'reviewEnd' },
          ],
          claimed,
        );
  return {
    v: 1,
    seed: base.seed,
    batch: base.batch,
    filter: base.filter,
    reviewOnly,
    cards,
    at: 0,
    claimed,
    carry: carryAll.slice(CARRY_MAX),
  };
}

/** A fresh feed (no saved one, or a reset). */
export function startFeed(ctx: FeedContext, seed: number, filter: FeedFilter = ALL): FeedState {
  return makeBatch({ seed, batch: 0, filter, claimed: [], carry: [] }, ctx, false);
}

export const currentCard = (state: FeedState): FeedCard => state.cards[state.at]!;

const reviewStartAt = (state: FeedState): number =>
  state.cards.findIndex(c => c.kind === 'reviewStart');

/** The first card he can scroll back to: once the review has started, not the formulas. */
export function feedFloor(state: FeedState): number {
  const rs = reviewStartAt(state);
  return rs >= 0 && state.at > rs ? rs + 1 : 0;
}

/** The last card he can reach from here: the first unanswered review card from him on, else the last. */
export function feedReach(state: FeedState): number {
  const gate = state.cards.findIndex(
    (c, i) => i >= state.at && c.kind === 'review' && c.verdict === null,
  );
  return gate >= 0 ? gate : state.cards.length - 1;
}

/** The review gate: not past an unanswered review card (and nothing past «empty»). */
export function canGoNext(state: FeedState): boolean {
  const card = currentCard(state);
  return card.kind === 'review' ? card.verdict !== null : card.kind !== 'empty';
}

export const canGoBack = (state: FeedState): boolean => state.at > feedFloor(state);

/** In a review not finished yet: the chips wait. */
export function inReview(state: FeedState): boolean {
  const rs = reviewStartAt(state);
  return (
    rs >= 0 &&
    state.at > rs &&
    state.cards.some(c => c.kind === 'review' && c.verdict === null)
  );
}

/**
 * What this batch still owes the next review: what he missed, and what he
 * saw but was not asked yet (the filter changed, or the class did).
 */
function leftover(state: FeedState): string[] {
  const seenHere = new Set(
    state.cards.flatMap(c => (c.kind === 'new' && c.done !== null ? [c.ruleId] : [])),
  );
  return state.cards.flatMap(c => {
    if (c.kind !== 'review') {
      return [];
    }
    if (c.verdict !== null) {
      return c.verdict === 'right' ? [] : [c.ruleId];
    }
    const owed = c.reason === 'carry' || (c.reason === 'new' && seenHere.has(c.ruleId));
    return owed ? [c.ruleId] : [];
  });
}

/** The formulas missed in this batch's review (the end card says they come back). */
export const reviewMisses = (state: FeedState): string[] =>
  state.cards.flatMap(c =>
    c.kind === 'review' && c.verdict !== null && c.verdict !== 'right' ? [c.ruleId] : [],
  );

/** «Nouvelles · 3 / 5» or «Révision · 2 / 6» for the top bar (null on the other cards). */
export function feedProgress(
  state: FeedState,
): { phase: 'new' | 'review'; n: number; of: number } | null {
  const card = currentCard(state);
  if (card.kind !== 'new' && card.kind !== 'review') {
    return null;
  }
  const same = state.cards
    .map((c, i) => [c, i] as const)
    .filter(([c]) => c.kind === card.kind);
  return {
    phase: card.kind,
    n: same.findIndex(([, i]) => i === state.at) + 1,
    of: same.length,
  };
}

const unchanged = (state: FeedState, ctx: FeedContext): FeedStep => ({
  state,
  log: ctx.log,
  recorded: [],
});

/** «Je l’apprends» (`seen`) or «Je la connais» (`knows`) on the new card he is on. */
export function feedMark(state: FeedState, ctx: FeedContext, done: CardVerdict): FeedStep {
  const card = currentCard(state);
  if (card.kind !== 'new' || card.done === done) {
    return unchanged(state, ctx);
  }
  const claimed =
    done === 'knows'
      ? unique([...state.claimed, card.ruleId])
      : state.claimed.filter(id => id !== card.ruleId);
  const cards = state.cards.map((c, i) => (i === state.at ? { ...card, done } : c));
  const answer: FormulaAnswer = { at: ctx.now, mode: 'card', kind: 'card', verdict: done };
  return {
    state: { ...state, cards: orderReview(cards, claimed), claimed },
    log: noteAnswer(ctx.log, card.ruleId, answer),
    recorded: [{ ruleId: card.ruleId, answer }],
  };
}

/** His answer on the review card he is on (once). */
export function feedAnswer(
  state: FeedState,
  ctx: FeedContext,
  verdict: AnswerVerdict,
  trapId?: string,
): FeedStep {
  const card = currentCard(state);
  if (card.kind !== 'review' || card.verdict !== null) {
    return unchanged(state, ctx);
  }
  const trap = trapId !== undefined ? { trapId } : {};
  const answer: FormulaAnswer = {
    at: ctx.now,
    mode: card.counts,
    kind: card.drill,
    verdict,
    ...trap,
  };
  const cards = state.cards.map((c, i) => (i === state.at ? { ...card, verdict, ...trap } : c));
  return {
    state: { ...state, cards, claimed: state.claimed.filter(id => id !== card.ruleId) },
    log: noteAnswer(ctx.log, card.ruleId, answer),
    recorded: [{ ruleId: card.ruleId, answer }],
  };
}

/**
 * The next card. A new card passed without a tap counts as seen. Past the
 * end of the review, the next batch (built from the log with every answer of
 * this one). Held by the review gate.
 */
export function feedNext(state: FeedState, ctx: FeedContext): FeedStep {
  if (!canGoNext(state)) {
    return unchanged(state, ctx);
  }
  const card = currentCard(state);
  const step =
    card.kind === 'new' && card.done === null
      ? feedMark(state, ctx, 'seen')
      : unchanged(state, ctx);
  const s = step.state;
  if (s.at < s.cards.length - 1) {
    return { ...step, state: { ...s, at: s.at + 1 } };
  }
  const next = makeBatch(
    {
      seed: s.seed,
      batch: s.batch + 1,
      filter: s.filter,
      claimed: s.claimed,
      carry: [...s.carry, ...leftover(s)],
    },
    { ...ctx, log: step.log },
    s.reviewOnly,
  );
  return { ...step, state: next };
}

export function feedBack(state: FeedState): FeedState {
  return canGoBack(state) ? { ...state, at: state.at - 1 } : state;
}

/** A chip: a new batch for that filter; what he saw but was not asked yet goes with him. */
export function feedFilter(state: FeedState, ctx: FeedContext, filter: FeedFilter): FeedState {
  if (sameFilter(state.filter, filter) || inReview(state)) {
    return state;
  }
  return makeBatch(
    {
      seed: state.seed,
      batch: state.batch + 1,
      filter,
      claimed: state.claimed,
      carry: [...state.carry, ...leftover(state)],
    },
    ctx,
    false,
  );
}

const sameFilter = (a: FeedFilter, b: FeedFilter): boolean =>
  a.kind === b.kind &&
  (a.kind !== 'chapter' || (b.kind === 'chapter' && a.chapterId === b.chapterId));

export interface FeedChip {
  chapter: Chapter;
  /** The chapter's year (merged view: not always his). */
  year: Year;
  reminder: boolean;
}

/**
 * The chapter chips: every chapter with one of his formulas, his year and
 * later years first (earlier first), then the reminders' chapters.
 */
export function feedChapters(ctx: FeedContext): FeedChip[] {
  const places = new Map<string, { chip: FeedChip; rank: number }>();
  for (const v of ctx.visible) {
    const place = placeOf(v.rule, ctx.year, ctx.section);
    const chapter = place ? chapterById(place.chapterId) : null;
    if (place && chapter && !places.has(chapter.id)) {
      places.set(chapter.id, {
        chip: { chapter, year: place.year, reminder: place.reminder },
        rank: place.rank,
      });
    }
  }
  return [...places.values()]
    .sort((a, b) => Number(a.chip.reminder) - Number(b.chip.reminder) || a.rank - b.rank)
    .map(p => p.chip);
}

// Where he stopped: `formulas.feed.v1`.

export function saveFeed(store: KeyValueStore, state: FeedState): void {
  store.set(FEED_KEY, JSON.stringify(state));
}

/**
 * The saved feed, to continue the same batch («reprendre»). A batch naming
 * a formula he no longer sees (his class changed) is dropped, keeping what
 * it owed the next review; a chip for a chapter he no longer has goes back
 * to «Tout mon programme». Nothing saved, or unreadable: a fresh feed.
 */
export function loadFeed(store: KeyValueStore, ctx: FeedContext, seed: number): FeedState {
  let saved: FeedState | null = null;
  try {
    const raw = store.getString(FEED_KEY);
    const r = raw ? FeedStateSchema.safeParse(JSON.parse(raw)) : null;
    saved = r?.success ? r.data : null;
  } catch {
    saved = null;
  }
  if (!saved) {
    return startFeed(ctx, seed);
  }
  const visible = new Set(ctx.visible.map(v => v.rule.id));
  const chapters = new Set(feedChapters(ctx).map(c => c.chapter.id));
  const filter =
    saved.filter.kind === 'chapter' && !chapters.has(saved.filter.chapterId)
      ? ALL
      : saved.filter;
  const stale =
    filter !== saved.filter ||
    saved.cards.some(c => 'ruleId' in c && !visible.has(c.ruleId));
  if (!stale) {
    return saved;
  }
  return makeBatch(
    {
      seed: saved.seed,
      batch: saved.batch + 1,
      filter,
      claimed: saved.claimed,
      carry: [...saved.carry, ...leftover(saved)],
    },
    ctx,
    false,
  );
}
