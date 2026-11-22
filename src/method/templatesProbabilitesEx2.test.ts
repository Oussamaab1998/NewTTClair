/**
 * The templates of docs/exercises/3S-SE-PROBABILITES-EX2.md (one urn of 3
 * red balls and 2 white ones, two balls drawn three ways, then three games):
 * `draw_tree` (1a to 2c), `count_product` and `num_same` with their additive
 * changes (3a, 3b), `compare_results` (4), `binomial_extreme` (5a, 5b),
 * `binomial_term` with `gameForgotten` (5c). For each question its cards, its
 * node values (each computed again by the engine on the question's own draws,
 * with calls written here), the plan's lines read by the board
 * (`evaluateLine`), every row of «Known wrong values» named, the traps, and
 * the coincidences of these numbers.
 */
import fr from '../i18n/fr.json';
import arTN from '../i18n/ar-TN.json';
import { nodeMeaning } from '../ai/packs/build';
import { graphBase } from '../content/loader';
import type { CardOption } from '../content/schema';
import { runEngineCall, type Experiment } from '../engine/calls';
import { evaluateExact, parseExpression } from '../engine/expression';
import type { EventSpec } from '../engine/probability';
import { frac, type Fraction } from '../engine/rational';
import { ratToString, sameRat } from '../engine/rationalFormat';
import { validateCards } from './cards';
import { URN_EXPERIMENTS } from './fixtures/urn3r2b';
import { CLUB_EXPERIMENTS } from './fixtures/club';
import { evaluateLine, type LineOutcome } from './frame';
import type { Graph } from './graph';
import { mutationLibrary } from './library';
import { mutationsFor, type MutationTable } from './mutations';
import { buildGraphFor, templateOf, type Args } from './templates';

type Exp = keyof typeof URN_EXPERIMENTS;

interface Question {
  id: string;
  experiment: Exp | null;
  template: string;
  args: Args;
  inputs?: Record<string, Fraction>;
  cards: string[];
  /** Main node values, by node id. */
  values: Record<string, string>;
  /** The plan's lines in his order: the card, what he writes, the node it settles (credited as he goes). */
  lines: [card: string, line: string, node: string][];
  /** Other right lines, each alone (the nodes of the cards before credited). */
  alt?: [card: string, line: string, node: string][];
  /** The plan's known wrong values: card, line, slip named, its value. */
  slips: [card: string, line: string, slip: string, value: string][];
  /** Lines that reach the right value by a wrong road: card, line, slip. */
  traps?: [card: string, line: string, slip: string][];
}

const P = frac(2, 5);

