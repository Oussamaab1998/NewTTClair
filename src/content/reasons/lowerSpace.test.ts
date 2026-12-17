/**
 * proof.reasons_lower part 3 (pack I2, docs/content/PACK_I2_PLAN.md): the
 * space cards of 1ère to 3ème. Each card's figure (roles, conditions, gives)
 * reads with the space claim reader and holds on a 3-D witness where the card
 * applies, in every position of a free witness: so a card never promises what
 * its conditions do not give. The plane cards accepted inside a face hold on
 * a slanted face in space. Wrong uses are caught by the conditions.
 */
import { makeSpaceModel, solidOf, spacePositions, type P3, type SpacePointDef } from '../../engine/space';
import { checkSpaceReason, readSpaceClaim } from '../../engine/spaceClaims';
import { measureOf } from '../../engine/spaceRead';
import { bindClaim } from '../../engine/geoClaims';
import { FACE_CARDS } from '../../method/templatesSpace';
import { reasonById, reasonsOf, reasonSay } from './index';
import { lowerReasons, reasonFigure } from './lower';

type Def = SpacePointDef;
const free = (id: string, x: number, y: number, z: number): Def => ({ id, free: true, at: [x, y, z] });
const at = (id: string, x: number, y: number, z: number): Def => ({ id, at: [x, y, z] });
const along = (id: string, a: string, b: string, k: number): Def => ({ id, along: [a, b], k });
const mid = (id: string, a: string, b: string): Def => ({ id, mid: [a, b] });
const combo = (id: string, from: string, terms: [number, string, string][]): Def => ({ id, combo: { from, terms } });
const footPlane = (id: string, of: string, plane: [string, string, string]): Def => ({ id, foot: { of, plane } });
const footLine = (id: string, of: string, line: [string, string]): Def => ({ id, foot: { of, line } });
const meet = (id: string, line: [string, string], plane: [string, string, string]): Def => ({ id, meet: { line, plane } });
const hidden = (d: Def): Def => ({ ...d, hidden: true });

const tri = (): Def[] => [free('A', 0, 0, 0), free('B', 4, 1, 0), free('C', 1, 3, 1)];
const pave = (): Def[] => solidOf({ kind: 'pave', a: 6, b: 4, c: 3 }).points;
/** A point N with (MN) perpendicular to the plane (ABC). */
const perp = (m: string, n: string, plane: [string, string, string]): Def => footPlane(n, m, plane);
/** C with (AC) perpendicular to (AB): A + (X − its foot on (AB)). */
const rightAt = (c: string, a: string, b: string, x: string): Def[] => [hidden(footLine(`${x}0`, x, [a, b])), combo(c, a, [[1, `${x}0`, x]])];

const EQUI: [string, string, P3][] = [
  ['M', 'X', [-1, 3, 1]],
  ['N', 'Y', [2, 0, 3]],
  ['P', 'Z', [1, 4, -2]],
];
/** Three points of the plan médiateur of [AB]: X moved by →X₀I, X₀ its foot on (AB). */
const MEDIATOR: Def[] = EQUI.flatMap(([p, x, xyz]) => [free(x, ...xyz), hidden(footLine(`${x}0`, x, ['A', 'B'])), combo(p, x, [[1, `${x}0`, 'I']])]);

