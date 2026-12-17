/**
 * Pack L, statistics (docs/content/PACK_L_PLAN.md (c)): `tpl.stats_two`
 * (`st_two`) through the board's own judge (`evaluateLine`), the statistics
 * point and line reader (statsLine.ts), the cloud drawing (placeLine.ts) and
 * their build checks. The lines are those of the pilot 4s-ps-stat-1.
 */
import { EngineError } from '../engine/rational';
import { MisconceptionLibrarySchema } from '../content/schema';
import statsLibrary from '../content/methodMutations.stats.misconceptions.json';
import { StatsDistributionPropsSchema } from '../components/stats/statsDistributionSchema';
import { evaluateLine } from './frame';
import { notationOf, type Graph } from './graph';
import { mutationsFor } from './mutations';
import { judgePlaceLine, placeComponentOf } from './placeLine';
import { buildGraphFor } from './templates';
import './library';

const build = (template: string, args: object): Graph => buildGraphFor({ template, args: args as never }, { inputs: {} });

function play(g: Graph, card: string, lines: string[]): string[] {
  const table = mutationsFor(g);
  const accepted: string[] = [];
  const credited = new Set<string>();
  return lines.map(raw => {
    const o = evaluateLine({ raw, graph: g, table, card, credited, accepted }).outcome;
    if (o.kind === 'support' || o.kind === 'credit') {
      accepted.push(raw);
    }
    if (o.kind === 'credit') {
      credited.add(o.node.id);
    }
    const code = o.kind === 'mutation' ? o.id : o.kind === 'mismatch' ? String(o.at) : undefined;
    return code ? `${o.kind}:${code}` : o.kind;
  });
}

const DATA = {
  x: [1, 2, 3, 4, 5, 6],
  y: [12, 15, 17, 21, 24, 27],
  groups: { G1: [1, 2, 3], G2: [4, 5, 6] },
  fit: { kind: 'ls', round: 2 },
};
const GRID = { x: [0, 8], y: [0, 34], stepX: 0.5, stepY: 2 };

describe('tpl.st_two: values (4s-ps-stat-1)', () => {
  it('credits x̄ and ȳ, exact or decimal', () => {
    const g = build('st_two', { data: DATA, values: [{ q: 'mean(x)', label: '\\bar x' }, { q: 'mean(y)', label: '\\bar y' }] });
    expect(play(g, 'value', ['(1+2+3+4+5+6)/6 = 21/6', '21/6 = 7/2'])).toEqual(['support', 'credit']);
    expect(play(g, 'value', ['3,5'])).toEqual(['credit']);
    expect(play(g, 'value2', ['(12+15+17+21+24+27)/6 = 58/3'])).toEqual(['credit']);
  });

  it('V(x): credits the formula, names − x̄² forgotten and x̄ not squared', () => {
    const g = build('st_two', { data: DATA, values: [{ q: 'var(x)', label: 'V(x)' }] });
    expect(play(g, 'value', ['91/6 - (7/2)^2 = 35/12'])).toEqual(['credit']);
    expect(play(g, 'value', ['91/6'])).toEqual(['mutation:st_var_no_mean']);
    expect(play(g, 'value', ['91/6 - 7/2'])).toEqual(['mutation:st_var_mean_not_squared']);
  });

  it('cov, a, b and r rounded: the slips of the pack', () => {
    const g = build('st_two', {
      data: DATA,
      values: [
        { q: 'cov', label: 'cov(x,y)' },
        { q: 'a', label: 'a', round: { places: 2 } },
        { q: 'r', label: 'r', round: { places: 3 } },
      ],
      idea: false,
      conclude: false,
    });
    expect(play(g, 'value', ['459/6 - 7/2 * 58/3 = 53/6'])).toEqual(['credit']);
    expect(play(g, 'value', ['459/6'])).toEqual(['mutation:st_cov_no_product']);
    expect(play(g, 'value2', ['(53/6)/(35/12) = 106/35'])).toEqual(['credit']);
    expect(play(g, 'approx2', ['3,03'])).toEqual(['credit']);
    expect(play(g, 'approx3', ['0,997'])).toEqual(['credit']);
  });

  it('calc: only the rounded card (the calculator value)', () => {
    const g = build('st_two', { data: DATA, values: [{ q: 'r', label: 'r', round: { places: 3 }, calc: true }] });
    expect(g.nodes.map(n => n.id)).toEqual(['approx']);
    expect(play(g, 'approx', ['0,997'])).toEqual(['credit']);
    expect(play(g, 'approx', ['0,113'])).toEqual(['mutation:st_r_no_root']);
  });

  it('an estimate with the rounded line; the year in place of the rank', () => {
    const g = build('st_two', { data: DATA, values: [{ q: 'fit(8)', label: 'y', year: 2028 }] });
    expect(play(g, 'value', ['3,03 × 8 + 8,73 = 32,97'])).toEqual(['credit']);
    expect(play(g, 'value', ['3,03 × 2028 + 8,73'])).toEqual(['mutation:st_year_rank']);
  });

  it('Mayer: the slope through G1 and G2', () => {
    const g = build('st_two', { data: DATA, values: [{ q: 'mean(y,G1)', label: 'y_{G_1}' }, { q: 'slope(G1,G2)', label: 'a' }] });
    expect(play(g, 'value', ['(12+15+17)/3 = 44/3'])).toEqual(['credit']);
    expect(play(g, 'value2', ['(24 - 44/3)/(5 - 2) = 28/9'])).toEqual(['credit']);
  });
});

