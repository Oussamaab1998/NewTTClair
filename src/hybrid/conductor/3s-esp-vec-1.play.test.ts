/**
 * 3s-esp-vec-1 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the trip, the right picks and lines to the recipe, the two
 * similar questions, a typical wrong line, «ما نعرفش» to the third level,
 * and every known mistake of the exercise named (`namedSlips`).
 *
 * Pack I (`sp_values` on a cube, judged by src/engine/space.ts in the repère
 * (A, →AB, →AD, →AE)). No value is typed here as a fact: the forms are the
 * content's goals, which the template checks against the solid when the
 * graph is built. The similar questions use a cube MNPQRSTU and a pavé
 * 2 × 1 × 1 named IJKLMNPQ (I, J, K, L the bottom face, M above I).
 */
import raw from '../../content/exercises/3s-esp-vec-1.json';
import { checkBoards, openBoard, type WorkedBoard } from './board.testHelper';
import { line, pick } from './playKit';

const boards: Record<string, WorkedBoard> = {
  ev1Q1a: {
    main: ['vec(AG) = vec(AB) + vec(BC) + vec(CG) = vec(AB) + vec(AD) + vec(AE)'],
    wrong: 'vec(AG) = vec(AB) + vec(AD)',
    practice: [['vec(MT) = vec(MN) + vec(NP) + vec(PT) = vec(MN) + vec(MQ) + vec(MR)'], ['vec(IP) = vec(IK) + vec(KP) = vec(IK) + vec(IM)']],
  },
  ev1Q1b: {
    main: [['vec(DF) = vec(DA) + vec(AF) = vec(DA) + vec(AB) + vec(AE)', '= vec(AB) - vec(AD) + vec(AE)']],
    wrong: 'vec(DF) = vec(AB) + vec(AD) + vec(AE)',
    practice: [['vec(QS) = vec(QM) + vec(MN) + vec(MR) = vec(MN) - vec(MQ) + vec(MR)'], ['vec(KM) = vec(KI) + vec(IM) = -vec(IJ) - vec(IL) + vec(IM)']],
  },
  ev1Q1c: {
    main: ['vec(AE) = vec(CG)', 'ACGE parallélogramme', 'A, C, G, E coplanaires'],
    wrong: 'vec(AE) = vec(GC)',
    practice: [
      ['vec(MR) = vec(PT)', 'MPTR parallélogramme', 'M, P, T, R coplanaires'],
      ['vec(JN) = vec(LQ)', 'JLQN parallélogramme', 'J, L, Q, N coplanaires'],
    ],
  },
  ev1Q1d: {
    main: ['vec(AF) = vec(AB) + vec(BF) = vec(AB) + vec(AE)', 'A, B, C, F non coplanaires'],
    wrong: 'vec(AF) = vec(AB) + vec(AD)',
    practice: [
      ['vec(MS) = vec(MN) + vec(NS) = vec(MN) + vec(MR)', 'M, N, P, S non coplanaires'],
      ['vec(IQ) = vec(IL) + vec(LQ) = vec(IL) + vec(IM)', 'I, J, L, Q non coplanaires'],
    ],
  },
  ev1Q1e: {
    main: [
      'vec(AO) = 1/2 vec(AG) = 1/2(vec(AB) + vec(AD) + vec(AE))',
      "vec(AO') = 1/2(vec(AD) + vec(AF)) = 1/2(vec(AD) + vec(AB) + vec(AE))",
      "O = O'",
    ],
    wrong: 'vec(AO) = vec(AB) + vec(AD) + vec(AE)',
    practice: [
      ['vec(MW) = 1/2(vec(MN) + vec(MQ) + vec(MR))', 'vec(MZ) = 1/2(vec(MQ) + vec(MS)) = 1/2(vec(MQ) + vec(MN) + vec(MR))', 'W = Z'],
      ['vec(IX) = 1/2(vec(IJ) + vec(IL) + vec(IM))', 'vec(IY) = 1/2(vec(IK) + vec(IM)) = 1/2(vec(IJ) + vec(IL) + vec(IM))', 'X = Y'],
    ],
  },
  ev1Q2a: {
    main: [['vec(AC) = vec(AB) + vec(AD)', 'C(1 ; 1 ; 0)'], 'F(1 ; 0 ; 1)', 'G(1 ; 1 ; 1)'],
    wrong: 'C(1 ; 0 ; 1)',
    practice: [
      ['P(1 ; 1 ; 0)', 'S(1 ; 0 ; 1)', 'U(0 ; 1 ; 1)'],
      ['L(1 ; 1 ; 0)', 'M(1 ; 0 ; 1)', 'Q(1 ; 1 ; 1)'],
    ],
  },
  ev1Q2b: {
    main: ['H(0 ; 1 ; 1)', ['O((0 + 1)/2 ; (0 + 1)/2 ; (0 + 1)/2)', 'O(1/2 ; 1/2 ; 1/2)']],
    wrong: 'H(1 ; 1 ; 0)',
    practice: [
      ['U(0 ; 1 ; 1)', 'W(1/2 ; 1/2 ; 1/2)'],
      ['M(1 ; 0 ; 1)', 'Y(1/2 ; 1/2 ; 0)'],
    ],
  },
  ev1Q3a: {
    main: ['K((1 + 1)/2 ; (0 + 1)/2 ; (0 + 0)/2) = K(1 ; 1/2 ; 0)', 'J(1 ; 1/2 ; 1)'],
    wrong: 'K(2 ; 1 ; 0)',
    practice: [
      ['W(1 ; 1/2 ; 0)', 'Z(1 ; 1/2 ; 1)'],
      ['X(1/2 ; 1 ; 0)', 'Y(1/2 ; 1 ; 1)'],
    ],
  },
  ev1Q3b: {
    main: ['vec(AE) = (0 ; 0 ; 1)', 'vec(KJ) = (1 - 1 ; 1/2 - 1/2 ; 1 - 0) = (0 ; 0 ; 1)', 'AEJK parallélogramme'],
    wrong: 'vec(AE) = (0 ; 0 ; -1)',
    practice: [
      ['vec(MR) = (0 ; 0 ; 1)', 'vec(WZ) = (0 ; 0 ; 1)', 'MRZW parallélogramme'],
      ['vec(LQ) = (0 ; 0 ; 1)', 'vec(XY) = (0 ; 0 ; 1)', 'LQYX parallélogramme'],
    ],
  },
  ev1Q4: {
    main: [['vec(AM) = k vec(AO)', '(a ; 1 ; b) = (k/2 ; k/2 ; k/2)', '1 = k/2', 'k = 2', 'a = 1', 'b = 1', 'M(1 ; 1 ; 1)'], 'M = G'],
    wrong: 'M(1 ; 1/2 ; 1)',
    practice: [
      ['X(1 ; 1 ; 1)', 'X = T'],
      ['X(1 ; 1 ; 1)', 'X = P'],
    ],
  },
};

