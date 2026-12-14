/**
 * Numbers of 1ère and 2ème (pack B2-line, `tpl.numbers`, docs/content/
 * MISSING_PIECES.md pack A's leftover). Each template knows its answer from
 * the engine and checks every argument when the exercise loads.
 *
 * - `num_power`: powers with the rules as steps, also when the exponents are
 *   too large for a float (A = a²⁰²⁶ × b²⁰²⁵ = (ab)²⁰²⁵ × a with ab = 1):
 *   his lines are compared on a log scale (src/engine/logScale.ts), the
 *   exercise's constants a and b allowed in them. `more` (at most two
 *   `{ ref, target, goals?, label?, knownWrong? }`) adds the next values of
 *   the same question on cards compute2 and compute3 (B after A; a + b,
 *   a² + b², 1/a + 1/b).
 * - `num_radical`: a number with radicals written in a required form: «a√b»
 *   with b free of squares (√75 − 2√12 + √27 = 4√3), or with no radical in
 *   a denominator (3/(√2 + 1) = 3√2 − 3). The content's final forms are
 *   checked to be in that form.
 * - `num_sci`: scientific notation a × 10ⁿ with 1 ≤ a < 10, and the «ordre
 *   de grandeur» (a rounded to one digit) on its own card.
 * - `num_percent`: t % of a number, a number increased or decreased by t %
 *   (the coefficient 1 ± t/100); the value is the engine's exact fraction.
 * - `num_bounds`: an encadrement deduced from a given decimal one («On donne
 *   2,236 < √5 < 2,237»): each of his links must hold for every value of the
 *   given number in its interval (src/engine/bounds.ts), so a true claim he
 *   could not have deduced is refused. One claim per card (compare, compare2).
 */
import { boundedCases, givenNode, withLetter, BOUND_LETTER } from '../engine/bounds';
import { evaluateReal, parseExpression, type Node } from '../engine/expression';
import { evaluateLog } from '../engine/logScale';
import { EngineError, frac, type Fraction } from '../engine/rational';
import { ratToDecimal } from '../engine/rationalFormat';
import { equalsRef, type ExprSpec } from './exprLine';
import type { Graph, GraphNode } from './graph';
import { lineLatex } from './lineChain';
import { constantsArg } from './lineLetters';
import { linkHolds, relationContent, type NumbersSpec } from './relationLine';
import { registerTemplate, type Args, type Template } from './templates';
import { exprNode, graphOf, slips, str, strs } from './templatesFunction';

const NO_VALUE: Fraction = [0, 1];
const unique = (xs: string[]): string[] => [...new Set(xs)];
const hasX = (t: string): boolean => /(?<![A-Za-z])x(?![A-Za-z])/.test(t);

/** A constant expression's AST (the names given may appear), or an EngineError. */
function parseConst(text: string, what: string, names: readonly string[] = []): Node {
  const p = parseExpression(text, { variables: [...names] });
  if (!p.ok) {
    throw new EngineError(`${what}: ${text} does not read`);
  }
  return p.ast;
}

/** A number argument: a JS number or a decimal text with «,» or «.» («2,236»). */
function numberArg(v: unknown, what: string): number {
  const n =
    typeof v === 'number'
      ? v
      : typeof v === 'string' && v.trim() !== ''
      ? Number(v.replace(',', '.'))
      : Number.NaN;
  if (!Number.isFinite(n)) {
    throw new EngineError(`template argument ${what} must be a number`);
  }
  return n;
}

/** The exact step of these templates: an `expr` node with no x, on card `compute`. */
export function exactStep(
  args: Args,
  base: Omit<ExprSpec, 'variable' | 'exact' | 'goals' | 'goalNames' | 'knownWrong'>,
  goals: string[],
  label: string,
  card = 'compute',
  id = 'value',
): GraphNode {
  const spec: ExprSpec = {
    ...base,
    variable: 'x',
    exact: true,
    goals,
    goalNames: [],
    knownWrong: slips(args, 'knownWrong'),
    ...(args.given === true && { given: true }),
  };
  for (const g of goals) {
    if (hasX(g)) {
      throw new EngineError(`the final form ${g} has an x`);
    }
    if (!equalsRef(spec, g)) {
      throw new EngineError(`the final form ${g} is not ${label}`);
    }
  }
  for (const w of spec.knownWrong) {
    if (equalsRef(spec, w.expr)) {
      throw new EngineError(`the known wrong ${w.expr} is not wrong`);
    }
  }
  return {
    ...exprNode(id, card, 'result', spec, label),
    nameKey: id.startsWith('value') ? 'valueNode.value' : 'valueNode.approx',
  };
}