describe('tpl.st_two: the mean point and the line (statsLine.ts)', () => {
  it('G: exact, rounded, swapped', () => {
    const g = build('st_two', { data: DATA, point: { name: 'G', x: 'mean(x)', y: 'mean(y)', round: 2 } });
    expect(play(g, 'point', ['G(7/2 ; 58/3)'])).toEqual(['credit']);
    expect(play(g, 'point', ['G(3,5 ; 19,33)'])).toEqual(['credit']);
    expect(play(g, 'point', ['G(58/3 ; 7/2)'])).toEqual(['mutation:st_point_swap']);
    expect(play(g, 'point', ['H(3,5 ; 19,33)'])[0]).not.toBe('credit');
    expect(notationOf(g.nodes[0]!)).toEqual({ exact: true, geo: { points: ['G'], repere: true } });
  });

  it('the least-squares line: rounded is final, the exact line is a step, swaps and b from rounded a are named', () => {
    const g = build('st_two', { data: DATA, line: { name: 'D', kind: 'ls', round: 2 } });
    expect(play(g, 'line', ['y = 106/35 x + 131/15', 'y = 3,03x + 8,73'])).toEqual(['support', 'credit']);
    expect(play(g, 'line', ['D : y = 3,03x + 8,73'])).toEqual(['credit']);
    expect(play(g, 'line', ['y = 8,73x + 3,03'])).toEqual(['mutation:st_line_swap']);
    expect(play(g, 'line', ['y = 3,03x + 8,7'])[0]).not.toBe('credit');
    expect(notationOf(g.nodes[0]!)).toEqual({ exact: true, geo: { points: [], repere: true, xy: true } });
  });

  it("b from the rounded a, when it rounds otherwise (4s-ps-stat-2's B)", () => {
    const g = build('st_two', {
      data: { x: [0, 1, 2, 3, 4, 5], y: ['0,88', '1,31', '1,70', '2,12', '2,53', '2,95'] },
      line: { name: 'D', kind: 'ls', round: 2, letters: { x: 'x', y: 'z' } },
    });
    expect(play(g, 'line', ['z = 0,41x + 0,88'])).toEqual(['credit']);
  });

  it('Mayer in the paper letters', () => {
    const g = build('st_two', { data: DATA, line: { name: '(G1G2)', kind: 'mayer', groups: ['G1', 'G2'], letters: { x: 'X', y: 'Y' } } });
    expect(play(g, 'line', ['Y = 28/9 X + 76/9'])).toEqual(['credit']);
    expect(notationOf(g.nodes[0]!)).toMatchObject({ realLetters: ['X', 'Y'] });
  });
});

