/**
 * Pack B1 «letters and sets» (docs/content/B1_PACK_PLAN.md):
 *
 * - `letter_lines`: lines from `ref` down to `target` in the paper's letters
 *   (`line.letters`: an identity in a and b, a polynomial in t), in x and a
 *   parameter together (`line.param`: f′(x) = 3ax² + b, xˢ − 1 with s whole),
 *   or on the exercise's constants (`line.relation_const`: α³ + 4α = 2 so
 *   α = 2/(α² + 4); a² + b² = 19 when a + b = 5 and ab = 3). The idea (a
 *   pick), the lines (an expr node, src/method/exprLine.ts), the conclusion
 *   (a pick).
 * - `num_claim`: a claim between numbers with no x (`0 < 3/2 − √2 < 0,1`),
 *   the exercise's constants allowed: chains of numbers, each link decided by
 *   the engine (`numbersRelate`), finished when they show the claim.
 *
 * Every argument is checked when the graph is built: each final form equals
 * the ref at every sample in every case, each known wrong line differs, a
 * derivative is the derivative (numerically, at sampled parameters), the
 * claim holds. A content mistake throws (EngineError) and cannot reach a
 * student. Domain code, like the other analysis templates.
 */
import { evaluateReal, parseExpression, type Node } from '../engine/expression';
import { rng } from '../engine/expression/equivalence';
import { EngineError, type Fraction } from '../engine/rational';
import { inInterval } from '../engine/relation';
import { equalsRef, type ExprSpec } from './exprLine';
import type { Graph, GraphNode } from './graph';
import { lineLatex } from './lineChain';
import {
  constantNames,
  constantsArg,
  letterRange,
  lettersArg,
  type ConstantCases,
  type LineLetter,
} from './lineLetters';
import { splitLine } from './lineSides';
import { linkHolds, relationContent, type NumbersSpec } from './relationLine';
import { registerTemplate, type Args, type Template } from './templates';
import { exprNode, graphOf, slips, str, strs } from './templatesFunction';

const NO_VALUE: Fraction = [0, 1];
const unique = (xs: string[]): string[] => [...new Set(xs)];

/** The printed functions by name, each an expression in x: `{ "f": "x^2/(x^2+1)" }`. */
function namesArg(args: Args): Record<string, string> | undefined {
  const v = args.names;
  if (v === undefined) {
    return undefined;
  }
  if (
    v === null ||
    typeof v !== 'object' ||
    Array.isArray(v) ||
    !Object.entries(v).every(
      ([k, e]) => /^[fghuvφψ]$/.test(k) && typeof e === 'string',
    )
  ) {
    throw new EngineError(
      'template argument names must be { f: "expression in x" } (letters f, g, h, u, v, φ, ψ)',
    );
  }
  for (const e of Object.values(v as Record<string, string>)) {
    if (!parseExpression(e, { variables: ['x'] }).ok) {
      throw new EngineError(`template argument names: ${e} does not read`);
    }
  }
  return v as Record<string, string>;
}

function numbersArg(args: Args, key: string): number[] {
  const v = args[key];
  if (v === undefined) {
    return [];
  }
  if (!Array.isArray(v) || !v.every(x => typeof x === 'number')) {
    throw new EngineError(`template argument ${key} must be numbers`);
  }
  return v as number[];
}

// ---------------------------------------------------------------------------
// letter_lines.

export const LETTER_CARDS = ['idea', 'compute', 'conclude'] as const;

/**
 * Points where a derivative in x is compared, the other letters sampled on
 * their own intervals (whole values for a whole letter), the constants in
 * each case.
 */
function derivativeSamples(
  vars: readonly LineLetter[],
  cases: ConstantCases,
): Record<string, number>[] {
  const next = rng(4242);
  const out: Record<string, number>[] = [];
  for (let i = 0; i < 40; i++) {
    const point: Record<string, number> = {};
    for (const l of vars) {
      if (l.whole) {
        point[l.name] = l.whole.min + Math.floor((l.whole.max - l.whole.min + 1) * next());
      } else {
        const [lo, hi] = l.on ? letterRange(l.on) : [-6, 6];
        point[l.name] = lo + (hi - lo) * next();
      }
    }
    if (vars.some(l => l.on && !inInterval(l.on, point[l.name]!))) {
      continue;
    }
    for (const c of cases.length > 0 ? cases : [{}]) {
      out.push({ ...point, ...c });
    }
  }
  return out;
}

