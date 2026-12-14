/**
 * A curve as the image of another (pack B2.4, `tpl.ref_curves`,
 * docs/content/PACK_B2_PLAN.md (b) 9): «Montrer que P₁ est l'image de P₀ par
 * l'homothétie de centre O et de rapport −1/2», «… par la translation de
 * vecteur −4 i».
 *
 * M(x ; y) is a point of the first curve, M′(X ; Y) its image (the paper's
 * x′ and y′ are read as X and Y: «x'» and «x′» both). His lines are
 * equations joined by ⇔, each read by the letters it uses:
 * - in x and y: an equation of the first curve («y = x²»): it holds at the
 *   curve's points;
 * - in X and Y: an equation of the image («−2Y = (−2X)² = 4X²»): it holds at
 *   the images of those points;
 * - in both: the map itself («X = x − 4», «x = −2X»): it holds for every
 *   point of the plane and its image.
 * A link that fails is a mismatch; an image equation that holds for a known
 * wrong map instead (the opposite vector, the other symmetry, the inverse
 * ratio) is that slip. The step is finished by «Y = g(X)» with g the image's
 * function (or its printed name: «Y = f(X)»), not true off the curve.
 *
 * Sampled, not a proof, like every line judge of the board.
 */
import { evaluateReal, parseExpression, type Node } from '../engine/expression';
import { rng } from '../engine/expression/equivalence';
import { inInterval, type Interval } from '../engine/relation';
import { letterRange } from './lineLetters';
import { normalizeLine, splitLine, substituteNames, NE } from './lineSides';
import type { RelationVerdict } from './relationLine';

/** An affine map of the plane: X = a x + b y + c, Y = d x + e y + f. */
export type PlaneMap = readonly [
  readonly [number, number, number],
  readonly [number, number, number],
];

/** The slips this judge names (`mut.<id>` in the algebra library). */
export const IMAGE_SLIPS = [
  'curve_opposite_vector',
  'curve_wrong_symmetry',
  'curve_ratio_inverted',
] as const;

export interface ImageCore {
  kind: 'image';
  /** The first curve: y = from(x), on `fromOn`. */
  from: string;
  fromOn?: Interval;
  /** The image: Y = to(X). */
  to: string;
  map: PlaneMap;
  /** Maps a student may take by mistake, each with its slip. */
  wrongMaps: readonly { map: PlaneMap; id: string }[];
  /** The printed functions by name, each in x (`{ f: "-2x^2+8x-6" }`). */
  names?: Readonly<Record<string, string>>;
}

const LETTERS = ['x', 'y', 'X', 'Y'] as const;

/** The paper's primes as the board's capitals: x′ → X, y′ → Y. */
export const unprime = (raw: string): string =>
  raw.replace(/x\s*['′]/g, 'X').replace(/y\s*['′]/g, 'Y');

export const applyMap = (m: PlaneMap, x: number, y: number): [number, number] => [
  m[0][0] * x + m[0][1] * y + m[0][2],
  m[1][0] * x + m[1][1] * y + m[1][2],
];

type Point = Readonly<Record<string, number>>;

function read(text: string, names: ImageCore['names'], vars: readonly string[]): Node | null {
  const plain = names ? substituteNames(text, names, 'x') : text;
  if (plain === null) {
    return null;
  }
  const p = parseExpression(plain, { variables: [...vars] });
  return p.ok ? p.ast : null;
}

const fnOf = (expr: string): Node => {
  const p = parseExpression(expr, { variables: ['x'] });
  if (!p.ok) {
    throw new Error(`curve image: ${expr} does not read`);
  }
  return p.ast;
};

const at = (n: Node, pt: Point): number => {
  try {
    return evaluateReal(n, pt);
  } catch {
    return Number.NaN;
  }
};

/** Points (x, y) of the first curve and their images (X, Y) under `map`. */
export function curvePoints(spec: ImageCore, map: PlaneMap = spec.map, off = 0): Point[] {
  const f = fnOf(spec.from);
  const [lo, hi] = letterRange(spec.fromOn ?? { from: -6, to: 6, fromOpen: false, toOpen: false });
  const next = rng(5521);
  const out: Point[] = [];
  for (let i = 0; i < 60; i++) {
    const x = lo + (hi - lo) * next();
    if (spec.fromOn && !inInterval(spec.fromOn, x)) {
      continue;
    }
    const y = at(f, { x }) + off;
    if (!Number.isFinite(y)) {
      continue;
    }
    const [X, Y] = applyMap(map, x, y);
    out.push({ x, y, X, Y });
  }
  return out;
}

/** Any points of the plane and their images: for a map line. */
function planePoints(map: PlaneMap): Point[] {
  const next = rng(733);
  const out: Point[] = [];
  for (let i = 0; i < 40; i++) {
    const x = -8 + 16 * next();
    const y = -8 + 16 * next();
    const [X, Y] = applyMap(map, x, y);
    out.push({ x, y, X, Y });
  }
  return out;
}

