/**
 * Table templates (pack B2, `comp.TableBuilder`, mockup A «Ligne par
 * ligne»; docs/content/PACK_B2_PLAN.md (b) 4). The engine builds the table
 * from the content's factors when the graph is built (src/engine/signTable.ts);
 * the board shows TableBuilder in place of the pad and judges his table,
 * row by row (src/method/tableLine.ts).
 *
 * - `poly_sign` (cards `values`, `table`, `solve`, `conclude`): the sign of
 *   a product or a quotient. `factors: [{expr, den?, label?}]`, `label` (the
 *   last row), `typedX` (default true: he types the values of x; false when
 *   the paper gives them), `on` (a domain other than ℝ). With `start` (the
 *   inequation, `(2x^2-5x-3)/(x-1)>=0`), the `solve` card is a ⇔ chain down
 *   to the set (pack B1 `fn_equiv` `set: true`); its goal is the engine's set
 *   read off the table, and the content's `goals` are checked against it.
 *   `values` is a pick (the forbidden value, the roots).
 * - `tbl_variation` (cards `sign`, `table`, `conclude`): a variation table
 *   (`expr`, `points`, `values`, `on`, `label`), each arrow checked by f.
 * - `tbl_values` (cards `table`, `conclude`): a table of values (`expr`,
 *   `xs`), each value exact.
 */
import {
  BAR,
  signTableOf,
  valuesTableOf,
  variationTableOf,
  type SignTableModel,
  type TableFactor,
  type TableModel,
} from '../engine/signTable';
import { EngineError, type Fraction } from '../engine/rational';
import { TableBuilderPropsSchema } from '../components/algebra/tableSchema';
import type { Graph, GraphNode } from './graph';
import type { TableBoard } from './tableLine';
import { registerTemplate, templateOf, type Args, type Template } from './templates';
import { graphOf, strs } from './templatesFunction';
import './templatesRelation';

const NO_VALUE: Fraction = [0, 1];

function rec(v: unknown, what: string): Record<string, unknown> {
  if (v === null || typeof v !== 'object' || Array.isArray(v)) {
    throw new EngineError(`${what} must be an object`);
  }
  return v as Record<string, unknown>;
}

function factorsArg(args: Args): TableFactor[] {
  if (!Array.isArray(args.factors) || args.factors.length === 0 || args.factors.length > 4) {
    throw new EngineError('poly_sign: factors must be a list of 1 to 4 factors');
  }
  return (args.factors as unknown[]).map((raw, i) => {
    const f = rec(raw, `poly_sign factors[${i}]`);
    if (typeof f.expr !== 'string') {
      throw new EngineError(`poly_sign factors[${i}].expr must be a polynomial in x`);
    }
    return {
      expr: f.expr,
      ...(f.den === true && { den: true }),
      ...(typeof f.label === 'string' && { label: f.label }),
    };
  });
}

function onArg(args: Args): [number | '-inf', number | '+inf'] | undefined {
  const o = args.on;
  if (o === undefined) {
    return undefined;
  }
  if (
    !Array.isArray(o) ||
    o.length !== 2 ||
    !(o[0] === '-inf' || typeof o[0] === 'number') ||
    !(o[1] === '+inf' || typeof o[1] === 'number')
  ) {
    throw new EngineError('template argument on must be [a | "-inf", b | "+inf"]');
  }
  return [o[0] as number | '-inf', o[1] as number | '+inf'];
}

function tableNode(id: string, card: string, model: TableModel, typedX: boolean, label: string): GraphNode {
  // The engine's arrays are readonly; the props' are not (the same values).
  const board: TableBoard = { model: model as TableBoard['model'], typedX, reveal: false };
  const checked = TableBuilderPropsSchema.safeParse(board);
  if (!checked.success) {
    throw new EngineError(`${id}: the screen refuses the table (${checked.error.issues[0]?.message ?? ''})`);
  }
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
    nameKey: `tableNode.${model.kind}`,
    table: { board },
  };
}

// ---------------------------------------------------------------------------
// The set read off a sign table.

type Rel = '>' | '>=' | '<' | '<=';

/** The solution set of «last row rel 0» read off the engine's table: `S=[-1/2;1[∪[3;+∞[`. */
export function setOfTable(m: SignTableModel, rel: Rel): string {
  const last = m.rows[m.rows.length - 1]!;
  const want = rel === '>' || rel === '>=' ? '+' : '-';
  const strict = rel === '>' || rel === '<';
  const n = m.points.length;
  // The line as 2n + 1 parts: interval 0, point 0, interval 1, …
  const inc: boolean[] = [];
  for (let i = 0; i <= n; i++) {
    inc.push(last.signs[i] === want);
    if (i < n) {
      inc.push(!strict && last.marks[i] === '0');
    }
  }
  const pointText = (k: number) => m.points[k]!.forms[0]!;
  const lo = m.ends[0] === '-\\infty' ? '-∞' : null;
  const hi = m.ends[1] === '+\\infty' ? '+∞' : null;
  if (lo === null || hi === null) {
    throw new EngineError('poly_sign: a set on a domain other than ℝ is the content’s goal (give goals)');
  }
  const pieces: string[] = [];
  let i = 0;
  while (i < inc.length) {
    if (!inc[i]) {
      i++;
      continue;
    }
    let j = i;
    while (j + 1 < inc.length && inc[j + 1]) j++;
    // Parts i..j included. Even index = interval, odd = point (k = (idx-1)/2).
    if (i === j && i % 2 === 1) {
      pieces.push(`{${pointText((i - 1) / 2)}}`);
    } else {
      const left = i === 0 ? `]${lo}` : i % 2 === 1 ? `[${pointText((i - 1) / 2)}` : `]${pointText(i / 2 - 1)}`;
      const right =
        j === inc.length - 1 ? `${hi}[` : j % 2 === 1 ? `${pointText((j - 1) / 2)}]` : `${pointText(j / 2)}[`;
      pieces.push(`${left};${right}`);
    }
    i = j + 1;
  }
  if (pieces.length === 0) {
    return 'S=∅';
  }
  if (pieces.length === 1 && pieces[0] === `]${lo};${hi}[`) {
    return 'S=ℝ';
  }
  return `S=${pieces.join('∪')}`;
}

