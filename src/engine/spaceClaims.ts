/**
 * Claims about a solid (pack I: docs/content/PACK_I_PLAN.md (b)), as the
 * student or a card writes them, read into engine.space's `SpaceClaim`:
 *
 * - «A, C, G et E sont coplanaires», «A, B, C et F ne sont pas coplanaires»,
 *   «A, O et G sont alignés»;
 * - «(IJK) ∥ (BDE)», «(JK) ∥ (CFH)», «(IJ) ∥ (BD)», «(AE) ⊥ (ABC)»;
 * - «I ∈ (ABC)», «I ∉ (ABC)», «O ∈ (AG)», «(JK) ⊂ (ADE)»;
 * - «(AG) et (DF) sont sécantes», «(AE) et (BC) sont non coplanaires»;
 * - «O milieu de [DF]», «O = O'», «AEJK parallélogramme», «ABC rectangle en B»,
 *   «AB = AD».
 * - Pack I2 (the space reason cards): «(ABC) ∩ (DEF) = (MN)», «(MN) ∩ (ABC) = {K}»,
 *   «(AB) et (CD) non parallèles», «(MN) ⊄ (ABC)», «(ABG) et (CDE) distincts»,
 *   «U ≠ V», «I ∈ [AB]», «(MNP) plan médiateur de [AB]», «(MN) médiatrice de [AB]»,
 *   «G centre de gravité de ABC», «ABCDEFGH pavé droit», «M = A*B», «A, M, B et
 *   A, N, C dans le même ordre», «A et C de part et d'autre de (BD)», and a
 *   relation between numbers or vectors «MN = BC/2», «→AB·→CD = 0»,
 *   «det(→AB ; →AD ; →AE) > 0».
 *
 * Planes are three points in parentheses, lines two. Nothing here decides
 * what is true: `checkSpaceClaim` does, on the model.
 */
import { bindClaim, type ReasonFigure } from './geoClaims';
import { checkSpaceClaim, type SpaceClaim, type SpaceObj, type SpacePos, type SpaceThing, type SpaceVerdict } from './space';
import { readSpSide, spaceScope } from './spaceRead';

type Pair = readonly [string, string];

