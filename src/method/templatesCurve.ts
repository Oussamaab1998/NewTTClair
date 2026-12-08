/**
 * Pack C «analysis completion» (docs/content/C_PACK_PLAN.md), curves:
 *
 * - `curve_read`: graded reading of a given curve whose formula is hidden
 *   (an annex curve): values and slopes, limits, the number of solutions of
 *   f(x) = m (for one m or by cases on m), a solution set, the ends of an
 *   image or of the drawn domain; one read per card. Facts the content's
 *   picks state (signs, variations, asymptotes, continuity) are confirmed
 *   by the engine when the graph is built.
 * - `analysis_small` (narrowed: one-sided derivability is `fn_limit_lines`):
 *   continuity at a junction of two formulas, an extension by continuity,
 *   the two half-tangents at a corner, an inflection point.
 *
 * Every value a student types is computed by src/engine (curve.ts,
 * limit.ts, relation.ts); every argument is checked when the graph is built.
 */
import {
  countForCase,
  countSolutions,
  fnOf,
  monotoneBreak,
  oneSidedSlope,
  pieceFn,
  rangeOn,
  secondAt,
  signBreak,
  signChangesAt,
  slopeAt,
  INFINITELY_MANY,
  type MCase,
  type RealFn,
} from '../engine/curve';
import { limitOf, type LimitAt } from '../engine/limit';
import { EngineError } from '../engine/rational';
import type { Interval } from '../engine/relation';
import type { ExprSpec } from './exprLine';
import { equalsRef } from './exprLine';
import type { Graph, GraphNode } from './graph';
import {
  answerNode,
  astOf,
  cachedTemplate,
  constantsOf,
  countNode,
  intervalOf,
  limitReadNode,
  numberOfText,
  pointOf,
  pointText,
  solutionsReadNode,
  usedCards,
  type Constants,
} from './packCArgs';
import { registerTemplate, type Args } from './templates';
import { exprNode, graphOf, slips, str, strs } from './templatesFunction';

const unique = (xs: string[]): string[] => [...new Set(xs)];

/** The step's function: `expr`, or `pieces: [{expr, on}]` (a jump is allowed). */
interface StepFn {
  f: RealFn;
  /** The intervals where f is one formula (for counting solutions). */
  parts: Interval[];
  /** One formula, when there is one (limits, ⇔ chains). */
  expr: string | null;
  /** The piece formulas with their intervals. */
  pieces: { expr: string; on: Interval }[];
}

function stepFn(o: Args, constants: Constants, what: string, domain?: unknown): StepFn {
  if (Array.isArray(o.pieces)) {
    const pieces = (o.pieces as Record<string, unknown>[]).map((p, i) => ({
      expr: String(p.expr),
      on: intervalOf(p.on, constants, `${what} pieces[${i}].on`),
    }));
    const f = pieceFn(pieces.map(p => ({ f: fnOf(astOf(p.expr, what)), on: p.on })));
    return { f, parts: pieces.map(p => p.on), expr: null, pieces };
  }
  const expr = str(o, 'expr');
  const on = intervalOf(domain ?? o.on ?? 'R', constants, `${what} on`);
  return { f: fnOf(astOf(expr, what)), parts: [on], expr, pieces: [{ expr, on }] };
}

/** The intervals a count is made on: `on` (a list), else the function's parts. */
function partsOf(o: Args, constants: Constants, fallback: Interval[]): Interval[] {
  const on = o.on;
  if (on === undefined) {
    return fallback;
  }
  return (Array.isArray(on) ? on : [on]).map((I, i) => intervalOf(I, constants, `on[${i}]`));
}

function mCase(c: Record<string, unknown>, constants: Constants): MCase {
  const p = (v: unknown) => pointOf(v, constants, 'count case');
  if (c.below !== undefined) return { below: p(c.below) };
  if (c.above !== undefined) return { above: p(c.above) };
  if (c.at !== undefined) return { at: p(c.at) };
  if (Array.isArray(c.between) && c.between.length === 2) {
    return { between: [p(c.between[0]), p(c.between[1])] };
  }
  throw new EngineError('a count case is {below}, {at}, {between: [a, b]} or {above}');
}

