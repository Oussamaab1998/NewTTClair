/**
 * Sign, variation and values tables (pack B2, `comp.TableBuilder`,
 * docs/content/PACK_B2_PLAN.md (b) 4; the owner chose mockup A «Ligne par
 * ligne», docs/content/mockups/table-builder-mockups.html).
 *
 * The engine builds the whole table from the content's factors (each a
 * polynomial in x of degree ≤ 2, in the numerator or the denominator): the
 * values of x in order (roots and forbidden values, exact), the sign of each
 * factor on each interval (evaluated inside it), 0 under its own roots, and
 * the last row by the rule of signs, with ‖ at a forbidden value. A table
 * is written as one line (`encodeTable`) and judged row by row
 * (`judgeTable`): the board, the screen and «Vérifier ma preuve» use the
 * same judge.
 */
import { exactValue } from './exactValue';
import { canonical, evaluateReal, parseExpression, type Node } from './expression';
import {
  evalPolyReal,
  polyOf,
  surdForms,
  surdLatex,
  surdOf,
  surdValue,
  trinomialOf,
  trim,
  type Surd,
} from './polynomial';
import { add, div, EngineError, frac, mul, neg, type Fraction } from './rational';

export type Sign = '+' | '-';
/** Under a value of x: 0, ‖ (a forbidden value), or nothing. */
export type Mark = '0' | '‖' | '';
export type Arrow = 'up' | 'down';

export const BAR = '‖';
export const TABLE_PREFIX = 'tableau';

/** A value of x (or a value in a cell): exact. */
export interface TablePoint {
  value: number;
  /** As shown: −\frac{1}{2}. */
  tex: string;
  /** Its final forms in the parser's syntax (`-1/2`, `-0,5`). */
  forms: readonly string[];
}

export interface SignRow {
  /** The row's id in his line: `r1`, `r2`, … and `p` for the last row. */
  id: string;
  /** As the paper writes it (LaTeX): `2x^2-5x-3`, `x-1`, `f(x)`. */
  label: string;
  /** The row's expression in the parser's syntax (a note names the row with it). */
  expr?: string | undefined;
  /** One sign per interval (n + 1 for n values of x). */
  signs: Sign[];
  /** One mark per value of x. */
  marks: Mark[];
}

export interface SignTableModel {
  kind: 'sign';
  /** The values of x in order (the ends −∞, +∞ or the domain's are not in it). */
  points: TablePoint[];
  /** The ends of the x row (LaTeX): −∞ and +∞, or the domain's. */
  ends: [string, string];
  /** The factor rows (none when the table has one row), then the last row. */
  rows: SignRow[];
}

export interface VariationTableModel {
  kind: 'variation';
  points: TablePoint[];
  ends: [string, string];
  /** The function's name: f. */
  label: string;
  /** One arrow per interval. */
  arrows: Arrow[];
  /** The value at each point of x (null: none asked, an end at ∞). */
  values: (TablePoint | null)[];
}

export interface ValuesTableModel {
  kind: 'values';
  /** The printed values of x. */
  points: TablePoint[];
  label: string;
  values: TablePoint[];
}

export type TableModel = SignTableModel | VariationTableModel | ValuesTableModel;

// ---------------------------------------------------------------------------
// Building a sign table.

export interface TableFactor {
  /** A polynomial in x, degree 0 to 2 (`2x^2-5x-3`, `x-1`, `-x+4`). */
  expr: string;
  /** In the denominator: its roots are forbidden values (‖). */
  den?: boolean;
  /** As the paper writes it (LaTeX); default: the expression. */
  label?: string;
}

export const pointOf = (s: Surd): TablePoint => ({
  value: surdValue(s),
  tex: surdLatex(s),
  forms: surdForms(s),
});

const close = (a: number, b: number): boolean =>
  Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));

const texOf = (expr: string): string =>
  expr.replace(/\*/g, '').replace(/\^(\d)/g, '^{$1}').replace(/sqrt\(([^()]*)\)/g, '\\sqrt{$1}');

