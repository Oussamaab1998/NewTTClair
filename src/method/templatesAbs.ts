/**
 * Absolute value (pack B2-line, `tpl.absolute_value`, docs/content/
 * PACK_B2_PLAN.md (b) 6). The engine knows each answer (src/engine/
 * absValue.ts) and checks every argument when the exercise loads.
 *
 * - `abs_number`: a number written without bars (F = |√3 − 2| + |1 − √3| =
 *   2 − √3 + √3 − 1 = 1), after the sign of each inside (a pick card `sign`
 *   whose claims `signs` the engine checks). Slip: the bars dropped with the
 *   sign kept (`abs_sign_kept`), generated when it is wrong.
 * - `abs_on`: |x − 2| written without bars on an interval (2 − x on [1 ; 7/4]),
 *   then, with `bounds`, its encadrement there (fn_relation's claim and its
 *   lower half, on cards `compare` and `bound`).
 * - `abs_solve`: |ax + b| rel k solved by a ⇔ chain to its set (fn_equiv with
 *   sets), the set computed by the engine from the distance reading (|x − c|
 *   ≤ r: the points at distance at most r from c); a `distance` pick card
 *   first, whose centre and radius the engine checks. |A| = |B| takes its
 *   goals from the content (checked).
 * - `abs_cases`: an equation with several bars solved by cases: one ⇔ chain
 *   per interval where no bar changes sign (cards `case1`…), then the union
 *   (card `union`). The engine checks the cases cover ℝ, that no inside
 *   changes sign within a case, and every case's goals.
 */
import {
  absParts,
  absSolution,
  affineOf,
  barsDropped,
  distanceReading,
  fracText,
  setText,
} from '../engine/absValue';
import { evaluateReal, parseExpression, toString, type Node } from '../engine/expression';
import { EngineError, compare, frac, type Fraction } from '../engine/rational';
import type { Interval, Rel } from '../engine/relation';
import { interval } from './argInterval';
import { equalsRef, type ExprSpec } from './exprLine';
import type { Graph, GraphNode } from './graph';
import { lineLatex } from './lineChain';
import { normalizeLine } from './lineSides';
import { registerTemplate, templateOf, type Args, type GraphCtx, type Template } from './templates';
import { exprNode, graphOf, slips, str, strs } from './templatesFunction';
import { exactStep } from './templatesNumbers';

const unique = (xs: string[]): string[] => [...new Set(xs)];

function parseIn(text: string, what: string, letters: string[] = []): Node {
  const p = parseExpression(text, { variables: letters });
  if (!p.ok) {
    throw new EngineError(`${what}: ${text} does not read`);
  }
  return p.ast;
}

function relOf(v: unknown, what: string, equal = true): Rel {
  const r = typeof v === 'string' ? normalizeLine(v.trim()) : '';
  if (r === '<' || r === '>' || r === '≤' || r === '≥' || (equal && r === '=')) {
    return r;
  }
  throw new EngineError(`template argument ${what} must be =, <, ≤, > or ≥`);
}

/** A decimal or fraction argument as an exact fraction («3», «1/2», «2,5»). */
function fractionArg(v: unknown, what: string): Fraction {
  if (typeof v === 'number' && Number.isInteger(v)) {
    return frac(v);
  }
  const t = typeof v === 'string' ? v.trim().replace(',', '.') : '';
  const m = /^(-?\d+)(?:\/(\d+))?$/.exec(t) ?? /^(-?)(\d+)\.(\d{1,6})$/.exec(t);
  if (m && m[0].includes('.')) {
    const dec = m[3]!;
    return frac(Number(m[2]! + dec) * (m[1] === '-' ? -1 : 1), 10 ** dec.length);
  }
  if (m) {
    return frac(Number(m[1]), m[2] === undefined ? 1 : Number(m[2]));
  }
  throw new EngineError(`template argument ${what} must be a number or a fraction`);
}

/** The `abs_sign_kept` slip when dropping the bars changes the value somewhere. */
function signKept(spec: ExprSpec, ref: Node): { expr: string; id: string }[] {
  const dropped = toString(barsDropped(ref));
  return equalsRef(spec, dropped) ? [] : [{ expr: dropped, id: 'abs_sign_kept' }];
}