const goalsOf = (args: Args): string[] => unique([str(args, 'target'), ...strs(args, 'goals')]);

// ---------------------------------------------------------------------------
// num_power.

export const NUM_POWER_CARDS = ['idea', 'compute', 'compute2', 'compute3', 'conclude'] as const;

function buildNumPower(args: Args): Graph {
  const cases = constantsArg(args);
  if (cases && cases.length > 1) {
    throw new EngineError('num_power takes constants with one case');
  }
  const scope = cases?.[0] ?? {};
  const more = args.more ?? [];
  if (!Array.isArray(more) || more.length > 2) {
    throw new EngineError('num_power: more takes at most two values');
  }
  const parts: Args[] = [args, ...(more as Args[])];
  const nodes = parts.map((part, i) => {
    const ref = str(part, 'ref');
    if (hasX(ref)) {
      throw new EngineError(`num_power: ${ref} has an x`);
    }
    const v = evaluateLog(parseConst(ref, 'num_power ref', Object.keys(scope)), scope);
    if (Number.isNaN(v.log)) {
      throw new EngineError(`num_power: ${ref} is not a number`);
    }
    const label = typeof part.label === 'string' ? part.label : lineLatex(ref);
    return exactStep(
      { ...part, ...(args.given === true && { given: true }) },
      { ref, logScale: true, ...(cases && { constants: cases }) },
      goalsOf(part),
      label,
      i === 0 ? 'compute' : `compute${i + 1}`,
      i === 0 ? 'value' : `value${i + 1}`,
    );
  });
  const used = new Set(['idea', 'conclude', ...nodes.map(n => n.planCard)]);
  return graphOf('num_power', NUM_POWER_CARDS.filter(c => used.has(c)), nodes);
}

// ---------------------------------------------------------------------------
// num_radical: the form of a number with radicals.

export type RadicalForm = 'simplest' | 'rationalised';

const isSquareFree = (n: number): boolean => {
  for (let k = 2; k * k <= n; k++) {
    if (n % (k * k) === 0) {
      return false;
    }
  }
  return true;
};

/**
 * Is a written number in the form? `simplest`: every √n has n a whole number
 * > 1 free of squares (4√3, 2 − √3, (√3 + 1)/2). `rationalised`: also no
 * radical in a denominator (3√2 − 3, not 3/(√2 + 1)).
 */
export function inRadicalForm(node: Node, form: RadicalForm, under = false): boolean {
  switch (node.type) {
    case 'call':
      if (node.fn !== 'sqrt') {
        return inRadicalForm(node.arg, form, under);
      }
      if (form === 'rationalised' && under) {
        return false;
      }
      return (
        node.arg.type === 'num' &&
        Number.isInteger(node.arg.value) &&
        node.arg.value > 1 &&
        isSquareFree(node.arg.value)
      );
    case 'unary':
      return inRadicalForm(node.arg, form, under);
    case 'binary':
      return (
        inRadicalForm(node.left, form, under) &&
        inRadicalForm(node.right, form, under || node.op === '/')
      );
    default:
      return true;
  }
}

export const NUM_RADICAL_CARDS = ['idea', 'compute', 'conclude'] as const;

