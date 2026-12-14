/**
 * Pack G1, the claims half (docs/content/PACK_G_PLAN.md (c) G1 2-5):
 * `tpl.geo_values`, `tpl.areas` and `tpl.geo_claims` played through the
 * board's own judge (`evaluateLine`), on 1s-thales-2, 1s-ang-1 and a free
 * triangle; the build checks (values fixed, final forms, claims true, claim
 * cards, reasons bound to the figure); the pad's notation.
 */
import { EngineError } from '../engine/rational';
import type { PointDef } from '../engine/geo2d';
import { evaluateLine } from './frame';
import { notationOf, stepNotationOf, type Graph } from './graph';
import { mutationsFor } from './mutations';
import { buildGraphFor } from './templates';
import { geoProofIssues } from './templatesGeo';
import { apply, deserialize, emptyEditor, serialize, toLine, type Key } from '../lesson/lines/editor';
import { padLayers } from '../lesson/worksheet/keys';
import { checkGeoClaim, figureOf, readGeoClaim } from '../engine/geoClaims';
import { claimWords } from '../engine/geoWords';
import './library';

const POLES: PointDef[] = [
  { id: 'A', at: [0, 0] },
  { id: 'D', at: [9, 0] },
  { id: 'B', at: [0, 6] },
  { id: 'C', at: [9, 3] },
  { id: 'O', inter: [['B', 'D'], ['C', 'A']] },
  { id: 'H', foot: { of: 'O', on: ['A', 'D'] } },
  { id: 'P', along: ['B', 'D'], k: 1 / 3 },
  { id: 'Q', at: [0, 4] },
];
const ANGLES: PointDef[] = [
  { id: 'B', at: [0, 0] },
  { id: 'C', at: [7, 0] },
  { id: 'X', hidden: true, polar: { centre: 'B', r: 1, deg: 60 } },
  { id: 'Y', hidden: true, polar: { centre: 'C', r: 1, deg: 140 } },
  { id: 'A', inter: [['B', 'X'], ['C', 'Y']] },
  { id: 'W', hidden: true, polar: { centre: 'B', r: 1, deg: 30 } },
  { id: 'D', inter: [['B', 'W'], ['A', 'C']] },
  { id: 'E', parallel: { through: 'D', to: ['B', 'C'] }, meets: ['A', 'B'] },
  { id: 'F', parallel: { through: 'D', to: ['A', 'B'] }, meets: ['B', 'C'] },
];
const FREE: PointDef[] = [
  { id: 'A', free: true, at: [0, 4] },
  { id: 'B', free: true, at: [-3, 0] },
  { id: 'C', free: true, at: [3, 0] },
  { id: 'I', mid: ['A', 'C'] },
  { id: 'J', mid: ['A', 'B'] },
];

const build = (template: string, args: object): Graph =>
  buildGraphFor({ template, args: args as never }, { inputs: {} });

/** His lines on one card, played in order: each outcome's kind (and its code). */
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
    const code = o.kind === 'expr_wrong' ? o.place?.code : o.kind === 'relation_note' ? o.code : o.kind === 'mutation' ? o.id : undefined;
    return code ? `${o.kind}:${code}` : o.kind;
  });
}

