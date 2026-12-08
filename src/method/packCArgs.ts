/**
 * Shared argument readers and node builders of the pack C templates
 * (src/method/templatesCurve.ts, templatesCalculus.ts; docs/content/C_PACK_PLAN.md).
 *
 * - A point is a number, a constant with π, e, ln (`"pi/4"`, `"-ln(2)"`), or
 *   the name of one of the step's constants (`α`, pack B1).
 * - An answer is a node the board already judges: a fraction (a value
 *   node), else an exact line (`line.exact_real`). The content writes the
 *   answer as text; the engine computes the true value and refuses a text
 *   that differs from it. The value shown to the student is never the
 *   content's alone.
 * - A limit read is `fn_limit_lines`' limit node with no rewriting asked
 *   (he reads the limit on the curve, he does not compute it).
 * - A solution set read is `fn_equiv`'s ⇔ node with `set: true`.
 */
import {
  evaluateExact,
  evaluateReal,
  parseExpression,
  type Node,
} from '../engine/expression';
import { constantPoint } from '../engine/constantPoint';
import { EngineError, frac, type Fraction } from '../engine/rational';
import { ratToString } from '../engine/rationalFormat';
import type { Interval } from '../engine/relation';
import { interval } from './argInterval';
import type { Graph, GraphNode } from './graph';
import { constantsArg } from './lineLetters';
import { templateOf, type Args, type Template } from './templates';
import { exactValueNode, valueNode } from './templatesFunction';

export type Constants = Readonly<Record<string, number>>;

/** The step's constants (one case only: α the zero of g, φ by its value). */
export function constantsOf(args: Args): Constants {
  const cases = constantsArg(args);
  if (cases && cases.length > 1) {
    throw new EngineError('a pack C step takes constants with one case');
  }
  return cases?.[0] ?? {};
}

/** A number with no letter (`-ln(2)`, `1-1/e`), the constants allowed: its value. */
export function numberOfText(text: string, constants: Constants, what: string): number {
  const p = parseExpression(text, { variables: Object.keys(constants) });
  let v = Number.NaN;
  if (p.ok) {
    try {
      v = evaluateReal(p.ast, constants);
    } catch {
      v = Number.NaN;
    }
  }
  if (!Number.isFinite(v)) {
    throw new EngineError(`${what}: ${text} is not a number`);
  }
  return v;
}

/** A point: a number, a constant text, or a constant's name. */
export function pointOf(v: unknown, constants: Constants, what: string): number {
  if (typeof v === 'number' && Number.isFinite(v)) {
    return v;
  }
  if (typeof v === 'string') {
    if (constants[v] !== undefined) {
      return constants[v]!;
    }
    const c = constantPoint(v);
    if (c) {
      return c.value;
    }
    return numberOfText(v, constants, what);
  }
  throw new EngineError(`${what} must be a number, a constant ("pi/4") or a constant's name`);
}

/** How a point is printed: `π/4`, `α`, `-1`. */
export function pointText(v: unknown): string {
  return String(v).replace(/pi/g, 'π').replace(/\*/g, '').replace('.', ',');
}

/**
 * An interval argument whose ends may name a constant (`{from: "α", to: 2}`),
 * else as `argInterval.interval` reads it ("R", numbers, "pi/2", ±inf).
 */
export function intervalOf(v: unknown, constants: Constants, what: string): Interval {
  if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
    const o = { ...(v as Record<string, unknown>) };
    for (const k of ['from', 'to']) {
      const e = o[k];
      if (typeof e === 'string' && constants[e] !== undefined) {
        o[k] = constants[e];
      }
    }
    return interval({ on: o }, 'on');
  }
  if (v === undefined) {
    throw new EngineError(`${what} needs an interval`);
  }
  return interval({ on: v }, 'on');
}

/** An expression in the given letters (x by default), or an error naming it. */
export function astOf(expr: unknown, what: string, variables: readonly string[] = ['x']): Node {
  if (typeof expr !== 'string' || expr.trim() === '') {
    throw new EngineError(`${what} must be an expression`);
  }
  const p = parseExpression(expr, { variables: [...variables] });
  if (!p.ok) {
    throw new EngineError(`${what}: ${expr} does not read`);
  }
  return p.ast;
}

/** The exact fraction a number text stands for (`-81/4`, `2`), else null (`1-1/e`). */
function fractionOfText(text: string): Fraction | null {
  const p = parseExpression(text, { variables: [] });
  return p.ok ? evaluateExact(p.ast) : null;
}

