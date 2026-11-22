import { lineParts, wrongPart } from './parts';

const raws = (s: string) => lineParts(s)?.map(p => p.raw);
const wrongIn = (his: string, right: string) =>
  wrongPart(lineParts(his)!, lineParts(right)!);

describe('his line in parts', () => {
  it('a fraction of two numbers is one part; the operations and "=" are parts', () => {
    expect(raws('2/3+1/4=11/12')).toEqual(['2/3', '+', '1/4', '=', '11/12']);
    expect(lineParts('2/3*1/4')!.map(p => p.kind)).toEqual([
      'value',
      'op',
      'value',
    ]);
  });

  it('a bracket is one part, and "/" between brackets is a division', () => {
    expect(raws('(1/4)/(5/12)=3/5')).toEqual([
      '(1/4)',
      '/',
      '(5/12)',
      '=',
      '3/5',
    ]);
    expect(lineParts('(1/4)/(5/12)')![1]!.latex).toBe('\\div');
  });

  it('a minus at the start belongs to the value; after a value it is an operation', () => {
    expect(raws('-1/10+1-1/4')).toEqual(['-1/10', '+', '1', '-', '1/4']);
  });

  it('a power with its bracket is one value', () => {
    expect(raws('e^(2x)*e^(-x)')).toEqual(['e^(2x)', '*', 'e^(-x)']);
  });

  it('a line it cannot cut: null', () => {
    expect(lineParts('(1/4')).toBeNull();
    expect(lineParts('2/3 ? 1')).toBeNull();
    expect(lineParts('')).toBeNull();
  });
});

describe('the wrong part', () => {
  it('the operation he used in place of the right one', () => {
    expect(wrongIn('2/3+1/4=11/12', '(2/3)*(1/4)=1/6')).toBe(1);
  });

  it('the number he divided by', () => {
    expect(wrongIn('(1/4)/(5/12)=3/5', '(1/4)/(1/3)=3/4')).toBe(2);
  });

  it('the right calculation with a wrong result: the result', () => {
    expect(wrongIn('2/3*1/4=1/7', '2/3*1/4=1/6')).toBe(4);
  });

  it('another shape of line: no single part', () => {
    expect(wrongIn('1/4', '(2/3)*(1/4)=1/6')).toBeNull();
    expect(wrongIn('1/3+1/4+1', '(2/3)*(1/4)=1/6')).toBeNull();
  });
});
