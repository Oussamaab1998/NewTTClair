/**
 * Pack B2.4 «Fonctions de 1ère et de 2ème» (docs/content/PACK_B2_PLAN.md
 * (b) 7 to 9): three templates for functions studied without a derivative.
 *
 * - `aff_function` (`tpl.affine_function`): an affine function from two of
 *   its values (or a linear one from one value): the coefficient a as a value
 *   line, the ordonnée à l'origine b as a value line, then «f(x) = …» as a
 *   line in x. Or (`difference`) f(x₂) − f(x₁) = a(x₂ − x₁) with no f(x₁).
 * - `fn_variation_def` (`tpl.variation_no_derivative`): f(a) − f(b) written
 *   down to a factored form (a line in a and b), then on each interval the
 *   claim «si a ≤ b dans I, alors f(a) ≤ f(b)» as lines in a and b checked
 *   on that region (src/method/regionLine.ts), an optional top value, and the
 *   conclusion and the table (a pick).
 * - `ref_curve` (`tpl.ref_curves`): the canonical form (a line in x), the
 *   vertex and the axis of a parabola, the centre and the asymptotes of a
 *   hyperbola (value lines), a curve as the image of another by a
 *   translation, a homothety or a symmetry (src/method/curveImageLine.ts).
 *
 * Every argument is checked by the engine when the graph is built, so a
 * content mistake throws (EngineError) and cannot reach a student: a and b
 * from the data in exact fractions (and the content's `expect`), the
 * monotony of each piece sampled, the parabola's coefficients and its vertex
 * exactly, the hyperbola's centre against f, the image curve against the
 * map. Cards with no node are picks.
 */
import { exactValue } from '../engine/exactValue';
import { evaluateReal, parseExpression, type Node } from '../engine/expression';
import { rng } from '../engine/expression/equivalence';
import {
  EngineError,
  add,
  div,
  equals,
  frac,
  mul,
  neg,
  sub,
  type Fraction,
} from '../engine/rational';
import { ratToDecimal, ratToString } from '../engine/rationalFormat';
import { inInterval, type Interval, type Rel } from '../engine/relation';
import { interval, optionalInterval } from './argInterval';
import { applyMap, type PlaneMap } from './curveImageLine';
import { equalsRef, type ExprSpec } from './exprLine';
import type { Graph, GraphNode, RawMutation } from './graph';
import { lineLatex } from './lineChain';
import { letterRange, LINE_LETTERS } from './lineLetters';
import { regionClaimHolds, type RegionCore } from './regionLine';
import type { RelationSpec } from './relationLine';
import { registerTemplate, type Args, type Template } from './templates';
import { exprNode, graphOf, slips, str, strs, valueNode } from './templatesFunction';

const NO_VALUE: Fraction = [0, 1];
const unique = (xs: string[]): string[] => [...new Set(xs)];

/** A decimal fraction as the parser reads it (−1.5), or null. */
const decimalOf = (q: Fraction): string | null =>
  ratToDecimal(q) === null ? null : String(q[0] / q[1]);

// ---------------------------------------------------------------------------
// Arguments.

/** A number of the content: a number, or a fraction / integer written as text ("-3/2"). */
export function exactArg(v: unknown, what: string): Fraction {
  if (typeof v === 'number' && Number.isFinite(v)) {
    const q = exactValue({ type: 'num', value: v, text: String(v) });
    if (q) {
      return q;
    }
  }
  if (typeof v === 'string') {
    const p = parseExpression(v, { variables: [] });
    const q = p.ok ? exactValue(p.ast) : null;
    if (q) {
      return q;
    }
  }
  throw new EngineError(`${what} must be an exact number (a number or "-3/2")`);
}

/** The printed name of the function: f, g, h, k, u, v, S, φ or ψ. */
function nameOf(args: Args, fallback = 'f'): string {
  const n = args.name ?? fallback;
  if (typeof n !== 'string' || !/^[fghkuvSφψ]$/.test(n)) {
    throw new EngineError('template argument name must be one letter: f, g, h, k, u, v, S, φ or ψ');
  }
  return n;
}

