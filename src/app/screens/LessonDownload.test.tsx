/**
 * «Téléchargement de l'exercice…» (docs/BACKEND_PLAN.md §6.10): offline it
 * says so with «Réessayer»; a retry that works opens the lesson; every
 * action is a `lesson_download` event.
 */
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import '../../i18n';
import i18n from '../../i18n';
import type { Event } from '../../telemetry/events';
import type { DownloadResult } from '../lessons/remote';
import { LessonDownload } from './LessonDownload';

beforeAll(() => i18n.changeLanguage('fr'));

it('says offline, retries, then opens the lesson', async () => {
  const results: DownloadResult[] = [
    { ok: false, reason: 'offline' },
    { ok: true, version: 'abcdef0123456789', bytes: 1200, fromNetwork: true },
  ];
  const download = jest.fn(async () => results.shift() as DownloadResult);
  const onReady = jest.fn();
  const events: Event[] = [];
  await render(
    <LessonDownload
      exerciseId="bac2026c-ex2"
      download={download}
      onReady={onReady}
      onBack={jest.fn()}
      eventSink={{ append: e => events.push(...e) }}
    />,
  );
  expect(await screen.findByText(i18n.t('download.offline'))).toBeTruthy();
  await act(async () => {
    await fireEvent.press(screen.getByTestId('lesson-download-retry'));
  });
  expect(download).toHaveBeenCalledTimes(2);
  expect(onReady).toHaveBeenCalledTimes(1);
  const actions = events.map(e => (e.t === 'lesson_download' ? e.action : e.t));
  expect(actions).toEqual(['started', 'failed', 'retry', 'started', 'done']);
  expect(events[1]).toMatchObject({ reason: 'offline', exerciseId: 'bac2026c-ex2' });
});

it('«Retour» goes back without opening', async () => {
  const onBack = jest.fn();
  const onReady = jest.fn();
  await render(
    <LessonDownload
      exerciseId="bac2026c-ex2"
      download={async () => ({ ok: false, reason: 'not_listed' })}
      onReady={onReady}
      onBack={onBack}
    />,
  );
  expect(await screen.findByText(i18n.t('download.notReady'))).toBeTruthy();
  await fireEvent.press(screen.getByTestId('lesson-download-back'));
  expect(onBack).toHaveBeenCalledTimes(1);
  expect(onReady).not.toHaveBeenCalled();
});