const QUESTIONS: Question[] = [
  {
    id: 'pr2q1a',
    experiment: 'avec_remise',
    template: 'draw_tree',
    args: { ask: 'paths' },
    cards: ['first', 'second', 'paths', 'check'],
    values: {
      first_r: '3/5',
      first_b: '2/5',
      second_r: '3/5',
      second_b: '2/5',
      rr: '9/25',
      rb: '6/25',
      br: '6/25',
      bb: '4/25',
      check: '1',
    },
    lines: [
      ['first', '3/5', 'first_r'],
      ['first', '2/5', 'first_b'],
      ['second', '3/5', 'second_r'],
      ['second', '2/5', 'second_b'],
      ['paths', '3/5 × 3/5 = 9/25', 'rr'],
      ['paths', '3/5 × 2/5 = 6/25', 'rb'],
      ['paths', '2/5 × 3/5 = 6/25', 'br'],
      ['paths', '2/5 × 2/5 = 4/25', 'bb'],
      ['check', '9/25 + 6/25 + 6/25 + 4/25 = 1', 'check'],
    ],
    alt: [
      ['first', '1 − 3/5 = 2/5', 'first_b'],
      ['paths', '(3/5) × (3/5) = 9/25', 'rr'],
    ],
    slips: [
      ['first', '3 ÷ 2 = 3/2', 'colours_ratio', '3/2'],
      ['first', '1 ÷ 5 = 1/5', 'one_ball_for_colour', '1/5'],
      ['second', '2/4 = 1/2', 'removal_assumed', '1/2'],
      ['second', '3/4', 'removal_assumed', '3/4'],
      ['second', '1/4', 'removal_assumed', '1/4'],
      ['paths', '3/5 + 3/5 = 6/5', 'adds_along_path', '6/5'],
      ['paths', '3/5 + 2/5 = 1', 'adds_along_path', '1'],
      ['paths', '2/5 + 2/5 = 4/5', 'adds_along_path', '4/5'],
      ['paths', '3/5', 'branch_for_path', '3/5'],
      ['paths', '2/5', 'branch_for_path', '2/5'],
      ['paths', '3/5 × 2/4 = 3/10', 'removal_assumed', '3/10'],
      ['paths', '2/5 × 1/4 = 1/10', 'removal_assumed', '1/10'],
      [
        'paths',
        '3/5 × 2/5 + 2/5 × 3/5 = 12/25',
        'one_of_each_for_path',
        '12/25',
      ],
      ['paths', '1 ÷ 4 = 1/4', 'issues_equally_likely', '1/4'],
      ['check', '3/5 + 2/5 + 3/5 + 2/5 = 2', 'sums_a_column', '2'],
    ],
    traps: [['check', '3/5 + 2/5 = 1', 'coincidence']],
  },
  {
    id: 'pr2q1b',
    experiment: 'avec_remise',
    template: 'draw_tree',
    args: { ask: 'same', event: 'G_1' },
    cards: ['event', 'paths', 'add'],
    values: { rr: '9/25', bb: '4/25', same: '13/25' },
    lines: [
      ['paths', '9/25', 'rr'],
      ['paths', '4/25', 'bb'],
      ['add', '9/25 + 4/25 = 13/25', 'same'],
    ],
    alt: [
      ['add', '3/5 × 3/5 + 2/5 × 2/5 = 13/25', 'same'],
      ['add', '1 − 6/25 − 6/25 = 13/25', 'same'],
      ['paths', '3/5 × 3/5 = 9/25', 'rr'],
    ],
    slips: [
      ['add', '9/25', 'one_path_only', '9/25'],
      ['add', '4/25', 'one_path_only', '4/25'],
      ['add', '9/25 × 4/25 = 36/625', 'multiplies_paths', '36/625'],
      ['add', '6/25 + 6/25 = 12/25', 'complement_event_given', '12/25'],
      ['add', '2/4 = 1/2', 'issues_equally_likely', '1/2'],
      ['add', '3/5 + 2/5 = 1', 'adds_branches_for_total', '1'],
      ['add', '3/10 + 1/10 = 2/5', 'removal_assumed', '2/5'],
    ],
  },
  {
    id: 'pr2q1c',
    experiment: 'avec_remise',
    template: 'draw_tree',
    args: { ask: 'at_least_one', value: 0 },
    cards: ['opposite', 'none', 'result'],
    values: { rr: '9/25', at_least_one: '16/25' },
    lines: [
      ['none', '9/25', 'rr'],
      ['result', '1 − 9/25 = 16/25', 'at_least_one'],
    ],
    alt: [
      ['result', '6/25 + 6/25 + 4/25 = 16/25', 'at_least_one'],
      ['result', '1 − 3/5 × 3/5 = 16/25', 'at_least_one'],
      // The first ball white, or a red then a white: a right road, not a coincidence.
      ['result', '2/5 + 3/5 × 2/5 = 16/25', 'at_least_one'],
      ['result', '2/5 + 6/25 = 16/25', 'at_least_one'],
    ],
    slips: [
      ['result', '9/25', 'forgot_one_minus', '9/25'],
      ['result', '6/25 + 6/25 = 12/25', 'exactly_instead_of_at_least', '12/25'],
      ['result', '1 − 4/25 = 21/25', 'colour_swapped', '21/25'],
      ['result', '4/25', 'all_instead_of_at_least', '4/25'],
      ['result', '2/5', 'first_draw_only', '2/5'],
      ['result', '2/5 + 2/5 = 4/5', 'adds_whites', '4/5'],
      ['result', '3/4', 'issues_equally_likely', '3/4'],
      ['result', '1 − 3/10 = 7/10', 'removal_assumed', '7/10'],
    ],
  },
  {
    id: 'pr2q2a',
    experiment: 'sans_remise',
    template: 'draw_tree',
    args: { ask: 'paths' },
    cards: ['first', 'after_r', 'after_b', 'paths', 'check'],
    values: {
      first_r: '3/5',
      first_b: '2/5',
      r_after_r: '1/2',
      b_after_r: '1/2',
      r_after_b: '3/4',
      b_after_b: '1/4',
      rr: '3/10',
      rb: '3/10',
      br: '3/10',
      bb: '1/10',
      check: '1',
    },
    lines: [
      ['first', '3/5', 'first_r'],
      ['first', '2/5', 'first_b'],
      ['after_r', '2/4', 'r_after_r'],
      ['after_r', '1/2', 'b_after_r'],
      ['after_b', '3/4', 'r_after_b'],
      ['after_b', '1/4', 'b_after_b'],
      ['paths', '3/5 × 2/4 = 3/10', 'rr'],
      ['paths', '3/5 × 2/4 = 3/10', 'rb'],
      ['paths', '2/5 × 3/4 = 3/10', 'br'],
      ['paths', '2/5 × 1/4 = 1/10', 'bb'],
      ['check', '3/10 + 3/10 + 3/10 + 1/10 = 1', 'check'],
    ],
    alt: [
      ['after_r', '1 − 2/4 = 2/4', 'r_after_r'],
      ['after_b', '1 − 3/4 = 1/4', 'b_after_b'],
      ['paths', '3/5 × 1/2 = 3/10', 'rr'],
    ],
    slips: [
      ['after_r', '3/5', 'replacement_assumed', '3/5'],
      ['after_r', '2/5', 'replacement_assumed', '2/5'],
      ['after_r', '3/4', 'colour_not_removed', '3/4'],
      ['after_b', '3/5', 'replacement_assumed', '3/5'],
      ['after_b', '2/5', 'replacement_assumed', '2/5'],
      ['after_b', '2/4', 'colour_not_removed', '1/2'],
      ['after_b', '1/5', 'total_not_reduced', '1/5'],
      ['paths', '3/5 × 3/5 = 9/25', 'replacement_assumed', '9/25'],
      ['paths', '3/5 × 2/5 = 6/25', 'replacement_assumed', '6/25'],
      ['paths', '2/5 × 2/5 = 4/25', 'replacement_assumed', '4/25'],
      ['paths', '3/5 + 2/4 = 11/10', 'adds_along_path', '11/10'],
      ['paths', '2/5 + 3/4 = 23/20', 'adds_along_path', '23/20'],
      ['paths', '2/5 + 1/4 = 13/20', 'adds_along_path', '13/20'],
      ['paths', '2/4', 'branch_for_path', '1/2'],
      ['paths', '3/4', 'branch_for_path', '3/4'],
      ['paths', '1/4', 'branch_for_path', '1/4'],
      ['paths', '3/5 × 3/4 = 9/20', 'colour_not_removed', '9/20'],
      ['paths', '2/5 × 2/4 = 1/5', 'colour_not_removed', '1/5'],
      ['paths', '2/5 × 1/5 = 2/25', 'total_not_reduced', '2/25'],
    ],
    traps: [
      ['check', '3/5 + 2/5 = 1', 'coincidence'],
      ['check', '3/4 + 1/4 = 1', 'coincidence'],
    ],
  },
  {
    id: 'pr2q2b',
    experiment: 'sans_remise',
    template: 'draw_tree',
    args: { ask: 'same', event: 'G_2' },
    cards: ['event', 'paths', 'add'],
    values: { rr: '3/10', bb: '1/10', same: '2/5' },
    lines: [
      ['paths', '3/10', 'rr'],
      ['paths', '1/10', 'bb'],
      ['add', '3/10 + 1/10 = 4/10 = 2/5', 'same'],
    ],
    alt: [
      ['add', '3/5 × 2/4 + 2/5 × 1/4 = 2/5', 'same'],
      ['add', '1 − 3/10 − 3/10 = 2/5', 'same'],
    ],
    slips: [
      ['add', '3/10', 'one_path_only', '3/10'],
      ['add', '1/10', 'one_path_only', '1/10'],
      ['add', '9/25 + 4/25 = 13/25', 'replacement_assumed', '13/25'],
      ['add', '2/4 = 1/2', 'issues_equally_likely', '1/2'],
      ['add', '3/10 + 3/10 = 3/5', 'complement_event_given', '3/5'],
      ['add', '3/10 × 1/10 = 3/100', 'multiplies_paths', '3/100'],
      ['add', '2/4 + 1/4 = 3/4', 'adds_branches_for_total', '3/4'],
      ['add', '3/5 × 3/4 + 2/5 × 2/4 = 13/20', 'colour_not_removed', '13/20'],
    ],
    traps: [
      ['add', '1 − 3/5 = 2/5', 'complement_of_first_branch'],
      ['add', '1/2 − 1/10 = 2/5', 'coincidence'],
    ],
  },
  {
    id: 'pr2q2c',
    experiment: 'sans_remise',
    template: 'draw_tree',
    args: { ask: 'second', value: 0 },
    cards: ['event', 'add', 'compare'],
    values: { second: '2/5' },
    lines: [
      ['add', '3/10', 'rb'],
      ['add', '1/10', 'bb'],
      ['add', '3/10 + 1/10 = 2/5', 'second'],
    ],
    alt: [
      ['add', '1 − 3/10 − 3/10 = 2/5', 'second'],
      ['add', '3/5 × 2/4 + 2/5 × 1/4 = 2/5', 'second'],
    ],
    slips: [
      ['add', '2/4', 'branch_for_path', '1/2'],
      ['add', '1/4', 'branch_for_path', '1/4'],
      ['add', '2/4 + 1/4 = 3/4', 'adds_branches_for_total', '3/4'],
      ['add', '3/10 + 3/10 = 3/5', 'exactly_one_white', '3/5'],
      ['add', '3/10 + 3/10 + 1/10 = 7/10', 'at_least_for_second', '7/10'],
    ],
    traps: [
      ['add', '1 − 3/5 = 2/5', 'complement_of_first_branch'],
      ['add', '3/5 × 2/5 + 2/5 × 2/5 = 2/5', 'replacement_assumed'],
    ],
  },
  {
    id: 'pr2q3a',
    experiment: 'simultane',
    template: 'count_product',
    args: {},
    cards: ['kind', 'stages', 'product'],
    values: { result: '10' },
    lines: [['product', 'C(5,2) = 10', 'result']],
    alt: [['product', '5 × 4 ÷ 2 = 10', 'result']],
    slips: [
      ['product', '5 × 4 = 20', 'drop_division', '20'],
      ['product', 'A(5,2) = 20', 'drop_division', '20'],
      ['product', '5^2 = 25', 'repeats_allowed', '25'],
      ['product', '5 × 5 = 25', 'repeats_allowed', '25'],
      ['product', '7 × 6 ÷ 2 = 21', 'start_number_off', '21'],
    ],
    traps: [['product', '5 × 2 = 10', 'n_times_k']],
  },
  {
    id: 'pr2q3b',
    experiment: 'simultane',
    template: 'num_same',
    args: {
      balls: [1, 1, 1, 0, 0],
      k: 2,
      reuseTotal: true,
      event: 'G_3',
      universe: 'E',
    },
    cards: ['total', 'fav', 'ratio'],
    values: { total: '10', fav: '4', result: '2/5' },
    lines: [
      ['total', '10', 'total'],
      ['fav', 'C(3,2) + C(2,2) = 3 + 1 = 4', 'fav'],
      ['ratio', '4/10 = 2/5', 'result'],
    ],
    alt: [['ratio', '8/20 = 2/5', 'result']],
    slips: [
      ['fav', '5', 'counts_balls_not_draws', '5'],
      ['fav', '2', 'ball_drawn_twice', '2'],
      ['ratio', '10/4 = 5/2', 'swap_numerator_denominator', '5/2'],
      ['ratio', '5/5 = 1', 'counts_balls_not_pairs', '1'],
      ['ratio', '4/20 = 1/5', 'ordered_instead_of_groups', '1/5'],
    ],
    traps: [['total', '5 × 2 = 10', 'n_times_k']],
  },
  {
    id: 'pr2q5a',
    experiment: null,
    template: 'binomial_extreme',
    args: { ask: 'all', n: 3 },
    inputs: { p: P },
    cards: ['independent', 'win', 'branch'],
    values: { win: '2/5', branch: '8/125' },
    lines: [
      ['win', '2/5', 'win'],
      ['branch', '2/5 × 2/5 × 2/5 = 8/125', 'branch'],
    ],
    slips: [
      ['branch', '2/5', 'p_single_trial', '2/5'],
      ['branch', '2/5 × 2/5 = 4/25', 'game_forgotten', '4/25'],
      ['branch', '2/5 + 2/5 + 2/5 = 6/5', 'adds_instead_of_multiplies', '6/5'],
      ['branch', '3 × 2/5 = 6/5', 'adds_instead_of_multiplies', '6/5'],
      ['branch', '3/5 × 3/5 × 3/5 = 27/125', 'swaps_success_failure', '27/125'],
    ],
  },
  {
    id: 'pr2q5b',
    experiment: null,
    template: 'binomial_extreme',
    args: { ask: 'at_least_one', n: 3 },
    inputs: { p: P },
    cards: ['opposite', 'none', 'result'],
    values: { none: '27/125', result: '98/125' },
    lines: [
      ['none', '1 − 2/5 = 3/5', 'lose'],
      ['none', '3/5 × 3/5 × 3/5 = 27/125', 'none'],
      ['result', '1 − 27/125 = 98/125', 'result'],
    ],
    alt: [
      ['none', '3/5', 'lose'],
      ['result', '1 − 3/5 × 3/5 × 3/5 = 98/125', 'result'],
    ],
    slips: [
      ['result', '27/125', 'forgot_one_minus', '27/125'],
      [
        'result',
        '3 × 2/5 × 3/5 × 3/5 = 54/125',
        'exactly_instead_of_at_least',
        '54/125',
      ],
      ['result', '1 − 8/125 = 117/125', 'complement_of_all', '117/125'],
      ['result', '2/5 + 2/5 + 2/5 = 6/5', 'adds_instead_of_multiplies', '6/5'],
      ['result', '2/5', 'one_game_only', '2/5'],
      ['result', '1 − 3/5 = 2/5', 'one_game_only', '2/5'],
      ['none', '2/5 × 2/5 × 2/5 = 8/125', 'swaps_success_failure', '8/125'],
      ['none', '3/5 + 3/5 + 3/5 = 9/5', 'adds_instead_of_multiplies', '9/5'],
    ],
  },
  {
    id: 'pr2q5c',
    experiment: null,
    template: 'binomial_term',
    args: { n: 3, k: 1, gameForgotten: true },
    inputs: { p: P },
    cards: ['type', 'seq', 'count', 'law'],
    values: { seq: '18/125', count: '3', result: '54/125' },
    lines: [
      ['seq', '2/5 × 3/5 × 3/5 = 18/125', 'seq'],
      ['count', '3', 'count'],
      ['law', '3 × 18/125 = 54/125', 'result'],
    ],
    slips: [
      ['seq', '3/5 × 3/5 = 9/25', 'forgets_successes', '9/25'],
      ['seq', '2/5 × 3/5 = 6/25', 'game_forgotten', '6/25'],
      ['law', '18/125', 'one_sequence_as_P_X_k', '18/125'],
      ['law', '2/5 × 3/5 = 6/25', 'game_forgotten', '6/25'],
      ['law', '3 × 2/5 × 3/5 = 18/25', 'game_forgotten', '18/25'],
    ],
  },
];

