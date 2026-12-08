/**
 * The four shared probability pieces of D126 (docs/bac/maths/CAPABILITIES_PLAN.md,
 * « Probability pieces (D126) »), on the numbers of the three papers that
 * asked for them: 2026 C Ex2 (urn W, W, N with replacement), 2025 C Ex1
 * (balls −1, −1, 0, 0, 1, two at once) and 2024 C Ex3 (2 black balls
 * numbered 1 among 10, put back only after one of them; part 2 in n and m).
 * Every expected value was checked by hand with exact fractions.
 */
import { smallestNAtLeastOnce } from '../engine/atLeastOnce';
import { runEngineCall } from '../engine/calls';
import { evaluateExact, parseExpression } from '../engine/expression';
import { frac } from '../engine/rational';
import { padLayers } from '../lesson/worksheet/keys';
import { judgeExprLine } from './exprLine';
import { evaluateLine, type LineOutcome } from './frame';
import {
  lettersOfNode,
  notationOf,
  stepNotationOf,
  type Graph,
} from './graph';
import { gridOf, readIntSide, readLetters } from './intLetters';
import { mutationLibrary } from './library';
import { mutationsFor } from './mutations';
import { judgeRelationLine } from './relationLine';
import { buildGraphFor, templateOf } from './templates';
import { countDraws } from './templatesUrnTree';
import { ExerciseSchema } from '../content/schema';
import { expandMethodSteps } from './expand';
import { methodExercise } from './fixtures/methodExercise';

const build = (template: string, args: object, experiment?: object): Graph =>
  buildGraphFor(
    { template, args: args as never },
    { inputs: {}, ...(experiment && { experiment: experiment as never }) },
  );

function judge(
  graph: Graph,
  card: string,
  raw: string,
  accepted: string[] = [],
): LineOutcome {
  return evaluateLine({
    raw,
    graph,
    table: mutationsFor(graph),
    card,
    credited: new Set(),
    accepted,
  }).outcome;
}
const slip = (o: LineOutcome): string | null =>
  o.kind === 'mutation' ? o.id : null;
const credited = (o: LineOutcome): boolean =>
  o.kind === 'credit' && o.completes;
const node = (g: Graph, id: string) => g.nodes.find(n => n.id === id)!;
const value = (g: Graph, id: string) => node(g, id).value;

const library = new Set(
  (mutationLibrary() as { id: string; title?: string; why?: string }[]).map(
    m => m.id,
  ),
);
/** Every slip a graph can name has its words in the shared library. */
function slipsHaveWords(g: Graph): void {
  const ids = new Set<string>();
  for (const n of g.nodes) {
    for (const m of g.mutate?.(n) ?? []) {
      ids.add(m.id);
    }
    for (const w of n.expr?.knownWrong ?? []) {
      ids.add(w.id);
    }
  }
  for (const id of ids) {
    expect(library.has(`mut.${id}`)).toBe(true);
  }
}

// ---------------------------------------------------------------------------

describe('whole-number letters (piece 4, the engine)', () => {
  it('reads the letters and their bounds, and refuses the others', () => {
    expect(
      readLetters(
        [
          { name: 'n', min: 1 },
          { name: 'k', min: 0, max: 'n' },
        ],
        't',
      ),
    ).toEqual([
      { name: 'n', min: 1 },
      { name: 'k', min: 0, max: 'n' },
    ]);
    expect(() => readLetters([{ name: 'x', min: 0 }], 't')).toThrow();
    expect(() => readLetters([{ name: 'k', min: 0, max: 'n' }], 't')).toThrow();
    expect(() =>
      readLetters(
        [
          { name: 'n', min: 0 },
          { name: 'n', min: 1 },
        ],
        't',
      ),
    ).toThrow();
    // A relative integer (Pack 0, 0.12): a negative min is read; a min that is not whole is not.
    expect(readLetters([{ name: 'n', min: -1 }], 't')).toEqual([{ name: 'n', min: -1 }]);
    expect(() => readLetters([{ name: 'n', min: 1.5 }], 't')).toThrow();
    expect(() => readLetters([{ name: 'n', min: -1, max: -2 }], 't')).toThrow();
  });

  it('samples small whole values: k from 0 to n, every couple of n and m', () => {
    const nk = gridOf([
      { name: 'n', min: 1 },
      { name: 'k', min: 0, max: 'n' },
    ]);
    expect(nk.every(p => p.k! <= p.n!)).toBe(true);
    expect(nk).toContainEqual({ n: 8, k: 8 });
    expect(nk).toHaveLength(44);
    expect(
      gridOf([
        { name: 'n', min: 2 },
        { name: 'm', min: 2 },
      ]),
    ).toHaveLength(64);
    expect(gridOf([{ name: 'n', min: 2, max: 12 }])).toHaveLength(11);
  });

  it('reads a side exactly, with C(n,k) and implicit products', () => {
    const letters = [
      { name: 'n' as const, min: 1 },
      { name: 'k' as const, min: 0, max: 'n' as const },
    ];
    const grid = [{ n: 5, k: 2 }];
    expect(readIntSide('C(n,k)*(8/9)^k*(1/9)^(n-k)', letters, grid)!.values[0]!.exact).toEqual(
      frac(640, 59049),
    );
    expect(readIntSide('kC(n,k)', letters, grid)!.values[0]!.exact).toEqual(
      frac(20),
    );
    expect(readIntSide('2nk', letters, grid)!.values[0]!.exact).toEqual(frac(20));
    expect(readIntSide('m+1', letters, grid)).toBeNull();
  });

  it('evaluates exactly with whole letters', () => {
    const p = parseExpression('(m+2)/(n+m+5)', { variables: ['n', 'm'] });
    expect(p.ok && evaluateExact(p.ast, { n: 3, m: 2 })).toEqual(frac(2, 5));
    expect(p.ok && evaluateExact(p.ast)).toBeNull();
  });
});

