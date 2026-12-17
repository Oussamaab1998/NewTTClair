// Each list is in board order. The second practice on variation reverses
// the directions so the signs must change too.
export const solutions = {
  ge2Q1a: [
    ['x^2+(6-x)^2=x^2+36-12x+x^2=2x^2-12x+36'],
    ['x^2+(8-x)^2=2x^2-16x+64'],
    ['(x+2)^2+(8-x)^2=2x^2-12x+68'],
  ],
  ge2Q1b: [
    ['4*x*(6-x)/2=2x(6-x)=12x-2x^2'],
    ['4*x*(8-x)/2=16x-2x^2'],
    ['2*x*(10-x)/2=10x-x^2'],
  ],
  ge2Q1c: [
    ['(2x^2-12x+36)+(12x-2x^2)=36'],
    ['(2x^2-16x+64)+(16x-2x^2)=64'],
    ['x*(10-x)+(x^2-10x+50)=50'],
  ],
  ge2Q2a: [
    ['2(a^2-b^2)-12(a-b)=2(a-b)(a+b-6)'],
    ['2(a^2-b^2)-16(a-b)=2(a-b)(a+b-8)'],
    ['-(a^2-b^2)+10(a-b)=(a-b)(10-a-b)'],
  ],
  ge2Q2b: [
    ['f(a)-f(b)>=0', 'f(a)-f(b)<=0'],
    ['f(a)-f(b)>=0', 'f(a)-f(b)<=0'],
    ['f(a)-f(b)<=0', 'f(a)-f(b)>=0'],
  ],
  ge2Q3a: [
    ['2x^2-12x+36-18=2(x-3)^2', '2(x-3)^2>=0'],
    ['2x^2-16x+64-32=2(x-4)^2', '2(x-4)^2>=0'],
    ['x^2-10x+41-16=(x-5)^2', '(x-5)^2>=0'],
  ],
  ge2Q3b: [['18/36=1/2'], ['24/64=3/8'], ['(45-15)/45=2/3']],
} satisfies Record<string, [string[], string[], string[]]>;