function buildNumRadical(args: Args): Graph {
  const ref = str(args, 'ref');
  if (hasX(ref)) {
    throw new EngineError(`num_radical: ${ref} has an x`);
  }
  const form = args.form ?? 'simplest';
  if (form !== 'simplest' && form !== 'rationalised') {
    throw new EngineError('template argument form must be "simplest" or "rationalised"');
  }
  const goals = goalsOf(args);
  for (const g of goals) {
    if (!inRadicalForm(parseConst(g, 'num_radical goal'), form)) {
      throw new EngineError(`num_radical: the final form ${g} is not ${form}`);
    }
  }
  const label = typeof args.label === 'string' ? args.label : lineLatex(ref);
  return graphOf('num_radical', NUM_RADICAL_CARDS, [exactStep(args, { ref }, goals, label)]);
}

// ---------------------------------------------------------------------------
// num_sci: scientific notation and the order of magnitude.

/** a × 10ⁿ written with 1 ≤ |a| < 10 (`1.8*10^6`, `-3.2*10^(-4)`, `10^5`): a and n, or null. */
export function scientificParts(node: Node): { a: number; n: number } | null {
  const tenPower = (p: Node): number | null => {
    if (p.type === 'num' && p.value === 10) {
      return 1;
    }
    if (p.type !== 'binary' || p.op !== '^' || p.left.type !== 'num' || p.left.value !== 10) {
      return null;
    }
    const e = p.right.type === 'unary' && p.right.op === '-' && p.right.arg.type === 'num'
      ? -p.right.arg.value
      : p.right.type === 'num'
      ? p.right.value
      : null;
    return e !== null && Number.isInteger(e) ? e : null;
  };
  const alone = tenPower(node);
  if (alone !== null) {
    return { a: 1, n: alone };
  }
  let sign = 1;
  let m = node;
  if (m.type === 'unary' && m.op === '-') {
    sign = -1;
    m = m.arg;
  }
  if (m.type !== 'binary' || m.op !== '*' || m.left.type !== 'num') {
    return null;
  }
  const n = tenPower(m.right);
  const a = m.left.value;
  return n !== null && a >= 1 && a < 10 ? { a: sign * a, n } : null;
}

export const NUM_SCI_CARDS = ['idea', 'compute', 'approx', 'conclude'] as const;

function buildNumSci(args: Args): Graph {
  const ref = str(args, 'ref');
  if (hasX(ref)) {
    throw new EngineError(`num_sci: ${ref} has an x`);
  }
  const goals = goalsOf(args);
  const sci = scientificParts(parseConst(goals[0]!, 'num_sci target'));
  if (!sci) {
    throw new EngineError(`num_sci: the target ${goals[0]} is not a × 10ⁿ with 1 ≤ a < 10`);
  }
  const label = typeof args.label === 'string' ? args.label : lineLatex(ref);
  const nodes: GraphNode[] = [exactStep(args, { ref, logScale: true }, goals, label)];
  if (args.order === true) {
    // The order of magnitude: a rounded to a whole number (1,8 → 2), times 10ⁿ.
    let a = Math.round(Math.abs(sci.a)) * Math.sign(sci.a);
    let n = sci.n;
    if (Math.abs(a) === 10) {
      a /= 10;
      n += 1;
    }
    const text = `${a}*10^${n < 0 ? `(${n})` : n}`;
    // His line is the order itself, written a × 10ⁿ (2000000 is a step).
    nodes.push(
      exactStep(
        { knownWrong: slips(args, 'orderSlips') },
        { ref: text, logScale: true },
        [text],
        `${label} \\approx`,
        'approx',
        'order',
      ),
    );
  }
  return graphOf(
    'num_sci',
    args.order === true ? NUM_SCI_CARDS : NUM_SCI_CARDS.filter(c => c !== 'approx'),
    nodes,
  );
}

// ---------------------------------------------------------------------------
// num_percent.

export type PercentKind = 'of' | 'increase' | 'decrease';

/** The exact result: t % of b, or b increased / decreased by t %. */
export function percentValue(kind: PercentKind, base: Fraction, rate: Fraction): Fraction {
  const [bn, bd] = base;
  const [rn, rd] = rate;
  const part = frac(bn * rn, bd * rd * 100);
  if (kind === 'of') {
    return part;
  }
  const [pn, pd] = part;
  const sign = kind === 'increase' ? 1 : -1;
  return frac(bn * pd + sign * pn * bd, bd * pd);
}

