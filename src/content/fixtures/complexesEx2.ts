// Worked student submissions shared by the practice reviewer and the board tests.
export const solutions: Record<string, string[][]> = {
  cp2Q1a: [['A(-2;1) B(4;-1) C(0;-3)'], ['A(3;-1) B(-2;0) C(-3;4)']],
  cp2Q1b: [
    ['z_B-z_A=3+2i', 'i*(z_B-z_A)=3i+2i^2=-2+3i'],
    ['z_B-z_A=-2+3i', '-i*(z_B-z_A)=2i-3i^2=3+2i'],
  ],
  cp2Q2a: [
    ['AB=abs(3+4i)=5', 'AC=abs(-4+3i)=5'],
    ['AB=abs(-1+3i)=sqrt(10)', 'AC=abs(3+i)=sqrt(10)'],
  ],
  cp2Q2b: [
    ['BC=abs(-7-i)=sqrt(50)', 'ABC rectangle isocèle en A'],
    ['AC=abs(4-2i)=sqrt(20)', 'ABC rectangle isocèle en B'],
  ],
  cp2Q3a: [['z_D=z_B-z_A+z_C=-2+7i'], ['z_D=z_A+z_C-z_B=4']],
  cp2Q3b: [['ABDC carré'], ['ABCD carré']],
  cp2Q3c: [['(z_A+z_D)/2=(-3+7i)/2'], ['(z_B+z_C)/2=1+4i']],
  cp2Q4a: [
    ['DB=abs(-4+3i)=5', 'DC=abs(3+4i)=5'],
    ['DB=abs(2-3i)=sqrt(13)', 'DC=abs(-2-3i)=sqrt(13)'],
  ],
  cp2Q4b: [
    ['MB=abs(4+3i)=5', 'MC=abs(-4+3i)=5'],
    ['MB=abs(4-2i)=sqrt(20)', 'MC=abs(4+2i)=sqrt(20)'],
  ],
  cp2Q4c: [
    ['abs(z-2)=abs(z-4i) ⟺ (x-2)^2+y^2=x^2+(y-4)^2 ⟺ x-2y+3=0'],
    ['abs(z+2i)=abs(z-2-2i) ⟺ x^2+(y+2)^2=(x-2)^2+(y-2)^2 ⟺ x+2y-1=0'],
  ],
  cp2Q5a: [
    ['(6+9i)/3=2+3i', 'r=12/3=4'],
    ['(-8+4i)/4=-2+i', 'r=6/4=3/2'],
  ],
  cp2Q5b: [
    ['r=abs(-1+7i)/2=sqrt(50)/2', 's=abs(-7-i)/2=sqrt(50)/2'],
    ['r=abs(6)/2=3', 's=abs(6i)/2=3'],
  ],
  cp2Q5c: [
    ['25-9=16', 'z_K=(3-4)*i=-i'],
    ['32-16=16', 'z_K=(4-2)*i/2=i'],
  ],
};
