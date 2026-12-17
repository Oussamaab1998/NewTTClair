// Each triple covers the paper, the same-structure practice and the twist.
export const solutions = {
  gan4Q1a: [
    ['I(2;1)', 'AB=sqrt(6^2+8^2)=10', 'IA=AB/2=5'],
    ['I(-1;-2)', 'AB=20', 'IA=10'],
    ['I(-2;3)', 'AB=8', 'IA=4'],
  ],
  gan4Q1b: [
    ['(x-2)^2+(y-1)^2=25', 'x^2+y^2-4x-2y-20=0'],
    ['(x+1)^2+(y+2)^2=100', 'x^2+y^2+2x+4y-95=0'],
    ['(x+2)^2+(y-3)^2=16', 'x^2+y^2+4x-6y-3=0'],
  ],
  gan4Q2a: [
    ['IC=sqrt((-4)^2+3^2)=5', 'ACB rectangle en C'],
    ['IC=10', 'ACB rectangle en C'],
    ['IC=4', 'ACB rectangle en C'],
  ],
  gan4Q2b: [
    ['vec(IC)=(-4;3)', '3x+4y-10=0'],
    ['vec(IC)=(6;8)', '4x-3y-2=0'],
    ['vec(IC)=(4;0)', 'y-3=0'],
  ],
  gan4Q2c: [
    ['vec(AB)=(6;8)', '(IC) ⟂ (AB)'],
    ['vec(AB)=(16;-12)', '(IC) ⟂ (AB)'],
    ['vec(AB)=(0;8)', '(IC) ⟂ (AB)'],
  ],
  gan4Q3a: [['-4x+3y-20=0'], ['3x+4y-39=0'], ['x-2=0']],
  gan4Q3b: [
    ['-4*1+3*8-20=0', 'IE=sqrt(1+49)=5sqrt(2)'],
    ['3*(-3)+4*12-39=0', 'IE=10sqrt(2)'],
    ['2-2=0', 'IE=4sqrt(2)'],
  ],
  gan4Q3c: [
    ['CE=sqrt(3^2+4^2)=5', 'ICE rectangle isocèle en C'],
    ['CE=10', 'ICE rectangle isocèle en C'],
    ['CE=4', 'ICE rectangle isocèle en C'],
  ],
} satisfies Record<string, [string[], string[], string[]]>;