/** For each space card: a figure where it applies, its points named as its roles. */
const WITNESS: Record<string, Def[]> = {
  'es.droite-dans-plan': [free('P', 0, 0, 0), free('Q', 4, 0, 1), free('R', 0, 4, 2), combo('A', 'P', [[0.2, 'P', 'Q'], [0.7, 'P', 'R']]), combo('B', 'P', [[0.9, 'P', 'Q'], [-0.4, 'P', 'R']])],
  'es.point-droite-plan': [free('P', 0, 0, 0), free('Q', 4, 0, 1), free('R', 0, 4, 2), combo('A', 'P', [[0.2, 'P', 'Q'], [0.7, 'P', 'R']]), combo('B', 'P', [[0.9, 'P', 'Q'], [-0.4, 'P', 'R']]), along('M', 'A', 'B', 1.5)],
  'es.deux-points-communs': [...tri(), combo('M', 'A', [[0.3, 'A', 'B'], [0.2, 'A', 'C']]), combo('N', 'A', [[0.1, 'A', 'B'], [0.8, 'A', 'C']]), free('D', 2, 2, 5), along('E', 'D', 'M', 2), along('F', 'D', 'N', 0.5)],
  'es.paralleles-coplanaires': [...tri(), combo('D', 'C', [[1.5, 'A', 'B']])],
  'es.secantes-coplanaires': [...tri(), hidden(along('K', 'A', 'B', 0.4)), along('D', 'C', 'K', 2)],
  'es.non-coplanaires': [...tri(), free('D', 1, 1, 4)],
  'es.coplanaires-secantes': [...tri(), combo('D', 'A', [[0.5, 'A', 'B'], [0.3, 'A', 'C']])],
  'es.droite-perce-plan': [...tri(), free('M', 2, 2, 4), along('K', 'A', 'B', 0.4), along('N', 'M', 'K', 2)],
  'es.paralleles-transitivite': [...tri(), free('E', 2, -1, 3), combo('D', 'C', [[2, 'A', 'B']]), combo('F', 'E', [[0.5, 'C', 'D']])],
  'es.droite-parallele-plan': [...tri(), free('M', 2, 2, 4), combo('N', 'M', [[1.3, 'A', 'B']])],
  'es.plans-paralleles-secantes': [...tri(), free('D', 1, 1, 5), combo('E', 'D', [[2, 'A', 'B']]), combo('F', 'D', [[0.5, 'A', 'C']])],
  'es.plans-paralleles-droite': [...tri(), free('D', 1, 1, 5), combo('E', 'D', [[1, 'A', 'B']]), combo('F', 'D', [[1, 'A', 'C']]), combo('M', 'A', [[0.3, 'A', 'B'], [0.2, 'A', 'C']]), combo('N', 'A', [[-0.1, 'A', 'B'], [0.7, 'A', 'C']])],
  'es.toit': [...tri(), free('E', 2, 0, 4), combo('D', 'C', [[2, 'A', 'B']]), free('F', -1, 3, -2), meet('M', ['C', 'F'], ['A', 'B', 'E']), meet('N', ['D', 'F'], ['A', 'B', 'E'])],
  'es.plan-coupe-paralleles': [
    ...tri(),
    free('D', 1, 1, 5),
    combo('E', 'D', [[1, 'A', 'B']]),
    combo('F', 'D', [[1, 'A', 'C']]),
    free('P', -2, 0, 2),
    free('Q', 3, -2, 8),
    free('R', 0, 4, -3),
    meet('M', ['P', 'Q'], ['A', 'B', 'C']),
    meet('N', ['P', 'R'], ['A', 'B', 'C']),
    meet('K', ['P', 'Q'], ['D', 'E', 'F']),
    meet('L', ['P', 'R'], ['D', 'E', 'F']),
  ],
  'es.plans-paralleles-transitivite': [...tri(), free('D', 1, 1, 5), free('G', -2, 3, -4), combo('E', 'D', [[1, 'A', 'B']]), combo('F', 'D', [[1, 'A', 'C']]), combo('H', 'G', [[2, 'A', 'B']]), combo('I', 'G', [[1, 'A', 'C'], [-1, 'A', 'B']])],
  'es.plan-contenant-parallele': [free('C', 0, 0, 0), free('D', 4, 1, 0), free('E', 1, 3, 1), free('A', 2, 2, 4), combo('B', 'A', [[1.5, 'C', 'D']]), free('F', -1, 3, -2), meet('M', ['A', 'F'], ['C', 'D', 'E']), meet('N', ['B', 'F'], ['C', 'D', 'E'])],
  'es.orthogonale-deux-secantes': [...tri(), free('M', 2, 2, 4), perp('M', 'N', ['A', 'B', 'C'])],
  'es.orthogonale-toute-droite': [...tri(), free('M', 2, 2, 4), perp('M', 'N', ['A', 'B', 'C']), combo('P', 'A', [[0.3, 'A', 'B'], [0.2, 'A', 'C']]), combo('Q', 'A', [[-0.1, 'A', 'B'], [0.7, 'A', 'C']])],
  'es.deux-perpendiculaires-plan': [free('P', 0, 0, 0), free('Q', 4, 1, 0), free('R', 1, 3, 1), free('A', 2, 2, 4), free('C', -1, 2, 3), perp('A', 'B', ['P', 'Q', 'R']), perp('C', 'D', ['P', 'Q', 'R'])],
  'es.parallele-perpendiculaire-plan': [free('P', 0, 0, 0), free('Q', 4, 1, 0), free('R', 1, 3, 1), free('A', 2, 2, 4), free('C', -1, 2, 3), perp('A', 'B', ['P', 'Q', 'R']), combo('D', 'C', [[0.7, 'A', 'B']])],
  'es.plans-perpendiculaires': [...tri(), free('M', 2, 2, 4), perp('M', 'N', ['A', 'B', 'C']), free('D', -1, 2, 3), along('E', 'M', 'N', 0.3), along('F', 'M', 'N', 1.7)],
  'es.plan-mediateur': [
    free('A', 0, 0, 0),
    free('B', 4, 1, 2),
    hidden(mid('I', 'A', 'B')),
    ...MEDIATOR,
  ],
  'es.plan-mediateur-equidistant': [
    free('A', 0, 0, 0),
    free('B', 4, 1, 2),
    hidden(mid('I', 'A', 'B')),
    ...MEDIATOR,
    combo('Q', 'M', [[0.4, 'M', 'N'], [0.3, 'M', 'P']]),
  ],
  'es.axe-cercle': [at('B', 4, 0, 0), at('C', 0, 4, 0), at('D', -2.4, -3.2, 0), at('G', 0, 0, 0), at('A', 0, 0, 3)],
  'es.perpendiculaire-unique': [free('B', 0, 0, 0), free('C', 4, 1, 0), free('D', 1, 3, 1), free('A', 2, 2, 4), footPlane('H', 'A', ['B', 'C', 'D']), footPlane('K', 'A', ['C', 'D', 'B'])],
  'es.section-pave-face': [...pave(), along('I', 'A', 'B', 0.4), along('J', 'D', 'C', 0.4), along('K', 'H', 'G', 0.4), along('L', 'E', 'F', 0.4)],
  'es.section-pave-arete': [...pave(), along('M', 'A', 'B', 0.5), along('N', 'B', 'C', 0.3), combo('Q', 'M', [[1, 'B', 'F']]), combo('P', 'N', [[1, 'B', 'F']])],
  'es.section-pyramide-base': [free('S', 1, 1, 5), ...tri(), along('M', 'S', 'A', 0.4), along('N', 'S', 'B', 0.4), along('P', 'S', 'C', 0.4)],
  'es.reduction': [free('S', 1, 1, 5), ...tri(), along('M', 'S', 'A', 0.4), along('N', 'S', 'B', 0.4), along('P', 'S', 'C', 0.4)],
  'es.section-sphere': [free('O', 1, 1, 4), free('P', 0, 0, 0), free('Q', 4, 1, 0), free('Z', 1, 3, 1), footPlane('H', 'O', ['P', 'Q', 'Z']), combo('M', 'P', [[0.3, 'P', 'Q'], [0.5, 'P', 'Z']])],
  'es.section-cone-base': [free('S', 1, 2, 6), free('A', 3, 0, 0), free('X', -2, 1, 0), footLine('O', 'S', ['A', 'X']), along('P', 'S', 'O', 0.4), along('Q', 'S', 'A', 0.4)],
  'es.volume-pave': pave(),
  'es.volume-prisme': [...tri(), free('X', 2, 1, 4), hidden(footPlane('X0', 'X', ['A', 'B', 'C'])), combo('D', 'A', [[1, 'X0', 'X']]), combo('E', 'B', [[1, 'X0', 'X']]), combo('F', 'C', [[1, 'X0', 'X']])],
  'es.volume-pyramide': [...tri(), combo('D', 'A', [[1, 'B', 'C']]), free('S', 2, 2, 5), footPlane('H', 'S', ['A', 'B', 'C'])],
  'es.volume-tetraedre': [free('S', 2, 2, 5), ...tri(), footPlane('H', 'S', ['A', 'B', 'C'])],
  'es.volume-cone': [free('S', 1, 2, 6), free('A', 3, 0, 0), free('X', -2, 1, 0), footLine('O', 'S', ['A', 'X'])],
  'es.volume-cylindre': [free('O', 0, 0, 0), free('A', 3, 1, 0), free('X', 1, 2, 5), ...rightAt('P', 'O', 'A', 'X')],
  'es.volume-boule': [free('O', 0, 0, 0), free('A', 3, 1, 2)],
  'es.aire-laterale-cone': [free('S', 1, 2, 6), free('A', 3, 0, 0), free('X', -2, 1, 0), footLine('O', 'S', ['A', 'X'])],
  'es.hauteur-volume': [free('S', 2, 2, 5), ...tri(), footPlane('H', 'S', ['A', 'B', 'C'])],
  'es.aire-hauteur': [...tri(), footLine('H', 'B', ['A', 'C'])],
  'es.ps-orthogonaux': [...tri(), free('X', 2, 2, 4), hidden(footLine('X0', 'X', ['A', 'B'])), combo('D', 'C', [[1, 'X0', 'X']])],
  'es.ps-cosinus': tri(),
  'es.vecteur-normal': [...tri(), free('M', 2, 2, 4), perp('M', 'N', ['A', 'B', 'C'])],
  'es.normaux-colineaires': [...tri(), free('M', 2, 2, 4), free('P', -1, 3, -3), perp('M', 'N', ['A', 'B', 'C']), perp('P', 'Q', ['A', 'B', 'C'])],
  'es.point-hors-plan': [...tri(), free('M', 2, 2, 4), free('D', -1, 3, -3), perp('M', 'N', ['A', 'B', 'C'])],
  'es.pv-base-directe': solidOf({ kind: 'cube' }).points,
  'es.pv-nul-colineaires': [free('A', 0, 0, 0), free('B', 4, 1, 2), along('C', 'A', 'B', 1.7)],
  'es.pv-non-nul-plan': tri(),
  'es.pv-normal': tri(),
  'es.pv-aire': tri(),
};

