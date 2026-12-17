import raw from '../../content/exercises/2s-t1-ch05-3.json';
import { solutions } from '../../content/fixtures/2s-t1-ch05-3';
import { checkBoards, openBoard, withMistakes } from './board.testHelper';
import { line, pick } from './playKit';

checkBoards(
  raw,
  withMistakes(solutions, {
    c53Q1a: 'vec(AB)=(-3;-1)',
    c53Q1b: 'det(vec(AB),vec(AC))=10',
    c53Q1c: 'D(4;4)',
    c53Q2: 'S={(2;1)}',
    c53Q3a: 'AB=10',
    c53Q3b: 'I(6;8)',
    c53Q4a: 'S={3}',
    c53Q4b: 'm=-2/5',
  }),
  ['k0', 'k1', 'k2'],
  { namedSlips: true },
);

test('substitution stays on the system until both basis coefficients are submitted together', () => {
  const { send, at } = openBoard(raw.id, 'c53Q2');
  send(pick('k0'));
  for (const step of [
    'y=5-3x',
    'x+3(5-3x)=7',
    '-8x=-8',
    'x=1',
    'y=5-3*1',
    'y=2',
  ]) {
    expect(send(line(step)).reason).toBe('line_note');
    expect(at()).toBe('mc53Q2.c_solve');
  }
  expect(send(line('S={(1;2)}')).reason).toBe('credit');
  expect(at()).toBe('mc53Q2.c_conclude');
});
