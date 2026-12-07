/**
 * The two shared probability pieces of D127 (docs/bac/maths/CAPABILITIES_PLAN.md,
 * « Probability pieces (D127) »), on the numbers of 2023 C Ex2
 * (docs/exercises/BAC2023C-EX2.md): a die thrown twice (A: the product is
 * positive, p(A) = 5/9), then 3 or 2 cards drawn from a box of 2 green and
 * 3 red (B: two green cards); X the discount, 20 dinars per green card.
 * Every expected value is the exercise note's engine table.
 */
import { ExerciseSchema } from '../content/schema';
import { frac } from '../engine/rational';
import { expandMethodSteps } from './expand';
import { evaluateLine, type LineOutcome } from './frame';
import { methodExercise } from './fixtures/methodExercise';
import type { Graph } from './graph';
import { mutationLibrary } from './library';
import { mutationsFor } from './mutations';
import { buildGraphFor } from './templates';

const build = (template: string, args: object, inputs: object = {}): Graph =>
  buildGraphFor({ template, args: args as never }, { inputs: inputs as never });

function judge(graph: Graph, card: string, raw: string): LineOutcome {
  return evaluateLine({
    raw,
    graph,
    table: mutationsFor(graph),
    card,
    credited: new Set(),
    accepted: [],
  }).outcome;
}
const slip = (o: LineOutcome): string | null =>
  o.kind === 'mutation' ? o.id : null;
const credited = (o: LineOutcome): boolean =>
  o.kind === 'credit' && o.completes;
const node = (g: Graph, id: string) => g.nodes.find(n => n.id === id)!;
const value = (g: Graph, id: string) => node(g, id).value;

const library = new Set(
  (mutationLibrary() as { id: string }[]).map(m => m.id),
);
function slipsHaveWords(g: Graph): void {
  for (const n of g.nodes) {
    for (const m of g.mutate?.(n) ?? []) {
      expect(library.has(`mut.${m.id}`)).toBe(true);
    }
  }
}

// ---------------------------------------------------------------------------
// N1: tree_from_urn with given branches.

const B1 = {
  branches: { a: [5, 9], bGivenA: [3, 10], bGivenNA: [1, 10] },
  reads: { bGivenA: 'C(2,2)*C(3,1)/C(5,3)', bGivenNA: 'C(2,2)/C(5,2)' },
};

