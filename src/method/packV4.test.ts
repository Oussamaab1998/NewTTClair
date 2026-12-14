/**
 * Pack V, slice V4 (docs/content/PACK_V_PLAN.md (c)): `tpl.ps_values` and
 * `tpl.set_cards` through the board's own judge (`evaluateLine`), their build
 * checks, the scalar-product row of the pad (·, ‖□‖, cos⁻¹), the editor keys
 * and the readback.
 */
import type { PointDef } from '../engine/geo2d';
import { EngineError } from '../engine/rational';
import { evaluateLine } from './frame';
import { notationOf, type Graph } from './graph';
import { mutationsFor } from './mutations';
import { buildGraphFor } from './templates';
import { lineLatex } from './lineChain';
import { apply, emptyEditor, toLine, type Key } from '../lesson/lines/editor';
import { padLayers } from '../lesson/worksheet/keys';
import { parseLatexSubset } from '../lesson/math/latexSubset';
import './library';

/** 3s-gp-ps-3 Part B: AB = 4, AC = 3, BAC = π/3; K the foot from C, H the orthocentre, M free. */
const PART_B: PointDef[] = [
  { id: 'A', at: [0, 0] },
  { id: 'B', at: [4, 0] },
  { id: 'C', polar: { centre: 'A', r: 3, deg: 60 } },
  { id: 'K', foot: { of: 'C', on: ['A', 'B'] } },
  { id: 'Cn', hidden: true, normal: { through: 'C', to: ['A', 'B'] } },
  { id: 'Bn', hidden: true, normal: { through: 'B', to: ['A', 'C'] } },
  { id: 'H', inter: [['C', 'Cn'], ['B', 'Bn']] },
  { id: 'M', free: true, at: [5, 2] },
];
/** Part A: u = →OU, v = →OV (‖u‖ = 2, ‖v‖ = 3, u·v = −3). */
const PART_A: PointDef[] = [
  { id: 'O', hidden: true, at: [0, 0] },
  { id: 'U', hidden: true, at: [2, 0] },
  { id: 'V', hidden: true, polar: { centre: 'O', r: 3, deg: 120 } },
];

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

describe('tpl.ps_values: a value by the definition, then Al-Kashi (3s-gp-ps-3 1)', () => {
  const g = build('ps_values', {
    figure: PART_B,
    points: ['A', 'B', 'C'],
    values: [
      { ref: 'vec(AB)*vec(AC)', target: '6' },
      { ref: 'BC', target: 'sqrt(13)', knownWrong: [{ expr: '13', id: 'ps3_bc_carre' }] },
    ],
    reasons: [{ card: 'gl.al-kashi', bind: { A: 'A', B: 'B', C: 'C' } }],
  });

  it('the paper\'s lines are credited', () => {
    expect(play(g, 'compute', ['vec(AB)·vec(AC)=4×3×cos(π/3)=6'])).toEqual(['credit']);
    expect(play(g, 'compute', ['vec(AB)·vec(AC)=AB×AC×cos(π/3)', '=4×3×1/2', '=6'])).toEqual(['support', 'support', 'credit']);
    expect(play(g, 'compute2', ['BC²=AB²+AC²−2vec(AB)·vec(AC)=16+9−12=13', 'BC=√13'])).toEqual(['support', 'credit']);
  });

  it('a value not yet in its final form is on the way', () => {
    expect(play(g, 'compute', ['vec(AB)·vec(AC)=12×1/2'])).toEqual(['support']);
  });

  it('the named slips: lengths only, the Al-Kashi sign, the square for the length', () => {
    expect(play(g, 'compute', ['vec(AB)·vec(AC)=4×3'])).toEqual(['mutation:ps_lengths_product']);
    expect(play(g, 'compute2', ['BC²=AB²+AC²+2vec(AB)·vec(AC)'])).toEqual(['mutation:ps_dot_sign']);
    // The content's own slip comes first.
    expect(play(g, 'compute2', ['BC=13'])).toEqual(['mutation:ps3_bc_carre']);
  });

  it('→AB·→AC written without its arrows is named; a true line about lengths with × is not', () => {
    expect(play(g, 'compute', ['AB·AC=6'])).toEqual(['mutation:ps_lengths_product']);
    expect(play(g, 'compute', ['AB×AC×cos(π/3)=6'])).not.toEqual(['mutation:ps_lengths_product']);
  });

  it('a wrong link with no name, inside a longer line, is a mismatch', () => {
    expect(play(g, 'compute', ['vec(AB)·vec(AC)=4×3×cos(π/3)=5'])).toEqual(['mismatch:1']);
  });

  it('the pad: points, → and →0, then ·, ‖□‖, cos, cos⁻¹, √, the power and π', () => {
    const n = notationOf(g.nodes.find(x => x.planCard === 'compute')!);
    expect(n).toEqual({ exact: true, geo: { points: ['A', 'B', 'C'], vectors: true, scalar: true } });
    const rows = padLayers({ notation: n } as never)[0]!.rows.map(r => r.join(' '));
    expect(rows).toContain('vec vec0');
    expect(rows).toContain('· norm cos arccos sqrt pow π');
    expect(rows.join('|')).not.toContain('∠');
  });
});