/** The real roots of a polynomial of degree ≤ 2. */
function rootsOf(expr: string): Surd[] {
  const p = trim(polyOf(expr, 'x', 'sign table factor'));
  if (p.length === 1) {
    if (p[0]![0] === 0) {
      throw new EngineError(`sign table: the factor ${expr} is zero`);
    }
    return [];
  }
  if (p.length === 2) {
    return [surdOf(div(neg(p[0]!), p[1]!))];
  }
  if (p.length === 3) {
    return trinomialOf(p).roots;
  }
  throw new EngineError(`sign table: the factor ${expr} has degree ${p.length - 1}; factor it first`);
}

/** A number inside each interval (the ends at ±∞: one unit past the last value). */
function probes(points: readonly number[], lo: number, hi: number): number[] {
  if (points.length === 0) {
    return [Number.isFinite(lo) && Number.isFinite(hi) ? (lo + hi) / 2 : Number.isFinite(lo) ? lo + 1 : Number.isFinite(hi) ? hi - 1 : 0];
  }
  const out: number[] = [];
  const first = points[0]!;
  out.push(Number.isFinite(lo) ? (lo + first) / 2 : first - 1);
  for (let i = 1; i < points.length; i++) {
    out.push((points[i - 1]! + points[i]!) / 2);
  }
  const last = points[points.length - 1]!;
  out.push(Number.isFinite(hi) ? (last + hi) / 2 : last + 1);
  return out;
}

function signOf(v: number, what: string): Sign {
  if (!Number.isFinite(v) || Math.abs(v) < 1e-12) {
    throw new EngineError(`sign table: ${what} is zero inside an interval`);
  }
  return v > 0 ? '+' : '-';
}

export interface SignTableArgs {
  factors: readonly TableFactor[];
  /** The last row's label (LaTeX): `f(x)`, `\frac{2x^2-5x-3}{x-1}`. */
  label?: string;
  /** The domain's ends when not ℝ (`[0, '+inf']`): values outside are dropped. */
  on?: readonly [number | '-inf', number | '+inf'];
  /** The ends as shown (LaTeX); default −∞, +∞ or the numbers. */
  endsTex?: readonly [string, string];
}

/** The product or quotient of the factors: `(2x^2-5x-3)/(x-1)`. */
function productText(factors: readonly TableFactor[]): string {
  const g = (fs: readonly TableFactor[]) => fs.map(f => (fs.length === 1 && !/[+-]/.test(f.expr.slice(1)) ? f.expr : `(${f.expr})`)).join('');
  const num = factors.filter(f => f.den !== true);
  const den = factors.filter(f => f.den === true);
  const top = num.length === 0 ? '1' : g(num);
  return den.length === 0 ? top : `${num.length > 1 || /[+-]/.test(top.slice(1)) ? `(${top})` : top}/${den.length > 1 ? `(${g(den)})` : g(den)}`;
}