/** A decimal argument as an exact fraction («2,5» is 5/2). */
function ratOf(v: unknown, what: string): Fraction {
  const t = typeof v === 'number' ? String(v) : typeof v === 'string' ? v.trim().replace(',', '.') : '';
  const m = /^(-?)(\d+)(?:\.(\d{1,6}))?$/.exec(t);
  if (!m) {
    throw new EngineError(`template argument ${what} must be a decimal number`);
  }
  const dec = m[3] ?? '';
  const n = Number(m[2]! + dec) * (m[1] === '-' ? -1 : 1);
  return frac(n, 10 ** dec.length);
}

export const NUM_PERCENT_CARDS = ['idea', 'compute', 'conclude'] as const;

function buildNumPercent(args: Args): Graph {
  const kind = args.kind ?? 'of';
  if (kind !== 'of' && kind !== 'increase' && kind !== 'decrease') {
    throw new EngineError('template argument kind must be "of", "increase" or "decrease"');
  }
  const base = ratOf(args.base, 'base');
  const rate = ratOf(args.rate, 'rate');
  const value = percentValue(kind, base, rate);
  const text = ratToDecimal(value);
  if (text === null) {
    throw new EngineError('num_percent: the result is not a short decimal');
  }
  const b = String(args.base).replace(',', '.');
  const t = String(args.rate).replace(',', '.');
  const ref =
    kind === 'of' ? `${t}/100*${b}` : `${b}*(1${kind === 'increase' ? '+' : '-'}${t}/100)`;
  const target = typeof args.target === 'string' ? args.target : text.replace(',', '.');
  // The slips every percent question shares, kept only when they are wrong here.
  const own = slips(args, 'knownWrong');
  const shared = [
    { expr: `${t}*${b}`, id: 'pct_no_hundred' },
    ...(kind !== 'of'
      ? [
          { expr: `${b}${kind === 'increase' ? '+' : '-'}${t}`, id: 'pct_rate_added' },
          { expr: `${t}/100*${b}`, id: 'pct_part_only' },
        ]
      : []),
  ];
  const label = typeof args.label === 'string' ? args.label : lineLatex(ref);
  const spec0: ExprSpec = { variable: 'x', exact: true, ref, goals: [], goalNames: [], knownWrong: [] };
  const knownWrong = [...own, ...shared.filter(s => !equalsRef(spec0, s.expr))];
  const node = exactStep(
    { ...args, knownWrong },
    { ref },
    unique([target, ...strs(args, 'goals')]),
    label,
  );
  return { ...graphOf('num_percent', NUM_PERCENT_CARDS, [node]), printed: [] };
}

// ---------------------------------------------------------------------------
// num_bounds: an encadrement deduced from a given one.

export const NUM_BOUNDS_CARDS = ['idea', 'compare', 'compare2', 'conclude'] as const;

