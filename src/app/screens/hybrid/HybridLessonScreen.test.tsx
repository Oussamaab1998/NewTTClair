import '../../../i18n';

import {
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
  within,
  act as rtlAct,
} from '@testing-library/react-native';
import React from 'react';
import { ScrollView } from 'react-native';

import type { Move, Mover } from '../../../hybrid/mover';
import { loadRecord } from '../../../hybrid/records';
import { createDoneRecord } from '../../../state/doneParts';
import { memoryStore, type KeyValueStore } from '../../../storage/kv';
import { CATALOG } from '../../exercises';
import { startQuestion } from '../../../hybrid/conductor/conductor';
import { passTour } from '../../../hybrid/tour/passTour';
import { theme } from '../../../theme';
import { HybridLessonScreen } from './HybridLessonScreen';
import { ExchangeView, StepCard } from './StepCard';
import type { TeacherAi } from './teacher';
import { hybridCtx, useHybridSession } from './useHybridSession';

const entry = CATALOG.find(e => e.id === 'bac2022c-sc-ex2')!;
const loaded = entry.result.ok ? entry.result.loaded : null;

const last = (id: string | RegExp) => screen.getAllByTestId(id).at(-1)!;
const tap = (id: string) => fireEvent.press(last(id));
/** The worksheet keys for a line as written on paper (÷ opens a denominator, = leaves it). */
const KEY: Record<string, string> = {
  '×': '*',
  '÷': 'div',
  '(': 'group',
  ')': 'close',
};
async function write(line: string) {
  for (const ch of line) {
    await tap(`worksheet-key-${KEY[ch] ?? ch}`);
  }
  await tap('worksheet-submit');
}
const flush = () => rtlAct(() => new Promise(r => setTimeout(r, 0)));
/** Where «الطريق» puts him: the map is only in the sheet (no strip over the card, owner 2026-11-11). */
async function onRoad(...ids: string[]) {
  await tap('board-tabs-road');
  const road = within(screen.getByTestId('road-tab'));
  for (const id of ids) {
    expect(road.getByTestId(id)).toBeOnTheScreen();
  }
  await tap('board-close');
}

async function renderQ(
  o: {
    questionId?: string;
    store?: KeyValueStore;
    mover?: Mover;
    teacher?: TeacherAi;
  } = {},
) {
  const store = o.store ?? memoryStore();
  const doneRecord = createDoneRecord(memoryStore());
  const onNext = jest.fn();
  const view = await render(
    <HybridLessonScreen
      loaded={loaded!}
      raw={entry.raw}
      questionId={o.questionId ?? '1'}
      onBack={() => {}}
      onNext={onNext}
      store={store}
      doneRecord={doneRecord}
      {...(o.mover && { mover: o.mover })}
      {...(o.teacher && { teacher: o.teacher })}
    />,
  );
  return { store, doneRecord, onNext, view };
}

/** A teacher that answers every question with one sentence (never a real call). */
function fakeTeacher() {
  return jest.fn<ReturnType<TeacherAi>, Parameters<TeacherAi>>(async () => ({
    ok: true,
    answer: {
      blocks: [
        { type: 'ar', runs: [{ ar: 'الكتيبة هاذي معناها الزوز مع بعض.' }] },
      ],
      source: 'ai',
      costUsd: 0.01,
    },
  }));
}

/** He asks the teacher on its own screen, then comes back to the board. */
async function askTeacher(text: string) {
  await tap('hybrid-teacher');
  expect(screen.getByTestId('teacher-screen')).toBeOnTheScreen();
  await fireEvent.changeText(screen.getByTestId('teacher-input'), text);
  await tap('teacher-send');
  await flush();
  await waitFor(() =>
    expect(screen.getByTestId('teacher-answer')).toBeOnTheScreen(),
  );
  await tap('teacher-close');
  expect(screen.queryByTestId('teacher-screen')).toBeNull();
}

/** «نبداو»: the trip's only act (the map is shown, he builds nothing). */
const startTrip = () => tap('paper-steps');

/** A mover he waits for: each call answers when the test releases it (a move, or none). */
function heldMover() {
  const held: ((m: Move | null) => void)[] = [];
  const mover = jest.fn<ReturnType<Mover>, Parameters<Mover>>(
    () => new Promise(r => held.push(r)),
  );
  const release = async (m: Move | null = null) => {
    await rtlAct(async () => {
      held.shift()?.(m);
    });
    await flush();
  };
  return { mover, release };
}

const say = (ar: string): Move['blocks'] => [{ type: 'ar', runs: [{ ar }] }];
const layout = (y: number, height = 100) => ({
  nativeEvent: { layout: { x: 0, y, width: 320, height } },
});

/** The last finished step folded above the card: opens it (its exchanges show). */
const openLastDone = () =>
  fireEvent.press(
    screen.getAllByTestId(/^collapsed-(?!.*-(?:chevron|body|reused)$)/).at(-1)!,
  );