describe('smallestNAtLeastOnce (piece 3, the engine)', () => {
  it('gives 21 for 1 − (4/5)ⁿ ≥ 0,99 (2025 C Ex1 4b)', () => {
    expect(smallestNAtLeastOnce(frac(1, 5), frac(99, 100))).toBe(21);
    expect(
      runEngineCall(
        { fn: 'smallestNAtLeastOnce', args: { p: [1, 5], target: [99, 100] } },
        {},
      ),
    ).toEqual({ ok: true, value: [21, 1] });
  });

  it('agrees with the floats where they are safe, and stays exact on the bound', () => {
    for (const [p, c] of [
      [frac(1, 2), frac(3, 4)],
      [frac(1, 6), frac(9, 10)],
      [frac(1, 100), frac(1, 2)],
      [frac(8, 9), frac(999, 1000)],
    ] as const) {
      const q = 1 - p[0] / p[1];
      const target = c[0] / c[1];
      let n = 1;
      while (1 - q ** n < target - 1e-12) n++;
      expect(smallestNAtLeastOnce(p, c)).toBe(n);
    }
    // 1 − (1/2)² = 3/4 exactly: n = 2 reaches it.
    expect(smallestNAtLeastOnce(frac(1, 2), frac(3, 4))).toBe(2);
    // q = 99/100, c = 0,99: n = 459, far past the safe integers.
    expect(smallestNAtLeastOnce(frac(1, 100), frac(99, 100))).toBe(459);
    expect(smallestNAtLeastOnce(frac(1, 5), frac(99, 100), 30)).toBe(30);
  });

  it('refuses a probability or a target that is not strictly between 0 and 1', () => {
    expect(() => smallestNAtLeastOnce(frac(0, 1), frac(1, 2))).toThrow();
    expect(() => smallestNAtLeastOnce(frac(1, 2), frac(1, 1))).toThrow();
  });
});

// ---------------------------------------------------------------------------
// Piece 1: trees.

describe('draw_tree, ask first (2026 C Ex2 1, P(B) = 1/3)', () => {
  // 2 white (value 1, R), 1 black (value 0, B), two draws with replacement.
  const g = build('draw_tree', {
    ask: 'first',
    value: 0,
    reds: 2,
    blacks: 1,
    replacement: true,
    event: 'B',
  });

  it('has the cards event (a pick), first and check', () => {
    expect(g.cards).toEqual(['event', 'first', 'check']);
    expect(templateOf('draw_tree')!.cardKeys).toContain('first');
    expect(value(g, 'first_b')).toEqual(frac(1, 3));
    expect(node(g, 'first_b').label).toBe('p(B)');
  });

  it('credits the branch read on the urn, and the two issues added', () => {
    expect(credited(judge(g, 'first', '1/3'))).toBe(true);
    expect(credited(judge(g, 'first', '1/3*2/3+1/3*1/3 = 1/3'))).toBe(true);
    expect(credited(judge(g, 'first', '1-2/3 = 1/3'))).toBe(true);
  });

  it('names the slips', () => {
    expect(slip(judge(g, 'first', '1/2'))).toBe('colours_ratio');
    expect(slip(judge(g, 'first', '1/9'))).toBe('one_path_only');
    slipsHaveWords(g);
  });

  it('checks that the two branches of the first draw add up to 1', () => {
    expect(value(g, 'first_sum')).toEqual(frac(1, 1));
    expect(credited(judge(g, 'check', '2/3+1/3 = 1'))).toBe(true);
    expect(judge(g, 'check', '1').kind).toBe('unexplained');
    expect(slip(judge(g, 'check', '2/1+1/2 = 5/2'))).toBe('colours_ratio');
    expect(slip(judge(g, 'check', '1/3+1/3 = 2/3'))).toBe('one_ball_for_colour');
  });
});

