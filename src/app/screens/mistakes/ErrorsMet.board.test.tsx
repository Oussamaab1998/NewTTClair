/**
 * The end of a question on the board (mockup 5a): the error the engine
 * named in it is shown with «Revoir», which opens «Mes erreurs» over the
 * board; closing it gives the board back as it was.
 */
import '../../../i18n';

import {
  act as rtlAct,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react-native';
import React from 'react';

import { stepKey, type ResolvedAnswer } from '../../../content/loader';
import { fractionToPlain } from '../../../engine/format';
import { act, startQuestion } from '../../../hybrid/conductor/conductor';
import { noExtras, saveResume } from '../../../hybrid/records';
import { passTour } from '../../../hybrid/tour/passTour';
import { createDoneRecord } from '../../../state/doneParts';
import { memoryStore } from '../../../storage/kv';
import { CATALOG } from '../../exercises';
import { HybridLessonScreen } from '../hybrid/HybridLessonScreen';
import { hybridCtx } from '../hybrid/useHybridSession';

const ID = 'bac2022p-sc-ex2';
const entry = CATALOG.find(e => e.id === ID)!;
const loaded = entry.result.ok ? entry.result.loaded : null;
const last = (id: string) => screen.getAllByTestId(id).at(-1)!;
const tap = (id: string) => fireEvent.press(last(id));
const flush = () => rtlAct(() => new Promise(r => setTimeout(r, 0)));

it('the error made on the last question is at the end, and «Revoir» opens over the board', async () => {
  const ctx = hybridCtx(loaded!, entry.raw, 't1')!;
  // He is on the last step: the twist similar question.
  let s = startQuestion(ctx);
  for (const a of passTour(ctx)) {
    s = act(ctx, s, a).state;
  }
  s = { ...s, at: s.route.length - 1 };
  const simId = s.route[s.at]!;
  const answer = ctx.loaded.answers.get(stepKey.main('t1', simId)) as Extract<
    ResolvedAnswer,
    { graph: unknown }
  >;
  const slip = answer.table.kept.find(c => c.id === 'adds_along_path')!;
  const store = memoryStore();
  saveResume(store, ctx, s, noExtras());

  await render(
    <HybridLessonScreen
      loaded={loaded!}
      raw={entry.raw}
      questionId="t1"
      onBack={() => {}}
      store={store}
      doneRecord={createDoneRecord(memoryStore())}
      devActs={[
        {
          type: 'line',
          raw: `${slip.exprs[0]!}=${fractionToPlain(slip.value)}`,
        },
      ]}
    />,
  );
  await flush();
  await tap('similar-done');
  await waitFor(() =>
    expect(screen.getByTestId('hybrid-ended')).toBeOnTheScreen(),
  );
  expect(
    screen.getByTestId('errors-met-mut.adds_along_path'),
  ).toHaveTextContent(/Additionner les branches d’un même chemin/);

  await tap('errors-met-review-mut.adds_along_path');
  expect(screen.getByTestId('error-review')).toBeOnTheScreen();
  await tap('errors-back');
  expect(screen.getByTestId('errors-list')).toBeOnTheScreen();
  await tap('errors-back');
  expect(screen.queryByTestId('errors-flow')).toBeNull();
  // The board is as it was, at the end of the question.
  expect(screen.getByTestId('hybrid-ended')).toBeOnTheScreen();
});