describe('HybridLessonScreen: the paper first', () => {
  it('opens on the exam paper, this question highlighted, with the two ways to work it', async () => {
    await renderQ();
    const paper = within(screen.getByTestId('paper-first'));
    expect(paper.getByTestId('exercise-statement')).toBeOnTheScreen();
    expect(paper.getByTestId('board-q-1-current')).toBeOnTheScreen();
    expect(paper.getByTestId('board-q-3b-available')).toBeOnTheScreen();
    // Two ways, in this question's card (owner, 2026-11-22): the steps
    // first, then writing alone; no other button on the paper.
    const card = within(paper.getByTestId('board-q-1-current'));
    expect(card.getAllByRole('button').map(b => b.props.testID)).toEqual([
      'paper-steps',
      'paper-solo',
    ]);
    expect(paper.getAllByRole('button')).toHaveLength(2);
    await tap('paper-steps');
    expect(screen.queryByTestId('paper-first')).toBeNull();
    expect(screen.getByTestId('step-card')).toBeOnTheScreen();
    // The question's map is in «الطريق».
    await onRoad('trip-step-c_total-now', 'trip-step-c_fav-later');
  });

  it('a tap on the question card itself starts the steps', async () => {
    await renderQ();
    await tap('board-q-1-current');
    expect(screen.queryByTestId('paper-first')).toBeNull();
    expect(screen.getByTestId('step-card')).toBeOnTheScreen();
  });

  it('«نكتب الحل وحدي»: the solo sheet credits his line, «تعطّلت؟» hands over to the next step', async () => {
    await renderQ();
    await tap('paper-solo');
    expect(screen.getByTestId('solo-sheet')).toBeOnTheScreen();
    await write('10×9×8÷(3×2×1)=120');
    expect(screen.getByTestId('solo-word-solo_credit')).toBeOnTheScreen();
    await tap('solo-stuck');
    const handoff = within(screen.getByTestId('solo-handoff'));
    expect(handoff.getByTestId('solo-handoff-done')).toBeOnTheScreen();
    expect(handoff.getByTestId('solo-handoff-step-now')).toBeOnTheScreen();
    await tap('solo-handoff-go');
    expect(screen.queryByTestId('solo-sheet')).toBeNull();
    await onRoad('trip-step-c_total-done', 'trip-step-c_fav-now');
  });

  it("«الأستاذ» on the paper opens the teacher's own screen; the paper stays until he chooses", async () => {
    const teacher = fakeTeacher();
    await renderQ({ teacher });
    expect(screen.queryByTestId('chat-drawer')).toBeNull();
    await askTeacher('chnowa hedha');
    expect(teacher).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('paper-first')).toBeOnTheScreen();
    expect(screen.getByTestId('paper-steps')).toBeEnabled();
  });

  it('shows the trip again until he starts; after «نبداو» it is not shown again', async () => {
    const { store, view } = await renderQ();
    await view.unmount();
    const again = await renderQ({ store });
    expect(screen.getByTestId('paper-first')).toBeOnTheScreen();
    await startTrip();
    await again.view.unmount();
    await renderQ({ store });
    expect(screen.queryByTestId('paper-first')).toBeNull();
    expect(screen.getByTestId('step-card')).toBeOnTheScreen();
    await onRoad('trip-step-c_total-now');
  });

  it('question 2 started with question 1: step ① is found already, with his line', async () => {
    const { store } = await renderQ();
    await startTrip();
    await write('10×9×8÷(3×2×1)=120');
    await renderQ({ questionId: '2', store });
    const paper = within(screen.getByTestId('paper-first'));
    expect(paper.getByTestId('board-q-2-current')).toBeOnTheScreen();
    await startTrip();
    expect(screen.getByTestId('collapsed-c_total-reused')).toBeOnTheScreen();
    await onRoad('trip-step-c_total-done', 'trip-step-c_fav-now');
  });
});

