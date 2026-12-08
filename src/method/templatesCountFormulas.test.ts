/**
 * The counting templates of docs/exercises/3S-SE-DENOMBREMENT-EX1.md (the
 * formulas of the chapter), question by question: the cards in route order
 * and the node values, the engine call of each line card (the same number
 * computed again), the plan's lines accepted by the board (`evaluateLine`,
 * nothing credited yet), every row of the «Known wrong values» table named,
 * the traps, and the coincidences of these numbers. The plan's numbers were
 * computed by the engine (2026-11-20); they are checked again here.
 */
import { runEngineCall } from '../engine/calls';
import ar from '../i18n/ar-TN.json';
import fr from '../i18n/fr.json';
import { ratToString, sameRat } from '../engine/rationalFormat';
import type { Fraction } from '../engine/rational';
import { evaluateLine, type LineOutcome } from './frame';
import type { Graph } from './graph';
import { mutationLibrary } from './library';
import { mutationsFor, type MutationTable } from './mutations';
import { buildGraphFor, templateOf, type Args } from './templates';
import { COUNT_FORMULA_TEMPLATE_IDS } from './templatesCountFormulas';

type Value = number | [number, number];
const ratOf = (v: Value): Fraction => (typeof v === 'number' ? [v, 1] : v);

interface Question {
  id: string;
  template: string;
  args: Args;
  cards: string[];
  /** Main nodes with a value (a step written with a letter has none), by node id. */
  values: Record<string, number>;
  /** Steps written with a letter: node id and its variable. */
  exprs?: Record<string, 'n' | 'x'>;
  /** The plan's lines: card, what he writes, the node it settles. */
  lines: [card: string, line: string, node: string][];
  /** Known wrong values: card, line, slip named, its value (null for a line with a letter). */
  slips: [card: string, line: string, slip: string, value: Value | null][];
  /** Right values by a wrong road: card, line, the trap named. */
  traps?: [card: string, line: string, slip: string][];
}