function readX(expr: string, what: string): Node {
  const p = parseExpression(expr, { variables: ['x'] });
  if (!p.ok) {
    throw new EngineError(`${what}: ${expr} does not read`);
  }
  return p.ast;
}

const atX = (n: Node, x: number): number => {
  try {
    return evaluateReal(n, { x });
  } catch {
    return Number.NaN;
  }
};

/** f(q) exactly at a rational q, or an error. */
function exactAt(n: Node, q: Fraction, what: string): Fraction {
  const v = exactValue(n, { x: q });
  if (!v) {
    throw new EngineError(`${what}: the value at ${ratToString(q)} is not exact`);
  }
  return v;
}

/** A number as the engine's syntax writes it: (−3/2). */
const num = (q: Fraction): string => `(${ratToString(q)})`;
/** A number as the paper prints it: −3/2, 2,5 stays a fraction here. */
const shown = (q: Fraction): string => ratToString(q);

// ---------------------------------------------------------------------------
// aff_function.

export const AFFINE_CARDS = ['slope', 'intercept', 'function', 'rule', 'difference'] as const;

interface Datum {
  x: Fraction;
  y: Fraction;
}

function dataArg(args: Args): Datum[] {
  const v = args.values;
  if (!Array.isArray(v) || v.length < 1 || v.length > 2) {
    throw new EngineError('aff_function: values must be one or two [x, y] pairs');
  }
  return v.map((pair, i) => {
    if (!Array.isArray(pair) || pair.length !== 2) {
      throw new EngineError(`aff_function: values[${i}] must be [x, y]`);
    }
    return {
      x: exactArg(pair[0], `aff_function values[${i}][0]`),
      y: exactArg(pair[1], `aff_function values[${i}][1]`),
    };
  });
}

function coefLetters(args: Args): [string, string] {
  const v = args.coef ?? ['a', 'b'];
  if (
    !Array.isArray(v) ||
    v.length !== 2 ||
    !v.every(c => typeof c === 'string' && LINE_LETTERS.includes(c))
  ) {
    throw new EngineError('aff_function: coef must be two line letters (["a", "b"])');
  }
  return [v[0] as string, v[1] as string];
}