/** The engine's sign table of a product or a quotient of factors. */
export function signTableOf(args: SignTableArgs): SignTableModel {
  if (args.factors.length === 0) {
    throw new EngineError('sign table: no factor');
  }
  const lo = args.on && args.on[0] !== '-inf' ? args.on[0] : -Infinity;
  const hi = args.on && args.on[1] !== '+inf' ? args.on[1] : Infinity;
  const polys = args.factors.map(f => trim(polyOf(f.expr, 'x', 'sign table factor')));
  // Every root, once, sorted, inside the domain (ends excluded).
  const all: { s: Surd; factor: number }[] = [];
  args.factors.forEach((f, i) => rootsOf(f.expr).forEach(s => all.push({ s, factor: i })));
  const points: Surd[] = [];
  for (const { s } of all) {
    const v = surdValue(s);
    if (v > lo && v < hi && !points.some(p => close(surdValue(p), v))) {
      points.push(s);
    }
  }
  points.sort((a, b) => surdValue(a) - surdValue(b));
  const xs = points.map(surdValue);
  const inside = probes(xs, lo, hi);
  const factorRows: SignRow[] = args.factors.map((f, i) => ({
    id: `r${i + 1}`,
    label: f.label ?? texOf(f.expr),
    expr: f.expr,
    signs: inside.map(x => signOf(evalPolyReal(polys[i]!, x), f.expr)),
    marks: xs.map(x => (Math.abs(evalPolyReal(polys[i]!, x)) < 1e-9 ? '0' : '')),
  }));
  const forbidden = xs.map(x =>
    args.factors.some((f, i) => f.den === true && Math.abs(evalPolyReal(polys[i]!, x)) < 1e-9),
  );
  const last: SignRow = {
    id: 'p',
    label: args.label ?? 'f(x)',
    expr: productText(args.factors),
    signs: inside.map((_, k) =>
      factorRows.reduce<Sign>((acc, r) => (r.signs[k] === '-' ? (acc === '+' ? '-' : '+') : acc), '+'),
    ),
    marks: xs.map((_, k) => (forbidden[k] ? BAR : factorRows.some(r => r.marks[k] === '0') ? '0' : '')),
  };
  const endTex = (e: number | string, side: 0 | 1): string =>
    args.endsTex?.[side] ?? (e === '-inf' || e === -Infinity ? '-\\infty' : e === '+inf' || e === Infinity ? '+\\infty' : String(e));
  return {
    kind: 'sign',
    points: points.map(pointOf),
    ends: [endTex(args.on?.[0] ?? '-inf', 0), endTex(args.on?.[1] ?? '+inf', 1)],
    rows: args.factors.length === 1 ? [{ ...last, label: args.label ?? factorRows[0]!.label }] : [...factorRows, last],
  };
}

// ---------------------------------------------------------------------------
// A values table, a variation table.

function pointOfText(text: string, what: string): TablePoint {
  const p = parseExpression(text.replace(/−/g, '-'), { variables: [] });
  if (!p.ok) {
    throw new EngineError(`${what}: ${text} does not read`);
  }
  let v = Number.NaN;
  try {
    v = evaluateReal(p.ast);
  } catch {
    v = Number.NaN;
  }
  if (!Number.isFinite(v)) {
    throw new EngineError(`${what}: ${text} is not a number`);
  }
  return { value: v, tex: texOf(text), forms: [text] };
}

/** f at each printed x, exact when f is a polynomial (else its exact text must be given). */
export function valuesTableOf(expr: string, xs: readonly string[], label = 'f(x)'): ValuesTableModel {
  const p = parseExpression(expr, { variables: ['x'] });
  if (!p.ok) {
    throw new EngineError(`values table: ${expr} does not read`);
  }
  const poly = (() => {
    try {
      return polyOf(expr);
    } catch {
      return null;
    }
  })();
  const points = xs.map(x => pointOfText(x, 'values table x'));
  const values = points.map((pt, i) => {
    const q = parseExpression(xs[i]!, { variables: [] });
    if (poly && q.ok) {
      // Exact: the polynomial at a rational x.
      const r = exactAt(poly, q.ast);
      if (r) {
        return pointOf(surdOf(r));
      }
    }
    const v = evaluateReal(p.ast, { x: pt.value });
    if (!Number.isFinite(v)) {
      throw new EngineError(`values table: ${expr} is not defined at ${xs[i]}`);
    }
    return { value: v, tex: String(v).replace('.', ','), forms: [String(v).replace('.', ',')] };
  });
  return { kind: 'values', points, label, values };
}

function exactAt(poly: readonly Fraction[], x: Node): Fraction | null {
  const v = exactValue(x);
  if (!v) {
    return null;
  }
  let out: Fraction = frac(0);
  for (let i = poly.length - 1; i >= 0; i--) {
    out = add(mul(out, v), poly[i]!);
  }
  return out;
}

/**
 * A variation table from the content's points of x (where f′ changes sign,
 * or the domain's ends) and f: each arrow by comparing f inside the interval
 * (sampled: monotony is the content's claim, checked at 16 points), each
 * value exact when given (`values`, checked against f).
 */
