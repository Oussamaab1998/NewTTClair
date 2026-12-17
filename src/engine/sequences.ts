/**
 * Sequences engine (pack E, docs/content/E_PACK_PLAN.md section 1): a
 * system of named sequences as content writes them, their terms (exact when
 * they are fractions or composed radicals, floats far along), and the probes
 * the templates and the line judges use: nature, monotony, the step of an
 * induction, the limit, the fixed points.
 *
 * Definitions (all in the safe parser's syntax; nothing is evaluated by the
 * language):
 * - `{ u0, f }`: a recurrence uₙ₊₁ = f(uₙ) with f in x (and n when it moves
 *   with n: uₙ₊₁ = e^(−n) uₙ), its first term at `start` (default 0);
 * - `{ expr }`: an explicit formula in n, from `start`;
 * - `{ of, base }`: vₙ = g(uₙ, n), g in x (x is the term of `base`, default u);
 * - `{ sum, from }`: Sₙ = Σ from `from` (default the start of the summed
 *   sequence) to n.
 *
 * The probes are numeric evidence along the sequence; a template refuses a
 * content claim that fails them, and a line judge uses the same functions.
 */
import {
  evaluateExact,
  evaluateReal,
  parseExpression,
  PLACEHOLDERS,
  toString,
  type Node,
} from './expression';
import { EngineError, equals, sub, div, type Fraction } from './rational';
import { quad } from './integral';
import { inInterval, type Interval } from './relation';

export type SequenceDef =
  | { kind: 'recurrent'; f: Node; u0: Node; start: number; usesN: boolean }
  | { kind: 'explicit'; expr: Node; start: number }
  /**
   * vₙ = g(uₙ, n). Pack E2 (E2.6): `params`, the paper's free letters
   * («Vₙ = Uₙ + c»): such a sequence has no numbers, only its reading in x.
   */
  | { kind: 'of'; g: Node; base: string; usesN: boolean; params?: readonly string[] }
  /**
   * Sₙ = sum of the terms of `of` from `from` to n (pack E). Pack E2 (E2.2):
   * or the sum over k of an expression of terms (`body`: «U(k)*U(k+1)», its
   * terms held aside as placeholder letters), and up to n − 1 (`upTo` −1).
   */
  | { kind: 'sum'; of: string; from: number | null; upTo: 0 | -1; body?: SumBody }
  /**
   * Pack D: Iₙ = ∫ from a to b of f(x, n) dx, its terms by quadrature
   * (src/engine/integral.ts), exact where content gave a closed form the
   * engine confirmed (`exact`: index → AST).
   */
  | {
      kind: 'integral';
      f: Node;
      a: Node;
      b: Node;
      v: string;
      start: number;
      exact: Readonly<Record<number, Node>>;
    };

/** Pack E2 (E2.6): the letters a definition may leave free («Vₙ = Uₙ + c»). */
export const SEQUENCE_PARAMS = ['c', 'm', 'p', 'k'] as const;

/** The summand of a sum over k: an expression in k and in terms held aside. */
export interface SumBody {
  ast: Node;
  /** Each placeholder letter of `ast`: the sequence and its index in k. */
  refs: readonly { v: string; name: string; index: Node }[];
}

export interface SequenceSystem {
  defs: Readonly<Record<string, SequenceDef>>;
  /** Float terms already computed, by name (index from 0; NaN before the start). */
  cache: Map<string, number[]>;
}

/**
 * The names a sequence may have. Pack E: u, v, w, S (and pack D's integrals
 * I, J, K). Pack E2 (docs/content/PACK_E2F2_PLAN.md, E2.1): the paper's own
 * letters a, b, c, d, A, B, T and the capitals U, V, W of 2ème. A step reads
 * as terms only the names its content declares, so «a(b + c)» stays a product
 * on every other line; these letters are already pad keys, and «a(n)» comes
 * back from the editor as the same text.
 */
export const SEQUENCE_NAMES = [
  'u',
  'v',
  'w',
  'S',
  'I',
  'J',
  'K',
  'a',
  'b',
  'c',
  'd',
  'A',
  'B',
  'T',
  'U',
  'V',
  'W',
] as const;

