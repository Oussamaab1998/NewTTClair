/**
 * Pack C «analysis completion» (docs/content/C_PACK_PLAN.md), calculus:
 *
 * - `primitive`: a primitive of f (any one: his first line is compared to
 *   the content's F₀ up to a constant, `ExprSpec.upToConstant`), then with
 *   `condition` the constant and the primitive asked (exact lines).
 * - `diffeq`: y′ = a y + b(x) or y″ + ω²y = 0: the general solution (`solve`,
 *   confirmed to be every solution), the constant from an initial condition,
 *   the solution asked; or a given function checked by substitution
 *   (`check`, «vrai ou faux»).
 * - `reciprocal`: f a bijection from I onto J (the ends of J), f⁻¹(b), a
 *   formula of f⁻¹, (f⁻¹)′(b) and the tangent to C′, the symmetric curve's
 *   points and facts.
 *
 * Every truth comes from src/engine (primitive.ts, diffeq.ts, reciprocal.ts,
 * curve.ts, limit.ts); every argument is checked when the graph is built.
 */
import { monotoneBreak, fnOf, slopeAt, type RealFn } from '../engine/curve';
import { checkGeneral, constantsFor, solvesAt, type Equation } from '../engine/diffeq';
import { limitOf } from '../engine/limit';
import { checkPrimitive } from '../engine/primitive';
import { EngineError } from '../engine/rational';
import { checkInverse, inverseAt, inverseDerivative, samplesIn } from '../engine/reciprocal';
import { inInterval, type Interval } from '../engine/relation';
import { equalsRef, sampleRange, type ExprSpec } from './exprLine';
import type { Graph, GraphNode } from './graph';
import { LINE_LETTERS, type LineLetter } from './lineLetters';
import {
  answerNode,
  astOf,
  cachedTemplate,
  intervalOf,
  limitReadNode,
  numberOfText,
  pointOf,
  pointText,
  usedCards,
} from './packCArgs';
import { registerTemplate, type Args } from './templates';
import { exprNode, graphOf, slips, str, strs } from './templatesFunction';

const unique = (xs: string[]): string[] => [...new Set(xs)];

const letterArg = (args: Args, key: string, fallback: string): string => {
  const v = args[key] ?? fallback;
  if (typeof v !== 'string' || !LINE_LETTERS.includes(v)) {
    throw new EngineError(`template argument ${key} must be one of ${LINE_LETTERS.join(' ')}`);
  }
  return v;
};

/** A letter replaced by a value written as text, as the student writes it. */
const putIn = (expr: string, letter: string, text: string): string =>
  expr.replace(new RegExp(`(?<![A-Za-z])${letter}(?![A-Za-z])`, 'g'), `(${text})`);

/** Points of I where a derivative is compared (spread, off round numbers). */
function spread(I: Interval, n = 24): number[] {
  const [lo, hi] = sampleRange(I);
  return Array.from({ length: n }, (_, k) => lo + ((hi - lo) * (k + 0.37)) / n).filter(x =>
    inInterval(I, x),
  );
}

/** Every content goal equals the step's ref; every known wrong line differs. */
function checkSpec(spec: ExprSpec, what: string): void {
  for (const g of spec.goals) {
    if (!equalsRef(spec, g)) {
      throw new EngineError(`${what}: the form ${g} is not ${spec.ref}`);
    }
  }
  for (const w of spec.knownWrong) {
    if (equalsRef(spec, w.expr)) {
      throw new EngineError(`${what}: the known wrong ${w.expr} is not wrong`);
    }
  }
}

// ---------------------------------------------------------------------------
// primitive.

export const PRIMITIVE_CARDS = ['form', 'primitive', 'constant', 'result', 'conclude'] as const;

