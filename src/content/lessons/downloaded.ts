/**
 * The one question the app's lesson lookups ask first: "is there a
 * downloaded, checked package for this exercise?" (docs/BACKEND_PLAN.md
 * §6.10). The catalogue, the help, the maps and the tutor notes use the
 * package when there is one, else the files built into the app.
 *
 * No native code here: the app installs its MMKV-backed store at start
 * (store.ts); tests and the Node tools have none, so the lookups read the
 * bundled files exactly as before.
 */
import type { LessonPack } from './pack';

type Source = (exerciseId: string) => LessonPack | null;

let source: Source = () => null;

/** The app's store (or a test's): replaces the lookup. */
export function setLessonSource(next: Source): void {
  source = next;
}

/** The downloaded package of this exercise, already checked, or null. Never throws. */
export function downloadedLesson(exerciseId: string): LessonPack | null {
  try {
    return source(exerciseId);
  } catch {
    return null;
  }
}
