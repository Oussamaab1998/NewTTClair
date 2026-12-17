/**
 * Pack H, slice H1 (docs/content/PACK_H_PLAN.md): lines about the maps of a
 * figure through the board's own judge (`evaluateLine`), the template
 * `tr_claims` (its build checks), the named slips and the pad.
 */
import type { PointDef } from '../engine/geo2d';
import { evaluateLine } from './frame';
import { notationOf, type Graph } from './graph';
import { mutationsFor } from './mutations';
import { buildGraphFor } from './templates';
import { judgeGeoClaimLine } from './geoLine';
import { padLayers } from '../lesson/worksheet/keys';
import { trArrowsOf } from './transformLine';
import { boardVectorArrows } from '../hybrid/vectorArrows';
import './library';

/** 2s-t1-ch07-3: ABC a triangle, I, J, K the midpoints of [AB], [AC], [BC], t the translation of vector →IJ. */
const TRIANGLE: PointDef[] = [
  { id: 'A', free: true, at: [1.2, 3.6] },
  { id: 'B', free: true, at: [0, 0] },
  { id: 'C', free: true, at: [5, 0] },
  { id: 'I', mid: ['A', 'B'] },
  { id: 'J', mid: ['A', 'C'] },
  { id: 'K', mid: ['B', 'C'] },
];
const CIRCLE = '\u{1D49E}';
const MAPS = { t: 't(vec(IJ))' };

const build = (args: object): Graph => buildGraphFor({ template: 'tr_claims', args: { figure: TRIANGLE, maps: MAPS, ...args } as never }, { inputs: {} });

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
    const code = o.kind === 'mutation' ? o.id : undefined;
    return code ? `${o.kind}:${code}` : o.kind;
  });
}

describe('tr_claims: the images of points (2s-t1-ch07-3 1b)', () => {
  const g = build({
    claims: [{ claim: 't(I) = J' }, { claim: 't(B) = K' }, { claim: 't(K) = C', knownWrong: [{ claim: 't(K) = B', id: 'tr_k_back' }] }],
  });

  it('builds three claim steps', () => {
    expect(g.nodes.map(n => n.id)).toEqual(['claim', 'claim2', 'claim3']);
    expect(g.nodes.every(n => n.geoClaim?.tr !== undefined)).toBe(true);
  });

  it('judges his lines on every position of the free triangle', () => {
    const spec = g.nodes[1]!.geoClaim!;
    expect(judgeGeoClaimLine(spec, [], 't(B) = K').kind).toBe('right');
    expect(judgeGeoClaimLine(spec, [], 'K = t(B)').kind).toBe('right');
    expect(judgeGeoClaimLine(spec, [], 't(I) = J').kind).toBe('other');
    expect(judgeGeoClaimLine(spec, [], 't(B) = C')).toEqual({ kind: 'false' });
    // The vector taken the wrong way: K's antécédent is B, not its image.
    expect(judgeGeoClaimLine(spec, [], 't(K) = B')).toEqual({ kind: 'false', slip: 'tr_inverse' });
    expect(judgeGeoClaimLine(g.nodes[2]!.geoClaim!, [], 't(K) = B')).toEqual({ kind: 'false', slip: 'tr_k_back' });
    // A claim with no map stays G1's.
    expect(judgeGeoClaimLine(spec, [], '(JK) ∥ (AB)').kind).toBe('other');
  });

  it('plays through the board: credit, a named slip', () => {
    expect(play(g, 'claim2', ['t(B) = C', 't(B) = K'])).toEqual(['expr_wrong', 'credit']);
    expect(play(g, 'claim2', ['t(K) = B'])).toEqual(['mutation:tr_inverse']);
  });
});

