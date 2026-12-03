/**
 * What helps him, said by himself (D125): his warm-up answer or his
 * «Commencer toujours par», saved in his profile and logged
 * (`explain_pref`, its own session `explain-…`).
 */
import {
  setFirstKind,
  setWarmupKind,
  type WarmupKindAnswer,
} from '../../ai/profile/kinds';
import {
  emptyProfile,
  loadProfile,
  saveProfile,
  type StudentProfile,
} from '../../ai/profile/profile';
import type { ExplanationKind } from '../../content/help/schema';
import type { KeyValueStore } from '../../storage/kv';
import type { Event } from '../../telemetry/events';
import { defaultClock, EventLog } from '../../telemetry/log';
import { appEventStore } from '../appEventStore';

type Sink = { append(events: readonly Event[]): void };

function log(
  source: 'warmup' | 'profile',
  choice: ExplanationKind | 'unsure' | 'auto',
  sink?: Sink,
): void {
  try {
    new EventLog(
      {
        sessionId: `explain-${Date.now().toString(36)}`,
        studentId: 'local-anon',
        exerciseId: 'explain',
        contentVersion: '1',
      },
      defaultClock,
      sink ?? appEventStore(),
    ).append([
      {
        t: 'explain_pref',
        questionId: 'explain',
        stepId: source,
        source,
        choice,
      },
    ]);
  } catch {
    // The app never stops for its notes.
  }
}

const update = (
  store: KeyValueStore,
  f: (p: StudentProfile) => StudentProfile,
): StudentProfile => {
  const p = f(loadProfile(store) ?? emptyProfile(Date.now()));
  saveProfile(store, p);
  return p;
};

/** His answer to «Quand tu bloques en maths, qu'est-ce qui t'aide le plus ?». */
export function saveWarmupKind(
  store: KeyValueStore,
  answer: WarmupKindAnswer,
  sink?: Sink,
): StudentProfile {
  const p = update(store, x => setWarmupKind(x, answer));
  log('warmup', answer, sink);
  return p;
}

/** «Commencer toujours par»: a kind, or null for «Automatique». */
export function saveFirstKind(
  store: KeyValueStore,
  kind: ExplanationKind | null,
  sink?: Sink,
): StudentProfile {
  const p = update(store, x => setFirstKind(x, kind));
  log('profile', kind ?? 'auto', sink);
  return p;
}