function buildPrimitive(args: Args): Graph {
  const v = letterArg(args, 'variable', 'x');
  const expr = str(args, 'expr');
  const F0 = str(args, 'primitive');
  const on = intervalOf(args.on ?? 'R', {}, 'primitive on');
  const constant = args.constant === undefined ? null : letterArg(args, 'constant', 'k');
  const fAst = astOf(expr, 'primitive expr', [v]);
  const FAst = astOf(F0, 'primitive', [v]);
  const check = checkPrimitive(
    FAst,
    fAst,
    spread(on, 31).map(x => ({ [v]: x })),
    v,
  );
  if (!check.ok) {
    throw new EngineError(
      'reason' in check
        ? `primitive: compared at only ${check.compared} points (give on)`
        : `primitive: ${F0} is not a primitive of ${expr} (at ${JSON.stringify(check.at)})`,
    );
  }
  const name = typeof args.name === 'string' ? args.name : 'F';
  const label = `${name}(${v})`;
  const letters: ExprSpec =
    v === 'x' && constant === null
      ? { variable: 'x', ref: F0, goals: [], knownWrong: [], on }
      : {
          variable: 'x',
          vars: [{ name: v, on }, ...(constant ? [{ name: constant }] : [])],
          ref: F0,
          goals: [],
          knownWrong: [],
        };
  const nodes: GraphNode[] = [];
  if (args.known !== true) {
    const spec: ExprSpec = {
      ...letters,
      goals: unique([F0, ...strs(args, 'goals')]),
      knownWrong: slips(args, 'knownWrong'),
      upToConstant: true,
    };
    checkSpec(spec, 'primitive');
    nodes.push({ ...exprNode('primitive', 'primitive', 'result', spec, label), nameKey: 'calcNode.primitive' });
  }
  const cond = args.condition;
  if (cond !== undefined) {
    const o = (cond ?? {}) as Record<string, unknown>;
    const a = pointOf(o.at, {}, 'primitive condition.at');
    const b = numberOfText(String(o.value ?? ''), {}, 'primitive condition.value');
    const at = (n: number) => numberOfText(putIn(F0, v, String(n)), {}, 'primitive F0');
    const k = b - at(a);
    const kText = args.constantValue;
    nodes.push(
      answerNode({
        id: 'constant',
        card: 'constant',
        value: k,
        text: kText,
        label: constant ?? 'k',
        nameKey: 'calcNode.constant',
      }),
    );
    const plain: ExprSpec =
      v === 'x'
        ? { variable: 'x', ref: '', goals: [], knownWrong: [], on }
        : { variable: 'x', vars: [{ name: v, on }], ref: '', goals: [], knownWrong: [] };
    const result: ExprSpec = {
      ...plain,
      ref: `(${F0})+(${String(kText)})`,
      goals: unique([str(args, 'target'), ...strs(args, 'resultGoals')]),
      knownWrong: slips(args, 'resultWrong'),
    };
    checkSpec(result, 'primitive result');
    nodes.push({ ...exprNode('result', 'result', 'result', result, label), nameKey: 'calcNode.result' });
  }
  if (nodes.length === 0) {
    throw new EngineError('primitive: known needs a condition');
  }
  return graphOf('primitive', usedCards(PRIMITIVE_CARDS, nodes, ['form', 'conclude']), nodes);
}

// ---------------------------------------------------------------------------
// diffeq.

export const DIFFEQ_CARDS = [
  'form',
  'general',
  'initial',
  'initial2',
  'solution',
  'substitute',
  'value',
  'slope',
  'conclude',
] as const;

interface DiffeqSetup {
  v: string;
  on: Interval;
  params: LineLetter[];
  constants: string[];
  eq: Equation;
  scopes: Record<string, number>[];
  letters: string[];
}

