import { choose } from '../../engine/combinatorics';
import {
  ChoiceProductAiPropsSchema,
  ChoiceProductPropsSchema,
  GroupBoxesPropsSchema,
  resolvedBoxMode,
} from './schemas';

const rn = (r: number, n: number) => [
  ...Array.from({ length: r }, (_, i) => ({
    id: `r${i + 1}`,
    value: 1,
    color: 'red' as const,
  })),
  ...Array.from({ length: n }, (_, i) => ({
    id: `n${i + 1}`,
    value: 0,
    color: 'black' as const,
  })),
];
const issues = (r: { success: boolean; error?: { issues: { message: string }[] } }) =>
  r.error?.issues.map(i => i.message).join(' | ') ?? '';

describe('GroupBoxes props', () => {
  it('the twin of step s4: 5 balls, 3 drawn: 10 boxes, shown all', () => {
    const r = GroupBoxesPropsSchema.safeParse({ balls: rn(2, 3), k: 3 });
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.groupBy).toBe('ball_set');
      expect(r.data.meantToDistinguish).toBe(true);
      expect(resolvedBoxMode(r.data)).toBe('show_all');
    }
  });

  it('the real urn (10 balls, k = 3: 120 boxes) is shown one box at a time, never listed', () => {
    const r = GroupBoxesPropsSchema.safeParse({ balls: rn(4, 6), k: 3 });
    expect(r.success).toBe(true);
    if (r.success) {
      expect(resolvedBoxMode(r.data)).toBe('one_box_expanded');
    }
    expect(
      GroupBoxesPropsSchema.safeParse({ balls: rn(4, 6), k: 3, mode: 'show_all' }).success,
    ).toBe(false);
  });

  it('12 balls with k = 4 (495 boxes) is accepted without being enumerated', () => {
    expect(choose(12, 4)).toBe(495);
    expect(
      GroupBoxesPropsSchema.safeParse({ balls: rn(6, 6), k: 4, mode: 'one_box_expanded' }).success,
    ).toBe(true);
  });

  it('k = 2 is refused for a teaching example: k = k! hides the 720/3 slip', () => {
    const r = GroupBoxesPropsSchema.safeParse({ balls: rn(2, 3), k: 2 });
    expect(r.success).toBe(false);
    expect(issues(r)).toMatch(/divide_by_k/);
    expect(
      GroupBoxesPropsSchema.safeParse({ balls: rn(2, 3), k: 2, meantToDistinguish: false }).success,
    ).toBe(true);
  });

  it('the other twin: 4 balls, k = 3: 4 boxes of 6 (24 / 3 = 8 is the slip)', () => {
    expect(GroupBoxesPropsSchema.safeParse({ balls: rn(2, 2), k: 3 }).success).toBe(true);
  });

  it('a property splits the boxes into slices (reds in the draw)', () => {
    const r = GroupBoxesPropsSchema.safeParse({
      balls: rn(4, 6),
      k: 3,
      groupBy: { property: { value: 1 } },
    });
    expect(r.success).toBe(true);
    // a property that splits nothing is refused
    expect(
      GroupBoxesPropsSchema.safeParse({ balls: rn(4, 6), k: 3, groupBy: { property: { value: 7 } } })
        .success,
    ).toBe(false);
  });

  it.each([
    ['k above 4', { balls: rn(5, 5), k: 5 }],
    ['k above the number of balls', { balls: rn(1, 2), k: 4 }],
    ['fewer than 3 balls', { balls: rn(1, 1), k: 2, meantToDistinguish: false }],
    ['13 balls', { balls: rn(7, 6), k: 3 }],
    ['duplicate ball ids', { balls: [{ id: 'a', value: 0 }, { id: 'a', value: 1 }, { id: 'b', value: 1 }], k: 3 }],
    ['an unknown prop', { balls: rn(2, 3), k: 3, draw: 'ordered' }],
    ['a mixed urn (colour on some balls only)', { balls: [...rn(1, 1), { id: 'z', value: 2 }], k: 3 }],
  ])('rejects %s', (_label, props) => {
    expect(GroupBoxesPropsSchema.safeParse(props).success).toBe(false);
  });
});