/** The plane cards accepted inside a face, on a slanted face in space. */
const FACE_WITNESS: Record<string, Def[]> = {
  'gl.droite-milieux': [...tri(), mid('M', 'A', 'B'), mid('N', 'A', 'C')],
  'gl.droite-milieux-reciproque': [...tri(), mid('M', 'A', 'B'), mid('N', 'A', 'C')],
  'gl.thales': [...tri(), along('M', 'A', 'B', -0.5), along('N', 'A', 'C', -0.5)],
  'gl.thales-reciproque': [...tri(), along('M', 'A', 'B', 1 / 3), along('N', 'A', 'C', 1 / 3)],
  'gl.pythagore': [free('A', 0, 0, 0), free('B', 4, 1, 2), free('X', 1, 3, -1), ...rightAt('C', 'A', 'B', 'X')],
  'gl.pythagore-reciproque': [free('A', 0, 0, 0), free('B', 4, 1, 2), free('X', 1, 3, -1), ...rightAt('C', 'A', 'B', 'X')],
  'gl.parallelogramme-cotes-egaux': [...tri(), combo('D', 'A', [[1, 'B', 'C']])],
  'gl.parallelogramme-cotes': [...tri(), combo('D', 'A', [[1, 'B', 'C']])],
  'gl.parallelogramme-diagonales': [...tri(), combo('D', 'A', [[1, 'B', 'C']]), mid('I', 'A', 'C')],
  'gl.parallelogramme-proprietes': [...tri(), combo('D', 'A', [[1, 'B', 'C']])],
  'gl.rectangle': [free('A', 0, 0, 0), free('B', 4, 1, 2), free('X', 1, 3, -1), ...rightAt('C', 'B', 'A', 'X'), combo('D', 'A', [[1, 'B', 'C']])],
  'gl.losange': [at('A', 0, 0, 0), at('B', 2, 1, 2), at('D', 0, 3, 0), combo('C', 'B', [[1, 'A', 'D']])],
  'gl.carre': [at('A', 0, 0, 0), at('B', 2, 1, 2), at('D', 1, 2, -2), combo('C', 'B', [[1, 'A', 'D']])],
  'gl.centre-gravite': [...tri(), { id: 'G', centre: ['A', 'B', 'C'] }, mid('I', 'B', 'C')],
  'gl.mediatrice-equidistant': [free('A', 0, 0, 0), free('B', 4, 1, 2), mid('I', 'A', 'B'), free('X', 1, 3, -1), hidden(footLine('X0', 'X', ['A', 'B'])), combo('M', 'X', [[1, 'X0', 'I']]), along('N', 'I', 'M', -1)],
};