describe('tree_from_urn, given branches (2023 C Ex2 1b, 2)', () => {
  const branches = build('tree_from_urn', { ...B1, ask: 'branches' });
  const total = build('tree_from_urn', { ...B1, ask: 'total' });
  const bayes = build('tree_from_urn', { ...B1, ask: 'bayes' });

  it('has no first card (p(A) is the earlier answer), unless asked', () => {
    expect(branches.cards).toEqual(['after_a', 'after_na', 'tree']);
    expect(branches.nodes.map(n => n.id)).toEqual(['f_given_a', 'f_given_na']);
    const withFirst = build('tree_from_urn', { ...B1, ask: 'branches', first: true });
    expect(withFirst.cards).toEqual(['first', 'after_a', 'after_na', 'tree']);
    expect(value(withFirst, 'a')).toEqual(frac(5, 9));
  });

  it('reads each branch as its count of cards, which is its reasoning', () => {
    expect(value(branches, 'f_given_a')).toEqual(frac(3, 10));
    expect(value(branches, 'f_given_na')).toEqual(frac(1, 10));
    expect(node(branches, 'f_given_a').label).toBe('p(B/A)');
    expect(node(branches, 'f_given_na').label).toBe('p(B/\\overline{A})');
    expect(credited(judge(branches, 'after_a', 'C(2,2)*C(3,1)/C(5,3) = 3/10'))).toBe(true);
    expect(credited(judge(branches, 'after_na', 'C(2,2)/C(5,2) = 1/10'))).toBe(true);
    expect(judge(branches, 'after_a', '3/10').kind).toBe('unexplained');
    // The line asks for C(n, k): its keypad has the counting keys (simulator, 2026-12-04).
    expect(branches.countingKeys).toBe(true);
    expect(total.countingKeys).toBeUndefined();
    expect(
      build('tree_from_urn', { branches: B1.branches, ask: 'branches' }).countingKeys,
    ).toBeUndefined();
    expect(slip(judge(branches, 'after_a', '10/3'))).toBe('swap_numerator_denominator');
    slipsHaveWords(branches);
  });

  it('a branch with no reading is read as its value', () => {
    const plain = build('tree_from_urn', { branches: B1.branches, ask: 'branches' });
    expect(credited(judge(plain, 'after_na', '1/10'))).toBe(true);
  });

  it('gives the paths and p(B) = 19/90, with the D126 slips', () => {
    expect(total.cards).toEqual(['a_and_f', 'na_and_f', 'f']);
    expect(value(total, 'a_and_f')).toEqual(frac(1, 6));
    expect(value(total, 'na_and_f')).toEqual(frac(2, 45));
    expect(value(total, 'f')).toEqual(frac(19, 90));
    expect(credited(judge(total, 'a_and_f', '5/9*3/10 = 1/6'))).toBe(true);
    expect(credited(judge(total, 'na_and_f', '4/9*1/10 = 2/45'))).toBe(true);
    expect(credited(judge(total, 'f', '1/6+2/45 = 19/90'))).toBe(true);
    expect(slip(judge(total, 'a_and_f', '5/9+3/10 = 77/90'))).toBe('adds_along_path');
    expect(slip(judge(total, 'f', '3/10+1/10 = 2/5'))).toBe('adds_branches_for_total');
    expect(slip(judge(total, 'f', '1/6'))).toBe('one_path_only');
    slipsHaveWords(total);
  });

  it('gives p(A/B) = 15/19, with the Bayes slips', () => {
    expect(value(bayes, 'a_given_f')).toEqual(frac(15, 19));
    expect(node(bayes, 'a_given_f').label).toBe('p(A/B)');
    expect(credited(judge(bayes, 'result', '(1/6)/(19/90) = 15/19'))).toBe(true);
    expect(slip(judge(bayes, 'result', '3/10'))).toBe('condition_for_reverse');
    expect(slip(judge(bayes, 'result', '(19/90)/(1/6) = 19/15'))).toBe('quotient_upside_down');
    slipsHaveWords(bayes);
  });

  it('takes an event of X as the second event (3a, p(X = 0) = 17/90)', () => {
    const x0 = build('tree_from_urn', {
      branches: { a: [5, 9], bGivenA: [1, 10], bGivenNA: [3, 10] },
      reads: { bGivenA: 'C(3,3)/C(5,3)', bGivenNA: 'C(3,2)/C(5,2)' },
      events: ['A', '(X = 0)'],
      ask: 'total',
    });
    expect(value(x0, 'f')).toEqual(frac(17, 90));
    expect(node(x0, 'f').label).toBe('p(X = 0)');
    expect(node(x0, 'na_and_f').label).toBe('p(\\overline{A} \\cap (X = 0))');
    const br = build('tree_from_urn', {
      branches: { a: [5, 9], bGivenA: [1, 10], bGivenNA: [3, 10] },
      events: ['A', 'X = 0'],
      ask: 'branches',
    });
    expect(node(br, 'f_given_a').label).toBe('p((X = 0)/A)');
  });

  it('refuses a reading that is not its branch, and urn arguments with branches', () => {
    expect(() =>
      build('tree_from_urn', {
        branches: B1.branches,
        reads: { bGivenA: 'C(2,2)/C(5,3)' },
        ask: 'branches',
      }),
    ).toThrow();
    expect(() =>
      build('tree_from_urn', { ...B1, marked: 2, ask: 'total' }),
    ).toThrow();
    expect(() =>
      build('tree_from_urn', {
        branches: { a: [9, 9], bGivenA: [1, 2], bGivenNA: [1, 2] },
        ask: 'total',
      }),
    ).toThrow();
  });

  it('leaves the urn trees as they were (2024 C Ex3)', () => {
    const urn = build('tree_from_urn', {
      marked: 2,
      others: 8,
      putBack: 'after_a',
      ask: 'branches',
    });
    expect(urn.cards).toEqual(['first', 'after_a', 'after_na', 'tree']);
    expect(credited(judge(urn, 'after_na', '2/9'))).toBe(true);
    expect(slip(judge(urn, 'after_na', '1/9'))).toBe('marked_ball_removed');
  });
});

// ---------------------------------------------------------------------------
// N2: law_given.

const LAW = {
  values: [0, 20, 40],
  known: [
    { value: 0, p: [17, 90] },
    { value: 40, p: [19, 90] },
  ],
};

