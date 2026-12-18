/**
 * The board's decision-data events (docs/EVENTS_PLAN.md §5.2), played on a
 * real question (bac2022p-sc-ex2, t1) through useHybridSession, plus the
 * cases a short play does not reach (actEvents alone).
 */
import '../../../i18n';

import { act as rtlAct, renderHook } from '@testing-library/react-native';

import type { StudentAct } from '../../../ai/checks/autoCheck';
import type {
  ActOut,
  ConductorState,
  FrameProgress,
  FrameView,
} from '../../../hybrid/conductor/types';
import { passTour } from '../../../hybrid/tour/passTour';
import { createDoneRecord } from '../../../state/doneParts';
import { memoryStore } from '../../../storage/kv';
import { EventSchema, type Event } from '../../../telemetry/events';
import { toUpload } from '../../../telemetry/upload/filter';
import { CATALOG } from '../../exercises';
import { actEvents, type ActInput } from './boardEvents';
import { useHybridSession } from './useHybridSession';

const EX = 'bac2022p-sc-ex2';
const entry = CATALOG.find(e => e.id === EX)!;
const loaded = entry.result.ok ? entry.result.loaded : null;
const WRONG = '2/3+1/4=11/12';
const A_AND_F = '(2/3)*(1/4)=1/6';
const NA_AND_F = '(5/12)-(1/6)=1/4';

const STAMPED = ['id', 'ts', 'sessionId', 'studentId', 'contentVersion', 'durationMs'];
const strip = (e: Event) =>
  Object.fromEntries(Object.entries(e).filter(([k]) => !STAMPED.includes(k)));

async function board(events: Event[]) {
  return renderHook(() =>
    useHybridSession({
      loaded: loaded!,
      raw: entry.raw,
      questionId: 't1',
      store: memoryStore(),
      doneRecord: createDoneRecord(memoryStore()),
      eventSink: { append: e => events.push(...e) },
    }),
  );
}

describe('on the board', () => {
  it('opens, judges his lines, opens help, settles the step, shows the next one, and is left', async () => {
    const events: Event[] = [];
    const { result, unmount } = await board(events);
    for (const a of passTour(result.current.ctx)) {
      await rtlAct(async () => {
        result.current.send(a);
      });
    }
    for (const a of [
      { kind: 'line', raw: WRONG },
      { kind: 'dont_know' },
      { kind: 'line', raw: A_AND_F },
    ] as StudentAct[]) {
      await rtlAct(async () => {
        result.current.send(a);
      });
    }
    await unmount();
    const ours = events.filter(e => e.t !== 'error_noted');
    expect(ours.map(strip)).toEqual([
      { exerciseId: EX, questionId: 't1', stepId: 'q', t: 'question', action: 'start' },
      { exerciseId: EX, questionId: 't1', stepId: 'mt1.c_path', t: 'step', action: 'shown', kind: 'lines' },
      {
        exerciseId: EX,
        questionId: 't1',
        stepId: 'mt1.c_path',
        t: 'line',
        result: 'wrong',
        act: 'line',
        misconceptionId: 'mut.adds_along_path',
      },
      { exerciseId: EX, questionId: 't1', stepId: 'mt1.c_path', t: 'help', action: 'level', level: 1 },
      { exerciseId: EX, questionId: 't1', stepId: 'mt1.c_path', t: 'line', result: 'right', act: 'line' },
      {
        exerciseId: EX,
        questionId: 't1',
        stepId: 'mt1.c_path',
        t: 'step',
        action: 'settled',
        how: 'after_help',
        wrong: 1,
        helpLevel: 1,
      },
      { exerciseId: EX, questionId: 't1', stepId: 'mt1.c_split', t: 'step', action: 'shown', kind: 'cards' },
      {
        exerciseId: EX,
        questionId: 't1',
        stepId: 'q',
        t: 'question',
        action: 'leave',
        settled: 1,
        revealed: 0,
        lastStep: 'mt1.c_split',
      },
    ]);
    // Times are active times; one board session; every event valid and sendable without his line.
    const settled = ours.find(e => e.t === 'step' && e.action === 'settled')!;
    expect(settled.durationMs).toBeGreaterThanOrEqual(0);
    expect(new Set(events.map(e => e.sessionId)).size).toBe(1);
    expect(events[0]!.sessionId).toMatch(/^board-bac2022p-sc-ex2-t1-/);
    for (const e of events) {
      expect(EventSchema.safeParse(e).success).toBe(true);
      expect(JSON.stringify(toUpload(e))).not.toContain('11/12');
    }
  });

  it('written alone to the end: the sheet opens, both steps settle, the question is done and part_done is in the log', async () => {
    const events: Event[] = [];
    const { result, unmount } = await board(events);
    for (const a of [
      { kind: 'solo' },
      { kind: 'line', raw: NA_AND_F },
      { kind: 'line', raw: A_AND_F },
    ] as StudentAct[]) {
      await rtlAct(async () => {
        result.current.send(a);
      });
    }
    expect(result.current.ended).toBe(true);
    await unmount();
    expect(events.map(strip)).toEqual([
      { exerciseId: EX, questionId: 't1', stepId: 'q', t: 'question', action: 'start' },
      { exerciseId: EX, questionId: 't1', stepId: 'solo', t: 'solo', action: 'open' },
      { exerciseId: EX, questionId: 't1', stepId: 'solo', t: 'line', result: 'right', act: 'line', solo: true },
      { exerciseId: EX, questionId: 't1', stepId: 'mt1.c_rest', t: 'step', action: 'settled', how: 'solo' },
      { exerciseId: EX, questionId: 't1', stepId: 'solo', t: 'line', result: 'right', act: 'line', solo: true },
      { exerciseId: EX, questionId: 't1', stepId: 'mt1.c_path', t: 'step', action: 'settled', how: 'solo' },
      {
        exerciseId: EX,
        questionId: 't1',
        stepId: 'q',
        t: 'question',
        action: 'done',
        settled: 2,
        revealed: 0,
      },
      {
        exerciseId: EX,
        questionId: 't1',
        stepId: 'board',
        t: 'part_done',
        counted: 2,
        answered: 2,
        revealed: 0,
      },
    ]);
  });
});

