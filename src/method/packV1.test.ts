/**
 * Pack V, slice V1 (docs/content/PACK_V_PLAN.md (b), mockup A «Flèche sur le
 * pad»): `line.vector` through the board's own judge (`evaluateLine`), the
 * templates `vec_lines` and `vec_claim` (their build checks), the arrows the
 * pinned figure draws after «Vérifier», the → key and the pad.
 */
import { EngineError } from '../engine/rational';
import type { PointDef } from '../engine/geo2d';
import { evaluateLine, reviewLine } from './frame';
import { notationOf, type Graph } from './graph';
import { mutationsFor } from './mutations';
import { buildGraphFor } from './templates';
import { judgeVectorLine, vectorArrowsOf } from './vectorLine';
import { lineLatex } from './lineChain';
import { apply, deserialize, emptyEditor, serialize, toLine, type Key } from '../lesson/lines/editor';
import { editorKey, padLayers } from '../lesson/worksheet/keys';
import { GeometryCanvasPropsSchema } from '../components/geometry/geometryCanvasSchema';
import { boardVectorArrows, withArrows } from '../hybrid/vectorArrows';
import './library';

/** 1s-somvec-1's figure: ABC free, I = B*C, J = A*C, D and E by the parallelogram rule, G, G2 = sym of G by I. */
const SOMVEC: PointDef[] = [
  { id: 'A', free: true, at: [0, 0] },
  { id: 'B', free: true, at: [6, 0] },
  { id: 'C', free: true, at: [2, 4] },
  { id: 'I', mid: ['B', 'C'] },
  { id: 'J', mid: ['A', 'C'] },
  { id: 'D', translate: { of: 'B', by: ['A', 'C'] } },
  { id: 'E', translate: { of: 'A', by: ['B', 'C'] } },
  { id: 'G', centroid: ['A', 'B', 'C'] },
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
    const code = o.kind === 'expr_wrong' ? o.place?.code : o.kind === 'relation_note' ? o.code : o.kind === 'mutation' ? o.id : o.kind === 'mismatch' ? String(o.at) : undefined;
    return code ? `${o.kind}:${code}` : o.kind;
  });
}