function buildAffine(args: Args): Graph {
  const name = nameOf(args);
  const data = dataArg(args);
  const linear = args.linear === true;
  const [aName, bName] = coefLetters(args);
  if (linear !== (data.length === 1)) {
    throw new EngineError('aff_function: a linear function takes one value, an affine one two');
  }
  const d1 = data[0]!;
  const d2 = data[1];
  if (linear && equals(d1.x, frac(0))) {
    throw new EngineError('aff_function: a linear function is not found from its value at 0');
  }
  if (d2 && equals(d1.x, d2.x)) {
    throw new EngineError('aff_function: two values at the same x');
  }
  // The engine's a and b, in exact fractions.
  const a = d2 ? div(sub(d2.y, d1.y), sub(d2.x, d1.x)) : div(d1.y, d1.x);
  const b = linear ? frac(0) : sub(d1.y, mul(a, d1.x));
  const expect = args.expect;
  if (expect !== undefined) {
    const e = expect as { a?: unknown; b?: unknown };
    if (e.a !== undefined && !equals(exactArg(e.a, 'expect.a'), a)) {
      throw new EngineError(`aff_function: expect.a is not ${shown(a)}`);
    }
    if (e.b !== undefined && !equals(exactArg(e.b, 'expect.b'), b)) {
      throw new EngineError(`aff_function: expect.b is not ${shown(b)}`);
    }
  }
  const roads: RawMutation[] = [];
  // The slope upside down: Δx / Δy.
  if (d2 && !equals(d2.y, d1.y)) {
    const upside = div(sub(d2.x, d1.x), sub(d2.y, d1.y));
    if (!equals(upside, a)) {
      roads.push({ id: 'affine_slope_inverted', nodeId: 'slope', expr: ratToString(upside) });
    }
  }
  if (linear && !equals(d1.y, frac(0))) {
    const upside = div(d1.x, d1.y);
    if (!equals(upside, a)) {
      roads.push({ id: 'affine_slope_inverted', nodeId: 'slope', expr: ratToString(upside) });
    }
  }
  // b with the sign of a·x₁ kept: y₁ + a·x₁.
  const bSlip = add(d1.y, mul(a, d1.x));
  if (!linear && !equals(bSlip, b)) {
    roads.push({ id: 'affine_intercept_sign', nodeId: 'intercept', expr: ratToString(bSlip) });
  }
  const nodes: GraphNode[] = [];
  const diff = args.difference;
  if (diff !== undefined) {
    // « Sans calculer f(100) ni f(103) »: f(x₂) − f(x₁) = a(x₂ − x₁).
    if (!Array.isArray(diff) || diff.length !== 2) {
      throw new EngineError('aff_function: difference must be [x2, x1]');
    }
    const u = exactArg(diff[0], 'difference[0]');
    const w = exactArg(diff[1], 'difference[1]');
    const value = mul(a, sub(u, w));
    nodes.push({
      ...valueNode('difference', 'difference', value, unique(strs(args, 'differenceForms')), {
        proof: true,
        label: `${name}(${shown(u)}) - ${name}(${shown(w)})`,
      }),
      nameKey: 'algebraNode.difference',
    });
    const wrong = mul(a, sub(w, u));
    if (!equals(wrong, value)) {
      roads.push({ id: 'affine_difference_order', nodeId: 'difference', expr: ratToString(wrong) });
    }
    if (args.slope === true) {
      nodes.push({
        ...valueNode('slope', 'slope', a, [], { bareOk: true, label: aName }),
        nameKey: 'algebraNode.slope',
      });
    }
    return graphOf(
      'aff_function',
      AFFINE_CARDS.filter(c => c === 'rule' || c === 'difference' || (c === 'slope' && args.slope === true)),
      nodes,
      roads,
    );
  }
  nodes.push({
    ...valueNode('slope', 'slope', a, unique([...strs(args, 'slopeForms'), ratToString(a)]), {
      bareOk: true,
      label: aName,
    }),
    nameKey: 'algebraNode.slope',
  });
  if (!linear && args.intercept !== false) {
    nodes.push({
      ...valueNode('intercept', 'intercept', b, unique([...strs(args, 'interceptForms'), ratToString(b)]), {
        bareOk: true,
        label: bName,
      }),
      nameKey: 'algebraNode.intercept',
    });
  }
  // «f(x) = −3/2 x + 4»: a line in x that he finds (not printed).
  // b < 0 is written «− |b|», as he writes it: a goal «+(−4)» would leave «x − 4» only a support.
  const negB = b[0] < 0;
  const absB: Fraction = negB ? [-b[0], b[1]] : b;
  const tail = (bText: string): string => `${negB ? '-' : '+'}${bText}`;
  const ref = linear ? `${num(a)}*x` : `${num(a)}*x${tail(num(absB))}`;
  // The same form with decimals when a and b have one (−1,5x + 4).
  const da = decimalOf(a);
  const db = decimalOf(absB);
  const decimal =
    da !== null && db !== null && (a[1] !== 1 || b[1] !== 1)
      ? [linear ? `(${da})*x` : `(${da})*x${tail(`(${db})`)}`]
      : [];
  const spec: ExprSpec = {
    variable: 'x',
    ref,
    goals: unique([...strs(args, 'goals'), ref, ...decimal]),
    knownWrong: slips(args, 'knownWrong'),
    given: false,
  };
  for (const g of spec.goals) {
    if (!equalsRef(spec, g)) {
      throw new EngineError(`aff_function: the form ${g} is not ${shown(a)}x + ${shown(b)}`);
    }
  }
  for (const w of spec.knownWrong) {
    if (equalsRef(spec, w.expr)) {
      throw new EngineError(`aff_function: the known wrong ${w.expr} is not wrong`);
    }
  }
  nodes.push({
    ...exprNode('function', 'function', 'result', spec, `${name}(x)`),
    nameKey: 'algebraNode.function',
  });
  const cards = AFFINE_CARDS.filter(
    c =>
      c !== 'rule' &&
      c !== 'difference' &&
      (c !== 'intercept' || (!linear && args.intercept !== false)),
  );
  return graphOf('aff_function', cards, nodes, roads);
}

