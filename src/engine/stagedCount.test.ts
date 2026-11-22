import { parseLatexSubset } from '../lesson/math/latexSubset';
import { EngineError } from './rational';
import {
  combinedLine,
  stagedFactors,
  stagedLines,
  type PoolSpec,
  type StageSpec,
} from './stagedCount';

const club: PoolSpec = { groups: [{ name: 'F', count: 6 }, { name: 'G', count: 4 }], repeat: false };
const all: StageSpec = { from: 'all' };
const times = (n: number, s: StageSpec): StageSpec[] => Array.from({ length: n }, () => s);
const counts = (stages: StageSpec[], pool?: PoolSpec) =>
  stagedFactors(stages, pool).factors.map(f => f.count);

describe('stagedFactors: every factor read from the stages, none typed', () => {
  it('list stages: the options, or C(n, k) for a pick of k (as the two-stage ChoiceProduct)', () => {
    expect(counts([{ options: 3 }, { n: 4, k: 2 }])).toEqual([3, 6]);
    expect(stagedFactors([{ options: 3 }, { n: 4, k: 2 }]).shape).toBe('lists');
  });

  it('without repetition each stage loses what the earlier ones took: 10, 9, 8 ... 1', () => {
    expect(counts(times(3, all), club)).toEqual([10, 9, 8]);
    expect(counts(times(10, all), club)).toEqual([10, 9, 8, 7, 6, 5, 4, 3, 2, 1]);
  });

  it('constrained stages: a girl (6), a boy (4), then the 8 left; two girls in a row: 6, 5', () => {
    expect(counts([{ from: 'F' }, { from: 'G' }, all], club)).toEqual([6, 4, 8]);
    expect(counts([{ from: 'F' }, { from: 'F' }, all], club)).toEqual([6, 5, 8]);
    // boys at both ends of the photo (dn2q4c): 4, 3, then the 8 others one chair at a time
    expect(counts([{ from: 'G' }, { from: 'G' }, ...times(8, all)], club)).toEqual([4, 3, 8, 7, 6, 5, 4, 3, 2, 1]);
  });

  it('with repetition every stage has the whole group again: 3, 3, ..., 3', () => {
    expect(counts(times(10, all), { groups: [{ name: 'L', count: 3 }], repeat: true })).toEqual(Array(10).fill(3));
  });

  it('a block of the 6 girls over 10 places: 5 places, 6! inside, 4! for the boys', () => {
    const st = stagedFactors([{ block: 'F' }], club);
    expect(st.shape).toBe('block');
    expect(st.factors.map(f => [f.kind, f.count])).toEqual([
      ['block_places', 5],
      ['block_inside', 720],
      ['block_others', 24],
    ]);
  });

  it.each<[string, StageSpec[], PoolSpec | undefined]>([
    ['one list stage', [{ options: 4 }], undefined],
    ['11 stages', times(11, all), { groups: [{ name: 'M', count: 12 }], repeat: true }],
    ['list and pool stages mixed', [{ options: 3 }, all], club],
    ['a pool on list stages', [{ options: 3 }, { options: 4 }], club],
    ['pool stages without a pool', [all, all], undefined],
    ['an unknown group', [{ from: 'X' }, all], club],
    ['a group run out (5 boys of 4)', times(5, { from: 'G' }), club],
    ['more stages than items', times(11, all), club],
    ['a group named all', [all, all], { groups: [{ name: 'all', count: 3 }], repeat: true }],
    ['two groups with one name', [all, all], { groups: [{ name: 'F', count: 3 }, { name: 'F', count: 2 }], repeat: false }],
    ['a pool of one item', [all, all], { groups: [{ name: 'F', count: 1 }], repeat: true }],
    ['a block with another stage', [{ block: 'F' }, all], club],
    ['a block on a repeating pool', [{ block: 'F' }], { ...club, repeat: true }],
  ])('refuses %s', (_label, stages, pool) => {
    expect(() => stagedFactors(stages, pool)).toThrow(EngineError);
  });
});

describe('stagedLines: the calculation, with the engine total', () => {
  const lines = (stages: StageSpec[], pool?: PoolSpec, mode: 'and' | 'or' = 'and') =>
    stagedLines(stagedFactors(stages, pool), mode);

  it('a few factors are written out; a subset stage first gives its C', () => {
    expect(lines(times(3, all), club)).toEqual(['10 \\times 9 \\times 8 = 720']);
    expect(lines([{ options: 3 }, { n: 4, k: 2 }])).toEqual(['C_{4}^{2} = 6', '3 \\times 6 = 18']);
    expect(lines(times(3, all), club, 'or')).toEqual(['10 + 9 + 8 = 27']);
  });

  it('past four factors: an ellipsis, then the power, the factorial or the arrangement', () => {
    expect(lines(times(10, all), { groups: [{ name: 'L', count: 3 }], repeat: true })).toEqual([
      '3 \\times 3 \\times \\ldots \\times 3 = 3^{10} = 59049',
    ]);
    expect(lines(times(10, all), club)).toEqual(['10 \\times 9 \\times \\ldots \\times 1 = 10! = 3628800']);
    expect(lines(times(6, all), club)).toEqual(['10 \\times 9 \\times \\ldots \\times 5 = A_{10}^{6} = 151200']);
    expect(lines([{ from: 'G' }, { from: 'G' }, ...times(8, all)], club)).toEqual([
      '4 \\times 3 \\times \\ldots \\times 1 = 483840',
    ]);
    expect(combinedLine('or', Array(10).fill(3))).toBe('3 + 3 + \\ldots + 3 = 30');
  });

  it('the block: its two orderings, then the product', () => {
    expect(lines([{ block: 'F' }], club)).toEqual(['6! = 720', '4! = 24', '5 \\times 720 \\times 24 = 86400']);
  });

  it('every line parses with the native math renderer', () => {
    const all10 = [
      ...lines(times(10, all), { groups: [{ name: 'L', count: 3 }], repeat: true }),
      ...lines(times(10, all), club),
      ...lines(times(6, all), club),
      ...lines([{ block: 'F' }], club),
    ];
    for (const l of all10) {
      expect(() => parseLatexSubset(l)).not.toThrow();
    }
  });
});