describe('tree_from_urn (2024 C Ex3 part 1)', () => {
  // 2 black balls numbered 1 (A, B) among 10; put back only after one of them.
  const args = { marked: 2, others: 8, putBack: 'after_a' };
  const branches = build('tree_from_urn', { ...args, ask: 'branches' });
  const total = build('tree_from_urn', { ...args, ask: 'total' });
  const bayes = build('tree_from_urn', { ...args, ask: 'bayes' });

  it('computes the branches, the paths, p(B) = 49/225 and p(A/B) = 9/49', () => {
    expect(value(branches, 'a')).toEqual(frac(1, 5));
    expect(value(branches, 'f_given_a')).toEqual(frac(1, 5));
    expect(value(branches, 'f_given_na')).toEqual(frac(2, 9));
    expect(value(total, 'a_and_f')).toEqual(frac(1, 25));
    expect(value(total, 'na_and_f')).toEqual(frac(8, 45));
    expect(value(total, 'f')).toEqual(frac(49, 225));
    expect(value(bayes, 'a_given_f')).toEqual(frac(9, 49));
  });

  it('counts the same values on the 10 × 10 draws with the rule', () => {
    expect(countDraws(2, 8, 'after_a')).toEqual({
      aAndB: frac(1, 25),
      b: frac(49, 225),
    });
    // Never put back: the ordinary draw without replacement.
    expect(countDraws(2, 8, 'never').b).toEqual(frac(1, 5));
  });

  it('writes the bac notation with the paper\'s letters', () => {
    expect(node(branches, 'f_given_na').label).toBe('p(B/\\overline{A})');
    expect(node(bayes, 'a_given_f').label).toBe('p(A/B)');
    const ef = build('tree_from_urn', {
      ...args,
      ask: 'total',
      events: ['E', 'F'],
    });
    expect(node(ef, 'na_and_f').label).toBe('p(\\overline{E} \\cap F)');
  });

  it('reads the branches on the urn and names the slips of the rule', () => {
    expect(branches.cards).toEqual(['first', 'after_a', 'after_na', 'tree']);
    expect(credited(judge(branches, 'first', '2/10'))).toBe(true);
    expect(credited(judge(branches, 'after_a', '2/10'))).toBe(true);
    expect(credited(judge(branches, 'after_na', '2/9'))).toBe(true);
    expect(slip(judge(branches, 'after_a', '1/9'))).toBe('removal_assumed');
    expect(slip(judge(branches, 'after_na', '2/10'))).toBe(
      'replacement_assumed',
    );
    expect(slip(judge(branches, 'after_na', '1/9'))).toBe('marked_ball_removed');
    slipsHaveWords(branches);
  });

  it('asks the calculation of each path and of p(B) (« Montrer que »)', () => {
    expect(credited(judge(total, 'a_and_f', '2/10*2/10 = 1/25'))).toBe(true);
    expect(judge(total, 'a_and_f', '1/25').kind).toBe('unexplained');
    expect(credited(judge(total, 'na_and_f', '8/10*2/9 = 8/45'))).toBe(true);
    expect(credited(judge(total, 'f', '1/25+8/45 = 49/225'))).toBe(true);
    expect(slip(judge(total, 'na_and_f', '8/10+2/9 = 46/45'))).toBe(
      'adds_along_path',
    );
    expect(slip(judge(total, 'f', '1/5+2/9 = 19/45'))).toBe(
      'adds_branches_for_total',
    );
    expect(slip(judge(total, 'f', '8/45'))).toBe('one_path_only');
    slipsHaveWords(total);
  });

  it('reads Bayes as p(A ∩ B)/p(B), and names the reversed condition', () => {
    expect(bayes.cards).toEqual(['which', 'formula', 'result']);
    expect(credited(judge(bayes, 'result', '(1/25)/(49/225) = 9/49'))).toBe(true);
    expect(slip(judge(bayes, 'result', '1/25'))).toBe(
      'intersection_for_conditional',
    );
    expect(slip(judge(bayes, 'result', '(49/225)/(1/25) = 49/9'))).toBe(
      'quotient_upside_down',
    );
    // p(B/A) = 1/5: the condition read the other way.
    expect(slip(judge(bayes, 'result', '(1/25)/(1/5) = 1/5'))).toBe(
      'condition_for_reverse',
    );
    slipsHaveWords(bayes);
  });

  it('refuses an urn the rule cannot read', () => {
    expect(() =>
      build('tree_from_urn', { marked: 1, others: 4, putBack: 'never', ask: 'total' }),
    ).toThrow();
    expect(() =>
      build('tree_from_urn', { marked: 2, others: 4, putBack: 'sometimes', ask: 'total' }),
    ).toThrow();
  });
});

