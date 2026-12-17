import raw from '../../content/exercises/1s-transl-3.json';
import { solutions } from '../../content/fixtures/1s-transl-3';
import { checkBoards, openBoard, withMistakes } from './board.testHelper';
import { line, pick } from './playKit';

checkBoards(
  raw,
  withMistakes(solutions, {
    tl3Q1a: ['vec(BE)=vec(BA)', 'vec(DF)=vec(DA)'],
    tl3Q1b: ['E = A*B', 'F = A*D'],
    tl3Q2a: ['vec(BE)=vec(CD)', 'BEDC parallélogramme'],
    tl3Q2b: ['vec(DF)=vec(CB)', 'DFBC parallélogramme'],
    tl3Q2c: ['vec(EC)=vec(FC)', 'E = C*F'],
    tl3Q3a: ['OC = OB'],
    tl3Q3b: ['HB = OB'],
    tl3Q3c: ['H ∈ [BD]', 'H = B*D'],
    tl3Q4a: ['G ∈ [AB]', 'AG = 1/3*AC'],
    tl3Q4b: ['CG = 2/3*AC', 'CG = 1/3*CO'],
    tl3Q4c: ['G ∈ [AO]', 'G centre de gravité de ABC'],
  }),
  ['k0', 'k1', 'k2'],
  { namedSlips: true },
);

test('the midpoint of the image segment needs membership first', () => {
  const { send, at } = openBoard(raw.id, 'tl3Q3c');
  send(pick('k0'));
  expect(send(line('H = E*C')).reason).toBe('line_note');
  expect(at()).toBe('mtl3Q3c.c_claim');
  expect(send(line('H ∈ [EC]')).reason).toBe('credit');
  expect(at()).toBe('mtl3Q3c.c_claim2');
  expect(send(line('H = E*C')).reason).toBe('credit');
  expect(at()).toBe('mtl3Q3c.c_conclude');
});

test('the same distance CG must be expressed first using AC and then CO', () => {
  const { send, at } = openBoard(raw.id, 'tl3Q4b');
  const [whole, half] = solutions.tl3Q4b[0];
  send(pick('k0'));
  expect(send(line(half!)).reason).toBe('line_note');
  expect(at()).toBe('mtl3Q4b.c_claim');
  expect(send(line(whole!)).reason).toBe('credit');
  expect(send(line(whole!)).reason).toBe('line_note');
  expect(at()).toBe('mtl3Q4b.c_claim2');
  expect(send(line(half!)).reason).toBe('credit');
  expect(at()).toBe('mtl3Q4b.c_conclude');
});