describe('tpl.ps_values: an identity for every M (3s-gp-ps-3 2b)', () => {
  const g = build('ps_values', {
    figure: PART_B,
    points: ['A', 'B', 'C', 'M'],
    values: [{ ref: 'vec(AB)*vec(AM)', goals: ['6+vec(AB)*vec(CM)'], given: true }],
  });

  it('Chasles inside the scalar product, then the value 6', () => {
    expect(play(g, 'compute', ['vec(AB)·vec(AM)=vec(AB)·(vec(AC)+vec(CM))=vec(AB)·vec(AC)+vec(AB)·vec(CM)=6+vec(AB)·vec(CM)'])).toEqual(['credit']);
    // The goal up to order.
    expect(play(g, 'compute', ['vec(AB)·vec(AM)=vec(AB)·vec(AC)+vec(AB)·vec(CM)', '=vec(CM)·vec(AB)+6'])).toEqual(['support', 'credit']);
  });

  it('the goal copied alone finishes nothing; a line true for one M only is refused', () => {
    expect(play(g, 'compute', ['vec(AB)·vec(AM)=6+vec(AB)·vec(CM)'])).toEqual(['skipped']);
    expect(play(g, 'compute', ['vec(AB)·vec(AM)=vec(AB)·vec(CM)'])).toEqual(['mismatch:0']);
  });
});

describe('tpl.ps_values: named vectors and a named angle (3s-gp-ps-3 A1, A2)', () => {
  const g = build('ps_values', {
    figure: PART_A,
    points: [],
    named: { u: ['O', 'U'], v: ['O', 'V'] },
    angles: { 'θ': ['u', 'v'] },
    values: [
      { ref: 'cos(θ)', target: '-1/2' },
      { ref: 'θ', target: '2pi/3' },
      { ref: 'norm(vec(u)+vec(v))', target: 'sqrt(7)' },
    ],
  });

  it('cos θ by the definition, then θ by cos⁻¹, then ‖u + v‖ through its square', () => {
    expect(play(g, 'compute', ['cos(θ)=u·v/(norm(u)×norm(v))=−3/6=−1/2'])).toEqual(['credit']);
    expect(play(g, 'compute2', ['θ=arccos(−1/2)=2π/3'])).toEqual(['credit']);
    expect(play(g, 'compute3', ['norm(u+v)^(2)=norm(u)^(2)+2u·v+norm(v)^(2)=4−6+9=7', 'norm(u+v)=√7'])).toEqual(['support', 'credit']);
  });

  it('‖u + v‖ = ‖u‖ + ‖v‖ is wrong; ‖u + v‖ = 7 is the square for the length', () => {
    expect(play(g, 'compute3', ['norm(u+v)=norm(u)+norm(v)'])).toEqual(['mismatch:0']);
    expect(play(g, 'compute3', ['norm(u)+norm(v)'])).toEqual(['expr_wrong']);
    expect(play(g, 'compute3', ['norm(u+v)=7'])).toEqual(['mutation:ps_square_root']);
  });

  it('the pad shows u, v and θ beside →, and no point', () => {
    const n = notationOf(g.nodes.find(x => x.planCard === 'compute')!);
    expect(n?.geo).toEqual({ points: [], vectors: true, scalar: true, named: ['u', 'v'], greek: ['θ'] });
  });
});

