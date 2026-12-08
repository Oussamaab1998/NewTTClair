/**
 * The counting templates, and the count questions of the urn templates, on
 * the reading club (docs/exercises/3S-SE-DENOMBREMENT-EX2.md): for each
 * question its cards and node values, the engine call of each line card
 * (the same number computed again by the engine on the question's own
 * experiment), the plan's lines accepted by the board, every row of the
 * «Known wrong values» table named, and the coincidences of these numbers.
 */
import { graphBase } from '../content/loader';
import { runEngineCall, type Experiment } from '../engine/calls';
import { runProcedure } from '../engine/procedures';
import { ratToString, sameRat } from '../engine/rationalFormat';
import { CLUB_EXPERIMENTS } from './fixtures/club';
import { evaluateLine, type LineOutcome } from './frame';
import type { Graph } from './graph';
import { mutationLibrary } from './library';
import { mutationsFor, type MutationTable } from './mutations';
import { buildGraphFor, templateOf, type Args } from './templates';

type Exp = keyof typeof CLUB_EXPERIMENTS;

interface Question {
  id: string;
  experiment: Exp;
  template: string;
  args: Args;
  cards: string[];
  /** Main node values, by node id. */
  values: Record<string, number>;
  /** The plan's lines: the card he is on, what he writes, the node it settles. */
  lines: [card: string, line: string, node: string][];
  /** The plan's known wrong values: card, line, slip named, its value. */
  slips: [card: string, line: string, slip: string, value: number][];
}