/** The line in one spelling (accents off, the symbols as one character each). */
export function spaceClaimPlain(raw: string): string {
  return raw
    .normalize('NFC')
    .replace(/[\u2066-\u2069\u200E\u200F]/g, '')
    .replace(/[’′]/g, "'")
    .replace(/∥|\\parallel|\/\//g, '∥')
    .replace(/⊥|⟂|\\perp/g, '⊥')
    .replace(/\\not\s*\\subset|⊄/g, '⊄')
    .replace(/\\subset/g, '⊂')
    .replace(/\\neq|\\ne\b/g, '≠')
    .replace(/\\cap/g, '∩')
    .replace(/\\notin/g, '∉')
    .replace(/\\in\b/g, '∈')
    .normalize('NFD')
    // Accents off, but not the slash of ≠, ∉, ⊄, ∦ (U+0338): NFC puts them back.
    .replace(/[\u0300-\u0337\u0339-\u036f]/g, '')
    .normalize('NFC')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[.;]+$/, '')
    .replace(/^(?:donc|alors|ainsi|d'ou|on a|on obtient)\s*:?\s+/i, '')
    .replace(/^(?:les|le|la) (?:points |droites |plans |quadrilatere |triangle )?/i, '')
    .replace(/^(?:quadrilatere|triangle) /i, '');
}

/** A run of point names «AEJK», «A'B», split on the solid's names (longest first). */
export function splitSpacePoints(run: string, names: readonly string[]): string[] | null {
  const sorted = [...names].sort((a, b) => b.length - a.length);
  const out: string[] = [];
  let i = 0;
  while (i < run.length) {
    const hit = sorted.find(n => run.startsWith(n, i));
    if (hit === undefined) {
      return null;
    }
    out.push(hit);
    i += hit.length;
  }
  return out.length > 0 ? out : null;
}

const P = "([A-Z][A-Z0-9']*)";
const OBJ = `\\(${P}\\)`;
const re = (s: string) => new RegExp(`^${s}$`);

const R = {
  parallel: re(`${OBJ} ?∥ ?${OBJ}`),
  perpendicular: re(`${OBJ} ?⊥ ?${OBJ}`),
  isIn: re(`${P} ?(∈|∉) ?${OBJ}`),
  contained: re(`${OBJ} ?⊂ ?${OBJ}`),
  pair: re(`${OBJ} et ${OBJ} (?:sont )?(?:des droites )?(secantes|non coplanaires|paralleles|orthogonales|perpendiculaires)`),
  list: re(`(.+?) (sont|ne sont pas|sont non|non)? ?(coplanaires|alignes)`),
  midpoint: re(`${P} (?:est )?(?:le )?milieu (?:de |du segment )?\\[${P}\\]`),
  same: re(`${P} ?= ?${P}`),
  shape: re(`${P} (?:est )?(?:un |une )?(parallelogramme|losange|rectangle|carre|isocele|equilateral)(?: en ${P})?`),
  // Pack I2.
  meet: re(`${OBJ} ?∩ ?${OBJ} ?= ?(?:${OBJ}|\\{${P}\\})`),
  notParallel: re(`${OBJ} ?∦ ?${OBJ}`),
  notContained: re(`${OBJ} ?⊄ ?${OBJ}`),
  pairNot: re(`${OBJ} et ${OBJ} (?:sont )?(non paralleles|distincts|distinctes)`),
  pointsDistinct: re(`${P} ?≠ ?${P}`),
  onSegment: re(`${P} ?∈ ?\\[${P}\\]`),
  mediatorPlane: re(`${OBJ} (?:est )?(?:le )?plan mediateur (?:de |du segment )?\\[${P}\\]`),
  mediatorLine: re(`${OBJ} (?:est )?(?:la )?mediatrice (?:de |du segment )?\\[${P}\\]`),
  centroid: re(`${P} (?:est )?(?:le )?(?:centre de gravite|isobarycentre|centre) (?:de |du |des )?(?:triangle |carre |rectangle |parallelogramme |la face |points )?(.+)`),
  solid: re(`${P} (?:est )?(?:un )?(pave droit|cube|prisme droit)`),
  midStar: re(`${P} ?= ?${P}\\*${P}`),
  sameOrder: re(`${P}, ?${P}, ?${P} et ${P}, ?${P}, ?${P} (?:sont )?dans le meme ordre`),
  sides: re(`${P} et ${P} (?:sont )?(de part et d'autre|du meme cote) (?:de )?${OBJ}`),
};

/** A relation «a = b = c», «a ≠ b», «a > b», «a < b»: every side reads as a line of the reader. */
function relationOf(t: string, names: readonly string[]): SpaceClaim | null {
  const op = t.includes('≠') ? '≠' : t.includes('>') ? '>' : t.includes('<') ? '<' : t.includes('=') ? '=' : null;
  if (op === null || /[∥⊥∈∉⊂⊄∩∦]/.test(t)) {
    return null;
  }
  const sides = t.split(op).map(x => x.trim());
  if (sides.length < 2 || (op !== '=' && sides.length !== 2) || sides.some(x => x === '' || /[=≠<>]/.test(x))) {
    return null;
  }
  const scope = spaceScope(new Map(names.map(n => [n, [0, 0, 0] as const])));
  return sides.every(x => readSpSide(x, scope) !== null) ? { kind: 'relation', op, sides } : null;
}

const tripleOf = (run: string | undefined, names: readonly string[]): readonly [string, string, string] | null => {
  const o = objOf(run, names);
  return o && 'plane' in o ? o.plane : null;
};

/** The pack-I2 forms (after the others failed). */
function moreClaim(t: string, names: readonly string[]): SpaceClaim | null {
  let m: RegExpExecArray | null;
  const has = (id: string | undefined): id is string => id !== undefined && names.includes(id);
  if ((m = R.meet.exec(t))) {
    const a = objOf(m[1], names);
    const b = objOf(m[2], names);
    if (!a || !b) {
      return null;
    }
    if (m[3] !== undefined) {
      const l = lineOf(m[3], names);
      return l && 'plane' in a && 'plane' in b ? { kind: 'meet_line', a: a.plane, b: b.plane, line: l } : null;
    }
    const k = m[4];
    if (!has(k)) {
      return null;
    }
    if ('line' in a) {
      return { kind: 'meet_point', a: a.line, b, point: k };
    }
    return 'line' in b ? { kind: 'meet_point', a: b.line, b: a, point: k } : null;
  }
  if ((m = R.notParallel.exec(t))) {
    const a = objOf(m[1], names);
    const b = objOf(m[2], names);
    return a && b ? { kind: 'not_parallel', a, b } : null;
  }
  if ((m = R.notContained.exec(t))) {
    const l = lineOf(m[1], names);
    const p = tripleOf(m[2], names);
    return l && p ? { kind: 'not_contained', line: l, plane: p } : null;
  }
  if ((m = R.pairNot.exec(t))) {
    const a = objOf(m[1], names);
    const b = objOf(m[2], names);
    if (!a || !b) {
      return null;
    }
    return m[3] === 'non paralleles' ? { kind: 'not_parallel', a, b } : { kind: 'distinct', a, b };
  }
  if ((m = R.pointsDistinct.exec(t)) && has(m[1]) && has(m[2])) {
    return { kind: 'distinct', a: { point: m[1] }, b: { point: m[2] } };
  }
  if ((m = R.onSegment.exec(t))) {
    const of = lineOf(m[2], names);
    return has(m[1]) && of ? { kind: 'on_segment', point: m[1], of } : null;
  }
  if ((m = R.mediatorPlane.exec(t))) {
    const p = tripleOf(m[1], names);
    const of = lineOf(m[2], names);
    return p && of ? { kind: 'mediator_plane', plane: p, of } : null;
  }
  if ((m = R.mediatorLine.exec(t))) {
    const l = lineOf(m[1], names);
    const of = lineOf(m[2], names);
    return l && of ? { kind: 'mediator_line', line: l, of } : null;
  }
  if ((m = R.solid.exec(t))) {
    const v = splitSpacePoints(m[1]!, names);
    const shape = m[2] === 'prisme droit' ? 'prisme' : m[2] === 'cube' ? 'cube' : 'pavé';
    return v && new Set(v).size === v.length && v.length === (shape === 'prisme' ? 6 : 8) ? { kind: 'solid', shape, v } : null;
  }
  if ((m = R.centroid.exec(t))) {
    const of = pointList(m[2]!, names);
    return has(m[1]) && of && of.length >= 2 && new Set(of).size === of.length ? { kind: 'centroid', point: m[1], of } : null;
  }
  if ((m = R.midStar.exec(t))) {
    return has(m[1]) && has(m[2]) && has(m[3]) && m[2] !== m[3] ? { kind: 'midpoint', point: m[1], of: [m[2], m[3]] } : null;
  }
  if ((m = R.sameOrder.exec(t))) {
    const ps = [m[1], m[2], m[3], m[4], m[5], m[6]];
    if (!ps.every(has)) {
      return null;
    }
    const [a, b, c, d, e, f] = ps as [string, string, string, string, string, string];
    return { kind: 'same_order', first: [a, b, c], second: [d, e, f] };
  }
  if ((m = R.sides.exec(t))) {
    const l = lineOf(m[4], names);
    return has(m[1]) && has(m[2]) && l ? { kind: 'sides', same: m[3] !== "de part et d'autre", a: m[1], b: m[2], line: l } : null;
  }
  return relationOf(t, names);
}

/** A list «A, C, G et E» or «ACGE» of point names. */
function pointList(text: string, names: readonly string[]): string[] | null {
  const parts = text.split(/\s*(?:,|\bet\b)\s*/).filter(x => x !== '');
  if (parts.length === 1) {
    return splitSpacePoints(parts[0]!.replace(/\s+/g, ''), names);
  }
  const out: string[] = [];
  for (const p of parts) {
    if (!names.includes(p)) {
      return null;
    }
    out.push(p);
  }
  return out;
}

function objOf(run: string | undefined, names: readonly string[]): SpaceObj | null {
  const ps = run === undefined ? null : splitSpacePoints(run, names);
  if (!ps || new Set(ps).size !== ps.length) {
    return null;
  }
  if (ps.length === 2) {
    return { line: [ps[0]!, ps[1]!] };
  }
  if (ps.length === 3) {
    return { plane: [ps[0]!, ps[1]!, ps[2]!] };
  }
  return null;
}

const lineOf = (run: string | undefined, names: readonly string[]): Pair | null => {
  const o = objOf(run, names);
  return o && 'line' in o ? o.line : null;
};

/** A claim about the solid, or null when it does not read. */
export function readSpaceClaim(raw: string, names: readonly string[]): SpaceClaim | null {
  const t = spaceClaimPlain(raw);
  let m: RegExpExecArray | null;
  if ((m = R.parallel.exec(t)) || (m = R.perpendicular.exec(t))) {
    const a = objOf(m[1], names);
    const b = objOf(m[2], names);
    if (!a || !b) {
      return null;
    }
    return { kind: R.parallel.test(t) ? 'parallel' : 'perpendicular', a, b };
  }
  if ((m = R.isIn.exec(t))) {
    const obj = objOf(m[3], names);
    if (!names.includes(m[1]!) || !obj) {
      return null;
    }
    return { kind: 'in', point: m[1]!, obj, ...(m[2] === '∉' && { not: true }) };
  }
  if ((m = R.contained.exec(t))) {
    const l = lineOf(m[1], names);
    const p = objOf(m[2], names);
    return l && p && 'plane' in p ? { kind: 'contained', line: l, plane: p.plane } : null;
  }
  if ((m = R.pair.exec(t))) {
    const a = lineOf(m[1], names);
    const b = lineOf(m[2], names);
    if (!a || !b) {
      return null;
    }
    switch (m[3]) {
      case 'secantes':
        return { kind: 'secant', a, b };
      case 'non coplanaires':
        return { kind: 'skew', a, b };
      case 'paralleles':
        return { kind: 'parallel', a: { line: a }, b: { line: b } };
      default:
        return { kind: 'perpendicular', a: { line: a }, b: { line: b } };
    }
  }
  if ((m = R.list.exec(t))) {
    const list = pointList(m[1]!, names);
    const word = m[3] === 'coplanaires' ? 'coplanar' : 'aligned';
    if (!list || list.length < (word === 'coplanar' ? 4 : 3) || new Set(list).size !== list.length) {
      return null;
    }
    const not = m[2] !== undefined && m[2] !== 'sont';
    return { kind: word, points: list, ...(not && { not: true }) };
  }
  if ((m = R.midpoint.exec(t))) {
    const of = lineOf(m[2], names);
    return names.includes(m[1]!) && of ? { kind: 'midpoint', point: m[1]!, of } : null;
  }
  if ((m = R.same.exec(t))) {
    const a = m[1]!;
    const b = m[2]!;
    if (names.includes(a) && names.includes(b) && a !== b) {
      return { kind: 'same_point', a, b };
    }
    const la = lineOf(a, names);
    const lb = lineOf(b, names);
    if (la && lb) {
      return { kind: 'equal_lengths', a: la, b: lb };
    }
  }
  if ((m = R.shape.exec(t))) {
    const ps = splitSpacePoints(m[1]!, names);
    const word = m[2]!;
    const at = m[3];
    if (!ps || new Set(ps).size !== ps.length || (at !== undefined && !ps.includes(at))) {
      return null;
    }
    if (ps.length === 4 && at === undefined && ['parallelogramme', 'losange', 'rectangle', 'carre'].includes(word)) {
      const shape = word === 'carre' ? 'carré' : (word as 'parallelogramme' | 'losange' | 'rectangle');
      return { kind: 'nature', shape, v: [ps[0]!, ps[1]!, ps[2]!, ps[3]!] };
    }
    if (ps.length === 3 && ['rectangle', 'isocele', 'equilateral'].includes(word)) {
      const shape = word === 'isocele' ? 'isocèle' : word === 'equilateral' ? 'équilatéral' : 'rectangle';
      return { kind: 'triangle', shape, v: [ps[0]!, ps[1]!, ps[2]!], ...(at !== undefined && { at }) };
    }
  }
  return moreClaim(t, names);
}

// ---------------------------------------------------------------------------
// The same claim (a step's target and his line).

const sameSet = (a: readonly string[], b: readonly string[]): boolean => a.length === b.length && a.every(x => b.includes(x));

/** Two objects are the same line or the same plane on the solid (in every position). */
function sameObj(positions: readonly SpacePos[], a: SpaceObj, b: SpaceObj): boolean {
  if ('line' in a && 'line' in b) {
    const pa = a.line;
    const pb = b.line;
    return checkSpaceClaim(positions, { kind: 'aligned', points: [pa[0], pa[1], pb[0]] }).holds === 'always' &&
      checkSpaceClaim(positions, { kind: 'aligned', points: [pa[0], pa[1], pb[1]] }).holds === 'always';
  }
  if ('plane' in a && 'plane' in b) {
    return b.plane.every(p => checkSpaceClaim(positions, { kind: 'in', point: p, obj: a }).holds === 'always');
  }
  return false;
}

/** The order of a quadrilateral's vertices around it, up to where it starts and its direction. */
const sameCycle = (a: readonly string[], b: readonly string[]): boolean => {
  if (a.length !== b.length || !sameSet(a, b)) {
    return false;
  }
  const n = a.length;
  const k = b.indexOf(a[0]!);
  const fwd = a.every((x, i) => b[(k + i) % n] === x);
  const back = a.every((x, i) => b[(k - i + n) % n] === x);
  return fwd || back;
};

/** Is his claim the step's claim (the same statement, written another way)? */
export function sameSpaceClaim(positions: readonly SpacePos[], a: SpaceClaim, b: SpaceClaim): boolean {
  const symmetric = (x: [SpaceObj, SpaceObj], y: [SpaceObj, SpaceObj]) =>
    (sameObj(positions, x[0], y[0]) && sameObj(positions, x[1], y[1])) || (sameObj(positions, x[0], y[1]) && sameObj(positions, x[1], y[0]));
  switch (a.kind) {
    case 'aligned':
    case 'coplanar':
      return b.kind === a.kind && (a.not ?? false) === (b.not ?? false) && sameSet(a.points, b.points);
    case 'parallel':
    case 'perpendicular':
      return b.kind === a.kind && symmetric([a.a, a.b], [b.a, b.b]);
    case 'in':
      return b.kind === 'in' && a.point === b.point && (a.not ?? false) === (b.not ?? false) && sameObj(positions, a.obj, b.obj);
    case 'contained':
      return b.kind === 'contained' && sameObj(positions, { line: a.line }, { line: b.line }) && sameObj(positions, { plane: a.plane }, { plane: b.plane });
    case 'midpoint':
      return b.kind === 'midpoint' && a.point === b.point && sameSet(a.of, b.of);
    case 'same_point':
      return b.kind === 'same_point' && sameSet([a.a, a.b], [b.a, b.b]);
    case 'equal_lengths':
      return b.kind === 'equal_lengths' && ((sameSet(a.a, b.a) && sameSet(a.b, b.b)) || (sameSet(a.a, b.b) && sameSet(a.b, b.a)));
    case 'secant':
    case 'skew':
      return b.kind === a.kind && symmetric([{ line: a.a }, { line: a.b }], [{ line: b.a }, { line: b.b }]);
    case 'nature':
      return b.kind === 'nature' && a.shape === b.shape && sameCycle(a.v, b.v);
    case 'triangle':
      return b.kind === 'triangle' && a.shape === b.shape && sameSet(a.v, b.v) && a.at === b.at;
    case 'meet_line':
      return (
        b.kind === 'meet_line' &&
        symmetric([{ plane: a.a }, { plane: a.b }], [{ plane: b.a }, { plane: b.b }]) &&
        sameObj(positions, { line: a.line }, { line: b.line })
      );
    case 'meet_point':
      return b.kind === 'meet_point' && a.point === b.point && sameObj(positions, { line: a.a }, { line: b.a }) && sameObj(positions, a.b, b.b);
    case 'not_parallel':
      return b.kind === 'not_parallel' && symmetric([a.a, a.b], [b.a, b.b]);
    case 'not_contained':
      return b.kind === 'not_contained' && sameObj(positions, { line: a.line }, { line: b.line }) && sameObj(positions, { plane: a.plane }, { plane: b.plane });
    case 'distinct': {
      if (b.kind !== 'distinct') {
        return false;
      }
      const same = (x: SpaceThing, y: SpaceThing) => ('point' in x || 'point' in y ? JSON.stringify(x) === JSON.stringify(y) : sameObj(positions, x, y));
      return (same(a.a, b.a) && same(a.b, b.b)) || (same(a.a, b.b) && same(a.b, b.a));
    }
    case 'on_segment':
      return b.kind === 'on_segment' && a.point === b.point && sameSet(a.of, b.of);
    case 'mediator_plane':
      return b.kind === 'mediator_plane' && sameSet(a.of, b.of) && sameObj(positions, { plane: a.plane }, { plane: b.plane });
    case 'mediator_line':
      return b.kind === 'mediator_line' && sameSet(a.of, b.of) && sameObj(positions, { line: a.line }, { line: b.line });
    case 'centroid':
      return b.kind === 'centroid' && a.point === b.point && sameSet(a.of, b.of);
    default:
      return JSON.stringify(a) === JSON.stringify(b);
  }
}

/** The points a claim names (for the pad). */
export function spaceClaimPoints(c: SpaceClaim): string[] {
  const obj = (o: SpaceObj): readonly string[] => ('line' in o ? o.line : o.plane);
  switch (c.kind) {
    case 'aligned':
    case 'coplanar':
      return [...c.points];
    case 'parallel':
    case 'perpendicular':
      return [...obj(c.a), ...obj(c.b)];
    case 'in':
      return [c.point, ...obj(c.obj)];
    case 'contained':
      return [...c.line, ...c.plane];
    case 'midpoint':
      return [c.point, ...c.of];
    case 'same_point':
      return [c.a, c.b];
    case 'equal_lengths':
    case 'secant':
    case 'skew':
      return [...c.a, ...c.b];
    case 'nature':
    case 'triangle':
    case 'solid':
      return [...c.v];
    case 'meet_line':
      return [...c.a, ...c.b, ...c.line];
    case 'meet_point':
      return [...c.a, ...obj(c.b), c.point];
    case 'not_parallel':
      return [...obj(c.a), ...obj(c.b)];
    case 'not_contained':
      return [...c.line, ...c.plane];
    case 'distinct': {
      const thing = (x: SpaceThing): readonly string[] => ('point' in x ? [x.point] : obj(x));
      return [...thing(c.a), ...thing(c.b)];
    }
    case 'on_segment':
      return [c.point, ...c.of];
    case 'mediator_plane':
      return [...c.plane, ...c.of];
    case 'mediator_line':
      return [...c.line, ...c.of];
    case 'centroid':
      return [c.point, ...c.of];
    case 'same_order':
      return [...c.first, ...c.second];
    case 'sides':
      return [c.a, c.b, ...c.line];
    case 'relation':
      return [];
  }
}

// ---------------------------------------------------------------------------
// Reason cards on a solid (pack I2: docs/content/PACK_I2_PLAN.md (b)).

export interface SpaceReasonIssue {
  claim: string;
  part: 'condition' | 'gives' | 'face';
  verdict: SpaceVerdict | 'unreadable';
}

/**
 * A card's conditions and conclusions on the solid, its roles bound to the
 * solid's points: every one must hold in every position. A plane card used
 * inside a face (`face`) also needs its points coplanar. Empty: it applies.
 */
export function checkSpaceReason(
  positions: readonly SpacePos[],
  names: readonly string[],
  card: ReasonFigure,
  bind: Readonly<Record<string, string>>,
  face = false,
): SpaceReasonIssue[] {
  const issues: SpaceReasonIssue[] = [];
  if (face) {
    const pts = [...new Set(card.roles.map(r => bind[r]!))];
    if (pts.length >= 4) {
      const v = checkSpaceClaim(positions, { kind: 'coplanar', points: pts });
      if (v.holds !== 'always') {
        issues.push({ claim: `${pts.join(', ')} coplanaires`, part: 'face', verdict: v });
      }
    }
  }
  const parts: [string, 'condition' | 'gives'][] = [
    ...card.conditions.map(c => [c, 'condition'] as [string, 'condition']),
    ...card.gives.map(c => [c, 'gives'] as [string, 'gives']),
  ];
  for (const [text, part] of parts) {
    const bound = bindClaim(text, card.roles, bind);
    const c = readSpaceClaim(bound, names);
    if (!c) {
      issues.push({ claim: bound, part, verdict: 'unreadable' });
      continue;
    }
    let v: SpaceVerdict;
    try {
      v = checkSpaceClaim(positions, c);
    } catch {
      v = { holds: 'never' };
    }
    if (v.holds !== 'always') {
      issues.push({ claim: bound, part, verdict: v });
    }
  }
  return issues;
}