// ---------------------------------------------------------------------------
// Piece 2: laws.

const B25 = [-1, -1, 0, 0, 1];

describe('num_law_event (2025 C Ex1 2c, P(X ≤ E(X)) = 1/2)', () => {
  const g = build('num_law_event', {
    balls: B25,
    valueFn: 'sum',
    values: [-2, -1],
    label: 'p(X \\le E(X))',
  });

  it('is the sum of the probabilities of the values of the event', () => {
    expect(g.cards).toEqual(['compare', 'values', 'sum']);
    expect(g.nodes.map(n => n.id)).toEqual(['event']);
    expect(value(g, 'event')).toEqual(frac(1, 2));
    expect(credited(judge(g, 'sum', '1/10+2/5 = 1/2'))).toBe(true);
    expect(credited(judge(g, 'sum', '1/10+4/10 = 5/10 = 1/2'))).toBe(true);
    expect(judge(g, 'sum', '1/2').kind).toBe('unexplained');
  });

  it('names a value taken in, a value left out, the opposite event', () => {
    // 0 ≤ −0,4 (or −0,4 rounded to 0): P(X = 0) added.
    expect(slip(judge(g, 'sum', '1/10+2/5+3/10 = 4/5'))).toBe('law_event_extra_value');
    expect(slip(judge(g, 'sum', '2/5'))).toBe('law_event_missing_value');
    expect(slip(judge(g, 'sum', '3/10+1/5 = 1/2'))).toBe(
      'confuses_event_and_complement',
    );
    slipsHaveWords(g);
  });

  it('refuses a value X never takes', () => {
    expect(() =>
      build('num_law_event', { balls: B25, valueFn: 'sum', values: [2] }),
    ).toThrow();
  });
});

describe('num_conditional (2025 C Ex1 3, P((X = 0)/M) = 1/2)', () => {
  const g = build('num_conditional', {
    balls: B25,
    valueFn: 'sum',
    event: { id: 'value_eq', args: { value: 0 } },
    given: { id: 'all_equal' },
    reuseGiven: true,
    eventName: '(X = 0)',
    givenName: 'M',
  });

  it('reads P(A ∩ B), P(B) again, then the quotient', () => {
    expect(g.cards).toEqual(['inter', 'given', 'quotient']);
    expect(value(g, 'inter')).toEqual(frac(1, 10));
    expect(value(g, 'given')).toEqual(frac(1, 5));
    expect(value(g, 'quotient')).toEqual(frac(1, 2));
    expect(credited(judge(g, 'inter', '1/10'))).toBe(true);
    expect(credited(judge(g, 'given', '2/10'))).toBe(true);
    expect(credited(judge(g, 'quotient', '(1/10)/(2/10) = 1/2'))).toBe(true);
    expect(node(g, 'quotient').label).toBe('p((X = 0)/M)');
  });

  it('names the product, P(A) for P(A ∩ B), the quotient upside down', () => {
    expect(slip(judge(g, 'quotient', '1/10*1/5 = 1/50'))).toBe(
      'multiplies_instead_of_divides',
    );
    expect(slip(judge(g, 'quotient', '(3/10)/(1/5) = 3/2'))).toBe(
      'event_for_intersection',
    );
    expect(slip(judge(g, 'inter', '3/10'))).toBe('event_for_intersection');
    expect(slip(judge(g, 'quotient', '(1/5)/(1/10) = 2'))).toBe(
      'quotient_upside_down',
    );
    slipsHaveWords(g);
  });
});

describe('num_repeat_mean, ask mean (2026 C Ex2 2b, E(X) = 8n/9)', () => {
  const g = build('num_repeat_mean', { p: [8, 9], ask: 'mean' });

  it('has the cards type, p and mean, and the slips of a mean', () => {
    expect(g.cards).toEqual(['type', 'p', 'mean']);
    expect(g.nodes.map(n => n.id)).toEqual(['p_trial', 'mean_n']);
    expect(credited(judge(g, 'p', '8/9'))).toBe(true);
    expect(slip(judge(g, 'p', '1/9'))).toBe('p_of_complement');
    const spec = node(g, 'mean_n').expr!;
    expect(judgeExprLine(spec, [], 'E(X) = 8n/9')).toEqual({
      kind: 'accepted',
      final: true,
      jumped: true,
    });
    expect(judge(g, 'mean', 'n*8/9*1/9')).toMatchObject({
      kind: 'mutation',
      id: 'variance_for_mean',
    });
    slipsHaveWords(g);
  });

  it('keeps the old cards without ask', () => {
    const old = build('num_repeat_mean', { p: [7, 10], target: [5, 1], nMin: 2 });
    expect(old.cards).toEqual(['mean', 'bound', 'smallest']);
  });
});