const parseIn = (text: unknown, vars: string[], what: string): Node => {
  if (typeof text === 'number' && Number.isFinite(text)) {
    text = String(text);
  }
  if (typeof text !== 'string') {
    throw new EngineError(`${what} must be an expression`);
  }
  const p = parseExpression(text, { variables: vars, maxLength: 400 });
  if (!p.ok) {
    throw new EngineError(`${what}: ${text} does not read (${p.error.code})`);
  }
  return p.ast;
};

const usesVar = (n: Node, v: string): boolean => {
  switch (n.type) {
    case 'var':
      return n.name === v;
    case 'unary':
    case 'call':
      return usesVar(n.arg, v);
    case 'binary':
      return usesVar(n.left, v) || usesVar(n.right, v);
    default:
      return false;
  }
};

const wholeArg = (v: unknown, what: string, fallback: number): number => {
  if (v === undefined) {
    return fallback;
  }
  if (typeof v !== 'number' || !Number.isInteger(v) || v < 0 || v > 20) {
    throw new EngineError(`${what} must be a whole number from 0 to 20`);
  }
  return v;
};

/**
 * Reads content's definitions: `{ "u": { "u0": "3", "f": "(x+4)/(x+1)" },
 * "v": { "of": "(x-2)/(x+2)" }, "S": { "sum": "v" } }`.
 */
export function makeSystem(raw: unknown): SequenceSystem {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new EngineError('sequences must be an object of named sequences');
  }
  const defs: Record<string, SequenceDef> = {};
  const entries = Object.entries(raw as Record<string, unknown>);
  if (entries.length === 0) {
    throw new EngineError('sequences names no sequence');
  }
  for (const [name, d] of entries) {
    if (!(SEQUENCE_NAMES as readonly string[]).includes(name)) {
      throw new EngineError(
        `sequence ${name}: a sequence is named ${SEQUENCE_NAMES.join(', ')}`,
      );
    }
    const o = (d ?? {}) as Record<string, unknown>;
    const what = `sequence ${name}`;
    if (o.f !== undefined) {
      const f = parseIn(o.f, ['x', 'n'], `${what}.f`);
      defs[name] = {
        kind: 'recurrent',
        f,
        u0: parseIn(o.u0, [], `${what}.u0`),
        start: wholeArg(o.start, `${what}.start`, 0),
        usesN: usesVar(f, 'n'),
      };
    } else if (o.expr !== undefined) {
      defs[name] = {
        kind: 'explicit',
        expr: parseIn(o.expr, ['n'], `${what}.expr`),
        start: wholeArg(o.start, `${what}.start`, 0),
      };
    } else if (o.of !== undefined) {
      const params = o.params ?? [];
      if (
        !Array.isArray(params) ||
        !params.every(p => typeof p === 'string' && (SEQUENCE_PARAMS as readonly string[]).includes(p))
      ) {
        throw new EngineError(`${what}.params are letters among ${SEQUENCE_PARAMS.join(' ')}`);
      }
      const g = parseIn(o.of, ['x', 'n', ...(params as string[])], `${what}.of`);
      const base = o.base ?? 'u';
      if (typeof base !== 'string') {
        throw new EngineError(`${what}.base must be a sequence name`);
      }
      defs[name] = {
        kind: 'of',
        g,
        base,
        usesN: usesVar(g, 'n'),
        ...(params.length > 0 && { params: params as string[] }),
      };
    } else if (o.integral !== undefined) {
      // Pack D: { integral: "x^n/(1+x)", from: 0, to: 1, exact?: { "0": "ln(2)" } }.
      const v = o.variable ?? 'x';
      if (v !== 'x' && v !== 't') {
        throw new EngineError(`${what}.variable must be x or t`);
      }
      const start = wholeArg(o.start, `${what}.start`, 0);
      const def = {
        kind: 'integral' as const,
        f: parseIn(o.integral, [v, 'n'], `${what}.integral`),
        a: parseIn(o.from, ['n'], `${what}.from`),
        b: parseIn(o.to, ['n'], `${what}.to`),
        v,
        start,
        exact: {} as Record<number, Node>,
      };
      const ex = (o.exact ?? {}) as Record<string, unknown>;
      for (const [k, text] of Object.entries(ex)) {
        const i = Number(k);
        if (!Number.isInteger(i) || i < start || i > 12) {
          throw new EngineError(`${what}.exact: ${k} is not an index from the start to 12`);
        }
        const ast = parseIn(text, [], `${what}.exact.${k}`);
        const want = integralTerm(def, i);
        const got = evaluateReal(ast);
        if (!(Math.abs(got - want) <= 1e-9 * Math.max(1, Math.abs(want)))) {
          throw new EngineError(`${what}.exact.${k}: ${String(text)} is ${got}, the integral is ${want}`);
        }
        def.exact[i] = ast;
      }
      defs[name] = def;
    } else if (o.sum !== undefined) {
      if (typeof o.sum !== 'string') {
        throw new EngineError(`${what}.sum must be a sequence name or an expression of terms in k`);
      }
      const to = o.to ?? 'n';
      if (to !== 'n' && to !== 'n-1') {
        throw new EngineError(`${what}.to is n or n-1`);
      }
      const upTo = to === 'n' ? 0 : -1;
      const from = o.from === undefined ? null : wholeArg(o.from, `${what}.from`, 0);
      if ((SEQUENCE_NAMES as readonly string[]).includes(o.sum.trim())) {
        defs[name] = { kind: 'sum', of: o.sum.trim(), from, upTo };
      } else {
        // Pack E2: { "sum": "U(k)*U(k+1)", "from": 0, "to": "n" }.
        if (from === null) {
          throw new EngineError(`${what}: a sum over k needs from (its first k)`);
        }
        defs[name] = { kind: 'sum', of: '', from, upTo, body: sumBody(o.sum, `${what}.sum`) };
      }
    } else {
      throw new EngineError(`${what} needs f and u0, expr, of, sum, or integral`);
    }
  }
  const sys: SequenceSystem = { defs, cache: new Map() };
  for (const [name, d] of Object.entries(defs)) {
    if (d.kind === 'of' && !defs[d.base]) {
      throw new EngineError(`sequence ${name}: ${d.base} is not defined`);
    }
    if (d.kind === 'sum' && !d.body && !defs[d.of]) {
      throw new EngineError(`sequence ${name}: ${d.of} is not defined`);
    }
    for (const r of d.kind === 'sum' && d.body ? d.body.refs : []) {
      if (!defs[r.name] || r.name === name) {
        throw new EngineError(`sequence ${name}: its sum writes ${r.name}, which is not another sequence`);
      }
    }
    if (d.kind === 'of' && defs[d.base]?.kind === 'of') {
      throw new EngineError(`sequence ${name}: define it from a recurrent or explicit sequence`);
    }
    if (d.kind === 'recurrent' && !Number.isFinite(evaluateReal(d.u0))) {
      throw new EngineError(`sequence ${name}: its first term is not a number`);
    }
  }
  return sys;
}