const QUESTIONS: Question[] = [
  {
    id: 'dn2q1a',
    experiment: 'bureau',
    template: 'count_product',
    args: {},
    cards: ['kind', 'stages', 'product'],
    values: { result: 720 },
    lines: [['product', 'A(10,3) = 10 × 9 × 8 = 720', 'result']],
    slips: [
      ['product', '10^3 = 1000', 'repeats_allowed', 1000],
      ['product', '10 × 10 × 10 = 1000', 'repeats_allowed', 1000],
      ['product', 'C(10,3) = 120', 'order_ignored', 120],
    ],
  },
  {
    id: 'dn2q1b',
    experiment: 'bureau',
    template: 'count_product',
    args: {
      first: [
        { place: 1, value: 1 },
        { place: 2, value: 0 },
      ],
    },
    cards: ['kind', 'first', 'rest', 'product'],
    values: { first: 24, rest: 8, result: 192 },
    lines: [
      ['first', '6 × 4 = 24', 'first'],
      ['rest', '8', 'rest'],
      ['rest', '10 − 2 = 8', 'rest'],
      ['product', '6 × 4 × 8 = 192', 'result'],
      ['product', '24 × 8 = 192', 'result'],
    ],
    slips: [
      ['product', '6 × 4 × 10 = 240', 'rest_among_all', 240],
      ['product', '6 × 4 = 24', 'rest_forgotten', 24],
    ],
  },
  {
    id: 'dn2q1c',
    experiment: 'bureau',
    template: 'urn_at_least_one',
    args: { j: 1, ask: 'count', value: 0 },
    cards: ['kind', 'none', 'fav'],
    values: { none: 120, fav: 600 },
    lines: [
      ['none', 'A(6,3) = 6 × 5 × 4 = 120', 'none'],
      ['fav', '720 − 120 = 600', 'fav'],
      ['fav', 'A(10,3) − A(6,3) = 600', 'fav'],
    ],
    slips: [
      ['fav', '120', 'forgot_to_subtract', 120],
      ['fav', 'A(4,3) = 24', 'all_instead_of_at_least', 24],
    ],
  },
  {
    id: 'dn2q2a',
    experiment: 'comite',
    template: 'count_product',
    args: {},
    cards: ['kind', 'stages', 'product'],
    values: { result: 210 },
    lines: [
      ['product', 'C(10,4) = 210', 'result'],
      ['product', '10 × 9 × 8 × 7 ÷ (4 × 3 × 2 × 1) = 210', 'result'],
    ],
    slips: [
      ['product', 'A(10,4) = 5040', 'drop_division', 5040],
      ['product', '10 × 9 × 8 × 7 = 5040', 'drop_division', 5040],
    ],
  },
  {
    id: 'dn2q2b',
    experiment: 'comite',
    template: 'urn_exactly_j',
    args: { j: 2, ask: 'count' },
    cards: ['kind', 'reds', 'blacks', 'fav'],
    values: { fav_red: 15, fav_black: 6, fav: 90 },
    lines: [
      ['reds', 'C(6,2) = 15', 'fav_red'],
      ['blacks', 'C(4,2) = 6', 'fav_black'],
      ['fav', 'C(6,2) × C(4,2) = 15 × 6 = 90', 'fav'],
    ],
    slips: [
      ['fav', 'C(6,2) + C(4,2) = 15 + 6 = 21', 'add_instead_of_multiply', 21],
      ['fav', 'C(10,2) = 45', 'colour_split_ignored', 45],
    ],
  },
  {
    id: 'dn2q2c',
    experiment: 'comite',
    template: 'urn_at_least_one',
    args: { j: 1, ask: 'count', value: 0 },
    cards: ['kind', 'none', 'fav'],
    values: { none: 15, fav: 195 },
    lines: [
      ['none', 'C(6,4) = 15', 'none'],
      ['fav', '210 − 15 = 195', 'fav'],
    ],
    slips: [
      [
        'fav',
        'C(4,1) × C(6,3) = 4 × 20 = 80',
        'exactly_instead_of_at_least',
        80,
      ],
      ['fav', 'C(6,4) = 15', 'forgot_to_subtract', 15],
    ],
  },
  {
    id: 'dn2q2d',
    experiment: 'comite',
    template: 'count_complement_named',
    args: { named: ['rim', 'omar'] },
    cards: ['kind', 'both', 'subtract'],
    values: { both: 28, result: 182 },
    lines: [
      ['both', 'C(8,2) = 28', 'both'],
      ['subtract', '210 − 28 = 182', 'result'],
      ['subtract', 'C(10,4) − C(8,2) = 182', 'result'],
      ['subtract', '70 + 56 + 56 = 182', 'result'],
    ],
    slips: [
      ['subtract', 'C(8,2) = 28', 'forgot_to_subtract', 28],
      ['subtract', '210 − 70 = 140', 'neither_for_both', 140],
    ],
  },
  {
    id: 'dn2q3a',
    experiment: 'vote',
    template: 'count_product',
    args: {},
    cards: ['kind', 'stages', 'product'],
    values: { result: 59049 },
    lines: [['product', '3^10 = 59049', 'result']],
    slips: [
      ['product', '10^3 = 1000', 'base_exponent_swapped', 1000],
      ['product', '3 × 10 = 30', 'adds_stages', 30],
    ],
  },
  {
    id: 'dn2q3b',
    experiment: 'vote',
    template: 'count_product',
    args: { excluded: 1 },
    cards: ['kind', 'stages', 'product'],
    values: { result: 1024 },
    lines: [['product', '2^10 = 1024', 'result']],
    slips: [['product', '10^2 = 100', 'base_exponent_swapped', 100]],
  },
  {
    id: 'dn2q3c',
    experiment: 'vote',
    template: 'count_choose_then_fill',
    args: { chosen: 4, fill: 1 },
    cards: ['choose', 'fill', 'product'],
    values: { choose: 210, fill: 1, result: 210 },
    lines: [
      ['choose', 'C(10,4) = 210', 'choose'],
      ['fill', '1', 'fill'],
      ['product', 'C(10,4) = 210', 'result'],
    ],
    slips: [['product', 'A(10,4) = 5040', 'ordered_instead_of_groups', 5040]],
  },
  {
    id: 'dn2q3d',
    experiment: 'vote',
    template: 'count_choose_then_fill',
    args: { chosen: 4 },
    cards: ['choose', 'fill', 'product'],
    values: { choose: 210, fill: 64, result: 13440 },
    lines: [
      ['choose', 'C(10,4) = 210', 'choose'],
      ['fill', '2^6 = 64', 'fill'],
      ['product', 'C(10,4) × 2^6 = 210 × 64 = 13440', 'result'],
    ],
    slips: [
      ['product', 'C(10,4) = 210', 'fill_forgotten', 210],
      ['product', 'C(10,4) × 2 = 420', 'fill_once', 420],
    ],
  },
  {
    id: 'dn2q4a',
    experiment: 'photo',
    template: 'count_product',
    args: {},
    cards: ['kind', 'stages', 'product'],
    values: { result: 3628800 },
    lines: [['product', '10! = 3628800', 'result']],
    // Not a row of the plan: a member on two chairs (computed like 1a's 10^3).
    slips: [['product', '10^10 = 10000000000', 'repeats_allowed', 10000000000]],
  },
  {
    id: 'dn2q4b',
    experiment: 'photo',
    template: 'count_block',
    args: { value: 1 },
    cards: ['kind', 'positions', 'inside', 'product'],
    values: { positions: 5, inside: 17280, result: 86400 },
    lines: [
      ['positions', '10 − 6 + 1 = 5', 'positions'],
      ['inside', '6! × 4! = 720 × 24 = 17280', 'inside'],
      ['product', '5 × 6! × 4! = 86400', 'result'],
      // The block as one seat among 5 units: 5! × 6!, another right road.
      ['product', '5! × 6! = 86400', 'result'],
    ],
    slips: [
      ['product', '6! × 4! = 17280', 'block_positions_forgotten', 17280],
      ['product', '5 × 6! = 3600', 'others_forgotten', 3600],
    ],
  },
  {
    id: 'dn2q4c',
    experiment: 'photo',
    template: 'count_product',
    args: {
      first: [
        { place: 1, value: 0 },
        { place: 10, value: 0 },
      ],
    },
    cards: ['kind', 'first', 'rest', 'product'],
    values: { first: 12, rest: 40320, result: 483840 },
    lines: [
      ['first', '4 × 3 = 12', 'first'],
      ['rest', '8! = 40320', 'rest'],
      ['product', '4 × 3 × 8! = 483840', 'result'],
    ],
    slips: [
      ['product', '4 × 3 × 7! = 60480', 'rest_one_short', 60480],
      ['product', '4 × 3 × 10! = 43545600', 'places_counted_again', 43545600],
    ],
  },
];

