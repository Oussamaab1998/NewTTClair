/**
 * Continuous laws (pack M, `tpl.prob_continuous`, docs/content/M_PACK_PLAN.md
 * section 2): the uniform law on [a, b] (`law: "uniform"`, `on: [a, b]`) and
 * the exponential law (`law: "exponential"`, `lambda`: an exact text, `0.15`
 * or `-1/2*ln(0.8)`). `variable` is the paper's capital letter (X, T, D).
 * Events are intervals `{ from?, to? }`.
 *
 * One template, `prob_continuous`, four asks:
 * - `prob`: cards `formula` (a pick: the law's formula), `value` (the
 *   probability), `approx` (exponential, with `round`);
 * - `conditional` (`given`): `formula` (a pick: p(A/B) = p(A ∩ B)/p(B)),
 *   `meet` (a pick, with `meet: true`: (X > 5) ∩ (X > 3) = (X > 5)),
 *   `inter` (p(A ∩ B)), `given` (p(B)), `quotient`, `approx`;
 * - `parameter` (exponential, `from: { event, p }`: p(X > 2) = 0,8): `formula`,
 *   `equation` (a ⇔ chain in λ down to λ = …, a `fn_equiv` node), `approx`;
 * - `threshold` (exponential, `p` and `side: "le" | "gt"`: p(X ≤ t) = 0,5):
 *   `formula`, `equation` (a ⇔ chain in t, λ a constant), `approx`, `months`
 *   (with `months: true`: the nearest whole number of months, 12 t).
 *
 * The uniform law's values are exact fractions (value nodes). The
 * exponential law's are reals: an exact line (an `expr` node with `exact:
 * true` and the constant λ, src/method/exprLine.ts) from the engine's
 * canonical writing down to `target` / `goals` (default: that writing); the
 * rounded value is pack A's `roundedValue`. Every value comes from
 * src/engine/continuous.ts; every form is checked to have its node's value.
 *
 * Domain code, like the law templates.
 */
import {
  exponentialConditional,
  exponentialParameter,
  exponentialProbability,
  exponentialText,
  exponentialThreshold,
  fractionOfNumber,
  uniformConditional,
  uniformProbability,
  type Span,
} from '../engine/continuous';
import { evaluateExact, evaluateReal, parseExpression } from '../engine/expression';
import { EngineError, div, frac, mul, sub, type Fraction } from '../engine/rational';
import { ratToDecimal, sameRat } from '../engine/rationalFormat';
import { equalsRef, type ExprSpec } from './exprLine';
import type { Graph, GraphNode, RawMutation } from './graph';
import { registerTemplate, templateOf, type Args, type Template } from './templates';
import { exprNode, slips, strs } from './templatesFunction';
import { roundedValue, type RoundArg } from './templatesValue';

const SPEC = { reds: 0, blacks: 0, k: 0, j: 0 };
const LAMBDA = 'λ';
const unique = (xs: readonly string[]): string[] => [...new Set(xs)];
const s = (v: Fraction): string => (v[1] === 1 ? String(v[0]) : `${v[0]}/${v[1]}`);
const o = (v: Fraction): string => (v[1] === 1 && v[0] >= 0 ? s(v) : `(${s(v)})`);

export const CONTINUOUS_ASKS = ['prob', 'conditional', 'parameter', 'threshold'] as const;
type Ask = (typeof CONTINUOUS_ASKS)[number];
const CARDS: Record<Ask, readonly string[]> = {
  prob: ['formula', 'value', 'approx'],
  conditional: ['formula', 'meet', 'inter', 'given', 'quotient', 'approx'],
  parameter: ['formula', 'equation', 'approx'],
  threshold: ['formula', 'equation', 'approx', 'months'],
};

// ---------------------------------------------------------------------------
// Arguments.

function realOf(text: string, what: string): number {
  const p = parseExpression(text, { variables: [] });
  let v = Number.NaN;
  if (p.ok) {
    try {
      v = evaluateReal(p.ast);
    } catch {
      v = Number.NaN;
    }
  }
  if (!Number.isFinite(v)) {
    throw new EngineError(`prob_continuous: ${what} ${text} is not a number`);
  }
  return v;
}

