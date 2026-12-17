// Paper, same-structure practice and twist, in board order.
export const solutions = {
  tl3Q1a: [
    ['vec(BE)=vec(AB)', 'vec(DF)=vec(AD)'],
    ['vec(QT)=vec(PQ)', 'vec(SU)=vec(PS)'],
    ['vec(NQ)=vec(KN)', 'vec(LP)=vec(KL)'],
  ],
  tl3Q1b: [
    ['B = A*E', 'D = A*F'],
    ['Q = P*T', 'S = P*U'],
    ['N = K*Q', 'L = K*P'],
  ],
  tl3Q2a: [
    ['vec(BE)=vec(AB)=vec(DC)', 'BECD parallélogramme'],
    ['vec(QT)=vec(PQ)=vec(SR)', 'QTRS parallélogramme'],
    ['vec(PL)=vec(LK)=vec(MN)', 'PLNM parallélogramme'],
  ],
  tl3Q2b: [
    ['vec(DF)=vec(AD)=vec(BC)', 'DFCB parallélogramme'],
    ['vec(SU)=vec(PS)=vec(QR)', 'SURQ parallélogramme'],
    ['vec(QN)=vec(NK)=vec(ML)', 'QNLM parallélogramme'],
  ],
  tl3Q2c: [
    ['vec(EC)=vec(BD)=vec(CF)', 'C = E*F'],
    ['vec(TR)=vec(QS)=vec(RU)', 'R = T*U'],
    ['vec(QM)=vec(NL)=vec(MP)', 'M = Q*P'],
  ],
  tl3Q3a: [['OC = OA'], ['IR = IP'], ['IK = IM']],
  tl3Q3b: [['HB = OA'], ['JQ = IP'], ['JN = IK']],
  tl3Q3c: [
    ['H ∈ [EC]', 'H = E*C'],
    ['J ∈ [TR]', 'J = T*R'],
    ['J ∈ [QM]', 'J = Q*M'],
  ],
  tl3Q4a: [
    ['G ∈ [AC]', 'AG = 2/3*AC'],
    ['K ∈ [PR]', 'PK = 2/3*PR'],
    ['S ∈ [KM]', 'SK = 2/3*MK'],
  ],
  tl3Q4b: [
    ['CG = 1/3*AC', 'CG = 2/3*CO'],
    ['RK = 1/3*PR', 'RK = 2/3*RI'],
    ['SM = 1/3*MK', 'SM = 2/3*IM'],
  ],
  tl3Q4c: [
    ['G ∈ [CO]', 'G centre de gravité de BCD'],
    ['K ∈ [RI]', 'K centre de gravité de QRS'],
    ['S ∈ [MI]', 'S centre de gravité de NML'],
  ],
} satisfies Record<string, [string[], string[], string[]]>;
