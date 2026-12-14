/**
 * engine.geoClaims (pack G1): the point-name reader, the claim reader, the
 * truth of a claim on the six positions, a reason card's conditions, and two
 * claims that say the same thing. The figures are 1s-thales-2 (two poles),
 * 1s-ang-1 (the bisector and the losange) and a free triangle.
 */
import type { PointDef } from './geo2d';
import {
  bindClaim,
  checkGeoClaim,
  checkReason,
  claimPoints,
  figureOf,
  positionPoints,
  readGeoClaim,
  readGeoNames,
  readGeoSide,
  sameGeoClaim,
  sideValues,
  tokenOf,
  type GeoClaim,
} from './geoClaims';

// 1s-thales-2: the poles [AB] (6 m) and [DC] (3 m), 9 m apart; O where the cables cross.
const POLES: PointDef[] = [
  { id: 'A', at: [0, 0] },
  { id: 'D', at: [9, 0] },
  { id: 'B', at: [0, 6] },
  { id: 'C', at: [9, 3] },
  { id: 'O', inter: [['B', 'D'], ['C', 'A']] },
  { id: 'H', foot: { of: 'O', on: ['A', 'D'] } },
  { id: 'P', along: ['B', 'D'], k: 1 / 3 },
  { id: 'Q', at: [0, 4] },
  { id: 'K', foot: { of: 'P', on: ['A', 'D'] } },
];
const poles = figureOf(POLES);

// 1s-ang-1: BC = 7, ABC = 60°, ACB = 40°; [BD) bisects ABC; E and F by parallels through D.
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
const angles = figureOf(ANGLES);

// A free triangle drawn isosceles, I the midpoint of [AC], G its centroid.
const FREE: PointDef[] = [
  { id: 'A', free: true, at: [0, 4] },
  { id: 'B', free: true, at: [-3, 0] },
  { id: 'C', free: true, at: [3, 0] },
  { id: 'I', mid: ['A', 'C'] },
  { id: 'J', mid: ['A', 'B'] },
  { id: 'G', centroid: ['A', 'B', 'C'] },
];
const free = figureOf(FREE);

const claim = (text: string, fig = poles): GeoClaim => {
  const c = readGeoClaim(text, fig);
  if (!c) {
    throw new Error(`does not read: ${text}`);
  }
  return c;
};
const holds = (text: string, fig = poles) => checkGeoClaim(fig, claim(text, fig)).holds;

describe('the point-name reader of a value line', () => {
  it('reads segments, angles and areas as the model\'s numbers', () => {
    const r = readGeoNames('BD² = AB² + AD²', poles)!;
    expect(r.tokens.size).toBe(3);
    expect(r.text).toBe("(A)^2 = (B)^2 + (C)^2");
    const bd = readGeoSide('BD', poles)!;
    expect(sideValues(poles, bd)[0]).toBeCloseTo(3 * Math.sqrt(13), 12);
    expect(sideValues(angles, readGeoSide('ang(BAC)', angles)!)[0]).toBeCloseTo(80, 9);
    expect(sideValues(angles, readGeoSide('ADB^', angles)!)[0]).toBeCloseTo(70, 9);
    expect(sideValues(angles, readGeoSide('\\widehat{BDC}', angles)!)[0]).toBeCloseTo(110, 9);
    expect(sideValues(angles, readGeoSide('∠CBD', angles)!)[0]).toBeCloseTo(30, 9);
    expect(sideValues(poles, readGeoSide('aire(ABD)', poles)!)[0]).toBeCloseTo(27, 12);
  });

  it('gives AB and BA, ABC and CBA, ABCD and CBAD the same token', () => {
    const t = (s: string, fig = poles) => tokenOf(fig, [...readGeoNames(s, fig)!.tokens.values()][0]!);
    expect(t('AB')).toBe(t('BA'));
    expect(t('ang(ABD)')).toBe(t('ang(DBA)'));
    expect(t('ang(ABD)')).not.toBe(t('ang(BAD)'));
    expect(t('aire(ABCD)')).toBe(t('aire(CBAD)'));
  });

  it('keeps AB^2 a power and ABC^ an angle, and refuses names that are not two points', () => {
    expect(sideValues(poles, readGeoSide('AB^(2)', poles)!)[0]).toBeCloseTo(36, 12);
    expect(sideValues(poles, readGeoSide('AB^2', poles)!)[0]).toBeCloseTo(36, 12);
    expect(readGeoNames('A + 2', poles)).toBeNull();
    expect(readGeoNames('ABD = 3', poles)).toBeNull();
    expect(readGeoNames('ZT', poles)).toBeNull();
    expect(readGeoSide('3*sqrt(13)', poles)).not.toBeNull();
    expect(readGeoSide('', poles)).toBeNull();
  });
});

