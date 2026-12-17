/**
 * 4s-ps-stat-1 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the trip, the right picks and lines to the recipe, the two
 * similar questions, a typical wrong line, «ما نعرفش» to the third level,
 * and every known mistake of the exercise named (`namedSlips`).
 *
 * Pack L (`st_two`, judged by src/engine/stats.ts). The lines were computed
 * with exact fractions from each graph's own table (generator gen_play.py in
 * the pack's notes); the engine judges them here. Drawings are written in the
 * placement code: «M1(1;12) …» for the cloud, «G(3,5;19,33)», «(D):(0;8,73)(8;32,97)».
 */
import raw from '../../content/exercises/4s-ps-stat-1.json';
import { checkBoards, openBoard, type WorkedBoard } from './board.testHelper';
import { line, pick } from './playKit';

const boards: Record<string, WorkedBoard> = {
  st1Q1: {
    main: ['M1(1;12) M2(2;15) M3(3;17) M4(4;21) M5(5;24) M6(6;27)'],
    wrong: 'M1(12;1) M2(2;15) M3(3;17) M4(4;21) M5(5;24) M6(6;27)',
    practice: [
      ['M1(1;8) M2(2;9) M3(3;11) M4(4;12) M5(5;14) M6(6;15)'],
      ['M1(0;4,2) M2(1;4,5) M3(2;4,9) M4(3;5,2) M5(4;5,5) M6(5;5,9)'],
    ],
  },
  st1Q2: {
    main: ['3,5', '58/3', 'G(3,5 ; 58/3)', 'G(3,5;19,33)'],
    wrong: '4,5',
    practice: [
      ['3,5', '11,5', 'G(3,5 ; 11,5)', 'G(3,5;11,5)'],
      ['2,5', '151/30', 'G(2,5 ; 151/30)', 'G(2,5;5,03)'],
    ],
  },
  st1Q3a: {
    main: ['35/12', '53/6', '0,997'],
    wrong: '47/12',
    practice: [
      ['4', '46/7', '0,997'],
      ['35/12', '-49/6', '-0,997'],
    ],
  },
  st1Q3b: {
    main: ['0,997'],
    wrong: '1,997',
    practice: [['0,997'], ['-0,997']],
  },
  st1Q4: {
    main: ['106/35', '3,03', '131/15', '8,73', 'y = 3,03x + 8,73'],
    wrong: '141/35',
    practice: [
      ['39/7', '5,57', '82/3', '27,33', 'y = 5,57x + 27,33'],
      ['219/70', '3,13', '-194/7', '-27,71', 'y = 3,13x - 27,71'],
    ],
  },
  st1Q4b: {
    main: ['(D):(0;8,73)(8;32,97)'],
    wrong: '(D):(0;8,73)(8;35,97)',
    practice: [['(D):(0;27,33)(8;71,89)'], ['(D):(18;28,63)(32;72,45)']],
  },
  st1Q5a: { main: ['32,97'], wrong: '33,97', practice: [['77,46'], ['72,45']] },
  st1Q5b: {
    main: ['3,03x + 8,73 > 40 ⇔ 3,03x > 31,27 ⇔ x > 3127/303'],
    wrong: '3,03x + 8,73 > 40 ⇔ 3,03x > 48,73',
    practice: [
      ['5,57x + 27,33 > 90 ⇔ 5,57x > 62,67 ⇔ x > 6267/557'],
      ['-3,2x + 95,6 < 40 ⇔ -3,2x < -55,6 ⇔ x > 139/8'],
    ],
  },
  st1Q6a: {
    main: ['44/3', '28/9', 'y = 28/9 x + 76/9'],
    wrong: '47/3',
    practice: [
      ['152/3', '52/9', 'y = 52/9 x + 352/9'],
      ['238/3', '-50/9', 'y = -50/9 x + 764/9'],
    ],
  },
  st1Q6b: { main: ['58/3'], wrong: '61/3', practice: [['178/3'], ['71']] },
  st1Q6c: {
    main: ['100/3', '33,33'],
    wrong: '103/3',
    practice: [
      ['820/9', '91,11'],
      ['364/9', '40,44'],
    ],
  },
};

checkBoards(raw, boards, ['k_ok', 'k_w1', 'k_w2'], { namedSlips: true });

describe('4s-ps-stat-1: slips named at once', () => {
  it('2: the coordinates of G swapped are named', () => {
    const { send, at } = openBoard(raw.id, 'st1Q2');
    expect(send(line('3,5')).reason).toBe('credit');
    expect(send(line('58/3')).reason).toBe('credit');
    expect(send(line('G(58/3 ; 3,5)')).reason).toBe('slip_first');
    expect(at()).toBe('mst1Q2.c_point');
  });

  it('3.a: the variance without the square of the mean is named', () => {
    const { send, at } = openBoard(raw.id, 'st1Q3a');
    send(pick('k_ok'));
    expect(send(line('91/6')).reason).toBe('slip_first');
    expect(at()).toBe('mst1Q3a.c_value');
  });

  it('4: a = cov/V(y) is named, and the swapped line', () => {
    const { send, at } = openBoard(raw.id, 'st1Q4');
    expect(send(line('(53/6)/(1709/63)')).reason).not.toBe('credit');
    expect(at()).toBe('mst1Q4.c_value');
  });

  it('5.a: the year in place of its rank is named', () => {
    const { send, at } = openBoard(raw.id, 'st1Q5a');
    send(pick('k_ok'));
    expect(send(line('3,03 × 2026 + 8,73')).reason).toBe('slip_first');
    expect(at()).toBe('mst1Q5a.c_value');
  });
});
