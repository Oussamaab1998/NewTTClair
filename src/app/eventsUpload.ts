/**
 * When the stored events go to our server (docs/EVENTS_PLAN.md §6.2), and
 * with which header. The uploader itself is src/telemetry/upload.
 *
 * - 30 s after launch, 20 s after the app comes back to the front, then at
 *   most every 10 minutes while it stays in front; requestEventsUpload()
 *   (leaving a question, stage E3) at most every 2 minutes.
 * - Each run waits for an idle moment of the JavaScript thread
 *   (`requestIdleCallback`), so it never competes with a drag or the keypad.
 * - Never on `background` (too little time on iOS): the next front sends it.
 * - Only with a session (a guest counts) and the switch on (src/config/events.ts).
 * - Never throws; the screens never wait for it.
 */
import { AppState, Platform } from 'react-native';

import pkg from '../../package.json';
import i18n from '../i18n';
import { explainLanguage } from '../i18n/explain';
import { currentUserId, remoteConfig, supabaseClient } from '../backend';
import { EVENTS_UPLOAD_IN_RELEASE } from '../config/events';
import { trackFor } from '../content/curriculum';
import { nativePhoneKey } from '../account/phoneKey';
import { deviceId } from '../account/state';
import { appStore } from '../storage/appStore';
import { appEventStore, appLifeEventStore } from './appEventStore';
import { loadStudentClass } from './screens/chapters/studentClass';
import { rpcSender, type RpcClient } from '../telemetry/upload/send';
import {
  createUploader,
  type UploadHeader,
  type Uploader,
} from '../telemetry/upload/uploader';

const FIRST_RUN_MS = 30_000;
const FOREGROUND_RUN_MS = 20_000;
const MIN_GAP_MS = 10 * 60_000;
const REQUEST_GAP_MS = 2 * 60_000;

let uploaders: Uploader[] | null = null;
let lastRunAt = 0;
let timer: ReturnType<typeof setTimeout> | null = null;

const log = (m: string) => {
  if (__DEV__) {
    console.log(`[events] ${m}`);
  }
};

/** The switch: debug builds send unless `events_upload` is "off". */
export function eventsUploadOn(
  config: Readonly<Record<string, unknown>>,
  dev: boolean,
  inRelease: boolean = EVENTS_UPLOAD_IN_RELEASE,
): boolean {
  const v = config.events_upload;
  if (v === 'off') {
    return false;
  }
  return dev ? true : inRelease && v === 'on';
}

function header(): Omit<UploadHeader, 'dropped' | 'expired'> {
  const h: Omit<UploadHeader, 'dropped' | 'expired'> = {
    appVersion: String(pkg.version).slice(0, 40),
    platform: Platform.OS.slice(0, 20),
    osVersion: String(Platform.Version).slice(0, 40),
    language: (i18n.language || 'unknown').slice(0, 20),
  };
  try {
    h.explainLanguage = explainLanguage();
  } catch {
    // Unknown: left out.
  }
  try {
    const cls = loadStudentClass(appStore());
    const track = cls ? trackFor(cls.year, cls.section) : null;
    if (track) {
      h.track = track.id;
    }
  } catch {
    // No class yet: left out.
  }
  try {
    // The phone key (same after a reinstall), else this install's id.
    h.phone = nativePhoneKey() ?? deviceId(appStore());
  } catch {
    // Left out.
  }
  return h;
}

/** One uploader per store, each with its own cursor in its own MMKV instance. */
function theUploaders(): Uploader[] {
  if (!uploaders) {
    const send = rpcSender(
      () => supabaseClient() as unknown as RpcClient | null,
    );
    const enabled = () =>
      currentUserId() !== null && eventsUploadOn(remoteConfig(), __DEV__);
    uploaders = [
      { store: appEventStore(), id: 'tteclair-events' },
      { store: appLifeEventStore(), id: 'tteclair-app-events' },
    ].map(({ store, id }) =>
      createUploader({
        store,
        state: appStore(id),
        send,
        header,
        enabled,
        now: () => Date.now(),
        log: m => log(`${id}: ${m}`),
      }),
    );
  }
  return uploaders;
}

/** The stores one after the other; never throws. */
async function runAll(): Promise<void> {
  for (const u of theUploaders()) {
    try {
      log(await u.run());
    } catch {
      // Never in the way.
    }
  }
}

/** After the screen's work of the moment (React Native's idle callback, else a short wait). */
function whenIdle(fn: () => void): void {
  const idle = (
    globalThis as {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => unknown;
    }
  ).requestIdleCallback;
  if (typeof idle === 'function') {
    idle(fn, { timeout: 10_000 });
  } else {
    setTimeout(fn, 500);
  }
}

function runSoon(delayMs: number, gapMs: number): void {
  try {
    if (timer) {
      clearTimeout(timer);
    }
    timer = setTimeout(() => {
      timer = null;
      if (Date.now() - lastRunAt < gapMs || AppState.currentState !== 'active') {
        return;
      }
      whenIdle(() => {
        lastRunAt = Date.now();
        runAll().catch(() => {});
      });
    }, delayMs);
  } catch {
    // Never in the way.
  }
}

/** Once at launch (App.tsx), after startBackend(). Does nothing without a client (Jest). */
/** Started (a client exists): only then do the screens' requests send. */
let started = false;

export function startEventsUpload(): void {
  try {
    if (!supabaseClient()) {
      return;
    }
    started = true;
    runSoon(FIRST_RUN_MS, 0);
    AppState.addEventListener('change', state => {
      if (state === 'active') {
        runSoon(FOREGROUND_RUN_MS, MIN_GAP_MS);
      }
    });
    setInterval(() => runSoon(0, MIN_GAP_MS), MIN_GAP_MS);
  } catch (e) {
    log(`not started (${String(e)})`);
  }
}

/** A calm moment (he left a question): send soon, at most every 2 minutes. */
export function requestEventsUpload(): void {
  if (started) {
    runSoon(3_000, REQUEST_GAP_MS);
  }
}