checkBoards(raw, boards, ['k_ok', 'k_w1', 'k_w2'], { namedSlips: true });

describe('3s-esp-vec-1: slips named at once', () => {
  it('3.a: the midpoint without dividing by two is named', () => {
    const { send, at } = openBoard(raw.id, 'ev1Q3a');
    send(pick('k_ok'));
    const r = send(line('K(2 ; 1 ; 0)'));
    expect(r.reason).toBe('slip_first');
    expect(at()).toBe('mev1Q3a.c_coords');
  });

  it('3.b: →KJ as start minus end is named', () => {
    const { send, at } = openBoard(raw.id, 'ev1Q3b');
    send(pick('k_ok'));
    expect(send(line('vec(AE) = (0 ; 0 ; 1)')).reason).toBe('credit');
    const r = send(line('vec(KJ) = (0 ; 0 ; -1)'));
    expect(r.reason).toBe('slip_first');
    expect(at()).toBe('mev1Q3b.c_coords2');
  });

  it('1.d: claiming the four points coplanar is refused', () => {
    const { send, at } = openBoard(raw.id, 'ev1Q1d');
    send(pick('k_ok'));
    expect(send(line('vec(AF) = vec(AB) + vec(BF) = vec(AB) + vec(AE)')).reason).toBe('credit');
    expect(send(line('A, B, C, F coplanaires')).reason).not.toBe('credit');
    expect(at()).toBe('mev1Q1d.c_claim');
  });
});