describe('HybridLessonScreen: the instant path', () => {
  it('plays question 1 to the end with no AI: the trip, lines, pick, recipe, similar questions', async () => {
    const { store, doneRecord, onNext } = await renderQ();
    expect(screen.queryByTestId('line-input')).toBeNull();

    await startTrip();
    await onRoad('trip-step-c_total-now');

    await write('10×9×8÷(3×2×1)=120');
    // The finished step folds above with its exchanges; the next step
    // starts alone (owner, 2026-11-22). A tap opens it, another folds it.
    expect(screen.getByTestId('collapsed-c_total')).toBeOnTheScreen();
    expect(screen.queryByTestId('note-credit')).toBeNull();
    await tap('collapsed-c_total');
    expect(last('note-credit')).toBeOnTheScreen();
    expect(last('note-recap')).toBeOnTheScreen();
    await tap('collapsed-c_total');
    expect(screen.queryByTestId('collapsed-c_total-body')).toBeNull();
    await onRoad('trip-step-c_total-done');

    await write('4×15=60');
    await tap('pick-card-r_true');
    // The pick finished its step: it folds above, opened here to read it.
    await openLastDone();
    expect(screen.getByTestId('exchange-pick_ok')).toBeOnTheScreen();
    await openLastDone();
    await write('60÷120=1÷2');
    // His steps are done; «الطريق» is at the end of the map (the recipe).
    await onRoad('trip-step-c_ratio-done', 'trip-after-recipe-now');

    for (const id of ['rc_read', 'rc_total', 'rc_fav', 'rc_divide']) {
      await tap(`plan-card-${id}`);
    }
    await tap('plan-confirm');
    // The recipe finished its step: it folds above, opened here to read it.
    await openLastDone();
    expect(screen.getByTestId('exchange-recipe')).toBeOnTheScreen();
    await openLastDone();
    await onRoad('trip-after-similar-now');
    // A similar question is without help.
    expect(screen.queryByTestId('hybrid-dont-know')).toBeNull();

    await write('14×13×12÷(3×2×1)=364');
    await tap('similar-done');
    expect(screen.getByTestId('exchange-similar_review')).toBeOnTheScreen();
    await write('12×11×10÷(3×2×1)=220');
    await tap('similar-done');

    expect(screen.getByTestId('hybrid-ended')).toBeOnTheScreen();
    // Finished here, now: the end card's stamp pops once.
    expect(screen.getByTestId('hybrid-ended-pop')).toBeOnTheScreen();
    await onRoad('trip-finish-done', 'trip-after-similar-done');
    expect(screen.queryByTestId('step-card')).toBeNull();
    expect(screen.queryByTestId('chat-drawer')).toBeNull();
    // Every act was answered at once, for free.
    expect(screen.getByTestId('dev-overlay-last')).toHaveTextContent(
      'instant:similar_review $0.0000',
    );
    // The question counts as done, and its record is kept.
    expect(Object.keys(doneRecord.all())).toEqual(['bac2022c-sc-ex2/1']);
    expect(loadRecord(store, 'bac2022c-sc-ex2', '1')).toMatchObject({
      done: true,
      values: { total: '120', fav: '60', result: '1/2' },
      recipe: ['rc_read', 'rc_total', 'rc_fav', 'rc_divide'],
    });
    await tap('hybrid-next-question');
    expect(onNext).toHaveBeenCalledWith('2');
  });

  it('the worksheet writes a division over its whole divisor: no reading to ask', async () => {
    await renderQ();
    await startTrip();
    await write('10×9×8÷3×2×1=120');
    expect(screen.queryByTestId('hybrid-readback')).toBeNull();
    expect(screen.getByTestId('collapsed-c_total')).toBeOnTheScreen();
  });

  it('a probability line keeps its calculator under the page (no dock); the printed target is pinned (D97)', async () => {
    await renderQ();
    await startTrip();
    expect(screen.queryByTestId('hybrid-dock')).toBeNull();
    expect(
      within(screen.getByTestId('hybrid-main')).getByTestId('worksheet-key-1'),
    ).toBeOnTheScreen();
    // « BUT »: what the statement asks to show (« Montrer que P(A) = … »).
    expect(screen.getByTestId('hybrid-goal')).toBeOnTheScreen();
  });

  it('resumes an unfinished question where he left it', async () => {
    const { store, view } = await renderQ();
    await startTrip();
    await write('10×9×8÷(3×2×1)=120');
    // Closed here with his right line: the small flourish plays on its row.
    expect(screen.getByTestId('collapsed-c_total-celebrate')).toBeOnTheScreen();
    await view.unmount();
    await renderQ({ store });
    expect(screen.getByTestId('collapsed-c_total')).toBeOnTheScreen();
    // Opened again: the closed step does not celebrate a second time.
    expect(screen.queryByTestId('collapsed-c_total-celebrate')).toBeNull();
    await onRoad('trip-step-c_fav-now');
  });
});