const QUESTIONS: Question[] = [
  {
    id: 'dn1q1a',
    template: 'set_union',
    args: { ask: 'cards', n: 60, d1: 4, d2: 6 },
    cards: ['mult_a', 'mult_b', 'mult_both'],
    values: { mult_a: 15, mult_b: 10, mult_both: 5 },
    lines: [
      ['mult_a', '60 ÷ 4 = 15', 'mult_a'],
      ['mult_a', '15', 'mult_a'],
      ['mult_b', '60 ÷ 6 = 10', 'mult_b'],
      ['mult_both', '60 ÷ 12 = 5', 'mult_both'],
    ],
    // Not a row of the plan: « multiple of 4 and 6 » read as « of 24 ».
    slips: [
      ['mult_both', '60 ÷ 24 = 2,5', 'lcm_as_product', [5, 2]],
      ['mult_both', '2', 'lcm_as_product', 2],
    ],
  },
  {
    id: 'dn1q1b',
    template: 'set_union',
    args: { ask: 'union', n: 60, d1: 4, d2: 6 },
    cards: ['formula', 'twice', 'union'],
    values: { union: 20 },
    lines: [
      ['union', '15 + 10 − 5 = 20', 'union'],
      ['union', '60 ÷ 4 + 60 ÷ 6 − 60 ÷ 12 = 20', 'union'],
    ],
    slips: [['union', '15 + 10 = 25', 'intersection_not_removed', 25]],
  },
  {
    id: 'dn1q1c',
    template: 'set_union',
    args: { ask: 'neither', n: 60, d1: 4, d2: 6 },
    cards: ['opposite', 'union', 'neither'],
    values: { union: 20, neither: 40 },
    lines: [
      ['union', '20', 'union'],
      ['union', '15 + 10 − 5 = 20', 'union'],
      ['neither', '60 − 20 = 40', 'neither'],
      ['neither', '60 − 15 − 10 + 5 = 40', 'neither'],
    ],
    slips: [
      ['neither', '60 − 15 − 10 = 35', 'common_removed_twice', 35],
      ['neither', '15 + 10 − 5 = 20', 'forgot_to_subtract', 20],
      ['neither', '20', 'forgot_to_subtract', 20],
    ],
  },
  {
    id: 'dn1q2a',
    template: 'count_formula',
    args: { fact: 6, n: 7, p: 3 },
    cards: ['factorial', 'arrangement', 'combination', 'check'],
    values: { factorial: 720, arrangement: 210, combination: 35, check: 210 },
    lines: [
      ['factorial', '6! = 720', 'factorial'],
      ['factorial', '6 × 5 × 4 × 3 × 2 × 1 = 720', 'factorial'],
      ['arrangement', 'A(7,3) = 7 × 6 × 5 = 210', 'arrangement'],
      ['combination', 'C(7,3) = 210 ÷ 6 = 35', 'combination'],
      ['combination', 'C(7,3) = A(7,3) ÷ 3! = 35', 'combination'],
      ['check', '3! × C(7,3) = 6 × 35 = 210', 'check'],
    ],
    slips: [
      ['arrangement', '7 × 6 × 5 × 4 = 840', 'extra_factor', 840],
      ['factorial', '1 + 2 + 3 + 4 + 5 + 6 = 21', 'factorial_as_sum', 21],
      // « 210 for C(7,3) »: right on the cards arrangement and check, a slip on combination.
      ['combination', 'A(7,3) = 210', 'drop_division', 210],
      ['combination', '7 × 6 × 5 = 210', 'drop_division', 210],
      ['arrangement', 'C(7,3) = 35', 'order_ignored', 35],
    ],
  },
  {
    id: 'dn1q2b',
    template: 'count_simplify',
    args: { shift: 2 },
    cards: ['definition', 'expand', 'simplify'],
    values: {},
    exprs: { simplify: 'n' },
    lines: [
      ['simplify', '(n+2)!/n! = (n+2)(n+1)n!/n! = (n+1)(n+2)', 'simplify'],
      ['simplify', '(n+2)!/n! = n^2 + 3n + 2', 'simplify'],
      ['simplify', '(n+1)(n+2)', 'simplify'],
    ],
    slips: [
      ['simplify', '2', 'factorial_quotient_as_difference', null],
      ['simplify', '(n+2)/n', 'factorial_cancelled', null],
      ['simplify', 'n+2', 'factorial_one_factor', null],
    ],
  },
  {
    id: 'dn1q2c',
    template: 'choose_solve',
    args: { k: 2, value: 45 },
    cards: ['formula', 'table', 'check'],
    values: { check: 45 },
    exprs: { formula: 'n' },
    lines: [
      ['formula', 'C(n,2) = n(n-1)/2', 'formula'],
      ['check', 'C(10,2) = 10 × 9 ÷ 2 = 45', 'check'],
    ],
    slips: [
      ['check', 'C(9,2) = 36', 'table_neighbour', 36],
      ['formula', 'n(n-1)', 'drop_division', null],
    ],
  },
  {
    id: 'dn1q3a',
    template: 'pascal_step',
    args: { n: 10, p: 4 },
    cards: ['left', 'right', 'pascal'],
    values: { left: 84, right: 126, pascal: 210 },
    lines: [
      ['left', 'C(9,3) = 84', 'left'],
      ['right', 'C(9,4) = 126', 'right'],
      ['pascal', 'C(10,4) = C(9,3) + C(9,4) = 84 + 126 = 210', 'pascal'],
      ['pascal', '84 + 126 = 210', 'pascal'],
    ],
    slips: [['pascal', 'C(9,4) + C(9,5) = 252', 'pascal_wrong_p', 252]],
    traps: [['pascal', 'C(10,4) = 210', 'pascal_not_used']],
  },
  {
    id: 'dn1q3b',
    template: 'choose_symmetry',
    args: { n: 10, p: 6 },
    cards: ['keep', 'rule', 'symmetric'],
    values: { symmetric: 210 },
    lines: [
      ['symmetric', 'C(10,6) = C(10,4) = 210', 'symmetric'],
      ['symmetric', 'C(10,6) = 210', 'symmetric'],
    ],
    slips: [],
  },
  {
    id: 'dn1q4a',
    template: 'binomial_expand',
    args: { a: 1, b: 2, n: 4 },
    cards: ['formula', 'row', 'expand'],
    values: {},
    exprs: { expand: 'x' },
    lines: [
      ['expand', '(x+2)^4 = x^4 + 8x^3 + 24x^2 + 32x + 16', 'expand'],
      ['expand', 'x^4 + 8x^3 + 24x^2 + 32x + 16', 'expand'],
      ['expand', '16 + 32x + 24x^2 + 8x^3 + x^4', 'expand'],
      [
        'expand',
        '(x+2)^4 = C(4,4)x^4 + C(4,3)x^3×2 + C(4,2)x^2×2^2 + C(4,1)x×2^3 + C(4,0)×2^4 = x^4 + 8x^3 + 24x^2 + 32x + 16',
        'expand',
      ],
    ],
    slips: [
      [
        'expand',
        'x^4 + 4x^3 + 6x^2 + 4x + 16',
        'binomial_powers_forgotten',
        null,
      ],
      [
        'expand',
        'x^4 + 2x^3 + 4x^2 + 8x + 16',
        'binomial_coefficients_forgotten',
        null,
      ],
      ['expand', 'x^4 + 16', 'power_of_sum_as_sum', null],
    ],
  },
  {
    id: 'dn1q4b',
    template: 'binomial_coefficient',
    args: { a: 2, b: -1, n: 6, k: 3 },
    cards: ['ab', 'term', 'coef'],
    values: { coef: -160 },
    lines: [
      ['coef', 'C(6,3) × 2^3 × (−1)^3 = −160', 'coef'],
      ['coef', '20 × 8 × (−1) = −160', 'coef'],
    ],
    slips: [
      ['coef', 'C(6,3) × 2^3 = 160', 'sign_forgotten', 160],
      ['coef', 'C(6,3) = 20', 'inner_coefficient_forgotten', 20],
      ['coef', 'C(6,3) × 2 = 40', 'inner_power_forgotten', 40],
    ],
  },
  {
    id: 'dn1q4c',
    template: 'binomial_identity',
    args: { ask: 'proof', b: 2 },
    cards: ['recognise', 'ab', 'ones'],
    values: {},
    lines: [],
    slips: [],
  },
  {
    id: 'dn1q4d',
    template: 'binomial_identity',
    args: { ask: 'value', b: 2, n: 5 },
    cards: ['recall', 'power', 'terms'],
    values: { power: 243, terms: 243 },
    lines: [
      ['power', '3^5 = 243', 'power'],
      ['power', '(1+2)^5 = 3^5 = 243', 'power'],
      ['terms', '1 + 10 + 40 + 80 + 80 + 32 = 243', 'terms'],
      [
        'terms',
        'C(5,0) + 2C(5,1) + 4C(5,2) + 8C(5,3) + 16C(5,4) + 32C(5,5) = 243',
        'terms',
      ],
    ],
    slips: [['power', '2^5 = 32', 'b_taken_as_one', 32]],
    traps: [['terms', '3^5 = 243', 'terms_not_computed']],
  },
  // Pack 0 (docs/content/MISSING_PIECES.md 0.13): Vandermonde, 3s-discret-den-4 B3, B4.
  {
    id: 'den4B3',
    template: 'binomial_identity',
    args: { ask: 'proof', kind: 'vandermonde' },
    cards: ['all_groups', 'by_k', 'add_cases'],
    values: {},
    lines: [],
    slips: [],
  },
  {
    id: 'den4B4',
    template: 'binomial_identity',
    args: { ask: 'value', kind: 'vandermonde', n: 4 },
    cards: ['recall', 'central', 'terms'],
    values: { central: 70, terms: 70 },
    lines: [
      ['central', 'C(8,4) = 70', 'central'],
      ['central', '(8 × 7 × 6 × 5)/(4 × 3 × 2 × 1) = 70', 'central'],
      ['terms', '1 + 16 + 36 + 16 + 1 = 70', 'terms'],
      ['terms', '1^2 + 4^2 + 6^2 + 4^2 + 1^2 = 70', 'terms'],
      [
        'terms',
        'C(4,0)^2 + C(4,1)^2 + C(4,2)^2 + C(4,3)^2 + C(4,4)^2 = 70',
        'terms',
      ],
    ],
    slips: [['central', '8 × 7 × 6 × 5 = 1680', 'drop_division', 1680]],
    traps: [['terms', 'C(8,4) = 70', 'terms_not_computed']],
  },
  {
    id: 'dn1q5a',
    template: 'parts_count',
    args: { ask: 'all', n: 6 },
    cards: ['by_size', 'sum', 'parts'],
    values: { parts: 64 },
    lines: [
      ['parts', '2^6 = 64', 'parts'],
      ['parts', '(1+1)^6 = 2^6 = 64', 'parts'],
      ['parts', '1 + 6 + 15 + 20 + 15 + 6 + 1 = 64', 'parts'],
    ],
    slips: [
      ['parts', '6^2 = 36', 'base_exponent_swapped', 36],
      ['parts', '2 × 6 = 12', 'adds_stages', 12],
    ],
  },
  {
    id: 'dn1q5b',
    template: 'parts_count',
    args: { ask: 'size', n: 6, size: 2 },
    cards: ['exactly', 'fewer', 'at_least'],
    values: { exactly: 15, fewer: 7, at_least: 57 },
    lines: [
      ['exactly', 'C(6,2) = 15', 'exactly'],
      ['fewer', '1 + 6 = 7', 'fewer'],
      ['fewer', 'C(6,0) + C(6,1) = 7', 'fewer'],
      ['at_least', '64 − 1 − 6 = 57', 'at_least'],
      ['at_least', '64 − 7 = 57', 'at_least'],
    ],
    slips: [
      ['at_least', '64 − 6 = 58', 'empty_part_forgotten', 58],
      ['at_least', '64 − 15 = 49', 'removed_wrong_parts', 49],
      ['at_least', 'C(6,2) = 15', 'exactly_instead_of_at_least', 15],
      ['fewer', '6', 'empty_part_forgotten', 6],
    ],
  },
];

