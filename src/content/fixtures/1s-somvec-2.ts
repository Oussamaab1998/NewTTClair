// Each triple covers the paper, the same-structure practice and the twist.
export const solutions = {
  sv2Q1u: [
    ['vec(AB)+vec(CA)+vec(BC)=vec(AB)+vec(BC)+vec(CA)=vec(AC)+vec(CA)=vec(0)'],
    ['vec(QP)+vec(RQ)+vec(PR)=vec(RQ)+vec(QP)+vec(PR)=vec(RP)+vec(PR)=vec(0)'],
    [
      'vec(KL)+vec(NH)+vec(LN)+vec(HK)=vec(KL)+vec(LN)+vec(NH)+vec(HK)=vec(KN)+vec(NH)+vec(HK)=vec(KH)+vec(HK)=vec(0)',
    ],
  ],
  sv2Q1vw: [
    [
      'vec(MB)-vec(MA)+vec(BC)=vec(AM)+vec(MB)+vec(BC)=vec(AB)+vec(BC)=vec(AC)',
      'vec(AB)-vec(CB)-vec(DC)=vec(AB)+vec(BC)+vec(CD)=vec(AC)+vec(CD)=vec(AD)',
    ],
    [
      'vec(UQ)-vec(UR)+vec(QP)=vec(RU)+vec(UQ)+vec(QP)=vec(RQ)+vec(QP)=vec(RP)',
      'vec(PQ)-vec(RQ)-vec(SR)=vec(PQ)+vec(QR)+vec(RS)=vec(PR)+vec(RS)=vec(PS)',
    ],
    [
      'vec(GL)-vec(GK)-vec(NL)=vec(KG)+vec(GL)+vec(LN)=vec(KL)+vec(LN)=vec(KN)',
      'vec(HN)-vec(LN)-vec(KL)=vec(HN)+vec(NL)+vec(LK)=vec(HL)+vec(LK)=vec(HK)',
    ],
  ],
  sv2Q2a: [
    ['ABDC parallélogramme'],
    ['PQSR parallélogramme'],
    ['KLHN parallélogramme'],
  ],
  sv2Q2b: [
    ['vec(AE)=vec(AB)-vec(AC)=vec(CA)+vec(AB)=vec(CB)', 'AEBC parallélogramme'],
    ['vec(PT)=vec(PQ)-vec(PR)=vec(RP)+vec(PQ)=vec(RQ)', 'PTQR parallélogramme'],
    ['vec(FK)=vec(KN)-vec(KL)=vec(LK)+vec(KN)=vec(LN)', 'KFLN parallélogramme'],
  ],
  sv2Q2c: [
    [
      'vec(BD)=vec(BA)+vec(AD)=vec(BA)+vec(AB)+vec(AC)=vec(AC)',
      'vec(BE)=vec(BA)+vec(AE)=vec(BA)+vec(AB)-vec(AC)=vec(CA)',
      'B = D*E',
    ],
    [
      'vec(QS)=vec(QP)+vec(PS)=vec(QP)+vec(PQ)+vec(PR)=vec(PR)',
      'vec(QT)=vec(QP)+vec(PT)=vec(QP)+vec(PQ)-vec(PR)=vec(RP)',
      'Q = S*T',
    ],
    [
      'vec(HL)=vec(HK)+vec(KL)=vec(NK)+vec(LK)+vec(KL)=vec(NK)',
      'vec(FL)=vec(FK)+vec(KL)=vec(KN)+vec(LK)+vec(KL)=vec(KN)',
      'L = H*F',
    ],
  ],
  sv2Q3: [
    [
      'vec(ED)=vec(EB)+vec(BD)=vec(AC)+vec(AC)=2vec(AC)',
      '(ED) // (AC)',
      'ED=2*AC',
    ],
    [
      'vec(TS)=vec(TQ)+vec(QS)=vec(PR)+vec(PR)=2vec(PR)',
      '(TS) // (PR)',
      'TS=2*PR',
    ],
    [
      'vec(HF)=vec(HL)+vec(LF)=vec(NK)+vec(NK)=2vec(NK)',
      '(HF) // (NK)',
      'HF=2*NK',
    ],
  ],
} satisfies Record<string, [string[], string[], string[]]>;