describe('HybridLessonScreen: the AI tiers', () => {
  it('with no move, an act for the AI shows the prepared reply, and no help level is used up', async () => {
    await renderQ();
    await startTrip();
    await write('10×9×8÷(3×2×1)=120');
    await write('4×6=24');
    await flush();
    await waitFor(() =>
      expect(screen.queryByTestId('hybrid-waiting')).toBeNull(),
    );
    expect(last('exchange-undiagnosed')).toBeOnTheScreen();
    expect(screen.getByTestId('dev-overlay-last')).toHaveTextContent(
      'deep:undiagnosed $0.0000',
    );
    // The help ladder is still closed: the first «ما نعرفش» opens its first level.
    expect(screen.queryByTestId('ladder-1')).toBeNull();
    await tap('hybrid-dont-know');
    expect(screen.getByTestId('ladder-1')).toBeOnTheScreen();
    await onRoad('trip-step-c_fav-now');
  });

  it("shows the AI's move instead, and the route does not move", async () => {
    const move: Move = {
      blocks: [{ type: 'ar', runs: [{ ar: 'شوف السطر متاعك مرّة أخرى' }] }],
      component: null,
      tier: 'deep',
      costUsd: 0.012,
    };
    const mover = jest.fn<ReturnType<Mover>, Parameters<Mover>>(
      async () => move,
    );
    await renderQ({ mover });
    await startTrip();
    await write('10×9×8÷(3×2×1)=120');
    expect(mover).not.toHaveBeenCalled();
    await write('4×6=24');
    await flush();
    expect(
      await screen.findByText(/شوف السطر متاعك مرّة أخرى/),
    ).toBeOnTheScreen();
    expect(mover).toHaveBeenCalledTimes(1);
    expect(mover.mock.calls[0]![1].out).toMatchObject({
      tier: 'deep',
      reason: 'undiagnosed',
    });
    const x = last('exchange-undiagnosed');
    expect(within(x).getByTestId('hybrid-ai-mark')).toBeOnTheScreen();
    expect(within(x).queryByTestId('feedback-info')).toBeNull();
    await onRoad('trip-step-c_fav-now');
    expect(screen.getByTestId('dev-overlay-last')).toHaveTextContent(
      'deep:undiagnosed $0.0120',
    );
  });

  it('a question to the teacher never touches the step card, the AI moves or the help levels', async () => {
    const teacher = fakeTeacher();
    const { mover } = heldMover();
    await renderQ({ teacher, mover });
    await startTrip();
    await askTeacher('ma fhemtch chnowa n7seb');
    expect(teacher).toHaveBeenCalledTimes(1);
    expect(mover).not.toHaveBeenCalled();
    const card = screen.getByTestId('step-card');
    expect(within(card).queryAllByTestId(/^exchange-/)).toHaveLength(0);
    // The first «ما نعرفش» still opens the first help level.
    await tap('hybrid-dont-know');
    expect(screen.getByTestId('ladder-1')).toBeOnTheScreen();
  });

  it('after the full solution: the line to fill, empty, under it with what to do; copied, the step goes on (UX test B8)', async () => {
    await renderQ();
    await startTrip();
    for (let i = 0; i < 3; i++) {
      await tap('hybrid-dont-know');
    }
    // The third level holds the line to fill.
    const method = within(screen.getByTestId('ladder-3'));
    expect(method.getByTestId('ladder-fill')).toBeOnTheScreen();
    expect(screen.queryByTestId('hybrid-copy')).toBeNull();
    // «Montre-moi la solution complète».
    await tap('hybrid-dont-know');
    expect(screen.queryByTestId('hybrid-dont-know')).toBeNull();
    // The line to fill left the help: one line, under the solution, empty.
    expect(
      within(screen.getByTestId('ladder-3')).queryByTestId('ladder-fill'),
    ).toBeNull();
    expect(screen.getAllByTestId('ladder-fill')).toHaveLength(1);
    const copy = within(screen.getByTestId('hybrid-copy'));
    expect(
      copy.getByText('Recopie-la dans les cases, puis Valider.'),
    ).toBeOnTheScreen();
    expect(copy.getByTestId('ladder-slot-0')).toHaveProp('value', '');
    expect(copy.getByTestId('ladder-fill-confirm')).toBeDisabled();
    // He copies it: the step counts and the road goes on.
    await fireEvent.press(copy.getByTestId('ladder-chip-10'));
    await fireEvent.press(copy.getByTestId('ladder-chip-3'));
    await fireEvent.changeText(copy.getByTestId('ladder-slot-2'), '120');
    await fireEvent.press(copy.getByTestId('ladder-fill-confirm'));
    await flush();
    await onRoad('trip-step-c_fav-now');
    // Closed after the full solution was shown: no flourish.
    expect(screen.getByTestId('collapsed-c_total')).toBeOnTheScreen();
    expect(screen.queryByTestId('collapsed-c_total-celebrate')).toBeNull();
  });
});