const ctxOf = (q: Pick<Question, 'experiment' | 'inputs'>) => ({
  ...(q.experiment
    ? graphBase({ experiment: URN_EXPERIMENTS[q.experiment] })
    : {}),
  inputs: q.inputs ?? {},
});
const graphOf = (q: Question): Graph =>
  buildGraphFor({ template: q.template, args: q.args }, ctxOf(q));

/** The board's reading of a line on a card (frame.ts `evaluateLine`). */
function judge(
  g: Graph,
  t: MutationTable,
  card: string,
  line: string,
  credited: Iterable<string> = [],
): LineOutcome {
  return evaluateLine({
    raw: line,
    graph: g,
    table: t,
    card,
    credited: new Set(credited),
  }).outcome;
}

const LIBRARY = new Set((mutationLibrary() as { id: string }[]).map(m => m.id));
const NEW_TEMPLATES = new Set(['draw_tree', 'binomial_extreme']);

describe.each(QUESTIONS)('$id ($template)', q => {
  const g = graphOf(q);
  const t = mutationsFor(g);
  const before = (card: string): string[] =>
    g.nodes
      .filter(n => g.cards!.indexOf(n.planCard) < g.cards!.indexOf(card))
      .map(n => n.id);

  it('has the plan cards in route order, and the engine values', () => {
    expect(g.cards).toEqual(q.cards);
    for (const c of q.cards) {
      expect(templateOf(q.template)!.cardKeys).toContain(c);
    }
    expect(
      Object.fromEntries(
        g.nodes.filter(n => n.main).map(n => [n.id, ratToString(n.value)]),
      ),
    ).toEqual(q.values);
  });

  it('every accepted form gives its node’s value (the engine’s exact evaluator)', () => {
    for (const n of g.nodes) {
      for (const f of n.forms) {
        const parsed = parseExpression(f, { variables: [], constants: [] });
        const v = parsed.ok ? evaluateExact(parsed.ast) : null;
        expect({ form: f, value: v && ratToString(v) }).toEqual({
          form: f,
          value: ratToString(n.value),
        });
      }
    }
  });

  it('the plan’s lines, in his order, settle their nodes', () => {
    const credited: string[] = [];
    for (const [card, line, node] of q.lines) {
      const o = judge(g, t, card, line, credited);
      expect({
        line,
        kind: o.kind,
        node: 'node' in o ? o.node.id : null,
      }).toEqual({
        line,
        kind: g.nodes.find(n => n.id === node)!.main ? 'credit' : 'support',
        node,
      });
      credited.push(node);
    }
  });

  it('other right lines settle their nodes too', () => {
    for (const [card, line, node] of q.alt ?? []) {
      const o = judge(g, t, card, line, before(card));
      expect({
        line,
        kind: o.kind,
        node: 'node' in o ? o.node.id : null,
      }).toEqual({
        line,
        kind: g.nodes.find(n => n.id === node)!.main ? 'credit' : 'support',
        node,
      });
    }
  });

  it.each(q.slips)(
    'on %s, «%s» is the slip %s (%s)',
    (card, line, slip, value) => {
      const o = judge(g, t, card, line, before(card));
      expect(o).toMatchObject({ kind: 'mutation', id: slip });
      const named = t.kept.filter(c => c.id === slip);
      expect(named.some(c => ratToString(c.value) === value)).toBe(true);
    },
  );

  it('the lines that reach the right value by a wrong road are traps, not credits', () => {
    for (const [card, line, slip] of q.traps ?? []) {
      expect({ line, o: judge(g, t, card, line, before(card)) }).toMatchObject({
        line,
        o: { kind: 'mutation', id: slip, strength: 'confirmed' },
      });
    }
  });

  it('names only slips of the shared library, never one right on its own card', () => {
    for (const c of [...t.kept, ...(t.traps ?? [])]) {
      expect({ id: c.id, known: LIBRARY.has(`mut.${c.id}`) }).toEqual({
        id: c.id,
        known: true,
      });
    }
    // num_same keeps its old table: 5 × 4 is its ordered-draws step (a support) and a slip of `total`.
    for (const c of q.template === 'num_same' ? [] : t.kept) {
      const card = g.nodes.find(n => n.id === c.nodeId)!.planCard;
      const rightHere = g.nodes.filter(
        n => n.planCard === card && sameRat(n.value, c.value),
      );
      expect({ slip: c.id, rightHere: rightHere.map(n => n.id) }).toEqual({
        slip: c.id,
        rightHere: [],
      });
    }
    if (NEW_TEMPLATES.has(q.template)) {
      expect(t.ambiguous).toEqual([]);
    }
  });

  if (NEW_TEMPLATES.has(q.template)) {
    it('every node has fallback words (fr and ar-TN) and a meaning for the AI', () => {
      const methodFr = fr.method as Record<string, unknown>;
      const methodAr = arTN.method as Record<string, unknown>;
      for (const n of g.nodes) {
        expect(n.nameKey).toBeDefined();
        const [group, key] = n.nameKey!.split('.') as [string, string];
        expect((methodFr[group] as Record<string, string>)[key]).toBeTruthy();
        expect((methodAr[group] as Record<string, string>)[key]).toBeTruthy();
        expect(nodeMeaning(g, n)).not.toBe(`${n.role} (${n.unit})`);
      }
    });
  }
});

