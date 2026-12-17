/**
 * Sequence terms in lines (pack E, `line.sequence`, docs/content/E_PACK_PLAN.md
 * sections 0 and 2). A term is written as a named group with its index, as
 * the editor writes a printed function: `u(n)`, `u(n+1)`, `v(n)`, `u(0)`.
 * Before a line is judged its terms are put in (`expandTerms`), in one of two
 * readings:
 *
 * - «free»: uₙ is the real letter x, sampled on the set where uₙ lives; uₙ₊₁
 *   is f(x), uₙ₊₂ is f(f(x)), vₙ = g(uₙ) is g(x). An identity that
 *   substitutes the recurrence, or a bound proved for every uₙ of I, is then
 *   an ordinary line in x (`judgeExprLine`, `judgeRelationLine`).
 * - «terms»: each term with an index n + c is a constant letter whose value,
 *   at each n of the grid, is the engine's term; the line is checked at each
 *   of those n (the constants' `cases`, pack B1).
 *
 * A term with a whole index (u₀, v₁) is its exact value in both readings.
 * Nothing here judges a line: the line judges do, on the text put in.
 */
import type { Node } from '../engine/expression';
import { evaluateReal, parseExpression, toString } from '../engine/expression';
import { EngineError } from '../engine/rational';
import type { Interval } from '../engine/relation';
import {
  startOf,
  substitute,
  termText,
  termValue,
  type SequenceSystem,
} from '../engine/sequences';
import type { ExprSpec, ExprVerdict } from './exprLine';
import type { LineLetter } from './lineLetters';

/**
 * «free»: uₙ is x on an interval (a recurrence); «terms»: each term a
 * placeholder valued on a grid of n; «real» (pack E2, E2.3): a sequence given
 * in n, with n read as a real x ≥ the start (claims «0 < Vₙ ≤ 1/2»).
 */
export type TermMode = 'free' | 'terms' | 'real';

/** How a step's terms are read: plain data, kept on the step's spec. */
export interface TermSpec {
  mode: TermMode;
  /** The sequence names his lines may write (u, v, S). */
  names: readonly string[];
  /** Each term he may write (`u(n+1)`, `u(0)`) and what it reads as. */
  map: Readonly<Record<string, string>>;
  /** The letters of the text put in: x on I and n («free»), none («terms»). */
  vars: readonly LineLetter[];
  /** «terms»: the placeholders' values, one record per n of the grid. */
  cases?: readonly Readonly<Record<string, number>>[];
  /** The chips of the step's pad, in order (`u(n)`, `u(n+1)`, `v(n)`). */
  tiles: readonly string[];
  /**
   * The step ends when the last side is written with the terms of one of
   * these lists only (`[["v(n)"]]`: « = −(1/3)vₙ »; `[[]]`: a formula in n
   * alone). Absent: any right line ends it, unless `goals` say.
   */
  finals?: readonly (readonly string[])[];
  /**
   * A value step whose value is a fraction (u₂ = 23/11): the step ends only
   * on a number or a fraction of whole numbers, not on (7/4 + 4)/(7/4 + 1).
   */
  simple?: boolean;
  /** «real»: his bare n is read as x. */
  nAsX?: boolean;
}

/** The placeholders of «terms» (no A, C: counting notation; no E, I, O, P, S). */
const PLACEHOLDERS = 'BDFGHJKLMNQRTUVWXYZ';

/** The offsets of n a line may write: uₙ₋₁, uₙ, uₙ₊₁, uₙ₊₂. */
const OFFSETS = [-1, 0, 1, 2] as const;

/** Fixed indices with a chip or a reading: u₀ to u₈. */
const FIXED = 9;

const squash = (s: string): string =>
  s.replace(/\s+/g, '').replace(/−/g, '-');

/** The normalized key of a term: `u(n+1)`, `u(0)`, `v(n)`. */
export function termKey(name: string, index: string): string {
  return `${name}(${squash(index)})`;
}