describe('tpl.geo_values: value lines with point names', () => {
  // 1s-thales-2 1b: BD by Pythagore, exact then rounded.
  const g = build('geo_values', {
    figure: POLES,
    ref: 'BD',
    target: '3*sqrt(13)',
    goals: ['sqrt(117)'],
    knownWrong: [{ expr: 'AB + AD', id: 'pythagore_sans_carres' }],
    round: { places: 2 },
    reasons: [{ card: 'gl.pythagore', bind: { A: 'A', B: 'B', C: 'D' } }],
  });

  it('the paper\'s lines: a step on the way, then the length in its exact form', () => {
    expect(play(g, 'compute', ['BD² = AB² + AD² = 36 + 81 = 117', 'BD = √117 = 3√13'])).toEqual(['support', 'credit']);
    expect(play(g, 'compute', ['BD^(2) = AB^(2) + AD^(2) = 117', 'BD = sqrt(117) = 3*sqrt(13)'])).toEqual(['support', 'credit']);
    // √117 is also a final form; a number alone without BD named is not the end.
    expect(play(g, 'compute', ['sqrt(117) = 3*sqrt(13)'])).toEqual(['support']);
    expect(play(g, 'compute', ['BD = sqrt(117)'])).toEqual(['credit']);
  });

  it('a false «=» is a mismatch; a known slip is named', () => {
    expect(play(g, 'compute', ['BD² = AB² + AD² = 36 + 81 = 118'])).toEqual(['mismatch']);
    expect(play(g, 'compute', ['BD = AB + AD = 15'])).toEqual(['mutation:pythagore_sans_carres']);
    expect(play(g, 'compute', ['BD = 3,6'])).toEqual(['mismatch']);
    expect(play(g, 'compute', ['BD + Z = 3'])).toEqual(['unreadable']);
  });

  it('the rounded value on its own card, and the pad: exact keys, the points, the angle hat', () => {
    const approx = g.nodes.find(n => n.id === 'approx')!;
    expect(approx.forms).toEqual(['10,82']);
    expect(g.cards).toEqual(['idea', 'compute', 'approx', 'conclude']);
    expect(stepNotationOf(g, 'compute')).toEqual({
      exact: true,
      geo: { points: ['A', 'D', 'B', 'C', 'O', 'H', 'P', 'Q'], angles: true },
    });
  });

  it('angles in degrees (1s-ang-1 1.ii and 2b), with a «Montrer que» given', () => {
    const a = build('geo_values', {
      figure: ANGLES,
      values: [
        { ref: 'ang(BAC)', target: '80' },
        { ref: 'ang(ADB)', target: '70' },
        { ref: 'ang(EDB)', target: '30', given: true },
      ],
    });
    expect(a.cards).toEqual(['idea', 'compute', 'compute2', 'compute3', 'conclude']);
    expect(play(a, 'compute', ['ang(BAC) = 180 − ang(ABC) − ang(ACB) = 180 − 60 − 40 = 80'])).toEqual(['credit']);
    expect(play(a, 'compute', ['BAC^ = 180 - 60 - 40 = 80°'])).toEqual(['credit']);
    expect(play(a, 'compute', ['ang(BAC) = 180 - 60 - 40 = 90'])).toEqual(['mismatch']);
    expect(play(a, 'compute2', ['ang(ADB) = 180 - ang(BAD) - ang(ABD) = 180 - 80 - 30 = 70'])).toEqual(['credit']);
    // «Montrer que EDB = 30°»: the goal alone is a copy of the question.
    expect(play(a, 'compute3', ['ang(EDB) = 30'])).toEqual(['skipped']);
    expect(play(a, 'compute3', ['ang(EDB) = ang(DBC) = 30'])).toEqual(['credit']);
    expect(notationOf(a.nodes[0]!)?.geo?.points).toEqual(['B', 'C', 'A', 'D', 'E', 'F']);
  });

  it('refuses content the figure does not support', () => {
    expect(() => build('geo_values', { figure: POLES, ref: 'BD', target: '3*sqrt(12)' })).toThrow(/is not BD/);
    expect(() => build('geo_values', { figure: POLES, ref: 'BD', target: '3*sqrt(13)', knownWrong: [{ expr: 'sqrt(117)', id: 'x' }] })).toThrow(/is not wrong/);
    expect(() => build('geo_values', { figure: POLES, ref: 'BZ', target: '1' })).toThrow(EngineError);
    expect(() => build('geo_values', { figure: FREE, ref: 'AB', target: '5' })).toThrow(/changes with the figure/);
    expect(() => build('geo_values', { figure: POLES, ref: 'BD', target: '3*sqrt(13)', reasons: [{ card: 'gl.pythagore', bind: { A: 'B', B: 'A', C: 'D' } }] })).toThrow(/does not apply here/);
    expect(() => build('geo_values', { figure: POLES, ref: 'BD', target: '3*sqrt(13)', claim: '(AB) // (DC)' })).toThrow(/geo_claims/);
  });
});