// ---------------------------------------------------------------------------
// abs_number.

export const ABS_NUMBER_CARDS = ['sign', 'compute', 'conclude'] as const;

function buildAbsNumber(args: Args): Graph {
  const ref = str(args, 'ref');
  const node = parseIn(ref, 'abs_number ref');
  const parts = absParts(node);
  if (parts.length === 0) {
    throw new EngineError(`abs_number: ${ref} has no absolute value`);
  }
  // The sign claims of the pick card: each inside's sign, checked.
  const signs = (args.signs ?? []) as unknown;
  if (!Array.isArray(signs)) {
    throw new EngineError('template argument signs must be [{ of, sign: "+" | "-" }]');
  }
  for (const s of signs as Record<string, unknown>[]) {
    const of = typeof s.of === 'string' ? s.of : '';
    const v = evaluateReal(parseIn(of, 'abs_number signs.of'));
    const want = s.sign === '-' ? -1 : s.sign === '+' ? 1 : 0;
    if (want === 0 || !Number.isFinite(v) || Math.sign(v) !== want) {
      throw new EngineError(`abs_number: the sign of ${of} is not ${String(s.sign)}`);
    }
  }
  const spec0: ExprSpec = { variable: 'x', exact: true, ref, goals: [], goalNames: [], knownWrong: [] };
  const knownWrong = [...slips(args, 'knownWrong'), ...signKept(spec0, node)];
  const label = typeof args.label === 'string' ? args.label : lineLatex(ref);
  const step = exactStep(
    { ...args, knownWrong },
    { ref },
    unique([str(args, 'target'), ...strs(args, 'goals')]),
    label,
  );
  for (const g of step.expr!.goals) {
    if (absParts(parseIn(g, 'abs_number goal')).length > 0) {
      throw new EngineError(`abs_number: the final form ${g} still has bars`);
    }
  }
  return graphOf('abs_number', ABS_NUMBER_CARDS, [step]);
}

// ---------------------------------------------------------------------------
// abs_on.

export const ABS_ON_CARDS = ['sign', 'compute', 'compare', 'bound', 'conclude'] as const;

function buildAbsOn(args: Args, ctx: GraphCtx): Graph {
  const expr = str(args, 'expr');
  const target = str(args, 'target');
  const on = interval(args);
  const node = parseIn(expr, 'abs_on expr', ['x']);
  if (absParts(node).length === 0) {
    throw new EngineError(`abs_on: ${expr} has no absolute value`);
  }
  if (absParts(parseIn(target, 'abs_on target', ['x'])).length > 0) {
    throw new EngineError(`abs_on: the final form ${target} still has bars`);
  }
  const base: ExprSpec = {
    variable: 'x',
    ref: expr,
    goals: [target],
    goalNames: [],
    knownWrong: [],
    on,
    // He finds the form (« Écrire sans le symbole »): it is not printed.
    given: args.given === true,
  };
  if (!equalsRef(base, target)) {
    throw new EngineError(`abs_on: ${target} is not ${expr} on the interval`);
  }
  const knownWrong = [...slips(args, 'knownWrong'), ...signKept(base, node)];
  for (const w of knownWrong) {
    if (equalsRef(base, w.expr)) {
      throw new EngineError(`abs_on: the known wrong ${w.expr} is not wrong`);
    }
  }
  const label = typeof args.label === 'string' ? args.label : lineLatex(expr);
  const nodes: GraphNode[] = [
    {
      ...exprNode('rewrite_line', 'compute', 'result', { ...base, knownWrong }, label),
      nameKey: 'relationNode.rewrite',
    },
  ];
  const b = args.bounds as Record<string, unknown> | undefined;
  if (b !== undefined) {
    // «puis en donner un encadrement»: lower ≤ |x − 2| ≤ upper on the interval.
    const rel = templateOf('fn_relation');
    if (!rel) {
      throw new EngineError('fn_relation is not registered');
    }
    const g = rel.build(
      {
        lhs: expr,
        rel: b.rel ?? '≤',
        rhs: b.upper,
        lower: b.lower,
        lowerRel: b.lowerRel ?? '≤',
        on: args.on,
        ...(b.knownWrong !== undefined && { knownWrong: b.knownWrong }),
      },
      ctx,
    );
    nodes.push(...g.nodes);
  }
  const cards = ABS_ON_CARDS.filter(
    c => b !== undefined || (c !== 'compare' && c !== 'bound'),
  );
  return { ...graphOf('abs_on', cards, nodes), printed: [] };
}