// ---------------------------------------------------------------------------
// poly_sign

export const SIGN_CARDS = ['values', 'table', 'solve', 'conclude'] as const;

function relOf(start: string): Rel {
  const m = /(>=|<=|≥|≤|>|<)\s*0\s*$/.exec(start.replace(/\s+/g, ''));
  if (!m) {
    throw new EngineError(`poly_sign: start ${start} must end with > 0, ≥ 0, < 0 or ≤ 0`);
  }
  const r = m[1]!;
  return r === '≥' ? '>=' : r === '≤' ? '<=' : (r as Rel);
}

function buildSign(args: Args): Graph {
  const factors = factorsArg(args);
  const on = onArg(args);
  const model = signTableOf({
    factors,
    ...(typeof args.label === 'string' && { label: args.label }),
    ...(on && { on }),
  });
  const typedX = args.typedX !== false;
  const nodes: GraphNode[] = [tableNode('table', 'table', model, typedX, model.rows[model.rows.length - 1]!.label)];
  if (typeof args.start === 'string') {
    const equiv = templateOf('fn_equiv');
    if (!equiv) {
      throw new EngineError('poly_sign: fn_equiv is not registered');
    }
    const engineSet = on ? null : setOfTable(model, relOf(args.start));
    const goals = [...(engineSet ? [engineSet] : []), ...strs(args, 'goals')];
    if (goals.length === 0) {
      throw new EngineError('poly_sign: give goals for a set on a domain other than ℝ');
    }
    // fn_equiv checks every goal against the inequation itself.
    const g = equiv.build(
      {
        start: args.start,
        goals,
        set: true,
        ...(args.names !== undefined && { names: args.names }),
        ...(args.exclude !== undefined && { exclude: args.exclude }),
        ...(on && { on: [on[0] === '-inf' ? -1e9 : on[0], on[1] === '+inf' ? 1e9 : on[1]] }),
      },
      { inputs: {} },
    );
    const n = g.nodes[0]!;
    nodes.push({ ...n, id: 'solve', planCard: 'solve' });
  }
  return { ...graphOf('poly_sign', SIGN_CARDS, nodes), printed: factors.map(f => f.expr) };
}

// ---------------------------------------------------------------------------
// tbl_variation, tbl_values

export const VARIATION_TABLE_CARDS = ['sign', 'table', 'conclude'] as const;
export const VALUES_TABLE_CARDS = ['table', 'conclude'] as const;

function buildVariation(args: Args): Graph {
  if (typeof args.expr !== 'string') {
    throw new EngineError('tbl_variation: expr must be the function in x');
  }
  const on = onArg(args);
  const values = Array.isArray(args.values) ? (args.values as (string | null)[]) : undefined;
  const model = variationTableOf({
    expr: args.expr,
    points: strs(args, 'points'),
    ...(values && { values }),
    ...(on && { on }),
    ...(typeof args.label === 'string' && { label: args.label }),
  });
  const typedX = args.typedX === true;
  return {
    ...graphOf('tbl_variation', VARIATION_TABLE_CARDS, [tableNode('table', 'table', model, typedX, model.label)]),
    printed: [args.expr],
  };
}

function buildValues(args: Args): Graph {
  if (typeof args.expr !== 'string') {
    throw new EngineError('tbl_values: expr must be the function in x');
  }
  const model = valuesTableOf(args.expr, strs(args, 'xs'), typeof args.label === 'string' ? args.label : 'f(x)');
  return {
    ...graphOf('tbl_values', VALUES_TABLE_CARDS, [tableNode('table', 'table', model, false, model.label)]),
    printed: [args.expr],
  };
}

// ---------------------------------------------------------------------------

const CACHE = new Map<string, Graph>();

const template = (id: string, cardKeys: readonly string[], build: (args: Args) => Graph): Template => ({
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

export const TABLE_TEMPLATE_IDS = ['poly_sign', 'tbl_variation', 'tbl_values'] as const;

registerTemplate(template('poly_sign', SIGN_CARDS, buildSign));
registerTemplate(template('tbl_variation', VARIATION_TABLE_CARDS, buildVariation));
registerTemplate(template('tbl_values', VALUES_TABLE_CARDS, buildValues));

export { BAR };
