/**
 * Is a downloaded lesson package safe to keep? (docs/BACKEND_PLAN.md §6.3,
 * §6.10). The same checks as the app's own files: the exercise and its
 * misconceptions through `loadChecked` (zod, engine values, walk-throughs),
 * the help, the maps and the notes through their schemas. A package that
 * fails is never kept, so a lookup never sees it (CLAUDE.md rule 4).
 */
import { HelpFileSchema } from '../../content/help/schema';
import { LessonPackSchema, type LessonPack } from '../../content/lessons/pack';
import { TripFileSchema } from '../../hybrid/tour/schema';
import { loadChecked } from '../exercises';

export type Accepted =
  | { ok: true; pack: LessonPack }
  | { ok: false; errors: string[] };

const short = (s: string) => s.slice(0, 200);

export function acceptLesson(raw: unknown, expectedId: string): Accepted {
  const shape = LessonPackSchema.safeParse(raw);
  if (!shape.success) {
    return { ok: false, errors: [short(`package: ${shape.error.message}`)] };
  }
  const pack = shape.data;
  if (pack.id !== expectedId) {
    return { ok: false, errors: [`package: id ${pack.id}, expected ${expectedId}`] };
  }
  const errors: string[] = [];
  const loaded = loadChecked(pack.exercise, pack.misconceptions);
  if (!loaded.ok) {
    errors.push(...loaded.errors.slice(0, 5).map(e => short(`exercise: ${e}`)));
  } else {
    if (loaded.loaded.exercise.id !== pack.id) {
      errors.push(`exercise: id ${loaded.loaded.exercise.id}`);
    }
    if (loaded.loaded.exercise.contentVersion !== pack.contentVersion) {
      errors.push('exercise: contentVersion differs from the package');
    }
  }
  if (pack.help !== null) {
    const h = HelpFileSchema.safeParse(pack.help);
    if (!h.success) {
      errors.push(short(`help: ${h.error.message}`));
    } else if (h.data.exerciseId !== pack.id) {
      errors.push(`help: exerciseId ${h.data.exerciseId}`);
    }
  }
  if (pack.trips !== null) {
    const tr = TripFileSchema.safeParse(pack.trips);
    if (!tr.success) {
      errors.push(short(`trips: ${tr.error.message}`));
    } else if (tr.data.exerciseId !== pack.id) {
      errors.push(`trips: exerciseId ${tr.data.exerciseId}`);
    }
  }
  return errors.length > 0 ? { ok: false, errors } : { ok: true, pack };
}