/** A bound as written (`3`, `"0,5"`): its text (with a dot) and its exact value. */
interface Bound {
  text: string;
  value: Fraction;
}
function boundOf(v: unknown, what: string): Bound {
  const f = typeof v === 'number' || typeof v === 'string' ? fractionOfNumber(v) : null;
  if (!f) {
    throw new EngineError(`prob_continuous: ${what} is a number`);
  }
  return { text: String(v).replace(',', '.'), value: f };
}

function spanOf(args: Args, key: string): Span<Bound> {
  const v = args[key];
  if (v === null || typeof v !== 'object' || Array.isArray(v)) {
    throw new EngineError(`prob_continuous: ${key} is { from?, to? }`);
  }
  const r = v as Record<string, unknown>;
  const span: Span<Bound> = {
    ...(r.from !== undefined && { from: boundOf(r.from, `${key}.from`) }),
    ...(r.to !== undefined && { to: boundOf(r.to, `${key}.to`) }),
  };
  if (span.from === undefined && span.to === undefined) {
    throw new EngineError(`prob_continuous: ${key} needs from or to`);
  }
  if (span.from && span.to && !(num(span.from) < num(span.to))) {
    throw new EngineError(`prob_continuous: ${key}.from < ${key}.to`);
  }
  return span;
}

const num = (b: Bound): number => b.value[0] / b.value[1];
const asFractions = (sp: Span<Bound>): Span<Fraction> => ({
  ...(sp.from && { from: sp.from.value }),
  ...(sp.to && { to: sp.to.value }),
});
const asNumbers = (sp: Span<Bound>): Span<number> => ({
  ...(sp.from && { from: num(sp.from) }),
  ...(sp.to && { to: num(sp.to) }),
});
const asTexts = (sp: Span<Bound>): Span<string> => ({
  ...(sp.from && { from: sp.from.text }),
  ...(sp.to && { to: sp.to.text }),
});

function variableOf(args: Args): string {
  const v = args.variable ?? 'X';
  if (typeof v !== 'string' || !/^[A-Z]$/.test(v)) {
    throw new EngineError('prob_continuous: variable is one capital letter');
  }
  return v;
}

const comma = (t: string): string => t.replace('.', ',');
function spanLabel(sp: Span<Bound>, X: string): string {
  if (sp.from && sp.to) {
    return `${comma(sp.from.text)} \\le ${X} \\le ${comma(sp.to.text)}`;
  }
  return sp.to ? `${X} \\le ${comma(sp.to.text)}` : `${X} \\ge ${comma(sp.from!.text)}`;
}

function roundArg(args: Args): RoundArg | null {
  const r = args.round;
  if (r === undefined) {
    return null;
  }
  const v = (r ?? {}) as Record<string, unknown>;
  const by = v.by ?? 'nearest';
  if (
    typeof v.places !== 'number' ||
    !Number.isInteger(v.places) ||
    v.places < 0 ||
    v.places > 6 ||
    (by !== 'nearest' && by !== 'down' && by !== 'up')
  ) {
    throw new EngineError('prob_continuous: round is { places: 0 to 6, by? }');
  }
  return { places: v.places, by };
}

// ---------------------------------------------------------------------------
// Nodes.

/** A value line on an exact fraction (the uniform law). */
function fractionNode(
  id: string,
  card: string,
  value: Fraction,
  forms: readonly string[],
  label: string,
  result: boolean,
): GraphNode {
  for (const f of forms) {
    const p = parseExpression(f, { variables: [], constants: [] });
    const v = p.ok ? evaluateExact(p.ast) : null;
    if (!v || !sameRat(v, value)) {
      throw new EngineError(`prob_continuous: form ${f} is not ${id}`);
    }
  }
  return {
    id,
    planCard: card,
    role: result ? 'result' : 'part',
    unit: 'ratio',
    value,
    forms: unique(forms),
    bareOk: false,
    inputs: [],
    shape: { kind: 'ratio', num: 'fav', den: 'total' },
    main: true,
    reduced: true,
    label,
  };
}

