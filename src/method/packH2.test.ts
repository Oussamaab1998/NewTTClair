/**
 * Pack H, slice H2 (docs/content/PACK_H_PLAN.md (b)): map lines, the nature
 * of a map, the oriented angles of the figure and the complex writing,
 * through the template `tr_maps` and the board's judge. The Bac checks are
 * the two exercises the plan names: 4s-ct-dep-1 (the déplacement of a square)
 * and 4s-ct-sim-1 (a similitude in a right triangle); the other AI builds them.
 */
import type { PointDef } from '../engine/geo2d';
import { judgeGeoClaimLine, type GeoClaimSpec } from './geoLine';
import { notationOf, type Graph } from './graph';
import { buildGraphFor } from './templates';
import { padLayers } from '../lesson/worksheet/keys';
import './library';

/** 4s-ct-dep-1: ABCD a square of centre O with (→AB, →AD) ≡ π/2, I = A*B, J = B*C. */
const SQUARE: PointDef[] = [
  { id: 'A', at: [0, 0] },
  { id: 'B', at: [4, 0] },
  { id: 'C', rotate: { of: 'A', about: 'B', deg: -90 } },
  { id: 'D', rotate: { of: 'B', about: 'A', deg: 90 } },
  { id: 'O', mid: ['A', 'C'] },
  { id: 'I', mid: ['A', 'B'] },
  { id: 'J', mid: ['B', 'C'] },
];
const F = { f: { from: ['A', 'B'], to: ['B', 'C'], direct: true } };

/** 4s-ct-sim-1: ABC right at A, AB = 2AC, (→AB, →AC) ≡ π/2; H the foot from A; S(B) = A, S(A) = C. In the repère (A, u, v): B = 2, C = i. */
const TRIANGLE: PointDef[] = [
  { id: 'A', at: [0, 0] },
  { id: 'B', at: [2, 0] },
  { id: 'C', at: [0, 1] },
  { id: 'H', foot: { of: 'A', on: ['B', 'C'] } },
];
const S = { s: { from: ['B', 'A'], to: ['A', 'C'], direct: true } };

const build = (args: object): Graph => buildGraphFor({ template: 'tr_maps', args: args as never }, { inputs: {} });
const judge = (g: Graph, k: number, raw: string) => judgeGeoClaimLine(g.nodes[k]!.geoClaim as GeoClaimSpec, [], raw);

describe('tr_maps: the déplacement of a square (4s-ct-dep-1)', () => {
  const g = build({
    figure: SQUARE,
    maps: F,
    claims: [{ claim: 'f = r(O; pi/2)' }, { claim: '(vec(AB),vec(BC)) ≡ pi/2 [2pi]' }, { claim: 'f ∘ f = S(O)' }],
  });

  it('a map line: right when it ends on the map named by its elements', () => {
    expect(judge(g, 0, 'f = r(O; pi/2)').kind).toBe('right');
    expect(judge(g, 0, 'f = R(O, π/2)').kind).toBe('right');
    expect(judge(g, 0, 'f = r(O; -pi/2)')).toEqual({ kind: 'false', slip: 'tr_angle_sign' });
    expect(judge(g, 0, 'f = r(A; pi/2)').kind).toBe('false');
    // True, but not the step's claim.
    expect(judge(g, 0, 'f(C) = D').kind).toBe('other');
  });

  it('the nature of a map, as a line or a card', () => {
    expect(judge(g, 0, 'f rotation').kind).toBe('other');
    expect(judge(g, 0, 'f est une rotation').kind).toBe('other');
    expect(judge(g, 0, 'f est un déplacement').kind).toBe('other');
    expect(judge(g, 0, 'f translation').kind).toBe('false');
    expect(judge(g, 2, 'f ∘ f symétrie centrale').kind).toBe('other');
    const n = build({ figure: SQUARE, maps: F, claims: [{ claim: 'f rotation' }], cards: [{ text: 'f translation', truth: 'false' }, { text: 'f déplacement', truth: 'true' }] });
    expect(judgeGeoClaimLine(n.nodes[0]!.geoClaim!, [], 'f est une rotation').kind).toBe('right');
    expect(() => build({ figure: SQUARE, maps: F, claim: 'f rotation', cards: [{ text: 'f antidéplacement', truth: 'true' }] })).toThrow(/not always true/);
  });

  it('an oriented angle of the figure: modulo 2π, by Chasles, the sign slip', () => {
    expect(judge(g, 1, '(vec(AB),vec(BC)) ≡ pi/2 [2pi]').kind).toBe('right');
    expect(judge(g, 1, '(vec(AB),vec(BC)) ≡ 5pi/2 [2pi]').kind).toBe('right');
    expect(judge(g, 1, '(vec(AB),vec(BC)) = (vec(AB),vec(AD)) ≡ pi/2 [2pi]').kind).toBe('right');
    expect(judge(g, 1, '(vec(AB),vec(BC)) ≡ -pi/2 [2pi]')).toEqual({ kind: 'false', slip: 'tr_angle_sign' });
    expect(judge(g, 1, '(vec(AB),vec(BC)) ≡ pi [2pi]').kind).toBe('false');
    expect(judge(g, 1, '(vec(OA),vec(OB)) ≡ pi/2 [2pi]').kind).toBe('other');
  });

  it('a composition, and the images of points', () => {
    expect(judge(g, 2, 'f ∘ f = S(O)').kind).toBe('right');
    expect(judge(g, 2, 'f∘f = r(O; pi)').kind).toBe('right');
    expect(judge(g, 2, 'f ∘ f = id').kind).toBe('false');
    const h = build({ figure: SQUARE, maps: { ...F, h: 'f ∘ t(vec(AB))' }, claims: [{ claim: 'h = r(D; pi/2)' }] });
    expect(judgeGeoClaimLine(h.nodes[0]!.geoClaim!, [], 'h = r(D; pi/2)').kind).toBe('right');
    expect(judgeGeoClaimLine(h.nodes[0]!.geoClaim!, [], 'h(A) = C').kind).toBe('other');
  });

  it('the pad: π and ≡ [ ] on an angle step, the map chip and ∘', () => {
    const n = notationOf(g.nodes[1]);
    expect(n?.congruence).toBe(true);
    expect(n?.names).toEqual(expect.arrayContaining(['f']));
    const keys = padLayers({ notation: n }).flatMap(l => l.rows.flat());
    expect(keys).toEqual(expect.arrayContaining(['\u2261', '\u03C0', '\u2218', 'vec']));
  });

  it('refuses a claim that is false on the figure', () => {
    expect(() => build({ figure: SQUARE, maps: F, claim: '(vec(AB),vec(BC)) ≡ -pi/2 [2pi]' })).toThrow(/false/);
  });
});

