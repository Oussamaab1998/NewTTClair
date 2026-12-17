import raw from '../../content/exercises/1s-somvec-2.json';
import { solutions } from '../../content/fixtures/1s-somvec-2';
import { checkBoards, openBoard, withMistakes } from './board.testHelper';
import { line, pick } from './playKit';

checkBoards(
  raw,
  withMistakes(solutions, {
    sv2Q1u: 'vec(AB)+vec(CA)+vec(BC)=vec(AC)',
    sv2Q1vw: 'vec(MB)-vec(MA)+vec(BC)=vec(CA)',
    sv2Q2a: 'ABCD parallélogramme',
    sv2Q2b: 'vec(AE)=vec(BC)',
    sv2Q2c: 'vec(BD)=vec(CA)',
    sv2Q3: 'vec(ED)=2vec(CA)',
  }),
  ['k0', 'k1', 'k2'],
  { namedSlips: true },
);

test('the doubled vector needs working before parallelism and lengths', () => {
  const { send, at } = openBoard(raw.id, 'sv2Q3');
  const [derivation, parallel, lengths] = solutions.sv2Q3[0];
  send(pick('k0'));
  expect(send(line('vec(ED)=2vec(AC)')).reason).toBe('line_note');
  expect(at()).toBe('msv2Q3.c_vector');
  expect(send(line(derivation!)).reason).toBe('credit');
  expect(at()).toBe('msv2Q3.c_claim');
  expect(send(line(parallel!)).reason).toBe('credit');
  expect(at()).toBe('msv2Q3.c_claim2');
  expect(send(line(lengths!)).reason).toBe('credit');
  expect(at()).toBe('msv2Q3.c_conclude');
});
