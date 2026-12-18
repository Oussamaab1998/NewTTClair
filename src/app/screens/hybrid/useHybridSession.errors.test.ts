/**
 * «Mes erreurs» on the board (docs/MISTAKES_PLAN.md, stage 1): an act whose
 * line the engine names is noted in the error log with an `error_noted`
 * event; his right line then is its fix; «ابدا من جديد» forgets them.
 */
import '../../../i18n';

import { act as rtlAct, renderHook } from '@testing-library/react-native';

import { clearExerciseProgress } from '../../../hybrid/records';
import { passTour } from '../../../hybrid/tour/passTour';
import { loadErrors } from '../../../mistakes/log';
import { createDoneRecord } from '../../../state/doneParts';
import { memoryStore } from '../../../storage/kv';
import type { Event } from '../../../telemetry/events';
import { CATALOG } from '../../exercises';
import { useHybridSession } from './useHybridSession';

const EX = 'bac2022p-sc-ex2';
const entry = CATALOG.find(e => e.id === EX)!;
const loaded = entry.result.ok ? entry.result.loaded : null;

test('a named error is noted with its event, then fixed by his right line, then forgotten on reset', async () => {
  const store = memoryStore();
  const events: Event[] = [];
  const { result } = await renderHook(() =>
    useHybridSession({
      loaded: loaded!,
      raw: entry.raw,
      questionId: 't1',
      store,
      doneRecord: createDoneRecord(memoryStore()),
      eventSink: { append: e => events.push(...e) },
    }),
  );
  for (const a of passTour(result.current.ctx)) {
    await rtlAct(async () => {
      result.current.send(a);
    });
  }
  await rtlAct(async () => {
    result.current.send({ kind: 'line', raw: '2/3+1/4=11/12' });
  });
  const seen = () => loadErrors(store).entries['mut.adds_along_path']?.seen;
  expect(seen()).toEqual([
    expect.objectContaining({
      questionId: 't1',
      line: '2/3+1/4=11/12',
      fixed: null,
    }),
  ]);
  // The board's other events (docs/EVENTS_PLAN.md §5.2) are boardEvents.test.ts's.
  const noted = () => events.filter(e => e.t === 'error_noted');
  expect(noted().map(e => e.t)).toEqual(['error_noted']);
  expect(noted()[0]).toMatchObject({
    exerciseId: EX,
    questionId: 't1',
    stepId: 'mt1.c_path',
    misconceptionId: 'mut.adds_along_path',
    source: 'line',
  });

  await rtlAct(async () => {
    result.current.send({ kind: 'line', raw: '2/3*1/4=1/6' });
  });
  expect(seen()![0]!.fixed).toBe('2/3*1/4=1/6');
  // A right line is no error: no event for it.
  expect(noted()).toHaveLength(1);

  clearExerciseProgress(store, EX, ['t1', 't2', 't3', 't4']);
  expect(loadErrors(store).entries).toEqual({});
});
