// Paper, same-structure practice and twist, in board order.
export const solutions = {
  tl2Q1: [
    ['ABCD parallélogramme'],
    ['PQRS parallélogramme'],
    ['KLMN parallélogramme'],
  ],
  tl2Q2: [['I = B*D'], ['J = Q*S'], ['H = K*M']],
  tl2Q3: [['E[(BC)]24/12'], ['T[(QR)]24/12'], ['F[(ML)]-12/12']],
  tl2Q3a: [
    ['vec(CE)=vec(BC)=vec(AD)'],
    ['vec(RT)=vec(QR)=vec(PS)'],
    ['vec(FM)=vec(ML)=vec(NK)'],
  ],
  tl2Q3b: [['vec(AC)=vec(DE)'], ['vec(PR)=vec(ST)'], ['vec(MK)=vec(FN)']],
  tl2Q4a: [
    ['vec(AD)=vec(BC)', 'vec(CE)=vec(BC)'],
    ['vec(PS)=vec(QR)', 'vec(RT)=vec(QR)'],
    ['vec(NK)=vec(ML)', 'vec(FM)=vec(ML)'],
  ],
  tl2Q4b: [['DE = AC'], ['ST = PR'], ['KM = NF']],
} satisfies Record<string, [string[], string[], string[]]>;