// ---------------------------------------------------------------------------
// The values, counted again on the draws (calls written here, not the template's).

const at = (position: number, value: number): EventSpec => ({
  id: 'at_position',
  args: { position, value },
});
const both = (a: number, b: number): EventSpec => ({
  id: 'and',
  args: { events: [at(1, a), at(2, b)] },
});
const prob = (e: Exp, event: EventSpec, given?: EventSpec): string => {
  const r = runEngineCall(
    { fn: 'probability', args: { event, ...(given && { given }) } },
    { experiment: URN_EXPERIMENTS[e] },
  );
  if (!r.ok) {
    throw new Error(r.error);
  }
  return ratToString(r.value);
};
const nodeValue = (id: string, nodeId: string): string =>
  ratToString(
    graphOf(QUESTIONS.find(q => q.id === id)!).nodes.find(n => n.id === nodeId)!
      .value,
  );

describe('the draw trees agree with the draws (at_position, given)', () => {
  it.each(['avec_remise', 'sans_remise'] as const)(
    '%s: branches and issues',
    e => {
      const paths = e === 'avec_remise' ? 'pr2q1a' : 'pr2q2a';
      expect(nodeValue(paths, 'first_r')).toBe(prob(e, at(1, 1)));
      expect(nodeValue(paths, 'first_b')).toBe(prob(e, at(1, 0)));
      const second =
        e === 'avec_remise'
          ? {
              r_after_r: 'second_r',
              b_after_r: 'second_b',
              r_after_b: 'second_r',
              b_after_b: 'second_b',
            }
          : {
              r_after_r: 'r_after_r',
              b_after_r: 'b_after_r',
              r_after_b: 'r_after_b',
              b_after_b: 'b_after_b',
            };
      expect(nodeValue(paths, second.r_after_r)).toBe(
        prob(e, at(2, 1), at(1, 1)),
      );
      expect(nodeValue(paths, second.b_after_r)).toBe(
        prob(e, at(2, 0), at(1, 1)),
      );
      expect(nodeValue(paths, second.r_after_b)).toBe(
        prob(e, at(2, 1), at(1, 0)),
      );
      expect(nodeValue(paths, second.b_after_b)).toBe(
        prob(e, at(2, 0), at(1, 0)),
      );
      expect(nodeValue(paths, 'rr')).toBe(prob(e, both(1, 1)));
      expect(nodeValue(paths, 'rb')).toBe(prob(e, both(1, 0)));
      expect(nodeValue(paths, 'br')).toBe(prob(e, both(0, 1)));
      expect(nodeValue(paths, 'bb')).toBe(prob(e, both(0, 0)));
    },
  );

  it('the results: same colour, at least one white, the second white', () => {
    expect(nodeValue('pr2q1b', 'same')).toBe(
      prob('avec_remise', { id: 'all_equal' }),
    );
    expect(nodeValue('pr2q2b', 'same')).toBe(
      prob('sans_remise', { id: 'all_equal' }),
    );
    expect(nodeValue('pr2q1c', 'at_least_one')).toBe(
      prob('avec_remise', { id: 'any_value', args: { value: 0 } }),
    );
    expect(nodeValue('pr2q2c', 'second')).toBe(prob('sans_remise', at(2, 0)));
    // 2c's point: the second ball is white as often as the first.
    expect(prob('sans_remise', at(2, 0))).toBe(prob('sans_remise', at(1, 0)));
  });

  it('each line card has an engine call that gives its main value again, on the question’s draws', () => {
    for (const q of QUESTIONS.filter(x => x.template === 'draw_tree')) {
      const g = graphOf(q);
      for (const card of new Set(q.lines.map(([c]) => c))) {
        const main = g.nodes.find(n => n.planCard === card && n.main);
        if (!main || main.id === 'check') {
          continue;
        }
        const call = templateOf('draw_tree')!.call!(card, q.args, ctxOf(q));
        expect(call).not.toBeNull();
        const r = runEngineCall(call!, {
          experiment: URN_EXPERIMENTS[q.experiment!],
        });
        expect({
          q: q.id,
          card,
          ok: r.ok && sameRat(r.value, main.value),
        }).toEqual({
          q: q.id,
          card,
          ok: true,
        });
      }
    }
  });

  it('3: the simultaneous draws and the winning ones (count_product, num_same) agree with the experiment', () => {
    const ex: Experiment = URN_EXPERIMENTS.simultane;
    expect(
      runEngineCall({ fn: 'outcomeCount', args: {} }, { experiment: ex }),
    ).toEqual({
      ok: true,
      value: [10, 1],
    });
    expect(nodeValue('pr2q3b', 'fav')).toBe(
      (() => {
        const r = runEngineCall(
          { fn: 'count', args: { event: { id: 'all_equal' } } },
          { experiment: ex },
        );
        return r.ok ? ratToString(r.value) : r.error;
      })(),
    );
    expect(nodeValue('pr2q3b', 'result')).toBe(
      prob('simultane', { id: 'all_equal' }),
    );
  });

  it('5: the three games, listed (trois_parties: the 10 draws of 3, 4 of them winning, drawn 3 times)', () => {
    const count1 = (value: number) => ({
      id: 'value_eq' as const,
      args: {
        valueFn: { id: 'count_value' as const, args: { value: 1 } },
        value,
      },
    });
    expect(nodeValue('pr2q5a', 'branch')).toBe(
      prob('trois_parties', count1(3)),
    );
    expect(nodeValue('pr2q5b', 'none')).toBe(prob('trois_parties', count1(0)));
    expect(nodeValue('pr2q5b', 'result')).toBe(
      prob('trois_parties', { id: 'any_value', args: { value: 1 } }),
    );
    expect(nodeValue('pr2q5c', 'result')).toBe(
      prob('trois_parties', count1(1)),
    );
    // p of one game is 3b's result.
    expect(ratToString(P)).toBe(nodeValue('pr2q3b', 'result'));
  });
});