const close = (a: number, b: number): boolean =>
  Math.abs(a - b) <= 1e-12 * Math.max(1, Math.abs(a), Math.abs(b));

/**
 * An exact line on a real (the exponential law): his first side equals the
 * engine's writing `ref` (λ by its value), his last is a final form. The
 * constant λ may be written on the line.
 */
function exactNode(
  id: string,
  card: string,
  ref: string,
  value: number,
  goals: readonly string[],
  label: string,
  lambda: number,
  wrong: readonly { expr: string; id: string }[],
): GraphNode {
  if (!close(realOf(ref, 'the reference'), value)) {
    throw new EngineError(`prob_continuous: ${ref} is not the engine's value of ${id}`);
  }
  for (const g of goals) {
    if (!close(realOf(g, 'the final form'), value)) {
      throw new EngineError(`prob_continuous: the final form ${g} is not ${label}`);
    }
  }
  const spec: ExprSpec = {
    variable: 'x',
    exact: true,
    ref,
    goals: unique(goals),
    goalNames: [],
    knownWrong: [],
    constants: [{ [LAMBDA]: lambda }],
  };
  // A slip is kept only when it is wrong (its value differs from the ref's).
  const knownWrong = wrong.filter(w => !equalsRef(spec, w.expr));
  return { ...exprNode(id, card, 'result', { ...spec, knownWrong }, label), nameKey: 'valueNode.value' };
}

/** The rounded value, typed as the paper writes it («à 10⁻³ près»). */
function approxNode(value: number, r: RoundArg, label: string): GraphNode {
  const { value: v, text } = roundedValue(value, r);
  return {
    id: 'approx',
    planCard: 'approx',
    role: 'result',
    unit: 'ratio',
    value: v,
    forms: [text],
    bareOk: true,
    inputs: [],
    shape: { kind: 'product', of: [] },
    main: true,
    label: `${label} \\approx`,
    nameKey: 'valueNode.approx',
  };
}

function finish(
  cards: readonly string[],
  nodes: GraphNode[],
  roads: readonly RawMutation[],
  exponential: boolean,
  extra: Partial<Graph> = {},
): Graph {
  const valueOf = (expr: string): Fraction | null => {
    const p = parseExpression(expr, { variables: [], constants: [] });
    return p.ok ? evaluateExact(p.ast) : null;
  };
  const slipsKept: RawMutation[] = [];
  const traps: RawMutation[] = [];
  for (const nd of nodes) {
    const kept: Fraction[] = [];
    for (const r of roads.filter(x => x.nodeId === nd.id)) {
      const v = valueOf(r.expr);
      if (!v) {
        continue;
      }
      if (sameRat(v, nd.value)) {
        traps.push(r);
      } else if (!kept.some(k => sameRat(k, v))) {
        kept.push(v);
        slipsKept.push(r);
      }
    }
  }
  const has = new Set(nodes.map(n => n.planCard));
  return {
    spec: SPEC,
    order: 'unordered',
    nodes,
    template: 'prob_continuous',
    // A pick card stays; a line card with no node (approx without round) goes.
    cards: cards.filter(c => !['approx', 'months'].includes(c) || has.has(c)),
    ...(exponential && { domain: 'analysis' as const }),
    mutate: nd => slipsKept.filter(r => r.nodeId === nd.id),
    ...(traps.length > 0 && {
      traps: (nd: GraphNode) => traps.filter(r => r.nodeId === nd.id),
    }),
    ...extra,
  };
}

// ---------------------------------------------------------------------------
// The uniform law.

function uniformBounds(args: Args): [Bound, Bound] {
  const v = args.on;
  if (!Array.isArray(v) || v.length !== 2) {
    throw new EngineError('prob_continuous: on is [a, b] for the uniform law');
  }
  const a = boundOf(v[0], 'on[0]');
  const b = boundOf(v[1], 'on[1]');
  if (!(num(a) < num(b))) {
    throw new EngineError('prob_continuous: on is [a, b] with a < b');
  }
  return [a, b];
}