describe('tpl.st_two: drawings on StatsDistribution', () => {
  it('the cloud, judged as a set; G; the line by two taps', () => {
    const g = build('st_two', {
      data: DATA,
      grid: GRID,
      place: [{ draw: 'cloud' }, { draw: 'G', shown: ['cloud'] }, { draw: 'D', shown: ['cloud', 'G'] }],
    });
    const [cloud, gp, line] = g.nodes;
    expect(placeComponentOf(cloud!.place!.board).component).toBe('StatsDistribution');
    for (const n of g.nodes) {
      expect(StatsDistributionPropsSchema.safeParse(placeComponentOf(n.place!.board).props).success).toBe(true);
    }
    expect(JSON.stringify(placeComponentOf(cloud!.place!.board).props)).not.toContain('"y":21');
    const all = 'M1(6;27) M2(1;12) M3(2;15) M4(3;17) M5(4;21) M6(5;24)';
    expect(judgePlaceLine(cloud!.place!, all)).toEqual({ kind: 'right' });
    expect(judgePlaceLine(cloud!.place!, 'M1(1;12) M2(2;15)')).toMatchObject({ kind: 'wrong', code: 'place_missing' });
    expect(judgePlaceLine(cloud!.place!, 'M1(1;14) M2(2;15)')).toMatchObject({ kind: 'wrong', id: 'M1', code: 'place_off' });
    expect(judgePlaceLine(gp!.place!, 'G(3,5;20)')).toEqual({ kind: 'right' });
    expect(judgePlaceLine(gp!.place!, 'G(3;20)')).toMatchObject({ kind: 'wrong' });
    expect(judgePlaceLine(line!.place!, '(D):(0;8)(8;32)')).toEqual({ kind: 'right' });
    expect(judgePlaceLine(line!.place!, '(D):(0;8)(8;20)')).toMatchObject({ kind: 'wrong' });
  });
});

describe('tpl.st_two: build checks', () => {
  it('refuses what it cannot compute or check', () => {
    expect(() => build('st_two', { data: DATA, values: [{ q: 'nope' }] })).toThrow(EngineError);
    expect(() => build('st_two', { data: DATA, values: [{ q: 'mean(x)', goals: ['3'] }] })).toThrow(/not/);
    expect(() => build('st_two', { data: DATA, values: [{ q: 'r', calc: true }] })).toThrow(/round/);
    expect(() => build('st_two', { data: DATA, facts: [{ kind: 'weak' }] })).toThrow();
    expect(() => build('st_two', { data: DATA, values: [{ q: 'cov' }], facts: [{ kind: 'weak' }] })).toThrow(/strong/);
    expect(() => build('st_two', { data: DATA, values: [{ q: 'cov' }], facts: [{ kind: 'strong' }, { kind: 'on_line', point: 'G', groups: ['G1', 'G2'] }] })).not.toThrow();
    expect(() => build('st_two', { data: DATA, grid: { ...GRID, y: [0, 20] }, place: [{ draw: 'cloud' }] })).toThrow(/off the grid/);
  });

  it('the slips library reads', () => {
    expect(MisconceptionLibrarySchema.safeParse(statsLibrary).success).toBe(true);
  });
});

