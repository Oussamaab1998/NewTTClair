/**
 * The app's downloaded lessons (docs/BACKEND_PLAN.md §6.10, the Bac Maths
 * pilot): the MMKV store installed as the lookups' first source, which
 * exercises must be downloaded before they open, and the download itself.
 *
 * Today every lesson is still in the app, so nothing needs a download
 * unless a debug build runs with `-devContent remote`: then the Bac
 * Mathématiques lessons are taken only from Supabase (or `-devContentUrl`),
 * which proves the download path while the files are still in the repo.
 */
import { createMMKV } from 'react-native-mmkv';

import {
  CONTENT_ALLOWED_HOSTS,
  CONTENT_BASE_URL,
  PILOT_TRACK,
} from '../../config/content';
import { CURRICULUM } from '../../content/curriculum';
import { setLessonSource } from '../../content/lessons/downloaded';
import { appStore } from '../../storage/appStore';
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
    setLessonSource(id => s.get(id));
    store = s;
  }
  return store;
}

let pilot: ReadonlySet<string> | null = null;
/** The exercises of the pilot's track (shared ones included). */
export function pilotIds(): ReadonlySet<string> {
  pilot ??= new Set(
    CURRICULUM.tracks
      .filter(t => t.id === PILOT_TRACK)
      .flatMap(t => t.chapters)
      .flatMap(c => c.exercises.map(e => e.id)),
  );
  return pilot;
}

/** Where packages come from: the project's Storage, or `-devContentUrl` in debug builds. */
export function contentOptions(): RemoteOptions {
  const devUrl = devOnly?.devContentUrlAtLaunch() ?? null;
  return {
    baseUrl: (devUrl ?? CONTENT_BASE_URL).replace(/\/+$/, ''),
    allowedHosts: CONTENT_ALLOWED_HOSTS,
    allowLocalHttp: __DEV__,
  };
}

/** `-devContent remote` (debug builds): the pilot's lessons come only from a download. */
export const remoteLessonsOn = (): boolean =>
  devOnly?.devContentAtLaunch() === 'remote';

/**
 * Must this exercise be downloaded before it opens? Only a pilot exercise,
 * only when its lesson is not in the app (today: `-devContent remote`), and
 * only when no checked package is on the phone.
 */
export function needsDownload(exerciseId: string): boolean {
  if (!remoteLessonsOn() || !pilotIds().has(exerciseId)) {
    return false;
  }
  return appLessons().get(exerciseId) === null;
}

/** Downloads (or confirms) the lesson, then makes it what the lookups see. */
export async function fetchLesson(exerciseId: string): Promise<DownloadResult> {
  const s = appLessons();
  const r = await ensureLesson(exerciseId, s, contentOptions());
  s.publish();
  return r;
}