describe('tpl.set_cards: the set of points M, picked among cards tested by sampling', () => {
  const args = {
    figure: PART_B,
    points: ['A', 'B', 'C', 'M'],
    values: [{ ref: 'vec(AB)*vec(AM)', goals: ['6+vec(AB)*vec(CM)'], given: true }],
    sets: [
      {
        condition: 'vec(AB)*vec(AM)=6',
        cards: [
          { text: 'la hauteur issue de C', set: { perpendicular: { through: 'C', to: ['A', 'B'] } }, truth: true },
          { text: 'la médiatrice de [AB]', set: { bisector: ['A', 'B'] }, truth: false },
          { text: 'la droite (AC)', set: { line: ['A', 'C'] }, truth: false },
        ],
      },
    ],
  };

  it('builds with its set card after the line', () => {
    expect(build('set_cards', args).cards).toEqual(['idea', 'compute', 'set', 'conclude']);
  });

  it('a card that says the wrong truth, or no true card, is refused', () => {
    const lie = JSON.parse(JSON.stringify(args));
    lie.sets[0].cards[1].truth = true;
    expect(() => build('set_cards', lie)).toThrow(/médiatrice de \[AB\]» is not the set/);
    const none = JSON.parse(JSON.stringify(args));
    none.sets[0].cards = [none.sets[0].cards[1]];
    expect(() => build('set_cards', none)).toThrow(/no card is the set/);
  });
});

describe('the build checks of ps_values', () => {
  it('a target that is not the value, a known wrong that is right, a ref that is a vector', () => {
    expect(() => build('ps_values', { figure: PART_B, values: [{ ref: 'vec(AB)*vec(AC)', target: '12' }] })).toThrow(EngineError);
    expect(() => build('ps_values', { figure: PART_B, values: [{ ref: 'vec(AB)*vec(AC)', target: '6', knownWrong: [{ expr: '12*cos(pi/3)', id: 'x' }] }] })).toThrow(/is not wrong/);
    expect(() => build('ps_values', { figure: PART_B, values: [{ ref: 'vec(AB)+vec(AC)', target: '6' }] })).toThrow(/not a number/);
  });
  it('a bound reason that does not apply is refused', () => {
    expect(() =>
      build('ps_values', {
        figure: PART_B,
        values: [{ ref: 'AK', target: '3/2' }],
        reasons: [{ card: 'gl.projete-produit-scalaire', bind: { A: 'A', B: 'B', C: 'C', K: 'H' } }],
      }),
    ).toThrow(/does not apply/);
  });
});

describe('the editor and the readback', () => {
  const type = (keys: Key[]) => toLine(keys.reduce((s, k) => apply(s, k), emptyEditor()).root);

  it('→AB · →AC, ‖u‖ and cos⁻¹ are written as the reader reads them', () => {
    expect(type(['vec', 'A', 'B', 'close', '·', 'vec', 'A', 'C', 'close'])).toBe('vec(AB)·vec(AC)');
    expect(type(['norm', 'u', 'close'])).toBe('norm(u)');
    expect(type(['arccos', '-', '1', 'close'])).toBe('arccos(-1)');
  });

  it('the board draws his line with arrows, a dot, double bars and arccos', () => {
    expect(lineLatex('vec(AB)·vec(AC)=6')).toBe('\\overrightarrow{AB} \\cdot \\overrightarrow{AC} = 6');
    expect(lineLatex('norm(u)=2')).toBe('\\left\\|\\overrightarrow{u}\\right\\| = 2');
    expect(lineLatex('vec(ED)=2vec(AB)')).toContain('\\overrightarrow{ED}');
  });

  it('the renderer draws the norm and the dot (the ‖ delimiter of the subset)', () => {
    for (const raw of ['norm(u+v)^2=7', 'vec(AB)\u00B7vec(AC)=6', 'θ=arccos(-1/2)']) {
      expect(() => parseLatexSubset(lineLatex(raw)!)).not.toThrow();
    }
  });
});