/** The first index of a sequence. */
export function startOf(sys: SequenceSystem, name: string): number {
  const d = defOf(sys, name);
  switch (d.kind) {
    case 'recurrent':
    case 'explicit':
    case 'integral':
      return d.start;
    case 'of':
      return startOf(sys, d.base);
    case 'sum':
      // The first n whose sum has a term: k runs from `from` to n + upTo.
      return (d.from ?? startOf(sys, d.of)) - d.upTo;
  }
}

/**
 * Pack E2: the summand of a sum over k read once: each term `U(k+1)` of a
 * sequence name (not after a letter) held aside as a placeholder letter.
 */
function sumBody(text: string, what: string): SumBody {
  const refs: { v: string; name: string; index: Node }[] = [];
  const names = SEQUENCE_NAMES.join('');
  const held = text.replace(
    new RegExp(`(?<![A-Za-z])([${names}])\\(([^()]*)\\)`, 'g'),
    (_m, name: string, index: string) => {
      const v = PLACEHOLDERS[refs.length];
      if (v === undefined) {
        throw new EngineError(`${what}: too many terms`);
      }
      refs.push({ v, name, index: parseIn(index, ['k'], `${what} index`) });
      return `(${v})`;
    },
  );
  if (refs.length === 0) {
    throw new EngineError(`${what}: ${text} writes no term (a sequence name, or U(k))`);
  }
  return { ast: parseIn(held, ['k', ...refs.map(r => r.v)], what), refs };
}

