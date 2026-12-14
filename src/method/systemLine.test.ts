import { judgeSystemLine, systemReveal, type SystemSpec } from './systemLine';

const S1: SystemSpec = { unknowns: ['x', 'y'], equations: ['3x-y=7', '5x+2y=8'] };
const S2: SystemSpec = { unknowns: ['x', 'y'], equations: ['4x+3y=1', '6x-5y=30'] };

/** His lines one after the other: the verdict of each, given the accepted ones before it. */
function play(spec: SystemSpec, lines: string[]) {
  const accepted: string[] = [];
  return lines.map(l => {
    const v = judgeSystemLine(spec, accepted, l);
    if (v.kind === 'accepted') {
      accepted.push(l);
    }
    return v;
  });
}

describe('substitution (1s-sys-1 Q1)', () => {
  it('accepts the road and finishes on the set', () => {
    const v = play(S1, ['y=3x-7', '5x+2(3x-7)=8', '11x-14=8', '11x=22', 'x=2', 'y=3×2-7', 'y=-1', 'S={(2;-1)}']);
    expect(v.slice(0, -1).every(x => x.kind === 'accepted' && !x.final)).toBe(true);
    expect(v[v.length - 1]).toEqual({ kind: 'accepted', final: true });
  });
  it('reads a chain link by link, and the couple with «,» or «(x;y)=»', () => {
    expect(judgeSystemLine(S1, [], '5x+2(3x-7)=11x-14=8')).toEqual({ kind: 'accepted', final: false });
    expect(judgeSystemLine(S1, [], 'S={(2,-1)}')).toEqual({ kind: 'accepted', final: true });
    expect(judgeSystemLine(S1, [], '(x;y)=(2;-1)')).toEqual({ kind: 'accepted', final: true });
  });
  it('names a term moved without its sign', () => {
    expect(judgeSystemLine(S1, [], 'y=3x+7')).toEqual({ kind: 'wrong', slip: 'sys_sign_moved' });
  });
  it('names the swapped couple', () => {
    expect(judgeSystemLine(S1, [], 'S={(-1;2)}')).toEqual({ kind: 'wrong', slip: 'sys_couple_swapped' });
  });
  it('a couple that does not satisfy, a line it cannot read', () => {
    expect(judgeSystemLine(S1, [], 'S={(2;1)}')).toEqual({ kind: 'wrong' });
    expect(judgeSystemLine(S1, [], 'xy=2')).toEqual({ kind: 'unreadable' });
    expect(judgeSystemLine(S1, ['x=2'], 'x = 2')).toEqual({ kind: 'unchanged' });
  });
});

describe('elimination (1s-sys-1 Q2)', () => {
  it('accepts the combined equations and the decimal couple', () => {
    const v = play(S2, ['12x+9y=3', '-12x+10y=-60', '19y=-57', 'y=-3', '4x-9=1', 'x=2,5', 'S={(2,5;-3)}']);
    expect(v[v.length - 1]).toEqual({ kind: 'accepted', final: true });
    expect(v.every(x => x.kind === 'accepted')).toBe(true);
  });
  it('names a right side not multiplied', () => {
    expect(judgeSystemLine(S2, [], '12x+9y=1')).toEqual({ kind: 'wrong', slip: 'sys_rhs_not_multiplied' });
  });
  it('names a sign lost in a combination', () => {
    // (12x + 9y = 3) + (−12x + 10y = −60) with 9y + 10y written 9y − 10y.
    expect(judgeSystemLine(S2, ['12x+9y=3', '-12x+10y=-60'], '-y=-57')).toEqual({
      kind: 'wrong',
      slip: 'sys_combination_sign',
    });
  });
});