const tol = (a: number, b: number) => 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));

/** l = r at every point where both are defined (at least 12 of them). */
function equalAt(l: Node, r: Node, pts: readonly Point[]): 'yes' | 'no' | 'unknown' {
  let seen = 0;
  for (const pt of pts) {
    const a = at(l, pt);
    const b = at(r, pt);
    if (!Number.isFinite(a) || !Number.isFinite(b)) {
      continue;
    }
    seen++;
    if (Math.abs(a - b) > tol(a, b)) {
      return 'no';
    }
  }
  return seen >= 12 ? 'yes' : 'unknown';
}

function lettersOf(n: Node, out: Set<string>): Set<string> {
  switch (n.type) {
    case 'var':
      out.add(n.name);
      break;
    case 'unary':
    case 'call':
      lettersOf(n.arg, out);
      break;
    case 'binary':
      lettersOf(n.left, out);
      lettersOf(n.right, out);
      break;
    default:
      break;
  }
  return out;
}

const squash = (s: string): string => s.replace(/\s+/g, '');

function shownWith(raw: string, where: number): string {
  let k = -1;
  return normalizeLine(unprime(raw)).replace(/[=]/g, m => {
    k++;
    return k === where ? NE : m;
  });
}

/** Is `Y = g(X)` with g the image's function (either side order)? */
function isImageGoal(sides: readonly Node[], spec: ImageCore, pts: readonly Point[]): boolean {
  if (sides.length !== 2) {
    return false;
  }
  const g = fnOf(spec.to);
  const gOfX = (n: Node) => {
    const used = lettersOf(n, new Set());
    if (used.has('Y') || used.has('x') || used.has('y')) {
      return false;
    }
    return pts.every(pt => {
      const want = at(g, { x: pt.X! });
      const got = at(n, pt);
      return !Number.isFinite(want) || !Number.isFinite(got) || Math.abs(want - got) <= tol(want, got);
    });
  };
  const isY = (n: Node) => n.type === 'var' && n.name === 'Y';
  return (isY(sides[0]!) && gOfX(sides[1]!)) || (isY(sides[1]!) && gOfX(sides[0]!));
}

export function judgeImageLine(
  spec: ImageCore,
  accepted: readonly string[],
  raw: string,
): RelationVerdict {
  const line = unprime(raw);
  const last = accepted[accepted.length - 1];
  if (last !== undefined && squash(unprime(last)) === squash(line)) {
    return { kind: 'unchanged' };
  }
  const parts = splitLine(line);
  if (!parts) {
    return { kind: 'unreadable' };
  }
  const onCurve = curvePoints(spec);
  const plane = planePoints(spec.map);
  let eqIndex = 0;
  let final = false;
  for (const st of parts.statements) {
    if (st.rels.length === 0 || st.set || st.rels.some(r => r !== '=')) {
      return { kind: 'unreadable' };
    }
    const nodes = st.sides.map(s => read(s, spec.names, LETTERS));
    if (nodes.some(n => n === null)) {
      return { kind: 'unreadable' };
    }
    const ns = nodes as Node[];
    const used = new Set<string>();
    ns.forEach(n => lettersOf(n, used));
    const mixed = (used.has('x') || used.has('y')) && (used.has('X') || used.has('Y'));
    // A map line holds for every point; a curve line at the curve's points.
    const pts = mixed ? plane : onCurve;
    for (let i = 1; i < ns.length; i++) {
      const h = equalAt(ns[i - 1]!, ns[i]!, pts);
      if (h === 'unknown') {
        return { kind: 'undetermined' };
      }
      if (h === 'no') {
        if (!mixed && (used.has('X') || used.has('Y'))) {
          const slip = spec.wrongMaps.find(w => {
            const other = curvePoints(spec, w.map);
            return ns.every((n, j) => j === 0 || equalAt(ns[j - 1]!, n, other) === 'yes');
          })?.id;
          if (slip) {
            return { kind: 'wrong', slip };
          }
        }
        if (mixed) {
          const slip = spec.wrongMaps.find(
            w => equalAt(ns[i - 1]!, ns[i]!, planePoints(w.map)) === 'yes',
          )?.id;
          if (slip) {
            return { kind: 'wrong', slip };
          }
        }
        return { kind: 'mismatch', at: eqIndex, shown: shownWith(raw, eqIndex) };
      }
      eqIndex++;
    }
    if (!mixed && !used.has('x') && !used.has('y') && isImageGoal(ns, spec, onCurve)) {
      // Not true off the curve: Y = g(X) is the image's equation, not 0 = 0.
      const off = curvePoints(spec, spec.map, 1);
      if (equalAt(ns[0]!, ns[1]!, off) === 'no') {
        final = true;
      }
    }
  }
  return { kind: 'accepted', final };
}

/** «Show me»: the image's equation, as the engine checked it. */
export function imageReveal(spec: ImageCore): string {
  return `Y=${spec.to.replace(/(?<![A-Za-z])x(?![A-Za-z])/g, 'X')}`;
}