describe('tpl.areas', () => {
  it('an area and a perimeter of the figure, by point names', () => {
    const g = build('areas', {
      figure: POLES,
      values: [
        { ref: 'aire(ABD)', target: '27' },
        { ref: 'AB + BD + DA', target: '15 + 3*sqrt(13)' },
      ],
    });
    expect(play(g, 'compute', ['aire(ABD) = AB*AD/2 = 6*9/2 = 27'])).toEqual(['credit']);
    expect(play(g, 'compute', ['aire(ABD) = AB*AD = 54'])).toEqual(['mismatch']);
    expect(play(g, 'compute2', ['AB + BD + DA = 6 + 3√13 + 9 = 15 + 3√13'])).toEqual(['credit']);
    expect(g.nodes[0]!.nameKey).toBe('geoNode.area');
  });

  it('the scale rule is a claim: lengths × k, areas × k²', () => {
    // H is at 1/3 of [DA] and O at 1/3 of [DB]: the triangle DHO is DAB scaled by 1/3.
    const g = build('geo_claims', { figure: POLES, claim: 'aire(DHO) = (1/3)^2*aire(DAB)' });
    expect(play(g, 'claim', ['aire(DHO) = (1/9)*aire(DAB)'])).toEqual(['credit']);
    expect(play(g, 'claim', ['aire(DHO) = (1/3)*aire(DAB)'])).toEqual(['expr_wrong:geo_false']);
  });
});

