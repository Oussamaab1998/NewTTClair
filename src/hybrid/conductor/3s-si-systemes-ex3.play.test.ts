import raw from '../../content/exercises/3s-si-systemes-ex3.json';
import { calculations, practice } from '../../content/fixtures/systemesEx3';
import { checkBoards, type WorkedBoard } from './board.testHelper';

function board(q: string, wrong?: string): WorkedBoard {
  // S₂ is classified with choices in 1.b and solved by substitution in 2.
  return {
    main: q === 'sy3Q1b' ? [] : [calculations[q]!],
    wrong,
    practice: practice[q]!,
  };
}

checkBoards(
  raw,
  {
    sy3Q1a: board('sy3Q1a', 'D=8'),
    sy3Q1b: board('sy3Q1b'),
    sy3Q1c: board('sy3Q1c', 'S={(3;0)}'),
    sy3Q2: board('sy3Q2', 'x=5+3y'),
    sy3Q3: {
      ...board('sy3Q3', 'S={(21;24)}'),
      after: { c_method: 'c_revenue' },
    },
  },
  ['k0', 'k1', 'k2'],
  { namedSlips: true },
);