/** (d − c)/(b − a) as he writes it, an end of [a, b] standing for a missing bound. */
function uniformForms(a: Bound, b: Bound, sp: Span<Bound>): { forms: string[]; len: string; width: string } {
  const lo = sp.from ?? a;
  const hi = sp.to ?? b;
  const p = (t: string) => (t.startsWith('-') ? `(${t})` : t);
  const len = `(${p(hi.text)}-${p(lo.text)})`;
  const width = `(${p(b.text)}-${p(a.text)})`;
  return { forms: [`${len}/${width}`], len, width };
}

function buildUniform(args: Args, ask: Ask, X: string): Graph {
  const [a, b] = uniformBounds(args);
  const event = spanOf(args, 'event');
  const label = (sp: Span<Bound>) => `p(${spanLabel(sp, X)})`;
  if (ask === 'prob') {
    const p = uniformProbability(a.value, b.value, asFractions(event));
    const { forms, len, width } = uniformForms(a, b, event);
    const fromZero = a.value[0] === 0;
    // On [0, b] dividing by b is dividing by b − a: a right line, not a slip.
    const nodes = [
      fractionNode('value', 'value', p, [...forms, ...(fromZero ? [`${len}/${o(b.value)}`] : []), s(p)], label(event), true),
    ];
    const roads: RawMutation[] = [
      ...(fromZero ? [] : [{ id: 'uniform_divides_by_end', nodeId: 'value', expr: `${len}/${o(b.value)}` }]),
      { id: 'swap_numerator_denominator', nodeId: 'value', expr: `${width}/${len}` },
    ];
    if (!event.from || !event.to) {
      // The other side of the bound: p(X ≤ c) for p(X ≥ c).
      const c = (event.from ?? event.to)!;
      const other = event.from ? { to: c } : { from: c };
      roads.push({
        id: 'uniform_wrong_side',
        nodeId: 'value',
        expr: uniformForms(a, b, other).forms[0]!,
      });
    }
    return finish(CARDS.prob, nodes, roads, false);
  }
  if (ask !== 'conditional') {
    throw new EngineError(`prob_continuous: ask ${ask} is for the exponential law`);
  }
  const given = spanOf(args, 'given');
  const c = uniformConditional(a.value, b.value, asFractions(event), asFractions(given));
  const pA = uniformProbability(a.value, b.value, asFractions(event));
  const meet = meetBounds(event, given);
  const nodes = [
    fractionNode('inter', 'inter', c.inter, [...uniformForms(a, b, meet).forms, s(c.inter)], label(meet), false),
    fractionNode('given', 'given', c.given, [...uniformForms(a, b, given).forms, s(c.given)], label(given), false),
    fractionNode(
      'quotient',
      'quotient',
      c.quotient,
      [`${o(c.inter)}/${o(c.given)}`, s(c.quotient)],
      `p(${spanLabel(event, X)} / ${spanLabel(given, X)})`,
      true,
    ),
  ];
  const roads: RawMutation[] = [
    { id: 'event_for_intersection', nodeId: 'inter', expr: s(pA) },
    { id: 'conditional_ignored', nodeId: 'quotient', expr: s(pA) },
    { id: 'intersection_for_conditional', nodeId: 'quotient', expr: s(c.inter) },
    { id: 'quotient_upside_down', nodeId: 'quotient', expr: `${o(c.given)}/${o(c.inter)}` },
    { id: 'multiplies_instead_of_divides', nodeId: 'quotient', expr: `${o(c.inter)}*${o(c.given)}` },
  ];
  return finish(cardsOf(args, CARDS.conditional), nodes, roads, false, {
    vars: { m: c.inter, g: c.given, a: pA },
  });
}

/** A ∩ B for two intervals of bounds. */
function meetBounds(e: Span<Bound>, g: Span<Bound>): Span<Bound> {
  const pick = (x: Bound | undefined, y: Bound | undefined, larger: boolean) =>
    x === undefined ? y : y === undefined ? x : (num(x) < num(y)) === larger ? y : x;
  const from = pick(e.from, g.from, true);
  const to = pick(e.to, g.to, false);
  return { ...(from && { from }), ...(to && { to }) };
}

