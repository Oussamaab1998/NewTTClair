/**
 * «Des questions ?» under a help level (D111): folded with its count, the
 * three prepared questions, a tap shows his bubble and the prepared answer
 * at once (no call), the others stay listed with ✓ once read, «Ça t'a
 * aidé ?», and «Explique autrement» hands the question and its answer to
 * the help AI. Every step logs a `help_question` event. The help AI is the
 * free stand-in: never a real call.
 */
import '../../../../i18n';

import { act, fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import { cannedHelp, type HelpAi } from '../../../../ai/help';
import { ladderFor } from '../../../../content/help/help';
import type { Ladder } from '../../../../content/help/schema';
import {
  questionCtx,
  startQuestion,
} from '../../../../hybrid/conductor/conductor';
import '../../../../method/library';
import { memoryStore } from '../../../../storage/kv';
import type { Event } from '../../../../telemetry/events';
import { CATALOG } from '../../../exercises';
import { AiHelpPanel } from './AiHelpPanel';
import { QuestionsPanel, questionAbout } from './QuestionsPanel';
import { AiHelpContext, useAiHelp } from './useAiHelp';

const TREE = 'bac2022p-sc-ex2';
const FRAME = 'mt1.c_path';
const entry = CATALOG.find(e => e.id === TREE)!;
const loaded = entry.result.ok ? entry.result.loaded : null;
const ladder = ladderFor(TREE, 't1', FRAME)!;
const questions = ladder.questions!;
const [first, second] = questions as [
  (typeof questions)[number],
  (typeof questions)[number],
];

function Board({
  ai,
  events,
  of = ladder,
}: {
  ai: HelpAi | null;
  events: Event[];
  of?: Ladder;
}) {
  const [q] = React.useState(() => {
    const ctx = questionCtx(loaded!, entry.raw as never, 't1');
    return { ctx, state: startQuestion(ctx) };
  });
  const [store] = React.useState(() => memoryStore());
  const help = useAiHelp({
    ai,
    budget: null,
    store,
    ctx: q.ctx,
    state: q.state,
    eventSink: { append: e => events.push(...e) },
  });
  return (
    <AiHelpContext.Provider value={help}>
      <AiHelpPanel frameId={FRAME} level={1} ladder={of} />
      <QuestionsPanel frameId={FRAME} level={1} ladder={of} />
    </AiHelpContext.Provider>
  );
}

const flush = async () => {
  await act(async () => {
    await new Promise(r => setTimeout(r, 0));
  });
};

const questionEvents = (events: Event[]) =>
  events.filter(e => e.t === 'help_question') as (Event & {
    action: string;
    helpQuestionId?: string;
    helped?: boolean;
  })[];

describe('«Des questions ?» under a help level', () => {
  it('the tree has three prepared questions on this step', () => {
    expect(questions).toHaveLength(3);
  });

  it('draws nothing on a step without prepared questions', async () => {
    const bare: Ladder = { ...ladder };
    delete bare.questions;
    await render(<Board ai={null} events={[]} of={bare} />);
    expect(screen.queryByTestId('questions')).toBeNull();
  });

  it('folds to one line with its count, then lists the three questions', async () => {
    const events: Event[] = [];
    await render(<Board ai={null} events={events} />);
    expect(screen.getByText('Des questions ?')).toBeTruthy();
    expect(screen.getByText('3')).toBeTruthy();
    expect(screen.queryByTestId(`questions-row-${first.id}`)).toBeNull();
    await fireEvent.press(screen.getByTestId('questions-fold'));
    expect(screen.getByText('Les élèves se demandent souvent :')).toBeTruthy();
    for (const x of questions) {
      expect(screen.getByTestId(`questions-row-${x.id}`)).toBeTruthy();
    }
    expect(questionEvents(events).map(e => e.action)).toEqual(['open']);
    expect(questionEvents(events)[0]).toMatchObject({
      questionId: 't1',
      stepId: FRAME,
    });
  });

  it('a tap shows the prepared answer at once, the others stay listed, ✓ once read', async () => {
    const events: Event[] = [];
    await render(<Board ai={null} events={events} />);
    await fireEvent.press(screen.getByTestId('questions-fold'));
    await fireEvent.press(screen.getByTestId(`questions-row-${first.id}`));
    expect(screen.getByTestId(`questions-answer-${first.id}`)).toBeTruthy();
    expect(screen.getByText('Le prof répond')).toBeTruthy();
    expect(screen.getByText('Réponse préparée · tout de suite')).toBeTruthy();
    expect(screen.getByText('Les autres questions :')).toBeTruthy();
    // The question read is not listed again under its answer.
    expect(screen.queryByTestId(`questions-row-${first.id}`)).toBeNull();
    expect(screen.getByTestId(`questions-row-${second.id}`)).toBeTruthy();
    // No help AI here: no «Explique autrement».
    expect(screen.queryByTestId('questions-explain')).toBeNull();
    await fireEvent.press(screen.getByTestId('questions-yes'));
    await fireEvent.press(screen.getByTestId('questions-back'));
    expect(screen.queryByTestId(`questions-answer-${first.id}`)).toBeNull();
    expect(screen.getByTestId(`questions-row-${first.id}`)).toBeTruthy();
    expect(screen.getAllByText('✓')).toHaveLength(1);
    expect(
      questionEvents(events).map(e => [e.action, e.helpQuestionId, e.helped]),
    ).toEqual([
      ['open', undefined, undefined],
      ['tap', first.id, undefined],
      ['feedback', first.id, true],
    ]);
  });

  it('«Explique autrement» hands the question and its prepared answer to the help AI', async () => {
    const events: Event[] = [];
    const ai = jest.fn(cannedHelp({ delayMs: 0 }));
    await render(<Board ai={ai} events={events} />);
    await fireEvent.press(screen.getByTestId('questions-fold'));
    await fireEvent.press(screen.getByTestId(`questions-row-${second.id}`));
    await fireEvent.press(screen.getByTestId('questions-explain'));
    await flush();
    expect(ai).toHaveBeenCalledTimes(1);
    const req = ai.mock.calls[0]![0];
    expect(req.kind).toBe('explain');
    expect(req.about).toBe(questionAbout(second));
    expect(req.about).toContain('Question: ');
    expect(req.about).toContain('Prepared answer: ');
    // The AI's answer shows in «Demande au prof»; the prepared one closes.
    expect(screen.getByTestId('aihelp-answer')).toBeTruthy();
    expect(screen.queryByTestId(`questions-answer-${second.id}`)).toBeNull();
    expect(questionEvents(events).map(e => e.action)).toEqual([
      'open',
      'tap',
      'explain',
    ]);
    expect(
      events.filter(e => e.t === 'ai_help').map(e => (e as { action: string }).action),
    ).toEqual(['asked', 'shown']);
  });

  it('the AI never sees a prepared question it was not asked about', async () => {
    const ai = jest.fn(cannedHelp({ delayMs: 0 }));
    await render(<Board ai={ai} events={[]} />);
    await fireEvent.press(screen.getByTestId('aihelp-ask-explain'));
    await flush();
    expect(ai.mock.calls[0]![0].about).toBe('');
  });
});