/** The k-th term of a sum's summand, as a float. */
function summandValue(sys: SequenceSystem, d: Extract<SequenceDef, { kind: 'sum' }>, k: number): number {
  if (!d.body) {
    return termValue(sys, d.of, k);
  }
  const vals: Record<string, number> = { k };
  for (const r of d.body.refs) {
    const i = evaluateReal(r.index, { k });
    vals[r.v] = Number.isInteger(i) && i >= startOf(sys, r.name) ? termValue(sys, r.name, i) : NaN;
  }
  return evaluateReal(d.body.ast, vals);
}

/** The k-th term of a sum's summand, exact, or null. */
function summandAst(sys: SequenceSystem, d: Extract<SequenceDef, { kind: 'sum' }>, k: number): Node | null {
  if (!d.body) {
    return termAst(sys, d.of, k);
  }
  const put: Record<string, Node> = { k: numNode(k) };
  for (const r of d.body.refs) {
    const i = evaluateReal(r.index, { k });
    const t = Number.isInteger(i) ? termAst(sys, r.name, i) : null;
    if (!t) {
      return null;
    }
    put[r.v] = t;
  }
  return SIMPLE(substitute(d.body.ast, put));
}

function defOf(sys: SequenceSystem, name: string): SequenceDef {
  const d = sys.defs[name];
  if (!d) {
    throw new EngineError(`no sequence named ${name}`);
  }
  return d;
}

// ---------------------------------------------------------------------------
// Substitution and exact terms.

/** The AST with variables replaced (x → an AST, n → a whole number). */
export function substitute(
  node: Node,
  values: Readonly<Record<string, Node>>,
): Node {
  switch (node.type) {
    case 'var':
      return values[node.name] ?? node;
    case 'unary':
      return { ...node, arg: substitute(node.arg, values) };
    case 'call':
      return { ...node, arg: substitute(node.arg, values) };
    case 'binary':
      return {
        ...node,
        left: substitute(node.left, values),
        right: substitute(node.right, values),
      };
    default:
      return node;
  }
}

const numNode = (k: number): Node =>
  k < 0
    ? { type: 'unary', op: '-', arg: { type: 'num', value: -k, text: String(-k) } }
    : { type: 'num', value: k, text: String(k) };

const fracNode = (q: Fraction): Node => {
  const top = numNode(q[0]);
  return q[1] === 1
    ? top
    : { type: 'binary', op: '/', left: top, right: numNode(q[1]) };
};

/** A term's exact AST: its fraction when it is one, else the composed expression. */
const SIMPLE = (n: Node): Node => {
  const q = evaluateExact(n);
  return q && Math.abs(q[0]) < 1e12 && q[1] < 1e12 ? fracNode(q) : n;
};

/**
 * The exact AST of the term of index k (`u₂ = f(f(u₀))`, composed and kept
 * a fraction where it is one), or null past index 12 or when it would be
 * too long to read (a radical composed many times).
 */
export function termAst(sys: SequenceSystem, name: string, k: number): Node | null {
  const d = defOf(sys, name);
  // A formula in n is put in at once (U₂₀, a₂₆); a recurrence or a sum is
  // composed term by term, so it stops early.
  const far =
    d.kind === 'explicit' ||
    d.kind === 'integral' ||
    (d.kind === 'of' && defOf(sys, d.base).kind === 'explicit');
  if (!Number.isInteger(k) || k < 0 || k > (far ? FAR_INDEX : 12)) {
    return null;
  }
  const start = startOf(sys, name);
  if (k < start) {
    return null;
  }
  let out: Node | null;
  switch (d.kind) {
    case 'explicit':
      out = SIMPLE(substitute(d.expr, { n: numNode(k) }));
      break;
    case 'integral': {
      // Its closed form when content gave one, else the quadrature's float.
      const v = termValue(sys, name, k);
      out = d.exact[k] ?? (Number.isFinite(v) ? floatNode(v) : null);
      break;
    }
    case 'recurrent': {
      let t = SIMPLE(d.u0);
      for (let i = start; i < k; i++) {
        t = SIMPLE(substitute(d.f, { x: t, n: numNode(i) }));
      }
      out = t;
      break;
    }
    case 'of': {
      if (d.params) {
        return null;
      }
      const b = termAst(sys, d.base, k);
      out = b && SIMPLE(substitute(d.g, { x: b, n: numNode(k) }));
      break;
    }
    case 'sum': {
      let acc: Node | null = null;
      for (let i = start; i <= k; i++) {
        const t = summandAst(sys, d, i + d.upTo);
        if (!t) {
          return null;
        }
        acc = acc ? SIMPLE({ type: 'binary', op: '+', left: acc, right: t }) : t;
      }
      out = acc;
      break;
    }
  }
  return out && toString(out).length <= 300 ? out : null;
}