/** The `meet` pick only when the content asks for it. */
const cardsOf = (args: Args, cards: readonly string[]): readonly string[] =>
  args.meet === true ? cards : cards.filter(c => c !== 'meet');

// ---------------------------------------------------------------------------
// The exponential law.

interface Lambda {
  value: number;
  /** How the engine's reference writes it: its decimal, or the content's text in brackets. */
  text: string;
  /** The paper gives λ as a plain number (0,15): his lines write it, not the letter. */
  plain: boolean;
}

function lambdaOf(args: Args): Lambda {
  const v = args.lambda;
  const text = typeof v === 'number' ? String(v) : typeof v === 'string' ? v.replace(/(\d),(\d)/g, '$1.$2') : '';
  if (text === '') {
    throw new EngineError('prob_continuous: the exponential law needs lambda (an exact text)');
  }
  const value = realOf(text, 'lambda');
  if (!(value > 0)) {
    throw new EngineError('prob_continuous: λ > 0');
  }
  const plain = /^\d+(\.\d+)?$/.test(text);
  return { value, text: plain ? text : `(${text})`, plain };
}

/** The final forms of an exact step: the content's, else the engine's writings. */
function goalsOf(args: Args, defaults: readonly string[]): string[] {
  const own = typeof args.target === 'string' ? [args.target, ...strs(args, 'goals')] : strs(args, 'goals');
  return own.length > 0 ? own : [...defaults];
}

/** A positive exact number as he types it: 0,45, 2, 5/4 (a decimal when it ends). */
const typed = (f: Fraction): string => ratToDecimal(f) ?? s(f);

/**
 * The engine's writing with λt multiplied out when λ is a plain number
 * (e^(−0,15 × 3) = e^(−0,45)): the form the paper ends on.
 */
function collapsed(L: Lambda, sp: Span<Bound>): string[] {
  const lf = L.plain ? fractionOfNumber(L.text) : null;
  if (!lf) {
    return [];
  }
  const surv = (b: Bound) => `e^(-${typed(mul(lf, b.value))})`;
  const from = sp.from && sp.from.value[0] > 0 ? sp.from : undefined;
  if (!from && sp.to) {
    return [`1-${surv(sp.to)}`];
  }
  if (from && !sp.to) {
    return [surv(from)];
  }
  return from && sp.to ? [`${surv(from)}-${surv(sp.to)}`] : [];
}

/** p(X ≥ c)/p(X ≥ d) with c > d is p(X ≥ c − d): the memoryless writing, when it applies. */
function memoryless(event: Span<Bound>, given: Span<Bound>): Span<Bound> | null {
  if (!event.from || event.to || !given.from || given.to) {
    return null;
  }
  const d = sub(event.from.value, given.from.value);
  if (d[0] <= 0) {
    return null;
  }
  const text = typed(d).replace(',', '.');
  return { from: { text, value: d } };
}

