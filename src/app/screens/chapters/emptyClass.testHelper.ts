// Test helper (imported by tests only): every class now has exercises (D128),
// so the «no exercise yet» card is tested on a class emptied for the test.
import { CURRICULUM } from '../../../content/curriculum';

type Mutable = { exercises: unknown[] };

/** Empties every chapter of a track until the returned function restores it. */
export function emptyTrackForTest(trackId: string): () => void {
  const track = CURRICULUM.tracks.find(t => t.id === trackId);
  if (!track) throw new Error(`no track ${trackId}`);
  const chapters = track.chapters as unknown as Mutable[];
  const saved = chapters.map(c => c.exercises);
  for (const c of chapters) c.exercises = [];
  return () => {
    chapters.forEach((c, i) => {
      c.exercises = saved[i] ?? [];
    });
  };
}
