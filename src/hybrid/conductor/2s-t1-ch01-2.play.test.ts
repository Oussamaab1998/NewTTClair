import raw from '../../content/exercises/2s-t1-ch01-2.json';
import { checkBoards, openBoard } from './board.testHelper';
import { line, pick } from './playKit';

checkBoards(
  raw,
  {
    c22Q1a: {
      main: [
        'sqrt(12)+sqrt(75)-2*sqrt(27)=2*sqrt(3)+5*sqrt(3)-6*sqrt(3)=sqrt(3)',
      ],
      wrong: '4*sqrt(3)',
      practice: [['6*sqrt(2)'], ['5*sqrt(5)']],
    },
    c22Q1b: {
      main: ['2/(sqrt(3)-1)=2*(sqrt(3)+1)/(3-1)=sqrt(3)+1'],
      wrong: 'sqrt(3)-1',
      practice: [['sqrt(7)+1'], ['sqrt(6)-1']],
    },
    c22Q1c: {
      main: ['(sqrt(3)+1)-sqrt(3)=1'],
      wrong: '-1',
      practice: [['6'], ['-8']],
    },
    c22Q2a: {
      main: ['(sqrt(3)+1)^2=3+2*sqrt(3)+1=4+2*sqrt(3)'],
      wrong: '4',
      practice: [['15+4*sqrt(11)'], ['22-6*sqrt(13)']],
    },
    c22Q2b: {
      main: ['sqrt(4+2*sqrt(3))=sqrt((sqrt(3)+1)^2)=sqrt(3)+1'],
      wrong: '-sqrt(3)-1',
      practice: [['sqrt(11)+2'], ['sqrt(13)-3']],
    },
    c22Q3a: {
      main: ['x=-1 ou x=4'],
      wrong: 'x=4',
      practice: [['x=-1 ou x=5'], ['x=-7 ou x=-1']],
    },
    c22Q3b: {
      main: ['-3<=x<=1'],
      wrong: '-3<x<1',
      practice: [['-12<=x<=2'], ['3<x<9']],
    },
    c22Q3c: {
      main: ['x<-2 ou x>4'],
      wrong: 'x<=-2 ou x>=4',
      practice: [['x<-2 ou x>12'], ['x<=-10 ou x>=-2']],
    },
    c22Q3d: {
      main: ['x=-1'],
      wrong: 'x=1',
      practice: [['x=2'], ['x=-7']],
    },
  },
  ['k_ok', 'k_a', 'k_b'],
  { namedSlips: true },
);

test('the given square root needs a justification before it earns credit', () => {
  const { send, at } = openBoard(raw.id, 'c22Q2b');
  send(pick('k_ok'));
  expect(send(line('sqrt(3)+1')).reason).toBe('line_note');
  expect(at()).toBe('mc22Q2b.c_compute');
});