const graphOf = (q: Pick<Question, 'template' | 'args'>): Graph =>
  buildGraphFor({ template: q.template, args: q.args }, { inputs: {} });

function judge(
  g: Graph,
  t: MutationTable,
  card: string,
  line: string,
  credited: readonly string[] = [],
  accepted: readonly string[] = [],
): LineOutcome {
  return evaluateLine({
    raw: line,
    graph: g,
    table: t,
    card,
    credited: new Set(credited),
    accepted,
  }).outcome;
}

const LIBRARY = new Set((mutationLibrary() as { id: string }[]).map(m => m.id));

describe.each(QUESTIONS)('$id ($template)', q => {
  const g = graphOf(q);
  const t = mutationsFor(g);

  it('has the plan cards in route order, the engine values, and the counting keys', () => {
    expect(g.cards).toEqual(q.cards);
    for (const c of q.cards) {
      expect(templateOf(q.template)!.cardKeys).toContain(c);
    }
    expect(q.cards.length).toBeGreaterThanOrEqual(3);
    const mains = Object.fromEntries(
      g.nodes
        .filter(n => n.main && !n.expr)
        .map(n => [n.id, ratToString(n.value)]),
    );
    expect(mains).toEqual(
      Object.fromEntries(
        Object.entries(q.values).map(([k, v]) => [k, ratToString([v, 1])]),
      ),
    );
    expect(
      Object.fromEntries(
        g.nodes.filter(n => n.expr).map(n => [n.id, n.expr!.variable]),
      ),
    ).toEqual(q.exprs ?? {});
    expect(g.countingKeys).toBe(true);
    expect(g.powers).toBe(true);
  });

  it('each line card with a value has an engine call that gives it again', () => {
    for (const card of new Set(q.lines.map(([c]) => c))) {
      const main = g.nodes.find(n => n.planCard === card && n.main)!;
      const call = templateOf(q.template)!.call?.(card, q.args, { inputs: {} });
      if (main.expr) {
        expect(call ?? null).toBeNull();
        continue;
      }
      expect(call).not.toBeNull();
      const r = runEngineCall(call!, {});
      expect(r.ok && sameRat(r.value, main.value)).toBe(true);
    }
  });

  if (q.lines.length > 0) {
    it.each(q.lines)('on %s, «%s» settles %s', (card, line, node) => {
      expect(judge(g, t, card, line)).toMatchObject({
        kind: 'credit',
        node: { id: node },
        completes: true,
      });
    });
  }

  if (q.slips.length > 0) {
    it.each(q.slips)(
      'on %s, «%s» is the slip %s (%s)',
      (card, line, slip, value) => {
        expect(judge(g, t, card, line)).toMatchObject({
          kind: 'mutation',
          id: slip,
        });
        if (value !== null) {
          const named = t.kept.filter(c => c.id === slip);
          expect(named.some(c => sameRat(c.value, ratOf(value)))).toBe(true);
        }
      },
    );
  }

  if (q.traps) {
    it.each(q.traps)(
      'on %s, «%s» is the right value by a wrong road: the trap %s',
      (card, line, slip) => {
        expect(judge(g, t, card, line)).toMatchObject({
          kind: 'mutation',
          id: slip,
          strength: 'confirmed',
        });
      },
    );
  }

  it('names only slips of the shared library, never one right on its own card, never two at one value', () => {
    const known = [
      ...t.kept,
      ...(t.traps ?? []),
      ...g.nodes.flatMap(n =>
        (n.expr?.knownWrong ?? []).map(w => ({ id: w.id })),
      ),
    ];
    for (const c of known) {
      expect({ id: c.id, known: LIBRARY.has(`mut.${c.id}`) }).toEqual({
        id: c.id,
        known: true,
      });
    }
    for (const c of t.kept) {
      const card = g.nodes.find(n => n.id === c.nodeId)!.planCard;
      const rightHere = g.nodes.filter(
        n => n.planCard === card && !n.expr && sameRat(n.value, c.value),
      );
      expect({ slip: c.id, rightHere: rightHere.map(n => n.id) }).toEqual({
        slip: c.id,
        rightHere: [],
      });
    }
    expect(t.ambiguous).toEqual([]);
    expect(t.dropped.filter(d => d.why === 'not_a_number')).toEqual([]);
  });
});

