/**
 * proof.reasons_lower part 2 (pack G1): the geometry cards of 1ère to 3ème.
 * Each card's figure (roles, conditions, gives) reads with the claim reader,
 * and holds on a witness figure where the card applies: so a card never
 * promises what its conditions do not give. A wrong use (the converse of
 * Thalès with the points in another order) is caught by the conditions.
 */
import type { PointDef } from '../../engine/geo2d';
import { checkReason, figureOf, readGeoClaim, bindClaim } from '../../engine/geoClaims';
import { reasonById, reasonsOf, reasonSay } from './index';
import { lowerReasons, reasonFigure } from './lower';

const at = (id: string, x: number, y: number): PointDef => ({ id, at: [x, y] });
const polar = (id: string, centre: string, r: number, deg: number): PointDef => ({ id, polar: { centre, r, deg } });

/** For each card: a figure where it applies, its points named as its roles. */
const WITNESS: Record<string, PointDef[]> = {
  'gl.alternes-internes': [at('B', 0, 0), at('C', 2, 3), at('A', 5, 0), at('D', -3, 3)],
  'gl.alternes-internes-reciproque': [at('B', 0, 0), at('C', 2, 3), at('A', 5, 0), at('D', -3, 3)],
  'gl.correspondants': [at('P', -2, -3), at('B', 0, 0), at('C', 2, 3), at('A', 5, 0), at('D', 7, 3)],
  'gl.correspondants-reciproque': [at('P', -2, -3), at('B', 0, 0), at('C', 2, 3), at('A', 5, 0), at('D', 7, 3)],
  'gl.interieurs-meme-cote': [at('B', 0, 0), at('C', 2, 3), at('A', 5, 0), at('D', 5, 3)],
  'gl.deux-perpendiculaires': [at('E', 0, 0), at('F', 6, 0), at('A', 1, 0), at('B', 1, 4), at('C', 4, -1), at('D', 4, 3)],
  'gl.parallele-perpendiculaire': [at('A', 0, 0), at('B', 4, 1), at('C', 0, 3), at('D', 4, 4), at('E', 1, -2), at('F', 0, 2)],
  'gl.somme-angles': [at('A', 0, 4), at('B', -3, 0), at('C', 5, 0)],
  'gl.angles-supplementaires': [at('A', -3, 0), at('B', 0, 0), at('C', 4, 0), at('D', 1, 3)],
  'gl.bissectrice': [at('B', 0, 0), at('A', 4, 0), polar('C', 'B', 3, 70), polar('D', 'B', 2, 35)],
  'gl.bissectrice-reciproque': [at('B', 0, 0), at('A', 4, 0), polar('C', 'B', 3, 70), polar('D', 'B', 2, 35)],
  'gl.isocele-angles': [at('A', 0, 4), at('B', -3, 0), at('C', 3, 0)],
  'gl.deux-angles-isocele': [at('A', 0, 4), at('B', -3, 0), at('C', 3, 0)],
  'gl.thales': [at('A', 0, 0), at('B', 6, 0), at('C', 2, 4), { id: 'M', along: ['A', 'B'], k: -1 / 2 }, { id: 'N', along: ['A', 'C'], k: -1 / 2 }],
  'gl.thales-reciproque': [at('A', 0, 0), at('B', 6, 0), at('C', 2, 4), { id: 'M', along: ['A', 'B'], k: 1 / 3 }, { id: 'N', along: ['A', 'C'], k: 1 / 3 }],
  'gl.droite-milieux': [at('A', 0, 0), at('B', 6, 0), at('C', 2, 4), { id: 'M', mid: ['A', 'B'] }, { id: 'N', mid: ['A', 'C'] }],
  'gl.droite-milieux-reciproque': [at('A', 0, 0), at('B', 6, 0), at('C', 2, 4), { id: 'M', mid: ['A', 'B'] }, { id: 'N', mid: ['A', 'C'] }],
  'gl.pythagore': [at('A', 0, 0), at('B', 4, 0), at('C', 0, 3)],
  'gl.pythagore-reciproque': [at('A', 0, 0), at('B', 4, 0), at('C', 0, 3)],
  'gl.relations-metriques': [at('A', 0, 0), at('B', 4, 0), at('C', 0, 3), { id: 'H', foot: { of: 'A', on: ['B', 'C'] } }],
  'gl.angle-inscrit': [at('O', 0, 0), polar('A', 'O', 5, 200), polar('B', 'O', 5, 340), polar('M', 'O', 5, 80)],
  'gl.inscrits-meme-arc': [at('O', 0, 0), polar('A', 'O', 5, 200), polar('B', 'O', 5, 340), polar('M', 'O', 5, 80), polar('N', 'O', 5, 130)],
  'gl.cercle-diametre': [at('A', -5, 0), at('B', 5, 0), { id: 'O', mid: ['A', 'B'] }, polar('M', 'O', 5, 50)],
  'gl.cercle-diametre-reciproque': [at('A', -5, 0), at('B', 5, 0), { id: 'O', mid: ['A', 'B'] }, polar('M', 'O', 5, 120)],
  'gl.mediatrice-equidistant': [at('A', -3, 0), at('B', 3, 0), at('M', 0, 2), at('N', 0, -4)],
  'gl.mediatrice-deux-points': [at('A', -3, 0), at('B', 3, 0), at('M', 0, 2), at('N', 0, -4)],
  'gl.centre-gravite': [at('A', 0, 4), at('B', -3, 0), at('C', 5, 0), { id: 'G', centroid: ['A', 'B', 'C'] }, { id: 'I', mid: ['B', 'C'] }],
  'gl.parallelogramme-cotes': [at('A', 0, 0), at('B', 4, 0), at('C', 5, 3), at('D', 1, 3)],
  'gl.parallelogramme-cotes-egaux': [at('A', 0, 0), at('B', 4, 0), at('C', 5, 3), at('D', 1, 3)],
  'gl.parallelogramme-diagonales': [at('A', 0, 0), at('B', 4, 0), at('C', 5, 3), at('D', 1, 3), { id: 'I', mid: ['A', 'C'] }],
  'gl.parallelogramme-proprietes': [at('A', 0, 0), at('B', 4, 0), at('C', 5, 3), at('D', 1, 3)],
  'gl.losange': [at('A', 0, 0), at('B', 5, 0), at('C', 8, 4), at('D', 3, 4)],
  'gl.losange-proprietes': [at('A', 0, 0), at('B', 5, 0), at('C', 8, 4), at('D', 3, 4)],
  'gl.rectangle': [at('A', 0, 0), at('B', 4, 0), at('C', 4, 3), at('D', 0, 3)],
  'gl.carre': [at('A', 0, 0), at('B', 3, 0), at('C', 3, 3), at('D', 0, 3)],
  // Pack V1: the vector cards.
  'gl.regle-parallelogramme': [at('A', 0, 0), at('B', 4, 0), at('C', 1, 3), at('D', 5, 3)],
  'gl.vecteurs-egaux-parallelogramme': [at('A', 0, 0), at('B', 4, 0), at('C', 5, 3), at('D', 1, 3)],
  'gl.milieu-vecteurs': [at('A', 0, 0), at('B', 4, 2), { id: 'I', mid: ['A', 'B'] }],
  'gl.colineaires-paralleles': [at('A', 0, 0), at('B', 2, 1), at('C', 1, 3), at('D', 5, 5)],
  'gl.colineaires-alignes': [at('A', 0, 0), at('B', 2, 1), at('C', 6, 3)],
  // Pack V4: Al-Kashi, the median, the projection (an obtuse angle for the projection).
  'gl.al-kashi': [at('A', 0, 0), at('B', 5, 0), at('C', 1, 3)],
  'gl.mediane': [at('A', 0, 0), at('B', 5, 0), at('C', 1, 3), { id: 'I', mid: ['B', 'C'] }],
  'gl.projete-produit-scalaire': [at('A', 0, 0), at('B', 5, 0), at('C', -2, 3), { id: 'K', foot: { of: 'C', on: ['A', 'B'] } }],
  // Pack H: the transformation cards, each on one map of its kind (a translation of vector →UV, a quart de tour, k = 2, 50°).
  'gl.translation-definition': [at('U', 0, 0), at('V', 4, 1), at('M', 1, 3), at('N', 5, 4)],
  'gl.translation-droite': [at('U', 0, 0), at('V', 4, 1), at('A', 1, 3), at('B', 3, 5), at('C', 5, 4), at('D', 7, 6)],
  'gl.translation-segment': [at('U', 0, 0), at('V', 4, 1), at('A', 1, 3), at('B', 3, 5), at('C', 5, 4), at('D', 7, 6)],
  'gl.translation-distances': [at('U', 0, 0), at('V', 4, 1), at('A', 1, 3), at('B', 3, 5), at('C', 5, 4), at('D', 7, 6)],
  'gl.transformation-milieu': [at('U', 0, 0), at('V', 4, 1), at('A', 1, 3), at('B', 3, 5), at('C', 5, 4), at('D', 7, 6), { id: 'I', mid: ['A', 'B'] }, { id: 'J', mid: ['C', 'D'] }],
  'gl.symetrie-centrale': [at('O', 0, 0), at('A', 2, 1), at('B', 1, 3), at('C', -2, -1), at('D', -1, -3)],
  'gl.quart-de-tour-definition': [at('O', 0, 0), at('M', 3, 1), at('N', -1, 3)],
  'gl.quart-de-tour-droite': [at('O', 0, 0), at('A', 3, 1), at('B', 1, 4), at('C', -1, 3), at('D', -4, 1)],
  'gl.homothetie-definition': [at('O', 0, 0), at('M', 2, 1), at('N', 4, 2)],
  'gl.homothetie-droite': [at('O', 0, 0), at('A', 2, 1), at('B', 1, 3), at('C', 4, 2), at('D', 2, 6)],
  'gl.homothetie-longueurs': [at('O', 0, 0), at('A', 2, 1), at('B', 1, 3), at('C', 4, 2), at('D', 2, 6)],
  'gl.rotation-definition': [at('O', 0, 0), at('M', 3, 1), { id: 'N', rotate: { of: 'M', about: 'O', deg: 50 } }],
  'gl.rotation-conservation': [at('O', 0, 0), at('A', 3, 1), at('B', 1, 4), { id: 'C', rotate: { of: 'A', about: 'O', deg: 50 } }, { id: 'D', rotate: { of: 'B', about: 'O', deg: 50 } }],
  'gl.image-par-deux-points': [at('U', 0, 0), at('V', 4, 1), at('A', 1, 3), at('B', 3, 5), at('C', 5, 4), at('D', 7, 6), { id: 'M', along: ['A', 'B'], k: 2 }, { id: 'N', translate: { of: 'M', by: ['U', 'V'] } }],
  // Pack F2 (F2.2): trigonometry in a triangle.
  'gl.trig-cos-rectangle': [at('A', 0, 0), at('B', 4, 0), at('C', 0, 3)],
  'gl.trig-sin-rectangle': [at('A', 0, 0), at('B', 4, 0), at('C', 0, 3)],
  'gl.trig-tan-rectangle': [at('A', 0, 0), at('B', 4, 0), at('C', 0, 3)],
  'gl.angles-complementaires': [at('A', 0, 0), at('B', 4, 0), at('C', 0, 3)],
  'gl.trig-cos2-sin2': [at('A', 0, 0), at('B', 5, 0), at('C', 1, 3)],
  'gl.trig-tan-quotient': [at('A', 0, 0), at('B', 4, 0), at('C', 0, 3)],
  'gl.loi-des-sinus': [at('A', 0, 0), at('B', 5, 0), at('C', 1, 3)],
  'gl.aire-sinus': [at('A', 0, 0), at('B', 5, 0), at('C', 1, 3)],
};