/** A float as a number node (17 significant digits, never an exponent). */
function floatNode(v: number): Node {
  const text = Math.abs(v).toFixed(18).replace(/0+$/, '').replace(/\.$/, '');
  const num: Node = { type: 'num', value: Math.abs(v), text };
  return v < 0 ? { type: 'unary', op: '-', arg: num } : num;
}

/** Iₖ by quadrature (pack D), NaN where the integral has no value. */
function integralTerm(d: Extract<SequenceDef, { kind: 'integral' }>, k: number): number {
  const a = evaluateReal(d.a, { n: k });
  const b = evaluateReal(d.b, { n: k });
  return quad(
    x => {
      try {
        const y = evaluateReal(d.f, { [d.v]: x, n: k });
        return Number.isFinite(y) ? y : NaN;
      } catch {
        return NaN;
      }
    },
    a,
    b,
    // Far terms only feed the lim probes: 1e-10 is plenty there, and Simpson
    // at 1e-14 on a peak of width 1/n (x(ln x)ⁿ, n = 2¹⁴) runs out of budget.
    k > 200 ? 1e-10 : 1e-14,
  );
}

/** The last index of an exact term of a formula in n. */
export const FAR_INDEX = 60;

/** The exact text of a term (`23/11`, `sqrt(3*sqrt(7)+4)`), parser-readable, or null. */
export function termText(sys: SequenceSystem, name: string, k: number): string | null {
  const a = termAst(sys, name, k);
  return a ? toString(a) : null;
}

/** The term as a fraction, when it is one. */
export function termExact(sys: SequenceSystem, name: string, k: number): Fraction | null {
  const a = termAst(sys, name, k);
  return a ? evaluateExact(a) : null;
}

// ---------------------------------------------------------------------------
// Float terms.

const MAX_INDEX = 20000;

/** The float terms of a sequence up to index `upTo` (NaN before its start). */
export function terms(sys: SequenceSystem, name: string, upTo: number): readonly number[] {
  if (upTo > MAX_INDEX) {
    throw new EngineError(`terms past ${MAX_INDEX} are not computed`);
  }
  const have = sys.cache.get(name);
  if (have && have.length > upTo) {
    return have;
  }
  const d = defOf(sys, name);
  const start = startOf(sys, name);
  const out: number[] = have ? [...have] : [];
  const size =
    d.kind === 'integral'
      ? upTo + 1
      : Math.max(upTo + 1, Math.min(MAX_INDEX + 1, 2 * out.length));
  switch (d.kind) {
    case 'integral':
      for (let k = out.length; k < size; k++) {
        out.push(k < start ? NaN : integralTerm(d, k));
      }
      break;
    case 'explicit':
      for (let k = out.length; k < size; k++) {
        out.push(k < start ? NaN : evaluateReal(d.expr, { n: k }));
      }
      break;
    case 'recurrent': {
      if (out.length <= start) {
        while (out.length < start) {
          out.push(NaN);
        }
        out.push(evaluateReal(d.u0));
      }
      for (let k = out.length; k < size; k++) {
        out.push(evaluateReal(d.f, { x: out[k - 1]!, n: k - 1 }));
      }
      break;
    }
    case 'of': {
      const b = terms(sys, d.base, size - 1);
      for (let k = out.length; k < size; k++) {
        // A free letter (pack E2): no number.
        out.push(d.params ? NaN : evaluateReal(d.g, { x: b[k]!, n: k }));
      }
      break;
    }
    case 'sum': {
      const t = d.body ? null : terms(sys, d.of, size - 1);
      for (let k = out.length; k < size; k++) {
        out.push(
          k < start
            ? NaN
            : (k === start ? 0 : out[k - 1]!) + (t ? t[k + d.upTo]! : summandValue(sys, d, k + d.upTo)),
        );
      }
      break;
    }
  }
  sys.cache.set(name, out);
  return out;
}

