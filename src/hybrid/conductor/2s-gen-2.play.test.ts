import raw from '../../content/exercises/2s-gen-2.json';
import { solutions } from '../../content/fixtures/2s-gen-2';
import { checkBoards, openBoard, withMistakes } from './board.testHelper';
import { line, pick } from './playKit';

checkBoards(
  raw,
  withMistakes(solutions, {
    ge2Q1a: '2x^2+36',
    ge2Q1b: '24x-4x^2',
    ge2Q1c: '18',
    ge2Q2a: '2(a-b)(a+b+6)',
    ge2Q2b: 'f(a)-f(b)<=0',
    ge2Q3a: '2(x+3)^2',
    ge2Q3b: '2',
  }),
  ['k0', 'k1', 'k2'],
  { namedSlips: true },
);

test('the minimum needs a derivation and an inequality allowing equality', () => {
  const { send, at } = openBoard(raw.id, 'ge2Q3a');
  const [rewrite, bound] = solutions.ge2Q3a[0];
  send(pick('k0'));
  expect(send(line('2(x-3)^2')).reason).toBe('line_note');
  expect(at()).toBe('mge2Q3a.c_rewrite');
  expect(send(line(rewrite!)).reason).toBe('credit');
  expect(send(line('2(x-3)^2>0')).reason).toBe('slip_first');
  expect(at()).toBe('mge2Q3a.c_compare');
  expect(send(line(bound!)).reason).toBe('credit');
  expect(at()).toBe('mge2Q3a.c_conclude');
});