// ---------------------------------------------------------------------------
// fn_variation_def.

export const VARIATION_DEF_CARDS = ['difference', 'sign', 'sign2', 'top', 'conclude'] as const;

interface Piece {
  on: Interval;
  increasing: boolean;
  strict: boolean;
  write: boolean;
  knownWrong: { expr: string; id: string }[];
}

function piecesArg(args: Args): Piece[] {
  const v = args.pieces;
  if (!Array.isArray(v) || v.length < 1 || v.length > 4) {
    throw new EngineError('fn_variation_def: pieces must be one to four intervals');
  }
  const out = v.map((p, i) => {
    const o = (p ?? {}) as Args;
    if (o.direction !== 'increasing' && o.direction !== 'decreasing') {
      throw new EngineError(`fn_variation_def: pieces[${i}].direction is increasing or decreasing`);
    }
    return {
      on: interval(o, 'on'),
      increasing: o.direction === 'increasing',
      strict: o.strict === true,
      write: o.write !== false,
      knownWrong: slips(o, 'knownWrong'),
    };
  });
  // Two written claims at most (cards sign and sign2); the other pieces are only checked.
  if (out.filter(p => p.write).length > 2) {
    throw new EngineError('fn_variation_def: at most two pieces are written (write: false for the others)');
  }
  return out;
}

/** The monotony on I, sampled: f(a) ≤ f(b) (or ≥, strict) for a < b in I. */
function checkMonotony(f: Node, p: Piece, exclude: readonly number[], what: string): void {
  const [lo, hi] = letterRange(p.on);
  const next = rng(3141);
  let seen = 0;
  for (let i = 0; i < 400 && seen < 120; i++) {
    let a = lo + (hi - lo) * next();
    let b = lo + (hi - lo) * next();
    if (a > b) {
      [a, b] = [b, a];
    }
    if (
      b - a < 1e-4 ||
      !inInterval(p.on, a) ||
      !inInterval(p.on, b) ||
      exclude.some(e => Math.abs(a - e) < 1e-3 || Math.abs(b - e) < 1e-3)
    ) {
      continue;
    }
    const fa = atX(f, a);
    const fb = atX(f, b);
    if (!Number.isFinite(fa) || !Number.isFinite(fb)) {
      continue;
    }
    seen++;
    const d = fb - fa;
    const e = 1e-9 * Math.max(1, Math.abs(fa), Math.abs(fb));
    const ok = p.increasing ? (p.strict ? d > e : d >= -e) : p.strict ? d < -e : d <= e;
    if (!ok) {
      throw new EngineError(
        `${what}: f is not ${p.strict ? 'strictly ' : ''}${p.increasing ? 'increasing' : 'decreasing'} (a = ${a}, b = ${b})`,
      );
    }
  }
  if (seen < 20) {
    throw new EngineError(`${what}: too few points of the interval to check the monotony`);
  }
}

function pairArg(args: Args): [string, string] {
  const v = args.letters ?? ['a', 'b'];
  if (
    !Array.isArray(v) ||
    v.length !== 2 ||
    v[0] === v[1] ||
    !v.every(c => typeof c === 'string' && LINE_LETTERS.includes(c) && c !== 'x')
  ) {
    throw new EngineError('fn_variation_def: letters must be two line letters other than x');
  }
  return [v[0] as string, v[1] as string];
}

function numbersArg(args: Args, key: string): number[] {
  const v = args[key];
  if (v === undefined) {
    return [];
  }
  if (!Array.isArray(v) || !v.every(x => typeof x === 'number' && Number.isFinite(x))) {
    throw new EngineError(`template argument ${key} must be numbers`);
  }
  return v as number[];
}

function relationNodeOf(id: string, card: string, relation: RelationSpec, label: string): GraphNode {
  return {
    id,
    planCard: card,
    role: 'result',
    unit: 'ratio',
    value: NO_VALUE,
    forms: [],
    bareOk: false,
    inputs: [],
    shape: { kind: 'product', of: [] },
    main: true,
    label,
    nameKey: `relationNode.${relation.kind}`,
    relation,
  };
}