describe('draw_tree: the board', () => {
  const g1a = graphOf(QUESTIONS[0]!);
  const t1a = mutationsFor(g1a);
  const g2a = graphOf(QUESTIONS[3]!);
  const t2a = mutationsFor(g2a);
  const g2b = graphOf(QUESTIONS[4]!);
  const t2b = mutationsFor(g2b);

  it('a branch alone is credited; an issue or a result alone asks for the calculation', () => {
    expect(judge(g1a, t1a, 'first', '3/5')).toMatchObject({
      kind: 'credit',
      derivation: 'exact',
    });
    expect(judge(g1a, t1a, 'paths', '9/25')).toMatchObject({
      kind: 'unexplained',
      node: { id: 'rr' },
    });
    expect(judge(g2b, t2b, 'add', '2/5', ['rr', 'bb'])).toMatchObject({
      kind: 'unexplained',
      node: { id: 'same' },
    });
  });

  it('equal values with the same factors on one card fill in the tree’s order: RB then BR (1a); RR, RB, BR (2a)', () => {
    expect(judge(g1a, t1a, 'paths', '2/5 × 3/5 = 6/25')).toMatchObject({
      node: { id: 'rb' },
    });
    expect(judge(g1a, t1a, 'paths', '2/5 × 3/5 = 6/25', ['rb'])).toMatchObject({
      node: { id: 'br' },
    });
    // 3/5 × 2/4 and 2/5 × 3/4 are both {2, 3} over {4, 5} for the board:
    // whichever he writes first settles RR, then RB, then BR.
    expect(judge(g2a, t2a, 'paths', '2/5 × 3/4 = 3/10')).toMatchObject({
      node: { id: 'rr' },
    });
    expect(
      judge(g2a, t2a, 'paths', '2/5 × 3/4 = 3/10', ['rr', 'rb']),
    ).toMatchObject({
      node: { id: 'br' },
    });
    expect(
      judge(g2a, t2a, 'paths', '3/5 × 2/4 = 3/10', ['rr', 'br']),
    ).toMatchObject({
      node: { id: 'rb' },
    });
    // BB has its own factors.
    expect(judge(g2a, t2a, 'paths', '2/5 × 1/4 = 1/10')).toMatchObject({
      node: { id: 'bb' },
    });
    expect(judge(g2a, t2a, 'after_r', '1/2', ['r_after_r'])).toMatchObject({
      kind: 'credit',
      node: { id: 'b_after_r' },
    });
  });

  it('2b: a sum that ends unsimplified is credited with the simplify note; the first branch B is a trap', () => {
    expect(
      judge(g2b, t2b, 'add', '3/10 + 1/10 = 4/10', ['rr', 'bb']),
    ).toMatchObject({
      kind: 'credit',
      unsimplified: true,
    });
    expect(t2b.traps!.map(c => c.id)).toEqual(
      expect.arrayContaining([
        'first_branch_for_path',
        'complement_of_first_branch',
      ]),
    );
  });

  it('2a: the plan’s ambiguous values name one slip (open question 7: replacement_assumed)', () => {
    expect(judge(g2a, t2a, 'after_r', '2/5')).toMatchObject({
      id: 'replacement_assumed',
    });
    expect(judge(g2a, t2a, 'paths', '3/5 × 2/5 = 6/25')).toMatchObject({
      id: 'replacement_assumed',
    });
    expect(
      t2a.kept.some(
        c => c.id === 'total_not_reduced' && c.nodeId === 'r_after_r',
      ),
    ).toBe(false);
  });

  it('labels without conditional notation: p(RR), p(G_1); none on a branch', () => {
    const g1b = graphOf(QUESTIONS[1]!);
    expect(g1b.nodes.map(n => n.label)).toEqual(['p(RR)', 'p(BB)', 'p(G_1)']);
    expect(
      g2a.nodes.filter(n => n.label !== undefined).map(n => n.label),
    ).toEqual(['p(RR)', 'p(RB)', 'p(BR)', 'p(BB)']);
    expect(g2a.nodes.every(n => !n.label?.includes('/'))).toBe(true);
  });

  it('named values for count_claim cards: the branches, and the result', () => {
    expect(
      Object.fromEntries(
        Object.entries(g2a.vars!).map(([k, v]) => [k, ratToString(v)]),
      ),
    ).toEqual({
      r: '3/5',
      w: '2/5',
      u: '1/2',
      v: '3/4',
      x: '1/2',
      y: '1/4',
    });
    const cards = (truth: [string, string, string, string?][]): CardOption[] =>
      truth.map(([id, t, predicts, relation]) => ({
        id,
        text: { fr: id },
        truth: t as 'true' | 'false',
        claim: {
          predicts,
          actual: 'u',
          ...(relation && { relation }),
        },
      }));
    // 2a: «la branche R est la même après R et après B» fails; «après R, moins qu'après B» holds.
    expect(
      validateCards(
        'count_claim',
        {},
        cards([
          ['c_eq', 'false', 'v'],
          ['c_le', 'true', 'v', 'le'],
        ]),
        g2a,
      ),
    ).toEqual([]);
    const g2c = graphOf(QUESTIONS[5]!);
    // 2c: p(2nd white) = p(1st white) holds; 1/4 and 2/4 fail.
    expect(
      validateCards(
        'count_claim',
        {},
        [
          {
            id: 'w',
            text: { fr: 'w' },
            truth: 'true',
            claim: { predicts: 'w' },
          },
          {
            id: 'y',
            text: { fr: 'y' },
            truth: 'false',
            claim: { predicts: 'y' },
          },
          {
            id: 'x',
            text: { fr: 'x' },
            truth: 'false',
            claim: { predicts: 'x' },
          },
        ],
        g2c,
      ),
    ).toEqual([]);
  });

  it('a similar question: its own urn in the arguments', () => {
    const g = buildGraphFor(
      {
        template: 'draw_tree',
        args: { ask: 'paths', reds: 4, blacks: 2, replacement: false },
      },
      { inputs: {} },
    );
    expect(g.cards).toEqual(['first', 'after_r', 'after_b', 'paths', 'check']);
    expect(ratToString(g.nodes.find(n => n.id === 'r_after_r')!.value)).toBe(
      '3/5',
    );
    expect(ratToString(g.nodes.find(n => n.id === 'bb')!.value)).toBe('1/15');
    const s = buildGraphFor(
      {
        template: 'draw_tree',
        args: {
          ask: 'second',
          value: 1,
          reds: 2,
          blacks: 3,
          replacement: true,
        },
      },
      { inputs: {} },
    );
    expect(ratToString(s.nodes.find(n => n.id === 'second')!.value)).toBe(
      '2/5',
    );
    expect(s.nodes.filter(n => !n.main).map(n => n.id)).toEqual(['rr', 'br']);
  });

  it('refuses what it cannot draw as a tree', () => {
    const build =
      (args: Args, e: Exp | null = 'sans_remise') =>
      () =>
        buildGraphFor(
          { template: 'draw_tree', args },
          ctxOf({ experiment: e }),
        );
    expect(build({ ask: 'paths' }, 'simultane')).toThrow(/two draws in order/);
    expect(build({ ask: 'paths' }, null)).toThrow(/experiment/);
    expect(build({ ask: 'tree' })).toThrow(/ask must be/);
    expect(build({ ask: 'second', value: 2 })).toThrow(/value must be 0 or 1/);
    expect(
      build({ ask: 'paths', reds: 1, blacks: 3, replacement: false }),
    ).toThrow(/at least 2/);
    expect(build({ ask: 'paths', reds: 3, blacks: 2 })).toThrow(/replacement/);
    expect(build({ ask: 'same', event: 'G 1' })).toThrow(/event/);
  });
});

