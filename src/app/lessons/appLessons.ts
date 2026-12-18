/**
 * The app's downloaded lessons (docs/BACKEND_PLAN.md §6.10): the MMKV store
 * installed as the lookups' first source, which exercises must be downloaded
 * before they open, and the download itself.
 *
 * Release builds carry only the paper of every exercise (§6.11, §6.12 «Every class»): every
 * lesson is downloaded. Debug builds keep every lesson; with
 * `-devContent remote` they download the lessons anyway (from Supabase, or
 * `-devContentUrl`), as a release build does.
 *
 * Supabase's bucket is readable by signed-in users only (§6.12 «Lessons for
 * signed-in users only»): each request carries the user's token (the
 * invisible guest's included); a refused token restores the session once.
 */
import { createMMKV } from 'react-native-mmkv';

import {
  CONTENT_ALLOWED_HOSTS,
  CONTENT_BASE_URL,
} from '../../config/content';
import { SUPABASE_PUBLISHABLE_KEY } from '../../config/supabase';
import { accessToken, supabaseClient } from '../../backend';
import { setLessonSource } from '../../content/lessons/downloaded';
import { appStore } from '../../storage/appStore';
import { CATALOG, lessonInApp } from '../exercises';
import type * as DevOnly from '../dev';
import { ensureLesson, type DownloadResult, type RemoteOptions } from './remote';
import { createLessonStore, type LessonStore } from './store';

/** Debug builds only; Metro drops this require in release (`__DEV__` false). */
const devOnly: typeof DevOnly | null = __DEV__
  ? (require('../dev') as typeof DevOnly)
  : null;

let store: LessonStore | null = null;

/** The app's store, installed as the lookups' first source on first use. */
export function appLessons(): LessonStore {
  if (!store) {
    const s = createLessonStore(appStore('tteclair-content'), id => ({
      ...appStore(id),
      // The same native instance as appStore's (MMKV shares one per id).
      trim: () => createMMKV({ id }).trim(),
    }));
    // Debug builds read the repo's files (an edit shows at once), unless
    // `-devContent remote` asks for the downloaded copies, as in release.
    setLessonSource(id => (!__DEV__ || remoteLessonsOn() ? s.get(id) : null));
    store = s;
  }
  return store;
}

/**
 * The server refused the token (expired, or the session was ended on the
 * server): refresh the session, then a token. When the refresh is refused for
 * good, supabase-js drops the session and `accessToken()` signs a new guest
 * in (§6.12 «the invisible guest»). Never throws.
 */
async function restoredToken(): Promise<string | null> {
  try {
    await supabaseClient()?.auth.refreshSession();
  } catch {
    // Offline or refused: accessToken() says what is left.
  }
  return accessToken();
}

/**
 * Where packages come from: the project's Storage with the user's token, or
 * `-devContentUrl` in debug builds (a local server: no token).
 */
export function contentOptions(): RemoteOptions {
  const devUrl = devOnly?.devContentUrlAtLaunch() ?? null;
  const base = {
    baseUrl: (devUrl ?? CONTENT_BASE_URL).replace(/\/+$/, ''),
    allowedHosts: CONTENT_ALLOWED_HOSTS,
    allowLocalHttp: __DEV__,
  };
  return devUrl !== null
    ? base
    : {
        ...base,
        token: accessToken,
        refreshToken: restoredToken,
        apiKey: SUPABASE_PUBLISHABLE_KEY,
      };
}

/** `-devContent remote` (debug builds): lessons come only from a download. */
export const remoteLessonsOn = (): boolean =>
  devOnly?.devContentAtLaunch() === 'remote';

/**
 * Must this exercise be downloaded before it opens? Only when no checked
 * package is on the phone, and its lesson is not in the app: any exercise
 * of a release build (only its paper is in the app), or any exercise with
 * `-devContent remote`.
 */
export function needsDownload(exerciseId: string): boolean {
  const entry = CATALOG.find(e => e.id === exerciseId);
  const missing =
    entry !== undefined && (remoteLessonsOn() || !lessonInApp(entry));
  return missing && appLessons().get(exerciseId) === null;
}

/** Downloads (or confirms) the lesson, then makes it what the lookups see. */
export async function fetchLesson(exerciseId: string): Promise<DownloadResult> {
  const s = appLessons();
  const r = await ensureLesson(exerciseId, s, contentOptions());
  s.publish();
  return r;
}