// ---------------------------------------------------------------------------
// Piece 3: lines in n.

describe('num_repeat_law, k at_least_one (2025 C Ex1 4a, p_n = 1 − (4/5)ⁿ)', () => {
  const g = build('num_repeat_law', { p: [1, 5], k: 'at_least_one' });

  it('has the cards p, opposite (a pick), none and result', () => {
    expect(g.cards).toEqual(['p', 'opposite', 'none', 'result']);
    expect(credited(judge(g, 'p', '1/5'))).toBe(true);
  });

  it('accepts qⁿ then 1 − qⁿ, and names the slips', () => {
    expect(judge(g, 'none', '(4/5)^n').kind).toBe('credit');
    expect(judge(g, 'result', '1-(4/5)^n').kind).toBe('credit');
    expect(slip(judge(g, 'result', '(4/5)^n'))).toBe('forgot_one_minus');
    expect(slip(judge(g, 'result', '1-(1/5)^n'))).toBe('complement_of_all');
    expect(slip(judge(g, 'result', '(1/5)^n'))).toBe('all_instead_of_at_least');
    expect(slip(judge(g, 'result', 'n*1/5'))).toBe('adds_instead_of_multiplies');
    expect(slip(judge(g, 'none', '(1/5)^n'))).toBe('swaps_success_failure');
    slipsHaveWords(g);
  });
});

describe('num_repeat_smallest (2025 C Ex1 4b, n = 21)', () => {
  const g = build('num_repeat_smallest', { p: [1, 5], target: [99, 100], nMin: 2 });
  const ineq = node(g, 'inequation').relation!;
  const solve = node(g, 'solve').relation!;

  it('has the cards, n = 21 from the engine, and lines in n', () => {
    expect(g.cards).toEqual(['inequation', 'flip', 'solve', 'smallest']);
    expect(value(g, 'smallest')).toEqual(frac(21));
    expect(lettersOfNode(node(g, 'solve'))).toBe('n');
    expect(notationOf(node(g, 'solve'))).toEqual({ relations: true });
  });

  it('rewrites the inequation to qⁿ ≤ 1 − c, fraction or decimal', () => {
    expect(judgeRelationLine(ineq, [], '1-(4/5)^n>=99/100 <=> (4/5)^n<=1/100')).toEqual({
      kind: 'accepted',
      final: true,
    });
    expect(judgeRelationLine(ineq, [], '(0,8)^n<=0,01')).toEqual({
      kind: 'accepted',
      final: true,
    });
    expect(judgeRelationLine(ineq, [], '(4/5)^n>=1/100')).toMatchObject({
      kind: 'wrong',
      slip: 'ineq_direction',
    });
  });

  it('solves with ln, the sign turned by ln(4/5) < 0', () => {
    const a1 = 'n*ln(4/5)<=ln(1/100)';
    expect(judgeRelationLine(solve, [], a1)).toEqual({
      kind: 'accepted',
      final: false,
    });
    expect(judgeRelationLine(solve, [], 'nln(0,8)<=ln(0,01)')).toEqual({
      kind: 'accepted',
      final: false,
    });
    expect(
      judgeRelationLine(solve, [a1], 'n>=ln(1/100)/ln(4/5)'),
    ).toEqual({ kind: 'accepted', final: true });
    // On whole numbers, n ≥ 20,6 is the same as n ≥ ln(0,01)/ln(0,8).
    expect(judgeRelationLine(solve, [a1], 'n>=20,6')).toEqual({
      kind: 'accepted',
      final: true,
    });
    // The sign not turned.
    expect(judgeRelationLine(solve, [a1], 'n<=ln(1/100)/ln(4/5)')).toMatchObject({
      kind: 'wrong',
      slip: 'ineq_direction',
    });
    // A bound too low: implied, not equivalent; too high: false somewhere.
    expect(judgeRelationLine(solve, [a1], 'n>=10')).toMatchObject({
      kind: 'wrong',
      slip: 'iff_only_implies',
    });
    expect(judgeRelationLine(solve, [a1], 'n>=30')).toMatchObject({
      kind: 'wrong',
      slip: 'ineq_false_somewhere',
    });
  });

  it('takes the whole number above the bound', () => {
    expect(credited(judge(g, 'smallest', '21'))).toBe(true);
    expect(slip(judge(g, 'smallest', '20'))).toBe('smallest_n_rounds_down');
    slipsHaveWords(g);
  });

  it('gets n, ln and the relations on its pad', () => {
    const rows = padLayers({
      letters: 'n',
      notation: stepNotationOf(g, 'solve'),
    })[0]!.rows;
    expect(rows.flat()).toEqual(
      expect.arrayContaining(['n', 'ln', 'le', 'ge', 'iff']),
    );
  });
});