/** The float term of index k. */
export function termValue(sys: SequenceSystem, name: string, k: number): number {
  const d = defOf(sys, name);
  if (d.kind === 'integral' && k > 200) {
    // Far terms of an integral sequence one by one (the probes along n = 2⁵ … 2¹⁴).
    const key = `${name}#far`;
    let far = FAR.get(sys);
    if (!far) {
      far = new Map();
      FAR.set(sys, far);
    }
    const id = `${key}${k}`;
    let v = far.get(id);
    if (v === undefined) {
      v = k < startOf(sys, name) ? NaN : integralTerm(d, k);
      far.set(id, v);
    }
    return v;
  }
  return terms(sys, name, k)[k]!;
}

/** The far terms of integral sequences, by system. */
const FAR = new WeakMap<SequenceSystem, Map<string, number>>();

// ---------------------------------------------------------------------------
// Probes.

export type Nature =
  | { kind: 'arithmetic'; r: number; exact: Fraction | null }
  | { kind: 'geometric'; q: number; exact: Fraction | null }
  | { kind: 'constant'; value: number }
  | { kind: 'neither' };

const close = (a: number, b: number, tol = 1e-9): boolean =>
  Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));

/**
 * Arithmetic (one difference), geometric (one quotient, no zero term) or
 * neither, on the first `count` terms; exact on fractions.
 */
export function natureOf(sys: SequenceSystem, name: string, count = 12): Nature {
  const s = startOf(sys, name);
  const t = terms(sys, name, s + count).slice(s, s + count);
  if (t.some(x => !Number.isFinite(x))) {
    return { kind: 'neither' };
  }
  if (t.every(x => close(x, t[0]!))) {
    return { kind: 'constant', value: t[0]! };
  }
  const ex = Array.from({ length: Math.min(count, 8) }, (_, i) =>
    termExact(sys, name, s + i),
  );
  const exact = ex.every((q): q is Fraction => q !== null) ? ex : null;
  const r = t[1]! - t[0]!;
  if (t.every((x, i) => i === 0 || close(x - t[i - 1]!, r))) {
    const rq = exact ? sub(exact[1]!, exact[0]!) : null;
    if (rq && exact!.some((q, i) => i > 0 && !equals(sub(q, exact![i - 1]!), rq))) {
      return { kind: 'neither' };
    }
    return { kind: 'arithmetic', r, exact: rq };
  }
  if (t.every(x => x !== 0)) {
    const q = t[1]! / t[0]!;
    if (t.every((x, i) => i === 0 || close(x / t[i - 1]!, q))) {
      const qq = exact ? div(exact[1]!, exact[0]!) : null;
      if (qq && exact!.some((v, i) => i > 0 && !equals(div(v, exact![i - 1]!), qq))) {
        return { kind: 'neither' };
      }
      return { kind: 'geometric', q, exact: qq };
    }
  }
  return { kind: 'neither' };
}

export type Monotony =
  | { kind: 'increasing' | 'decreasing'; strict: boolean }
  | { kind: 'constant' }
  | { kind: 'neither' };

/** The direction of the first `count` terms (from the start). */
export function monotonyOf(sys: SequenceSystem, name: string, count = 60): Monotony {
  const s = startOf(sys, name);
  const t = terms(sys, name, s + count).slice(s, s + count);
  let up = 0;
  let down = 0;
  let flat = 0;
  for (let i = 1; i < t.length; i++) {
    const d = t[i]! - t[i - 1]!;
    if (!Number.isFinite(d)) {
      return { kind: 'neither' };
    }
    if (close(t[i]!, t[i - 1]!, 1e-13)) {
      flat++;
    } else if (d > 0) {
      up++;
    } else {
      down++;
    }
  }
  if (up > 0 && down > 0) {
    return { kind: 'neither' };
  }
  if (up === 0 && down === 0) {
    return { kind: 'constant' };
  }
  // Terms that reach their limit in floats stop moving: not a plateau.
  const tailFlat = (() => {
    let i = t.length - 1;
    while (i > 0 && close(t[i]!, t[i - 1]!, 1e-13)) {
      i--;
    }
    return t.length - 1 - i;
  })();
  return {
    kind: up > 0 ? 'increasing' : 'decreasing',
    strict: flat === tailFlat,
  };
}