describe('tr_maps: a direct similitude in a right triangle (4s-ct-sim-1)', () => {
  const g = build({
    figure: TRIANGLE,
    maps: S,
    claims: [{ claim: 's = s(H; 1/2; -pi/2)' }, { claim: 's ∘ s = h(H; -1/4)' }, { claim: "s: z' = -(i/2)z + i" }],
  });

  it('the similitude by its centre, ratio and angle; its square is a homothety', () => {
    expect(judge(g, 0, 's = s(H; 1/2; -pi/2)').kind).toBe('right');
    expect(judge(g, 0, 's = s(H; 1/2; pi/2)')).toEqual({ kind: 'false', slip: 'tr_angle_sign' });
    expect(judge(g, 0, 's = s(H; 2; pi/2)')).toEqual({ kind: 'false', slip: 'tr_inverse' });
    expect(judge(g, 0, 's similitude directe').kind).toBe('other');
    expect(judge(g, 1, 's ∘ s = h(H; -1/4)').kind).toBe('right');
    expect(judge(g, 1, 's ∘ s = h(H; 1/4)').kind).toBe('false');
    expect(judge(g, 0, '(vec(HB),vec(HA)) ≡ -pi/2 [2pi]').kind).toBe('other');
  });

  it("the complex writing, with or without the map's name", () => {
    expect(judge(g, 2, "z' = -(i/2)z + i").kind).toBe('right');
    expect(judge(g, 2, "s: z' = i - (i/2)z").kind).toBe('right');
    expect(judge(g, 2, "z' = (i/2)z + i").kind).toBe('false');
    expect(judge(g, 2, "z' = -(i/2)conj(z) + i").kind).toBe('false');
  });
});

describe('tr_claims: a locus with its missing point (H3, 3s-gp-rot-3 2b)', () => {
  /** 𝒞 of centre O and radius 2, A on 𝒞, r the rotation of centre A and angle π/3, O′ = r(O); M on 𝒞 privé de A. */
  const FIG: PointDef[] = [
    { id: 'O', at: [0, 0] },
    { id: 'A', polar: { centre: 'O', r: 2, deg: 210 } },
    { id: "O'", rotate: { of: 'O', about: 'A', deg: 60 } },
  ];
  const args = {
    figure: FIG,
    circles: { '𝒞': { centre: 'O', through: 'A' }, '𝒞′': { centre: "O'", through: 'A' } },
    maps: { r: 'r(A; pi/3)' },
    locus: { name: 'Γ', on: '𝒞', map: 'r', minus: ['A'] },
    claims: [{ claim: 'Γ = 𝒞′ ∖ {A}' }],
    cards: [
      { text: 'Γ = 𝒞′ ∖ {A}', truth: 'true' },
      { text: 'Γ = 𝒞′', truth: 'false' },
      { text: 'Γ = 𝒞 ∖ {A}', truth: 'false' },
    ],
  };
  const g = build(args);

  it('the set with its missing point, in any spelling', () => {
    expect(judge(g, 0, 'Γ = 𝒞′ ∖ {A}').kind).toBe('right');
    expect(judge(g, 0, 'Γ = r(𝒞) \\setminus {A}').kind).toBe('right');
    expect(judge(g, 0, "Γ = 𝒞(O'; 2) privé de A").kind).toBe('right');
    expect(judge(g, 0, 'Γ = 𝒞′').kind).toBe('false');
    expect(judge(g, 0, 'Γ = 𝒞 ∖ {A}').kind).toBe('false');
    expect(judge(g, 0, 'Γ = 𝒞′ ∖ {O}').kind).toBe('false');
  });

  it('refuses a card whose truth is not the engine’s, and a locus on a point', () => {
    expect(() => build({ ...args, cards: [{ text: 'Γ = 𝒞′', truth: 'true' }] })).toThrow();
    expect(() => build({ ...args, locus: { ...args.locus, on: 'A' } })).toThrow(/not a path/);
  });
});