describe('law_given, ask law (2023 C Ex2 3b)', () => {
  const g = build('law_given', { ...LAW, ask: 'law' });

  it('reuses the earlier answers, finds the last by 1 minus them, checks the sum', () => {
    expect(g.cards).toEqual(['values', 'reuse', 'others', 'check']);
    expect(value(g, 'p_0')).toEqual(frac(17, 90));
    expect(value(g, 'p_40')).toEqual(frac(19, 90));
    expect(value(g, 'p_20')).toEqual(frac(3, 5));
    expect(node(g, 'p_20').label).toBe('p(X = 20)');
    expect(judge(g, 'reuse', '17/90').kind).toBe('credit');
    expect(credited(judge(g, 'others', '1-17/90-19/90 = 3/5'))).toBe(true);
    expect(credited(judge(g, 'check', '17/90+3/5+19/90 = 1'))).toBe(true);
  });

  it('names the slips of a law', () => {
    expect(slip(judge(g, 'others', '17/90+19/90 = 2/5'))).toBe(
      'confuses_event_and_complement',
    );
    expect(slip(judge(g, 'others', '1-17/90 = 73/90'))).toBe('law_sum_not_one');
    expect(slip(judge(g, 'check', '17/90+3/5 = 71/90'))).toBe('law_sum_not_one');
    slipsHaveWords(g);
  });

  it('reads a known value from a cross-question input', () => {
    const fromInput = build(
      'law_given',
      {
        values: [0, 20, 40],
        known: [
          { value: 0, input: 'p0' },
          { value: 40, input: 'pB' },
        ],
        ask: 'law',
      },
      { p0: frac(17, 90), pB: frac(19, 90) },
    );
    expect(value(fromInput, 'p_20')).toEqual(frac(3, 5));
    expect(() =>
      build(
        'law_given',
        { values: [0, 20, 40], known: [{ value: 0, input: 'p0', p: [1, 9] }, { value: 40, p: [19, 90] }], ask: 'law' },
        { p0: frac(17, 90) },
      ),
    ).toThrow();
  });

  it('refuses a law with two values left, or nothing left', () => {
    expect(() =>
      build('law_given', { values: [0, 20, 40], known: [{ value: 0, p: [1, 2] }], ask: 'law' }),
    ).toThrow();
    expect(() =>
      build('law_given', {
        values: [0, 20, 40],
        known: [
          { value: 0, p: [1, 2] },
          { value: 40, p: [1, 2] },
        ],
        ask: 'law',
      }),
    ).toThrow();
  });
});

describe('law_given, ask mean (2023 C Ex2 3c, E(X) = 184/9)', () => {
  const g = build('law_given', { ...LAW, ask: 'mean' });

  it('writes each product, then their sum', () => {
    expect(g.cards).toEqual(['formula', 'products', 'mean']);
    expect(g.nodes.map(n => n.id)).toEqual(['xp_20', 'xp_40', 'mean']);
    expect(value(g, 'xp_20')).toEqual(frac(12, 1));
    expect(value(g, 'xp_40')).toEqual(frac(76, 9));
    expect(value(g, 'mean')).toEqual(frac(184, 9));
    expect(judge(g, 'products', '20*3/5 = 12').kind).toBe('credit');
    expect(credited(judge(g, 'mean', '0*17/90+20*3/5+40*19/90 = 184/9'))).toBe(true);
    expect(credited(judge(g, 'mean', '12+76/9 = 184/9'))).toBe(true);
  });

  it('names the slips of a mean', () => {
    expect(slip(judge(g, 'mean', '(0+20+40)/3 = 20'))).toBe('mean_of_values_unweighted');
    expect(slip(judge(g, 'mean', '0+20+40 = 60'))).toBe('mean_of_values_unweighted');
    slipsHaveWords(g);
  });
});

// ---------------------------------------------------------------------------
// Every D127 ask, as content would use it (the D126 rule): read by the schema
// (3 to 5 plan cards) and expanded by the loader.

describe('every D127 ask passes the schema and the expander', () => {
  const asks: [string, string, Record<string, unknown>][] = [
    ['tree_from_urn given branches', 'tree_from_urn', { ...B1, ask: 'branches' }],
    ['tree_from_urn given branches, first', 'tree_from_urn', { ...B1, ask: 'branches', first: true }],
    ['tree_from_urn given total', 'tree_from_urn', { ...B1, ask: 'total' }],
    ['tree_from_urn given bayes', 'tree_from_urn', { ...B1, ask: 'bayes' }],
    ['tree_from_urn given, X = 0', 'tree_from_urn', { ...B1, events: ['A', '(X = 0)'], ask: 'total' }],
    ['law_given law', 'law_given', { ...LAW, ask: 'law' }],
    ['law_given mean', 'law_given', { ...LAW, ask: 'mean' }],
  ];

  it.each(asks)('%s', (_name, template, args) => {
    const cards = build(template, args).cards ?? [];
    const raw = methodExercise();
    const m = raw.parts[0]!.groups[0]!.steps[1] as any;
    const base = m.plan.cards[1];
    m.plan.cards = cards.map((key: string) => ({ ...base, id: `c_${key}`, key }));
    m.graph = { template, args };
    delete m.builtFrames;
    const parsed = ExerciseSchema.safeParse(raw);
    expect(
      parsed.success ? [] : parsed.error.issues.map(i => `${i.path.join('.')}: ${i.message}`),
    ).toEqual([]);
    expect(expandMethodSteps(parsed.data!).errors).toEqual([]);
  });
});