function buildVariationDef(args: Args): Graph {
  const expr = str(args, 'expr');
  const name = nameOf(args);
  const f = readX(expr, 'fn_variation_def');
  const pair = pairArg(args);
  const [p, q] = pair;
  const names = { [name]: expr };
  const exclude = numbersArg(args, 'exclude');
  const pieces = piecesArg(args);
  const nodes: GraphNode[] = [];
  const roads: RawMutation[] = [];
  // f(a) − f(b) down to a factored form, in a and b.
  const diff = args.difference;
  if (diff !== undefined) {
    const o = (diff ?? {}) as Args;
    const goals = unique([...(typeof o.target === 'string' ? [o.target] : []), ...strs(o, 'goals')]);
    if (goals.length === 0) {
      throw new EngineError('fn_variation_def: difference needs a target');
    }
    const ref = `${name}(${p})-${name}(${q})`;
    const spec: ExprSpec = {
      variable: 'x',
      vars: [{ name: p }, { name: q }],
      names,
      ref,
      goals,
      goalNames: [],
      knownWrong: slips(o, 'knownWrong'),
      ...(exclude.length > 0 && { exclude }),
      ...(o.given === true && { given: true }),
    };
    for (const g of goals) {
      let ok = false;
      try {
        ok = equalsRef(spec, g);
      } catch {
        ok = false;
      }
      if (!ok) {
        throw new EngineError(`fn_variation_def: ${g} is not ${ref}`);
      }
    }
    for (const w of spec.knownWrong) {
      if (equalsRef(spec, w.expr)) {
        throw new EngineError(`fn_variation_def: the known wrong ${w.expr} is not wrong`);
      }
    }
    nodes.push({
      ...exprNode('difference', 'difference', 'part', spec, lineLatex(ref)),
      nameKey: 'algebraNode.difference',
    });
  }
  let written = 0;
  pieces.forEach((piece, i) => {
    checkMonotony(f, piece, exclude, `fn_variation_def pieces[${i}]`);
    if (!piece.write) {
      return;
    }
    written++;
    const rel: Rel = piece.increasing ? (piece.strict ? '<' : '≤') : piece.strict ? '>' : '≥';
    const core: RegionCore = {
      kind: 'region',
      pair,
      ...(piece.strict && { strictOrder: true }),
      on: piece.on,
      lhs: `${name}(${p})`,
      rel,
      rhs: `${name}(${q})`,
      knownWrong: piece.knownWrong,
      names,
      ...(exclude.length > 0 && { exclude }),
    };
    if (regionClaimHolds(core) !== 'yes') {
      throw new EngineError(`fn_variation_def pieces[${i}]: the claim does not hold on the region`);
    }
    const card = written === 1 ? 'sign' : 'sign2';
    nodes.push(relationNodeOf(card, card, core, lineLatex(`${name}(${p})${rel}${name}(${q})`)));
  });
  // The top value (the maximum 2 = f(2)), a value line.
  const top = args.top;
  if (top !== undefined) {
    const o = (top ?? {}) as Args;
    const at = exactArg(o.at, 'top.at');
    const value = exactAt(f, at, 'fn_variation_def top');
    if (o.value !== undefined && !equals(exactArg(o.value, 'top.value'), value)) {
      throw new EngineError(`fn_variation_def: top.value is not ${name}(${shown(at)})`);
    }
    nodes.push(
      valueNode('top', 'top', value, unique([ratToString(value)]), {
        bareOk: true,
        label: `${name}(${shown(at)})`,
      }),
    );
  }
  const used = new Set(nodes.map(n => n.planCard));
  return graphOf(
    'fn_variation_def',
    VARIATION_DEF_CARDS.filter(c => c === 'conclude' || used.has(c)),
    nodes,
    roads,
  );
}

// ---------------------------------------------------------------------------
// ref_curve.

export const REF_CURVE_CARDS = [
  'form',
  'map',
  'image',
  'vertex',
  'axis',
  'centre',
  'asymptotes',
  'conclude',
] as const;

