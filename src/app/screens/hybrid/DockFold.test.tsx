/**
 * The writing dock folds when a help level opens (D121, mockup option A).
 * On a line step the dock (the line, «Valider», the chips, the keys) took
 * about 60% of the screen, and a worked example opened by «Je ne sais pas»
 * was cut off under it after its first line. Now a help level that opens
 * folds the dock to one bar, «J'écris ma ligne»; one tap on the bar brings
 * back his line exactly as he left it, and the help stays where it is.
 * A pick has no dock: nothing folds there. Every fold and unfold is logged
 * (`dock` events, hard rule 5).
 */
import '../../../i18n';

import {
  act as rtlAct,
  fireEvent,
  render,
  renderHook,
  screen,
  within,
} from '@testing-library/react-native';
import React from 'react';
import { ScrollView } from 'react-native';

import { passTour } from '../../../hybrid/tour/passTour';
import { createDoneRecord } from '../../../state/doneParts';
import { memoryStore } from '../../../storage/kv';
import type { Event } from '../../../telemetry/events';
import { CATALOG } from '../../exercises';
import { HybridLessonScreen } from './HybridLessonScreen';
import { useHybridSession } from './useHybridSession';

/** A line with x first (lc1A1a), and a pick first (ln1A1a1). */
const LINE = { id: '3s-se-limites-continuite-ex1', q: 'lc1A1a' };
const PICK = { id: '4s-m-ln-ex1', q: 'ln1A1a1' };

function entryOf(id: string) {
  const e = CATALOG.find(x => x.id === id)!;
  if (!e.result.ok) {
    throw new Error(e.result.errors.join('\n'));
  }
  return { loaded: e.result.loaded, raw: e.raw };
}

/** The board on the question's first step, past its trip; its events in `events`. */
async function openOn(at: { id: string; q: string }) {
  const { loaded, raw } = entryOf(at.id);
  const store = memoryStore();
  const { result, unmount } = await renderHook(() =>
    useHybridSession({
      loaded,
      raw,
      questionId: at.q,
      store,
      doneRecord: createDoneRecord(memoryStore()),
    }),
  );
  for (const a of passTour(result.current.ctx)) {
    await rtlAct(async () => {
      result.current.send(a);
    });
  }
  const frame = result.current.frame!;
  await unmount();
  const events: Event[] = [];
  await render(
    <HybridLessonScreen
      loaded={loaded}
      raw={raw}
      questionId={at.q}
      onBack={() => {}}
      store={store}
      doneRecord={createDoneRecord(memoryStore())}
      eventSink={{ append: e => events.push(...e) }}
    />,
  );
  return { frame, events };
}

const dockEvents = (events: readonly Event[]) =>
  events.filter(e => e.t === 'dock');
const dock = () => within(screen.getByTestId('hybrid-dock'));
const press = (id: string) => fireEvent.press(screen.getByTestId(id));
const wait = (ms: number) =>
  rtlAct(() => new Promise<void>(r => setTimeout(r, ms)));
const layout = (y: number, height = 100) => ({
  nativeEvent: { layout: { x: 0, y, width: 320, height } },
});

