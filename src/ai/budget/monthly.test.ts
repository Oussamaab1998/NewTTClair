import { memoryStore } from '../../storage/kv';
import { memoryLedger } from '../../planner/llm/costCap';
import {
  AI_DAILY_USD,
  AI_MONTHLY_USD,
  createBudget,
  dayOf,
  daysLeftInMonth,
  monthOf,
  nextMonthNumber,
  PACE_MIN_DAY_USD,
  storeBudget,
} from './monthly';

const at = (iso: string) => Date.parse(iso);

describe('the monthly AI budget', () => {
  it('counts months and days in Tunisia time (UTC+1)', () => {
    // 23:30 UTC on 30 November is already 1 December in Tunis.
    expect(monthOf(at('2026-11-30T23:30:00Z'))).toBe('2026-12');
    expect(dayOf(at('2026-11-30T23:30:00Z'))).toBe('2026-12-01');
    expect(monthOf(at('2026-11-30T22:30:00Z'))).toBe('2026-11');
    expect(nextMonthNumber(at('2026-11-22T10:00:00Z'))).toBe(12);
    expect(nextMonthNumber(at('2026-12-22T10:00:00Z'))).toBe(1);
  });

  it('runs normally, then paces the days from 75%, then rests until the 1st', () => {
    // 2 November: 29 days left in the month, today included.
    let now = at('2026-11-02T09:00:00Z');
    const store = memoryStore();
    const b = storeBudget(store, { now: () => now, dailyUsd: 100 });
    expect(b.state()).toEqual({ kind: 'ok', paced: false });
    b.add(5.9);
    expect(b.state()).toEqual({ kind: 'ok', paced: false });
    // Tomorrow, past 75%: the $2 left are shared over 28 days (about $0.07).
    now = at('2026-11-03T09:00:00Z');
    b.add(0.2);
    b.add(-1);
    expect(b.monthUsd()).toBeCloseTo(6.1, 10);
    expect(b.state()).toEqual({ kind: 'spent', until: 'day' });
    expect(b.permits(0.01)).toBe(false);
    // A new day gives its share again.
    now = at('2026-11-04T09:00:00Z');
    expect(b.state()).toEqual({ kind: 'ok', paced: true });
    expect(b.permits(0.05)).toBe(true);
    expect(b.permits(0.1)).toBe(false);
    b.add(2);
    expect(b.state()).toEqual({ kind: 'spent', until: 'month' });
    // A new month starts from nothing.
    now = at('2026-12-01T08:00:00Z');
    expect(b.state()).toEqual({ kind: 'ok', paced: false });
    expect(b.monthUsd()).toBe(0);
  });

  it('never paces a day below a few presses, nor above the day’s ceiling', () => {
    // 30 November: one day left, $2 left, but the day's ceiling stays $1.
    const late = createBudget({
      month: (() => {
        const l = memoryLedger();
        l.add(6);
        return l;
      })(),
      day: memoryLedger(),
      daysLeft: () => 1,
    });
    expect(late.permits(AI_DAILY_USD)).toBe(true);
    expect(late.permits(AI_DAILY_USD + 0.01)).toBe(false);
    // Far from the end with almost nothing left: still about three presses.
    const thin = createBudget({
      month: (() => {
        const l = memoryLedger();
        l.add(7.99);
        return l;
      })(),
      day: memoryLedger(),
      daysLeft: () => 28,
    });
    expect(thin.permits(0.01)).toBe(true);
    expect(thin.permits(PACE_MIN_DAY_USD + 0.001)).toBe(false);
  });

  it('counts the days left in Tunisia', () => {
    expect(daysLeftInMonth(at('2026-11-02T09:00:00Z'))).toBe(29);
    expect(daysLeftInMonth(at('2026-11-30T22:30:00Z'))).toBe(1);
    // 23:30 UTC on 30 November is 1 December in Tunis.
    expect(daysLeftInMonth(at('2026-11-30T23:30:00Z'))).toBe(31);
  });

  it('keeps one day from using the month', () => {
    let now = at('2026-11-02T09:00:00Z');
    const b = storeBudget(memoryStore(), { now: () => now });
    b.add(AI_DAILY_USD);
    expect(b.state()).toEqual({ kind: 'spent', until: 'day' });
    expect(b.permits(0.01)).toBe(false);
    now = at('2026-11-03T09:00:00Z');
    expect(b.state()).toEqual({ kind: 'ok', paced: false });
    expect(b.monthUsd()).toBe(AI_DAILY_USD);
  });

  it('ignores a cost that is not a number', () => {
    const b = storeBudget(memoryStore(), { now: () => 0 });
    b.add(Number.NaN);
    b.add(-1);
    expect(b.monthUsd()).toBe(0);
    expect(AI_MONTHLY_USD).toBe(8);
  });
});