describe('the additive changes leave the existing questions as they were', () => {
  it('count_product, subset, C(10,4): no trap (10 × 4 is not 210), the urn slips as before, 10^4 named after them', () => {
    const g = buildGraphFor(
      { template: 'count_product', args: {} },
      { ...graphBase({ experiment: CLUB_EXPERIMENTS.comite }), inputs: {} },
    );
    const t = mutationsFor(g);
    expect(t.traps).toBeUndefined();
    const ids = [...new Set(t.kept.map(c => c.id))];
    expect(ids).toEqual([
      'drop_division',
      'divide_by_k_not_k_factorial',
      'one_factor_divided',
      'bracket_left_to_right',
      'start_number_off',
      'n_times_k',
      'repeats_allowed',
    ]);
    expect(judge(g, t, 'product', '10^4 = 10000')).toMatchObject({
      id: 'repeats_allowed',
    });
    expect(judge(g, t, 'product', '10 × 4 = 40')).toMatchObject({
      id: 'n_times_k',
    });
    expect(judge(g, t, 'product', 'C(10,4) = 210')).toMatchObject({
      kind: 'credit',
    });
  });

  it('num_same without labels keeps card(Ω), card(A), p(A)', () => {
    const g = buildGraphFor(
      { template: 'num_same', args: { balls: [-1, 0, 0, 1, 2], k: 2 } },
      { inputs: {} },
    );
    expect(g.nodes.filter(n => n.label).map(n => n.label)).toEqual([
      '\\text{card}(\\Omega)',
      '\\text{card}(A)',
      'p(A)',
    ]);
    const labelled = graphOf(QUESTIONS.find(q => q.id === 'pr2q3b')!);
    expect(labelled.nodes.filter(n => n.label).map(n => n.label)).toEqual([
      '\\text{card}(E)',
      '\\text{card}(G_3)',
      'p(G_3)',
    ]);
    expect(() =>
      buildGraphFor(
        {
          template: 'num_same',
          args: { balls: [1, 1, 0], k: 2, event: 'p(G)' },
        },
        { inputs: {} },
      ),
    ).toThrow(/event/);
  });

  it('binomial_term without gameForgotten names no game_forgotten (bac2022c-sc-ex2 as before)', () => {
    const g = buildGraphFor(
      { template: 'binomial_term', args: { n: 3, k: 1, p: [1, 6] } },
      { inputs: {} },
    );
    expect(mutationsFor(g).kept.some(c => c.id === 'game_forgotten')).toBe(
      false,
    );
  });
});