/** `ref` is the derivative in x of `of`, at sampled values of every other letter. */
function checkDerivative(
  of: string,
  ref: string,
  vars: readonly LineLetter[],
  cases: ConstantCases,
): void {
  const names = [...vars.map(l => l.name), ...constantNames(cases)];
  const read = (e: string): Node => {
    const p = parseExpression(e, { variables: names });
    if (!p.ok) {
      throw new EngineError(`letter_lines: ${e} does not read`);
    }
    return p.ast;
  };
  const f = read(of);
  const d = read(ref);
  const h = 1e-5;
  let compared = 0;
  for (const s of derivativeSamples(vars, cases)) {
    const val = (n: Node, x: number) => {
      try {
        return evaluateReal(n, { ...s, x });
      } catch {
        return Number.NaN;
      }
    };
    const x = s.x!;
    const want = (val(f, x + h) - val(f, x - h)) / (2 * h);
    const got = val(d, x);
    if (!Number.isFinite(want) || !Number.isFinite(got)) {
      continue;
    }
    if (Math.abs(want - got) > 1e-4 * Math.max(1, Math.abs(want))) {
      throw new EngineError(
        `letter_lines: ${ref} is not the derivative in x of ${of} (at ${JSON.stringify(s)})`,
      );
    }
    compared++;
  }
  if (compared < 8) {
    throw new EngineError(
      `letter_lines: the derivative was compared at only ${compared} points (give the letters' intervals)`,
    );
  }
}

function buildLetterLines(args: Args): Graph {
  const vars = lettersArg(args);
  const cases = constantsArg(args);
  if (!vars && !cases) {
    throw new EngineError(
      'letter_lines needs letters or constants (a line in x alone is fn_rewrite)',
    );
  }
  const names = namesArg(args);
  const ref = str(args, 'ref');
  const goals = unique([
    ...(typeof args.target === 'string' ? [args.target] : []),
    ...strs(args, 'goals'),
  ]);
  if (goals.length === 0) {
    throw new EngineError('letter_lines needs a target (or goals)');
  }
  const exclude = numbersArg(args, 'exclude');
  const spec: ExprSpec = {
    variable: 'x',
    ...(vars ? { vars } : { exact: true }),
    ...(cases && { constants: cases }),
    ...(names && { names }),
    ref,
    goals,
    goalNames: [],
    knownWrong: slips(args, 'knownWrong'),
    ...(exclude.length > 0 && { exclude }),
    // « Montrer que … »: the form is printed, his calculation comes first (D99).
    ...(args.given === true && { given: true }),
  };
  // The content's own lines read in its letters, and hold.
  for (const g of goals) {
    let ok = false;
    try {
      ok = equalsRef(spec, g);
    } catch {
      ok = false;
    }
    if (!ok) {
      throw new EngineError(`letter_lines: the final form ${g} is not ${ref}`);
    }
  }
  for (const w of spec.knownWrong) {
    if (equalsRef(spec, w.expr)) {
      throw new EngineError(`letter_lines: the known wrong ${w.expr} is not wrong`);
    }
  }
  const of = args.derivativeOf;
  if (of !== undefined) {
    if (typeof of !== 'string' || !vars?.some(l => l.name === 'x')) {
      throw new EngineError('letter_lines: derivativeOf needs an expression and the letter x');
    }
    checkDerivative(of, ref, vars, cases ?? []);
  }
  const label = typeof args.label === 'string' ? args.label : lineLatex(ref);
  return graphOf('letter_lines', LETTER_CARDS, [
    { ...exprNode('lines', 'compute', 'result', spec, label), nameKey: 'letterNode.lines' },
  ]);
}

// ---------------------------------------------------------------------------
// num_claim.

export const NUM_CLAIM_CARDS = ['idea', 'compare', 'conclude'] as const;

function buildNumClaim(args: Args): Graph {
  const claim = str(args, 'claim');
  const cases = constantsArg(args);
  if (cases && cases.length > 1) {
    throw new EngineError('num_claim takes constants with one case');
  }
  const constants = cases?.[0];
  const spec: NumbersSpec = {
    kind: 'numbers',
    claim,
    ...(constants && { constants }),
  };
  if (!splitLine(claim)) {
    throw new EngineError(`num_claim: ${claim} does not read`);
  }
  let chain: ReturnType<typeof relationContent.claimSides>;
  try {
    chain = relationContent.claimSides(spec);
  } catch {
    throw new EngineError(`num_claim: ${claim} is not a claim between numbers`);
  }
  chain.rels.forEach((rel, i) => {
    const v = linkHolds(chain.sides[i]!, rel, chain.sides[i + 1]!, constants ?? {});
    if (v !== true) {
      throw new EngineError(
        `num_claim: ${claim} is ${v === false ? 'false' : 'too close to call'} at its link ${i + 1}`,
      );
    }
  });
  const node: GraphNode = {
    id: 'numbers',
    planCard: 'compare',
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
  return graphOf('num_claim', NUM_CLAIM_CARDS, [node]);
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

export const LETTER_TEMPLATE_IDS = ['letter_lines', 'num_claim'] as const;

registerTemplate(template('letter_lines', LETTER_CARDS, buildLetterLines));
registerTemplate(template('num_claim', NUM_CLAIM_CARDS, buildNumClaim));