const offsetIndex = (c: number): string =>
  c === 0 ? 'n' : c > 0 ? `n+${c}` : `n${c}`;

const isLetter = (c: string | undefined): boolean =>
  c !== undefined && /[A-Za-zͰ-Ͽ]/.test(c);

function closing(text: string, open: number): number {
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    if (text[i] === '(') {
      depth++;
    } else if (text[i] === ')') {
      depth--;
      if (depth === 0) {
        return i;
      }
    }
  }
  return -1;
}

/**
 * Each term of a text as it reads (in brackets); null when a term is not one
 * the step can read (u(k), u(n+5), a name of no sequence of the step).
 */
export function expandTerms(
  text: string,
  spec: Pick<TermSpec, 'names' | 'map'> & { nAsX?: boolean },
): string | null {
  let out = '';
  let i = 0;
  while (i < text.length) {
    const c = text[i]!;
    if (spec.nAsX === true && c === 'n' && !isLetter(text[i - 1]) && !isLetter(text[i + 1])) {
      out += 'x';
      i++;
      continue;
    }
    if (spec.names.includes(c) && text[i + 1] === '(' && !isLetter(text[i - 1])) {
      const close = closing(text, i + 1);
      if (close < 0) {
        return null;
      }
      const key = termKey(c, text.slice(i + 2, close));
      const repl = spec.map[key];
      if (repl === undefined) {
        return null;
      }
      out += `(${repl})`;
      i = close + 1;
      continue;
    }
    out += c;
    i++;
  }
  return out;
}