describe('actEvents alone', () => {
  const progress = (p: Partial<FrameProgress> = {}): FrameProgress => ({
    attempts: 0,
    dontKnows: 0,
    hints: 0,
    slips: {},
    shown: [],
    lines: [],
    stage: 0,
    listFails: 0,
    ...p,
  });
  const state = (s: Partial<ConductorState>): ConductorState =>
    ({ at: 0, done: false, progress: progress(), solo: null, ...s }) as ConductorState;
  const frame = (frameId: string, type: FrameView['type'] = 'lines') =>
    ({ frameId, type }) as FrameView;
  const out = (reason: ActOut['reason']): ActOut => ({
    tier: 'instant',
    reason,
    reply: [],
    advanced: false,
  });
  const input = (o: Partial<ActInput>): ActInput => ({
    questionId: 'q1',
    a: { kind: 'line', raw: 'x' },
    out: out('credit'),
    before: state({}),
    after: state({}),
    frameBefore: frame('f1'),
    frameAfter: frame('f1'),
    touringBefore: false,
    touringAfter: false,
    misconceptionId: null,
    step: { ms: 1200, ai: false, revealed: false },
    ...o,
  });

  it('a wrong line the engine does not know is counted as unknown, an unreadable one as invalid', () => {
    expect(actEvents(input({ out: out('undiagnosed') })).drafts).toEqual([
      { t: 'line', questionId: 'q1', stepId: 'f1', result: 'wrong', act: 'line', unknown: true },
    ]);
    expect(actEvents(input({ out: out('unreadable') })).drafts[0]).toMatchObject({
      result: 'invalid',
    });
  });

  it('the ladder end shows the answer: revealed, then the step settles after the reveal', () => {
    const before = state({ progress: progress({ ladder: 3, dontKnows: 4, attempts: 2 }) });
    const shown = actEvents(input({ a: { kind: 'dont_know' }, out: out('reveal'), before, after: before }));
    expect(shown.revealed).toBe(true);
    expect(shown.drafts).toEqual([
      { t: 'step', questionId: 'q1', stepId: 'f1', action: 'revealed', wrong: 2, durationMs: 1200 },
    ]);
    const then = actEvents(
      input({
        before,
        after: state({ at: 1 }),
        frameAfter: frame('f2', 'cards'),
        step: { ms: 3000, ai: false, revealed: true },
      }),
    );
    expect(then.drafts.slice(1)).toEqual([
      {
        t: 'step',
        questionId: 'q1',
        stepId: 'f1',
        action: 'settled',
        how: 'after_reveal',
        wrong: 2,
        helpLevel: 3,
        durationMs: 3000,
      },
      { t: 'step', questionId: 'q1', stepId: 'f2', action: 'shown', kind: 'cards' },
    ]);
    expect(then.shown).toBe(true);
  });

  it('settled at the first try, or after an AI answer', () => {
    const moved = { after: state({ at: 1 }), frameAfter: frame('f2') };
    expect(actEvents(input(moved)).drafts[1]).toMatchObject({ how: 'first_try', wrong: 0, helpLevel: 0 });
    expect(
      actEvents(input({ ...moved, step: { ms: 5, ai: true, revealed: false } })).drafts[1],
    ).toMatchObject({ how: 'after_ai' });
  });

  it('a component says itself whether it is right; help and moves are no answer', () => {
    const comp = (correct: boolean | null): StudentAct => ({
      kind: 'component',
      events: [],
      result: { correct, details: null },
    });
    expect(actEvents(input({ a: comp(false), out: out('component_result') })).drafts[0]).toMatchObject({
      result: 'wrong',
      act: 'component',
    });
    expect(actEvents(input({ a: comp(null), out: out('component_result') })).drafts).toEqual([]);
    expect(actEvents(input({ a: { kind: 'free', text: 'x' }, out: out('free_text') })).drafts).toEqual([]);
    expect(actEvents(input({ a: { kind: 'dont_know' }, out: out('stuck_again') })).drafts).toEqual([]);
  });

  it('back from the sheet to the steps: closed, and the step he goes on with is shown', () => {
    const e = actEvents(
      input({
        a: { kind: 'steps' },
        out: out('handoff'),
        before: state({ solo: { on: true, from: 0, done: [] } }),
        after: state({ at: 1, solo: { on: false, from: 0, done: [] } }),
        frameAfter: frame('f2'),
      }),
    );
    expect(e.drafts).toEqual([
      { t: 'solo', questionId: 'q1', stepId: 'solo', action: 'close' },
      { t: 'step', questionId: 'q1', stepId: 'f2', action: 'shown', kind: 'lines' },
    ]);
  });
});