const ctxOf = (e: Exp) => ({
  ...graphBase({ experiment: CLUB_EXPERIMENTS[e] }),
  inputs: {},
});
const graphOf = (q: Question): Graph =>
  buildGraphFor({ template: q.template, args: q.args }, ctxOf(q.experiment));

/** The board's reading of a line on a card (frame.ts `evaluateLine`), nothing credited yet. */
function judge(
  g: Graph,
  t: MutationTable,
  card: string,
  line: string,
  credited: readonly string[] = [],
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

describe.each(QUESTIONS)('$id ($template on the $experiment)', q => {
  const g = graphOf(q);
  const t = mutationsFor(g);

  it('has the plan cards in route order, and the engine values', () => {
    expect(g.cards).toEqual(q.cards);
    for (const c of q.cards) {
      expect(templateOf(q.template)!.cardKeys).toContain(c);
    }
    const mains = Object.fromEntries(
      g.nodes.filter(n => n.main).map(n => [n.id, ratToString(n.value)]),
    );
    expect(mains).toEqual(
      Object.fromEntries(
        Object.entries(q.values).map(([k, v]) => [k, String(v)]),
      ),
    );
  });

  it('each line card has an engine call that gives its value again, on the question experiment', () => {
    const experiment: Experiment = CLUB_EXPERIMENTS[q.experiment];
    for (const card of new Set(q.lines.map(([c]) => c))) {
      const main = g.nodes.find(n => n.planCard === card && n.main)!;
      const call = templateOf(q.template)!.call!(
        card,
        q.args,
        ctxOf(q.experiment),
      );
      expect(call).not.toBeNull();
      const r = runEngineCall(call!, { experiment });
      expect(r.ok && sameRat(r.value, main.value)).toBe(true);
    }
  });

  it.each(q.lines)('on %s, «%s» settles %s', (card, line, node) => {
    expect(judge(g, t, card, line)).toMatchObject({
      kind: 'credit',
      node: { id: node },
      completes: true,
    });
  });

  it.each(q.slips)(
    'on %s, «%s» is the slip %s (%i)',
    (card, line, slip, value) => {
      expect(judge(g, t, card, line)).toMatchObject({
        kind: 'mutation',
        id: slip,
      });
      const named = t.kept.filter(c => c.id === slip);
      expect(named.some(c => sameRat(c.value, [value, 1]))).toBe(true);
    },
  );

  it('names only slips of the shared library, and never one that is right on its own card', () => {
    for (const c of [...t.kept, ...(t.traps ?? [])]) {
      expect({ id: c.id, known: LIBRARY.has(`mut.${c.id}`) }).toEqual({
        id: c.id,
        known: true,
      });
    }
    for (const c of t.kept) {
      const card = g.nodes.find(n => n.id === c.nodeId)!.planCard;
      const rightHere = g.nodes.filter(
        n => n.planCard === card && sameRat(n.value, c.value),
      );
      expect({ slip: c.id, rightHere: rightHere.map(n => n.id) }).toEqual({
        slip: c.id,
        rightHere: [],
      });
    }
    expect(t.ambiguous).toEqual([]);
  });
});

describe('coincidences of these numbers (the guard: a wrong value equal to a right value)', () => {
  const byId = (id: string) => QUESTIONS.find(q => q.id === id)!;

  it('1a: C(10,3) = 120 is a slip of 1a, which has no right value 120; it equals A(6,3) of 1c, a later question with its own graph', () => {
    const g = graphOf(byId('dn2q1a'));
    expect(g.nodes.some(n => sameRat(n.value, [120, 1]))).toBe(false);
    const c = graphOf(byId('dn2q1c'));
    expect(ratToString(c.nodes.find(n => n.id === 'none')!.value)).toBe('120');
  });

  it('1c: the same 120 written as C(10,3) on the «que des filles» card is that slip (a trap), not a credit; A(6,3) is credited', () => {
    const g = graphOf(byId('dn2q1c'));
    const t = mutationsFor(g);
    expect(judge(g, t, 'none', 'C(10,3) = 120')).toMatchObject({
      kind: 'mutation',
      id: 'order_ignored',
      strength: 'confirmed',
    });
    expect(judge(g, t, 'none', 'A(6,3) = 120')).toMatchObject({
      kind: 'credit',
      node: { id: 'none' },
    });
  });

  it('a value right on one card and wrong on another is judged by the card: 1b 6 × 4, 3d C(10,4), 1c 120', () => {
    const b = graphOf(byId('dn2q1b'));
    const tb = mutationsFor(b);
    expect(judge(b, tb, 'first', '6 × 4 = 24')).toMatchObject({
      kind: 'credit',
      node: { id: 'first' },
    });
    expect(judge(b, tb, 'product', '6 × 4 = 24', ['first'])).toMatchObject({
      kind: 'mutation',
      id: 'rest_forgotten',
    });
    const d = graphOf(byId('dn2q3d'));
    const td = mutationsFor(d);
    expect(judge(d, td, 'choose', 'C(10,4) = 210')).toMatchObject({
      kind: 'credit',
      node: { id: 'choose' },
    });
    const c = graphOf(byId('dn2q1c'));
    const tc = mutationsFor(c);
    expect(judge(c, tc, 'none', 'A(6,3) = 120')).toMatchObject({
      kind: 'credit',
    });
    expect(judge(c, tc, 'fav', 'A(6,3) = 120', ['none'])).toMatchObject({
      kind: 'mutation',
      id: 'forgot_to_subtract',
    });
  });

  it('3c: the others vote L2 in one way only, so «forgot the others» (C(10,4)) and «one choice for all» (C(10,4) × 1) are the right value, never slips', () => {
    const g = graphOf(byId('dn2q3c'));
    const t = mutationsFor(g);
    expect(
      t.kept.some(c => c.id === 'fill_forgotten' || c.id === 'fill_once'),
    ).toBe(false);
    expect(judge(g, t, 'product', 'C(10,4) × 1 = 210')).toMatchObject({
      kind: 'credit',
      node: { id: 'result' },
    });
  });

  it('1b: «one member short» lands on «treasurer forgotten» (24): one slip id is kept for the value', () => {
    const t = mutationsFor(graphOf(byId('dn2q1b')));
    const at24 = t.kept.filter(
      c => c.nodeId === 'result' && sameRat(c.value, [24, 1]),
    );
    expect(at24.map(c => c.id)).toEqual(['rest_forgotten']);
  });
});

describe('the board reads powers on these questions only', () => {
  it('a count question reads 3^10; an urn question of the exam stays as it was', () => {
    const g = graphOf(QUESTIONS.find(q => q.id === 'dn2q3a')!);
    expect(g.powers).toBe(true);
    const urn = buildGraphFor(
      { template: 'urn_exactly_j', args: { j: 1 } },
      { urn: { reds: 4, blacks: 6, k: 3 }, inputs: {} },
    );
    expect(urn.powers).toBeUndefined();
    expect(
      evaluateLine({
        raw: '2^3 = 8',
        graph: urn,
        table: mutationsFor(urn),
        card: 'total',
        credited: new Set(),
      }).outcome,
    ).toMatchObject({ kind: 'unreadable' });
  });
});

describe('what a counting line counts is named in counting words', () => {
  it('the content names win; the other nodes get method.countNode; an urn question gets neither', () => {
    const q = QUESTIONS.find(x => x.id === 'dn2q1b')!;
    const g = buildGraphFor(
      {
        template: q.template,
        args: q.args,
        names: { result: { ar: [{ ar: 'كلمة' }] } },
      },
      ctxOf(q.experiment),
    );
    const byId = new Map(g.nodes.map(n => [n.id, n]));
    expect(byId.get('result')?.name).toEqual({ ar: [{ ar: 'كلمة' }] });
    expect(byId.get('first')?.name).toBeUndefined();
    expect(g.nodes.map(n => n.nameKey)).toEqual(
      g.nodes.map(n => `countNode.${n.id}`),
    );
    const urn = buildGraphFor(
      { template: 'urn_exactly_j', args: { j: 1 } },
      { urn: { reds: 4, blacks: 6, k: 3 }, inputs: {} },
    );
    expect(urn.nodes.every(n => n.nameKey === undefined)).toBe(true);
    expect(urn.nodes.every(n => n.name === undefined)).toBe(true);
  });
});

describe('the templates read the question experiment, or their own arguments', () => {
  it('count_product with explicit numbers needs no experiment (a similar question)', () => {
    const g = buildGraphFor(
      { template: 'count_product', args: { pool: 7, places: 2 } },
      { inputs: {} },
    );
    expect(ratToString(g.nodes.find(n => n.id === 'result')!.value)).toBe('42');
    const r = buildGraphFor(
      {
        template: 'count_product',
        args: { mode: 'repeat', pool: 4, places: 3 },
      },
      { inputs: {} },
    );
    expect(ratToString(r.nodes.find(n => n.id === 'result')!.value)).toBe('64');
    const s = buildGraphFor(
      {
        template: 'count_product',
        args: {
          pool: 5,
          places: 3,
          first: [{ place: 1, value: 1 }],
          groups: { '1': 2 },
        },
      },
      { inputs: {} },
    );
    expect(ratToString(s.nodes.find(n => n.id === 'result')!.value)).toBe('24');
  });

  it('the urn templates follow the draw of the question: a bureau is drawn in order', () => {
    const ordered = buildGraphFor(
      { template: 'urn_exactly_j', args: { j: 1, value: 0, ask: 'count' } },
      ctxOf('bureau'),
    );
    // One boy among the 3 roles: 3 places for him × 4 boys × A(6, 2) girls.
    expect(ratToString(ordered.nodes.find(n => n.id === 'fav')!.value)).toBe(
      '360',
    );
    expect(ordered.order).toBe('ordered');
  });

  it('refuses what cannot be counted: no numbers, a group emptied, a block of everyone', () => {
    expect(() =>
      buildGraphFor({ template: 'count_product', args: {} }, { inputs: {} }),
    ).toThrow(/pool/);
    expect(() =>
      buildGraphFor(
        {
          template: 'count_product',
          args: {
            first: [
              { place: 1, value: 0 },
              { place: 2, value: 0 },
              { place: 3, value: 0 },
              { place: 4, value: 0 },
              { place: 5, value: 0 },
            ],
          },
        },
        ctxOf('photo'),
      ),
    ).toThrow(/left/);
    expect(() =>
      buildGraphFor(
        { template: 'count_block', args: { block: 10 } },
        ctxOf('photo'),
      ),
    ).toThrow(/block/);
    expect(() =>
      buildGraphFor(
        { template: 'count_complement_named', args: { named: ['rim', 'zz'] } },
        ctxOf('comite'),
      ),
    ).toThrow(/not in/);
  });
});

describe('the spec of the content step (docs/exercises/3S-SE-DENOMBREMENT-EX2.md, «Templates»)', () => {
  const bureau = { experiment: CLUB_EXPERIMENTS.bureau };
  const comite = { experiment: CLUB_EXPERIMENTS.comite };
  const notBoy = {
    id: 'not',
    args: { event: { id: 'any_value', args: { value: 0 } } },
  };
  const boy = { id: 'any_value', args: { value: 0 } };
  const VALUES: [string, { fn: string; args: unknown }, object, number][] = [
    ['nBureaux', { fn: 'outcomeCount', args: {} }, bureau, 720],
    ['nBureauxFG', { fn: 'countExpr', args: { expr: '6*4*8' } }, {}, 192],
    ['nFillesB', { fn: 'count', args: { event: notBoy } }, bureau, 120],
    ['nGarconB', { fn: 'count', args: { event: boy } }, bureau, 600],
    ['nComites', { fn: 'outcomeCount', args: {} }, comite, 210],
    [
      'n2Filles',
      {
        fn: 'count',
        args: {
          event: {
            id: 'value_eq',
            args: {
              valueFn: { id: 'count_value', args: { value: 1 } },
              value: 2,
            },
          },
        },
      },
      comite,
      90,
    ],
    ['nFillesC', { fn: 'count', args: { event: notBoy } }, comite, 15],
    ['nGarconC', { fn: 'count', args: { event: boy } }, comite, 195],
    ['nRimOmar', { fn: 'choose', args: { n: 8, k: 2 } }, {}, 28],
    [
      'nPasEnsemble',
      { fn: 'countExpr', args: { expr: 'C(10,4)-C(8,2)' } },
      {},
      182,
    ],
    ['nVotes', { fn: 'countExpr', args: { expr: '3^10' } }, {}, 59049],
    ['nSansL3', { fn: 'countExpr', args: { expr: '2^10' } }, {}, 1024],
    ['nL1L2', { fn: 'choose', args: { n: 10, k: 4 } }, {}, 210],
    ['nL1', { fn: 'countExpr', args: { expr: 'C(10,4)*2^6' } }, {}, 13440],
    ['nPhotos', { fn: 'countExpr', args: { expr: '10!' } }, {}, 3628800],
    ['nBloc', { fn: 'countExpr', args: { expr: '5*6!*4!' } }, {}, 86400],
    ['nBouts', { fn: 'countExpr', args: { expr: '4*3*8!' } }, {}, 483840],
  ];

  it.each(VALUES)(
    'the value %s is computed by the engine',
    (_id, call, ctx, value) => {
      expect(runEngineCall(call, ctx)).toEqual({ ok: true, value: [value, 1] });
    },
  );

  it('procedure rows on 1a and 2a run on their experiment: 10^3 bureaux with repetition, 5040 ordered comités', () => {
    const call1a = templateOf('count_product')!.call!(
      'product',
      {},
      ctxOf('bureau'),
    )!;
    expect(runProcedure('with_replacement', call1a, bureau)).toEqual({
      ok: true,
      value: [[1000, 1]],
    });
    const call2a = templateOf('count_product')!.call!(
      'product',
      {},
      ctxOf('comite'),
    )!;
    expect(runProcedure('ordered_draw', call2a, comite)).toEqual({
      ok: true,
      value: [[5040, 1]],
    });
  });

  it('steps accepted on the way: the total on 1c «fav», 6! on 4b «inside», 70 + 2 × 56 on 2d', () => {
    const q = (id: string) => QUESTIONS.find(x => x.id === id)!;
    const c = graphOf(q('dn2q1c'));
    expect(judge(c, mutationsFor(c), 'fav', '720', ['none'])).toMatchObject({
      kind: 'support',
      node: { id: 'total' },
    });
    const b = graphOf(q('dn2q4b'));
    expect(judge(b, mutationsFor(b), 'inside', '6! = 720')).toMatchObject({
      kind: 'support',
      node: { id: 'block_orders' },
    });
    const d = graphOf(q('dn2q2d'));
    expect(
      judge(d, mutationsFor(d), 'subtract', '70 + 2 × 56 = 182'),
    ).toMatchObject({
      kind: 'credit',
      node: { id: 'result' },
    });
  });
});

// ---------------------------------------------------------------------------
// Pack 0 (docs/content/MISSING_PIECES.md 0.13): the subtraction, a second
// choice, the ratio. 3s-discret-den-3 (a code, ANANAS, a grid of 8 answers)
// and 3s-discret-pro-3 (9 sweets: 4 mint, 3 lemon, 2 orange, drawn in order).

describe('Pack 0: counting cards', () => {
  const own = (template: string, args: Args): Graph =>
    buildGraphFor({ template, args }, { inputs: {} });
  const value = (g: Graph, id: string) =>
    ratToString(g.nodes.find(n => n.id === id)!.value);
  const callValue = (template: string, card: string, args: Args) => {
    const call = templateOf(template)!.call!(card, args, { inputs: {} });
    expect(call).not.toBeNull();
    const r = runEngineCall(call!, {});
    return r.ok ? ratToString(r.value) : r.error;
  };
  const slipsKnown = (g: Graph) => {
    for (const c of [...mutationsFor(g).kept, ...(mutationsFor(g).traps ?? [])]) {
      expect({ id: c.id, known: LIBRARY.has(`mut.${c.id}`) }).toEqual({ id: c.id, known: true });
    }
  };

  describe('count_product atLeastOneOf: all minus none', () => {
    const q1d = { mode: 'repeat', pool: 10, places: 4, atLeastOneOf: 1 };
    const g = own('count_product', q1d);
    const t = mutationsFor(g);

    it('1d: 10^4 − 9^4 = 3439', () => {
      expect(g.cards).toEqual(['kind', 'none', 'subtract']);
      expect(value(g, 'none')).toBe('6561');
      expect(value(g, 'result')).toBe('3439');
      expect(callValue('count_product', 'none', q1d)).toBe('6561');
      expect(callValue('count_product', 'subtract', q1d)).toBe('3439');
      expect(judge(g, t, 'none', '9^4 = 6561')).toMatchObject({ kind: 'credit', completes: true });
      expect(judge(g, t, 'subtract', '10^4 − 9^4 = 10000 − 6561 = 3439')).toMatchObject({
        kind: 'credit',
        completes: true,
      });
      expect(judge(g, t, 'subtract', '10^4 = 10000')).toMatchObject({ kind: 'support' });
      expect(judge(g, t, 'subtract', '6561')).toMatchObject({ kind: 'mutation', id: 'forgot_to_subtract' });
      expect(judge(g, t, 'subtract', '4 × 9^3 = 2916')).toMatchObject({
        kind: 'mutation',
        id: 'exactly_instead_of_at_least',
      });
      expect(judge(g, t, 'none', '4^9 = 262144')).toMatchObject({
        kind: 'mutation',
        id: 'base_exponent_swapped',
      });
      slipsKnown(g);
    });

    it('3c: 2^8 − 1 = 255, one grid with no « Vrai »', () => {
      const q3c = { mode: 'repeat', pool: 2, places: 8, atLeastOneOf: 1 };
      const g3 = own('count_product', q3c);
      const t3 = mutationsFor(g3);
      expect(value(g3, 'none')).toBe('1');
      expect(value(g3, 'result')).toBe('255');
      expect(judge(g3, t3, 'none', '1')).toMatchObject({ kind: 'credit', completes: true });
      expect(judge(g3, t3, 'subtract', '256 − 1 = 255')).toMatchObject({
        kind: 'credit',
        completes: true,
      });
      expect(judge(g3, t3, 'subtract', '2^8 − 1 = 255')).toMatchObject({
        kind: 'credit',
        completes: true,
      });
      slipsKnown(g3);
    });

    it('also counts groups and lists: C(9,3) − C(5,3), A(10,4) − A(9,4)', () => {
      expect(value(own('count_product', { mode: 'subset', pool: 9, places: 3, atLeastOneOf: 4 }), 'result')).toBe('74');
      expect(value(own('count_product', { mode: 'arrangement', pool: 10, places: 4, atLeastOneOf: 1 }), 'result')).toBe(
        String(5040 - 3024),
      );
    });

    it('refuses what is not « au moins un »', () => {
      expect(() => own('count_product', { ...q1d, atLeastOneOf: 10 })).toThrow();
      expect(() => own('count_product', { mode: 'subset', pool: 5, places: 3, atLeastOneOf: 3 })).toThrow();
      expect(() => own('count_product', { ...q1d, excluded: 1 })).toThrow();
      expect(() => own('count_product', { ...q1d, atLeastOneOf: 0 })).toThrow();
    });
  });

  describe('count_product ratio: a count over all the outcomes', () => {
    const groups = { 1: 4, 2: 3, 3: 2 };
    const q2b = {
      mode: 'arrangement',
      pool: 9,
      places: 3,
      groups,
      first: [
        { place: 1, value: 1 },
        { place: 2, value: 2 },
        { place: 3, value: 2 },
      ],
      ratio: true,
    };
    const q2d = { mode: 'arrangement', pool: 9, places: 3, groups, first: [{ place: 3, value: 3 }], ratio: true };

    it('2b: p(E) = 24/504 = 1/21', () => {
      const g = own('count_product', q2b);
      const t = mutationsFor(g);
      expect(g.cards).toEqual(['kind', 'first', 'product', 'ratio']);
      expect(value(g, 'result')).toBe('24');
      expect(value(g, 'ratio')).toBe('1/21');
      expect(g.nodes.find(n => n.id === 'ratio')!.role).toBe('result');
      expect(g.nodes.find(n => n.id === 'result')!.role).toBe('part');
      expect(judge(g, t, 'ratio', '24/504 = 1/21')).toMatchObject({ kind: 'credit', completes: true });
      expect(judge(g, t, 'ratio', '504/24 = 21')).toMatchObject({
        kind: 'mutation',
        id: 'swap_numerator_denominator',
      });
      expect(judge(g, t, 'ratio', '24/84 = 2/7')).toMatchObject({
        kind: 'mutation',
        id: 'ordered_instead_of_groups',
      });
      slipsKnown(g);
    });

    it('2d: p(G) = 112/504 = 2/9', () => {
      const g = own('count_product', q2d);
      const t = mutationsFor(g);
      expect(g.cards).toEqual(['kind', 'first', 'rest', 'product', 'ratio']);
      expect(value(g, 'result')).toBe('112');
      expect(value(g, 'ratio')).toBe('2/9');
      expect(judge(g, t, 'ratio', '112/504 = 2/9')).toMatchObject({ kind: 'credit', completes: true });
      expect(judge(g, t, 'ratio', '9 × 8 × 7 = 504')).toMatchObject({ kind: 'support' });
    });

    it('3c: p(I) = 1 − 343/729 with atLeastOneOf', () => {
      const g = own('count_product', { mode: 'repeat', pool: 9, places: 3, atLeastOneOf: 2, ratio: true });
      const t = mutationsFor(g);
      expect(g.cards).toEqual(['kind', 'none', 'subtract', 'ratio']);
      expect(value(g, 'ratio')).toBe('386/729');
      expect(judge(g, t, 'ratio', '1 − 343/729 = 386/729')).toMatchObject({ kind: 'credit', completes: true });
      expect(judge(g, t, 'ratio', '343/729')).toMatchObject({ kind: 'mutation', id: 'forgot_one_minus' });
      slipsKnown(g);
    });

    it('is absent by default, and refuses a ratio that is always 1', () => {
      expect(own('count_product', { ...q2b, ratio: false }).cards).toEqual(['kind', 'first', 'product']);
      expect(() => own('count_product', { mode: 'arrangement', pool: 9, places: 3, ratio: true })).toThrow();
      expect(() => own('count_product', { ...q2b, ratio: 'yes' })).toThrow();
    });
  });

  describe('count_choose_then_fill chosen2: ANANAS (2c)', () => {
    const args = { places: 6, chosen: 3, chosen2: 2, fill: 1 };
    const g = own('count_choose_then_fill', args);
    const t = mutationsFor(g);

    it('C(6,3) × C(3,2) × 1 = 60', () => {
      expect(g.cards).toEqual(['choose', 'choose2', 'fill', 'product']);
      expect(value(g, 'choose')).toBe('20');
      expect(value(g, 'choose2')).toBe('3');
      expect(value(g, 'fill')).toBe('1');
      expect(value(g, 'result')).toBe('60');
      expect(callValue('count_choose_then_fill', 'choose2', args)).toBe('3');
      expect(callValue('count_choose_then_fill', 'product', args)).toBe('60');
      expect(judge(g, t, 'choose2', 'C(3,2) = 3')).toMatchObject({ kind: 'credit', completes: true });
      expect(judge(g, t, 'product', 'C(6,3) × C(3,2) = 20 × 3 = 60')).toMatchObject({
        kind: 'credit',
        completes: true,
      });
      expect(judge(g, t, 'product', '20 × 3 × 1 = 60')).toMatchObject({ kind: 'credit', completes: true });
    });

    it('names the slips of the second choice', () => {
      expect(judge(g, t, 'choose2', 'C(6,2) = 15')).toMatchObject({ kind: 'mutation', id: 'rest_among_all' });
      expect(judge(g, t, 'product', '6! = 720')).toMatchObject({
        kind: 'mutation',
        id: 'ordered_instead_of_groups',
      });
      expect(judge(g, t, 'product', '20 + 3 = 23')).toMatchObject({
        kind: 'mutation',
        id: 'add_instead_of_multiply',
      });
      slipsKnown(g);
    });

    it('leaves the one-choice questions as they were, and refuses no one left to fill', () => {
      expect(own('count_choose_then_fill', { places: 10, chosen: 4, fill: 2 }).cards).toEqual([
        'choose',
        'fill',
        'product',
      ]);
      expect(() => own('count_choose_then_fill', { places: 6, chosen: 3, chosen2: 3, fill: 1 })).toThrow();
    });
  });
});