function diffeqSetup(args: Args): DiffeqSetup {
  const v = letterArg(args, 'variable', 'x');
  const order = args.order === 2 ? 2 : 1;
  const on = intervalOf(args.on ?? { from: -3, to: 3 }, {}, 'diffeq on');
  const paramsRaw = args.params ?? [];
  if (!Array.isArray(paramsRaw)) {
    throw new EngineError('template argument params must be a list of letters');
  }
  const params: LineLetter[] = paramsRaw.map((p, i) => {
    const o = (typeof p === 'string' ? { name: p } : p) as Record<string, unknown>;
    const name = letterArg(o, 'name', '');
    return o.on === undefined ? { name } : { name, on: intervalOf(o.on, {}, `params[${i}].on`) };
  });
  const cRaw = args.constants ?? (order === 1 ? ['k'] : ['a', 'b']);
  if (!Array.isArray(cRaw) || !cRaw.every(c => typeof c === 'string' && LINE_LETTERS.includes(c))) {
    throw new EngineError('template argument constants must be pad letters');
  }
  const constants = cRaw as string[];
  const letters = [v, ...params.map(p => p.name)];
  const all = [...letters, ...constants];
  if (new Set(all).size !== all.length) {
    throw new EngineError('diffeq: a letter is used twice');
  }
  const eq: Equation =
    order === 1
      ? {
          order: 1,
          variable: v,
          a: astOf(str(args, 'a'), 'diffeq a', letters),
          ...(args.b !== undefined && { b: astOf(str(args, 'b'), 'diffeq b', letters) }),
        }
      : { order: 2, variable: v, omega2: astOf(str(args, 'omega2'), 'diffeq omega2', letters) };
  // The variable on its interval, each parameter at three values of its own.
  const draws = [0.23, 0.61, 0.87];
  const scopes: Record<string, number>[] = [];
  for (const x of spread(on, 12)) {
    for (const t of params.length > 0 ? draws : [0]) {
      const s: Record<string, number> = { [v]: x };
      for (const p of params) {
        const [lo, hi] = p.on ? sampleRange(p.on) : [-3, 3];
        s[p.name] = lo + (hi - lo) * t;
      }
      scopes.push(s);
    }
  }
  return { v, on, params, constants, eq, scopes, letters };
}

/** A line in the step's letters (the variable on its interval, the parameters, maybe the constants). */
function diffeqSpec(d: DiffeqSetup, ref: string, goals: string[], withConstants: boolean, args: Args, wrongKey: string): ExprSpec {
  const spec: ExprSpec = {
    variable: 'x',
    vars: [
      { name: d.v, on: d.on },
      ...d.params,
      ...(withConstants ? d.constants.map(name => ({ name })) : []),
    ],
    ref,
    goals: unique(goals),
    knownWrong: slips(args, wrongKey),
  };
  checkSpec(spec, 'diffeq');
  return spec;
}