describe('line.vector: a chain on the figure (1s-somvec-1 3a, «Montrer que →ED = 2→AB»)', () => {
  const g = build('vec_lines', {
    figure: SOMVEC,
    ref: 'vec(ED)',
    goal: '2vec(AB)',
    given: true,
  });

  it('the paper\'s chain, in one line or line by line', () => {
    expect(play(g, 'vector', ['vec(ED)=vec(EC)+vec(CD)=vec(AB)+vec(AB)=2vec(AB)'])).toEqual(['credit']);
    expect(play(g, 'vector', ['vec(ED)=vec(EC)+vec(CD)', '=vec(AB)+vec(AB)', '=2vec(AB)'])).toEqual(['support', 'support', 'credit']);
    // A lone side continues his last line.
    expect(play(g, 'vector', ['vec(ED)=vec(EC)+vec(CD)', 'vec(AB)+vec(AB)', '2vec(AB)'])).toEqual(['support', 'support', 'credit']);
  });

  it('the goal copied alone finishes nothing; an unsimplified end is on the way', () => {
    expect(play(g, 'vector', ['vec(ED)=2vec(AB)'])).toEqual(['skipped']);
    expect(play(g, 'vector', ['vec(ED)=vec(AB)+vec(AB)'])).toEqual(['support']);
  });

  it('the named slips of mockup A, and a link false with no slip', () => {
    // →EC = →BA: the second line of the mockup (→EC = →AB on the figure).
    expect(play(g, 'vector', ['vec(ED)=vec(EC)+vec(CD)', 'vec(EC)=vec(BA)'])).toEqual(['support', 'mutation:vec_reversed']);
    expect(play(g, 'vector', ['vec(ED)=vec(EC)+vec(DC)'])).toEqual(['mutation:vec_reversed']);
    expect(play(g, 'vector', ['vec(ED)=vec(EA)+vec(CD)'])).toEqual(['mutation:vec_chasles_unchained']);
    expect(play(g, 'vector', ['vec(ED)=vec(EC)+vec(CD)=vec(AB)+vec(AC)=2vec(AB)'])).toEqual(['mismatch:1']);
    expect(play(g, 'vector', ['vec(ED)=vec(AC)'])).toEqual(['mismatch:0']);
    expect(play(g, 'vector', ['vec(ED)=vec(EC)+vec(CD)', 'vec(AC)'])).toEqual(['support', 'expr_wrong:vec_false']);
  });

  it('unreadable and repeated lines', () => {
    expect(play(g, 'vector', ['vec(EX)=vec(AB)'])).toEqual(['unreadable']);
    expect(play(g, 'vector', ['vec(ED)=vec(EC)+vec(CD)', 'vec(ED)=vec(EC)+vec(CD)'])).toEqual(['support', 'repeat']);
  });

  it('«pas toujours vrai» on a free point', () => {
    const fig: PointDef[] = [
      { id: 'A', at: [0, 0] },
      { id: 'B', at: [6, 0] },
      { id: 'M', on: { segment: ['A', 'B'] }, t: 0.5 },
    ];
    const v = judgeVectorLine({ figure: fig, ref: 'vec(AM)', goals: ['vec(MB)'], knownWrong: [] }, [], 'vec(AM)=vec(MB)');
    expect(v.kind).toBe('sometimes');
  });

  it('a decomposition on a basis (1s-somvec-1 4a: →AG on →AD)', () => {
    const d = build('vec_lines', { figure: SOMVEC, ref: 'vec(AG)', basis: ['vec(AD)'] });
    expect(play(d, 'vector', ['vec(AG)=(2/3)vec(AI)=(2/3)*(1/2)vec(AD)=(1/3)vec(AD)'])).toEqual(['credit']);
    expect(play(d, 'vector', ['vec(AG)=(2/3)vec(AI)'])).toEqual(['support']);
    expect(play(d, 'vector', ['vec(AG)=(1/2)vec(AD)'])).toEqual(['mismatch:0']);
  });

  it('a sum to →0 (4c), the midpoint without its 2 (4b)', () => {
    const z = build('vec_lines', { figure: SOMVEC, ref: 'vec(GA)+vec(GB)+vec(GC)', goal: 'vec(0)', given: true });
    expect(play(z, 'vector', ['vec(GA)+vec(GB)+vec(GC)=vec(GA)+2vec(GI)=vec(0)'])).toEqual(['credit']);
    expect(play(z, 'vector', ['vec(GA)+vec(GB)+vec(GC)=0'])).toEqual(['skipped']);
    const m = build('vec_lines', { figure: SOMVEC, ref: 'vec(GB)+vec(GC)', goal: '2vec(GI)', given: true });
    expect(play(m, 'vector', ['vec(GB)+vec(GC)=vec(GI)'])).toEqual(['mutation:vec_midpoint_half']);
  });

  it('the factored end k·(sum) finishes like the expanded one (2s-t1-ch05-1 3.a)', () => {
    const f = build('vec_lines', { figure: SOMVEC, ref: 'vec(AG)', goal: '1/3vec(AB)+1/3vec(AC)', given: true });
    const work = '3vec(GA)+vec(AB)+vec(AC)=vec(0)';
    expect(play(f, 'vector', [work, 'vec(AG)=1/3(vec(AB)+vec(AC))'])).toEqual(['support', 'credit']);
    expect(play(f, 'vector', [work, 'vec(AG)=(vec(AB)+vec(AC))/3'])).toEqual(['support', 'credit']);
    expect(play(f, 'vector', [work, 'vec(AG)=1/3vec(AB)+1/3vec(AC)'])).toEqual(['support', 'credit']);
    // A sum with a vector twice, or a wrong number, is not an end.
    expect(play(f, 'vector', [work, 'vec(AG)=1/3(vec(AB)+vec(AB)+vec(BC))'])).toEqual(['support', 'support']);
    expect(play(f, 'vector', [work, 'vec(AG)=2/3(vec(AB)+vec(AC))'])[1]).not.toBe('credit');
  });

  it('a right line on a similar question is credit', () => {
    expect(reviewLine(g, mutationsFor(g), 'vec(ED)=vec(EC)+vec(CD)=2vec(AB)', new Set())).toEqual({ outcome: 'credit', nodeId: 'vector' });
    expect(reviewLine(g, mutationsFor(g), 'vec(EC)=vec(BA)', new Set())).toMatchObject({ outcome: 'slip', id: 'vec_reversed' });
  });
});

describe('vec_claim and the build checks', () => {
  it('a vector step then a claim (2b: →CD + →CE = →0, so C is the midpoint of [DE])', () => {
    const g = build('vec_claim', {
      figure: SOMVEC,
      ref: 'vec(CD)+vec(CE)',
      goal: 'vec(0)',
      given: true,
      claims: [{ claim: 'C = D*E', knownWrong: [{ claim: 'C = A*B', id: 'milieu_faux' }] }],
      reasons: [{ card: 'gl.milieu-vecteurs', bind: { A: 'D', B: 'E', I: 'C' } }],
    });
    expect(g.cards).toEqual(['idea', 'vector', 'claim', 'conclude']);
    expect(play(g, 'vector', ['vec(CD)+vec(CE)=vec(AB)+vec(BA)=vec(AA)'])).toEqual(['support']);
    expect(play(g, 'vector', ['vec(CD)+vec(CE)=vec(AB)+vec(BA)=vec(0)'])).toEqual(['credit']);
    expect(play(g, 'claim', ['C = D*E'])).toEqual(['credit']);
  });

  it('refuses a content mistake', () => {
    const bad = (args: object, template = 'vec_lines') => () => build(template, { figure: SOMVEC, ...args });
    expect(bad({ ref: 'vec(ED)', goal: '3vec(AB)' })).toThrow(EngineError);
    expect(bad({ ref: 'vec(ED)', goal: 'vec(AB)+vec(AB)' })).toThrow(/simply/);
    expect(bad({ ref: 'vec(EX)', goal: 'vec(AB)' })).toThrow(EngineError);
    expect(bad({ ref: 'vec(ED)', goal: '2vec(AB)', knownWrong: [{ expr: 'vec(EC)+vec(CD)', id: 'x' }] })).toThrow(/not wrong/);
    expect(bad({ ref: 'vec(ED)', goal: '2vec(AB)', claim: 'C = D*E' })).toThrow(/vec_claim/);
    expect(bad({ ref: 'vec(ED)', goal: '2vec(AB)', claim: 'C = A*B' }, 'vec_claim')).toThrow(EngineError);
    expect(bad({ ref: 'vec(ED)', goal: '2vec(AB)', reasons: [{ card: 'gl.milieu-vecteurs', bind: { A: 'A', B: 'B', I: 'C' } }] })).toThrow(/does not apply/);
  });
});