/** The piece formula that holds x (the formula used for a limit or a slope there). */
function pieceAt(fn: StepFn, x: number, side: '+' | '-'): string {
  const eps = 1e-9 * Math.max(1, Math.abs(x));
  const t = x + (side === '+' ? eps : -eps);
  const p = fn.pieces.find(q => (q.on.from < t || (!q.on.fromOpen && q.on.from === t)) && (t < q.on.to || (!q.on.toOpen && q.on.to === t)));
  if (!p) {
    throw new EngineError(`no piece holds ${x}${side}`);
  }
  return p.expr;
}

// ---------------------------------------------------------------------------
// Facts the picks state, confirmed.

function confirmFacts(args: Args, main: StepFn, constants: Constants): void {
  const facts = args.facts ?? [];
  if (!Array.isArray(facts)) {
    throw new EngineError('template argument facts must be a list');
  }
  for (const [i, raw] of (facts as Record<string, unknown>[]).entries()) {
    const fn = raw.expr !== undefined || raw.pieces !== undefined ? stepFn(raw, constants, `facts[${i}]`) : main;
    const parts = (raw.parts ?? []) as Record<string, unknown>[];
    if (raw.kind === 'signs') {
      for (const p of parts) {
        const I = intervalOf(p.on, constants, `facts[${i}] on`);
        const s = p.sign === '-' ? -1 : 1;
        const at = signBreak(fn.f, I, s);
        if (at !== null) {
          throw new EngineError(`curve fact: the sign is not ${String(p.sign)} near ${at}`);
        }
      }
    } else if (raw.kind === 'variations') {
      for (const p of parts) {
        const I = intervalOf(p.on, constants, `facts[${i}] on`);
        const at = monotoneBreak(fn.f, I, p.dir === 'down' ? -1 : 1);
        if (at !== null) {
          throw new EngineError(`curve fact: f is not ${String(p.dir)} near ${at}`);
        }
      }
    } else if (raw.kind === 'asymptote') {
      const expr = fn.expr ?? pieceAt(fn, raw.toward === '-inf' ? -1e6 : 1e6, '+');
      const ast = astOf(expr, 'facts asymptote');
      if (raw.x !== undefined) {
        const a = pointOf(raw.x, constants, 'facts asymptote.x');
        const sides: ('+' | '-')[] = raw.side === 'left' ? ['-'] : raw.side === 'right' ? ['+'] : ['-', '+'];
        const ok = sides.some(s => limitOf(astOf(fn.expr ?? pieceAt(fn, a, s), 'asymptote'), { point: a, side: s }).kind === 'infinity');
        if (!ok) {
          throw new EngineError(`curve fact: f does not tend to ±∞ at ${a}`);
        }
      } else {
        const toward = raw.toward === '-inf' ? '-inf' : '+inf';
        const slope = raw.slope === undefined ? 0 : numberOfText(String(raw.slope), constants, 'slope');
        const b = numberOfText(String(raw.intercept ?? raw.y ?? '0'), constants, 'intercept');
        const gap = fnOf(ast);
        const far = toward === '+inf' ? [1e3, 1e4, 1e5] : [-1e3, -1e4, -1e5];
        const gaps = far.map(x => Math.abs(gap(x) - (slope * x + b)));
        const lim = slope === 0 ? limitOf(ast, { point: toward }) : null;
        const ok = lim
          ? lim.kind === 'value' && Math.abs(lim.value - b) < 1e-9
          : gaps[2]! < 1e-3 && gaps[2]! <= gaps[0]!;
        if (!ok) {
          throw new EngineError(`curve fact: y = ${slope}x + ${b} is not an asymptote at ${toward}`);
        }
      }
    } else if (raw.kind === 'continuity') {
      const a = pointOf(raw.at, constants, 'facts continuity.at');
      const cont = isContinuousAt(fn, a);
      if (cont !== (raw.continuous === true)) {
        throw new EngineError(`curve fact: f is ${cont ? '' : 'not '}continuous at ${a}`);
      }
    } else {
      throw new EngineError(`curve fact: unknown kind ${String(raw.kind)}`);
    }
  }
}