describe('the claim reader', () => {
  it('reads each kind of claim', () => {
    expect(claim('(AB) // (DC)')).toEqual({ kind: 'parallel', a: ['A', 'B'], b: ['D', 'C'] });
    expect(claim('(AB) ∥ (DC)').kind).toBe('parallel');
    expect(claim('(OH) ⟂ (AD)').kind).toBe('perpendicular');
    expect(claim('(OH) ⊥ (AD)').kind).toBe('perpendicular');
    expect(claim('O ∈ [BD]')).toEqual({ kind: 'on_segment', point: 'O', segment: ['B', 'D'] });
    expect(claim('O ∈ (AC)').kind).toBe('on_line');
    expect(claim('I = A*C', free)).toEqual({ kind: 'midpoint', point: 'I', of: ['A', 'C'] });
    expect(claim('I est le milieu de [AC]', free).kind).toBe('midpoint');
    expect(claim('A, O et C sont alignés').kind).toBe('aligned');
    expect(claim('les points B, O, D alignés').kind).toBe('aligned');
    expect(claim('EBD isocèle en E', angles)).toEqual({ kind: 'triangle', shape: 'isocele', points: ['E', 'B', 'D'], at: 'E' });
    expect(claim('Le triangle BAD est rectangle en A').kind).toBe('triangle');
    expect(claim('BEDF est un losange', angles)).toEqual({ kind: 'quad', shape: 'losange', points: ['B', 'E', 'D', 'F'] });
    expect(claim('AQPK est un rectangle').kind).toBe('quad');
    expect(claim('(EF) est la médiatrice de [BD]', angles).kind).toBe('mediatrice');
    expect(claim('[BD) est la bissectrice de l\'angle ABC', angles)).toMatchObject({ kind: 'bissectrice', ray: ['B', 'D'], angle: ['A', 'B', 'C'] });
    expect(claim('[DB) bissectrice de ang(EDF)', angles).kind).toBe('bissectrice');
    expect(claim('G est le centre de gravité du triangle ABC', free).kind).toBe('centroid');
    expect(claim('OD/OB = OC/OA = 1/2').kind).toBe('equal');
    expect(claim('EB = ED', angles).kind).toBe('equal');
    expect(claim('A et C de part et d\'autre de (BD)')).toMatchObject({ kind: 'sides', same: false });
    expect(claim('B, P, D et B, Q, A dans le même ordre')).toMatchObject({ kind: 'same_order' });
  });

  it('refuses what is not a claim about this figure', () => {
    for (const t of ['(AB) // (ZZ)', '(A) // (DC)', 'ABC', 'A, B alignés', '1 = 1', 'AB < CD', 'ABCDE losange', 'ABQ losange', 'OD/OB =']) {
      expect(readGeoClaim(t, poles)).toBeNull();
    }
  });
});

describe('the truth of a claim on the figure', () => {
  it('1s-thales-2: the claims of the corrigé hold, the slips do not', () => {
    expect(holds('(AB) // (DC)')).toBe('always');
    expect(holds('(OH) // (AB)')).toBe('always');
    expect(holds('(PQ) // (AD)')).toBe('always');
    expect(holds('OD/OB = OC/OA = 1/2')).toBe('always');
    expect(holds('OD/OA = 1/2')).toBe('never');
    expect(holds('DH/DA = DO/DB = HO/AB')).toBe('always');
    expect(holds('BD = 3*sqrt(13)')).toBe('always');
    expect(holds('BD = AB + AD')).toBe('never');
    expect(holds('AQPK est un rectangle')).toBe('always');
    expect(holds('BAD rectangle en A')).toBe('always');
    expect(holds('BAD rectangle en B')).toBe('never');
    expect(holds('O ∈ [BD]')).toBe('always');
    expect(holds('A, O, C alignés')).toBe('always');
    expect(holds('A, O, D alignés')).toBe('never');
  });

  it('1s-ang-1: the bisector, the isosceles triangle, the losange, the médiatrice', () => {
    expect(holds('[BD) est la bissectrice de ABC^', angles)).toBe('always');
    expect(holds('ang(EDB) = 30', angles)).toBe('always');
    expect(holds('EBD isocèle en E', angles)).toBe('always');
    expect(holds('EBD isocèle en B', angles)).toBe('never');
    expect(holds('(DF) // (AB)', angles)).toBe('always');
    expect(holds('BEDF est un losange', angles)).toBe('always');
    expect(holds('BEDF est un carré', angles)).toBe('never');
    expect(holds('BEDF est un parallélogramme', angles)).toBe('always');
    expect(holds('(EF) ⟂ (BD)', angles)).toBe('always');
    expect(holds('(EF) est la médiatrice de [BD]', angles)).toBe('always');
    expect(holds('[DB) est la bissectrice de ang(EDF)', angles)).toBe('always');
    expect(holds('ang(BED) = 120', angles)).toBe('always');
    expect(holds('ang(AED) = ang(ABC)', angles)).toBe('always');
  });

  it('a free figure: always, never, and «pas toujours vrai» with the position where it fails', () => {
    expect(holds('I = A*C', free)).toBe('always');
    expect(holds('(IJ) // (BC)', free)).toBe('always');
    expect(holds('IJ = BC/2', free)).toBe('always');
    expect(holds('G centre de gravité de ABC', free)).toBe('always');
    expect(holds('B, G, I alignés', free)).toBe('always');
    expect(holds('BG = 2/3*BI', free)).toBe('always');
    const iso = checkGeoClaim(free, claim('ABC isocèle en A', free));
    expect(iso).toEqual({ holds: 'sometimes', failsAt: 1 });
    // The canvas can draw the position where it fails.
    const p = positionPoints(free, 1);
    expect(Object.keys(p)).toEqual(['A', 'B', 'C', 'I', 'J', 'G']);
    expect(holds('ABC rectangle en A', free)).toBe('never');
  });
});

