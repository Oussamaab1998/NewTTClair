// Worked student submissions shared by the practice reviewer and the board tests.
export const practice: Record<string, string[][]> = {
  sy3Q1a: [
    ['D=0', '-6x-4y=-16', 'S=∅'],
    ['D=0', 'x=4y+6', 'S={(4y+6;y),y∈ℝ}'],
  ],
  sy3Q1b: [
    ['D=-7', 'S={(3;4)}'],
    ['D=5', 'S={(-1;3)}'],
  ],
  sy3Q1c: [
    ['D=0', 'x=3y+4', 'S={(3y+4;y),y∈ℝ}'],
    ['D=0', '4x-10y=-14', 'S=∅'],
  ],
  sy3Q2: [
    ['x=10-2y', '3(10-2y)-y=9', 'y=3', 'x=4', 'S={(4;3)}'],
    ['y=7-2x', 'x-3(7-2x)=7', 'x=4', 'y=-1', 'S={(4;-1)}'],
  ],
  sy3Q3: [
    ['b=32-a', '8a+3(32-a)=166', 'a=14', 'b=18', 'S={(14;18)}'],
    ['b=50-a', '9a+5(50-a)=310', 'a=15', 'b=35', 'S={(15;35)}'],
  ],
};

export const calculations: Record<string, string[]> = {
  sy3Q1a: ['D=2*2-(-4)*(-1)=0', '-4x+2y=-6', 'S=∅'],
  sy3Q1c: ['D=3*2-(-1)*(-6)=0', 'x=2y+3', 'S={(2y+3;y),y∈ℝ}'],
  sy3Q2: ['x=5-3y', '2(5-3y)-y=3', '10-7y=3', 'y=1', 'x=2', 'S={(2;1)}'],
  sy3Q3: [
    'a+b=45',
    '6a+4b=228',
    'b=45-a',
    '6a+4(45-a)=228',
    '2a+180=228',
    'a=24',
    'b=21',
    'S={(24;21)}',
  ],
};
