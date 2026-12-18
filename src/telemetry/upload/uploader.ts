/**
 * Sends the stored events to our server in batches (docs/EVENTS_PLAN.md §6).
 *
 * The rules that keep it harmless:
 * - it never throws and the screens never wait for it;
 * - it only reads the store and moves its own cursor (`events.upload.v1`):
 *   nothing on the phone is deleted or changed because of the server;
 * - the cursor moves only after the server said "ok", and the server ignores
 *   an event id it already has, so sending twice counts nothing twice;
 * - a failure waits longer and longer (1 min … 6 h); a batch the server
 *   refuses 3 times is passed over and counted, so one bad event never
 *   blocks the rest;
 * - at most MAX_BATCHES_PER_RUN batches per run, one run at a time.
 *
 * When to run is the caller's choice (src/app/eventsUpload.ts).
 */
import type { KeyValueStore } from '../../storage/kv';
import type { EventStore, StoreCursor } from '../eventStore';
import { toUpload, type UploadEvent } from './filter';

export const STATE_KEY = 'events.upload.v1';
export const BATCH_EVENTS = 500;
/** Characters of JSON per batch (the server refuses past about 300 KB). */
export const BATCH_CHARS = 240_000;
export const MAX_BATCHES_PER_RUN = 4;
export const REFUSALS_BEFORE_SKIP = 3;
const MIN = 60_000;
export const BACKOFF_MS = [MIN, 5 * MIN, 30 * MIN, 120 * MIN, 360 * MIN];
export const RATE_WAIT_MS = 360 * MIN;

export interface UploadHeader {
  appVersion: string;
  platform: string;
  osVersion: string;
  language: string;
  explainLanguage?: string;
  track?: string;
  phone?: string;
  dropped: number;
  expired: number;
}

/** What the server answered, in our own words. */
export type SendOutcome = 'ok' | 'retry' | 'refused' | 'rate';

export interface UploaderDeps {
  store: Pick<EventStore, 'since' | 'stats'>;
  /** Where the cursor and the waits are kept. */
  state: KeyValueStore;
  send(
    header: UploadHeader,
    events: readonly UploadEvent[],
  ): Promise<SendOutcome>;
  header(): Omit<UploadHeader, 'dropped' | 'expired'>;
  /** The switch, and a signed-in session. */
  enabled(): boolean;
  now(): number;
  log?: (m: string) => void;
}

export interface UploadState {
  cursor: StoreCursor | null;
  failures: number;
  nextTryAt: number;
  refusals: number;
  /** Totals, for the dev line and the tests. */
  sent: number;
  passedOver: number;
  lostAt: number;
}

export type RunResult =
  | 'off'
  | 'busy'
  | 'waiting'
  | 'nothing'
  | 'sent'
  | 'failed';

const fresh = (): UploadState => ({
  cursor: null,
  failures: 0,
  nextTryAt: 0,
  refusals: 0,
  sent: 0,
  passedOver: 0,
  lostAt: 0,
});

export function readUploadState(kv: KeyValueStore): UploadState {
  try {
    const raw = kv.getString(STATE_KEY);
    const v = raw ? (JSON.parse(raw) as Partial<UploadState>) : null;
    if (v && typeof v === 'object') {
      const c = v.cursor;
      return {
        ...fresh(),
        ...v,
        cursor:
          c && Number.isInteger(c.chunk) && Number.isInteger(c.line)
            ? { chunk: c.chunk, line: c.line }
            : null,
      };
    }
  } catch {
    // Damaged: start again from the oldest kept event (the server ignores
    // the ones it already has).
  }
  return fresh();
}

export function createUploader(deps: UploaderDeps) {
  let running = false;
  const log = deps.log ?? (() => {});
  const save = (s: UploadState) => {
    try {
      deps.state.set(STATE_KEY, JSON.stringify(s));
    } catch {
      // The next run starts from the last saved cursor: at worst a batch is
      // sent again and ignored by the server.
    }
  };

  async function runOnce(): Promise<RunResult> {
    if (!deps.enabled()) {
      return 'off';
    }
    let s = readUploadState(deps.state);
    const now = deps.now();
    if (now < s.nextTryAt) {
      return 'waiting';
    }
    const stats = deps.store.stats();
    let sentAny = false;
    for (let b = 0; b < MAX_BATCHES_PER_RUN; b += 1) {
      const read = deps.store.since(s.cursor, BATCH_EVENTS);
      if (read.lost) {
        s = { ...s, lostAt: now };
      }
      const events: UploadEvent[] = [];
      let chars = 2;
      let cursor: StoreCursor = read.end;
      for (let i = 0; i < read.entries.length; i += 1) {
        const entry = read.entries[i]!;
        const u = toUpload(entry.event);
        if (u) {
          const size = JSON.stringify(u).length + 1;
          if (events.length > 0 && chars + size > BATCH_CHARS) {
            cursor = read.entries[i - 1]!.after;
            break;
          }
          events.push(u);
          chars += size;
        }
      }
      if (events.length === 0) {
        const moved =
          !s.cursor ||
          s.cursor.chunk !== cursor.chunk ||
          s.cursor.line !== cursor.line;
        s = { ...s, cursor };
        save(s);
        if (!moved || read.entries.length === 0) {
          break;
        }
        continue;
      }
      let outcome: SendOutcome;
      try {
        outcome = await deps.send(
          {
            ...deps.header(),
            dropped: stats.dropped,
            expired: stats.expired,
          },
          events,
        );
      } catch {
        outcome = 'retry';
      }
      if (outcome === 'ok') {
        s = {
          ...s,
          cursor,
          failures: 0,
          refusals: 0,
          nextTryAt: 0,
          sent: s.sent + events.length,
        };
        save(s);
        sentAny = true;
        log(`sent ${events.length}`);
        continue;
      }
      if (outcome === 'refused' && s.refusals + 1 >= REFUSALS_BEFORE_SKIP) {
        s = {
          ...s,
          cursor,
          refusals: 0,
          failures: 0,
          nextTryAt: 0,
          passedOver: s.passedOver + events.length,
        };
        save(s);
        log(`passed over ${events.length} refused events`);
        continue;
      }
      const failures = s.failures + 1;
      const wait =
        outcome === 'rate'
          ? RATE_WAIT_MS
          : BACKOFF_MS[Math.min(failures, BACKOFF_MS.length) - 1]!;
      s = {
        ...s,
        failures,
        refusals: outcome === 'refused' ? s.refusals + 1 : s.refusals,
        nextTryAt: now + wait,
      };
      save(s);
      log(`${outcome}; next try in ${Math.round(wait / 1000)} s`);
      return 'failed';
    }
    return sentAny ? 'sent' : 'nothing';
  }

  return {
    /** One run; never throws. */
    async run(): Promise<RunResult> {
      if (running) {
        return 'busy';
      }
      running = true;
      try {
        return await runOnce();
      } catch (e) {
        log(`run failed (${String(e)})`);
        return 'failed';
      } finally {
        running = false;
      }
    },
    state(): UploadState {
      return readUploadState(deps.state);
    },
  };
}

export type Uploader = ReturnType<typeof createUploader>;
