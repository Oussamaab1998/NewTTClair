import raw from '../../content/exercises/2s-gan-4.json';
import { solutions } from '../../content/fixtures/2s-gan-4';
import { checkBoards, openBoard, withMistakes } from './board.testHelper';
import { line, pick } from './playKit';

checkBoards(
  raw,
  withMistakes(solutions, {
    gan4Q1a: 'I(4;2)',
    gan4Q1b: '(x-2)^2+(y-1)^2=5',
    gan4Q2a: 'IC=25',
    gan4Q2b: 'vec(IC)=(4;-3)',
    gan4Q2c: 'vec(AB)=(-6;-8)',
    gan4Q3a: '3x+4y-10=0',
    gan4Q3b: '-4*1+3*8-20=8',
    gan4Q3c: 'CE=25',
  }),
  ['k0', 'k1', 'k2'],
  { namedSlips: true },
);

test('the two equivalent circle equations earn credit only on their own steps', () => {
  const { send, at } = openBoard(raw.id, 'gan4Q1b');
  const [centred, expanded] = solutions.gan4Q1b[0];
  send(pick('k0'));
  expect(send(line(expanded!)).reason).toBe('line_note');
  expect(at()).toBe('mgan4Q1b.c_equation');
  expect(send(line(centred!)).reason).toBe('credit');
  expect(send(line(centred!)).reason).toBe('line_note');
  expect(at()).toBe('mgan4Q1b.c_equation2');
  expect(send(line(expanded!)).reason).toBe('credit');
  expect(at()).toBe('mgan4Q1b.c_conclude');
});