/** Both one-sided limits (each piece's own, by the limit engine) equal f(a). */
function isContinuousAt(fn: StepFn, a: number): boolean {
  const fa = fn.f(a);
  if (!Number.isFinite(fa)) {
    return false;
  }
  return (['-', '+'] as const).every(s => {
    const lim = limitOf(astOf(pieceAt(fn, a, s), 'continuity'), { point: a, side: s });
    return lim.kind === 'value' && Math.abs(lim.value - fa) <= 1e-9 * Math.max(1, Math.abs(fa));
  });
}

// ---------------------------------------------------------------------------
// curve_read.

const READ_CARDS = Array.from({ length: 12 }, (_, i) => `read${i + 1}`);
export const CURVE_READ_CARDS = ['look', ...READ_CARDS, 'conclude'] as const;

function buildCurveRead(args: Args): Graph {
  const constants = constantsOf(args);
  const main = stepFn(args, constants, 'curve_read');
  const name = typeof args.name === 'string' ? args.name : 'f';
  confirmFacts(args, main, constants);
  const reads = args.reads ?? [];
  if (!Array.isArray(reads)) {
    throw new EngineError('template argument reads must be a list');
  }
  const nodes: GraphNode[] = [];
  const card = () => {
    const c = READ_CARDS[nodes.length];
    if (!c) {
      throw new EngineError('curve_read: at most 12 read nodes in one step');
    }
    return c;
  };
  for (const [i, raw] of (reads as Record<string, unknown>[]).entries()) {
    const what = `curve_read reads[${i}]`;
    const own = raw.expr !== undefined || raw.pieces !== undefined;
    const fn = own ? stepFn(raw, constants, what) : main;
    const fname = typeof raw.name === 'string' ? raw.name : name;
    switch (raw.kind) {
      case 'value': {
        const a = pointOf(raw.at, constants, `${what} at`);
        const slope = raw.of === "f'";
        const side = raw.side === 'left' ? '-' : raw.side === 'right' ? '+' : null;
        let v: number;
        if (!slope) {
          v = fn.f(a);
        } else if (side) {
          v = oneSidedSlope(fn.f, a, side);
        } else {
          const l = oneSidedSlope(fn.f, a, '-');
          const r = oneSidedSlope(fn.f, a, '+');
          if (!(Math.abs(l - r) <= 1e-6 * Math.max(1, Math.abs(l)))) {
            throw new EngineError(`${what}: f has two half-tangents at ${a} (give side)`);
          }
          v = slopeAt(fn.f, a);
        }
        const at = pointText(raw.at);
        const label = slope
          ? `${fname}'${side === '-' ? '_g' : side === '+' ? '_d' : ''}(${at})`
          : `${fname}(${at})`;
        const c = card();
        nodes.push(
          answerNode({
            id: c,
            card: c,
            value: v,
            text: raw.value,
            label,
            nameKey: slope ? 'curveNode.slope' : 'curveNode.value',
            ...(slope && { tol: 1e-7 }),
          }),
        );
        break;
      }
      case 'limit': {
        const c = card();
        const at = raw.at;
        const side = raw.side === 'left' || raw.side === 'right' ? raw.side : 'both';
        const x = at === '+inf' || at === '-inf' ? null : pointOf(at, constants, `${what} at`);
        const expr =
          fn.expr ??
          (x === null ? pieceAt(fn, at === '+inf' ? 1e6 : -1e6, '+') : pieceAt(fn, x, side === 'left' ? '-' : '+'));
        nodes.push(
          limitReadNode(c, c, {
            expr,
            name: fname,
            at,
            ...(side !== 'both' && { side }),
            ...(raw.body !== undefined && { body: raw.body }),
            value: raw.value,
          }),
        );
        break;
      }
      case 'count': {
        const parts = partsOf(raw, constants, fn.parts);
        const cases = raw.cases;
        if (Array.isArray(cases)) {
          for (const [j, cr] of (cases as Record<string, unknown>[]).entries()) {
            const mc = mCase(cr, constants);
            const n = countForCase(fn.f, parts, mc);
            if (n === null || n === INFINITELY_MANY) {
              throw new EngineError(`${what} cases[${j}]: the number of solutions is not one number on this case`);
            }
            if (typeof cr.count === 'number' && cr.count !== n) {
              throw new EngineError(`${what} cases[${j}]: ${cr.count} solutions, the engine counts ${n}`);
            }
            const c = card();
            nodes.push(countNode(c, c, n, 'N'));
          }
        } else {
          const m = pointOf(raw.m, constants, `${what} m`);
          const n = parts.reduce((s, I) => s + countSolutions(fn.f, m, I), 0);
          if (n === INFINITELY_MANY) {
            throw new EngineError(`${what}: infinitely many solutions`);
          }
          if (typeof raw.count === 'number' && raw.count !== n) {
            throw new EngineError(`${what}: ${raw.count} solutions, the engine counts ${n}`);
          }
          const c = card();
          nodes.push(countNode(c, c, n, 'N'));
        }
        break;
      }
      case 'solutions': {
        if (fn.expr === null) {
          throw new EngineError(`${what}: a solution set is read on one formula (give expr)`);
        }
        const c = card();
        nodes.push(
          solutionsReadNode(c, c, {
            name: fname,
            expr: fn.expr,
            start: str(raw, 'start'),
            goals: strs(raw, 'goals'),
            ...(raw.on !== undefined && { on: raw.on }),
            ...(args.constants !== undefined && { constants: args.constants }),
          }),
        );
        break;
      }
      case 'image': {
        const I = intervalOf(raw.on, constants, `${what} on`);
        const { inf, sup } = rangeOn(fn.f, I);
        const end = (key: 'low' | 'high', v: number) => {
          const text = raw[key];
          if (text === '-inf' || text === '+inf') {
            const want = text === '-inf' ? -Infinity : Infinity;
            if (v !== want) {
              throw new EngineError(`${what}: the ${key} end is ${v}, not ${text}`);
            }
            return;
          }
          const c = card();
          nodes.push(answerNode({ id: c, card: c, value: v, text, label: key === 'low' ? 'm' : 'M', nameKey: 'curveNode.end', tol: 1e-6 }));
        };
        end('low', inf);
        end('high', sup);
        break;
      }
      case 'domain': {
        // The drawn domain is the paper's data; its ends are read as values.
        const I = intervalOf(raw.on, constants, `${what} on`);
        for (const [key, v] of [['low', I.from], ['high', I.to]] as const) {
          if (Number.isFinite(v)) {
            const c = card();
            nodes.push(answerNode({ id: c, card: c, value: v, text: raw[key] ?? String(v), label: key === 'low' ? 'a' : 'b', nameKey: 'curveNode.end' }));
          }
        }
        break;
      }
      default:
        throw new EngineError(`${what}: unknown kind ${String(raw.kind)}`);
    }
  }
  return graphOf('curve_read', usedCards(CURVE_READ_CARDS, nodes, ['look', 'conclude']), nodes);
}