describe('tpl.geo_claims: claims about the figure', () => {
  // 1s-thales-2 1a and 4a.
  const g = build('geo_claims', {
    figure: POLES,
    claims: [
      { claim: '(AB) // (DC)', knownWrong: [{ claim: '(AB) ⟂ (DC)', id: 'parallele_perpendiculaire' }] },
      { claim: '(PQ) // (AD)' },
    ],
    cards: [
      { text: '(PQ) // (AD)', truth: 'true' },
      { text: '(PQ) // (BD)', truth: 'false' },
    ],
    reasons: [
      { card: 'gl.deux-perpendiculaires', bind: { A: 'A', B: 'B', C: 'D', D: 'C', E: 'A', F: 'D' } },
      { card: 'gl.thales-reciproque', bind: { A: 'B', M: 'Q', B: 'A', N: 'P', C: 'D' } },
    ],
  });

  it('the claim written any way that says it is right; another true claim is not the step', () => {
    expect(play(g, 'claim', ['(AB) // (DC)'])).toEqual(['credit']);
    expect(play(g, 'claim', ['(CD) ∥ (BA)'])).toEqual(['credit']);
    expect(play(g, 'claim', ['(AB) ⟂ (AD)'])).toEqual(['relation_note:geo_other']);
    expect(play(g, 'claim', ['(AB) ⟂ (DC)'])).toEqual(['mutation:parallele_perpendiculaire']);
    expect(play(g, 'claim', ['(AB) // (AD)'])).toEqual(['expr_wrong:geo_false']);
    expect(play(g, 'claim', ['(AB) parallèle'])).toEqual(['unreadable']);
    expect(play(g, 'claim2', ['(QP) // (DA)'])).toEqual(['credit']);
    expect(g.cards).toEqual(['idea', 'claim', 'claim2', 'conclude']);
    expect(stepNotationOf(g, 'claim')).toEqual({ geo: { points: ['A', 'D', 'B', 'C', 'O', 'H', 'P', 'Q'], claims: true } });
  });

  it('«pas toujours vrai» on a free figure, with the position where it fails', () => {
    const f = build('geo_claims', { figure: FREE, claim: '(IJ) // (BC)' });
    expect(play(f, 'claim', ['(IJ) // (BC)'])).toEqual(['credit']);
    expect(play(f, 'claim', ['ABC isocèle en A'])).toEqual(['expr_wrong:geo_sometimes']);
    const o = evaluateLine({ raw: 'ABC isocèle en A', graph: f, table: mutationsFor(f), card: 'claim', credited: new Set(), accepted: [] }).outcome;
    expect(o).toMatchObject({ kind: 'expr_wrong', figureAt: 1 });
    expect(() => build('geo_claims', { figure: FREE, claim: 'ABC isocèle en A' })).toThrow(/false in position 1/);
  });

  it('1s-ang-1: value steps before the claim (3a), the losange (4b), the médiatrice (5b)', () => {
    const a = build('geo_claims', {
      figure: ANGLES,
      values: [{ ref: 'ang(EDB)', target: '30', given: true }],
      claims: [{ claim: 'EBD isocèle en E' }, { targets: ['BEDF est un losange'] }, { claim: '(EF) ⟂ (BD)' }],
      reasons: [
        { card: 'gl.alternes-internes', bind: { A: 'E', B: 'D', C: 'B', D: 'C' } },
        { card: 'gl.deux-angles-isocele', bind: { A: 'E', B: 'B', C: 'D' } },
        { card: 'gl.parallelogramme-cotes', bind: { A: 'B', B: 'E', C: 'D', D: 'F' } },
        { card: 'gl.losange', bind: { A: 'B', B: 'E', C: 'D', D: 'F' } },
        { card: 'gl.mediatrice-deux-points', bind: { A: 'B', B: 'D', M: 'E', N: 'F' } },
      ],
    });
    expect(a.cards).toEqual(['idea', 'compute', 'claim', 'claim2', 'claim3', 'conclude']);
    expect(play(a, 'claim', ['le triangle EBD est isocèle en E'])).toEqual(['credit']);
    expect(play(a, 'claim', ['EBD isocèle en B'])).toEqual(['expr_wrong:geo_false']);
    expect(play(a, 'claim2', ['FDEB losange'])).toEqual(['credit']);
    expect(play(a, 'claim2', ['BEDF parallélogramme'])).toEqual(['relation_note:geo_other']);
    expect(play(a, 'claim3', ['(BD) ⊥ (FE)'])).toEqual(['credit']);
  });

  it('refuses false claims, wrong claim cards, and reasons that do not apply', () => {
    expect(() => build('geo_claims', { figure: POLES, claim: '(AB) // (AD)' })).toThrow(/is false/);
    expect(() => build('geo_claims', { figure: POLES, claim: '(AB) // (DC)', cards: [{ text: '(PQ) // (BD)', truth: 'true' }] })).toThrow(/not always true/);
    expect(() => build('geo_claims', { figure: POLES, claim: '(AB) // (DC)', knownWrong: [{ claim: '(DC) // (BA)', id: 'x' }] })).toThrow(/is true/);
    // The converse of Thalès bound in the wrong order (Q and P on other lines).
    expect(() =>
      build('geo_claims', { figure: POLES, claim: '(PQ) // (AD)', reasons: [{ card: 'gl.thales-reciproque', bind: { A: 'B', M: 'P', B: 'A', N: 'Q', C: 'D' } }] }),
    ).toThrow(/does not apply here/);
    expect(() => build('geo_claims', { figure: POLES, claim: '(PQ) // (AD)', reasons: [{ card: 'al.carre-positif', bind: {} }] })).toThrow(/not a geometry card/);
  });

  it('the loader refuses a proof that accepts a geometry card the block did not bind', () => {
    expect(geoProofIssues(g, ['gl.deux-perpendiculaires', 'given:poteaux'])).toEqual([]);
    expect(geoProofIssues(g, ['gl.thales'])).toEqual([
      'the geometry reason gl.thales is accepted but not bound to the figure (reasons: [{ card, bind }])',
    ]);
    // A graph with no figure: nothing to say.
    expect(geoProofIssues(build('num_exact', { ref: 'sqrt(8)', target: '2*sqrt(2)' }), ['gl.thales'])).toEqual([]);
  });
});