function figureOf(defs: readonly Def[]) {
  const model = makeSpaceModel(defs);
  return { positions: spacePositions(model), names: model.ids };
}

const space = lowerReasons().filter(c => c.subject === 'space');
const identity = (roles: readonly string[]) => Object.fromEntries(roles.map(r => [r, r]));

describe('the space reason cards (proof.reasons_lower part 3, pack I2)', () => {
  it('are about fifty, each with a figure, French, derja and its twin, unreviewed', () => {
    expect(space.length).toBeGreaterThanOrEqual(45);
    for (const c of space) {
      expect(c.id).toMatch(/^es\./);
      expect(c.figure).toBeDefined();
      expect(c.reviewed).toBe(false);
      expect(reasonSay(c.id)?.ar?.length ?? 0).toBeGreaterThan(0);
      expect(reasonSay(c.id)?.simple).toBeTruthy();
      expect(reasonById(c.id)?.short).toBe(c.short);
      expect(c.count).toBe(c.used.length);
    }
    expect(reasonsOf('space').some(c => c.id === 'es.toit')).toBe(true);
  });

  it('keep digits, formulas and Latin letters out of the derja runs', () => {
    for (const c of space) {
      for (const run of c.say.ar ?? []) {
        if ('ar' in run) {
          expect(`${c.id}: ${run.ar}`).not.toMatch(/: .*[A-Za-z0-9=/²°[\]]/);
        }
        if ('fr' in run) {
          expect(`${c.id}: ${run.fr}`).not.toMatch(/: .*[0-9=/²°[\]]/);
        }
      }
    }
  });

  it('each card holds on a solid where it applies, in every position', () => {
    expect(Object.keys(WITNESS).sort()).toEqual(space.map(c => c.id).sort());
    for (const c of space) {
      const f = c.figure!;
      const { positions, names } = figureOf(WITNESS[c.id]!);
      for (const text of [...f.conditions, ...f.gives]) {
        // Every capital is a role, and every claim reads.
        expect({ id: c.id, text, read: readSpaceClaim(bindClaim(text, f.roles, identity(f.roles)), names) !== null }).toEqual({ id: c.id, text, read: true });
      }
      expect({ id: c.id, issues: checkSpaceReason(positions, names, f, identity(f.roles)) }).toEqual({ id: c.id, issues: [] });
    }
  });

  it('the plane cards accepted inside a face hold on a slanted face', () => {
    expect(Object.keys(FACE_WITNESS).sort()).toEqual([...FACE_CARDS].sort());
    for (const id of FACE_CARDS) {
      const f = reasonFigure(id)!;
      const { positions, names } = figureOf(FACE_WITNESS[id]!);
      expect({ id, issues: checkSpaceReason(positions, names, f, identity(f.roles), true) }).toEqual({ id, issues: [] });
    }
    // In the face ABD it holds; bound to A, B, C with N the midpoint of [AD], it leaves the face.
    const { positions, names } = figureOf([...tri(), free('D', 1, 1, 4), mid('M', 'A', 'B'), mid('N', 'A', 'D')]);
    const f = reasonFigure('gl.droite-milieux')!;
    const issues = checkSpaceReason(positions, names, f, { A: 'A', B: 'B', C: 'D', M: 'M', N: 'N' }, true);
    expect(issues).toEqual([]);
    const wrong = checkSpaceReason(positions, names, f, { A: 'A', B: 'B', C: 'C', M: 'M', N: 'N' }, true);
    expect(wrong.map(i => i.part)).toContain('face');
  });

  it('the conditions catch a card used where it does not apply', () => {
    const issues = (id: string, defs: Def[], bind?: Record<string, string>) => {
      const f = reasonFigure(id)!;
      const { positions, names } = figureOf(defs);
      return checkSpaceReason(positions, names, f, bind ?? identity(f.roles)).map(i => `${i.part}: ${i.claim}`);
    };
    // The toit with (AB) and (CD) not parallel.
    expect(issues('es.toit', [...tri(), free('E', 2, 0, 4), free('D', 3, 3, 3), free('F', -1, 3, -2), meet('M', ['C', 'F'], ['A', 'B', 'E']), meet('N', ['D', 'F'], ['A', 'B', 'E'])])).toContain(
      'condition: (AB) // (CD)',
    );
    // Two parallel planes from only one pair of parallel lines.
    expect(issues('es.plans-paralleles-secantes', [...tri(), free('D', 1, 1, 5), combo('E', 'D', [[2, 'A', 'B']]), free('F', 3, 4, 2)])).toEqual(['condition: (AC) // (DF)', 'gives: (ABC) // (DEF)']);
    // A line orthogonal to one line of the plane only.
    expect(issues('es.orthogonale-deux-secantes', [...tri(), free('M', 2, 2, 4), free('X', 0, 1, 3), hidden(footLine('X0', 'X', ['A', 'B'])), combo('N', 'M', [[1, 'X0', 'X']])])).toEqual([
      'condition: (MN) ⊥ (AC)',
      'gives: (MN) ⊥ (ABC)',
    ]);
    // A section of a pyramid by a plane that is not parallel to the base.
    expect(issues('es.section-pyramide-base', [free('S', 1, 1, 5), ...tri(), along('M', 'S', 'A', 0.4), along('N', 'S', 'B', 0.5), along('P', 'S', 'C', 0.4)])).toContain('condition: (MNP) // (ABC)');
    // The volume of a pyramid with H not the foot of the height.
    expect(issues('es.volume-tetraedre', [free('S', 2, 2, 5), ...tri(), combo('H', 'A', [[0.3, 'A', 'B'], [0.3, 'A', 'C']])])).toEqual(['condition: (SH) ⊥ (ABC)', 'gives: vol(SABC) = 1/3*aire(ABC)*SH']);
  });
});

