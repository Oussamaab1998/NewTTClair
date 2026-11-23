/**
 * One AI budget per student and per month (owner, 2026-11-22, D110,
 * docs/AI_HELP_PLAN.md §7): every AI call of his (the help buttons, the
 * teacher, the board's moves) is charged here with its real cost.
 * - The month is the calendar month in Tunisia time (UTC+1, no summer time).
 * - A soft ceiling per day keeps one day from using the month.
 * - From 75% of the month the model stays the same (owner, 2026-11-23:
 *   "Keep Sonnet past 75% of the month"; Haiku failed the checks too
 *   often), and the days are paced instead: a day's ceiling becomes what
 *   is left of the month shared over the days left, never less than a few
 *   presses.
 * - At 100% (or the day's ceiling) no call is made until the 1st (or
 *   tomorrow), and the prepared help stays.
 * Kept on the phone for now; the proxy keeps the real one per account
 * (plan §7, stage 8). Never shown to the student as an amount.
 */
import { storeLedger, type SpendLedger } from '../../planner/llm/costCap';
import type { KeyValueStore } from '../../storage/kv';

export const AI_MONTH_KEY = 'ai.month.v1';
export const AI_DAY_KEY = 'ai.day.v1';
/** Owner, 2026-11-22: "$8 a month for now". */
export const AI_MONTHLY_USD = 8;
/** Default of plan §11.6: one day never uses more than this. */
export const AI_DAILY_USD = 1;
/** Default of plan §11.7: a guest (no account) has this per phone and month. */
export const GUEST_MONTHLY_USD = 1;
/** From this share of the month, the days are paced. */
export const PACE_FROM = 0.75;
/** The least a paced day gives (about three Sonnet presses). */
export const PACE_MIN_DAY_USD = 0.05;

/** Tunisia is UTC+1 all year (no summer time since 2009). */
const TUNIS_OFFSET_MS = 60 * 60 * 1000;

const tunis = (ms: number): Date => new Date(ms + TUNIS_OFFSET_MS);

/** The month of a moment in Tunisia, 'YYYY-MM'. */
export const monthOf = (ms: number): string =>
  tunis(ms).toISOString().slice(0, 7);

/** The day of a moment in Tunisia, 'YYYY-MM-DD'. */
export const dayOf = (ms: number): string =>
  tunis(ms).toISOString().slice(0, 10);

/** The month (1 to 12) that starts after the one of `ms`, in Tunisia. */
export function nextMonthNumber(ms: number): number {
  const m = tunis(ms).getUTCMonth() + 1;
  return m === 12 ? 1 : m + 1;
}

/** The days left in the month of `ms` in Tunisia, today included. */
export function daysLeftInMonth(ms: number): number {
  const d = tunis(ms);
  const last = new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0),
  ).getUTCDate();
  return last - d.getUTCDate() + 1;
}

export type BudgetState =
  /** `paced`: past 75% of the month, the day's ceiling is the month's share. */
  | { kind: 'ok'; paced: boolean }
  /** `day`: back tomorrow; `month`: back on the 1st. */
  | { kind: 'spent'; until: 'day' | 'month' };

export interface AiBudget {
  state(): BudgetState;
  /** A call expected to cost `usd` fits in the day and the month. */
  permits(usd: number): boolean;
  /** Charges a call's real cost. */
  add(usd: number): void;
  /** Spent this month (dev overlay, harness). */
  monthUsd(): number;
}

export function createBudget(o: {
  month: SpendLedger;
  day: SpendLedger;
  monthlyUsd?: number;
  dailyUsd?: number;
  /** The days left in the month, today included (default: Tunisia's, now). */
  daysLeft?: () => number;
}): AiBudget {
  const monthly = o.monthlyUsd ?? AI_MONTHLY_USD;
  const daily = o.dailyUsd ?? AI_DAILY_USD;
  const daysLeft = o.daysLeft ?? (() => daysLeftInMonth(Date.now()));
  const paced = () => o.month.get() >= monthly * PACE_FROM;
  /** Today's ceiling: the day's, or past 75% what is left shared over the days left. */
  const dayCap = (): number => {
    if (!paced()) {
      return daily;
    }
    const before = Math.max(0, o.month.get() - o.day.get());
    const share = (monthly - before) / Math.max(1, daysLeft());
    return Math.min(daily, Math.max(PACE_MIN_DAY_USD, share));
  };
  return {
    state: () => {
      if (o.month.get() >= monthly) {
        return { kind: 'spent', until: 'month' };
      }
      if (o.day.get() >= dayCap()) {
        return { kind: 'spent', until: 'day' };
      }
      return { kind: 'ok', paced: paced() };
    },
    permits: usd =>
      o.month.get() + usd <= monthly && o.day.get() + usd <= dayCap(),
    add: usd => {
      if (Number.isFinite(usd) && usd > 0) {
        o.month.add(usd);
        o.day.add(usd);
      }
    },
    monthUsd: () => o.month.get(),
  };
}

/** The budget of the app, in its store (`now`: tests set the clock). */
export function storeBudget(
  store: KeyValueStore,
  o: { monthlyUsd?: number; dailyUsd?: number; now?: () => number } = {},
): AiBudget {
  const now = o.now ?? Date.now;
  return createBudget({
    month: storeLedger(store, AI_MONTH_KEY, () => monthOf(now())),
    day: storeLedger(store, AI_DAY_KEY, () => dayOf(now())),
    daysLeft: () => daysLeftInMonth(now()),
    ...(o.monthlyUsd !== undefined && { monthlyUsd: o.monthlyUsd }),
    ...(o.dailyUsd !== undefined && { dailyUsd: o.dailyUsd }),
  });
}

/** No limit (tests, the harness). */
export const unlimitedBudget = (): AiBudget => ({
  state: () => ({ kind: 'ok', paced: false }),
  permits: () => true,
  add: () => undefined,
  monthUsd: () => 0,
});