function buildNumBounds(args: Args): Graph {
  const g = (args.given ?? null) as Record<string, unknown> | null;
  if (g === null || typeof g !== 'object' || typeof g.of !== 'string') {
    throw new EngineError('template argument given must be { of: "sqrt(5)", from, to }');
  }
  const consts = (args.constants ?? {}) as Record<string, unknown>;
  if (typeof consts !== 'object' || !Object.values(consts).every(v => typeof v === 'string')) {
    throw new EngineError('template argument constants must be { b: "sqrt(5)-2" }');
  }
  const given = { of: g.of, from: numberArg(g.from, 'given.from'), to: numberArg(g.to, 'given.to') };
  const { at, cases } = boundedCases(given);
  const of = givenNode(given.of);
  const definitions = consts as Record<string, string>;
  const trueValues: Record<string, number> = {};
  for (const [name, text] of Object.entries(definitions)) {
    trueValues[name] = evaluateReal(parseConst(text, `num_bounds constant ${name}`));
  }
  const raw = args.claims ?? (args.claim !== undefined ? [args.claim] : []);
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 2) {
    throw new EngineError('num_bounds takes one claim or two claims');
  }
  const nodes = raw.map((item, k) => {
    const o = (typeof item === 'string' ? { claim: item } : item) as Record<string, unknown>;
    if (typeof o.claim !== 'string') {
      throw new EngineError('a num_bounds claim is "0.236<b<0.237" or { claim, via }');
    }
    const claim = o.claim;
    const spec: NumbersSpec = {
      kind: 'numbers',
      claim,
      constants: trueValues,
      bounded: { of: given.of, at, cases },
    };
    let chain: ReturnType<typeof relationContent.claimSides>;
    try {
      chain = relationContent.claimSides(spec);
    } catch {
      throw new EngineError(`num_bounds: ${claim} is not a claim between numbers`);
    }
    const own = { ...trueValues, [BOUND_LETTER]: at };
    chain.rels.forEach((rel, i) => {
      if (linkHolds(chain.sides[i]!, rel, chain.sides[i + 1]!, own) !== true) {
        throw new EngineError(`num_bounds: ${claim} is not true at its link ${i + 1}`);
      }
    });
    if (chain.sides.length === 3 && args.tight !== false) {
      // The deduced bounds: the way the paper writes the middle (`via`, or a
      // constant's definition), at the given ends.
      const mid = chain.sides[1]!;
      const viaText =
        typeof o.via === 'string'
          ? o.via
          : mid.type === 'var' && definitions[mid.name] !== undefined
          ? definitions[mid.name]!
          : null;
      const via = viaText === null ? mid : withLetter(parseConst(viaText, 'num_bounds via', Object.keys(definitions)), of);
      if (Math.abs(evaluateReal(via, own) - evaluateReal(mid, own)) > 1e-9 * Math.max(1, Math.abs(evaluateReal(mid, own)))) {
        throw new EngineError(`num_bounds: ${viaText ?? 'the middle'} is not the middle of ${claim}`);
      }
      const ends = [given.from, given.to].map(s => evaluateReal(via, { ...own, [BOUND_LETTER]: s }));
      const lo = evaluateReal(chain.sides[0]!, own);
      const hi = evaluateReal(chain.sides[2]!, own);
      const near = (x: number, y: number) => Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(x));
      if (!near(Math.min(...ends), lo) || !near(Math.max(...ends), hi)) {
        throw new EngineError(
          `num_bounds: ${claim} is not the encadrement deduced from the given one (${Math.min(...ends)}, ${Math.max(...ends)})`,
        );
      }
    }
    const node: GraphNode = {
      id: k === 0 ? 'bounds' : 'bounds2',
      planCard: k === 0 ? 'compare' : 'compare2',
      role: 'result',
      unit: 'ratio',
      value: NO_VALUE,
      forms: [],
      bareOk: false,
      inputs: [],
      shape: { kind: 'product', of: [] },
      main: true,
      label: lineLatex(claim),
      nameKey: 'relationNode.numbers',
      relation: spec,
    };
    return node;
  });
  return graphOf(
    'num_bounds',
    nodes.length === 2 ? NUM_BOUNDS_CARDS : NUM_BOUNDS_CARDS.filter(c => c !== 'compare2'),
    nodes,
  );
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
      const built = build(args);
      // A number to compute is printed (piece chips); a claim is not.
      const printed = built.printed ?? (typeof args.ref === 'string' ? [args.ref] : []);
      g = { ...built, printed };
      CACHE.set(key, g);
    }
    return g;
  },
});

export const NUMBER_TEMPLATE_IDS = [
  'num_power',
  'num_radical',
  'num_sci',
  'num_percent',
  'num_bounds',
] as const;

registerTemplate(template('num_power', NUM_POWER_CARDS, buildNumPower));
registerTemplate(template('num_radical', NUM_RADICAL_CARDS, buildNumRadical));
registerTemplate(template('num_sci', NUM_SCI_CARDS, buildNumSci));
registerTemplate(template('num_percent', NUM_PERCENT_CARDS, buildNumPercent));
registerTemplate(template('num_bounds', NUM_BOUNDS_CARDS, buildNumBounds));
