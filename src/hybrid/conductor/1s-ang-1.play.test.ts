import raw from '../../content/exercises/1s-ang-1.json';
import { solutions } from '../../content/fixtures/1s-ang-1';
import { checkBoards, openBoard, withMistakes } from './board.testHelper';
import { line, pick } from './playKit';

checkBoards(
  raw,
  withMistakes(solutions, {
    an1Q1i: 'ang(ABC)+ang(ACB)=80',
    an1Q1ii: 'ang(BAC)=100',
    an1Q2a: 'ang(ABD)=60',
    an1Q2b: 'ang(ADB)=110',
    an1Q3a: 'ang(EDB)=60',
    an1Q3b: 'ang(AED)=120',
    an1Q4a: '(DF) // (BC)',
    an1Q4b: 'BEDF rectangle',
    an1Q5ai: 'ang(EBF)=120',
    an1Q5aii: 'ang(EDF)=120',
    an1Q5b: 'ang(BDF)=60',
  }),
  ['k0', 'k1', 'k2'],
  { namedSlips: true },
);

test('repeating ABD cannot complete DBC even though both measure 30 degrees', () => {
  const { send, at } = openBoard(raw.id, 'an1Q2a');
  send(pick('k0'));
  expect(send(line('ang(ABD)=60/2=30')).reason).toBe('credit');
  expect(send(line('ang(ABD)=60/2=30')).reason).toBe('line_note');
  expect(at()).toBe('man1Q2a.c_compute2');
  expect(send(line('ang(DBC)=60/2=30')).reason).toBe('credit');
  expect(at()).toBe('man1Q2a.c_conclude');
});