function buildDiffeqSolve(args: Args, d: DiffeqSetup): Graph {
  const general = str(args, 'general');
  const gAst = astOf(general, 'diffeq general', [...d.letters, ...d.constants]);
  const g = checkGeneral(gAst, d.eq, d.constants, d.scopes);
  if (!g.ok) {
    throw new EngineError(`diffeq: ${general} is not every solution (${g.why})`);
  }
  const yLabel = typeof args.name === 'string' ? `${args.name}(${d.v})` : 'y';
  const nodes: GraphNode[] = [
    {
      ...exprNode('general', 'general', 'result', diffeqSpec(d, general, [general, ...strs(args, 'goals')], true, args, 'knownWrong'), yLabel),
      nameKey: 'calcNode.general',
    },
  ];
  if (args.initial !== undefined) {
    const o = (args.initial ?? {}) as Record<string, unknown>;
    const x0 = pointOf(o.at, {}, 'diffeq initial.at');
    const y0 = numberOfText(String(o.value ?? ''), {}, 'diffeq initial.value');
    const y1 = o.slope === undefined ? undefined : numberOfText(String(o.slope), {}, 'diffeq initial.slope');
    const texts = (args.constantValues ?? {}) as Record<string, unknown>;
    const cards = ['initial', 'initial2'];
    // With parameters, a constant is an expression in them (C = −3/k): a
    // line in the parameters, checked at their sampled values.
    const paramDraws = d.params.length > 0 ? d.scopes.filter(s => s[d.v] === d.scopes[0]![d.v]) : [{}];
    const found = paramDraws.map(s => constantsFor(gAst, d.eq, d.constants, { ...s, [d.v]: x0 }, y0, y1));
    if (found.some(f => f === null)) {
      throw new EngineError('diffeq: the initial condition does not fix the constants');
    }
    d.constants.forEach((c, i) => {
      const text = texts[c];
      if (typeof text !== 'string' && typeof text !== 'number') {
        throw new EngineError(`diffeq: give constantValues.${c} (the engine has ${found[0]![c]})`);
      }
      if (d.params.length === 0) {
        nodes.push(
          answerNode({ id: cards[i]!, card: cards[i]!, value: found[0]![c]!, text, label: c, nameKey: 'calcNode.initial' }),
        );
        return;
      }
      const tAst = astOf(String(text), `diffeq constantValues.${c}`, d.params.map(p => p.name));
      paramDraws.forEach((s, j) => {
        const want = found[j]![c]!;
        const val = fnOf(tAst, d.params[0]!.name, s)(s[d.params[0]!.name]!);
        if (Math.abs(val - want) > 1e-7 * Math.max(1, Math.abs(want))) {
          throw new EngineError(`diffeq: ${String(text)} is not ${c} (the engine has ${want} at ${JSON.stringify(s)})`);
        }
      });
      const spec: ExprSpec = {
        variable: 'x',
        vars: d.params,
        ref: String(text),
        goals: [String(text)],
        knownWrong: [],
      };
      nodes.push({ ...exprNode(cards[i]!, cards[i]!, 'result', spec, c), nameKey: 'calcNode.initial' });
    });
    let ref = general;
    for (const c of d.constants) {
      ref = putIn(ref, c, String(texts[c]));
    }
    nodes.push({
      ...exprNode('solution', 'solution', 'result', diffeqSpec(d, ref, [str(args, 'target'), ...strs(args, 'solutionGoals')], false, args, 'solutionWrong'), yLabel),
      nameKey: 'calcNode.solution',
    });
  }
  return graphOf('diffeq', usedCards(DIFFEQ_CARDS, nodes, ['form', 'conclude']), nodes);
}

