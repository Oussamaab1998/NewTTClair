import { memoryStore } from '../storage/kv';
import {
  CHECK_AFTER_DAYS,
  ERRORS_KEY,
  SEEN_MAX,
  dayStart,
  dueErrors,
  emptyErrors,
  errorState,
  forgetExercise,
  loadErrors,
  noteError,
  noteFix,
  notePractice,
  saveErrors,
  type ErrorLog,
  type ErrorNote,
} from './log';

/** Local time, so days are his days whatever the machine's zone. */
const at = (day: number, hour = 10) => new Date(2026, 10, day, hour).getTime();

const note = (over: Partial<ErrorNote> = {}): ErrorNote => ({
  id: 'mut.adds_along_path',
  at: at(19),
  exerciseId: 'bac2022p-sc-ex2',
  questionId: 't1',
  frameId: 'mt1.c_path',
  node: 'a_and_f',
  kind: 'line',
  line: '2/3+1/4=11/12',
  ...over,
});

const ID = 'mut.adds_along_path';
const entryOf = (log: ErrorLog) => log.entries[ID]!;
const right = ['right', 'right', 'right'] as const;

describe('the record', () => {
  it('keeps when and where he made it, his line, then his corrected line', () => {
    let log = noteError(emptyErrors(), note());
    expect(entryOf(log).seen).toEqual([
      expect.objectContaining({
        questionId: 't1',
        line: '2/3+1/4=11/12',
        fixed: null,
      }),
    ]);
    log = noteFix(log, {
      exerciseId: 'bac2022p-sc-ex2',
      questionId: 't1',
      node: 'a_and_f',
      line: '2/3*1/4=1/6',
    });
    expect(entryOf(log).seen[0]!.fixed).toBe('2/3*1/4=1/6');
  });

  it('the same line again at once is kept once; made again later, it is one more time', () => {
    let log = noteError(emptyErrors(), note());
    log = noteError(log, note({ at: at(19, 11) }));
    expect(entryOf(log).seen).toHaveLength(1);
    expect(entryOf(log).seen[0]!.at).toBe(at(19, 11));
    log = noteError(
      log,
      note({ questionId: 't4', node: 'na_and_nf', line: '1/3+1/4' }),
    );
    expect(entryOf(log).seen).toHaveLength(2);
  });

  it('keeps the last few times only', () => {
    let log = emptyErrors();
    for (let i = 0; i < SEEN_MAX + 3; i++) {
      log = noteError(log, note({ at: at(1 + i), line: `l${i}` }));
    }
    expect(entryOf(log).seen).toHaveLength(SEEN_MAX);
    expect(entryOf(log).seen[0]!.line).toBe('l3');
  });

  it('a fix on another node or question leaves it as it is', () => {
    const log = noteError(emptyErrors(), note());
    expect(
      noteFix(log, {
        exerciseId: 'bac2022p-sc-ex2',
        questionId: 't2',
        node: 'a_and_f',
        line: 'x',
      }),
    ).toBe(log);
  });

  it('«ابدا من جديد» forgets that exercise only', () => {
    let log = noteError(emptyErrors(), note());
    log = noteError(
      log,
      note({
        id: 'mut.divides_by_total',
        exerciseId: 'bac2022c-ex2',
        questionId: '1a',
      }),
    );
    const after = forgetExercise(log, 'bac2022p-sc-ex2');
    expect(Object.keys(after.entries)).toEqual(['mut.divides_by_total']);
  });

  it('reads back what it saved; damaged data reads as an empty log', () => {
    const store = memoryStore();
    const log = noteError(emptyErrors(), note());
    saveErrors(store, log);
    expect(loadErrors(store)).toEqual(log);
    store.set(ERRORS_KEY, '{"v":1,"entries":{"x":{"id":3}}}');
    expect(loadErrors(store)).toEqual(emptyErrors());
    store.set(ERRORS_KEY, 'not json');
    expect(loadErrors(store)).toEqual(emptyErrors());
  });
});

describe('status and the day it comes back', () => {
  const made = noteError(emptyErrors(), note({ at: at(19, 9) }));

  it('Nouvelle: never trained, to do today', () => {
    expect(errorState(entryOf(made))).toEqual({
      status: 'nouvelle',
      due: at(19, 9),
    });
    expect(dueErrors(made, at(19, 18)).map(e => e.id)).toEqual([ID]);
  });

  it('En cours after one good day, back the next day', () => {
    const log = notePractice(made, ID, { at: at(19, 12), answers: [...right] });
    expect(errorState(entryOf(log))).toEqual({
      status: 'en_cours',
      due: dayStart(at(20)),
    });
    expect(dueErrors(log, at(19, 20))).toEqual([]);
    expect(dueErrors(log, at(20, 8)).map(e => e.id)).toEqual([ID]);
  });

  it('two good sessions the same day are one day', () => {
    let log = notePractice(made, ID, { at: at(19, 12), answers: [...right] });
    log = notePractice(log, ID, { at: at(19, 15), answers: [...right] });
    expect(errorState(entryOf(log)).status).toBe('en_cours');
  });

  it('Réussie on two different days, back once after a week, then closed', () => {
    let log = notePractice(made, ID, { at: at(19, 12), answers: [...right] });
    log = notePractice(log, ID, { at: at(21, 12), answers: [...right] });
    const checkDay = dayStart(at(21 + CHECK_AFTER_DAYS));
    expect(errorState(entryOf(log))).toEqual({
      status: 'reussie',
      due: checkDay,
    });
    log = notePractice(log, ID, {
      at: at(21 + CHECK_AFTER_DAYS, 9),
      answers: [...right],
    });
    expect(errorState(entryOf(log))).toEqual({ status: 'reussie', due: null });
  });

  it('a miss in training starts the count again', () => {
    let log = notePractice(made, ID, { at: at(19, 12), answers: [...right] });
    log = notePractice(log, ID, {
      at: at(20, 12),
      answers: ['right', 'same', 'right'],
    });
    log = notePractice(log, ID, { at: at(21, 12), answers: [...right] });
    expect(errorState(entryOf(log)).status).toBe('en_cours');
    log = notePractice(log, ID, { at: at(22, 12), answers: [...right] });
    expect(errorState(entryOf(log)).status).toBe('reussie');
  });

  it('«ما نعرفش» in a session is not a good session', () => {
    let log = notePractice(made, ID, {
      at: at(19, 12),
      answers: ['right', 'dont_know'],
    });
    log = notePractice(log, ID, { at: at(20, 12), answers: [...right] });
    expect(errorState(entryOf(log)).status).toBe('en_cours');
  });

  it('made again in an exercise: back to En cours, to do today', () => {
    let log = notePractice(made, ID, { at: at(19, 12), answers: [...right] });
    log = notePractice(log, ID, { at: at(21, 12), answers: [...right] });
    log = noteError(
      log,
      note({ at: at(23, 10), questionId: 't4', line: '1/3+1/4' }),
    );
    expect(errorState(entryOf(log))).toEqual({
      status: 'en_cours',
      due: at(23, 10),
    });
  });

  it('a session on an error he never made is ignored', () => {
    expect(
      notePractice(made, 'mut.other', { at: at(19), answers: ['right'] }),
    ).toBe(made);
  });
});
