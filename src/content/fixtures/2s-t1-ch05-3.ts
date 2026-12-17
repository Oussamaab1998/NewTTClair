// Each triple covers the paper, the same-structure practice and the twist.
export const solutions = {
  c53Q1a: [
    ['vec(AB)=(4-1;3-2)=(3;1)', 'vec(AC)=(2-1;5-2)=(1;3)'],
    ['vec(AB)=(5;1)', 'vec(AC)=(1;5)'],
    ['vec(AB)=(-4;2)', 'vec(AC)=(-2;4)'],
  ],
  c53Q1b: [
    ['det(vec(AB),vec(AC))=3*3-1*1=8'],
    ['det(vec(AB),vec(AC))=24'],
    ['det(vec(AB),vec(AC))=-12'],
  ],
  c53Q1c: [
    ['D(5;6)', 'ABDC parallélogramme'],
    ['D(5;7)', 'ABDC parallélogramme'],
    ['D(-4;5)', 'ABDC parallélogramme'],
  ],
  c53Q2: [['S={(1;2)}'], ['S={(2;-1)}'], ['S={(-1;1)}']],
  c53Q3a: [
    [
      'AB=sqrt(3^2+1^2)=sqrt(10)',
      'AC=sqrt(1^2+3^2)=sqrt(10)',
      'ABC isocèle en A',
    ],
    ['AB=sqrt(26)', 'AC=sqrt(26)', 'ABC isocèle en A'],
    ['AB=sqrt(20)', 'AC=sqrt(20)', 'ABC isocèle en A'],
  ],
  c53Q3b: [
    ['I(3;4)', 'vec(AI)=(2;2)', 'vec(BC)=(-2;2)', '(AI) ⟂ (BC)'],
    ['I(2;4)', 'vec(AI)=(3;3)', 'vec(BC)=(-4;4)', '(AI) ⟂ (BC)'],
    ['I(-1;2)', 'vec(AI)=(-3;3)', 'vec(BC)=(2;2)', '(AI) ⟂ (BC)'],
  ],
  c53Q4a: [
    ['m^2-m-6=0⇔(m-3)(m+2)=0⇔S={-2;3}'],
    ['m^2-m-12=0⇔(m-4)(m+3)=0⇔S={-3;4}'],
    ['m^2+2m-8=0⇔(m+4)(m-2)=0⇔S={-4;2}'],
  ],
  c53Q4b: [
    ['3m+2(m-1)=0⇔5m-2=0⇔m=2/5'],
    ['4m+3(m-1)=0⇔7m-3=0⇔m=3/7'],
    ['4m+2(m+2)=0⇔6m+4=0⇔m=-2/3'],
  ],
} satisfies Record<string, [string[], string[], string[]]>;