describe('coincidences of these numbers (the guard: a wrong value equal to a right value)', () => {
  const byId = (id: string) => QUESTIONS.find(q => q.id === id)!;

  it('2a: « 210 for C(7,3) » equals A(7,3) and 3!·C(7,3), right on other cards: credited there, the slip on combination', () => {
    const g = graphOf(byId('dn1q2a'));
    const t = mutationsFor(g);
    expect(judge(g, t, 'arrangement', 'A(7,3) = 210')).toMatchObject({
      kind: 'credit',
      node: { id: 'arrangement' },
    });
    expect(judge(g, t, 'check', '3! × 35 = 210')).toMatchObject({
      kind: 'credit',
      node: { id: 'check' },
    });
    expect(
      t.kept.some(
        c =>
          c.id === 'drop_division' &&
          c.nodeId === 'combination' &&
          sameRat(c.value, [210, 1]),
      ),
    ).toBe(true);
    // A bare 210 on combination says nothing of the road: the guard keeps
    // the slip only where its value is not right (here it is the slip, by its value).
    expect(judge(g, t, 'combination', '210')).toMatchObject({
      kind: 'mutation',
      id: 'drop_division',
    });
  });

  it('1c: the union (20) is right on its own card and the slip « forgot to subtract » on « neither »', () => {
    const g = graphOf(byId('dn1q1c'));
    const t = mutationsFor(g);
    expect(judge(g, t, 'union', '15 + 10 − 5 = 20')).toMatchObject({
      kind: 'credit',
      node: { id: 'union' },
    });
    expect(judge(g, t, 'neither', '15 + 10 − 5 = 20', ['union'])).toMatchObject(
      { kind: 'mutation', id: 'forgot_to_subtract' },
    );
  });

  it('1a: with 4 and 6 sharing a factor, 4 × 6 is not the lcm; with coprime numbers that slip is dropped (it would be right)', () => {
    const shared = mutationsFor(graphOf(byId('dn1q1a')));
    expect(shared.kept.some(c => c.id === 'lcm_as_product')).toBe(true);
    const coprime = graphOf({
      template: 'set_union',
      args: { n: 60, d1: 4, d2: 5 },
    });
    // The guard of the template drops it before the table is made.
    expect(
      coprime.nodes.flatMap(n => coprime.mutate!(n)).map(r => r.id),
    ).not.toContain('lcm_as_product');
    expect(
      mutationsFor(coprime).kept.some(c => c.id === 'lcm_as_product'),
    ).toBe(false);
  });

  it('2c: the neighbours in the table win over the urn slips of the same value (C(9,2) = 36, C(11,2) = 55)', () => {
    const t = mutationsFor(graphOf(byId('dn1q2c')));
    const at = (v: number) =>
      t.kept
        .filter(c => c.nodeId === 'check' && sameRat(c.value, [v, 1]))
        .map(c => c.id);
    expect(at(36)).toEqual(['table_neighbour']);
    expect(at(55)).toEqual(['table_neighbour']);
  });

  it('4b: (−1)^3 makes the sign the only difference between the coefficient and 160', () => {
    const t = mutationsFor(graphOf(byId('dn1q4b')));
    expect(
      t.kept
        .filter(c => c.id === 'sign_forgotten')
        .map(c => ratToString(c.value)),
    ).toEqual(['160']);
    // With b > 0 the sign cannot be forgotten: the slip equals the right value and is dropped.
    const plus = mutationsFor(
      graphOf({
        template: 'binomial_coefficient',
        args: { a: 2, b: 1, n: 6, k: 3 },
      }),
    );
    expect(plus.kept.some(c => c.id === 'sign_forgotten')).toBe(false);
  });

  it('4c: the sum at n = 5 is 3^5 term by term; a card « a = 2, b = 1 » would hold too (the sum read backwards), so it cannot be a false count_claim card', () => {
    const g = graphOf(byId('dn1q4c'));
    expect(g.nodes).toEqual([]);
    const sum = [0, 1, 2, 3, 4, 5].reduce((s, k) => {
      const r = runEngineCall(
        { fn: 'countExpr', args: { expr: `2^${k}*C(5,${k})` } },
        {},
      );
      return s + (r.ok ? r.value[0] : NaN);
    }, 0);
    expect(ratToString(g.vars!.b!)).toBe(String(sum));
    const power = (b: number, a: number) =>
      runEngineCall({ fn: 'countExpr', args: { expr: `(${a}+${b})^5` } }, {});
    expect(power(2, 1)).toEqual({ ok: true, value: [sum, 1] });
    expect(power(1, 2)).toEqual({ ok: true, value: [sum, 1] });
    expect(power(1, 1)).not.toEqual({ ok: true, value: [sum, 1] });
  });

  it('5b: « exactly 2 » (15) is right on its own card and the slip on « at least »', () => {
    const g = graphOf(byId('dn1q5b'));
    const t = mutationsFor(g);
    expect(judge(g, t, 'exactly', 'C(6,2) = 15')).toMatchObject({
      kind: 'credit',
    });
    expect(judge(g, t, 'at_least', 'C(6,2) = 15', ['exactly'])).toMatchObject({
      kind: 'mutation',
      id: 'exactly_instead_of_at_least',
    });
  });
});