/** a, b, c of ax² + bx + c, exactly; an error when f is not of degree 2. */
function trinomial(f: Node): [Fraction, Fraction, Fraction] {
  const v = (n: number) => exactAt(f, frac(n), 'ref_curve parabola');
  const c = v(0);
  const p1 = v(1);
  const m1 = v(-1);
  const a = div(sub(add(p1, m1), mul(frac(2), c)), frac(2));
  const b = div(sub(p1, m1), frac(2));
  for (const t of [2, 3, -2, 5]) {
    const want = add(add(mul(a, frac(t * t)), mul(b, frac(t))), c);
    if (!equals(v(t), want)) {
      throw new EngineError('ref_curve: the function is not a trinôme ax² + bx + c');
    }
  }
  if (equals(a, frac(0))) {
    throw new EngineError('ref_curve: a parabola needs a ≠ 0');
  }
  return [a, b, c];
}

function pointLabel(args: Args, fallback: string): string {
  const v = args.point ?? fallback;
  if (typeof v !== 'string' || v.trim() === '' || v.length > 3) {
    throw new EngineError('ref_curve: point is the point’s name (S, Ω, S′)');
  }
  return v;
}

function coordNode(id: string, card: string, value: Fraction, label: string, key: string): GraphNode {
  return {
    ...valueNode(id, card, value, [ratToString(value)], { bareOk: true, label }),
    nameKey: `algebraNode.${key}`,
  };
}

/** The map of the transformation, and the maps a student may take by mistake. */
function transformArg(o: Args): { map: PlaneMap; wrong: { map: PlaneMap; id: string }[] } {
  const t = (o.transform ?? {}) as Args;
  if (Array.isArray(t.translation) && t.translation.length === 2) {
    const [u, v] = (t.translation as unknown[]).map((x, i) => exactArg(x, `translation[${i}]`));
    const uu = u![0] / u![1];
    const vv = v![0] / v![1];
    return {
      map: [
        [1, 0, uu],
        [0, 1, vv],
      ],
      wrong: [
        {
          map: [
            [1, 0, -uu],
            [0, 1, -vv],
          ],
          id: 'curve_opposite_vector',
        },
      ],
    };
  }
  if (t.homothety !== undefined) {
    const h = t.homothety as Args;
    const k = exactArg(h.ratio, 'homothety.ratio');
    const c = Array.isArray(h.centre) ? (h.centre as unknown[]) : [0, 0];
    const cx = exactArg(c[0], 'homothety.centre[0]');
    const cy = exactArg(c[1], 'homothety.centre[1]');
    const kk = k[0] / k[1];
    if (kk === 0) {
      throw new EngineError('ref_curve: a homothety has a ratio ≠ 0');
    }
    const ox = cx[0] / cx[1];
    const oy = cy[0] / cy[1];
    const mapOf = (r: number): PlaneMap => [
      [r, 0, ox * (1 - r)],
      [0, r, oy * (1 - r)],
    ];
    return {
      map: mapOf(kk),
      wrong: Math.abs(kk) === 1 ? [] : [{ map: mapOf(1 / kk), id: 'curve_ratio_inverted' }],
    };
  }
  const axes: Record<string, PlaneMap> = {
    x: [
      [1, 0, 0],
      [0, -1, 0],
    ],
    y: [
      [-1, 0, 0],
      [0, 1, 0],
    ],
    origin: [
      [-1, 0, 0],
      [0, -1, 0],
    ],
  };
  const s = t.symmetry;
  if (typeof s === 'string' && axes[s]) {
    const other = s === 'x' ? 'y' : s === 'y' ? 'x' : null;
    return {
      map: axes[s]!,
      wrong: other ? [{ map: axes[other]!, id: 'curve_wrong_symmetry' }] : [],
    };
  }
  throw new EngineError(
    'ref_curve: image.transform is {translation: [u, v]}, {homothety: {ratio, centre}} or {symmetry: "x" | "y" | "origin"}',
  );
}