describe('HybridLessonScreen: the sheets', () => {
  it('«الطريق» during the trip: the same map, nothing done yet', async () => {
    await renderQ();
    await tap('board-tabs-road');
    const sheet = within(screen.getByTestId('road-tab'));
    expect(sheet.getByTestId('trip-q-1-current')).toBeOnTheScreen();
    expect(sheet.getByTestId('trip-step-c_total-now')).toBeOnTheScreen();
    expect(sheet.getByTestId('trip-step-c_total-tag')).toHaveTextContent(
      'On commence ici',
    );
    expect(sheet.queryByTestId(/^trip-line-/)).toBeNull();
  });

  it('«الطريق» follows him: done ✓ with his line, the station now, the later ones; its segment opens it', async () => {
    await renderQ();
    await startTrip();
    await tap('board-tabs-road');
    let road = within(screen.getByTestId('road-tab'));
    expect(road.getByTestId('trip-step-c_total-now')).toBeOnTheScreen();
    expect(road.getByTestId('trip-step-c_total-tag')).toHaveTextContent(
      'Tu es ici',
    );
    expect(road.getByTestId('trip-step-c_fav-later')).toBeOnTheScreen();
    await tap('board-close');

    await write('10×9×8÷(3×2×1)=120');
    await write('4×15=60');
    await tap('pick-card-r_true');
    await tap('board-tabs-road');
    road = within(screen.getByTestId('road-tab'));
    expect(road.getByTestId('trip-step-c_total-done')).toBeOnTheScreen();
    expect(road.getByTestId('trip-line-c_total')).toBeOnTheScreen();
    expect(road.getByTestId('trip-step-c_fav-done')).toBeOnTheScreen();
    expect(road.getByTestId('trip-line-c_fav')).toBeOnTheScreen();
    expect(road.getByTestId('trip-step-c_ratio-now')).toBeOnTheScreen();
    expect(road.getByTestId('trip-finish-later')).toBeOnTheScreen();
    expect(road.getByTestId('trip-after-recipe-later')).toBeOnTheScreen();
    await tap('board-close');

    await write('60÷120=1÷2');
    await tap('board-tabs-road');
    road = within(screen.getByTestId('road-tab'));
    expect(road.getByTestId('trip-step-c_ratio-done')).toBeOnTheScreen();
    expect(road.getByTestId('trip-finish-done')).toBeOnTheScreen();
    expect(road.getByTestId('trip-after-recipe-now')).toBeOnTheScreen();
    expect(road.getByTestId('trip-after-similar-later')).toBeOnTheScreen();
  });

  it('show his steps, the exam paper and what he found: only what he earned', async () => {
    await renderQ();
    await startTrip();
    await write('10×9×8÷(3×2×1)=120');

    await tap('board-tabs-exercise');
    expect(screen.getByTestId('exercise-tab')).toBeOnTheScreen();
    expect(screen.getByTestId('board-q-1-current')).toBeOnTheScreen();
    // The data of the statement are marked; the map showed the words (none tapped).
    expect(
      screen.getAllByTestId(/^exercise-statement-text-data-/),
    ).toHaveLength(3);
    expect(screen.queryByTestId(/^exercise-statement-text-tapped-/)).toBeNull();
    // P(A) = 1/2 is given by the statement; p(B) is not his yet.
    expect(screen.getByTestId('board-result-p_A_1_2-given')).toBeOnTheScreen();
    expect(screen.queryByTestId(/^board-result-p_B_2_2/)).toBeNull();

    await tap('sheet-tabs-road');
    const road = within(screen.getByTestId('road-tab'));
    expect(road.getByTestId('trip-have-1')).toBeOnTheScreen();
    expect(road.getByTestId('trip-goal-fr')).toBeOnTheScreen();
    expect(road.getByTestId('trip-step-c_total-done')).toBeOnTheScreen();
    expect(road.getByTestId('trip-line-c_total')).toBeOnTheScreen();
    expect(road.getByTestId('trip-step-c_fav-now')).toBeOnTheScreen();
    expect(road.getByTestId('trip-step-c_ratio-later')).toBeOnTheScreen();
    expect(road.queryByTestId('trip-line-c_fav')).toBeNull();
    expect(road.queryByTestId('road-method-card')).toBeNull();
    // The exercise from above is folded to one line; a tap opens it.
    expect(road.getByTestId('trip-overview-toggle')).toHaveTextContent(
      /Question1sur4/,
    );
    expect(road.queryByTestId('trip-q-2')).toBeNull();
    await fireEvent.press(road.getByTestId('trip-overview-toggle'));
    expect(road.getByTestId('trip-q-2')).toBeOnTheScreen();

    await tap('sheet-tabs-found');
    expect(screen.getByTestId('found-q-1')).toBeOnTheScreen();
    for (const fill of screen.getAllByTestId('skeleton-fill-total')) {
      expect(fill).toHaveTextContent('120');
    }
    expect(screen.queryByTestId('skeleton-fill-fav')).toBeNull();
    expect(screen.getAllByTestId('skeleton-blank-fav').length).toBeGreaterThan(
      0,
    );
    expect(screen.getByTestId('skeleton-blank-result')).toBeOnTheScreen();
    expect(screen.queryByTestId('found-card-1')).toBeNull();

    await tap('board-close');
    expect(screen.queryByTestId('board-sheet')).toBeNull();
  });

  it('question 2 shows question 1 in «اللي لقيناه» from its record', async () => {
    const { store } = await renderQ();
    await startTrip();
    await write('10×9×8÷(3×2×1)=120');
    await write('4×15=60');
    await tap('pick-card-r_true');
    await write('60÷120=1÷2');
    await renderQ({ questionId: '2', store });
    await tap('board-tabs-found');
    const q1 = screen.getByTestId('found-q-1');
    expect(
      within(q1).getAllByTestId('skeleton-fill-result')[0],
    ).toHaveTextContent('1/2');
    expect(screen.getByTestId('found-q-2')).toBeOnTheScreen();
  });
});

