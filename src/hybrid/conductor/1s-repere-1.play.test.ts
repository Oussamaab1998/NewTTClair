import raw from '../../content/exercises/1s-repere-1.json';
import { solutions } from '../../content/fixtures/1s-repere-1';
import { checkBoards, openBoard, withMistakes } from './board.testHelper';
import { line, pick } from './playKit';

checkBoards(
  raw,
  withMistakes(solutions, {
    rp1Q1ai: ['-3+4=-7', '1-3/2*4=7'],
    rp1Q1aii: ['A(-3) B(1) C(-4)'],
    rp1Q1b: ['1-(-3)=-4', '-3-(-5)=-2', '1-(-5)=-6'],
    rp1Q2ai: ['(1-5)/2=-4', '-3-(-2)=1', '1-(-2)=-3'],
    rp1Q2aii: ['k=-3'],
    rp1Q2b: ['S={1}'],
    rp1Q3: ['vec(PQ)=(-4;-1)', 'vec(QR)=(-1;-4)'],
    rp1Q4a: ['S=(2;0)'],
    rp1Q4b: ['H=(3;1)'],
    rp1Q5ai: ['PQ=sqrt(15)', 'QR=17'],
    rp1Q5aii: ['PR=10', 'QS=6'],
    rp1Q5b: ['PQRS carré'],
    rp1Q5c: ['5sqrt(2)*3sqrt(2)/2=30'],
    rp1Q6a: ['x=11'],
    rp1Q6b: ['R=(8;6)', 'T = P*R'],
  }),
  ['k0', 'k1', 'k2'],
  { namedSlips: true },
);

test('B shares the graduation of I, not the origin', () => {
  const { send, at } = openBoard(raw.id, 'rp1Q1aii');
  send(pick('k0'));
  expect(send(line('A(-3) B(0) C(-5)')).reason).not.toBe('credit');
  expect(at()).toBe('mrp1Q1aii.c_place1');
  expect(send(line('A(-3) B(1) C(-5)')).reason).toBe('credit');
  expect(at()).toBe('mrp1Q1aii.c_conclude');
});

test('PQ and QR need separate calculations even when their lengths agree', () => {
  const { send, at } = openBoard(raw.id, 'rp1Q5ai');
  const [pq, qr] = solutions.rp1Q5ai[0];
  send(pick('k0'));
  expect(send(line(pq!)).reason).toBe('credit');
  expect(send(line(pq!)).reason).toBe('line_note');
  expect(at()).toBe('mrp1Q5ai.c_coords2');
  expect(send(line(qr!)).reason).toBe('credit');
  expect(at()).toBe('mrp1Q5ai.c_conclude');
});