function buildExponential(args: Args, ask: Ask, X: string): Graph {
  const r = roundArg(args);
  if (ask === 'parameter') {
    return buildParameter(args, r);
  }
  const L = lambdaOf(args);
  if (ask === 'threshold') {
    return buildThreshold(args, L, r);
  }
  const event = spanOf(args, 'event');
  const label = (sp: Span<Bound>) => `p(${spanLabel(sp, X)})`;
  const ref = (sp: Span<Bound>) => exponentialText(L.text, asTexts(sp));
  const other = (sp: Span<Bound>): Span<Bound> | null =>
    sp.from && sp.to ? null : sp.from ? { to: sp.from } : { from: sp.to! };
  const sideSlip = (sp: Span<Bound>) => {
    const ot = other(sp);
    return ot ? [{ expr: exponentialText(L.text, asTexts(ot)), id: 'exponential_side_swapped' }] : [];
  };
  const own = slips(args, 'knownWrong');
  if (ask === 'prob') {
    const p = exponentialProbability(L.value, asNumbers(event));
    const nodes = [
      exactNode('value', 'value', ref(event), p, goalsOf(args, [ref(event), ...collapsed(L, event)]), label(event), L.value, [
        ...sideSlip(event),
        ...own,
      ]),
      ...(r ? [approxNode(p, r, label(event))] : []),
    ];
    return finish(CARDS.prob, nodes, [], true);
  }
  if (ask !== 'conditional') {
    throw new EngineError(`prob_continuous: unknown ask ${ask}`);
  }
  const given = spanOf(args, 'given');
  const c = exponentialConditional(L.value, asNumbers(event), asNumbers(given));
  const meet = meetBounds(event, given);
  const quotientRef = `(${ref(meet)})/(${ref(given)})`;
  const rest = memoryless(event, given);
  const quotientGoals = [quotientRef, ...(rest ? [ref(rest), ...collapsed(L, rest)] : [])];
  const nodes = [
    exactNode('inter', 'inter', ref(meet), c.inter, [ref(meet), ...collapsed(L, meet)], label(meet), L.value, [
      // p(A) for p(A ∩ B), when they differ.
      { expr: ref(event), id: 'event_for_intersection' },
    ]),
    exactNode('given', 'given', ref(given), c.given, [ref(given), ...collapsed(L, given)], label(given), L.value, sideSlip(given)),
    exactNode(
      'quotient',
      'quotient',
      quotientRef,
      c.quotient,
      goalsOf(args, quotientGoals),
      `p(${spanLabel(event, X)} / ${spanLabel(given, X)})`,
      L.value,
      [
        { expr: ref(meet), id: 'intersection_for_conditional' },
        { expr: `(${ref(given)})/(${ref(meet)})`, id: 'quotient_upside_down' },
        ...own,
      ],
    ),
    ...(r ? [approxNode(c.quotient, r, `p(${spanLabel(event, X)} / ${spanLabel(given, X)})`)] : []),
  ];
  return finish(cardsOf(args, CARDS.conditional), nodes, [], true);
}

/** A `fn_equiv` node (pack B1) on the step `equation`: the ⇔ chain, judged by the relation engine. */
function equivNode(equivArgs: Args): GraphNode {
  const t = templateOf('fn_equiv');
  if (!t) {
    throw new EngineError('prob_continuous: fn_equiv is not registered');
  }
  const g = t.build(equivArgs, { inputs: {} });
  const n = g.nodes[0];
  if (!n) {
    throw new EngineError('prob_continuous: fn_equiv built no node');
  }
  return { ...n, planCard: 'equation' };
}

/** The value of `p` as a number strictly between 0 and 1. */
function pOf(args: Args, key: string, host: Record<string, unknown> = args): Bound {
  const b = boundOf(host[key], key);
  if (!(b.value[0] > 0 && b.value[0] < b.value[1])) {
    throw new EngineError(`prob_continuous: ${key} is strictly between 0 and 1`);
  }
  return b;
}

/** λ from p(X > t) = s or p(X ≤ t) = s (`from: { event, p }`). */
function buildParameter(args: Args, r: RoundArg | null): Graph {
  const f = args.from;
  if (f === null || typeof f !== 'object' || Array.isArray(f)) {
    throw new EngineError('prob_continuous: parameter needs from: { event, p }');
  }
  const host = f as Record<string, unknown>;
  const event = spanOf(host, 'event');
  if ((event.from && event.to) || !(event.from ?? event.to)) {
    throw new EngineError('prob_continuous: from.event is one side, { from: t } or { to: t }');
  }
  const p = pOf(args, 'p', host);
  const t = (event.from ?? event.to)!;
  const survival = event.from ? num(p) : 1 - num(p);
  const lambda = exponentialParameter(num(t), survival);
  const lhs = event.from ? `e^(-${t.text}*${LAMBDA})` : `1-e^(-${t.text}*${LAMBDA})`;
  const start = `${lhs}=${p.text}`;
  const sf = event.from ? p.value : sub(frac(1), p.value);
  const sText = typed(sf).replace(',', '.');
  const inv = typed(div(frac(1), sf)).replace(',', '.');
  const goals = strs(args, 'goals');
  const node = equivNode({
    variable: LAMBDA,
    start,
    goals: unique([
      ...goals,
      `${LAMBDA}=-ln(${sText})/${t.text}`,
      `${LAMBDA}=ln(${inv})/${t.text}`,
      `${LAMBDA}=-1/${t.text}*ln(${sText})`,
      `${LAMBDA}=1/${t.text}*ln(${inv})`,
    ]),
  });
  const nodes = [node, ...(r ? [approxNode(lambda, r, LAMBDA)] : [])];
  return finish(CARDS.parameter, nodes, [], true);
}