export function variationTableOf(args: {
  expr: string;
  label?: string;
  points: readonly string[];
  values?: readonly (string | null)[];
  on?: readonly [number | '-inf', number | '+inf'];
  endsTex?: readonly [string, string];
}): VariationTableModel {
  const p = parseExpression(args.expr, { variables: ['x'] });
  if (!p.ok) {
    throw new EngineError(`variation table: ${args.expr} does not read`);
  }
  const f = (x: number) => evaluateReal(p.ast, { x });
  const points = args.points.map(x => pointOfText(x, 'variation table x'));
  const lo = args.on && args.on[0] !== '-inf' ? args.on[0] : -Infinity;
  const hi = args.on && args.on[1] !== '+inf' ? args.on[1] : Infinity;
  const cuts = [lo, ...points.map(q => q.value), hi];
  const arrows: Arrow[] = [];
  for (let i = 0; i + 1 < cuts.length; i++) {
    const a = Number.isFinite(cuts[i]!) ? cuts[i]! : cuts[i + 1]! - 20;
    const b = Number.isFinite(cuts[i + 1]!) ? cuts[i + 1]! : cuts[i]! + 20;
    const samples = Array.from({ length: 17 }, (_, k) => a + ((b - a) * (k + 0.5)) / 17);
    const ys = samples.map(f);
    const up = ys.every((y, k) => k === 0 || y > ys[k - 1]!);
    const down = ys.every((y, k) => k === 0 || y < ys[k - 1]!);
    if (!up && !down) {
      throw new EngineError(`variation table: f is not monotone between the points ${i} and ${i + 1}`);
    }
    arrows.push(up ? 'up' : 'down');
  }
  const values = points.map((pt, i) => {
    const t = args.values?.[i];
    if (t === undefined || t === null) {
      return null;
    }
    const v = pointOfText(t, 'variation table value');
    if (!close(v.value, f(pt.value))) {
      throw new EngineError(`variation table: f(${args.points[i]}) is not ${t}`);
    }
    return v;
  });
  return {
    kind: 'variation',
    points,
    ends: [args.endsTex?.[0] ?? '-\\infty', args.endsTex?.[1] ?? '+\\infty'],
    label: args.label ?? 'f',
    arrows,
    values,
  };
}

// ---------------------------------------------------------------------------
// His table as one line, and back.

/** His table as he filled it: the x row's texts, then each row's cells. */
export interface FilledTable {
  /** The values of x as he typed them, in his order. */
  xs: string[];
  /** By row id: the cells, interval and value cells alternating (sign: s0 m1 s1 …). */
  rows: Record<string, string[]>;
}

const EMPTY = '.';

/** `tableau x: -1/2;1;3 | r1: + 0 - . - 0 + | p: - 0 + ‖ - 0 +` */
export function encodeTable(t: FilledTable): string {
  const parts = [`x: ${t.xs.join(';')}`];
  for (const [id, cells] of Object.entries(t.rows)) {
    parts.push(`${id}: ${cells.map(c => (c === '' ? EMPTY : c.replace(/\s+/g, ''))).join(' ')}`);
  }
  return `${TABLE_PREFIX} ${parts.join(' | ')}`;
}

export const isTableLine = (raw: string): boolean => raw.trim().startsWith(TABLE_PREFIX);

