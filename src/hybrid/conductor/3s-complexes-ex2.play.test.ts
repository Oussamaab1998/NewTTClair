import raw from '../../content/exercises/3s-complexes-ex2.json';
import { solutions as practice } from '../../content/fixtures/complexesEx2';
import { checkBoards, type WorkedBoard } from './board.testHelper';

function board(q: string, main: string[], wrong?: string): WorkedBoard {
  return { main, wrong, practice: practice[q]! };
}

checkBoards(
  raw,
  {
    cp2Q1a: board('cp2Q1a', ['A(1;1) B(3;2) C(0;3)'], 'A(1;1) B(2;3) C(0;3)'),
    cp2Q1b: board(
      'cp2Q1b',
      [
        'z_B-z_A=(3+2i)-(1+i)=2+i',
        'z_C-z_A=3i-(1+i)=-1+2i',
        'i*(z_B-z_A)=2i+i^2=-1+2i',
      ],
      'z_B-z_A=-2-i',
    ),
    cp2Q2a: board(
      'cp2Q2a',
      ['AB=abs(2+i)=sqrt(5)', 'AC=abs(-1+2i)=sqrt(5)'],
      'AB=5',
    ),
    cp2Q2b: board(
      'cp2Q2b',
      ['BC=abs(-3+i)=sqrt(10)', 'ABC rectangle isocèle en A'],
      'BC=10',
    ),
    cp2Q3a: board('cp2Q3a', ['z_D=3i+(2+i)=2+4i'], 'z_D=-2+2i'),
    cp2Q3b: board('cp2Q3b', ['ABDC carré'], 'ABCD carré'),
    cp2Q3c: board('cp2Q3c', ['(z_A+z_D)/2=(3+5i)/2'], '3+5i'),
    cp2Q4a: board(
      'cp2Q4a',
      ['DB=abs(-1+2i)=sqrt(5)', 'DC=abs(2+i)=sqrt(5)'],
      'DB=5',
    ),
    cp2Q4b: board('cp2Q4b', []),
    cp2Q4c: board(
      'cp2Q4c',
      [
        'abs(z-3-2i)=abs(z-3i) ⟺ (x-3)^2+(y-2)^2=x^2+(y-3)^2 ⟺ -6x+2y+4=0 ⟺ y=3x-2',
      ],
      '(x-3)^2+(y-2)^2=x^2+(y-3)^2 ⟺ y=3x+2',
    ),
    cp2Q5a: board('cp2Q5a', ['r=sqrt(10)*(1/2)=sqrt(10)/2'], 'r=sqrt(10)'),
    cp2Q5b: board(
      'cp2Q5b',
      ['r=abs(1+3i)/2=sqrt(10)/2', 's=abs(-3+i)/2=sqrt(10)/2'],
      'r=sqrt(10)',
    ),
    cp2Q5c: board('cp2Q5c', ['10-3^2=1', 'z_K=i*(5-1)/2=2i'], '10-3^2=7'),
  },
  ['k0', 'k1', 'k2'],
  { namedSlips: true },
);
