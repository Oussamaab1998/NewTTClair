import { CATALOG } from '../app/exercises';
import {
  emptyErrors,
  noteError,
  noteFix,
  notePractice,
  type ErrorNote,
} from './log';
import { errorGroups, errorView, errorViews, exerciseName } from './view';

const EX = 'bac2022p-sc-ex2';
const note = (over: Partial<ErrorNote>): ErrorNote => ({
  id: 'mut.adds_along_path',
  at: 1,
  exerciseId: EX,
  questionId: 't1',
  frameId: 'mt1.c_path',
  node: 'a_and_f',
  kind: 'line',
  line: '2/3+1/4=11/12',
  ...over,
});

let log = noteError(emptyErrors(), note({ at: 1 }));
log = noteFix(log, {
  exerciseId: EX,
  questionId: 't1',
  node: 'a_and_f',
  line: '2/3*1/4=1/6',
});
log = noteError(
  log,
  note({
    id: 'mut.divides_by_total',
    at: 2,
    questionId: 't2',
    frameId: null,
    node: 'f_given_na',
    line: '(1/4)/(5/12)=3/5',
  }),
);
log = noteError(
  log,
  note({
    id: 'mut.multiplies_paths',
    at: 3,
    frameId: 'mt1.c_split',
    node: null,
    kind: 'pick',
    line: 'k_product',
  }),
);
log = noteError(
  log,
  note({
    id: 'mut.inverts_instead_of_complement',
    at: 4,
    questionId: 't2',
    frameId: null,
    node: 'not_a',
    line: '1/(2/3)=3/2',
  }),
);

describe('what «Mes erreurs» shows', () => {
  it('an error: its words, where, his line, his own fix, the wrong part', () => {
    const v = errorView(log, 'mut.adds_along_path', CATALOG)!;
    expect(v).toMatchObject({
      title: 'Additionner les branches d’un même chemin',
      status: 'nouvelle',
      exerciseName: 'Arbre de probabilité',
      fixed: '2/3*1/4=1/6',
      wrong: 1,
      outOfRange: null,
    });
    expect(v.his.kind === 'line' && v.his.parts!.map(p => p.raw)).toEqual([
      '2/3',
      '+',
      '1/4',
      '=',
      '11/12',
    ]);
  });

  it('a step he has not solved: the wrong part is found, the right line is never given', () => {
    const v = errorView(log, 'mut.divides_by_total', CATALOG)!;
    expect(v.fixed).toBeNull();
    expect(v.wrong).toBe(2);
    expect(JSON.stringify(v)).not.toContain('1/3');
  });

  it('a card he picked: its text', () => {
    const v = errorView(log, 'mut.multiplies_paths', CATALOG)!;
    expect(v.his.kind).toBe('pick');
  });

  it('a probability above 1: the engine says so', () => {
    expect(
      errorView(log, 'mut.inverts_instead_of_complement', CATALOG)!.outOfRange,
    ).toBe('above');
  });

  it('above 1 or negative, but not a probability: no box', () => {
    const other = (o: Partial<ErrorNote>) =>
      errorView(noteError(emptyErrors(), note(o)), o.id!, CATALOG)!;
    // A count of draws (120 is right): above 1 is no slip of the kind.
    expect(
      other({
        id: 'mut.divide_by_k_not_k_factorial',
        exerciseId: 'bac2022c-sc-ex2',
        questionId: '1',
        frameId: 'm1.c_total',
        node: 'total',
        line: '10*9*8/3=240',
      }).outOfRange,
    ).toBeNull();
    // An expectation (−1/10 is right): it may be negative.
    expect(
      other({
        id: 'mut.mean_of_values_unweighted',
        exerciseId: 'bac2022c-ex2',
        questionId: '2b',
        frameId: 'm2b.c_mean',
        node: 'mean',
        line: '((-2)+(-1)+0+2)/4=-1/4',
      }).outOfRange,
    ).toBeNull();
  });

  it('the list: new first, latest first; grouped by chapter; filtered by status', () => {
    const trained = notePractice(log, 'mut.adds_along_path', {
      at: 5,
      answers: ['right'],
    });
    const views = errorViews(trained, CATALOG);
    expect(views.map(v => v.id)).toEqual([
      'mut.inverts_instead_of_complement',
      'mut.multiplies_paths',
      'mut.divides_by_total',
      'mut.adds_along_path',
    ]);
    const groups = errorGroups(views, 'all');
    expect(groups).toHaveLength(1);
    expect(groups[0]!.items).toHaveLength(4);
    expect(errorGroups(views, 'en_cours')[0]!.items.map(v => v.id)).toEqual([
      'mut.adds_along_path',
    ]);
    expect(errorGroups(views, 'reussie')).toEqual([]);
  });

  it('an error with no words, or of an exercise not in the app, is not shown', () => {
    const odd = noteError(emptyErrors(), note({ exerciseId: 'nope' }));
    expect(errorViews(odd, CATALOG)).toEqual([]);
  });

  it('the exercise as he reads it', () => {
    expect(exerciseName('Exercice 4 : étude d’une fonction')).toBe(
      'Étude d’une fonction',
    );
  });
});