describe('tr_claims: the images of a line, a segment and a circle (2s-t1-ch07-3 2 and 3)', () => {
  const g = build({
    circles: { [CIRCLE]: { diameter: ['A', 'B'] } },
    claims: [
      { claim: 't((AB)) = (JK)' },
      { claim: '(JK) ∥ (AB)' },
      { claim: `t(${CIRCLE}) = ${CIRCLE}(J; AB/2)` },
    ],
  });

  it('reads a line as a set of points and both notations', () => {
    const spec = g.nodes[0]!.geoClaim!;
    expect(judgeGeoClaimLine(spec, [], 't((AB)) = (KJ)').kind).toBe('right');
    expect(judgeGeoClaimLine(spec, [], 't⟨(AB)⟩ = (JK)').kind).toBe('right');
    expect(judgeGeoClaimLine(spec, [], 't((AB)) = [JK]')).toEqual({ kind: 'false', slip: 'tr_line_segment' });
    expect(judgeGeoClaimLine(spec, [], 't((AB)) = (IJ)').kind).toBe('false');
  });

  it('a circle: its centre and its radius', () => {
    const spec = g.nodes[2]!.geoClaim!;
    expect(judgeGeoClaimLine(spec, [], `t(${CIRCLE}) = ${CIRCLE}(J; AB/2)`).kind).toBe('right');
    expect(judgeGeoClaimLine(spec, [], `t(${CIRCLE}) = ${CIRCLE}(J; K)`).kind).toBe('right');
    expect(judgeGeoClaimLine(spec, [], `t(${CIRCLE}) = ${CIRCLE}(I; AB/2)`).kind).toBe('false');
  });

  it('gives the pad the map chip, ∘, «;» and the circle', () => {
    const n = notationOf(g.nodes[2]);
    expect(n?.names).toEqual(['t']);
    expect(n?.geo?.compose).toBe(true);
    expect(n?.geo?.circles).toEqual([CIRCLE]);
    const rows = padLayers({ notation: n }).flatMap(l => l.rows.flat());
    expect(rows).toEqual(expect.arrayContaining(['∘', ';', CIRCLE, 'J', 'K']));
  });
});

describe('tr_claims: content checks at build', () => {
  it('refuses a false claim, a claim written backwards, a true known wrong, an unknown map', () => {
    expect(() => build({ claim: 't(B) = C' })).toThrow(/false/);
    expect(() => build({ claim: 'K = t(B)' })).toThrow(/subject/);
    expect(() => build({ claim: 't(B) = K', knownWrong: [{ claim: 't(I) = J', id: 'x' }] })).toThrow(/is true/);
    expect(() => buildGraphFor({ template: 'tr_claims', args: { figure: TRIANGLE, maps: { t: 'r(O)' }, claim: 't(B) = K' } as never }, { inputs: {} })).toThrow(/does not read/);
  });
});

describe('the images drawn after «Vérifier» (mockup panel 4)', () => {
  const g = build({ claims: [{ claim: 't(B) = K' }, { claim: 't((AB)) = (JK)' }] });
  const spec = (k: number) => ({ ...g.nodes[k]!.geoClaim!, tr: g.nodes[k]!.geoClaim!.tr! });

  it('an arrow from the point to its image, a wrong image dashed', () => {
    expect(trArrowsOf(spec(0), 't(B) = K')).toEqual([{ from: 'B', to: 'K', tone: 'ok' }]);
    expect(trArrowsOf(spec(0), 't(B) = C')).toEqual([{ from: 'B', to: 'C', tone: 'off' }]);
    // t(A) = A′ is not on the line he wrote: only B → K.
    expect(trArrowsOf(spec(1), 't((AB)) = (JK)')).toEqual([{ from: 'B', to: 'K', tone: 'ok' }]);
    expect(trArrowsOf(spec(1), 't([IB]) = [JK]')).toEqual([
      { from: 'I', to: 'J', tone: 'ok' },
      { from: 'B', to: 'K', tone: 'ok' },
    ]);
    expect(trArrowsOf(spec(0), '(JK) \u2225 (AB)')).toBeNull();
  });

  it('the board draws his last sent line on the step', () => {
    const sent = [{ his: [{ kind: 'typed', raw: 't(B) = K' }], reason: 'credit' }];
    expect(boardVectorArrows(g, 'claim', sent)).toEqual([{ from: 'B', to: 'K', tone: 'ok' }]);
    expect(boardVectorArrows(g, 'claim', [])).toBeNull();
  });
});