// ---------------------------------------------------------------------------
// abs_solve.

export const ABS_SOLVE_CARDS = ['distance', 'solve', 'conclude'] as const;

function equivNodes(
  start: string,
  goals: string[],
  on: unknown,
  ctx: GraphCtx,
  card: string,
  id: string,
): GraphNode[] {
  const t = templateOf('fn_equiv');
  if (!t) {
    throw new EngineError('fn_equiv is not registered');
  }
  const g = t.build({ start, goals, on: on ?? 'R', set: true }, ctx);
  return g.nodes.map(n => ({ ...n, id, planCard: card }));
}

/** The engine's set of |ax + b| rel k, with the double inequality when it is one. */
export function absGoals(inner: string, rel: Rel, k: Fraction): { set: string; chain: string | null } {
  const aff = affineOf(inner);
  if (!aff) {
    throw new EngineError(`abs_solve: ${inner} is not of the form ax + b`);
  }
  const pieces = absSolution(aff.a, aff.b, rel, k);
  const one = pieces[0];
  const chain =
    pieces.length === 1 && one?.kind === 'interval' && one.from && one.to
      ? `${fracText(one.from)}${one.fromOpen ? '<' : '<='}x${one.toOpen ? '<' : '<='}${fracText(one.to)}`
      : null;
  return { set: setText(pieces), chain };
}

function buildAbsSolve(args: Args, ctx: GraphCtx): Graph {
  const inner = str(args, 'abs');
  const nodes: GraphNode[] = [];
  if (typeof args.other === 'string') {
    // |A| = |B|: A = B ou A = −B, the goals from the content (checked).
    const start = `abs(${inner})=abs(${args.other})`;
    const goals = strs(args, 'goals');
    if (goals.length === 0) {
      throw new EngineError('abs_solve with other needs goals');
    }
    nodes.push(...equivNodes(start, goals, args.on, ctx, 'solve', 'equiv'));
  } else {
    const rel = relOf(args.rel, 'rel');
    const k = fractionArg(args.k, 'k');
    const { set, chain } = absGoals(inner, rel, k);
    const aff = affineOf(inner)!;
    // The distance card: the content's centre and radius are the engine's.
    if (args.centre !== undefined || args.radius !== undefined) {
      const d = distanceReading(aff.a, aff.b, k);
      if (
        (args.centre !== undefined && compare(fractionArg(args.centre, 'centre'), d.centre) !== 0) ||
        (args.radius !== undefined && compare(fractionArg(args.radius, 'radius'), d.radius) !== 0)
      ) {
        throw new EngineError(
          `abs_solve: the distance reading of |${inner}| is centre ${fracText(d.centre)}, radius ${fracText(d.radius)}`,
        );
      }
    }
    const kText = fracText(k);
    const relText = rel === '≤' ? '<=' : rel === '≥' ? '>=' : rel;
    const start = `abs(${inner})${relText}${kText}`;
    const goals = unique([set, ...(chain ? [chain] : []), ...strs(args, 'goals')]);
    nodes.push(...equivNodes(start, goals, undefined, ctx, 'solve', 'equiv'));
  }
  return { ...graphOf('abs_solve', ABS_SOLVE_CARDS, nodes), printed: [] };
}

// ---------------------------------------------------------------------------
// abs_cases.

export const ABS_CASES_CARDS = ['cases', 'case1', 'case2', 'case3', 'case4', 'union', 'conclude'] as const;

