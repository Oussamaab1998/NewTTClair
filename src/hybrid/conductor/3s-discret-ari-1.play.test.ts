/**
 * 3s-discret-ari-1 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the trip, the right picks and lines to the recipe, the two
 * similar questions, a typical wrong line, «ما نعرفش» to the third level,
 * and every known mistake of the exercise named (`namedSlips`).
 *
 * Pack K (`ar_lines`, judged by src/method/arithLine.ts with
 * src/engine/arith.ts). No value is typed here as a fact: each step names an
 * operation and the engine computes its answer when the graph is built; these
 * lines are what a student writes, and the board decides.
 */
import raw from '../../content/exercises/3s-discret-ari-1.json';
import { checkBoards, openBoard, type WorkedBoard } from './board.testHelper';
import { line, pick } from './playKit';

const D42 = 'D(42) = {1;2;3;6;7;14;21;42}';

const boards: Record<string, WorkedBoard> = {
  ar1Q1: {
    main: ['2024 = 17*119 + 1'],
    wrong: '2024 = 17*118 + 35',
    practice: [['1000 = 13*76 + 12'], ['2025 = 45*45 + 0']],
  },
  ar1Q2a: {
    main: [['1386 = 588*2 + 210', '588 = 210*2 + 168', '210 = 168*1 + 42', '168 = 42*4 + 0'], '1386 ∧ 588 = 42'],
    wrong: '1386 = 588*2 + 200',
    practice: [
      ['1078 = 322*3 + 112', '322 = 112*2 + 98', '112 = 98*1 + 14', '98 = 14*7 + 0', '1078 ∧ 322 = 14'],
      ['2431 = 1001*2 + 429', '1001 = 429*2 + 143', '429 = 143*3 + 0', '2431 ∧ 1001 = 143'],
    ],
  },
  ar1Q2b: {
    main: ['PPCM(1386;588) = (1386*588)/(42) = 19404'],
    wrong: 'PPCM(1386;588) = 1386*588',
    practice: [['PPCM(1078;322) = (1078*322)/(14) = 24794'], ['PPCM(84;90) = (84*90)/(6) = 1260']],
  },
  ar1Q2c: {
    main: ['(588)/(1386) = (42*14)/(42*33) = (14)/(33)'],
    wrong: '(588)/(1386) = (14)/(31)',
    practice: [['(322)/(1078) = (14*23)/(14*77) = (23)/(77)'], ['(1001)/(2431) = (143*7)/(143*17) = (7)/(17)']],
  },
  ar1Q3: {
    main: [D42, 'D(1386)∩D(588) = D(42) = {1;2;3;6;7;14;21;42}'],
    wrong: 'D(42) = {2;3;7}',
    practice: [
      ['D(14) = {1;2;7;14}', 'D(1078)∩D(322) = D(14) = {1;2;7;14}'],
      ['D(36) = {1;2;3;4;6;9;12;18;36}', 'D(180)∩D(252) = D(36) = {1;2;3;4;6;9;12;18;36}'],
    ],
  },
  ar1Q4: {
    main: ['n^(2) = (6q+5)^(2) = 36q^(2)+60q+25 = 6(6q^(2)+10q+4)+1'],
    wrong: 'n^(2) = 36q^(2)+60q+24',
    practice: [
      ['n^(2) = (7q+3)^(2) = 49q^(2)+42q+9 = 7(7q^(2)+6q+1)+2'],
      ['n^(2)+2n = 25q^(2)+50q+24 = 5(5q^(2)+10q+4)+4'],
    ],
  },
};

checkBoards(raw, boards, ['k_ok', 'k_w1', 'k_w2'], { namedSlips: true });

describe('3s-discret-ari-1: slips named at once', () => {
  it('1: a remainder larger than the divisor is named', () => {
    const { send, at } = openBoard(raw.id, 'ar1Q1');
    send(pick('k_ok'));
    const r = send(line('2024 = 17*118 + 18'));
    expect(r.reason).toBe('slip_first');
    expect(at()).toBe('mar1Q1.c_step1');
  });

  it('2.b: the product taken for the PPCM is named', () => {
    const { send, at } = openBoard(raw.id, 'ar1Q2b');
    send(pick('k_ok'));
    const r = send(line('PPCM(1386;588) = 814968'));
    expect(r.reason).toBe('slip_first');
    expect(at()).toBe('mar1Q2b.c_step1');
  });

  it('2.c: a fraction simplified by 2 only is a right step that does not finish', () => {
    const { send, at } = openBoard(raw.id, 'ar1Q2c');
    send(pick('k_ok'));
    expect(send(line('(588)/(1386) = (294)/(693)')).reason).not.toBe('credit');
    expect(at()).toBe('mar1Q2c.c_step1');
  });
});
