import raw from '../../content/exercises/1s-transl-2.json';
import { solutions } from '../../content/fixtures/1s-transl-2';
import { checkBoards, openBoard, withMistakes } from './board.testHelper';
import { line, pick } from './playKit';

checkBoards(
  raw,
  withMistakes(solutions, {
    tl2Q1: ['ABDC parallélogramme'],
    tl2Q2: ['I = A*B'],
    tl2Q3: ['E[(BC)]6/12'],
    tl2Q3a: ['vec(CE)=vec(DA)'],
    tl2Q3b: ['vec(AC)=vec(ED)'],
    tl2Q4a: ['vec(AD)=vec(CB)', 'vec(CE)=vec(CB)'],
    tl2Q4b: ['DE = BC'],
  }),
  ['k0', 'k1', 'k2'],
  { namedSlips: true },
);

test('placing E beyond C still requires the full second length BC', () => {
  const { send, at } = openBoard(raw.id, 'tl2Q3');
  send(pick('k0'));
  expect(send(line('E[(BC)]23/12')).reason).not.toBe('credit');
  expect(at()).toBe('mtl2Q3.c_place1');
  expect(send(line('E[(BC)]24/12')).reason).toBe('credit');
  expect(at()).toBe('mtl2Q3.c_conclude');
});

test('the proof stays open until the two vectors are linked through BC', () => {
  const { send, at } = openBoard(raw.id, 'tl2Q3a');
  send(pick('k0'));
  expect(send(line('vec(CE)=vec(AD)')).reason).toBe('line_note');
  expect(at()).toBe('mtl2Q3a.c_vector');
  expect(send(line('vec(CE)=vec(BC)=vec(AD)')).reason).toBe('credit');
  expect(at()).toBe('mtl2Q3a.c_conclude');
});