describe('HybridLessonScreen: the small case', () => {
  it('shows «الصندوق الصغير»: he lists its groups, his lines go under it, then back to the question', async () => {
    const move: Move = {
      blocks: [{ type: 'ar', runs: [{ ar: 'نجرّبو على صندوق صغير' }] }],
      component: null,
      tier: 'deep',
      costUsd: 0.012,
      case: { id: 'C1', spec: { kind: 'urn', reds: 2, blacks: 3, k: 3, j: 1 } },
    };
    let calls = 0;
    const mover: Mover = async () => (++calls === 1 ? move : null);
    await renderQ({ mover });
    await startTrip();
    expect(screen.queryByTestId('case-panel')).toBeNull();
    await write('4×6=24');
    await flush();
    await waitFor(() =>
      expect(screen.getByTestId('case-panel')).toBeOnTheScreen(),
    );
    expect(screen.getByTestId('case-balls')).toHaveTextContent(
      'R1  R2  N1  N2  N3',
    );
    expect(screen.getByTestId('case-drawn')).toHaveTextContent('3');

    // He lists one group (the engine checks it on the case: r1, r2, n1).
    for (const id of ['r1', 'r2', 'n1']) {
      await tap(`list-ball-${id}`);
    }
    await tap('list-add');
    await tap('list-done');
    await flush();
    await waitFor(() =>
      expect(screen.queryByTestId('hybrid-waiting')).toBeNull(),
    );
    expect(last('exchange-case_line')).toBeOnTheScreen();

    // A line about the case goes under «الصندوق الصغير» on his page.
    await write('5×4×3÷(3×2×1)=10');
    await flush();
    await waitFor(() =>
      expect(screen.queryByTestId('hybrid-waiting')).toBeNull(),
    );
    const labels = screen.getAllByTestId(/^worksheet-step-\d+$/);
    expect(labels.at(-1)).toHaveTextContent(/La petite boîte/);
    expect(labels[0]).not.toHaveTextContent(/La petite boîte/);

    await tap('case-back');
    expect(screen.queryByTestId('case-panel')).toBeNull();
    expect(screen.getByTestId('dev-overlay-last')).toHaveTextContent(
      /^instant:case_back/,
    );
    await onRoad('trip-step-c_total-now');
  });
});

describe('the readback choice of the conductor', () => {
  it('a line sent without a reading is asked about; his choice is sent with the line', async () => {
    const store = memoryStore();
    const { result } = await renderHook(() =>
      useHybridSession({
        loaded: loaded!,
        raw: entry.raw,
        questionId: '1',
        store,
        doneRecord: createDoneRecord(memoryStore()),
      }),
    );
    expect(result.current.touring).toBe(true);
    expect(result.current.frame).toBeNull();
    for (const a of passTour(result.current.ctx)) {
      await rtlAct(async () => {
        result.current.send(a);
      });
    }
    expect(result.current.touring).toBe(false);
    expect(result.current.road.ready).toBe(true);
    await rtlAct(async () => {
      result.current.send({ kind: 'line', raw: '720/3*2*1=120' });
    });
    expect(result.current.readback).toEqual({
      literal: '720/3*2*1=120',
      grouped: '720/(3*2*1)=120',
    });
    expect(result.current.frame?.frameId).toBe('m1.c_total');
    await rtlAct(async () => {
      result.current.chooseReadback('grouped');
    });
    expect(result.current.readback).toBeNull();
    expect(result.current.state.nodeLines.total).toBe('720/(3*2*1)=120');
    expect(result.current.frame?.frameId).toBe('m1.c_fav');
  });

  it('the step card shows both readings and sends the one he taps', async () => {
    const ctx = hybridCtx(loaded!, entry.raw, '1')!;
    const step = ctx.frames.get('m1.c_total')!;
    const onReadback = jest.fn();
    await render(
      <StepCard
        frame={{
          frameId: step.id,
          type: 'lines',
          prompt: null,
          header: null,
          hintsLeft: 2,
          ladder: null,
        }}
        step={step}
        stage={0}
        similarLines={[]}
        next={null}
        exchanges={[]}
        readback={{ literal: '720/3*2*1=120', grouped: '720/(3*2*1)=120' }}
        waiting={false}
        state={startQuestion(ctx)}
        levelOf={() => 'unknown'}
        experiment={undefined}
        live={{
          onEvent: () => {},
          onResult: () => {},
          handle: { current: null },
        }}
        onAct={() => {}}
        onReadback={onReadback}
        onFinishMove={() => {}}
        onFinishPicture={() => {}}
      />,
    );
    expect(screen.getByTestId('hybrid-readback')).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId('hybrid-readback-literal'));
    expect(onReadback).toHaveBeenCalledWith('literal');
  });
});