/** Does the map send the curve y = from(x) onto Y = to(X)? Sampled both ways. */
function sendsOnto(from: Node, fromOn: Interval | undefined, to: Node, toOn: Interval | undefined, map: PlaneMap): boolean {
  const next = rng(2718);
  const range = (on: Interval | undefined) =>
    letterRange(on ?? { from: -6, to: 6, fromOpen: false, toOpen: false });
  const [lo, hi] = range(fromOn);
  let seen = 0;
  for (let i = 0; i < 80; i++) {
    const x = lo + (hi - lo) * next();
    if (fromOn && !inInterval(fromOn, x)) {
      continue;
    }
    const y = atX(from, x);
    if (!Number.isFinite(y)) {
      continue;
    }
    const [X, Y] = applyMap(map, x, y);
    if (toOn && !inInterval(toOn, X)) {
      return false;
    }
    const want = atX(to, X);
    if (!Number.isFinite(want) || Math.abs(want - Y) > 1e-9 * Math.max(1, Math.abs(Y))) {
      return false;
    }
    seen++;
  }
  return seen >= 20;
}

/** The inverse of an affine map with a diagonal part. */
const inverseOf = (m: PlaneMap): PlaneMap => [
  [1 / m[0][0], 0, -m[0][2] / m[0][0]],
  [0, 1 / m[1][1], -m[1][2] / m[1][1]],
];

function imageNode(o: Args, names: Record<string, string>): GraphNode {
  const from = str(o, 'from');
  const to = str(o, 'to');
  const fromOn = optionalInterval(o, 'fromOn');
  const toOn = optionalInterval(o, 'toOn');
  const { map, wrong } = transformArg(o);
  const fromN = readX(from, 'ref_curve image.from');
  const toN = readX(to, 'ref_curve image.to');
  if (!sendsOnto(fromN, fromOn, toN, toOn, map) || !sendsOnto(toN, toOn, fromN, fromOn, inverseOf(map))) {
    throw new EngineError(`ref_curve: the image of y = ${from} is not y = ${to}`);
  }
  // A wrong map that gives the same curve names nothing.
  const wrongMaps = wrong.filter(w => !sendsOnto(fromN, fromOn, toN, toOn, w.map));
  const relation: RelationSpec = {
    kind: 'image',
    from,
    to,
    map,
    wrongMaps,
    ...(fromOn && { fromOn }),
    ...(Object.keys(names).length > 0 && { names }),
  };
  return relationNodeOf('image', 'image', relation, lineLatex(`Y=${to.replace(/(?<![A-Za-z])x(?![A-Za-z])/g, 'X')}`));
}