describe('steps on the way, and lines that are not the end', () => {
  const byId = (id: string) => QUESTIONS.find(q => q.id === id)!;

  it('1b: the counts of 1a written again on the union card are steps', () => {
    const g = graphOf(byId('dn1q1b'));
    expect(judge(g, mutationsFor(g), 'union', '60 ÷ 4 = 15')).toMatchObject({
      kind: 'support',
      node: { id: 'mult_a' },
    });
  });

  it('2b: the question written back, or a side still holding « ! », is a step, not the end', () => {
    const g = graphOf(byId('dn1q2b'));
    const t = mutationsFor(g);
    expect(judge(g, t, 'simplify', '(n+2)!/n!')).toMatchObject({
      kind: 'support',
    });
    expect(
      judge(g, t, 'simplify', '(n+2)!/n! = (n+2)(n+1)n!/n!'),
    ).toMatchObject({ kind: 'support' });
    // The next line starts from his last side.
    expect(
      judge(
        g,
        t,
        'simplify',
        '(n+1)(n+2)',
        [],
        ['(n+2)!/n! = (n+2)(n+1)n!/n!'],
      ),
    ).toMatchObject({ kind: 'credit', node: { id: 'simplify' } });
  });

  it('2c: C(n,2) written back is a step; n!/(2!(n-2)!) too; the formula without C ends it', () => {
    const g = graphOf(byId('dn1q2c'));
    const t = mutationsFor(g);
    expect(judge(g, t, 'formula', 'C(n,2)')).toMatchObject({ kind: 'support' });
    expect(judge(g, t, 'formula', 'C(n,2) = n!/(2!(n-2)!)')).toMatchObject({
      kind: 'support',
    });
  });

  it('4a: the terms written with their coefficients and powers is a step; the expanded form ends it', () => {
    const g = graphOf(byId('dn1q4a'));
    expect(
      judge(
        g,
        mutationsFor(g),
        'expand',
        '(x+2)^4 = x^4 + 4x^3×2 + 6x^2×4 + 4x×8 + 16',
      ),
    ).toMatchObject({ kind: 'support' });
  });

  it('4d: each term on its own line is a step of the check; the value alone asks for the calculation', () => {
    const g = graphOf(byId('dn1q4d'));
    const t = mutationsFor(g);
    expect(judge(g, t, 'terms', '2 × C(5,1) = 10')).toMatchObject({
      kind: 'support',
      node: { id: 'term1' },
    });
    expect(judge(g, t, 'power', '243')).toMatchObject({
      kind: 'unexplained',
      node: { id: 'power' },
    });
    expect(judge(g, t, 'terms', '243')).toMatchObject({
      kind: 'unexplained',
      node: { id: 'terms' },
    });
  });

  it('5b: 2^6 of 5a written on the « at least » card is a step', () => {
    const g = graphOf(byId('dn1q5b'));
    expect(judge(g, mutationsFor(g), 'at_least', '2^6 = 64')).toMatchObject({
      kind: 'support',
      node: { id: 'parts' },
    });
  });
});