describe('the same claim said two ways', () => {
  const same = (a: string, b: string, fig = poles) => sameGeoClaim(fig, claim(a, fig), claim(b, fig));
  it('swaps, other points of the same line, the sides of an equality', () => {
    expect(same('(AB) // (DC)', '(CD) // (BA)')).toBe(true);
    expect(same('(OH) // (AB)', '(HO) // (QA)')).toBe(true);
    expect(same('(OH) // (AB)', '(OH) // (DC)')).toBe(false);
    expect(same('OD/OB = OC/OA', 'OC/OA = OD/OB')).toBe(true);
    expect(same('OD/OB = OC/OA', 'OB/OD = OA/OC')).toBe(false);
    expect(same('BEDF losange', 'FDEB losange', angles)).toBe(true);
    expect(same('BEDF losange', 'BDEF losange', angles)).toBe(false);
    expect(same('EBD isocèle en E', 'BDE isocèle en E', angles)).toBe(true);
    expect(same('I = A*C', 'I milieu de [CA]', free)).toBe(true);
  });

  it('names the points a claim uses', () => {
    expect(claimPoints(claim('(PQ) // (AD)')).sort()).toEqual(['A', 'D', 'P', 'Q']);
    expect(claimPoints(claim('OD/OB = 1/2')).sort()).toEqual(['B', 'D', 'O']);
  });
});

describe('a reason card\'s conditions on the figure', () => {
  const THALES = {
    roles: ['A', 'M', 'B', 'N', 'C'],
    conditions: ['M ∈ (AB)', 'N ∈ (AC)', '(MN) // (BC)'],
    gives: ['AM/AB = AN/AC = MN/BC'],
  };
  const RECIPROQUE = {
    roles: ['A', 'M', 'B', 'N', 'C'],
    conditions: ['A, M, B et A, N, C dans le même ordre', 'AM/AB = AN/AC'],
    gives: ['(MN) // (BC)'],
  };

  it('binds the roles to the figure\'s points', () => {
    expect(bindClaim('(MN) // (BC)', THALES.roles, { A: 'O', M: 'D', B: 'B', N: 'C', C: 'A' })).toBe('(DC) // (BA)');
    expect(() => bindClaim('(MN) // (BC)', THALES.roles, { A: 'O' })).toThrow(/not bound/);
    expect(() => bindClaim('(XY) // (BC)', THALES.roles, { A: 'O', M: 'D', B: 'B', N: 'C', C: 'A' })).toThrow(/not a role/);
  });

  it('Thalès in the butterfly (2a) and in the triangle (3b) applies; a wrong binding is caught', () => {
    expect(checkReason(poles, THALES, { A: 'O', M: 'D', B: 'B', N: 'C', C: 'A' })).toEqual([]);
    expect(checkReason(poles, THALES, { A: 'D', M: 'H', B: 'A', N: 'O', C: 'B' })).toEqual([]);
    const wrong = checkReason(poles, THALES, { A: 'O', M: 'D', B: 'A', N: 'C', C: 'B' });
    expect(wrong.map(i => i.part)).toContain('condition');
  });

  it('the converse of Thalès (4a) needs the same order', () => {
    expect(checkReason(poles, RECIPROQUE, { A: 'B', M: 'Q', B: 'A', N: 'P', C: 'D' })).toEqual([]);
    // O, D, B and O, C, A: the ratios are equal but the order is not checked by them alone.
    const butterfly = checkReason(poles, RECIPROQUE, { A: 'O', M: 'D', B: 'B', N: 'C', C: 'A' });
    expect(butterfly).toEqual([]);
  });
});