function buildRefCurve(args: Args): Graph {
  const expr = str(args, 'expr');
  const name = nameOf(args);
  const f = readX(expr, 'ref_curve');
  const kind = args.kind ?? 'none';
  const nodes: GraphNode[] = [];
  const roads: RawMutation[] = [];
  const names: Record<string, string> = { [name]: expr };
  const more = args.names;
  if (more && typeof more === 'object' && !Array.isArray(more)) {
    for (const [k, v] of Object.entries(more as Record<string, unknown>)) {
      if (typeof v !== 'string' || !/^[fghkuvφψ]$/.test(k)) {
        throw new EngineError('ref_curve: names is { g: "expression in x" }');
      }
      readX(v, 'ref_curve names');
      names[k] = v;
    }
  }
  // The canonical form, a line in x he finds (not printed).
  const canonical = args.canonical;
  if (canonical !== undefined) {
    const o = (canonical ?? {}) as Args;
    const spec: ExprSpec = {
      variable: 'x',
      ref: expr,
      goals: unique([str(o, 'target'), ...strs(o, 'goals')]),
      knownWrong: slips(o, 'knownWrong'),
      given: o.given === true,
    };
    for (const g of spec.goals) {
      if (!equalsRef(spec, g)) {
        throw new EngineError(`ref_curve: the canonical form ${g} is not ${expr}`);
      }
    }
    for (const w of spec.knownWrong) {
      if (equalsRef(spec, w.expr)) {
        throw new EngineError(`ref_curve: the known wrong ${w.expr} is not wrong`);
      }
    }
    nodes.push({ ...exprNode('form', 'form', 'part', spec, `${name}(x)`), nameKey: 'relationNode.rewrite' });
  }
  if (args.image !== undefined) {
    nodes.push(imageNode((args.image ?? {}) as Args, names));
  }
  if (kind === 'parabola') {
    const [a, b] = trinomial(f);
    const alpha = div(neg(b), mul(frac(2), a));
    const beta = exactAt(f, alpha, 'ref_curve vertex');
    const S = pointLabel(args, 'S');
    nodes.push(coordNode('vertexX', 'vertex', alpha, `x_{${S}}`, 'vertexX'));
    nodes.push(coordNode('vertexY', 'vertex', beta, `y_{${S}}`, 'vertexY'));
    nodes.push(coordNode('axis', 'axis', alpha, 'x', 'axis'));
    if (!equals(alpha, frac(0))) {
      roads.push({ id: 'vertex_sign', nodeId: 'vertexX', expr: ratToString(neg(alpha)) });
      roads.push({ id: 'vertex_sign', nodeId: 'axis', expr: ratToString(neg(alpha)) });
    }
  } else if (kind === 'hyperbola') {
    const c = args.centre;
    if (!Array.isArray(c) || c.length !== 2) {
      throw new EngineError('ref_curve: a hyperbola needs centre [α, β]');
    }
    const alpha = exactArg(c[0], 'centre[0]');
    const beta = exactArg(c[1], 'centre[1]');
    // f(x) = β + k/(x − α): (f(x) − β)(x − α) is the same k ≠ 0 everywhere.
    let k: Fraction | null = null;
    for (const t of [1, 2, 3, -1, -2, 7]) {
      const x = add(alpha, frac(t, 3));
      const kk = mul(sub(exactAt(f, x, 'ref_curve hyperbola'), beta), sub(x, alpha));
      if (k && !equals(k, kk)) {
        throw new EngineError('ref_curve: f is not β + k/(x − α) with this centre');
      }
      k = kk;
    }
    if (!k || equals(k, frac(0))) {
      throw new EngineError('ref_curve: f is constant, not a hyperbola');
    }
    const O = pointLabel(args, 'Ω');
    nodes.push(coordNode('centreX', 'centre', alpha, `x_{${O}}`, 'centreX'));
    nodes.push(coordNode('centreY', 'centre', beta, `y_{${O}}`, 'centreY'));
    nodes.push(coordNode('asymV', 'asymptotes', alpha, 'x', 'asymV'));
    nodes.push(coordNode('asymH', 'asymptotes', beta, 'y', 'asymH'));
    if (!equals(alpha, frac(0))) {
      roads.push({ id: 'asymptote_sign', nodeId: 'asymV', expr: ratToString(neg(alpha)) });
      roads.push({ id: 'asymptote_sign', nodeId: 'centreX', expr: ratToString(neg(alpha)) });
    }
  } else if (kind !== 'none') {
    throw new EngineError('ref_curve: kind is parabola, hyperbola or none');
  }
  if (nodes.length === 0) {
    throw new EngineError('ref_curve: nothing to write (give canonical, image or a kind)');
  }
  const used = new Set(nodes.map(n => n.planCard));
  const graph = graphOf(
    'ref_curve',
    REF_CURVE_CARDS.filter(c => c === 'conclude' || c === 'map' ? c === 'conclude' || used.has('image') : used.has(c)),
    nodes,
    roads,
  );
  return { ...graph, printed: [expr] };
}

// ---------------------------------------------------------------------------

/** Built once per arguments: the graph is read on every act, and never changed. */
const CACHE = new Map<string, Graph>();

const template = (
  id: string,
  cardKeys: readonly string[],
  build: (args: Args) => Graph,
): Template => ({
  id,
  cardKeys,
  build(args) {
    const key = `${id}|${JSON.stringify(args)}`;
    let g = CACHE.get(key);
    if (!g) {
      g = build(args);
      CACHE.set(key, g);
    }
    return g;
  },
});

export const FUNCTIONS2_TEMPLATE_IDS = ['aff_function', 'fn_variation_def', 'ref_curve'] as const;

registerTemplate(template('aff_function', AFFINE_CARDS, buildAffine));
registerTemplate(template('fn_variation_def', VARIATION_DEF_CARDS, buildVariationDef));
registerTemplate(template('ref_curve', REF_CURVE_CARDS, buildRefCurve));
