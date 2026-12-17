/**
 * «Téléchargement de l'exercice…» (docs/BACKEND_PLAN.md §6.10): shown when
 * a lesson that is not on the phone is opened. It downloads the lesson,
 * then opens it; on a failure it says why in plain words, with «Réessayer»
 * and «Retour». Every action is an event (`lesson_download`).
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import type { DownloadResult, FetchFailure } from '../lessons/remote';
import { defaultClock, EventLog } from '../../telemetry/log';
import type { Event, EventDraft } from '../../telemetry/events';
import { theme } from '../../theme';
import { AccountScreen, Button, exerciseTitle } from './account/parts';

type Draft = Extract<EventDraft, { t: 'lesson_download' }>;
type Action = Draft['action'];

export function LessonDownload({
  exerciseId,
  download,
  onReady,
  onBack,
  eventSink,
}: {
  exerciseId: string;
  /** Downloads (or confirms) the lesson; never throws. */
  download: (exerciseId: string) => Promise<DownloadResult>;
  onReady: () => void;
  onBack: () => void;
  eventSink?: { append(events: readonly Event[]): void } | undefined;
}) {
  const { t } = useTranslation();
  const [failed, setFailed] = useState<FetchFailure | null>(null);
  const [attempt, setAttempt] = useState(0);
  const events = useRef<EventLog | null>(null);
  const log = useCallback(
    (action: Action, extra: Omit<Partial<Draft>, 't' | 'action'> = {}) => {
      try {
        events.current ??= new EventLog(
          {
            sessionId: `lesson-${Date.now().toString(36)}`,
            studentId: 'local-anon',
            exerciseId,
            contentVersion: 'lesson-download-v1',
          },
          defaultClock,
          eventSink,
        );
        events.current.append([
          {
            t: 'lesson_download',
            action,
            ...extra,
            questionId: 'lesson',
            stepId: action,
          } as EventDraft,
        ]);
      } catch {
        // The download never stops for its notes.
      }
    },
    [eventSink, exerciseId],
  );

  useEffect(() => {
    let live = true;
    const t0 = Date.now();
    setFailed(null);
    log('started');
    download(exerciseId).then(r => {
      if (!live) {
        return;
      }
      if (r.ok) {
        log('done', { bytes: r.bytes, ms: Date.now() - t0 });
        onReady();
      } else {
        log('failed', { reason: r.reason, ms: Date.now() - t0 });
        setFailed(r.reason);
      }
    });
    return () => {
      live = false;
    };
    // One download per attempt.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt]);

  const name = exerciseTitle(exerciseId);
  const message =
    failed === null
      ? null
      : failed === 'offline'
      ? t('download.offline')
      : failed === 'not_listed' || failed === 'no_server'
      ? t('download.notReady')
      : t('download.failed');
  return (
    <AccountScreen
      testID="lesson-download"
      onBack={() => {
        log('back');
        onBack();
      }}
    >
      <View style={styles.box}>
        {name !== null && (
          <Text style={styles.name} accessibilityLanguage="fr">
            {name}
          </Text>
        )}
        {failed === null ? (
          <>
            <ActivityIndicator color={theme.color.ink} />
            <Text style={styles.title} accessibilityRole="header">
              {t('download.title')}
            </Text>
            <Text style={styles.hint}>{t('download.hint')}</Text>
          </>
        ) : (
          <>
            <Text style={styles.title} testID="lesson-download-failed">
              {message}
            </Text>
            <Button
              label={t('download.retry')}
              testID="lesson-download-retry"
              onPress={() => {
                log('retry');
                setAttempt(a => a + 1);
              }}
            />
            <Button
              label={t('download.back')}
              kind="secondary"
              testID="lesson-download-back"
              onPress={() => {
                log('back');
                onBack();
              }}
            />
          </>
        )}
      </View>
    </AccountScreen>
  );
}

const styles = StyleSheet.create({
  box: {
    gap: theme.space.lg,
    alignItems: 'stretch',
    paddingTop: theme.space.section,
  },
  name: {
    ...theme.font.header,
    color: theme.color.textPrimary,
    textAlign: 'center',
  },
  title: {
    ...theme.font.body,
    color: theme.color.textPrimary,
    textAlign: 'center',
  },
  hint: {
    ...theme.font.small,
    color: theme.color.textSecondary,
    textAlign: 'center',
  },
});