// The pilot 4s-ps-stat-1, part by part: the args of its JSON and his lines.
describe('the pilot 4s-ps-stat-1 (every part)', () => {
  const PGRID = { x: [0, 8], y: [8, 34], stepX: 0.5, stepY: 1 };
  const MAYER = { ...DATA, fit: { kind: 'mayer', groups: ['G1', 'G2'] } };
  const cardsOf = (g: Graph) => g.cards;

  it('1: the cloud (idea, place1, conclude)', () => {
    const g = build('st_two', { data: DATA, grid: PGRID, place: [{ draw: 'cloud' }] });
    expect(cardsOf(g)).toEqual(['idea', 'place1', 'conclude']);
    expect(judgePlaceLine(g.nodes[0]!.place!, 'M1(1;12) M2(2;15) M3(3;17) M4(4;21) M5(5;24) M6(6;27)')).toEqual({ kind: 'right' });
  });

  it('2: x̄, ȳ, G and G placed', () => {
    const g = build('st_two', {
      data: DATA,
      grid: PGRID,
      values: [{ q: 'mean(x)', label: '\\bar x' }, { q: 'mean(y)', label: '\\bar y' }],
      point: { name: 'G', x: 'mean(x)', y: 'mean(y)', round: 2 },
      place: [{ draw: 'G', shown: ['cloud'] }],
      idea: false,
      conclude: false,
    });
    expect(cardsOf(g)).toEqual(['value', 'value2', 'point', 'place1']);
    expect(play(g, 'value2', ['(12 + 15 + 17 + 21 + 24 + 27)/6 = 116/6 = 58/3'])).toEqual(['credit']);
    expect(play(g, 'point', ['G(3,5 ; 58/3)'])).toEqual(['credit']);
    expect(judgePlaceLine(g.nodes[3]!.place!, 'G(3,5;19)')).toEqual({ kind: 'right' });
  });

  it('3.a: V(x), cov and r (calculator)', () => {
    const g = build('st_two', {
      data: DATA,
      values: [
        { q: 'var(x)', label: 'V(x)' },
        { q: 'cov', label: '\\operatorname{cov}(x,y)' },
        { q: 'r', label: 'r', round: { places: 3 }, calc: true },
      ],
    });
    expect(cardsOf(g)).toEqual(['idea', 'value', 'value2', 'approx3', 'conclude']);
    expect(play(g, 'value', ['91/6 - 3,5^2 = 35/12'])).toEqual(['credit']);
    expect(play(g, 'value2', ['459/6 - 3,5 × 58/3 = 53/6'])).toEqual(['credit']);
    expect(play(g, 'approx3', ['0,997'])).toEqual(['credit']);
  });

  it('3.b: r strong (facts), r recalled', () => {
    const g = build('st_two', { data: DATA, values: [{ q: 'r', label: 'r', round: { places: 3 }, calc: true }], facts: [{ kind: 'strong' }] });
    expect(cardsOf(g)).toEqual(['idea', 'approx', 'conclude']);
  });

  it('4: a, b and D (5 cards)', () => {
    const g = build('st_two', {
      data: DATA,
      values: [
        { q: 'a', label: 'a', round: { places: 2 } },
        { q: 'b', label: 'b', round: { places: 2 } },
      ],
      line: { name: 'D', kind: 'ls', round: 2 },
      idea: false,
      conclude: false,
    });
    expect(cardsOf(g)).toEqual(['value', 'approx', 'value2', 'approx2', 'line']);
    expect(play(g, 'value', ['(53/6)/(35/12) = 106/35'])).toEqual(['credit']);
    expect(play(g, 'approx', ['3,03'])).toEqual(['credit']);
    expect(play(g, 'value2', ['58/3 - 106/35 × 3,5 = 131/15'])).toEqual(['credit']);
    expect(play(g, 'approx2', ['8,73'])).toEqual(['credit']);
    expect(play(g, 'line', ['y = 3,03x + 8,73'])).toEqual(['credit']);
  });

  it('4 (suite): D drawn through G', () => {
    const g = build('st_two', { data: DATA, grid: PGRID, place: [{ draw: 'D', shown: ['cloud', 'G'] }] });
    expect(cardsOf(g)).toEqual(['idea', 'place1', 'conclude']);
    expect(judgePlaceLine(g.nodes[0]!.place!, '(D):(1;12)(7;30)')).toEqual({ kind: 'right' });
  });

  it('5.a: the estimate for 2026 (rank 8), the year slip', () => {
    const g = build('st_two', { data: DATA, values: [{ q: 'fit(8)', label: 'y', year: 2026 }] });
    expect(cardsOf(g)).toEqual(['idea', 'value', 'conclude']);
    expect(play(g, 'value', ['3,03 × 8 + 8,73 = 32,97'])).toEqual(['credit']);
    expect(play(g, 'value', ['3,03 × 2026 + 8,73'])).toEqual(['mutation:st_year_rank']);
  });

  it('6.a: Mayer: ȳ of G1, the slope, (G1G2)', () => {
    const g = build('st_two', {
      data: DATA,
      values: [{ q: 'mean(y,G1)', label: 'y_{G_1}' }, { q: 'slope(G1,G2)', label: 'a' }],
      line: { name: '(G1G2)', kind: 'mayer', groups: ['G1', 'G2'] },
      conclude: false,
    });
    expect(cardsOf(g)).toEqual(['idea', 'value', 'value2', 'line']);
    expect(play(g, 'value2', ['(24 - 44/3)/(5 - 2) = 28/9'])).toEqual(['credit']);
    expect(play(g, 'line', ['y = 28/9 (x - 5) + 24'])).toEqual(['credit']);
    expect(play(g, 'line', ['y = 28/9 x + 76/9'])).toEqual(['credit']);
  });

  it('6.b: G on (G1G2)', () => {
    const g = build('st_two', {
      data: MAYER,
      values: [{ q: 'fitexact(7/2)', label: 'y' }],
      facts: [{ kind: 'on_line', point: 'G', groups: ['G1', 'G2'] }],
    });
    expect(play(g, 'value', ['28/9 × 3,5 + 76/9 = 174/9 = 58/3'])).toEqual(['credit']);
  });

  it('6.c: the Mayer estimate for 2026', () => {
    const g = build('st_two', { data: MAYER, values: [{ q: 'fitexact(8)', label: 'y', round: { places: 2 }, year: 2026 }] });
    expect(cardsOf(g)).toEqual(['idea', 'value', 'approx', 'conclude']);
    expect(play(g, 'value', ['28/9 × 8 + 76/9 = 300/9 = 100/3'])).toEqual(['credit']);
    expect(play(g, 'approx', ['33,33'])).toEqual(['credit']);
  });
});

