/**
 * The month's AI budget when the AI goes through our server (docs/BACKEND_PLAN.md
 * §4, §6.13): a view of what the server last said, not a ledger. The server
 * counts every call and refuses past the caps; this copy only lets the app
 * say «back tomorrow» or «back on the 1st» without asking, and skip a call it
 * knows would be refused. Same rules as `createBudget` (monthly.ts); `add` does
 * nothing (the server has already counted the call).
 *
 * Kept in the store (`ai.server.v1`) so that a new screen knows it at once.
 */
import type { KeyValueStore } from '../../storage/kv';
import type { ServerSpend } from '../transport/serverTransport';
import {
  AI_DAILY_USD,
  dayOf,
  monthOf,
  type AiBudget,
  type BudgetState,
} from './monthly';

export const AI_SERVER_SPEND_KEY = 'ai.server.v1';

export function saveServerSpend(store: KeyValueStore, s: ServerSpend): void {
  store.set(AI_SERVER_SPEND_KEY, JSON.stringify(s));
}

export function loadServerSpend(store: KeyValueStore): ServerSpend | null {
  try {
    const v = JSON.parse(
      store.getString(AI_SERVER_SPEND_KEY) ?? 'null',
    ) as ServerSpend | null;
    return v &&
      typeof v.month === 'string' &&
      typeof v.day === 'string' &&
      [v.monthUsd, v.dayUsd, v.monthlyUsd, v.dayCapUsd].every(
        n => typeof n === 'number' && Number.isFinite(n),
      )
      ? v
      : null;
  } catch {
    return null;
  }
}

export function serverBudget(
  store: KeyValueStore,
  o: { now?: () => number } = {},
): AiBudget {
  const now = o.now ?? Date.now;
  /** This month's and today's figures; a past month or day counts as 0. */
  const read = () => {
    const s = loadServerSpend(store);
    const t = now();
    const sameMonth = s !== null && s.month === monthOf(t);
    const sameDay = sameMonth && s.day === dayOf(t);
    return {
      month: sameMonth ? s.monthUsd : 0,
      day: sameDay ? s.dayUsd : 0,
      monthly: s ? s.monthlyUsd : Number.POSITIVE_INFINITY,
      // A new day's cap is known only after its first call: the month's
      // rule still holds, the server decides the rest.
      dayCap: sameDay ? s.dayCapUsd : Number.POSITIVE_INFINITY,
    };
  };
  return {
    state: (): BudgetState => {
      const r = read();
      if (r.month >= r.monthly) {
        return { kind: 'spent', until: 'month' };
      }
      if (r.day >= r.dayCap) {
        return { kind: 'spent', until: 'day' };
      }
      // The server's day cap drops below the day's own past 75% of the month.
      return { kind: 'ok', paced: r.dayCap < AI_DAILY_USD };
    },
    // The server lets a call start while under the caps: so does this view.
    permits: () => {
      const r = read();
      return r.month < r.monthly && r.day < r.dayCap;
    },
    add: () => undefined,
    monthUsd: () => read().month,
  };
}