describe('the pad on a figure step (pack G1 keys)', () => {
  const typed = (keys: Key[]) => toLine(keys.reduce(apply, emptyEditor()).root);

  it('shows the point names, then ∠ ° 𝒜 on a value line or ∥ ⊥ ∈ on a claim line', () => {
    const value = padLayers({ notation: { exact: true, geo: { points: ['A', 'D', 'B', 'C', 'O', 'H', 'P', 'Q'], angles: true } } });
    expect(value).toHaveLength(1);
    const rows = value[0]!.rows;
    expect(rows.slice(4, 6)).toEqual([['A', 'D', 'B', 'C', 'O', 'H'], ['P', 'Q']]);
    expect(rows.at(-1)).toEqual(['\u2220', '\u00B0', '\u{1D49C}', 'sqrt', 'pow', '\u03C0']);
    const claim = padLayers({ notation: { geo: { points: ['A', 'B'], claims: true } } })[0]!.rows;
    expect(claim.at(-1)).toEqual(['\u2225', '\u22A5', '\u2208', '[', ']']);
  });

  it('the keys write lines the judges read, and they round-trip', () => {
    const g = build('geo_values', {
      figure: ANGLES,
      values: [{ ref: 'ang(BAC)', target: '80' }],
    });
    // ∠BAC = 180 − 60 − 40 = 80°
    const angle = typed(['\u2220', 'B', 'A', 'C', '=', '1', '8', '0', '-', '6', '0', '-', '4', '0', '=', '8', '0', '\u00B0']);
    expect(play(g, 'compute', [angle])).toEqual(['credit']);
    const a = build('areas', { figure: POLES, ref: 'aire(ABD)', target: '27' });
    const area = typed(['\u{1D49C}', 'A', 'B', 'D', '=', '6', '*', '9', 'div', '2', 'right', '=', '2', '7']);
    expect(play(a, 'compute', [area])).toEqual(['credit']);
    const c = build('geo_claims', { figure: POLES, claim: '(PQ) // (AD)' });
    const claim = typed(['group', 'P', 'Q', 'right', '\u2225', 'group', 'A', 'D']);
    expect(play(c, 'claim', [claim])).toEqual(['credit']);
    for (const keys of [['\u{1D49C}', 'A', 'B', 'D'], ['C', 'A', 'B'], ['choose', '5', 'right', '2']] as Key[][]) {
      const root = keys.reduce(apply, emptyEditor()).root;
      expect(deserialize(serialize(root))).toEqual(root);
    }
  });
});