describe('ChoiceProduct props', () => {
  const reds = (n: number) => ({ balls: rn(n, 0), size: 1 });
  const blacks = (n: number, size: number) => ({ balls: rn(0, n), size });

  it('the real step: 1 of 4 reds AND 2 of 6 blacks (4 x 15 = 60), AND by default', () => {
    const r = ChoiceProductPropsSchema.safeParse({ stages: [reds(4), blacks(6, 2)] });
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.mode).toBe('and');
      expect(r.data.allowSwitch).toBe(true);
      expect(r.data.meantToDistinguish).toBe(true);
    }
  });

  it('the twin of step s6: 1 of 3 reds AND 2 of 4 blacks = 3 x 6 = 18', () => {
    expect(ChoiceProductPropsSchema.safeParse({ stages: [reds(3), blacks(4, 2)] }).success).toBe(true);
  });

  it('two stages of labels: starters x mains, never 2 x 2', () => {
    const labels = (xs: string[]) => ({ labels: xs, size: 1 });
    expect(
      ChoiceProductPropsSchema.safeParse({ stages: [labels(['a', 'b', 'c']), labels(['p', 'q', 'r', 's'])] })
        .success,
    ).toBe(true);
    const r = ChoiceProductPropsSchema.safeParse({ stages: [labels(['a', 'b']), labels(['p', 'q'])] });
    expect(r.success).toBe(false);
    expect(issues(r)).toMatch(/sum_instead_of_product/);
    expect(
      ChoiceProductPropsSchema.safeParse({
        stages: [labels(['a', 'b']), labels(['p', 'q'])],
        meantToDistinguish: false,
      }).success,
    ).toBe(true);
  });

  it('a stage that picks 1 of n is plain options, not a subset: 4 x 6 is fine', () => {
    expect(ChoiceProductPropsSchema.safeParse({ stages: [reds(4), blacks(6, 1)] }).success).toBe(true);
  });

  it('the guard sees a subset stage whose choices equal its balls: C(3,2) = 3', () => {
    const r = ChoiceProductPropsSchema.safeParse({ stages: [reds(2), blacks(3, 2)] });
    expect(r.success).toBe(false);
    expect(issues(r)).toMatch(/subset_as_n/);
  });

  it('caps: at most 15 options per stage, at most 8 items, 2 to 10 stages', () => {
    expect(ChoiceProductPropsSchema.safeParse({ stages: [reds(4), blacks(8, 4)] }).success).toBe(false);
    expect(ChoiceProductPropsSchema.safeParse({ stages: [reds(4), { balls: rn(0, 6), size: 3 }] }).success).toBe(false); // C(6,3) = 20
    expect(ChoiceProductPropsSchema.safeParse({ stages: [reds(4)] }).success).toBe(false);
    // 2 to 10 stages since 3S-SE-DENOMBREMENT-EX2 (it was exactly 2): three lists of the same reds
    // are three stages with the same options, 3 x 3 x 3 = 27; eleven are refused.
    expect(ChoiceProductPropsSchema.safeParse({ stages: [reds(3), reds(3), reds(3)] }).success).toBe(true);
    expect(ChoiceProductPropsSchema.safeParse({ stages: Array.from({ length: 11 }, () => reds(3)) }).success).toBe(false);
  });

  it.each([
    ['both balls and labels', { balls: rn(3, 0), labels: ['a', 'b'], size: 1 }],
    ['neither', { size: 1 }],
    ['a size above the items', { balls: rn(2, 0), size: 3 }],
    ['a label with a space', { labels: ['a b', 'c'], size: 1 }],
    ['a label of Arabic letters', { labels: ['أ', 'b'], size: 1 }],
  ])('rejects a stage with %s', (_label, stage) => {
    expect(ChoiceProductPropsSchema.safeParse({ stages: [stage, reds(3)] }).success).toBe(false);
  });

  it('accepts the OR mode and no switch', () => {
    const r = ChoiceProductPropsSchema.safeParse({
      stages: [reds(4), blacks(6, 2)],
      mode: 'or',
      allowSwitch: false,
    });
    expect(r.success).toBe(true);
  });
});

