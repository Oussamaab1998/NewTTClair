/**
 * Whether he has started an exercise (owner, 2026-11-22: «Recommencer» and
 * «Continuer» as soon as an exercise is started, not only once a part is
 * done): a done part, or a question the lesson board has kept for him. The
 * reset clears both (`resetExercise`, `clearExerciseProgress`), so the
 * buttons follow it.
 */
import { loadRecord } from '../hybrid/records';
import { partKey } from '../state/doneParts';
import type { KeyValueStore } from '../storage/kv';

export function exerciseStarted(
  store: KeyValueStore,
  exercise: { id: string; parts: readonly { id: string }[] },
  done: ReadonlySet<string>,
): boolean {
  return exercise.parts.some(
    p =>
      done.has(partKey(exercise.id, p.id)) ||
      loadRecord(store, exercise.id, p.id) !== null,
  );
}