describe('a help level folds the dock on a line step (D121)', () => {
  it('opening a help level folds the dock to its «J’écris ma ligne» bar', async () => {
    const { frame, events } = await openOn(LINE);
    expect(frame.type).toBe('lines');
    // Before: the line, «Valider» and the keys of x are in the dock.
    expect(dock().getByTestId('worksheet-key-x')).toBeOnTheScreen();
    expect(dock().getByTestId('worksheet-submit')).toBeOnTheScreen();

    await press('hybrid-dont-know');
    expect(screen.getByTestId('ladder-1')).toBeOnTheScreen();
    // The dock is one bar: no line, no «Valider», no chips, no keys.
    const bar = dock().getByTestId('worksheet-unfold');
    expect(bar).toHaveTextContent("J'écris ma ligne");
    expect(dock().queryByTestId('worksheet-draft')).toBeNull();
    expect(dock().queryByTestId('worksheet-submit')).toBeNull();
    expect(dock().queryByTestId('worksheet-key-x')).toBeNull();
    expect(dock().queryByTestId('worksheet-tile-0')).toBeNull();

    // The next level opens on a folded dock: it stays folded, not logged twice.
    await press('hybrid-dont-know');
    expect(screen.getByTestId('ladder-2')).toBeOnTheScreen();
    expect(dock().getByTestId('worksheet-unfold')).toBeOnTheScreen();
    expect(dockEvents(events)).toHaveLength(1);
  });

  it('a tap on the bar unfolds the dock with his line kept as he typed it, and the help stays where it is', async () => {
    const scrollTo = ScrollView.prototype.scrollTo as jest.Mock;
    await openOn(LINE);
    for (const k of ['x', '+', '1']) {
      await press(`worksheet-key-${k}`);
    }
    expect(dock().getByTestId('worksheet-draft')).toHaveTextContent(/x\+1/);

    // The board and the card are laid out: the screen can move.
    await fireEvent(screen.getByTestId('hybrid-main'), 'layout', layout(0, 600));
    await fireEvent(screen.getByTestId('step-card'), 'layout', layout(200, 900));
    scrollTo.mockClear();
    await press('hybrid-dont-know');
    expect(dock().queryByTestId('worksheet-draft')).toBeNull();
    // The screen brings the help's top into view (B6), then is watched.
    await fireEvent(screen.getByTestId('ladder-1'), 'layout', layout(700));
    await wait(150);
    expect(scrollTo).toHaveBeenCalledTimes(1);
    scrollTo.mockClear();

    await press('worksheet-unfold');
    expect(dock().queryByTestId('worksheet-unfold')).toBeNull();
    expect(dock().getByTestId('worksheet-key-x')).toBeOnTheScreen();
    expect(dock().getByTestId('worksheet-draft')).toHaveTextContent(/x\+1/);
    expect(dock().getByTestId('worksheet-submit')).toBeEnabled();
    // The help is still open, and the screen did not move.
    expect(screen.getByTestId('ladder-1')).toBeOnTheScreen();
    await wait(150);
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('logs the fold (automatic, a help level) and the unfold (his tap), on the step', async () => {
    const { frame, events } = await openOn(LINE);
    await press('hybrid-dont-know');
    await press('worksheet-unfold');
    expect(dockEvents(events)).toEqual([
      expect.objectContaining({
        t: 'dock',
        action: 'fold',
        via: 'help',
        questionId: LINE.q,
        stepId: frame.frameId,
        exerciseId: LINE.id,
      }),
      expect.objectContaining({
        t: 'dock',
        action: 'unfold',
        via: 'tap',
        questionId: LINE.q,
        stepId: frame.frameId,
      }),
    ]);
    // In the board's own session, like its other events.
    expect(events.every(e => e.sessionId.startsWith('board-'))).toBe(true);
  });

  it('his finger taking the board up folds it too, logged as his scroll', async () => {
    const { events } = await openOn(LINE);
    const main = screen.getByTestId('hybrid-main');
    const at = (y: number) => ({
      nativeEvent: {
        contentOffset: { x: 0, y },
        contentSize: { width: 320, height: 2000 },
        layoutMeasurement: { width: 320, height: 600 },
      },
    });
    await fireEvent.scroll(main, at(300));
    await fireEvent(main, 'touchStart');
    await fireEvent.scroll(main, at(200));
    await fireEvent(main, 'touchEnd');
    expect(dock().getByTestId('worksheet-unfold')).toBeOnTheScreen();
    expect(dockEvents(events)).toEqual([
      expect.objectContaining({ action: 'fold', via: 'scroll' }),
    ]);
  });
});

describe('a pick is not affected (D121)', () => {
  it('a help level on a card step opens with no dock to fold, and logs no dock event', async () => {
    const { frame, events } = await openOn(PICK);
    expect(frame.type).toBe('cards');
    expect(screen.queryByTestId('hybrid-dock')).toBeNull();
    await press('hybrid-dont-know');
    expect(screen.getByTestId('ladder-1')).toBeOnTheScreen();
    expect(screen.queryByTestId('hybrid-dock')).toBeNull();
    expect(screen.queryByTestId('worksheet-unfold')).toBeNull();
    // Its cards are still there to pick.
    expect(screen.getByTestId('cards-pick')).toBeOnTheScreen();
    expect(dockEvents(events)).toEqual([]);
  });
});