describe('ChoiceProduct props: more stages, a pool, a block (3S-SE-DENOMBREMENT-EX2)', () => {
  const CLUB = { groups: [{ label: 'F', count: 6 }, { label: 'G', count: 4 }] };
  const all = { from: 'all' };
  const ok = (p: unknown) => ChoiceProductPropsSchema.safeParse(p).success;
  const why = (p: unknown) => issues(ChoiceProductPropsSchema.safeParse(p));

  it('the five uses of the plan validate', () => {
    expect(ok({ pool: { groups: [{ label: 'M', count: 4 }] }, stages: [all, all] })).toBe(true); // dn2q1a twin, 12
    expect(ok({ pool: CLUB, stages: [{ from: 'F' }, { from: 'G' }, all] })).toBe(true); // dn2q1b, 192
    expect(
      ok({
        pool: { groups: [{ label: 'L', count: 3 }], repeat: true },
        stages: Array.from({ length: 10 }, (_, i) => ({ tag: `m${i + 1}`, from: 'all' })),
      }),
    ).toBe(true); // dn2q3a, 3^10
    expect(ok({ pool: CLUB, stages: Array.from({ length: 10 }, () => all) })).toBe(true); // dn2q4a, 10!
    expect(ok({ pool: CLUB, stages: [{ block: 'F' }] })).toBe(true); // dn2q4b, 5 x 6! x 4!
  });

  it('a pool repeats only when it says so (default: without repetition)', () => {
    const r = ChoiceProductPropsSchema.safeParse({ pool: CLUB, stages: [all, all] });
    expect(r.success && r.data.pool?.repeat).toBe(false);
  });

  it('2 to 10 list stages: three starters x mains x desserts; the dn2q3a twin as two lists of the same books (3 x 3 = 9)', () => {
    const labels = (p: string, n: number) => ({ labels: Array.from({ length: n }, (_, i) => `${p}${i + 1}`), size: 1 });
    expect(ok({ stages: [labels('a', 3), labels('b', 4), labels('c', 2)] })).toBe(true);
    expect(ok({ stages: Array.from({ length: 10 }, (_, i) => labels(`s${i}x`, 3)) })).toBe(true);
    expect(ok({ stages: Array.from({ length: 11 }, (_, i) => labels(`s${i}x`, 3)) })).toBe(false);
    const books = { labels: ['L1', 'L2', 'L3'], size: 1 };
    expect(ok({ stages: [books, books] })).toBe(true);
  });

  it.each([
    ['a stage of two kinds', { pool: CLUB, stages: [{ from: 'F', labels: ['a', 'b'], size: 1 }, all] }, /a stage lists its items/],
    ['list and pool stages mixed', { pool: CLUB, stages: [{ labels: ['a', 'b', 'c'], size: 1 }, all] }, /all lists, all from the pool, or one block/],
    ['a pool for list stages', { pool: CLUB, stages: [{ labels: ['a', 'b', 'c'], size: 1 }, { labels: ['d', 'e', 'f', 'g'], size: 1 }] }, /a pool is for stages/],
    ['pool stages without a pool', { stages: [all, all] }, /need a pool/],
    ['an unknown group', { pool: CLUB, stages: [{ from: 'X' }, all] }, /no group X/],
    ['a group run out', { pool: CLUB, stages: Array.from({ length: 5 }, () => ({ from: 'G' })) }, /nothing left/],
    ['a limited stage after an any stage', { pool: CLUB, stages: [all, { from: 'F' }] }, /limited stages come before/],
    ['a pool above 10 items', { pool: { groups: [{ label: 'F', count: 6 }, { label: 'G', count: 5 }] }, stages: [all, all] }, /at most 10/],
    ['a group named all', { pool: { groups: [{ label: 'all', count: 4 }] }, stages: [all, all] }, /not a group name/],
    ['a block with another stage', { pool: CLUB, stages: [{ block: 'F' }, all] }, /or one block/],
    ['two blocks', { pool: CLUB, stages: [{ block: 'F' }, { block: 'G' }] }, /only stage/],
    ['a block on a repeating pool', { pool: { ...CLUB, repeat: true }, stages: [{ block: 'F' }] }, /cannot repeat/],
    ['a block in OR', { pool: CLUB, stages: [{ block: 'F' }], mode: 'or' }, /no OR/],
  ])('refuses %s', (_label, props, message) => {
    expect(ok(props)).toBe(false);
    expect(why(props)).toMatch(message);
  });

  it('the coincidence guard on the new kinds, and meantToDistinguish false to show them anyway', () => {
    const books = (n: number) => ({ groups: [{ label: 'L', count: n }], repeat: true });
    const voters = (n: number) => Array.from({ length: n }, () => all);
    expect(why({ pool: books(3), stages: voters(3) })).toMatch(/swapped_power/); // 3^3 = 27 both ways
    expect(why({ pool: books(2), stages: voters(4) })).toMatch(/swapped_power/); // 2^4 = 4^2
    expect(why({ pool: books(2), stages: voters(2) })).toMatch(/sum_instead_of_product/); // 2 + 2 = 2 x 2
    expect(why({ pool: { groups: [{ label: 'F', count: 1 }, { label: 'G', count: 4 }] }, stages: [{ block: 'F' }] })).toMatch(
      /block_inside_forgotten/,
    ); // a block of one: 1! = 1
    expect(ok({ pool: books(3), stages: voters(3), meantToDistinguish: false })).toBe(true);
    // the dn2q3a twin: 2 voters of 3 books = 9
    expect(ok({ pool: books(3), stages: voters(2) })).toBe(true);
  });
});

describe('ChoiceProduct as the AI reads it: the two-list form', () => {
  it('a spec of the AI form is a spec of the component; the pool and the block are not in the AI form', () => {
    const two = { stages: [{ labels: ['a', 'b', 'c'], size: 1 }, { labels: ['p', 'q', 'r', 's'], size: 1 }] };
    expect(ChoiceProductAiPropsSchema.safeParse(two).success).toBe(true);
    expect(ChoiceProductPropsSchema.safeParse(two).success).toBe(true);
    const pool = { pool: { groups: [{ label: 'M', count: 4 }] }, stages: [{ from: 'all' }, { from: 'all' }] };
    expect(ChoiceProductAiPropsSchema.safeParse(pool).success).toBe(false);
    expect(ChoiceProductPropsSchema.safeParse(pool).success).toBe(true);
  });
});
