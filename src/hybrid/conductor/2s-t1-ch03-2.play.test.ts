import raw from '../../content/exercises/2s-t1-ch03-2.json';
import { solutions } from '../../content/fixtures/2s-t1-ch03-2';
import { checkBoards, openBoard, withMistakes } from './board.testHelper';
import { line, pick } from './playKit';

checkBoards(
  raw,
  withMistakes(solutions, {
    p32Q1a: ['g(1)=1-2+5+6=10'],
    p32Q1b: ['1-2-5+6=1', '(x-1)(x^2+x-6)'],
    p32Q2a: ['x^2-x-6=(x+3)(x-2)'],
    p32Q2bi: ['x^3-2x^2-5x+6=(x-1)(x+3)(x-2)'],
    p32Q2bii: ['S={-2;3}'],
    p32Q3: [
      'tableau x: -2;1;3 | r1: + 0 + . + . + | r2: - . - 0 + . + | r3: - . - . - 0 + | p: - 0 + 0 - 0 +',
      'S=]-∞;-2[∪]1;3[',
    ],
  }),
  ['k0', 'k1', 'k2'],
  { namedSlips: true },
);

test('verify the root numerically before correcting the quotient sign', () => {
  const { send, at } = openBoard(raw.id, 'p32Q1b');
  const [check, product] = solutions.p32Q1b[0];
  send(pick('k0'));
  expect(send(line('g(1)=0')).reason).toBe('line_note');
  expect(at()).toBe('mp32Q1b.c_check');
  expect(send(line(check!)).reason).toBe('credit');
  expect(send(line('(x-1)(x^2+x-6)')).reason).toBe('slip_first');
  expect(at()).toBe('mp32Q1b.c_factor');
  expect(send(line(product!)).reason).toBe('credit');
  expect(at()).toBe('mp32Q1b.c_conclude');
});

test('P ≤ 0 includes all three roots after the sign table', () => {
  const { send, at } = openBoard(raw.id, 'p32Q3');
  const [table, solution] = solutions.p32Q3[0];
  send(pick('k0'));
  expect(send(line(table!)).reason).toBe('credit');
  expect(send(line('S=]-∞;-2[∪]1;3[')).reason).toBe('slip_first');
  expect(at()).toBe('mp32Q3.c_solve');
  expect(send(line(solution!)).reason).toBe('credit');
  expect(at()).toBe('mp32Q3.c_conclude');
});
