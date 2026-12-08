/**
 * Exact values and rounded values (pack A, docs/content/MISSING_PIECES.md):
 *
 * - `fn_value`: a plain value step, f(a) (or f′(a) with `name: "f'"`),
 *   written down to an exact form that need not be a fraction (2 − 2 ln 2,
 *   4√3, 27π: `line.exact_real`). « Montrer que f(e) = … » with `given`.
 * - `num_exact`: an exact number with no function (√2400 = 20√6, 27π, a
 *   power): the 1ère / 2ème number skills (`tpl.numbers`).
 * - both: `round`, a rounded value the paper asks for («à 10⁻³ près», par
 *   défaut, par excès), checked against the value the engine computed
 *   (`line.rounded`), on its own card `approx`.
 *
 * The exact step is an `expr` node with `exact: true` (src/method/exprLine.ts):
 * each side is read with no letter and compared to the engine's value at a
 * relative 10⁻¹²; the step ends on one of the content's final forms. The
 * rounded step is a value node: its value is the rounded decimal, as a
 * fraction. Every argument is checked when the graph is built.
 */
import { evaluateReal, parseExpression } from '../engine/expression';
import { EngineError, frac, type Fraction } from '../engine/rational';
import type { ExprSpec } from './exprLine';
import { equalsRef } from './exprLine';
import type { Graph, GraphNode, RawMutation } from './graph';
import { registerTemplate, type Args, type Template } from './templates';
import {
  ast,
  exprNode,
  graphOf,
  slips,
  str,
  strs,
  valueNode,
} from './templatesFunction';

const unique = (xs: string[]): string[] => [...new Set(xs)];

/** A number with no letter (`e`, `pi/6`, `ln(2)`, `-1`): its value. */
function constantValue(text: string, what: string): number {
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
    throw new EngineError(`${what}: ${text} is not a number`);
  }
  return v;
}

const close = (a: number, b: number): boolean =>
  Math.abs(a - b) <= 1e-12 * Math.max(1, Math.abs(a), Math.abs(b));

// ---------------------------------------------------------------------------
// Rounding.

export type RoundBy = 'nearest' | 'down' | 'up';

export interface RoundArg {
  /** Decimals kept: 3 for «à 10⁻³ près». */
  places: number;
  /** «arrondi» (nearest, the default), «par défaut» (down), «par excès» (up). */
  by: RoundBy;
}

function roundArg(args: Args): RoundArg | null {
  const r = args.round;
  if (r === undefined) {
    return null;
  }
  const o = (r ?? {}) as Record<string, unknown>;
  const places = o.places;
  const by = o.by ?? 'nearest';
  if (
    typeof places !== 'number' ||
    !Number.isInteger(places) ||
    places < 0 ||
    places > 6 ||
    (by !== 'nearest' && by !== 'down' && by !== 'up')
  ) {
    throw new EngineError(
      'template argument round must be { places: 0 to 6, by?: "nearest" | "down" | "up" }',
    );
  }
  return { places, by };
}

/**
 * The value rounded as the paper asks, as a fraction (0,614 = 307/500), and
 * its decimal writing. A value too close to where the rounding changes (a
 * float could fall either side) is refused: the content picks another.
 */
export function roundedValue(
  v: number,
  r: RoundArg,
): { value: Fraction; text: string } {
  const scale = 10 ** r.places;
  const s = v * scale;
  const nearInt = Math.abs(s - Math.round(s)) < 1e-9;
  let n: number;
  if (r.by === 'nearest') {
    if (Math.abs(s - Math.floor(s) - 0.5) < 1e-6) {
      throw new EngineError(
        `round: ${v} is too close to a half at ${r.places} decimals to round surely`,
      );
    }
    n = Math.round(s);
  } else {
    if (!nearInt && Math.abs(s - Math.round(s)) < 1e-6) {
      throw new EngineError(
        `round: ${v} is too close to a decimal of ${r.places} places to round surely`,
      );
    }
    n = nearInt ? Math.round(s) : r.by === 'down' ? Math.floor(s) : Math.ceil(s);
  }
  const text = (n / scale).toFixed(r.places).replace('.', ',');
  return { value: frac(n, scale), text };
}

// ---------------------------------------------------------------------------
// The exact step and the rounded step.

interface ExactStep {
  /** What the step asks, in the engine's syntax with no letter (f with x replaced by a). */
  ref: string;
  /** Its value, by floats (the engine's). */
  value: number;
  /** How the step is read back: `f(e)`, `\sqrt{2400}`. */
  label: string;
}