const close = (a: number, b: number, tol: number): boolean =>
  Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));

/**
 * The node of an answer the engine computed (`value`), written by content
 * as `text`: a value node when the text is a fraction, else an exact line
 * ending on that text (and `forms`). `tol`: how close the text must be (a
 * slope read numerically: 10⁻⁷).
 */
export function answerNode(o: {
  id: string;
  card: string;
  value: number;
  text: unknown;
  label: string;
  nameKey: string;
  constants?: Constants;
  forms?: readonly string[];
  tol?: number;
}): GraphNode {
  if (typeof o.text !== 'string' && typeof o.text !== 'number') {
    throw new EngineError(`${o.label}: give the answer as text (the engine has ${o.value})`);
  }
  const text = String(o.text);
  const constants = o.constants ?? {};
  const given = numberOfText(text, constants, o.label);
  if (!Number.isFinite(o.value) || !close(given, o.value, o.tol ?? 1e-9)) {
    throw new EngineError(`${o.label}: ${text} is not the value (the engine has ${o.value})`);
  }
  const q = fractionOfText(text);
  if (q) {
    return {
      ...valueNode(o.id, o.card, q, [...new Set([text, ratToString(q), ...(o.forms ?? [])])], {
        bareOk: true,
        label: o.label,
      }),
      nameKey: o.nameKey,
    };
  }
  if (!parseExpression(text, { variables: [] }).ok) {
    throw new EngineError(`${o.label}: an answer with a constant (α) must be a number with no letter`);
  }
  return {
    ...exactValueNode(o.id, o.card, text, o.forms ?? [], o.label),
    nameKey: o.nameKey,
  };
}

/** A whole number the engine counted (a number of solutions). */
export function countNode(id: string, card: string, n: number, label: string): GraphNode {
  return {
    ...valueNode(id, card, frac(n, 1), [String(n)], { bareOk: true, label }),
    nameKey: 'curveNode.count',
  };
}

const NO_CTX = { inputs: {} };

/**
 * A limit read on the curve: `fn_limit_lines`' limit node (the engine
 * confirms the value), with no rewriting asked: the value line alone is his
 * answer.
 */
export function limitReadNode(id: string, card: string, args: Args): GraphNode {
  const t = templateOf('fn_limit_lines');
  if (!t) {
    throw new EngineError('fn_limit_lines is not registered');
  }
  const g = t.build({ ...args, hidden: true }, NO_CTX);
  const n = g.nodes.find(x => x.id === 'limit');
  if (!n?.limit) {
    throw new EngineError('fn_limit_lines built no limit node');
  }
  // No rewriting is asked: no earlier work feeds this value.
  const lim = { ...n.limit };
  delete lim.workFrom;
  return {
    ...n,
    id,
    planCard: card,
    nameKey: 'curveNode.limit',
    limit: { ...lim, needsWork: false, stage: 'value' },
  };
}

/** A solution set read on the curve: `fn_equiv`'s ⇔ node with `set: true`. */
export function solutionsReadNode(id: string, card: string, args: Args): GraphNode {
  const t = templateOf('fn_equiv');
  if (!t) {
    throw new EngineError('fn_equiv is not registered');
  }
  const g = t.build({ ...args, set: true }, NO_CTX);
  const n = g.nodes.find(x => x.relation !== undefined);
  if (!n) {
    throw new EngineError('fn_equiv built no node');
  }
  return { ...n, id, planCard: card, nameKey: 'curveNode.solutions' };
}

/** Built once per arguments, printed as the step says: the graph is never changed. */
export function cachedTemplate(
  id: string,
  cardKeys: readonly string[],
  build: (args: Args) => Graph,
  printed: (args: Args) => string[],
): Template {
  const cache = new Map<string, Graph>();
  return {
    id,
    cardKeys,
    build(args) {
      const key = JSON.stringify(args);
      let g = cache.get(key);
      if (!g) {
        g = { ...build(args), printed: printed(args) };
        cache.set(key, g);
      }
      return g;
    },
  };
}

/** The cards a graph uses, in the template's order. */
export const usedCards = (all: readonly string[], nodes: readonly GraphNode[], picks: readonly string[]) =>
  all.filter(c => picks.includes(c) || nodes.some(n => n.planCard === c));
