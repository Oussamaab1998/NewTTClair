/**
 * 2s-par-1 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the trip, the right picks and claim lines to the recipe, the two
 * similar questions, a typical wrong line, «ما نعرفش» to the third level, and
 * every known mistake of the exercise named (`namedSlips`).
 *
 * Pack I2 (`sp_claims` on a cube, each claim and each bound reason card
 * checked by src/engine/space.ts when the graph is built). No fact is typed
 * here: the lines are the content's claims, the wrong lines claims the
 * engine finds false. The similar questions use a cube MNPQRSTU and a pavé
 * 2 × 1 × 1 named IJKLMNPQ.
 */
import raw from '../../content/exercises/2s-par-1.json';
import { checkBoards, openBoard, type WorkedBoard } from './board.testHelper';
import { line, pick } from './playKit';

const boards: Record<string, WorkedBoard> = {
  p1Q1a: {
    main: ['(IJ) // (BD)', '(IK) // (BE)'],
    wrong: '(IJ) // (BC)',
    practice: [
      ['(VW) // (NQ)', '(VZ) // (NR)'],
      ['(RS) // (KI)', '(RT) // (KN)'],
    ],
  },
  p1Q1b: {
    main: ['(IJK) // (BDE)'],
    wrong: '(IJK) // (ABC)',
    practice: [['(VWZ) // (NQR)'], ['(RST) // (KIN)']],
  },
  p1Q2a: {
    main: ['(BF) // (DH)', 'BFHD parallélogramme', '(BD) // (FH)'],
    wrong: '(BF) // (DG)',
    practice: [
      ['(NS) // (QU)', 'NSUQ parallélogramme', '(NQ) // (SU)'],
      ['(KP) // (IM)', 'KPMI parallélogramme', '(KI) // (PM)'],
    ],
  },
  p1Q2b: {
    main: ['(BC) // (EH)', 'BCHE parallélogramme', '(BE) // (CH)'],
    wrong: '(BC) // (EG)',
    practice: [
      ['(NP) // (RU)', 'NPUR parallélogramme', '(NR) // (PU)'],
      ['(KL) // (NM)', 'KLMN parallélogramme', '(KN) // (LM)'],
    ],
  },
  p1Q2c: {
    main: ['(BDE) // (CFH)', '(IJK) // (CFH)'],
    wrong: '(BDE) // (CGH)',
    practice: [
      ['(NQR) // (PSU)', '(VWZ) // (PSU)'],
      ['(KIN) // (LPM)', '(RST) // (LPM)'],
    ],
  },
  p1Q3a: {
    main: ['(JK) // (CFH)'],
    wrong: '(JK) // (FH)',
    practice: [['(WZ) // (PSU)'], ['(ST) // (LPM)']],
  },
  p1Q3b: {
    main: ['(ABC) ∩ (BDE) = (BD)'],
    wrong: '(ABC) ∩ (BDE) = (BE)',
    practice: [['(MNP) ∩ (NQR) = (NQ)'], ['(JKL) ∩ (KIN) = (KI)']],
  },
  p1Q3c: {
    main: ['BDCX parallélogramme', 'B milieu de [AX]', '(AB) ∩ (CFH) = {X}'],
    wrong: 'BDXC parallélogramme',
    practice: [
      ['NQPY parallélogramme', 'N milieu de [MY]', '(MN) ∩ (PSU) = {Y}'],
      ['KILZ parallélogramme', 'K milieu de [JZ]', '(JK) ∩ (LPM) = {Z}'],
    ],
  },
  p1Q4a: {
    main: ['(AB) // (HG)', 'A, B, G, H coplanaires', 'C, D, E, F coplanaires'],
    wrong: '(AB) // (HD)',
    practice: [
      ['(MN) // (UT)', 'M, N, T, U coplanaires', 'P, Q, R, S coplanaires'],
      ['(JK) // (MQ)', 'J, K, Q, M coplanaires', 'L, I, N, P coplanaires'],
    ],
  },
  p1Q4b: {
    main: ['U ∈ (ABG)', 'U ∈ (CDE)'],
    wrong: 'U ∈ (ABC)',
    practice: [
      ['O ∈ (MNT)', 'O ∈ (PQR)'],
      ['O ∈ (JKQ)', 'O ∈ (LIN)'],
    ],
  },
  p1Q4b2: {
    main: ['V ∈ (ABG)', 'V ∈ (CDE)'],
    wrong: 'V ∈ (ABC)',
    practice: [
      ['L ∈ (MNT)', 'L ∈ (PQR)'],
      ['Y ∈ (JKQ)', 'Y ∈ (LIN)'],
    ],
  },
  p1Q4c: {
    main: ['(ABG) et (CDE) distincts', '(ABG) ∩ (CDE) = (UV)', '(UV) // (AB)'],
    wrong: '(ABG) et (ABH) distincts',
    practice: [
      ['(MNT) et (PQR) distincts', '(MNT) ∩ (PQR) = (OL)', '(OL) // (MN)'],
      ['(JKQ) et (LIN) distincts', '(JKQ) ∩ (LIN) = (OY)', '(OY) // (JK)'],
    ],
  },
};

checkBoards(raw, boards, ['k_ok', 'k_w1', 'k_w2'], { namedSlips: true });

describe('2s-par-1: wrong claims refused at once', () => {
  it('1.a: (IJ) parallel to a side of the face is refused', () => {
    const { send, at } = openBoard(raw.id, 'p1Q1a');
    send(pick('k_ok'));
    expect(send(line('(IJ) // (BC)')).reason).not.toBe('credit');
    expect(at()).toBe('mp1Q1a.c_claim');
  });

  it('4.b: U is not in the bottom face', () => {
    const { send, at } = openBoard(raw.id, 'p1Q4b');
    send(pick('k_ok'));
    expect(send(line('U ∈ (ABC)')).reason).not.toBe('credit');
    expect(at()).toBe('mp1Q4b.c_claim');
  });

  it('4.c: the line of the two planes is (UV), not (UB)', () => {
    const { send, at } = openBoard(raw.id, 'p1Q4c');
    send(pick('k_ok'));
    expect(send(line('(ABG) et (CDE) distincts')).reason).toBe('credit');
    expect(send(line('(ABG) ∩ (CDE) = (UB)')).reason).not.toBe('credit');
    expect(at()).toBe('mp1Q4c.c_claim2');
  });
});