describe('what each node counts is named in counting words', () => {
  it('every node of every question gets a countNode key that the French and the derja files hold', () => {
    for (const q of QUESTIONS) {
      for (const n of graphOf(q).nodes) {
        const key = n.nameKey!.replace(/^countNode\./, '');
        expect({ q: q.id, key, fr: key in fr.method.countNode }).toEqual({
          q: q.id,
          key,
          fr: true,
        });
        expect({ q: q.id, key, ar: key in ar.method.countNode }).toEqual({
          q: q.id,
          key,
          ar: true,
        });
      }
    }
  });
});

describe('the templates refuse what they cannot count', () => {
  it.each([
    ['set_union', { n: 60, d1: 4, d2: 4 }, /different/],
    ['set_union', { n: 60, d1: 4, d2: 6, ask: 'both' }, /ask/],
    ['count_formula', { fact: 6, n: 3, p: 7 }, /p < n/],
    ['count_simplify', { shift: 9 }, /shift/],
    ['choose_solve', { k: 2, value: 44 }, /no whole n/],
    ['pascal_step', { n: 4, p: 4 }, /p < n/],
    ['binomial_expand', { a: 1, b: 0, n: 4 }, /other than 0/],
    ['binomial_coefficient', { a: 2, b: -1, n: 6, k: 7 }, /no x\^7/],
    ['parts_count', { ask: 'size', n: 6, size: 7 }, /size/],
  ])('%s %j', (template, args, why) => {
    expect(() => graphOf({ template, args })).toThrow(why);
  });

  it('every template is registered', () => {
    for (const id of COUNT_FORMULA_TEMPLATE_IDS) {
      expect(templateOf(id)?.id).toBe(id);
    }
  });
});

describe('binomial_identity, the Vandermonde case (Pack 0)', () => {
  it('checks the proof on one n, and refuses b or a big n', () => {
    const g = graphOf({
      template: 'binomial_identity',
      args: { ask: 'proof', kind: 'vandermonde', checkN: 5 },
    });
    expect(g.vars).toEqual({ b: [252, 1], n: [5, 1] });
    expect(() =>
      graphOf({ template: 'binomial_identity', args: { ask: 'value', kind: 'vandermonde', n: 4, b: 2 } }),
    ).toThrow();
    expect(() =>
      graphOf({ template: 'binomial_identity', args: { ask: 'value', kind: 'vandermonde', n: 11 } }),
    ).toThrow();
    expect(() =>
      graphOf({ template: 'binomial_identity', args: { ask: 'value', kind: 'pascal', n: 4 } }),
    ).toThrow();
  });

  it('a square written on its own line is a step of terms', () => {
    const g = graphOf({
      template: 'binomial_identity',
      args: { ask: 'value', kind: 'vandermonde', n: 4 },
    });
    expect(judge(g, mutationsFor(g), 'terms', 'C(4,1)^2 = 16')).toMatchObject({
      kind: 'support',
    });
  });
});