describe('claim words on the pad, and «G1 = G2» (pack G1, after 1s-thales-3 and 1s-ang-3)', () => {
  const typed = (keys: Key[]) => toLine(keys.reduce(apply, emptyEditor()).root);
  const PAR: PointDef[] = [
    { id: 'A', at: [0, 0] },
    { id: 'B', at: [4, 0] },
    { id: 'C', at: [5, 3] },
    { id: 'D', at: [1, 3] },
  ];
  const TRI: PointDef[] = [
    { id: 'A', at: [1, 6] },
    { id: 'B', at: [0, 0] },
    { id: 'C', at: [8, 0] },
    { id: 'J', mid: ['B', 'C'] },
    { id: 'G', centroid: ['A', 'B', 'C'] },
    { id: 'G1', along: ['J', 'A'], k: 1 / 3 },
    { id: 'G2', along: ['J', 'A'], k: 1 / 3 },
  ];

  it('a step shows the words its claims use, each with its family (never the answer alone)', () => {
    expect(claimWords(['NMLK parallélogramme'])).toEqual([
      ' parall\u00E9logramme', ' losange', ' rectangle', ' carr\u00E9', ' trap\u00E8ze',
    ]);
    expect(claimWords(['G centre de gravité de ABC'])).toEqual([
      ' milieu de ', ' m\u00E9diatrice de ', ' bissectrice de ', ' centre de gravit\u00E9 de ',
    ]);
    expect(claimWords(['ABC isocèle en A'])).toEqual([' rectangle', ' isoc\u00E8le', ' \u00E9quilat\u00E9ral', ' en ']);
    expect(claimWords(['(PQ) // (AD)', 'I = A*C'])).toEqual([]);
    const g = build('geo_claims', { figure: PAR, claim: 'ABCD parallélogramme' });
    const words = stepNotationOf(g, 'claim')?.geo?.words;
    expect(words).toContain(' losange');
    const rows = padLayers({ notation: { geo: { points: ['A', 'B', 'C', 'D'], claims: true, words: words! } } })[0]!.rows;
    expect(rows.slice(-2)).toEqual([
      [' parall\u00E9logramme', ' losange', ' rectangle'],
      [' carr\u00E9', ' trap\u00E8ze'],
    ]);
    // A claim step with no word: no word row.
    expect(stepNotationOf(build('geo_claims', { figure: POLES, claim: '(PQ) // (AD)' }), 'claim')?.geo?.words).toBeUndefined();
  });

  it('each word goes in as one token the claim reader reads, and round-trips', () => {
    const g = build('geo_claims', {
      figure: PAR,
      claim: 'ABCD parallélogramme',
      reasons: [{ card: 'gl.parallelogramme-cotes-egaux', bind: { A: 'A', B: 'B', C: 'C', D: 'D' } }],
    });
    const par: Key[] = ['A', 'B', 'C', 'D', ' parall\u00E9logramme'];
    expect(typed(par)).toBe('ABCD parall\u00E9logramme');
    expect(play(g, 'claim', [typed(par)])).toEqual(['credit']);
    expect(play(g, 'claim', [typed(['A', 'B', 'C', 'D', ' losange'])])).toEqual(['expr_wrong:geo_false']);
    const c = build('geo_claims', { figure: TRI, claim: 'G centre de gravité de ABC' });
    const centre: Key[] = ['G', ' centre de gravit\u00E9 de ', 'A', 'B', 'C'];
    expect(play(c, 'claim', [typed(centre)])).toEqual(['credit']);
    const m = build('geo_claims', { figure: [...PAR, { id: 'I', mid: ['A', 'C'] }], claim: 'I milieu de [AC]' });
    expect(play(m, 'claim', [typed(['I', ' milieu de ', '[', 'A', 'C', ']'])])).toEqual(['credit']);
    for (const keys of [par, centre, ['A', 'B', 'C', ' isoc\u00E8le', ' en ', 'A'] as Key[]]) {
      const root = keys.reduce(apply, emptyEditor()).root;
      expect(deserialize(serialize(root))).toEqual(root);
    }
  });

  it('«G1 = G2» says two names are one point; «AB = CD» stays lengths', () => {
    const fig = figureOf(TRI);
    expect(readGeoClaim('G1 = G2', fig)).toEqual({ kind: 'same_point', a: 'G1', b: 'G2' });
    expect(checkGeoClaim(fig, readGeoClaim('G1 = G', fig)!).holds).toBe('always');
    expect(checkGeoClaim(fig, readGeoClaim('G1 = J', fig)!).holds).toBe('never');
    expect(readGeoClaim('AB = AC', fig)?.kind).toBe('equal');
    // A claim card of a pick (1s-thales-3 4.d): its truth is computed.
    expect(() =>
      build('geo_claims', {
        figure: TRI,
        claim: 'G centre de gravité de ABC',
        cards: [{ text: 'G1 = G2', truth: 'true' }, { text: 'G = G1', truth: 'true' }, { text: 'G1 = J', truth: 'false' }],
        reasons: [{ card: 'gl.centre-gravite', bind: { A: 'A', B: 'B', C: 'C', G: 'G', I: 'J' } }],
      }),
    ).not.toThrow();
  });
});