export function decodeTable(raw: string): FilledTable | null {
  const t = raw.trim();
  if (!t.startsWith(TABLE_PREFIX)) {
    return null;
  }
  const parts = t.slice(TABLE_PREFIX.length).split('|').map(s => s.trim());
  const out: FilledTable = { xs: [], rows: {} };
  for (const part of parts) {
    const m = /^([A-Za-z0-9]+)\s*:\s*(.*)$/.exec(part);
    if (!m) {
      return null;
    }
    const id = m[1]!;
    const body = m[2]!.trim();
    if (id === 'x') {
      out.xs = body === '' ? [] : body.split(';').map(s => s.trim());
    } else {
      out.rows[id] = body === '' ? [] : body.split(/\s+/).map(c => (c === EMPTY ? '' : c));
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Judging his table, row by row.

export type TableCode =
  | 'table_x_missing'
  | 'table_x_extra'
  | 'table_x_order'
  | 'table_zero'
  | 'table_bar'
  | 'table_sign'
  | 'table_sign_reversed'
  | 'table_rule'
  | 'table_arrow'
  | 'table_value';

export type RowVerdict =
  | { ok: true }
  /** `cells`: the indexes of his cells that are off (x row: the values missing or extra). */
  | { ok: false; code: TableCode; cells: number[] };

export type TableJudgement =
  | { kind: 'unreadable' }
  /** Every row he filled is right; `done`: the whole table is. */
  | { kind: 'right'; done: boolean; rows: number }
  /** The first row that is off (`row`: `x` or a row id). */
  | { kind: 'wrong'; row: string; code: TableCode; cells: number[] };

function numberOf(text: string): { value: number; key: string } | null {
  const t = text.replace(/−/g, '-').replace(/√\(/g, 'sqrt(').replace(/√([0-9]+)/g, 'sqrt($1)');
  const p = parseExpression(t, { variables: [] });
  if (!p.ok) {
    return null;
  }
  try {
    const value = evaluateReal(p.ast);
    return Number.isFinite(value) ? { value, key: canonical(p.ast) } : null;
  } catch {
    return null;
  }
}

/** The x row: the same values (exact), in increasing order. */
export function judgeXRow(points: readonly TablePoint[], xs: readonly string[]): RowVerdict {
  const read = xs.map(numberOf);
  if (read.some(r => r === null)) {
    return { ok: false, code: 'table_x_extra', cells: read.flatMap((r, i) => (r === null ? [i] : [])) };
  }
  const vals = read.map(r => r!.value);
  const extra = vals.flatMap((v, i) => (points.some(p => close(p.value, v)) ? [] : [i]));
  if (extra.length > 0) {
    return { ok: false, code: 'table_x_extra', cells: extra };
  }
  const missing = points.flatMap((p, i) => (vals.some(v => close(v, p.value)) ? [] : [i]));
  if (missing.length > 0 || vals.length !== points.length) {
    return { ok: false, code: 'table_x_missing', cells: missing };
  }
  const out = vals.flatMap((v, i) => (i > 0 && v <= vals[i - 1]! ? [i] : []));
  if (out.length > 0) {
    return { ok: false, code: 'table_x_order', cells: out };
  }
  return { ok: true };
}

/** A sign row: s0 m1 s1 … mn sn. */
export function judgeSignRow(model: SignTableModel, rowId: string, cells: readonly string[]): RowVerdict {
  const row = model.rows.find(r => r.id === rowId);
  if (!row) {
    return { ok: false, code: 'table_sign', cells: [] };
  }
  const want: string[] = [];
  row.signs.forEach((s, i) => {
    want.push(s);
    if (i < row.marks.length) {
      want.push(row.marks[i]!);
    }
  });
  const got = [...cells];
  while (got.length < want.length) got.push('');
  const norm = (c: string) => (c === '||' || c === '|' ? BAR : c === '−' ? '-' : c);
  const bad = want.flatMap((w, i) => (norm(got[i]!) === w ? [] : [i]));
  if (bad.length === 0 && got.length === want.length) {
    return { ok: true };
  }
  const markBad = bad.filter(i => i % 2 === 1);
  const signBad = bad.filter(i => i % 2 === 0);
  const isLast = rowId === 'p';
  if (markBad.length > 0) {
    // 0 where ‖ is wanted (or back): the forbidden value.
    const bar = markBad.some(i => want[i] === BAR || norm(got[i]!) === BAR);
    return { ok: false, code: bar ? 'table_bar' : 'table_zero', cells: bad };
  }
  const allReversed = signBad.length === row.signs.length;
  if (isLast && model.rows.length > 1) {
    return { ok: false, code: 'table_rule', cells: bad };
  }
  return { ok: false, code: allReversed ? 'table_sign_reversed' : 'table_sign', cells: bad };
}

/** A variation row: a0 v1 a1 … (arrows ↗ ↘ or up/down, values typed). */
function judgeVariationRow(model: VariationTableModel, cells: readonly string[]): RowVerdict {
  const bad: number[] = [];
  let code: TableCode = 'table_arrow';
  model.arrows.forEach((a, i) => {
    const c = cells[2 * i] ?? '';
    const got = c === '↗' || c === 'up' ? 'up' : c === '↘' || c === 'down' ? 'down' : null;
    if (got !== a) bad.push(2 * i);
    const v = model.values[i];
    if (i < model.points.length) {
      const cell = cells[2 * i + 1] ?? '';
      if (v) {
        const n = numberOf(cell);
        if (!n || !close(n.value, v.value)) {
          bad.push(2 * i + 1);
          if (bad.length === 1) code = 'table_value';
        }
      }
    }
  });
  return bad.length === 0 ? { ok: true } : { ok: false, code, cells: bad };
}

function judgeValuesRow(model: ValuesTableModel, cells: readonly string[]): RowVerdict {
  const bad = model.values.flatMap((v, i) => {
    const n = numberOf(cells[i] ?? '');
    return n && close(n.value, v.value) ? [] : [i];
  });
  return bad.length === 0 ? { ok: true } : { ok: false, code: 'table_value', cells: bad };
}

/** The rows of a table, in the order they are filled (x first when he types it). */
export function rowOrder(model: TableModel, typedX: boolean): string[] {
  const rows = model.kind === 'sign' ? model.rows.map(r => r.id) : ['f'];
  return typedX ? ['x', ...rows] : rows;
}

/**
 * His table against the engine's: each row he filled, in order, until the
 * first that is off. A row he has not filled yet stops the reading (`done`
 * false). A table that does not decode is unreadable.
 */
export function judgeTable(model: TableModel, typedX: boolean, raw: string): TableJudgement {
  const t = decodeTable(raw);
  if (!t) {
    return { kind: 'unreadable' };
  }
  const order = rowOrder(model, typedX);
  let n = 0;
  for (const id of order) {
    if (id === 'x') {
      if (t.xs.length === 0) break;
      const v = judgeXRow(model.points, t.xs);
      if (!v.ok) return { kind: 'wrong', row: 'x', code: v.code, cells: v.cells };
    } else {
      const cells = t.rows[id];
      if (!cells || cells.length === 0) break;
      const v =
        model.kind === 'sign'
          ? judgeSignRow(model, id, cells)
          : model.kind === 'variation'
          ? judgeVariationRow(model, cells)
          : judgeValuesRow(model, cells);
      if (!v.ok) return { kind: 'wrong', row: id, code: v.code, cells: v.cells };
    }
    n++;
  }
  return { kind: 'right', done: n === order.length, rows: n };
}

/** The engine's table as his line would be (for «show me» and tests). */
export function tableAnswer(model: TableModel): FilledTable {
  const xs = model.points.map(p => p.forms[0]!);
  if (model.kind === 'sign') {
    const rows: Record<string, string[]> = {};
    for (const r of model.rows) {
      const cells: string[] = [];
      r.signs.forEach((s, i) => {
        cells.push(s);
        if (i < r.marks.length) cells.push(r.marks[i]!);
      });
      rows[r.id] = cells;
    }
    return { xs, rows };
  }
  if (model.kind === 'variation') {
    const cells: string[] = [];
    model.arrows.forEach((a, i) => {
      cells.push(a === 'up' ? '↗' : '↘');
      if (i < model.points.length) cells.push(model.values[i]?.forms[0] ?? '');
    });
    return { xs, rows: { f: cells } };
  }
  return { xs, rows: { f: model.values.map(v => v.forms[0]!) } };
}

/** His line drawn as a table (LaTeX array), for his page. Null when it does not decode. */
export function tableLatex(raw: string): string | null {
  const t = decodeTable(raw);
  if (!t) {
    return null;
  }
  const tex = (c: string) => (c === '' ? '' : c === BAR ? '\\|' : c === '↗' ? '\\nearrow' : c === '↘' ? '\\searrow' : texOf(c.replace(/−/g, '-')));
  const n = t.xs.length;
  const lines = [`x & ${['-\\infty', ...t.xs.map(tex), '+\\infty'].join(' & & ')}`];
  for (const cells of Object.values(t.rows)) {
    const padded = [...cells];
    while (padded.length < 2 * n + 1) padded.push('');
    lines.push(`& ${padded.map(tex).join(' & ')} &`);
  }
  return `\\begin{array}{c|${'c'.repeat(2 * n + 3)}} ${lines.join(' \\\\ \\hline ')} \\end{array}`;
}