/** Do the first `count` terms satisfy a predicate (an induction claim, a bound)? */
export function holdsAlong(
  sys: SequenceSystem,
  name: string,
  test: (value: number, n: number) => boolean,
  count = 60,
): { ok: true } | { ok: false; n: number; value: number } {
  const s = startOf(sys, name);
  const t = terms(sys, name, s + count);
  for (let n = s; n < s + count; n++) {
    if (!test(t[n]!, n)) {
      return { ok: false, n, value: t[n]! };
    }
  }
  return { ok: true };
}

/** Sample points of an interval: its ends (when closed), a grid, and points near each end. */
export function samplesOf(I: Interval, count = 200): number[] {
  const lo = Number.isFinite(I.from) ? I.from : Number.isFinite(I.to) ? I.to - 50 : -50;
  const hi = Number.isFinite(I.to) ? I.to : lo + 100;
  const out: number[] = [];
  for (let i = 0; i <= count; i++) {
    out.push(lo + ((hi - lo) * i) / count);
  }
  for (const e of [1e-9, 1e-6, 1e-3]) {
    out.push(lo + e * Math.max(1, Math.abs(lo)), hi - e * Math.max(1, Math.abs(hi)));
  }
  if (!Number.isFinite(I.to)) {
    out.push(1e3, 1e5);
  }
  if (!Number.isFinite(I.from)) {
    out.push(-1e3, -1e5);
  }
  return out.filter(x => inInterval(I, x));
}

export type HeredityVerdict =
  | { ok: true; checked: number }
  | { ok: false; x: number; n?: number; image: number };

/**
 * The step of an induction for uₙ₊₁ = f(uₙ): every x of the hypothesis set
 * `hyp` has f(x) in `claim` (both intervals). With n in f, each x is read at
 * every n of `nRange`. A point where f is not defined is a counterexample.
 */
export function heredity(
  f: Node,
  hyp: Interval,
  claim: Interval,
  nRange: readonly [number, number] = [0, 0],
): HeredityVerdict {
  let checked = 0;
  const ns: number[] = [];
  for (let n = nRange[0]; n <= nRange[1]; n++) {
    ns.push(n);
  }
  for (const x of samplesOf(hyp)) {
    for (const n of ns) {
      const y = evaluateReal(f, { x, n });
      if (!Number.isFinite(y) || !inInterval(claim, y)) {
        // A float just past a closed end is the end itself.
        const end =
          Number.isFinite(y) &&
          ((!claim.fromOpen && close(y, claim.from, 1e-12)) ||
            (!claim.toOpen && close(y, claim.to, 1e-12)));
        if (!end) {
          return { ok: false, x, ...(usesVar(f, 'n') && { n }), image: y };
        }
      }
      checked++;
    }
  }
  return { ok: true, checked };
}

export type SequenceLimit =
  | { kind: 'finite'; value: number }
  | { kind: 'inf'; sign: 1 | -1 }
  | { kind: 'none' }
  | { kind: 'undetermined' };

const DOUBLINGS = [32, 64, 128, 256, 512, 1024, 2048, 4096, 8192, 16384];

/**
 * The limit of n ↦ valueAt(n) as n → +∞, read along n = 2⁵ … 2¹⁴: +∞ / −∞
 * when the values grow past 10⁸ with one sign and keep growing; a finite L
 * when the steps shrink below 10⁻⁷; `none` when the values keep jumping by
 * a fixed amount ((−1)ⁿ); else undetermined (a slow sequence, ln(ln n)).
 */