function buildDiffeqCheck(args: Args, d: DiffeqSetup): Graph {
  const cand = str(args, 'candidate');
  const cAst = astOf(cand, 'diffeq candidate', d.letters);
  const derivKey = d.eq.order === 1 ? 'deriv' : 'second';
  const dText = str(args, derivKey);
  const dAst = astOf(dText, `diffeq ${derivKey}`, d.letters);
  // `deriv` is y′ (`second` is y″) of the candidate, by numbers.
  for (const s of d.scopes) {
    const f = fnOf(cAst, d.v, s);
    const x = s[d.v]!;
    const want =
      d.eq.order === 1
        ? slopeAt(f, x)
        : (f(x + 1e-4) - 2 * f(x) + f(x - 1e-4)) / 1e-8;
    const got = fnOf(dAst, d.v, s)(x);
    if (Number.isFinite(want) && Math.abs(want - got) > 1e-4 * Math.max(1, Math.abs(want))) {
      throw new EngineError(`diffeq: ${dText} is not the ${derivKey} of ${cand} at ${JSON.stringify(s)}`);
    }
  }
  const lhs =
    d.eq.order === 1
      ? `(${dText})-(${str(args, 'a')})*(${cand})`
      : `(${dText})+(${str(args, 'omega2')})*(${cand})`;
  const nodes: GraphNode[] = [
    {
      ...exprNode('substitute', 'substitute', 'result', diffeqSpec(d, lhs, [str(args, 'substituteGoal')], false, args, 'knownWrong'), d.eq.order === 1 ? "y'-ay" : "y''+\\omega^2y"),
      nameKey: 'calcNode.substitute',
    },
  ];
  const init = (args.initial ?? {}) as Record<string, unknown>;
  let meets = true;
  if (args.initial !== undefined) {
    const x0 = pointOf(init.at, {}, 'diffeq initial.at');
    const at0 = { [d.v]: x0 };
    const yv = fnOf(cAst, d.v, at0)(x0);
    const yLabel = `y(${pointText(init.at)})`;
    nodes.push(answerNode({ id: 'value', card: 'value', value: yv, text: args.candidateValue, label: yLabel, nameKey: 'calcNode.value' }));
    meets = Math.abs(yv - numberOfText(String(init.value ?? ''), {}, 'diffeq initial.value')) < 1e-9;
    if (init.slope !== undefined) {
      const sLabel = `y'(${pointText(init.at)})`;
      if (d.eq.order === 1) {
        throw new EngineError('diffeq: a slope condition is for order 2');
      }
      // y′(x₀) is read on y′, whose expression the step does not hold for
      // order 2: the content gives it as `candidateSlopeExpr`.
      const s1 = str(args, 'candidateSlopeExpr');
      const s1Ast = astOf(s1, 'diffeq candidateSlopeExpr', d.letters);
      for (const s of d.scopes) {
        const f = fnOf(cAst, d.v, s);
        const want = slopeAt(f, s[d.v]!);
        if (Math.abs(want - fnOf(s1Ast, d.v, s)(s[d.v]!)) > 1e-5 * Math.max(1, Math.abs(want))) {
          throw new EngineError(`diffeq: ${s1} is not y' of ${cand}`);
        }
      }
      const slopeValue = fnOf(s1Ast, d.v, at0)(x0);
      nodes.push(answerNode({ id: 'slope', card: 'slope', value: slopeValue, text: args.candidateSlope, label: sLabel, nameKey: 'calcNode.slope' }));
      meets = meets && Math.abs(slopeValue - numberOfText(String(init.slope), {}, 'diffeq initial.slope')) < 1e-9;
    }
  }
  const solves = solvesAt(cAst, d.eq, d.scopes).ok;
  if (typeof args.claim === 'boolean' && args.claim !== (solves && meets)) {
    throw new EngineError(
      `diffeq: the claim is ${String(solves && meets)} (solves: ${String(solves)}, conditions: ${String(meets)})`,
    );
  }
  return graphOf('diffeq', usedCards(DIFFEQ_CARDS, nodes, ['conclude']), nodes);
}

function buildDiffeq(args: Args): Graph {
  const d = diffeqSetup(args);
  return args.ask === 'check' ? buildDiffeqCheck(args, d) : buildDiffeqSolve(args, d);
}

// ---------------------------------------------------------------------------
// reciprocal.

export const RECIPROCAL_CARDS = [
  'monotone',
  'start',
  'end',
  'image',
  'antecedent',
  'slope',
  'value',
  'formula',
  'tangent',
  'symmetry',
  'point',
  'conclude',
] as const;

/** f strictly monotone on I, in the direction the content says. */
function confirmDirection(f: RealFn, I: Interval, args: Args): void {
  const dir = args.direction === 'down' ? -1 : args.direction === 'up' ? 1 : 0;
  if (dir === 0) {
    throw new EngineError('reciprocal: direction must be "up" or "down"');
  }
  const at = monotoneBreak(f, I, dir);
  if (at !== null) {
    throw new EngineError(`reciprocal: f is not strictly ${String(args.direction)} on I (near ${at})`);
  }
}