describe('HybridLessonScreen: the step card while he waits, on a case, and folded', () => {
  it('while the AI is asked: his act at once, the typing bubble, every action off and dimmed («كمّلت» too)', async () => {
    const { mover, release } = heldMover();
    await renderQ({ mover });
    await startTrip();
    await write('10×9×8÷(3×2×1)=120');
    // His line goes to the AI: it shows at once, the bubble under it, «نثبّت» spins.
    await write('4×6=24');
    let x = within(last('exchange-undiagnosed'));
    expect(x.getByTestId('student-bubble')).toBeOnTheScreen();
    expect(x.getByTestId('hybrid-waiting')).toBeOnTheScreen();
    expect(screen.getByTestId('worksheet-submit-busy')).toBeOnTheScreen();
    expect(screen.getByTestId('worksheet-key-1')).toBeDisabled();
    await release({
      blocks: say('جرّب بالأداة هذي'),
      component: {
        name: 'Urn',
        props: { mode: 'select' },
        experiment: loaded!.exercise.experiment ?? null,
        caseId: null,
      },
      tier: 'deep',
      costUsd: 0.01,
    });
    expect(screen.queryByTestId('hybrid-waiting')).toBeNull();
    expect(screen.getByTestId('hybrid-component-done')).toBeEnabled();
    expect(screen.getByTestId('hybrid-dont-know')).toBeEnabled();

    // «ما نعرفش» twice: the help levels open at once, with no AI call and no chip.
    await tap('hybrid-dont-know');
    expect(screen.getByTestId('ladder-1')).toBeOnTheScreen();
    await tap('hybrid-dont-know');
    expect(screen.getByTestId('ladder-2')).toBeOnTheScreen();
    expect(mover).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId('his-chip')).toBeNull();
    expect(screen.queryByTestId('hybrid-waiting')).toBeNull();
    expect(screen.getByTestId('hybrid-dont-know')).toBeEnabled();
    x = within(last(/^exchange-/));
    expect(x.queryByTestId('hybrid-waiting')).toBeNull();
  });

  it('on a small box the case card is the only place to act: the paper folds, «ما نعرفش» hides, the component is a picture; back, the paper returns', async () => {
    const move: Move = {
      blocks: say('نجرّبو على صندوق صغير'),
      component: {
        name: 'Urn',
        props: { mode: 'select' },
        experiment: loaded!.exercise.experiment ?? null,
        caseId: 'B1',
      },
      tier: 'deep',
      costUsd: 0.012,
      case: { id: 'B1', spec: { kind: 'box', n: 4, k: 2 } },
    };
    let calls = 0;
    const mover: Mover = async () => (++calls === 1 ? move : null);
    await renderQ({ mover });
    await startTrip();
    expect(screen.queryByTestId('paper-folded')).toBeNull();
    // A line the engine cannot place goes to the AI: its move opens the box.
    await write('4×6=24');
    await flush();
    await waitFor(() =>
      expect(screen.getByTestId('case-panel')).toBeOnTheScreen(),
    );
    expect(screen.getByTestId('case-balls')).toHaveTextContent('a  b  c  d');
    expect(screen.getByTestId('paper-folded')).toHaveTextContent(
      'الورقة: نرجعولها بعد الصندوق الصغير',
    );
    const hidden = { includeHiddenElements: true };
    expect(screen.getByTestId('step-input', hidden)).not.toBeVisible();
    expect(screen.queryByTestId('worksheet-key-1')).toBeNull();
    expect(screen.queryByTestId('hybrid-dont-know')).toBeNull();
    expect(screen.queryByTestId('hybrid-component-done')).toBeNull();
    // His earlier line is kept on the folded paper.
    expect(screen.getAllByTestId(/^worksheet-line-/, hidden)).toHaveLength(1);

    await tap('case-back');
    expect(screen.queryByTestId('case-panel')).toBeNull();
    expect(screen.queryByTestId('paper-folded')).toBeNull();
    expect(screen.getByTestId('step-input')).toBeVisible();
    expect(screen.getAllByTestId(/^worksheet-line-/)).toHaveLength(1);
    expect(screen.getByTestId('hybrid-dont-know')).toBeEnabled();
    // The case's component stays a picture once he left the case.
    expect(screen.queryByTestId('hybrid-component-done')).toBeNull();
  });

  it('older answers fold to one line (his acts stay); a tap opens one', async () => {
    await renderQ();
    await startTrip();
    await write('10');
    const first = last(/^exchange-/);
    expect(within(first).queryByTestId('reply-fold')).toBeNull();
    expect(within(first).queryAllByTestId(/^feedback-/).length).toBeGreaterThan(
      0,
    );
    await write('4×6=24');
    await flush();
    const xs = screen.getAllByTestId(/^exchange-/);
    expect(xs).toHaveLength(2);
    const older = within(xs[0]!);
    // Folded: his line, and one line of the answer.
    expect(older.getByTestId('student-bubble')).toBeOnTheScreen();
    expect(older.getByTestId('reply-fold')).toHaveTextContent(/^◂/);
    expect(older.queryAllByTestId(/^feedback-/)).toHaveLength(0);
    // The newest stays open.
    expect(within(xs[1]!).queryByTestId('reply-fold')).toBeNull();
    await fireEvent.press(older.getByTestId('reply-fold'));
    expect(older.getByTestId('reply-fold')).toHaveTextContent('▾');
    expect(older.queryAllByTestId(/^feedback-/).length).toBeGreaterThan(0);
  });

  it('the screen shows the top of what appears, never moves while he touches it, and never jumps to the end on a case', async () => {
    const scrollTo = ScrollView.prototype.scrollTo as jest.Mock;
    const scrollToEnd = ScrollView.prototype.scrollToEnd as jest.Mock;
    const move: Move = {
      blocks: say('نجرّبو على صندوق صغير'),
      component: null,
      tier: 'deep',
      costUsd: 0.012,
      case: { id: 'B1', spec: { kind: 'box', n: 4, k: 2 } },
    };
    let calls = 0;
    const mover: Mover = async () => (++calls === 1 ? move : null);
    await renderQ({ mover });
    await startTrip();
    const main = screen.getByTestId('hybrid-main');
    await fireEvent(main, 'layout', layout(0, 600));
    await fireEvent(
      screen.getByTestId('step-card'),
      'layout',
      layout(200, 900),
    );
    scrollTo.mockClear();
    scrollToEnd.mockClear();

    // A new exchange low on the card: its top comes into view.
    await write('10');
    await fireEvent(last(/^exchange-/), 'layout', layout(700));
    await waitFor(() =>
      expect(scrollTo).toHaveBeenCalledWith({
        y: 200 + 700 - theme.space.sm,
        animated: true,
      }),
    );

    // His finger on the screen: nothing moves (the AI's move opens a box).
    scrollTo.mockClear();
    await fireEvent(main, 'touchStart');
    await write('4×6=24');
    await fireEvent(last(/^exchange-/), 'layout', layout(800));
    await flush();
    await new Promise(r => setTimeout(r, 120));
    expect(scrollTo).not.toHaveBeenCalled();
    await fireEvent(main, 'touchEnd');

    // On the case, groups he adds grow the card: the screen stays.
    await waitFor(() =>
      expect(screen.getByTestId('case-panel')).toBeOnTheScreen(),
    );
    await new Promise(r => setTimeout(r, 120));
    scrollTo.mockClear();
    for (const id of ['a', 'b']) {
      await tap(`list-ball-${id}`);
    }
    await tap('list-add');
    await fireEvent(main, 'contentSizeChange', 320, 2400);
    await new Promise(r => setTimeout(r, 120));
    expect(scrollToEnd).not.toHaveBeenCalled();
    expect(scrollTo).not.toHaveBeenCalled();
  });
});

