/**
 * Shows an exercise's warm-up once, before the whole exercise (owner,
 * 2026-11-17), then the lesson. Seen = done or skipped, kept in his profile
 * (`warmups`); «ابدا من جديد» forgets it with the rest of the exercise. The
 * answers become evidence on his skills and lines for the tutor
 * (applyWarmup, profileDigest). An exercise with no warm-up opens at once.
 * The first warm-up he meets starts with one question on what helps him
 * when he is stuck (D125, WarmupKindScreen), asked once in his life.
 */
import React, { useState } from 'react';

import {
  applyWarmup,
  emptyProfile,
  loadProfile,
  saveProfile,
  warmupSeen,
} from '../../../../ai/profile/profile';
import type { Rich, Warmup } from '../../../../content/schema';
import type { KeyValueStore } from '../../../../storage/kv';
import { appStore } from '../../../../storage/appStore';
import { warmupKindAsked } from '../../../../ai/profile/kinds';
import type { Event } from '../../../../telemetry/events';
import { defaultClock, EventLog } from '../../../../telemetry/log';
import { appEventStore } from '../../../appEventStore';
import { saveWarmupKind } from '../../../explain/explainPref';
import type { WarmupAct, WarmupAnswer } from '../../../../warmup/warmup';
import { noteActiveDay } from '../../home/activeDays';
import { WarmupKindScreen } from './WarmupKindScreen';
import { WarmupScreen } from './WarmupScreen';

export interface WarmupGateProps {
  exerciseId: string;
  warmup: Warmup | undefined;
  title: Rich;
  onBack: () => void;
  children: React.ReactNode;
  store?: KeyValueStore;
  /** Debug builds: `-devWarmup off` skips it; `-devWarmupActs` plays acts. */
  skip?: boolean;
  acts?: readonly WarmupAct[];
  /** Tests: where `explain_pref` and `warmup` go (default: the app's event store). */
  eventSink?: { append(events: readonly Event[]): void };
}

/** Decision data (docs/EVENTS_PLAN.md §5.2): each answer's verdict (never what he wrote), then the end. */
function noteWarmup(
  exerciseId: string,
  answers: readonly WarmupAnswer[],
  sink: { append(events: readonly Event[]): void } | undefined,
): void {
  try {
    new EventLog(
      {
        sessionId: `warmup-${exerciseId}-${Date.now().toString(36)}`,
        studentId: 'local-anon',
        exerciseId,
        contentVersion: 'warmup',
      },
      defaultClock,
      sink ?? appEventStore(),
    ).append([
      ...answers.map(a => ({
        t: 'warmup' as const,
        questionId: 'warmup',
        stepId: a.id,
        action: 'answered' as const,
        verdict: a.verdict,
      })),
      {
        t: 'warmup' as const,
        questionId: 'warmup',
        stepId: 'end',
        action: 'done' as const,
        asked: answers.filter(a => a.verdict !== 'skipped').length,
      },
    ]);
  } catch {
    // The warm-up never stops for its notes.
  }
}

export function WarmupGate(p: WarmupGateProps) {
  const [store] = useState(() => p.store ?? appStore());
  const [seen, setSeen] = useState(
    () =>
      p.skip === true ||
      !p.warmup ||
      warmupSeen(loadProfile(store), p.exerciseId),
  );
  // Dev replays of a warm-up (`acts`) go straight to its questions.
  const [kindAsked, setKindAsked] = useState(
    () => p.acts !== undefined || warmupKindAsked(loadProfile(store)),
  );
  if (seen || !p.warmup) {
    return <>{p.children}</>;
  }
  if (!kindAsked) {
    return (
      <WarmupKindScreen
        onBack={p.onBack}
        onAnswer={a => {
          saveWarmupKind(store, a, p.eventSink);
          setKindAsked(true);
        }}
      />
    );
  }
  return (
    <WarmupScreen
      title={p.title}
      warmup={p.warmup}
      onBack={p.onBack}
      {...(p.acts && { acts: p.acts })}
      onDone={answers => {
        const now = Date.now();
        const profile = loadProfile(store) ?? emptyProfile(now);
        saveProfile(store, applyWarmup(profile, p.exerciseId, answers, now));
        noteWarmup(p.exerciseId, answers, p.eventSink);
        noteActiveDay(store, now);
        setSeen(true);
      }}
    />
  );
}