describe('compare_results (4): no node, its inputs as named values', () => {
  const g = buildGraphFor(
    { template: 'compare_results', args: {} },
    { inputs: { a: frac(13, 25), b: frac(2, 5), c: frac(2, 5) } },
  );
  const card = (
    id: string,
    truth: 'true' | 'false',
    claim: Record<string, string>,
  ): CardOption => ({ id, text: { fr: id }, truth, claim });

  it('has three pick cards and the values a, b, c', () => {
    expect(g.nodes).toEqual([]);
    expect(g.cards).toEqual(['values', 'compare', 'conclude']);
    expect(Object.keys(g.vars!)).toEqual(['a', 'b', 'c']);
  });

  it('checks the plan’s claims: avec remise is the most favourable, more than one chance in two', () => {
    expect(
      validateCards(
        'count_claim',
        {},
        [
          card('avec', 'true', { predicts: 'a', actual: 'b', relation: 'le' }),
          card('sans', 'false', { predicts: 'b', actual: 'a', relation: 'le' }),
          card('egaux', 'false', { predicts: 'a', actual: 'c' }),
        ],
        g,
      ),
    ).toEqual([]);
    expect(
      validateCards(
        'count_claim',
        {},
        [
          card('plus', 'true', {
            predicts: 'a',
            actual: '1/2',
            relation: 'le',
          }),
          card('moins', 'false', {
            predicts: '1/2',
            actual: 'a',
            relation: 'le',
          }),
        ],
        g,
      ),
    ).toEqual([]);
  });

  it('needs two inputs', () => {
    expect(() =>
      buildGraphFor(
        { template: 'compare_results', args: {} },
        { inputs: { a: frac(1, 2) } },
      ),
    ).toThrow(/two inputs/);
  });
});