describe('a known mistake brings its picture (docs/VISUALS_AUDIT.md F1)', () => {
  const ex4 = CATALOG.find(e => e.id === 'bac2022c-ex4')!;
  const ex4Loaded = ex4.result.ok ? ex4.result.loaded : null;

  it('the value at 0 for the limit: its slider under the message, kept in the record once he writes again', async () => {
    const store = memoryStore();
    const { result } = await renderHook(() =>
      useHybridSession({
        loaded: ex4Loaded!,
        raw: ex4.raw,
        questionId: 'A2',
        store,
        doneRecord: createDoneRecord(memoryStore()),
      }),
    );
    const send = (a: Parameters<typeof result.current.send>[0]) =>
      rtlAct(async () => {
        result.current.send(a);
      });
    for (const a of passTour(result.current.ctx)) {
      await send(a);
    }
    for (let guard = 0; guard < 12; guard++) {
      const id = result.current.frame?.frameId;
      if (id === 'mA2.c_limit' || id === undefined) {
        break;
      }
      const f = result.current.ctx.frames.get(id)!.frame;
      await send(
        f.type === 'cards'
          ? { kind: 'choice', optionId: f.cards.find(c => c.truth === 'true')!.id }
          : { kind: 'line', raw: 'f(x)=e^(-x)/(e^(-2x)+1)' },
      );
    }
    expect(result.current.frame?.frameId).toBe('mA2.c_limit');
    await send({ kind: 'line', raw: '1/(1+1)' });
    const said = result.current.card.at(-1)?.said;
    expect(
      said?.kind === 'parts' && said.parts.map(x => x.kind),
    ).toEqual(['feedback', 'note', 'picture']);
    expect(
      loadRecord(store, 'bac2022c-ex4', 'A2')?.components ?? [],
    ).toEqual([]);
    await send({ kind: 'line', raw: '0/(0+1)' });
    expect(loadRecord(store, 'bac2022c-ex4', 'A2')?.components).toEqual([
      expect.objectContaining({
        frameId: 'mA2.c_limit',
        name: 'LimitExplorer',
        source: 'content',
      }),
    ]);
  });

  it('live while it is the newest answer, a picture to look at after', async () => {
    const x = {
      id: 'h1',
      his: [],
      said: {
        kind: 'parts' as const,
        parts: [
          {
            kind: 'picture' as const,
            on: 'value_at_0_vs_limit',
            prompt: { ar: [{ ar: 'حرّك لليمين.' }] },
            component: {
              component: 'LimitExplorer' as const,
              props: {
                fn: 'f_ex4',
                numerator: 'f_ex4_num',
                denominator: 'f_ex4_den',
                startX: 0,
              },
            },
          },
        ],
      },
      pending: false,
      tier: 'instant' as const,
      reason: 'slip_first' as const,
    };
    const events: unknown[] = [];
    const live = {
      onEvent: (e: unknown) => events.push(e),
      onResult: () => {},
      handle: React.createRef<never>(),
    };
    const { rerender } = await render(<ExchangeView x={x} live={live} />);
    expect(
      screen.getByTestId('mistake-picture-value_at_0_vs_limit'),
    ).toBeOnTheScreen();
    expect(screen.getByTestId('limit-x')).toHaveTextContent('x = 0');
    const increment = () =>
      fireEvent(screen.getByTestId('limit-slider-h1:0'), 'accessibilityAction', {
        nativeEvent: { actionName: 'increment' },
      });
    await increment();
    expect(screen.getByTestId('limit-x')).toHaveTextContent('x = 0,5');
    expect(events).toEqual([
      expect.objectContaining({ name: 'x_changed', payload: expect.objectContaining({ x: 0.5 }) }),
    ]);
    // His next act: the picture stays, to look at.
    await rerender(<ExchangeView x={x} live={null} />);
    await increment();
    expect(events).toHaveLength(1);
  });
});