function exactNodes(
  args: Args,
  step: ExactStep,
  card: string,
): { nodes: GraphNode[]; roads: RawMutation[] } {
  const goals = unique([str(args, 'target'), ...strs(args, 'goals')]);
  for (const g of goals) {
    if (/(?<![A-Za-z])x(?![A-Za-z])/.test(g)) {
      throw new EngineError(`the final form ${g} has an x`);
    }
    if (!close(constantValue(g, 'the final form'), step.value)) {
      throw new EngineError(`the final form ${g} is not ${step.label}`);
    }
  }
  const spec: ExprSpec = {
    variable: 'x',
    exact: true,
    ref: step.ref,
    goals,
    goalNames: [],
    knownWrong: slips(args, 'knownWrong'),
    // « Montrer que f(e) = 2 − 2 ln 2 »: the form is printed, his
    // calculation must come before it (D99).
    ...(args.given === true && { given: true }),
  };
  for (const w of spec.knownWrong) {
    if (equalsRef(spec, w.expr)) {
      throw new EngineError(`the known wrong ${w.expr} is not wrong`);
    }
  }
  const nodes: GraphNode[] = [
    { ...exprNode('value', card, 'result', spec, step.label), nameKey: 'valueNode.value' },
  ];
  const roads: RawMutation[] = [];
  const r = roundArg(args);
  if (r) {
    const { value, text } = roundedValue(step.value, r);
    nodes.push({
      ...valueNode('approx', 'approx', value, [text], {
        bareOk: true,
        label: `${step.label} \\approx`,
      }),
      nameKey: 'valueNode.approx',
    });
    roads.push(
      ...slips(args, 'approxSlips').map(x => ({
        id: x.id,
        nodeId: 'approx',
        expr: x.expr,
      })),
    );
  }
  return { nodes, roads };
}

// ---------------------------------------------------------------------------
// fn_value: f(a).

export const VALUE_CARDS = ['replace', 'value', 'approx', 'conclude'] as const;

/** The printed name: f, g, h…, with up to two primes (f′(a), f″(a)). */
function valueName(args: Args): string {
  const v = args.name ?? 'f';
  if (typeof v !== 'string' || !/^[fghkuvFGHφψ]'{0,2}$/.test(v)) {
    throw new EngineError(
      "template argument name must be a function's letter with up to two primes (f, f', f'')",
    );
  }
  return v;
}

function buildValue(args: Args): Graph {
  const expr = str(args, 'expr');
  const name = valueName(args);
  const atRaw = args.at;
  const atText =
    typeof atRaw === 'number' ? String(atRaw) : typeof atRaw === 'string' ? atRaw : null;
  if (atText === null || atText.trim() === '') {
    throw new EngineError('template argument at must be a number or a constant ("e", "pi/6", "ln(2)")');
  }
  const a = constantValue(atText, 'fn_value at');
  const value = evaluateReal(ast(expr), { x: a });
  if (!Number.isFinite(value)) {
    throw new EngineError(`fn_value: ${name} is not defined at ${atText}`);
  }
  const shown = atText.replace(/pi/g, 'π').replace(/\*/g, '').replace('.', ',');
  const ref = expr.replace(/(?<![A-Za-z])x(?![A-Za-z])/g, `(${atText})`);
  const { nodes, roads } = exactNodes(
    args,
    { ref, value, label: `${name}(${shown})` },
    'value',
  );
  return graphOf(
    'fn_value',
    nodes.some(n => n.id === 'approx') ? VALUE_CARDS : VALUE_CARDS.filter(c => c !== 'approx'),
    nodes,
    roads,
  );
}

// ---------------------------------------------------------------------------
// num_exact: an exact number with no function.

export const NUM_EXACT_CARDS = ['idea', 'compute', 'approx', 'conclude'] as const;

function buildNumExact(args: Args): Graph {
  const ref = str(args, 'ref');
  if (/(?<![A-Za-z])x(?![A-Za-z])/.test(ref)) {
    throw new EngineError(`num_exact: ${ref} has an x (use fn_value or fn_rewrite)`);
  }
  const value = constantValue(ref, 'num_exact ref');
  const label = typeof args.label === 'string' ? args.label : ref;
  const { nodes, roads } = exactNodes(args, { ref, value, label }, 'compute');
  return graphOf(
    'num_exact',
    nodes.some(n => n.id === 'approx')
      ? NUM_EXACT_CARDS
      : NUM_EXACT_CARDS.filter(c => c !== 'approx'),
    nodes,
    roads,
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
      // The function's definition is printed (piece chips), unless it is
      // only drawn (`hidden`); a number to simplify is printed too.
      const printed =
        args.hidden === true
          ? []
          : typeof args.expr === 'string'
          ? [args.expr]
          : typeof args.ref === 'string'
          ? [args.ref]
          : [];
      g = {
        ...built,
        printed:
          args.given === true && typeof args.target === 'string'
            ? unique([...printed, args.target])
            : printed,
      };
      CACHE.set(key, g);
    }
    return g;
  },
});

export const VALUE_TEMPLATE_IDS = ['fn_value', 'num_exact'] as const;

registerTemplate(template('fn_value', VALUE_CARDS, buildValue));
registerTemplate(template('num_exact', NUM_EXACT_CARDS, buildNumExact));