// ---------------------------------------------------------------------------
// Piece 4: two whole-number letters in one line.

describe('num_repeat_law, k any (2026 C Ex2 2a, P(X = k) in n and k)', () => {
  const g = build('num_repeat_law', { p: [8, 9], k: 'any' });
  const spec = node(g, 'law_any').expr!;

  it('accepts C(n,k) p^k q^(n−k) in every writing', () => {
    expect(judgeExprLine(spec, [], 'P(X=k) = C(n,k)*(8/9)^k*(1/9)^(n-k)')).toMatchObject({
      kind: 'accepted',
      final: true,
    });
    expect(judgeExprLine(spec, [], 'C(n,k)8^k/9^n')).toMatchObject({
      kind: 'accepted',
    });
  });

  it('names the slips of the law', () => {
    expect(judgeExprLine(spec, [], '(8/9)^k*(1/9)^(n-k)')).toMatchObject({
      kind: 'wrong',
      slip: 'forgets_count',
    });
    expect(judgeExprLine(spec, [], 'C(n,k)*(8/9)^k*(1/9)^n')).toMatchObject({
      kind: 'wrong',
      slip: 'failures_power_n',
    });
    expect(judgeExprLine(spec, [], 'C(n,k)*(1/9)^k*(8/9)^(n-k)')).toMatchObject({
      kind: 'wrong',
      slip: 'swaps_success_failure',
    });
    slipsHaveWords(g);
  });

  it('gets k beside n on the pad', () => {
    expect(notationOf(node(g, 'law_any'))).toEqual({ intLetters: ['k'] });
    const rows = padLayers({ letters: 'n', notation: notationOf(node(g, 'law_any')) })[0]!.rows;
    expect(rows.at(-1)).toEqual(['n', 'k', 'pow', 'choose']);
  });
});

describe('num_repeat_rank (2026 C Ex2 3b, P(Y = k) = 8 (1/9)^k)', () => {
  const g = build('num_repeat_rank', { p: [8, 9], goal: '8*(1/9)^k' });
  const spec = node(g, 'rank_k').expr!;

  it('reaches the printed form only after the calculation', () => {
    expect(g.cards).toEqual(['meaning', 'p', 'rank']);
    expect(credited(judge(g, 'p', '8/9'))).toBe(true);
    expect(slip(judge(g, 'p', '1/9'))).toBe('p_of_complement');
    expect(judgeExprLine(spec, [], '(1/9)^(k-1)*8/9 = 8(1/9)^k')).toEqual({
      kind: 'accepted',
      final: true,
      jumped: false,
    });
    expect(judgeExprLine(spec, [], '(1/9)^(k-1)*8/9')).toMatchObject({
      kind: 'accepted',
      final: false,
    });
    expect(judgeExprLine(spec, [], '8*(1/9)^k')).toEqual({
      kind: 'skipped',
      what: 'start',
    });
  });

  it('names the slips of the rank', () => {
    expect(judgeExprLine(spec, [], '(1/9)^k*8/9')).toMatchObject({
      kind: 'wrong',
      slip: 'rank_k_failures',
    });
    expect(judgeExprLine(spec, [], '(1/9)^(k-1)')).toMatchObject({
      kind: 'wrong',
      slip: 'rank_forgets_success',
    });
    slipsHaveWords(g);
  });

  it('refuses a printed form that is not the law', () => {
    expect(() =>
      build('int_lines', {
        letters: [{ name: 'k', min: 1 }],
        cards: ['step1'],
        steps: [
          { card: 'step1', kind: 'line', label: 'P', ref: '(1/9)^(k-1)*8/9', goals: ['8*(1/9)^(k-1)'] },
        ],
      }),
    ).toThrow();
  });
});