/** The terms a text writes (their keys), in order, once each. */
export function termsIn(text: string, names: readonly string[]): string[] {
  const out: string[] = [];
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if (names.includes(c) && text[i + 1] === '(' && !isLetter(text[i - 1])) {
      const close = closing(text, i + 1);
      if (close < 0) {
        break;
      }
      const key = termKey(c, text.slice(i + 2, close));
      if (!out.includes(key)) {
        out.push(key);
      }
      i = close;
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Building a step's readings.

const nNode = (c: number): Node =>
  c === 0
    ? { type: 'var', name: 'n' }
    : {
        type: 'binary',
        op: c > 0 ? '+' : '-',
        left: { type: 'var', name: 'n' },
        right: { type: 'num', value: Math.abs(c), text: String(Math.abs(c)) },
      };

const X: Node = { type: 'var', name: 'x' };

/** x + c: the index n + c of «real», n read as x. */
const xNode = (c: number): Node => substitute(nNode(c), { n: X });

/**
 * The AST of a term uₙ₊꜀ in «real» reading (pack E2): a formula in n with n
 * as x; a sum through the closed form content gave; null otherwise.
 */
function realAst(
  sys: SequenceSystem,
  name: string,
  c: number,
  closed: Readonly<Record<string, Node>>,
): Node | null {
  const d = sys.defs[name];
  if (!d) {
    return null;
  }
  switch (d.kind) {
    case 'explicit':
      return substitute(d.expr, { n: xNode(c) });
    case 'of': {
      const b = realAst(sys, d.base, c, closed);
      return b && substitute(d.g, { x: b, n: xNode(c) });
    }
    case 'sum':
      return closed[name] ? substitute(closed[name], { n: xNode(c) }) : null;
    default:
      return null;
  }
}

/**
 * The AST of a term uₙ₊꜀ in «free» reading, x standing for the free base's
 * uₙ; null when it has no free reading (a sum, an offset before uₙ of the
 * base, a second recurrence).
 */
function freeAst(sys: SequenceSystem, name: string, c: number, base: string): Node | null {
  const d = sys.defs[name];
  if (!d) {
    return null;
  }
  switch (d.kind) {
    case 'explicit':
      return substitute(d.expr, { n: nNode(c) });
    case 'recurrent': {
      if (name !== base || c < 0) {
        return null;
      }
      let t: Node = X;
      for (let k = 0; k < c; k++) {
        t = substitute(d.f, { x: t, n: nNode(k) });
      }
      return t;
    }
    case 'of': {
      const b = freeAst(sys, d.base, c, base);
      return b && substitute(d.g, { x: b, n: nNode(c) });
    }
    case 'sum':
    case 'integral':
      // Pack D: an integral sequence has no free reading (write it in «terms»).
      return null;
  }
}

const usesN = (n: Node): boolean =>
  n.type === 'var'
    ? n.name === 'n'
    : n.type === 'unary' || n.type === 'call'
    ? usesN(n.arg)
    : n.type === 'binary'
    ? usesN(n.left) || usesN(n.right)
    : false;

/** The fixed terms (u₀ … u₈) of each name: their exact text. */
export function fixedTerms(sys: SequenceSystem, names: readonly string[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const name of names) {
    for (let k = startOf(sys, name); k < FIXED; k++) {
      const t = termText(sys, name, k);
      if (t !== null) {
        out[termKey(name, String(k))] = t;
      }
    }
  }
  return out;
}

/** The recurrent sequence x stands for in «free» (content `base`, else the first one). */
export function freeBase(sys: SequenceSystem, base?: string): string {
  if (base !== undefined) {
    if (sys.defs[base]?.kind !== 'recurrent') {
      throw new EngineError(`free reading: ${base} is not a recurrent sequence`);
    }
    return base;
  }
  const first = Object.entries(sys.defs).find(([, d]) => d.kind === 'recurrent');
  if (!first) {
    throw new EngineError('free reading: no recurrent sequence (write in «terms»)');
  }
  return first[0];
}

/**
 * Where uₙ lives when content does not say: the hull of its first 60 terms
 * (a little wider), so identities are sampled where they are used.
 */
export function hullOf(sys: SequenceSystem, name: string): Interval {
  const s = startOf(sys, name);
  let lo = Infinity;
  let hi = -Infinity;
  for (let k = s; k < s + 60; k++) {
    const v = termValue(sys, name, k);
    if (Number.isFinite(v)) {
      lo = Math.min(lo, v);
      hi = Math.max(hi, v);
    }
  }
  if (!Number.isFinite(lo)) {
    throw new EngineError(`sequence ${name} has no finite term`);
  }
  const pad = Math.max(0.5, (hi - lo) / 4);
  return { from: lo - pad, to: hi + pad, fromOpen: false, toOpen: false };
}

export interface TermReadingArgs {
  sys: SequenceSystem;
  mode: TermMode;
  /** The sequences his lines on this step may write. */
  names: readonly string[];
  /** «free»: the recurrent sequence x stands for, and where its uₙ lives. */
  base?: string;
  on?: Interval;
  /** «terms»: the grid of n (default the start, 9 values). */
  grid?: readonly [number, number];
  /**
   * «real»: the closed form in n of each sum the step writes (`{ "S":
   * "3/2-(1/2)(1/3)^n" }`), confirmed by the engine on n = start … 60.
   */
  closed?: Readonly<Record<string, string>>;
  tiles?: readonly string[];
  finals?: readonly (readonly string[])[];
  /**
   * Pack E2 (E2.2): «terms» lines written in k («UₖUₖ₊₁ = …», the general
   * term of a sum over k): U(k), U(k+1) read as U(n), U(n+1), and k as n.
   */
  index?: 'k';
}

/** A step's reading of its terms (the `terms` of its spec). */
export function termReading(a: TermReadingArgs): TermSpec {
  const { sys, mode, names } = a;
  for (const name of names) {
    if (!sys.defs[name]) {
      throw new EngineError(`a line writes ${name}, which is not a sequence of the exercise`);
    }
  }
  const map: Record<string, string> = fixedTerms(sys, names);
  const ix = a.index === 'k' ? 'k' : 'n';
  const tiles = a.tiles ?? names.flatMap(n => [termKey(n, ix), termKey(n, `${ix}+1`)]);
  if (a.index === 'k' && mode !== 'terms') {
    throw new EngineError('a line in k is a «terms» line');
  }
  if (mode === 'real') {
    const start = Math.max(...names.map(n => startOf(sys, n)));
    const closed: Record<string, Node> = {};
    for (const [name, text] of Object.entries(a.closed ?? {})) {
      const p = parseExpression(text, { variables: ['n'] });
      if (!p.ok || sys.defs[name]?.kind !== 'sum') {
        throw new EngineError(`closed: ${name} = ${text} is not the closed form of a sum`);
      }
      for (let n = startOf(sys, name); n <= 60; n++) {
        const want = termValue(sys, name, n);
        const got = evaluateReal(p.ast, { n });
        if (!(Math.abs(got - want) <= 1e-9 * Math.max(1, Math.abs(want)))) {
          throw new EngineError(`closed: ${name}(${n}) is ${want}, not ${got}`);
        }
      }
      closed[name] = p.ast;
    }
    for (const name of names) {
      for (const c of OFFSETS) {
        const ast = realAst(sys, name, c, closed);
        if (ast) {
          map[termKey(name, offsetIndex(c))] = toString(ast);
        }
      }
      if (map[termKey(name, 'n')] === undefined) {
        throw new EngineError(`${name} has no reading in n (a recurrence, or a sum with no closed form)`);
      }
    }
    return {
      mode,
      names,
      map,
      vars: [{ name: 'x', on: { from: start, to: start + 40, fromOpen: false, toOpen: false } }],
      nAsX: true,
      tiles: tiles.filter(t => map[t] !== undefined),
      ...(a.finals && { finals: a.finals }),
    };
  }
  if (mode === 'free') {
    const base = freeBase(sys, a.base);
    let withN = false;
    for (const name of names) {
      for (const c of OFFSETS) {
        const ast = freeAst(sys, name, c, base);
        if (ast) {
          withN ||= usesN(ast);
          map[termKey(name, offsetIndex(c))] = toString(ast);
        }
      }
    }
    const on = a.on ?? hullOf(sys, base);
    // Pack E2 (E2.6): the free letters of the definitions (c), sampled on ℝ.
    const params = [
      ...new Set(names.flatMap(n => (sys.defs[n]?.kind === 'of' ? (sys.defs[n] as { params?: readonly string[] }).params ?? [] : []))),
    ];
    const vars: LineLetter[] = [
      { name: 'x', on },
      ...(withN ? [{ name: 'n', whole: { min: startOf(sys, base), max: startOf(sys, base) + 12 } }] : []),
      ...params.map(p => ({ name: p })),
    ];
    return { mode, names, map, vars, tiles: tiles.filter(t => map[t] !== undefined), ...(a.finals && { finals: a.finals }) };
  }
  // «terms»: one placeholder per (name, offset), its values at each n.
  let p = 0;
  const holders: { key: string; letter: string; name: string; c: number }[] = [];
  for (const name of names) {
    for (const c of OFFSETS) {
      const letter = PLACEHOLDERS[p++];
      if (letter === undefined) {
        throw new EngineError('a «terms» line writes too many sequences');
      }
      const key = termKey(name, offsetIndex(c));
      holders.push({ key, letter, name, c });
      map[key] = letter;
      if (a.index === 'k') {
        map[termKey(name, offsetIndex(c).replace('n', 'k'))] = letter;
      }
    }
  }
  const from = a.grid?.[0] ?? Math.max(...names.map(n => startOf(a.sys, n)));
  const to = a.grid?.[1] ?? from + 8;
  const cases: Record<string, number>[] = [];
  for (let n = from; n <= to; n++) {
    const c: Record<string, number> = a.index === 'k' ? { n, k: n } : { n };
    for (const h of holders) {
      const k = n + h.c;
      c[h.letter] = k < startOf(sys, h.name) ? NaN : termValue(sys, h.name, k);
    }
    cases.push(c);
  }
  return {
    mode,
    names,
    map,
    vars: [],
    cases,
    tiles: tiles.filter(t => map[t] !== undefined),
    ...(a.finals && { finals: a.finals }),
  };
}

/** A content text with its terms put in (a content mistake throws). */
export function expandContent(text: string, t: TermSpec, what: string): string {
  const e = expandTerms(text, t);
  if (e === null) {
    throw new EngineError(`${what}: ${text} writes a term the step cannot read`);
  }
  return e;
}

// ---------------------------------------------------------------------------
// The expression judge's hook (exprLine.ts `judgeExprLine`).

/** Sides of a line at its top-level "=" (no "=" sits inside a term). */
const sidesOf = (raw: string): string[] => raw.split('=').map(s => s.trim());

/** A whole number or a fraction of whole numbers, as he writes it (23/11, -1/5, (-1)/5). */
const SIMPLE_NUMBER = /^\(?-?\d+\)?(\/\(?\d+\)?)?$/;

const bare = (s: string): string => s.replace(/[\s*×·]/g, '').replace(/−/g, '-');

/**
 * His line without a first side that only names what the step asks
 * (« vₙ₊₁ = … » on the step of vₙ₊₁): a label, as « f′(x) = » is.
 */
function withoutLabel(raw: string, ref: string): string {
  const sides = sidesOf(raw);
  return sides.length > 1 && bare(sides[0]!) === bare(ref)
    ? sides.slice(1).join('=')
    : raw;
}

/** The same spec with the terms put in: what `judgeExprLine` reads. */
export function innerSpec(spec: ExprSpec, t: TermSpec): ExprSpec {
  const rest = { ...spec };
  delete rest.terms;
  delete rest.given;
  return {
    ...rest,
    variable: 'x',
    ref: expandContent(spec.ref, t, 'ref'),
    goals: [],
    knownWrong: spec.knownWrong.map(w => ({
      ...w,
      expr: expandContent(w.expr, t, 'knownWrong'),
    })),
    vars: t.vars,
    ...(t.cases && { constants: t.cases }),
  };
}

/**
 * A line on a sequence step: his terms put in, judged by the expression
 * judge; the end of the step said here (`finals`, `goals` written as
 * printed, and with `given` only after some work).
 */
export function judgeWithTerms(
  spec: ExprSpec,
  accepted: readonly string[],
  raw: string,
  judge: (s: ExprSpec, a: readonly string[], r: string) => ExprVerdict,
): ExprVerdict {
  const t = spec.terms!;
  const line = expandTerms(raw, t);
  if (line === null) {
    return { kind: 'unreadable' };
  }
  const before = accepted.map(a => expandTerms(withoutLabel(a, spec.ref), t) ?? a);
  const body = withoutLabel(raw, spec.ref);
  const v = judge(innerSpec(spec, t), before, expandTerms(body, t) ?? line);
  if (v.kind !== 'accepted') {
    return v;
  }
  const sides = sidesOf(body);
  const last = sides[sides.length - 1] ?? '';
  const used = termsIn(last, t.names);
  const byGoal = spec.goals.some(g => bare(g) === bare(last));
  const byFinals =
    t.finals !== undefined && t.finals.some(set => used.every(k => set.includes(k)));
  const simpleOk = t.simple !== true || SIMPLE_NUMBER.test(bare(last));
  const reached =
    simpleOk &&
    (byGoal || byFinals || (spec.goals.length === 0 && t.finals === undefined));
  if (reached && spec.given) {
    const worked = accepted.length > 0 || sides.length > 1;
    if (!worked) {
      return { kind: 'skipped', what: 'start' };
    }
  }
  return {
    kind: 'accepted',
    final: reached,
    jumped: reached && accepted.length === 0 && sides.length === 1,
  };
}
