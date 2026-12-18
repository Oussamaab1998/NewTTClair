/**
 * Time the app spent in front, in ms since it started (decision data,
 * docs/EVENTS_PLAN.md §5.2): a step's or a question's time is the
 * difference of two readings, so the time in the background is left out.
 * Never throws.
 */
import { AppState } from 'react-native';

let total = 0;
let since: number | null = null;
let started = false;

function start(): void {
  if (started) {
    return;
  }
  started = true;
  try {
    const now = Date.now();
    since = AppState.currentState === 'background' ? null : now;
    AppState.addEventListener('change', s => {
      const t = Date.now();
      if (s === 'active') {
        since ??= t;
      } else if (since !== null) {
        total += t - since;
        since = null;
      }
    });
  } catch {
    since = Date.now();
  }
}

/** The active time so far (ms); compare two readings. */
export function activeNow(): number {
  start();
  return total + (since === null ? 0 : Date.now() - since);
}
