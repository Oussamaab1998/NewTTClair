/** The exercises whose lessons are downloaded: the pilot's track (docs/BACKEND_PLAN.md §6.10). */
import { PILOT_TRACK } from '../../src/config/content';
import { CURRICULUM } from '../../src/content/curriculum';

export const pilotIds = (): string[] => [
  ...new Set(
    CURRICULUM.tracks
      .filter(t => t.id === PILOT_TRACK)
      .flatMap(t => t.chapters)
      .flatMap(c => c.exercises.map(e => e.id)),
  ),
];
