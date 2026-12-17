import raw from '../../content/exercises/2s-t1-ch03-1.json';
import { solutions } from '../../content/fixtures/2s-t1-ch03-1';
import { checkBoards, openBoard, withMistakes } from './board.testHelper';
import { line, pick } from './playKit';

checkBoards(
  raw,
  withMistakes(solutions, {
    p31Q1: ['a=3'],
    p31Q2a: ['54-27-33+6=1', '(x-3)(2x^2-3x-2)'],
    p31Q2bi: ['2x^3-3x^2-11x+6=(x-3)(x-2)(2x+1)'],
    p31Q2bii: ['S={-2;2;3}'],
    p31Q3: [
      'tableau x: -2;1/2;3 | r1: + 0 + . + . + | r2: - . - 0 + . + | r3: - . - . - 0 + | p: - 0 + 0 - 0 +',
      'S=[-2;1/2]∪[3;+∞[',
    ],
    p31Q4a: ['x^2*(2x^3-3x^2)-2x^5=-3x^2'],
    p31Q4b: ['(3^2+1)*0-2*3^5=0'],
    p31Q5a: ['S={3}'],
    p31Q5b: ['(x-3)(x+2)(2x-1)/(x^2-9)=(x+2)(2x-1)/(x-3)'],
    p31Q5c: [
      'tableau x: -3;-2;1/2 | r1: + . - 0 + . + | r2: - . - . - 0 + | r3: - 0 + . + . + | p: - ‖ + 0 - 0 +',
      'S=]-∞;-3]∪[-2;1/2]',
    ],
    p31Q5d: ['S={-2;1/2;3}'],
  }),
  ['k0', 'k1', 'k2'],
  { namedSlips: true },
);

test('the pole at −3 stays open while the two permitted zeros are included', () => {
  const { send, at } = openBoard(raw.id, 'p31Q5c');
  const [table, solution] = solutions.p31Q5c[0];
  send(pick('k0'));
  expect(send(line(table!)).reason).toBe('credit');
  expect(send(line('S=]-∞;-3]∪[-2;1/2]')).reason).toBe('slip_first');
  expect(at()).toBe('mp31Q5c.c_solve');
  expect(send(line(solution!)).reason).toBe('credit');
  expect(at()).toBe('mp31Q5c.c_conclude');
});

test('the cancelled root at 3 is excluded from the antecedents of zero', () => {
  const { send, at } = openBoard(raw.id, 'p31Q5d');
  send(pick('k0'));
  expect(send(line('S={-2;1/2;3}')).reason).not.toBe('credit');
  expect(at()).toBe('mp31Q5d.c_solve');
  expect(send(line('S={-2;1/2}')).reason).toBe('credit');
  expect(at()).toBe('mp31Q5d.c_conclude');
});