describe('tpl.st_one: value steps on one series', () => {
  it('a series with counts (3s-discret-sta-2 A2): x̄, V, σ rounded, the median', () => {
    const g = build('st_one', {
      data: { values: [0, 2, 4, 6], counts: [9, 15, 16, 10] },
      values: [{ q: 'mean', label: '\\bar x' }, { q: 'var', label: 'V' }, { q: 'sd', label: '\\sigma', round: { places: 2 } }],
      idea: false,
      conclude: false,
    });
    expect(play(g, 'value', ['(0 × 9 + 2 × 15 + 4 × 16 + 6 × 10)/50 = 154/50 = 3,08'])).toEqual(['credit']);
    expect(play(g, 'value2', ['676/50 - 3,08^2 = 4,0336'])).toEqual(['credit']);
    expect(play(g, 'value2', ['676/50'])).toEqual(['mutation:st_var_no_mean']);
    expect(play(g, 'approx3', ['2,01'])).toEqual(['credit']);
    const m = build('st_one', { data: { values: [0, 2, 4, 6], counts: [9, 15, 16, 10] }, values: [{ q: 'median', label: 'Me' }] });
    expect(play(m, 'value', ['4'])).toEqual(['credit']);
  });

  it('refuses a point, a line or a drawing (slice L2)', () => {
    expect(() => build('st_one', { data: { values: [1, 2] }, values: [{ q: 'mean' }], point: { name: 'G', x: 'mean', y: 'mean' } })).toThrow(/L2/);
  });
});