/** The t with p(X ≤ t) = p (`side: "le"`, the default) or p(X > t) = p (`side: "gt"`). */
function buildThreshold(args: Args, L: Lambda, r: RoundArg | null): Graph {
  const p = pOf(args, 'p');
  const side = args.side ?? 'le';
  if (side !== 'le' && side !== 'gt') {
    throw new EngineError('prob_continuous: side is "le" or "gt"');
  }
  const survival = side === 'le' ? 1 - num(p) : num(p);
  const t = exponentialThreshold(L.value, survival);
  // λ as the paper prints it: its number, or the letter with its value as a constant.
  const lam = L.plain ? L.text : LAMBDA;
  const lhs = side === 'le' ? `1-e^(-${lam}*t)` : `e^(-${lam}*t)`;
  const sf = side === 'le' ? sub(frac(1), p.value) : p.value;
  const sText = typed(sf).replace(',', '.');
  const inv = typed(div(frac(1), sf)).replace(',', '.');
  const goals = strs(args, 'goals');
  const node = equivNode({
    variable: 't',
    start: `${lhs}=${p.text}`,
    goals: unique([
      ...goals,
      `t=-ln(${sText})/${lam}`,
      `t=ln(${inv})/${lam}`,
      `t=-1/${lam}*ln(${sText})`,
      `t=1/${lam}*ln(${inv})`,
    ]),
    ...(!L.plain && { constants: { [LAMBDA]: L.text } }),
  });
  const nodes: GraphNode[] = [node];
  const roads: RawMutation[] = [];
  if (r) {
    nodes.push(approxNode(t, r, 't'));
  }
  if (args.months === true) {
    const months = roundedValue(12 * t, { places: 0, by: 'nearest' });
    nodes.push({
      id: 'months',
      planCard: 'months',
      role: 'result',
      unit: 'count',
      value: months.value,
      forms: [months.text],
      bareOk: true,
      inputs: [],
      shape: { kind: 'product', of: [] },
      main: true,
      label: 't',
    });
    roads.push({ id: 'rounds_down', nodeId: 'months', expr: String(Math.floor(12 * t)) });
    if (r) {
      // 12 times the rounded t, rounded: the rounding done twice.
      const twice = roundedValue(12 * (roundedValue(t, r).value[0] / roundedValue(t, r).value[1]), {
        places: 0,
        by: 'nearest',
      });
      roads.push({ id: 'uses_rounded_value', nodeId: 'months', expr: twice.text });
    }
  } else if (args.months !== undefined) {
    throw new EngineError('prob_continuous: months is true or absent');
  }
  return finish(CARDS.threshold, nodes, roads, true);
}

// ---------------------------------------------------------------------------

function build(args: Args): Graph {
  const ask = args.ask as Ask;
  if (!CONTINUOUS_ASKS.includes(ask)) {
    throw new EngineError(`prob_continuous: ask is one of ${CONTINUOUS_ASKS.join(', ')}`);
  }
  const X = variableOf(args);
  if (args.law === 'uniform') {
    return buildUniform(args, ask, X);
  }
  if (args.law === 'exponential') {
    return buildExponential(args, ask, X);
  }
  throw new EngineError('prob_continuous: law is "uniform" or "exponential"');
}

const CACHE = new Map<string, Graph>();

const probContinuous: Template = {
  id: 'prob_continuous',
  cardKeys: [...new Set(Object.values(CARDS).flat())],
  build(args) {
    const key = JSON.stringify(args);
    let g = CACHE.get(key);
    if (!g) {
      g = build(args);
      CACHE.set(key, g);
    }
    return g;
  },
};

registerTemplate(probContinuous);