const geometry = lowerReasons().filter(c => c.subject === 'geometry');
const identity = (roles: readonly string[]) => Object.fromEntries(roles.map(r => [r, r]));

describe('the geometry reason cards (proof.reasons_lower part 2)', () => {
  it('are about thirty, each with a figure, French, derja and its twin, unreviewed', () => {
    expect(geometry.length).toBeGreaterThanOrEqual(25);
    for (const c of geometry) {
      expect(c.id).toMatch(/^gl\./);
      expect(c.figure).toBeDefined();
      expect(c.reviewed).toBe(false);
      expect(reasonSay(c.id)?.ar?.length ?? 0).toBeGreaterThan(0);
      expect(reasonSay(c.id)?.simple).toBeTruthy();
      expect(reasonById(c.id)?.short).toBe(c.short);
    }
    expect(reasonsOf('geometry').some(c => c.id === 'gl.thales')).toBe(true);
    expect(reasonFigure('gl.thales')?.roles).toEqual(['A', 'M', 'B', 'N', 'C']);
  });

  it('keep digits and formulas out of the derja sentences', () => {
    for (const c of geometry) {
      for (const run of c.say.ar ?? []) {
        const text = 'ar' in run ? run.ar : 'fr' in run ? run.fr : '';
        expect(`${c.id}: ${text}`).not.toMatch(/: .*[0-9=/²°[\]]/);
      }
    }
  });

  it('each card holds on a figure where it applies', () => {
    expect(Object.keys(WITNESS).sort()).toEqual(geometry.map(c => c.id).sort());
    for (const c of geometry) {
      const f = c.figure!;
      const fig = figureOf(WITNESS[c.id]!);
      for (const text of [...f.conditions, ...f.gives]) {
        // Every capital is a role, and every claim reads.
        expect(readGeoClaim(bindClaim(text, f.roles, identity(f.roles)), fig)).not.toBeNull();
      }
      expect({ id: c.id, issues: checkReason(fig, f, identity(f.roles)) }).toEqual({ id: c.id, issues: [] });
    }
  });

  it('the conditions catch a card used where it does not apply', () => {
    // The converse of Thalès with N on the other side of A: equal lengths, not the same order.
    const fig = figureOf([
      at('A', 0, 0),
      at('B', 6, 0),
      at('C', 2, 4),
      { id: 'M', along: ['A', 'B'], k: 1 / 3 },
      { id: 'N', along: ['A', 'C'], k: -1 / 3 },
    ]);
    const f = reasonFigure('gl.thales-reciproque')!;
    const issues = checkReason(fig, f, identity(f.roles));
    expect(issues.map(i => i.claim)).toEqual(['A, M, B et A, N, C dans le même ordre', '(MN) // (BC)']);
    // Pythagore in a triangle that is not right.
    const p = reasonFigure('gl.pythagore')!;
    const notRight = checkReason(figureOf([at('A', 0, 0), at('B', 4, 0), at('C', 1, 3)]), p, identity(p.roles));
    expect(notRight.map(i => i.part)).toEqual(['condition', 'gives']);
    // Opposite sides parallel and equal, but ABCD crossed (ABDC is the parallelogram).
    const e = reasonFigure('gl.parallelogramme-cotes-egaux')!;
    const crossed = checkReason(figureOf([at('A', 0, 0), at('B', 4, 0), at('D', 1, 3), at('C', -3, 3)]), e, identity(e.roles));
    expect(crossed.map(i => i.claim)).toEqual(["A et C de part et d'autre de (BD)", 'ABCD parallélogramme']);
  });
});