export function limitProbe(valueAt: (n: number) => number): SequenceLimit {
  const vs = DOUBLINGS.map(n => [valueAt(n), valueAt(n + 1)] as const);
  if (vs.some(([a, b]) => Number.isNaN(a) || Number.isNaN(b))) {
    return { kind: 'undetermined' };
  }
  const last = vs[vs.length - 1]!;
  const prev = vs[vs.length - 2]!;
  for (const sign of [1, -1] as const) {
    // Past 10⁸ and still growing, or past 100 and growing by a quarter at
    // each of the last four doublings (√n, n², 2ⁿ; never ln n).
    const tail = vs.slice(-5).map(p => sign * p[0]);
    const growing = tail.every((v, i) => i === 0 || v >= 1.25 * tail[i - 1]!);
    const huge = sign * last[0] > 1e8 && sign * last[1] > 1e8 && sign * last[0] >= sign * prev[0];
    if (huge || (growing && tail[0]! > 0 && tail[tail.length - 1]! > 100)) {
      return { kind: 'inf', sign };
    }
  }
  const spread = (p: readonly [number, number]) => Math.abs(p[1] - p[0]);
  if (spread(last) > 1e-3 && spread(prev) > 1e-3 && Math.abs(spread(last) - spread(prev)) < 0.1 * spread(last)) {
    return { kind: 'none' };
  }
  const step = Math.abs(last[0] - prev[0]);
  const scale = Math.max(1, Math.abs(last[0]));
  if (step < 1e-7 * scale && spread(last) < 1e-7 * scale) {
    return { kind: 'finite', value: last[0] };
  }
  return { kind: 'undetermined' };
}

export type LimitConfirm = 'yes' | 'no' | 'undetermined';

/**
 * Is L the limit of n ↦ valueAt(n)? Finite L: the error must fall below
 * 10⁻⁹, or shrink by a quarter at each doubling over the last three (so a
 * rounded 0,6667 is never taken for 2/3, and 1/n → 0 is seen). Infinite L:
 * the probe must say that infinity.
 */
export function confirmsLimit(
  valueAt: (n: number) => number,
  L: number,
): LimitConfirm {
  if (!Number.isFinite(L)) {
    const p = limitProbe(valueAt);
    if (p.kind === 'inf') {
      return p.sign === Math.sign(L) ? 'yes' : 'no';
    }
    return p.kind === 'undetermined' ? 'undetermined' : 'no';
  }
  const errs = DOUBLINGS.map(n => Math.abs(valueAt(n) - L));
  if (errs.some(e => Number.isNaN(e))) {
    return 'undetermined';
  }
  const scale = Math.max(1, Math.abs(L));
  const e = errs.slice(-4);
  if (e[3]! < 1e-9 * scale) {
    return 'yes';
  }
  const shrinking = e[1]! <= 0.75 * e[0]! && e[2]! <= 0.75 * e[1]! && e[3]! <= 0.75 * e[2]!;
  if (shrinking && e[3]! < 1e-2 * scale) {
    return 'yes';
  }
  const p = limitProbe(valueAt);
  if (p.kind === 'finite' || p.kind === 'inf' || p.kind === 'none') {
    return 'no';
  }
  // Not converging to L as fast as a quarter per doubling, and no clear
  // other limit: a slow sequence.
  return e[3]! > 1e-1 * scale && e[3]! >= e[0]! ? 'no' : 'undetermined';
}

/** The limit of a named sequence. */
export function sequenceLimit(sys: SequenceSystem, name: string): SequenceLimit {
  const t = terms(sys, name, 16385);
  return limitProbe(n => t[n]!);
}

/**
 * The solutions of f(ℓ) = ℓ on I (f in x; no n): sign changes of f(x) − x
 * on a grid, refined by bisection, and touching zeros.
 */
export function fixedPoints(f: Node, I: Interval): number[] {
  const xs = samplesOf(I, 2000).sort((a, b) => a - b);
  const h = (x: number) => evaluateReal(f, { x }) - x;
  const out: number[] = [];
  const push = (x: number) => {
    if (!out.some(y => close(x, y, 1e-7))) {
      out.push(x);
    }
  };
  for (let i = 0; i < xs.length; i++) {
    const a = xs[i]!;
    const ha = h(a);
    if (Math.abs(ha) < 1e-12) {
      push(a);
      continue;
    }
    const b = xs[i + 1];
    if (b === undefined) {
      continue;
    }
    const hb = h(b);
    if (Number.isFinite(ha) && Number.isFinite(hb) && ha * hb < 0) {
      let lo = a;
      let hi = b;
      for (let k = 0; k < 200 && hi - lo > 1e-15 * Math.max(1, Math.abs(lo)); k++) {
        const mid = (lo + hi) / 2;
        if (h(mid) * ha > 0) {
          lo = mid;
        } else {
          hi = mid;
        }
      }
      push((lo + hi) / 2);
    }
  }
  return out.sort((a, b) => a - b);
}