function buildAbsCases(args: Args, ctx: GraphCtx): Graph {
  const start = str(args, 'start');
  const raw = args.cases;
  if (!Array.isArray(raw) || raw.length < 2 || raw.length > 4) {
    throw new EngineError('abs_cases takes 2 to 4 cases');
  }
  const sides = start.split(/<=|>=|<|>|=/);
  const insides = sides.flatMap(t => absParts(parseIn(t, 'abs_cases start', ['x'])));
  if (insides.length === 0) {
    throw new EngineError(`abs_cases: ${start} has no absolute value`);
  }
  const ons: Interval[] = (raw as Args[]).map(c => interval(c, 'on'));
  if (Number.isFinite(ons[0]!.from)) {
    throw new EngineError('abs_cases: the first case starts at −∞');
  }
  // The cases cover ℝ, end to end, each end in exactly one case.
  for (let i = 1; i < ons.length; i++) {
    const p = ons[i - 1]!;
    const c = ons[i]!;
    if (p.to !== c.from || p.toOpen === c.fromOpen) {
      throw new EngineError(`abs_cases: case ${i} and case ${i + 1} do not meet end to end`);
    }
  }
  if (Number.isFinite(ons[ons.length - 1]!.to)) {
    throw new EngineError('abs_cases: the last case ends at +∞');
  }
  // No inside changes sign within a case (sampled, the ends excluded).
  ons.forEach((on, i) => {
    const lo = Number.isFinite(on.from) ? on.from : on.to - 20;
    const hi = Number.isFinite(on.to) ? on.to : on.from + 20;
    for (const inside of insides) {
      const signs = new Set<number>();
      for (let t = 1; t < 40; t++) {
        const v = evaluateReal(inside, { x: lo + ((hi - lo) * t) / 40 });
        if (Math.abs(v) > 1e-12) {
          signs.add(Math.sign(v));
        }
      }
      if (signs.size > 1) {
        throw new EngineError(`abs_cases: ${toString(inside)} changes sign in case ${i + 1}`);
      }
    }
  });
  const nodes: GraphNode[] = [];
  (raw as Record<string, unknown>[]).forEach((c, i) => {
    const goals = strs(c as Args, 'goals');
    if (goals.length === 0) {
      throw new EngineError(`abs_cases: case ${i + 1} needs goals`);
    }
    nodes.push(...equivNodes(start, goals, c.on, ctx, `case${i + 1}`, `case${i + 1}`));
  });
  const union = strs(args, 'goals');
  if (union.length === 0) {
    throw new EngineError('abs_cases needs goals (the union)');
  }
  nodes.push(...equivNodes(start, union, undefined, ctx, 'union', 'union'));
  const cards = ABS_CASES_CARDS.filter(
    k => !/^case\d$/.test(k) || Number(k.slice(4)) <= raw.length,
  );
  return { ...graphOf('abs_cases', cards, nodes), printed: [] };
}

// ---------------------------------------------------------------------------

/** Built once per arguments: the graph is read on every act, and never changed. */
const CACHE = new Map<string, Graph>();

const template = (
  id: string,
  cardKeys: readonly string[],
  build: (args: Args, ctx: GraphCtx) => Graph,
): Template => ({
  id,
  cardKeys,
  build(args, ctx) {
    const key = `${id}|${JSON.stringify(args)}`;
    let g = CACHE.get(key);
    if (!g) {
      const built = build(args, ctx);
      g = { ...built, printed: built.printed ?? (typeof args.ref === 'string' ? [args.ref] : []) };
      CACHE.set(key, g);
    }
    return g;
  },
});

export const ABS_TEMPLATE_IDS = ['abs_number', 'abs_on', 'abs_solve', 'abs_cases'] as const;

registerTemplate(template('abs_number', ABS_NUMBER_CARDS, buildAbsNumber));
registerTemplate(template('abs_on', ABS_ON_CARDS, buildAbsOn));
registerTemplate(template('abs_solve', ABS_SOLVE_CARDS, buildAbsSolve));
registerTemplate(template('abs_cases', ABS_CASES_CARDS, buildAbsCases));