describe('the arrows after «Vérifier» (mockup A)', () => {
  const spec = { figure: SOMVEC, ref: 'vec(ED)', goals: ['2vec(AB)'], knownWrong: [] };
  it('a right line: its vectors, plain', () => {
    expect(vectorArrowsOf(spec, [], 'vec(ED)=vec(EC)+vec(CD)')).toEqual([
      { from: 'E', to: 'D', tone: 'ok' },
      { from: 'E', to: 'C', tone: 'ok' },
      { from: 'C', to: 'D', tone: 'ok' },
    ]);
  });
  it('a wrong link: the right side dashed, so the reversed vector shows going the other way', () => {
    expect(vectorArrowsOf(spec, ['vec(ED)=vec(EC)+vec(CD)'], 'vec(EC)=vec(BA)')).toEqual([
      { from: 'E', to: 'C', tone: 'ok' },
      { from: 'B', to: 'A', tone: 'off' },
    ]);
  });
  it('the board: his last sent line on the step, drawn on the pinned figure (valid props)', () => {
    const g = build('vec_lines', { figure: SOMVEC, ref: 'vec(ED)', goal: '2vec(AB)' });
    const sent = [
      { his: [{ kind: 'typed', raw: 'vec(ED)=vec(EC)+vec(CD)' }], reason: 'line_note' },
      { his: [{ kind: 'typed', raw: 'vec(EC)=vec(BA)' }], reason: 'slip_first' },
    ];
    const arrows = boardVectorArrows(g, 'vector', sent);
    expect(arrows).toHaveLength(2);
    expect(boardVectorArrows(g, 'claim', sent)).toBeNull();
    expect(boardVectorArrows(g, 'vector', [])).toBeNull();
    const spec2 = withArrows({ component: 'GeometryCanvas', props: { points: SOMVEC as never } }, arrows);
    expect(GeometryCanvasPropsSchema.safeParse(spec2.props).success).toBe(true);
    expect(GeometryCanvasPropsSchema.safeParse({ points: SOMVEC, vectors: [{ from: 'A', to: 'X', tone: 'ok' }] }).success).toBe(false);
  });
});

describe('the → key and the pad', () => {
  const typed = (keys: Key[]) => toLine(keys.reduce(apply, emptyEditor()).root);
  it('→ then two letters writes vec(AB); →0 is one key; the line reads back', () => {
    expect(typed(['vec', 'E', 'D', 'right', '=', '2', 'vec', 'A', 'B'] as Key[])).toBe('vec(ED)=2vec(AB)');
    expect(typed([editorKey('vec0')])).toBe('vec(0)');
    const root = (['vec', 'A', 'B'] as Key[]).reduce(apply, emptyEditor()).root;
    expect(deserialize(serialize(root))).toEqual(root);
  });
  it('a vector step\'s pad: → and →0, then the points', () => {
    const g = build('vec_lines', { figure: SOMVEC, ref: 'vec(ED)', goal: '2vec(AB)' });
    const n = notationOf(g.nodes.find(x => x.vector));
    expect(n?.geo).toEqual({ points: ['A', 'B', 'C', 'I', 'J', 'D', 'E', 'G'], vectors: true });
    const rows = padLayers({ notation: n })[0]!.rows;
    expect(rows).toContainEqual(['vec', 'vec0']);
  });
  it('the board draws the line with its arrows', () => {
    expect(lineLatex('vec(ED)=2vec(AB)')).toBe('\\overrightarrow{ED} = 2\\overrightarrow{AB}');
  });
  it('the arrow of a lim head stays the limit arrow, and «= 0» stays a number', () => {
    const tex = lineLatex('lim(x→+∞)g(x)=0');
    expect(tex).toContain('\\lim_{x \\to +\\infty}');
    expect(tex).not.toContain('overrightarrow');
  });
});
