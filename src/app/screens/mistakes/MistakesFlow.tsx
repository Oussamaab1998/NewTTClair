/**
 * «Mes erreurs» as one flow (docs/MISTAKES_PLAN.md, stage 3): the list
 * (5b) and «Revoir» (5c). It fills its parent: a page from the home, or a
 * layer over the lesson board from the end of a question (the board stays
 * where it was underneath). Read fresh from the error log each time it
 * opens. Every act is an `error_review` event (its own session, exerciseId
 * `mistakes`).
 */
import React, { useCallback, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { loadErrors } from '../../../mistakes/log';
import {
  errorView,
  errorViews,
  type ErrorFilter,
} from '../../../mistakes/view';
import { appStore } from '../../../storage/appStore';
import type { KeyValueStore } from '../../../storage/kv';
import type { Event, EventDraft } from '../../../telemetry/events';
import { defaultClock, EventLog } from '../../../telemetry/log';
import { appEventStore } from '../../appEventStore';
import { CATALOG, type CatalogEntry } from '../../exercises';
import { MistakeReview, type ReviewAct } from './MistakeReview';
import { MistakesList } from './MistakesList';

export interface MistakesFlowProps {
  onClose: () => void;
  /** Open on this error's «Revoir» (back goes to the list). */
  initialId?: string | null;
  store?: KeyValueStore;
  catalog?: readonly CatalogEntry[];
  eventSink?: { append(events: readonly Event[]): void };
}

type ReviewDraft = Omit<
  Extract<EventDraft, { t: 'error_review' }>,
  't' | 'questionId' | 'stepId'
>;

export function MistakesFlow(p: MistakesFlowProps) {
  const [store] = useState(() => p.store ?? appStore());
  const catalog = p.catalog ?? CATALOG;
  const [log] = useState(() => loadErrors(store));
  const views = useMemo(() => errorViews(log, catalog), [log, catalog]);
  const [filter, setFilter] = useState<ErrorFilter>('all');
  const [reviewId, setReviewId] = useState<string | null>(p.initialId ?? null);
  const events = useRef<EventLog | null>(null);
  const sink = p.eventSink;
  const emit = useCallback(
    (d: ReviewDraft) => {
      try {
        events.current ??= new EventLog(
          {
            sessionId: `errors-${Date.now().toString(36)}`,
            studentId: 'local-anon',
            exerciseId: 'mistakes',
            contentVersion: 'mistakes-v1',
          },
          defaultClock,
          sink ?? appEventStore(),
        );
        events.current.append([
          {
            t: 'error_review',
            questionId: 'errors',
            stepId: d.misconceptionId ?? 'list',
            ...d,
          },
        ]);
      } catch {
        // The screen never stops for its notes.
      }
    },
    [sink],
  );
  // Once per opening: the list, or the error it opened on.
  useState(() => {
    if (p.initialId) {
      emit({ action: 'open', misconceptionId: p.initialId });
    } else {
      emit({ action: 'list' });
    }
    return null;
  });

  const review = reviewId ? errorView(log, reviewId, catalog) : null;
  return (
    <View style={styles.fill} testID="errors-flow">
      {review ? (
        <MistakeReview
          key={review.id}
          v={review}
          onAct={(a: ReviewAct) => emit({ ...a, misconceptionId: review.id })}
          onBack={() => {
            setReviewId(null);
            emit({ action: 'list' });
          }}
        />
      ) : (
        <MistakesList
          views={views}
          filter={filter}
          onFilter={f => {
            setFilter(f);
            emit({ action: 'filter', filter: f });
          }}
          onReview={id => {
            setReviewId(id);
            emit({ action: 'open', misconceptionId: id });
          }}
          onBack={p.onClose}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});