describe('the areas and volumes the engine computes (pack I2)', () => {
  const sub = (p: P3, q: P3): P3 => [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
  const det = (u: P3, v: P3, w: P3) => u[0] * (v[1] * w[2] - v[2] * w[1]) - u[1] * (v[0] * w[2] - v[2] * w[0]) + u[2] * (v[0] * w[1] - v[1] * w[0]);
  const tetra = (a: P3, b: P3, c: P3, d: P3) => Math.abs(det(sub(a, b), sub(a, c), sub(a, d))) / 6;

  it('cuts polyhedra into tetrahedra and finds the same volumes', () => {
    const S: P3 = [1, 2, 5];
    const [A, B, C, D]: P3[] = [
      [0, 0, 0],
      [4, 0, 0],
      [5, 3, 0],
      [1, 3, 0],
    ];
    expect(measureOf('vol', [S, A!, B!, C!, D!])).toBeCloseTo(tetra(S, A!, B!, C!) + tetra(S, A!, C!, D!), 9);
    const u: P3 = [0, 0, 4];
    const add = (p: P3): P3 => [p[0] + u[0], p[1] + u[1], p[2] + u[2]];
    const [E, F, G] = [A!, B!, C!].map(add) as [P3, P3, P3];
    expect(measureOf('volprisme', [A!, B!, C!, E, F, G])).toBeCloseTo(tetra(A!, B!, C!, E) + tetra(B!, C!, E, F) + tetra(C!, E, F, G), 9);
    expect(measureOf('volpave', [[0, 0, 0], [6, 0, 0], [6, 4, 0], [0, 4, 0], [0, 0, 3], [6, 0, 3], [6, 4, 3], [0, 4, 3]])).toBeCloseTo(72, 9);
    expect(measureOf('aire', [A!, B!, C!, D!])).toBeCloseTo(12, 9);
    expect(() => measureOf('aire', [A!, C!, B!, [0, 5, 0]])).toThrow(/crossed/);
  });

  it('checks the round solids against thin slices, not their own formula', () => {
    const N = 20000;
    const slices = (r: (t: number) => number, h: number) => {
      let v = 0;
      for (let i = 0; i < N; i++) {
        const t = ((i + 0.5) / N) * h;
        v += Math.PI * r(t) ** 2 * (h / N);
      }
      return v;
    };
    const S: P3 = [0, 0, 12];
    const O: P3 = [0, 0, 0];
    const A: P3 = [3.5, 0, 0];
    expect(measureOf('vcone', [S, O, A])).toBeCloseTo(slices(t => 3.5 * (1 - t / 12), 12), 4);
    expect(measureOf('vcyl', [O, S, A])).toBeCloseTo(slices(() => 3.5, 12), 4);
    expect(measureOf('vboule', [O, A])).toBeCloseTo(slices(t => Math.sqrt(Math.max(0, 3.5 ** 2 - (t - 3.5) ** 2)), 7), 3);
    // The lateral surface by rings: 2π r(t) × the slant length of a slice.
    const g = Math.hypot(3.5, 12);
    let lat = 0;
    for (let i = 0; i < N; i++) {
      lat += 2 * Math.PI * 3.5 * (1 - (i + 0.5) / N) * (g / N);
    }
    expect(measureOf('acone', [S, O, A])).toBeCloseTo(lat, 4);
    // The sector's arc is the base circle's perimeter.
    expect((measureOf('secteur', [S, O, A]) / 360) * 2 * Math.PI * g).toBeCloseTo(2 * Math.PI * 3.5, 9);
    // The sphere by rings: 2π R cos φ × R dφ.
    let sph = 0;
    for (let i = 0; i < N; i++) {
      const phi = -Math.PI / 2 + ((i + 0.5) / N) * Math.PI;
      sph += 2 * Math.PI * 3.5 * Math.cos(phi) * 3.5 * (Math.PI / N);
    }
    expect(measureOf('aboule', [O, A])).toBeCloseTo(sph, 4);
    expect(() => measureOf('vcone', [S, O, [3, 0, 1]])).toThrow(/perpendicular/);
  });
});