describe('int_lines (2024 C Ex3 part 2, in n and m)', () => {
  const letters = [
    { name: 'n', min: 2 },
    { name: 'm', min: 2 },
  ];
  const g = build('int_lines', {
    letters,
    cards: ['step1', 'step2', 'step3', 'step4'],
    steps: [
      {
        card: 'step1',
        kind: 'line',
        label: 'p(E)',
        ref: '(m+2)/(n+m+5)',
        knownWrong: [{ expr: '(m+2)/(n+m)', id: 'indep_sum' }],
      },
      { card: 'step2', kind: 'line', label: 'p(F)', ref: '5/(n+m+5)' },
      {
        card: 'step4',
        kind: 'equiv',
        start: '2/(n+m+5)=(m+2)/(n+m+5)*5/(n+m+5)',
        goals: ['2*n=3*m'],
      },
    ],
  });

  it('reads p(E) and p(F) in n and m', () => {
    const pE = node(g, 'line_step1').expr!;
    expect(judgeExprLine(pE, [], 'p(E) = (m+2)/(n+m+5)')).toMatchObject({
      kind: 'accepted',
      final: true,
    });
    expect(judgeExprLine(pE, [], '(m+2)/(n+m+3)')).toMatchObject({
      kind: 'wrong',
    });
    expect(notationOf(node(g, 'line_step1'))).toEqual({ intLetters: ['m'] });
    expect(g.cards).toEqual(['step1', 'step2', 'step3', 'step4']);
    expect(node(g, 'equiv_step4').role).toBe('result');
  });

  it('shows independence ⇔ 2n = 3m by ⇔ lines on whole numbers', () => {
    const r = node(g, 'equiv_step4').relation!;
    const l1 = '2/(n+m+5)=(m+2)/(n+m+5)*5/(n+m+5) <=> 2(n+m+5)=5(m+2)';
    expect(judgeRelationLine(r, [], l1)).toEqual({
      kind: 'accepted',
      final: false,
    });
    expect(judgeRelationLine(r, [l1], '2n=3m')).toEqual({
      kind: 'accepted',
      final: true,
    });
    expect(judgeRelationLine(r, [l1], '2n=3m+1')).toMatchObject({
      kind: 'wrong',
    });
  });

  it('solves 5k + 5 ≤ 30 in k (2c)', () => {
    const c = build('int_lines', {
      letters: [{ name: 'k', min: 1, max: 20 }],
      cards: ['step1', 'step2'],
      steps: [
        { card: 'step2', kind: 'equiv', start: '5*k+5<=30', goals: ['k<=5'] },
      ],
    });
    const r = node(c, 'equiv_step2').relation!;
    expect(judgeRelationLine(r, [], '5k<=25 <=> k<=5')).toEqual({
      kind: 'accepted',
      final: true,
    });
    expect(judgeRelationLine(r, [], 'k<5')).toMatchObject({
      kind: 'wrong',
      slip: 'ineq_strict',
    });
    expect(judgeRelationLine(r, [], 'k>=5')).toMatchObject({ kind: 'wrong' });
  });

  it('refuses content whose lines do not hold', () => {
    expect(() =>
      build('int_lines', {
        letters,
        cards: ['step1'],
        steps: [{ card: 'step1', kind: 'equiv', start: '2*n=3*m', goals: ['n=m'] }],
      }),
    ).toThrow();
    expect(() =>
      build('int_lines', {
        letters,
        cards: ['step1'],
        steps: [
          {
            card: 'step1',
            kind: 'line',
            label: 'p',
            ref: '5/(n+m+5)',
            knownWrong: [{ expr: '10/(2n+2m+10)', id: 'x' }],
          },
        ],
      }),
    ).toThrow();
  });
});

// Pack 0 (docs/content/MISSING_PIECES.md 0.12): relative integers, and ⇔
// chains with a double inequality, on the grid.