// ---------------------------------------------------------------------------
// analysis_small.

export const ANALYSIS_SMALL_CARDS = [
  'left',
  'right',
  'limit',
  'value',
  'extend',
  'slope_left',
  'line_left',
  'slope_right',
  'line_right',
  'sign',
  'point',
  'point2',
  'conclude',
] as const;

/**
 * Pieces from `left` / `right` (each an expression). The junction belongs to
 * `valueFrom`; without it, to the formula defined at a (when both are, they
 * must agree there, else the content says which).
 */
function junction(args: Args, a: number): StepFn {
  if (typeof args.expr === 'string') {
    return stepFn(args, {}, 'analysis_small');
  }
  const left = str(args, 'left');
  const right = str(args, 'right');
  let fromLeft: boolean;
  if (args.valueFrom === 'left' || args.valueFrom === 'right') {
    fromLeft = args.valueFrom === 'left';
  } else {
    const l = fnOf(astOf(left, 'analysis_small left'))(a);
    const r = fnOf(astOf(right, 'analysis_small right'))(a);
    if (Number.isFinite(l) && Number.isFinite(r) && Math.abs(l - r) > 1e-12 * Math.max(1, Math.abs(l))) {
      throw new EngineError(`analysis_small: left and right differ at ${a}: say valueFrom`);
    }
    fromLeft = Number.isFinite(l);
  }
  const pieces = [
    { expr: left, on: { from: -Infinity, to: a, fromOpen: true, toOpen: !fromLeft } },
    { expr: right, on: { from: a, to: Infinity, fromOpen: fromLeft, toOpen: true } },
  ];
  return stepFn({ pieces: pieces.map(p => ({ expr: p.expr, on: { from: p.on.from === -Infinity ? '-inf' : p.on.from, to: p.on.to === Infinity ? '+inf' : p.on.to, fromOpen: p.on.fromOpen, toOpen: p.on.toOpen } })) }, {}, 'analysis_small');
}

