/**
 * «Demande au prof» on the board (D110): the buttons under a help level, the
 * wait, the answer card and its fold, the line when Le prof rests, the
 * offline card, three presses at most, and the `ai_help` events. The help AI
 * is the free stand-in or a fake: never a real call.
 */
import '../../../../i18n';

import { act, fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import { createBudget, type AiBudget } from '../../../../ai/budget/monthly';
import { cannedHelp, noHelp, type HelpAi } from '../../../../ai/help';
import { ladderFor } from '../../../../content/help/help';
import {
  questionCtx,
  startQuestion,
} from '../../../../hybrid/conductor/conductor';
import '../../../../method/library';
import { memoryLedger } from '../../../../planner/llm/costCap';
import { memoryStore } from '../../../../storage/kv';
import type { Event } from '../../../../telemetry/events';
import { CATALOG } from '../../../exercises';
import { AiHelpPanel } from './AiHelpPanel';
import { AiHelpContext, useAiHelp } from './useAiHelp';

const TREE = 'bac2022p-sc-ex2';
const entry = CATALOG.find(e => e.id === TREE)!;
const loaded = entry.result.ok ? entry.result.loaded : null;
const ladder = ladderFor(TREE, 't1', 'mt1.c_path')!;
const FRAME = 'mt1.c_path';

function Board({
  ai,
  budget = null,
  events,
}: {
  ai: HelpAi | null;
  budget?: AiBudget | null;
  events: Event[];
}) {
  const [q] = React.useState(() => {
    const ctx = questionCtx(loaded!, entry.raw as never, 't1');
    return { ctx, state: startQuestion(ctx) };
  });
  const [store] = React.useState(() => memoryStore());
  const help = useAiHelp({
    ai,
    budget,
    store,
    ctx: q.ctx,
    state: q.state,
    eventSink: { append: e => events.push(...e) },
  });
  return (
    <AiHelpContext.Provider value={help}>
      <AiHelpPanel frameId={FRAME} level={1} ladder={ladder} />
    </AiHelpContext.Provider>
  );
}

const flush = async () => {
  await act(async () => {
    await new Promise(r => setTimeout(r, 0));
  });
};

describe('«Demande au prof» under a help level', () => {
  it('draws nothing without the board’s provider or a help AI', async () => {
    await render(<AiHelpPanel frameId={FRAME} level={1} ladder={ladder} />);
    expect(screen.queryByTestId('aihelp-ask')).toBeNull();
    await render(<Board ai={null} events={[]} />);
    expect(screen.queryByTestId('aihelp-ask')).toBeNull();
  });

  it('asks, waits, shows the answer, folds it, and logs every step', async () => {
    const events: Event[] = [];
    await render(<Board ai={cannedHelp({ delayMs: 0 })} events={events} />);
    expect(screen.getByText('Pas encore clair ? Demande au prof :')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('aihelp-ask-example'));
    await flush();
    expect(screen.getByTestId('aihelp-answer')).toBeTruthy();
    expect(screen.getByText('Un autre exemple')).toBeTruthy();
    expect(screen.getByText('Le prof · pour toi')).toBeTruthy();
    // No warm-up and no errors on file: no chips.
    expect(screen.queryByTestId('aihelp-chips')).toBeNull();
    // While the answer is open, the buttons rest.
    expect(screen.queryByTestId('aihelp-ask')).toBeNull();
    await fireEvent.press(screen.getByTestId('aihelp-yes'));
    await fireEvent.press(screen.getByTestId('aihelp-back'));
    expect(screen.getByTestId('aihelp-folded')).toBeTruthy();
    expect(screen.getByTestId('aihelp-ask')).toBeTruthy();
    const help = events.filter(e => e.t === 'ai_help');
    expect(help.map(e => (e as { action: string }).action)).toEqual([
      'asked',
      'shown',
      'feedback',
    ]);
    expect(help[0]).toMatchObject({
      stepId: FRAME,
      kind: 'example',
      level: '1',
      press: 1,
      model: 'sonnet',
    });
  });

  it('brings the buttons back on «Non»', async () => {
    await render(<Board ai={cannedHelp({ delayMs: 0 })} events={[]} />);
    await fireEvent.press(screen.getByTestId('aihelp-ask-explain'));
    await flush();
    expect(screen.getByText('Autrement dit')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('aihelp-no'));
    expect(screen.getByTestId('aihelp-ask')).toBeTruthy();
  });

  it('allows three presses on a level, then rests', async () => {
    await render(<Board ai={cannedHelp({ delayMs: 0 })} events={[]} />);
    for (let i = 0; i < 3; i++) {
      await fireEvent.press(screen.getByTestId('aihelp-ask-explain'));
      await flush();
      await fireEvent.press(screen.getByTestId('aihelp-back'));
    }
    expect(screen.getAllByTestId('aihelp-folded')).toHaveLength(3);
    expect(screen.queryByTestId('aihelp-ask')).toBeNull();
  });

  it('says when Le prof is back once the month is spent, with no call', async () => {
    const month = memoryLedger();
    month.add(8);
    const budget = createBudget({ month, day: memoryLedger() });
    const ai = jest.fn(cannedHelp({ delayMs: 0 }));
    await render(<Board ai={ai} budget={budget} events={[]} />);
    expect(screen.getByTestId('aihelp-spent')).toBeTruthy();
    expect(screen.queryByTestId('aihelp-ask')).toBeNull();
    expect(ai).not.toHaveBeenCalled();
  });

  it('offers to try again when no answer comes', async () => {
    await render(<Board ai={noHelp} events={[]} />);
    await fireEvent.press(screen.getByTestId('aihelp-ask-explain'));
    await flush();
    expect(screen.getByTestId('aihelp-offline')).toBeTruthy();
    expect(screen.getByTestId('aihelp-retry')).toBeTruthy();
  });
});