describe('int_lines on relative integers and double inequalities (Pack 0)', () => {
  it('runs the grid of a negative min from min to min + 10, or to its max', () => {
    expect(gridOf([{ name: 'k', min: -5 }]).map(p => p.k)).toEqual([
      -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5,
    ]);
    expect(gridOf([{ name: 'n', min: -8, max: 3 }]).map(p => p.n)).toHaveLength(12);
  });

  it('1s-eq-1 q4e: n relative, −2 ≤ n ≤ −3/2 ⇔ n = −2', () => {
    const g = build('int_lines', {
      letters: [{ name: 'n', min: -5 }],
      cards: ['step1', 'step2', 'step3'],
      steps: [{ card: 'step3', kind: 'equiv', start: '-2<=n<=-3/2', goals: ['n=-2'] }],
    });
    const r = node(g, 'equiv_step3').relation!;
    expect(judgeRelationLine(r, [], 'n=-2')).toEqual({ kind: 'accepted', final: true });
    expect(judgeRelationLine(r, [], 'n=-1')).toMatchObject({ kind: 'wrong' });
    expect(judgeRelationLine(r, [], '-2<=n<=-1')).toMatchObject({ kind: 'wrong' });
  });

  it('4s-ea-arith-3 q2: k ∈ ℤ, 0 < 3 + 12k < 50 ⇔ 0 ≤ k ≤ 3', () => {
    const g = build('int_lines', {
      letters: [{ name: 'k', min: -5 }],
      cards: ['step1', 'step2', 'step3'],
      steps: [{ card: 'step2', kind: 'equiv', start: '0<3+12*k<50', goals: ['0<=k<=3'] }],
    });
    const r = node(g, 'equiv_step2').relation!;
    const l1 = '0<3+12k<50 <=> -3<12k<47';
    expect(judgeRelationLine(r, [], l1)).toEqual({ kind: 'accepted', final: false });
    expect(judgeRelationLine(r, [l1], '-3/12<k<47/12')).toEqual({
      kind: 'accepted',
      final: false,
    });
    expect(judgeRelationLine(r, [l1, '-3/12<k<47/12'], '0<=k<=3')).toEqual({
      kind: 'accepted',
      final: true,
    });
    // k ≥ 1 forgets k = 0: false at a point of the grid.
    expect(judgeRelationLine(r, [l1], '1<=k<=3')).toMatchObject({ kind: 'wrong' });
    expect(judgeRelationLine(r, [], '0<=k<=4')).toMatchObject({ kind: 'wrong' });
    // Content whose goal is wrong does not load.
    expect(() =>
      build('int_lines', {
        letters: [{ name: 'k', min: -5 }],
        cards: ['step1', 'step2'],
        steps: [{ card: 'step2', kind: 'equiv', start: '0<3+12*k<50', goals: ['1<=k<=3'] }],
      }),
    ).toThrow();
  });

  it('4s-ea-arith-4 q3: 250 ≤ 47 + 88k ≤ 350 ⇔ k = 3 (k ≥ 0)', () => {
    const g = build('int_lines', {
      letters: [{ name: 'k', min: 0 }],
      cards: ['step1', 'step2', 'step3'],
      steps: [{ card: 'step3', kind: 'equiv', start: '250<=47+88*k<=350', goals: ['k=3'] }],
    });
    const r = node(g, 'equiv_step3').relation!;
    const l1 = '250<=47+88k<=350 <=> 203<=88k<=303';
    expect(judgeRelationLine(r, [], l1)).toEqual({ kind: 'accepted', final: false });
    expect(judgeRelationLine(r, [l1], '203/88<=k<=303/88 <=> k=3')).toEqual({
      kind: 'accepted',
      final: true,
    });
    expect(judgeRelationLine(r, [l1], 'k=2')).toMatchObject({ kind: 'wrong' });
  });
});

// Every D126 ask, as content would use it: a method step with one plan card
// per card key of the graph, read by the schema (at least 3 cards, at most 5)
// and expanded by the loader (each key is the template's, the graph builds).

describe('every D126 ask passes the schema and the expander', () => {
  const asks: [string, string, Record<string, unknown>][] = [
    ['draw_tree first', 'draw_tree', { ask: 'first', value: 0, reds: 2, blacks: 1, replacement: true, event: 'B' }],
    ['tree_from_urn branches', 'tree_from_urn', { marked: 2, others: 8, putBack: 'after_a', ask: 'branches' }],
    ['tree_from_urn total', 'tree_from_urn', { marked: 2, others: 8, putBack: 'after_a', ask: 'total' }],
    ['tree_from_urn bayes', 'tree_from_urn', { marked: 2, others: 8, putBack: 'after_a', ask: 'bayes' }],
    ['num_law_event', 'num_law_event', { balls: B25, valueFn: 'sum', values: [-2, -1] }],
    [
      'num_conditional',
      'num_conditional',
      {
        balls: B25,
        valueFn: 'sum',
        event: { id: 'value_eq', args: { value: 0 } },
        given: { id: 'all_equal' },
        reuseGiven: true,
      },
    ],
    ['num_repeat_mean mean', 'num_repeat_mean', { p: [8, 9], ask: 'mean' }],
    ['num_repeat_law at_least_one', 'num_repeat_law', { p: [1, 5], k: 'at_least_one' }],
    ['num_repeat_law any', 'num_repeat_law', { p: [8, 9], k: 'any' }],
    ['num_repeat_rank', 'num_repeat_rank', { p: [8, 9], goal: '8*(1/9)^k' }],
    ['num_repeat_smallest', 'num_repeat_smallest', { p: [1, 5], target: [99, 100], nMin: 2 }],
    [
      'int_lines',
      'int_lines',
      {
        letters: [
          { name: 'n', min: 1 },
          { name: 'm', min: 2 },
        ],
        cards: ['step1', 'step2', 'step3', 'step4'],
        steps: [
          { card: 'step1', kind: 'line', label: 'p(E)', ref: '(m+2)/(n+m+5)' },
          { card: 'step2', kind: 'line', label: 'p(F)', ref: '5/(n+m+5)' },
          {
            card: 'step4',
            kind: 'equiv',
            start: '2/(n+m+5)=(m+2)/(n+m+5)*5/(n+m+5)',
            goals: ['2*n=3*m'],
          },
        ],
      },
    ],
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
    expect(parsed.success ? [] : parsed.error.issues.map(i => `${i.path.join('.')}: ${i.message}`)).toEqual([]);
    expect(expandMethodSteps(parsed.data!).errors).toEqual([]);
  });
});