function buildAnalysisSmall(args: Args): Graph {
  const constants = constantsOf(args);
  const ask = args.ask;
  const name = typeof args.name === 'string' ? args.name : 'f';
  const a = pointOf(args.at, constants, 'analysis_small at');
  const aText = pointText(args.at);
  const nodes: GraphNode[] = [];
  const picks: string[] = ['conclude'];
  if (ask === 'continuity') {
    const fn = junction(args, a);
    nodes.push(
      limitReadNode('left', 'left', { expr: pieceAt(fn, a, '-'), name, at: args.at, side: 'left', value: args.leftLimit }),
      limitReadNode('right', 'right', { expr: pieceAt(fn, a, '+'), name, at: args.at, side: 'right', value: args.rightLimit }),
      answerNode({ id: 'value', card: 'value', value: fn.f(a), text: args.value, label: `${name}(${aText})`, nameKey: 'calcNode.value' }),
    );
    const cont = isContinuousAt(fn, a);
    if (typeof args.continuous === 'boolean' && args.continuous !== cont) {
      throw new EngineError(`analysis_small: f is ${cont ? '' : 'not '}continuous at ${a}`);
    }
  } else if (ask === 'extension') {
    const expr = str(args, 'expr');
    if (Number.isFinite(fnOf(astOf(expr, 'analysis_small expr'))(a))) {
      throw new EngineError(`analysis_small: f is defined at ${a}: nothing to extend`);
    }
    const lim = limitOf(astOf(expr, 'analysis_small expr'), { point: a } as LimitAt);
    if (lim.kind !== 'value') {
      throw new EngineError(`analysis_small: f has no finite limit at ${a} (${lim.kind})`);
    }
    if (args.sides === 'each') {
      nodes.push(
        limitReadNode('left', 'left', { expr, name, at: args.at, side: 'left', value: args.limit, ...(args.body !== undefined && { body: args.body }) }),
        limitReadNode('right', 'right', { expr, name, at: args.at, side: 'right', value: args.limit, ...(args.body !== undefined && { body: args.body }) }),
      );
    } else {
      nodes.push(limitReadNode('limit', 'limit', { expr, name, at: args.at, value: args.limit, ...(args.body !== undefined && { body: args.body }) }));
    }
    const ext = typeof args.extension === 'string' ? args.extension : name.toUpperCase();
    nodes.push(answerNode({ id: 'extend', card: 'extend', value: lim.value, text: args.limit, label: `${ext}(${aText})`, nameKey: 'calcNode.extend' }));
  } else if (ask === 'half_tangents') {
    const fn = junction(args, a);
    const fa = fn.f(a);
    numberOfText(String(args.value ?? ''), {}, 'analysis_small value');
    if (Math.abs(numberOfText(String(args.value), {}, 'value') - fa) > 1e-9 * Math.max(1, Math.abs(fa))) {
      throw new EngineError(`analysis_small: f(${a}) is ${fa}, not ${String(args.value)}`);
    }
    const slopes = (args.slopes ?? {}) as Record<string, unknown>;
    const lines = (args.lines ?? {}) as Record<string, unknown>;
    const got: Record<string, number> = {};
    for (const [side, s] of [['left', '-'], ['right', '+']] as const) {
      const v = oneSidedSlope(fn.f, a, s);
      got[side] = v;
      if (!Number.isFinite(v)) {
        continue; // a vertical half-tangent: a pick, no slope or line
      }
      const sl = `slope_${side}`;
      nodes.push(
        answerNode({ id: sl, card: sl, value: v, text: slopes[side], label: `${name}'_${side === 'left' ? 'g' : 'd'}(${aText})`, nameKey: 'calcNode.slope', tol: 1e-6 }),
      );
      const spec: ExprSpec = {
        variable: 'x',
        ref: `(${String(slopes[side])})*(x-(${String(args.at)}))+(${String(args.value)})`,
        goals: unique([String(lines[side] ?? ''), ...strs(args, `${side}Goals`)].filter(g => g !== '')),
        knownWrong: slips(args, `${side}Wrong`),
      };
      if (spec.goals.length === 0) {
        throw new EngineError(`analysis_small: give lines.${side}`);
      }
      for (const g of spec.goals) {
        if (!equalsRef(spec, g)) {
          throw new EngineError(`analysis_small: ${g} is not the ${side} half-tangent`);
        }
      }
      const ln = `line_${side}`;
      nodes.push({ ...exprNode(ln, ln, 'result', spec, 'y'), nameKey: 'calcNode.tangent' });
    }
    const angular = Number.isFinite(got.left!) && Number.isFinite(got.right!) && Math.abs(got.left! - got.right!) > 1e-6;
    if (typeof args.angular === 'boolean' && args.angular !== angular) {
      throw new EngineError(`analysis_small: the point is ${angular ? '' : 'not '}angular`);
    }
  } else if (ask === 'inflection') {
    picks.push('sign');
    const expr = str(args, 'expr');
    const f = fnOf(astOf(expr, 'analysis_small expr'));
    const on = intervalOf(args.on ?? 'R', constants, 'analysis_small on');
    let second: RealFn;
    if (args.by === 'tangent') {
      const d = slopeAt(f, a);
      const fa = f(a);
      second = x => f(x) - (d * (x - a) + fa);
    } else {
      const sText = str(args, 'second');
      second = fnOf(astOf(sText, 'analysis_small second'));
      // `second` is f″, by the numeric second derivative where f is defined.
      let compared = 0;
      const [lo, hi] = [Number.isFinite(on.from) ? on.from : -5, Number.isFinite(on.to) ? on.to : 5];
      for (let k = 0; k < 24; k++) {
        const x = lo + ((hi - lo) * (k + 0.37)) / 24;
        const want = secondAt(f, x);
        const got = second(x);
        if (!Number.isFinite(want) || !Number.isFinite(got)) {
          continue;
        }
        if (Math.abs(want - got) > 1e-4 * Math.max(1, Math.abs(want))) {
          throw new EngineError(`analysis_small: ${sText} is not f'' at ${x}`);
        }
        compared++;
      }
      if (compared < 4) {
        throw new EngineError('analysis_small: f\'\' compared at too few points (give on)');
      }
    }
    const none = args.none as Record<string, unknown> | undefined;
    if (none !== undefined) {
      const I = intervalOf(none.on, constants, 'analysis_small none.on');
      const at = signBreak(second, I, none.sign === '-' ? -1 : 1);
      if (at !== null) {
        throw new EngineError(`analysis_small: f'' changes sign near ${at}`);
      }
    } else {
      const points: [unknown, unknown, string][] = [[args.at, args.value, 'point']];
      if (args.at2 !== undefined) {
        points.push([args.at2, args.value2, 'point2']);
      }
      for (const [atRaw, text, id] of points) {
        const x = pointOf(atRaw, constants, 'analysis_small at');
        if (!signChangesAt(second, x)) {
          throw new EngineError(`analysis_small: no sign change of f'' at ${x}`);
        }
        nodes.push(answerNode({ id, card: id, value: f(x), text, label: `${name}(${pointText(atRaw)})`, nameKey: 'calcNode.point', constants }));
      }
    }
  } else {
    throw new EngineError('analysis_small: ask must be continuity, extension, half_tangents or inflection');
  }
  return graphOf('analysis_small', usedCards(ANALYSIS_SMALL_CARDS, nodes, picks), nodes);
}

// ---------------------------------------------------------------------------

export const CURVE_TEMPLATE_IDS = ['curve_read', 'analysis_small'] as const;

registerTemplate(cachedTemplate('curve_read', CURVE_READ_CARDS, buildCurveRead, () => []));
registerTemplate(
  cachedTemplate('analysis_small', ANALYSIS_SMALL_CARDS, buildAnalysisSmall, args =>
    args.hidden === true || typeof args.expr !== 'string' ? [] : [args.expr],
  ),
);