describe('equivalent system (1s-sys-1 Q3a)', () => {
  const S3: SystemSpec = {
    unknowns: ['x', 'y'],
    equations: ['x/2+y/3=2', '(x+1)/3-(y-1)/2=0'],
    equivalentTo: ['3x+2y=12', '2x-3y=-5'],
  };
  it('a printed equation copied first finishes nothing; after work, both goals finish', () => {
    expect(judgeSystemLine(S3, [], '3x+2y=12')).toEqual({ kind: 'skipped', what: 'start' });
    const v = play(S3, ['6(x/2+y/3)=6×2', '3x+2y=12', '2(x+1)-3(y-1)=0', '2x-3y=-5']);
    expect(v.map(x => x.kind === 'accepted' && x.final)).toEqual([false, false, false, true]);
  });
});

describe('no solution, infinitely many (1s-sys-1 Q4)', () => {
  const N: SystemSpec = { unknowns: ['x', 'y'], equations: ['2x-y=3', '-4x+2y=1'] };
  const I: SystemSpec = { unknowns: ['x', 'y'], equations: ['x+2y=4', '3x+6y=12'] };
  it('0 = 7 then S = ∅', () => {
    const v = play(N, ['4x-2y=6', '0=7', 'S=∅']);
    expect(v).toEqual([
      { kind: 'accepted', final: false },
      { kind: 'accepted', final: false },
      { kind: 'accepted', final: true },
    ]);
    expect(judgeSystemLine(N, [], 'S={(1;-1)}')).toEqual({ kind: 'wrong' });
    expect(judgeSystemLine(N, [], 'x=2')).toEqual({ kind: 'wrong' });
  });
  it('examples, then the family', () => {
    expect(judgeSystemLine(I, [], '(0;2)')).toEqual({ kind: 'accepted', final: false });
    expect(judgeSystemLine(I, [], 'S={(x;-x/2+2),x∈ℝ}')).toEqual({ kind: 'accepted', final: true });
    expect(judgeSystemLine(I, [], 'S={(x;x/2+2),x∈ℝ}')).toEqual({ kind: 'wrong' });
    expect(judgeSystemLine(I, [], 'S={(0;2)}')).toEqual({ kind: 'wrong' });
    expect(judgeSystemLine(I, [], 'S=∅')).toEqual({ kind: 'wrong' });
  });
  it('«show me»', () => {
    expect(systemReveal(S1)).toBe('S={(2;-1)}');
    expect(systemReveal(S2)).toBe('S={(5/2;-3)}');
    expect(systemReveal(N)).toBe('S=∅');
  });
  it('«show me» of a family is the set line that finishes, y in terms of x', () => {
    expect(systemReveal(I)).toBe('S={(x;-x/2+2),x∈ℝ}');
    expect(judgeSystemLine(I, [], systemReveal(I))).toEqual({ kind: 'accepted', final: true });
    const J: SystemSpec = { unknowns: ['x', 'y'], equations: ['2x-y=3', '6x-3y=9'] };
    expect(systemReveal(J)).toBe('S={(x;2x-3),x∈ℝ}');
    expect(judgeSystemLine(J, [], systemReveal(J))).toEqual({ kind: 'accepted', final: true });
    // y absent: x is fixed and y is free.
    const K: SystemSpec = { unknowns: ['x', 'y'], equations: ['2x=6', '4x=12'] };
    expect(systemReveal(K)).toBe('S={(3;y),y∈ℝ}');
    expect(judgeSystemLine(K, [], systemReveal(K))).toEqual({ kind: 'accepted', final: true });
  });
});

describe('three unknowns (identification a, b, c)', () => {
  const T: SystemSpec = { unknowns: ['a', 'b', 'c'], equations: ['a+b+c=6', 'a-b+2c=5', '2a+b-c=1'] };
  it('Gauss lines and the triple', () => {
    const v = play(T, ['-2b+c=-1', '-b-3c=-11', '7c=21', 'c=3', 'b=2', 'a=1', 'S={(1;2;3)}']);
    expect(v[v.length - 1]).toEqual({ kind: 'accepted', final: true });
    expect(v.every(x => x.kind === 'accepted')).toBe(true);
  });
});