function buildReciprocal(args: Args): Graph {
  const expr = str(args, 'expr');
  const ast = astOf(expr, 'reciprocal expr');
  const f = fnOf(ast);
  const onRaw = args.on;
  const I = intervalOf(onRaw, {}, 'reciprocal on');
  confirmDirection(f, I, args);
  const name = typeof args.name === 'string' ? args.name : 'f';
  const inv = `${name}^{-1}`;
  const ask = args.ask;
  const nodes: GraphNode[] = [];
  const picks: string[] = ['conclude'];
  if (ask === 'bijection') {
    picks.push('monotone', 'image');
    const ends = (args.ends ?? {}) as Record<string, unknown>;
    const raw = (onRaw ?? {}) as Record<string, unknown>;
    const end = (key: 'from' | 'to', card: string) => {
      const x = key === 'from' ? I.from : I.to;
      const open = key === 'from' ? I.fromOpen : I.toOpen;
      const text = ends[key];
      if (Number.isFinite(x) && !open) {
        nodes.push(answerNode({ id: card, card, value: f(x), text, label: `${name}(${pointText(raw[key])})`, nameKey: 'calcNode.end' }));
        return;
      }
      nodes.push(
        limitReadNode(card, card, {
          expr,
          name,
          at: Number.isFinite(x) ? raw[key] : x > 0 ? '+inf' : '-inf',
          ...(Number.isFinite(x) && { side: key === 'from' ? 'right' : 'left' }),
          value: text,
        }),
      );
    };
    end('from', 'start');
    end('to', 'end');
  } else if (ask === 'value') {
    const b = pointOf(args.at, {}, 'reciprocal at');
    nodes.push(
      answerNode({ id: 'value', card: 'value', value: inverseAt(f, I, b), text: args.value, label: `${inv}(${pointText(args.at)})`, nameKey: 'calcNode.inverse' }),
    );
  } else if (ask === 'formula') {
    const J = intervalOf(args.image, {}, 'reciprocal image');
    const target = str(args, 'target');
    const g = fnOf(astOf(target, 'reciprocal target'));
    const c = checkInverse(f, g, I, J);
    if (!c.ok) {
      throw new EngineError(`reciprocal: ${target} is not ${inv} on J (${c.why} at ${c.y})`);
    }
    const spec: ExprSpec = {
      variable: 'x',
      ref: target,
      goals: unique([target, ...strs(args, 'goals')]),
      knownWrong: slips(args, 'knownWrong'),
      on: J,
    };
    checkSpec(spec, 'reciprocal formula');
    nodes.push({ ...exprNode('formula', 'formula', 'result', spec, `${inv}(x)`), nameKey: 'calcNode.formula' });
  } else if (ask === 'derivative') {
    if (args.formula !== undefined) {
      // (f⁻¹)′ as a formula in the paper's letter, on J.
      const J = intervalOf(args.image, {}, 'reciprocal image');
      const v = letterArg(args, 'variable', 'x');
      const formula = str(args, 'formula');
      const g = fnOf(astOf(formula, 'reciprocal formula', [v]), v);
      for (const y of samplesIn(J)) {
        const want = inverseDerivative(f, I, y);
        if (!(Math.abs(want - g(y)) <= 1e-6 * Math.max(1, Math.abs(want)))) {
          throw new EngineError(`reciprocal: ${formula} is not (${inv})' at ${y} (the engine has ${want})`);
        }
      }
      const spec: ExprSpec = {
        variable: 'x',
        vars: [{ name: v, on: J }],
        ref: formula,
        goals: unique([formula, ...strs(args, 'goals')]),
        knownWrong: slips(args, 'knownWrong'),
      };
      checkSpec(spec, 'reciprocal derivative');
      nodes.push({ ...exprNode('formula', 'formula', 'result', spec, `(${inv})'(${v})`), nameKey: 'calcNode.formula' });
    } else {
      const b = pointOf(args.at, {}, 'reciprocal at');
      const a = inverseAt(f, I, b);
      const slope = slopeAt(f, a);
      const bText = pointText(args.at);
      nodes.push(
        answerNode({ id: 'antecedent', card: 'antecedent', value: a, text: args.antecedent, label: `${inv}(${bText})`, nameKey: 'calcNode.antecedent' }),
        answerNode({ id: 'slope', card: 'slope', value: slope, text: args.slope, label: `${name}'(${pointText(args.antecedent)})`, nameKey: 'calcNode.slope', tol: 1e-7 }),
        answerNode({ id: 'value', card: 'value', value: 1 / slope, text: args.value, label: `(${inv})'(${bText})`, nameKey: 'calcNode.inverse', tol: 1e-7 }),
      );
      if (args.tangent !== undefined) {
        const spec: ExprSpec = {
          variable: 'x',
          ref: `(${String(args.value)})*(x-(${String(args.at)}))+(${String(args.antecedent)})`,
          goals: unique([str(args, 'tangent'), ...strs(args, 'goals')]),
          knownWrong: slips(args, 'knownWrong'),
          given: true,
        };
        checkSpec(spec, 'reciprocal tangent');
        nodes.push({ ...exprNode('tangent', 'tangent', 'result', spec, 'y'), nameKey: 'calcNode.tangent' });
      }
    }
  } else if (ask === 'mirror') {
    picks.push('symmetry');
    if (args.point !== undefined) {
      const a = pointOf(args.point, {}, 'reciprocal point');
      nodes.push(
        answerNode({ id: 'point', card: 'point', value: f(a), text: args.value, label: `${name}(${pointText(args.point)})`, nameKey: 'calcNode.point' }),
      );
    }
    const features = args.features ?? [];
    if (!Array.isArray(features)) {
      throw new EngineError('template argument features must be a list');
    }
    for (const ft of features as Record<string, unknown>[]) {
      if (ft.kind === 'vertical_tangent') {
        // C′ has a vertical tangent at b where f′(f⁻¹(b)) = 0.
        const b = pointOf(ft.at, {}, 'features vertical_tangent.at');
        const d = slopeAt(f, inverseAt(f, I, b));
        if (!(Math.abs(d) < 1e-6)) {
          throw new EngineError(`reciprocal: f' is ${d} at f^-1(${b}), not 0: no vertical tangent of C'`);
        }
      } else if (ft.kind === 'asymptote') {
        // y = L for f toward an end ⇔ x = L for f⁻¹.
        const L = numberOfText(String(ft.value ?? ''), {}, 'features asymptote.value');
        const toward = ft.toward === '-inf' || ft.toward === '+inf' ? ft.toward : null;
        const lim = toward
          ? limitOf(ast, { point: toward })
          : limitOf(ast, { point: pointOf(ft.at, {}, 'features asymptote.at'), side: ft.side === 'left' ? '-' : '+' });
        if (lim.kind !== 'value' || Math.abs(lim.value - L) > 1e-9) {
          throw new EngineError(`reciprocal: f does not tend to ${L} there (${lim.kind})`);
        }
      } else {
        throw new EngineError(`reciprocal: unknown feature ${String(ft.kind)}`);
      }
    }
  } else {
    throw new EngineError('reciprocal: ask must be bijection, value, formula, derivative or mirror');
  }
  return graphOf('reciprocal', usedCards(RECIPROCAL_CARDS, nodes, picks), nodes);
}

// ---------------------------------------------------------------------------

const printedExpr = (args: Args): string[] =>
  args.hidden === true || typeof args.expr !== 'string' ? [] : [args.expr];

export const CALCULUS_TEMPLATE_IDS = ['primitive', 'diffeq', 'reciprocal'] as const;

registerTemplate(cachedTemplate('primitive', PRIMITIVE_CARDS, buildPrimitive, printedExpr));
registerTemplate(cachedTemplate('diffeq', DIFFEQ_CARDS, buildDiffeq, () => []));
registerTemplate(cachedTemplate('reciprocal', RECIPROCAL_CARDS, buildReciprocal, printedExpr));
