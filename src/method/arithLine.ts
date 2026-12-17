/**
 * Whole-number lines (pack K: `line.congruence` and the line reader of
 * `tpl.integers_basic`, `tpl.residues`, `tpl.euclid_bezout`;
 * docs/content/PACK_K_PLAN.md (c)). Each step says what it judges (`kind`);
 * every value comes from src/engine/arith.ts, never from the content.
 *
 * - `division`: «2024 = 17 × 119 + 1», with 0 ≤ r < b.
 * - `euclid`: the rows of Euclid's ladder of a and b, one a line, in any
 *   order; the step is done when every row is written.
 * - `value`: a chain of «=» down to the asked number (PGCD(1386 ; 588) = 42,
 *   1386 ∧ 588 = 42, 19404 = 2² × 3² × 7² × 11, 1 = 5 × 17 − 7 × 12), with
 *   the form the step asks for its last side (a plain number, a product of
 *   primes, a combination of a and b).
 * - `set`: a set of numbers «D₄₂ = {1 ; 2 ; 3 ; …}» or of couples.
 * - `identity`: a chain of «=» in letters (n = 6q + 5: n² = … = 6(6q² + 10q + 4) + 1),
 *   whose last side is written «m × (…) + r» with 0 ≤ r < m.
 * - `congruence`: a chain of «=» and «≡» with its modulus «[7]» or «(mod 7)»,
 *   letters checked on every value the step allows (n ≡ 2 [5]: n = 2, 7, 12, …;
 *   no condition: n = 0 … 60), down to the asked residue.
 * - `residues`: «x ≡ 1 [3]», «n ≡ 0 [3] ∨ n ≡ 2 [3]»: a set of residues.
 * - `divides`: «7 ∣ 2^(3n+2) + 3» for every n allowed.
 * - `solutions`: «S = {(3 + 12k ; 4 + 17k), k ∈ ℤ}»: every solution of
 *   ax + by = c, and nothing else.
 */
import {
  B0,
  B1,
  abs,
  big,
  dioph,
  euclidSteps,
  evalInt,
  evalMod,
  gcd,
  isPlainNumber,
  isPrimeProduct,
  mod,
  readIntExpr,
  sameInt,
  type IntExpr,
} from '../engine/arith';
import { EngineError } from '../engine/rational';
import type { ExprSpec, ExprVerdict } from './exprLine';

/** The slips the judge names itself (`mut.ar_*`, methodMutations.arith). */
export const ARITH_LINE_SLIPS = [
  'ar_rest_too_big',
  'ar_rest_negative',
  'ar_exponent_mod_n',
  'ar_euclid_chain',
  'ar_dioph_sign',
  'ar_dioph_not_divided',
] as const;

/** A letter of a whole-number line and the values it takes («n ≡ 2 [5]»: residue 2, modulus 5). */
export interface ArithLetter {
  name: string;
  /** Only the values ≡ residue [modulus] (a case of a residue table). */
  residue?: number;
  modulus?: number;
  /** ℤ (negatives too); absent: ℕ. */
  integers?: boolean;
  /** Its value from the other letters («n = 6q + 5»): not sampled. */
  is?: string;
}

export type ArithLineArg =
  | { kind: 'division'; a: number; b: number }
  | { kind: 'euclid'; a: number; b: number }
  | {
      kind: 'value';
      /** The asked number, as the engine writes it. */
      target: string;
      /** plain: «42»; primes: «2^2 × 3^2 × 7^2 × 11»; combo: «5 × 17 − 7 × 12» with a and b. */
      form?: 'plain' | 'primes' | 'combo';
      combo?: readonly [number, number];
      /** 3ème: the pad has a ∧ b (and PPCM( ; )), as the devoirs write it. */
      infix?: true;
    }
  | { kind: 'set'; target: readonly string[]; couples?: boolean }
  | {
      kind: 'identity';
      letters: readonly ArithLetter[];
      /** The asked expression in the letters («n^2»). */
      ref: string;
      /** The last side's form «m × (…) + r». */
      mult: number;
      rest: number;
    }
  | {
      kind: 'congruence';
      modulus: number;
      /** What is asked («2^2026», «n^2+n»), in the letters. */
      ref: string;
      /** Its residue, 0 … modulus − 1 (from the engine). */
      target: number;
      letters?: readonly ArithLetter[];
    }
  | { kind: 'residues'; letter: string; modulus: number; target: readonly number[] }
  | { kind: 'divides'; d: number; ref: string; letters?: readonly ArithLetter[] }
  | { kind: 'solutions'; a: number; b: number; c: number }
  /**
   * A residue table filled on ArithBoards (mockup A1): his line
   * «residues(x^(2);5)=0;1;4;4;1», the residue of expr for x ≡ 0 … n − 1.
   */
  | { kind: 'table'; letter: string; expr: string; modulus: number }
  /** A fraction made irreducible: «588/1386 = (42×14)/(42×33) = 14/33». */
  | { kind: 'fraction'; p: number; q: number };

const accepted = (final: boolean): ExprVerdict => ({ kind: 'accepted', final, jumped: false });
const wrong = (slip?: string): ExprVerdict => ({ kind: 'wrong', ...(slip !== undefined && { slip }), where: 'whole' });
const UNREADABLE: ExprVerdict = { kind: 'unreadable' };

/** The pad's text, plain: spaces out, «−» and «×» as the reader takes them. */
const clean = (raw: string): string =>
  raw
    .replace(/\s+/g, '')
    .replace(/−/g, '-')
    .replace(/[×·]/g, '*')
    .replace(/∣/g, '|')
    // «, k ∈ ℤ» and «k∈ℤ» after a family say where k lives: nothing to judge.
    .replace(/,?[a-z]∈ℤ/g, '')
    .replace(/,?[a-z]∈ℕ/g, '');

/** A name before the line («r =», «d =», «D(42) =», «PGCD =»), dropped. */
function dropName(sides: string[], letters: readonly string[]): string[] {
  const first = sides[0];
  if (
    sides.length > 1 &&
    first !== undefined &&
    (/^[a-zA-Z][a-zA-Z0-9_']*$/.test(first) || /^[A-Z][a-zA-Z_]*\([0-9;,]*\)$/.test(first)) &&
    !letters.includes(first) &&
    !/^(pgcd|ppcm)\(/i.test(first)
  ) {
    return sides.slice(1);
  }
  return sides;
}

// ---------------------------------------------------------------------------
// Samples of the letters.

/** The values of the letters a line must hold at (at most 61 points). */
export function samplesOf(letters: readonly ArithLetter[]): Record<string, bigint>[] {
  const free = letters.filter(l => l.is === undefined);
  const valuesOf = (l: ArithLetter): bigint[] => {
    const out: bigint[] = [];
    if (l.modulus !== undefined) {
      for (let t = l.integers ? -4 : 0; t <= 12; t += 1) {
        out.push(big((l.residue ?? 0) + l.modulus * t));
      }
    } else {
      for (let v = l.integers ? -20 : 0; v <= 60; v += 1) {
        out.push(big(v));
      }
    }
    return out;
  };
  let envs: Record<string, bigint>[] = [{}];
  for (const l of free) {
    const vs = valuesOf(l);
    const next: Record<string, bigint>[] = [];
    envs.forEach((e, i) => {
      // Two letters: a diagonal walk, not the whole grid.
      const take = free.length === 1 ? vs : vs.filter((_, j) => (i + j) % 7 === 0 || j < 6);
      for (const v of take) {
        next.push({ ...e, [l.name]: v });
      }
    });
    envs = next;
  }
  const defs = letters.filter(l => l.is !== undefined);
  const names = letters.map(l => l.name);
  return envs.map(e => {
    const out = { ...e };
    for (const d of defs) {
      const x = readIntExpr(d.is!, names);
      if (!x) {
        throw new EngineError(`the letter ${d.name}: ${d.is} does not read`);
      }
      out[d.name] = evalInt(x, out);
    }
    return out;
  });
}

const names = (letters: readonly ArithLetter[] | undefined) => (letters ?? []).map(l => l.name);

/** Two sides equal at every sample (exactly; modulo `m` when given). */
function holds(a: IntExpr, b: IntExpr, envs: readonly Record<string, bigint>[], m?: bigint): boolean {
  try {
    return envs.every(e => (m === undefined ? sameInt(a, b, e) : evalMod(a, m, e) === evalMod(b, m, e)));
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// Division lines.

/** «a = b × q + r» (or q × b, or a on the right): the four numbers, or null. */
function readDivision(line: string): { a: bigint; x: bigint; y: bigint; r: bigint } | null {
  const sides = line.split('=');
  if (sides.length !== 2) {
    return null;
  }
  const [s0, s1] = sides.map(s => readIntExpr(s)) as [IntExpr | null, IntExpr | null];
  if (!s0 || !s1) {
    return null;
  }
  const [left, right] = isPlainNumber(s0) ? [s0, s1] : isPlainNumber(s1) ? [s1, s0] : [null, null];
  if (!left || !right) {
    return null;
  }
  const prod = (e: IntExpr): [bigint, bigint] | null =>
    e.k === 'mul' && isPlainNumber(e.a) && isPlainNumber(e.b) ? [evalInt(e.a), evalInt(e.b)] : null;
  let xy: [bigint, bigint] | null = null;
  let r = B0;
  if (right.k === 'add' || right.k === 'sub') {
    xy = prod(right.a);
    if (!isPlainNumber(right.b)) {
      return null;
    }
    r = right.k === 'add' ? evalInt(right.b) : -evalInt(right.b);
  } else {
    xy = prod(right);
  }
  return xy ? { a: evalInt(left), x: xy[0], y: xy[1], r } : null;
}

function judgeDivision(a: bigint, b: bigint, line: string): ExprVerdict {
  const d = readDivision(line);
  if (!d) {
    return UNREADABLE;
  }
  if (d.a !== d.x * d.y + d.r) {
    return { kind: 'mismatch', at: 0 };
  }
  if (d.a !== a || (d.x !== b && d.y !== b)) {
    return wrong();
  }
  if (d.r < B0) {
    return wrong('ar_rest_negative');
  }
  if (d.r >= abs(b)) {
    return wrong('ar_rest_too_big');
  }
  return accepted(true);
}

function judgeEuclid(a: bigint, b: bigint, earlier: readonly string[], line: string): ExprVerdict {
  const rows = euclidSteps(a, b);
  const d = readDivision(line);
  if (!d) {
    return UNREADABLE;
  }
  if (d.a !== d.x * d.y + d.r) {
    return { kind: 'mismatch', at: 0 };
  }
  const rowOf = (x: { a: bigint; x: bigint; y: bigint; r: bigint }) =>
    rows.findIndex(r => r.a === x.a && r.r === x.r && ((x.x === r.b && x.y === r.q) || (x.y === r.b && x.x === r.q)));
  const at = rowOf(d);
  if (at < 0) {
    if (d.r < B0) {
      return wrong('ar_rest_negative');
    }
    // A true division of two numbers of the ladder that is not its next row: the chain is broken.
    const inLadder = (v: bigint) => rows.some(r => r.a === v || r.b === v || r.r === v);
    if (inLadder(d.a) && (inLadder(d.x) || inLadder(d.y))) {
      return wrong(rows.some(r => r.a === d.a && (r.b === d.x || r.b === d.y)) ? 'ar_rest_too_big' : 'ar_euclid_chain');
    }
    return wrong();
  }
  const done = new Set<number>([at]);
  for (const e of earlier) {
    const x = readDivision(clean(e));
    if (x) {
      const i = rowOf(x);
      if (i >= 0) {
        done.add(i);
      }
    }
  }
  return accepted(done.size === rows.length);
}

// ---------------------------------------------------------------------------
// Values, sets, identities.

/** «m × (…) + r», «(…) × m + r», «m(…) + r»: m and r, or null. */
function multPlusRest(e: IntExpr): { m: bigint; r: bigint } | null {
  const multOf = (p: IntExpr): bigint | null =>
    p.k !== 'mul' ? null : p.a.k === 'num' ? p.a.v : p.b.k === 'num' ? p.b.v : null;
  if (e.k === 'add' && e.b.k === 'num') {
    const m = multOf(e.a);
    return m === null ? null : { m, r: e.b.v };
  }
  const m = multOf(e);
  return m === null ? null : { m, r: B0 };
}

/** «a × u + b × v» with a and b written as numbers (any order, signs in front). */
function isCombo(e: IntExpr, a: bigint, b: bigint): boolean {
  const terms: IntExpr[] = [];
  const walk = (x: IntExpr) => {
    if (x.k === 'add' || x.k === 'sub') {
      walk(x.a);
      terms.push(x.b);
    } else {
      terms.push(x);
    }
  };
  walk(e);
  if (terms.length !== 2) {
    return false;
  }
  const has = (t: IntExpr, n: bigint): boolean => {
    const f = t.k === 'neg' ? t.a : t;
    return f.k === 'mul' && [f.a, f.b].some(x => x.k === 'num' && x.v === abs(n));
  };
  return (has(terms[0]!, a) && has(terms[1]!, b)) || (has(terms[0]!, b) && has(terms[1]!, a));
}

function judgeValue(
  spec: ExprSpec,
  arg: Extract<ArithLineArg, { kind: 'value' }>,
  line: string,
): ExprVerdict {
  const target = readIntExpr(arg.target);
  if (!target) {
    throw new EngineError(`arith value: the target ${arg.target} does not read`);
  }
  const sides = dropName(line.split('='), []);
  // «PPCM(1386 ; 588) = (1386 × 588)/42 = 19404»: a side that is an exact quotient reads as its value.
  const xs = sides.map(s => readIntExpr(s) ?? exactQuotient(s));
  if (xs.some(x => x === null)) {
    return UNREADABLE;
  }
  const es = xs as IntExpr[];
  const slipOf = (e: IntExpr) => {
    const v = evalSafe(e);
    return spec.knownWrong.find(w => {
      const x = readIntExpr(w.expr);
      return x !== null && v !== null && evalSafe(x) === v;
    })?.id;
  };
  for (let i = 0; i + 1 < es.length; i += 1) {
    if (!holds(es[i]!, es[i + 1]!, [{}])) {
      // «PPCM(12 ; 18) = 216»: the question's own side, then a known wrong value.
      const slip = slipOf(es[i + 1]!);
      return slip === undefined ? { kind: 'mismatch', at: i } : wrong(slip);
    }
  }
  const last = es[es.length - 1]!;
  if (!holds(last, target, [{}])) {
    return wrong(slipOf(last));
  }
  const form = arg.form ?? 'plain';
  const ok =
    form === 'plain'
      ? isPlainNumber(last)
      : form === 'primes'
      ? isPrimeProduct(last)
      : arg.combo !== undefined && isCombo(last, big(arg.combo[0]), big(arg.combo[1]));
  return accepted(ok);
}

const evalSafe = (e: IntExpr): bigint | null => {
  try {
    return evalInt(e);
  } catch {
    return null;
  }
};

/** The elements of the last {…} of the line (numbers, or couples «(3 ; 4)»), or null. */
function readSet(line: string, couples: boolean): string[] | null {
  const open = line.lastIndexOf('{');
  const close = line.lastIndexOf('}');
  if (open < 0 || close < open || close !== line.length - 1) {
    return null;
  }
  const body = line.slice(open + 1, close);
  if (body === '') {
    return [];
  }
  if (!couples) {
    return body.split(/[;,]/);
  }
  const out: string[] = [];
  const re = /\(([^()]*)\)/g;
  let m: RegExpExecArray | null;
  let rest = body;
  while ((m = re.exec(body)) !== null) {
    out.push(m[1]!);
    rest = rest.replace(m[0], '');
  }
  return rest.replace(/[;,]/g, '') === '' ? out : null;
}

function judgeSet(arg: Extract<ArithLineArg, { kind: 'set' }>, line: string): ExprVerdict {
  const els = readSet(line, arg.couples === true);
  if (!els) {
    return UNREADABLE;
  }
  const valueOf = (s: string): string | null => {
    if (arg.couples) {
      const parts = s.split(';');
      if (parts.length !== 2) {
        return null;
      }
      const xs = parts.map(p => readIntExpr(p));
      return xs.every(x => x) ? xs.map(x => evalSafe(x!)?.toString() ?? '?').join(';') : null;
    }
    const x = readIntExpr(s);
    return x ? evalSafe(x)?.toString() ?? null : null;
  };
  const his = els.map(valueOf);
  if (his.some(h => h === null)) {
    return UNREADABLE;
  }
  const want = new Set(arg.target.map(t => valueOf(t.replace(/\s+/g, ''))));
  const got = new Set(his);
  const same = got.size === want.size && [...got].every(g => want.has(g));
  return same ? accepted(true) : wrong();
}

function judgeIdentity(arg: Extract<ArithLineArg, { kind: 'identity' }>, line: string): ExprVerdict {
  const ls = names(arg.letters);
  const ref = readIntExpr(arg.ref, ls);
  if (!ref) {
    throw new EngineError(`arith identity: ${arg.ref} does not read in ${ls.join(', ')}`);
  }
  const envs = samplesOf(arg.letters);
  const sides = line.split('=');
  const xs = sides.map(s => readIntExpr(s, ls));
  if (xs.some(x => x === null)) {
    return UNREADABLE;
  }
  const es = xs as IntExpr[];
  for (let i = 0; i + 1 < es.length; i += 1) {
    if (!holds(es[i]!, es[i + 1]!, envs)) {
      return { kind: 'mismatch', at: i };
    }
  }
  const last = es[es.length - 1]!;
  if (!holds(last, ref, envs)) {
    return wrong();
  }
  const f = multPlusRest(last);
  if (f && f.m === big(arg.mult) && f.r !== big(arg.rest)) {
    return wrong(f.r >= f.m ? 'ar_rest_too_big' : undefined);
  }
  return accepted(f !== null && f.m === big(arg.mult) && f.r === big(arg.rest));
}

// ---------------------------------------------------------------------------
// Congruences.

/** The modulus written at the end («[7]», «(mod 7)», «(modulo 7)»), and the chain before it. */
function splitModulus(line: string): { chain: string; m: bigint | null } {
  const br = /\[([0-9]+)\]$/.exec(line);
  if (br) {
    return { chain: line.slice(0, br.index), m: big(Number(br[1])) };
  }
  const md = /\(mod(?:ulo)?([0-9]+)\)$/.exec(line);
  if (md) {
    return { chain: line.slice(0, md.index), m: big(Number(md[1])) };
  }
  return { chain: line, m: null };
}

/** The sides and the links between them («=» or «≡»). */
function chainOf(chain: string): { sides: string[]; links: string[] } {
  const sides: string[] = [];
  const links: string[] = [];
  let cur = '';
  for (const c of chain) {
    if (c === '=' || c === '≡') {
      sides.push(cur);
      links.push(c);
      cur = '';
    } else {
      cur += c;
    }
  }
  sides.push(cur);
  return { sides, links };
}

/** a^e ≡ a^(e mod n) [n]: the exponent reduced modulo n, not modulo the period. */
function exponentModN(a: IntExpr, b: IntExpr, m: bigint): boolean {
  if (a.k !== 'pow' || b.k !== 'pow') {
    return false;
  }
  try {
    const e = evalInt(a.b);
    return sameInt(a.a, b.a) && evalInt(b.b) === mod(e, m) && e !== evalInt(b.b);
  } catch {
    return false;
  }
}

function judgeCongruence(
  spec: ExprSpec,
  arg: Extract<ArithLineArg, { kind: 'congruence' }>,
  line: string,
): ExprVerdict {
  const ls = names(arg.letters);
  const envs = samplesOf(arg.letters ?? []);
  const ref = readIntExpr(arg.ref, ls);
  if (!ref) {
    throw new EngineError(`arith congruence: ${arg.ref} does not read in ${ls.join(', ')}`);
  }
  const { chain, m: written } = splitModulus(line);
  const { sides, links } = chainOf(chain);
  if (links.includes('≡') && written === null) {
    return UNREADABLE;
  }
  const xs = sides.map(s => readIntExpr(s, ls));
  if (xs.some(x => x === null) || sides.length < 2) {
    return UNREADABLE;
  }
  const es = xs as IntExpr[];
  const m = written ?? big(arg.modulus);
  for (let i = 0; i < links.length; i += 1) {
    const exact = links[i] === '=';
    if (!holds(es[i]!, es[i + 1]!, envs, exact ? undefined : m)) {
      if (!exact && exponentModN(es[i]!, es[i + 1]!, m)) {
        return wrong('ar_exponent_mod_n');
      }
      return { kind: 'mismatch', at: i };
    }
  }
  const asked = big(arg.modulus);
  // Another modulus, or no «≡» at all: a true line on the way (2026 = 3 × 675 + 1).
  if (m !== asked || !links.includes('≡')) {
    return accepted(false);
  }
  const first = es[0]!;
  const last = es[es.length - 1]!;
  const aboutRef = holds(first, ref, envs, asked);
  if (!aboutRef) {
    return accepted(false);
  }
  if (holds(last, readIntExpr(String(arg.target))!, envs, asked)) {
    const v = isPlainNumber(last) ? evalInt(last) : null;
    return accepted(v !== null && v >= B0 && v < asked);
  }
  // Cannot happen with a true chain from ref; kept for a known wrong value.
  const slip = spec.knownWrong.find(w => {
    const x = readIntExpr(w.expr, ls);
    return x !== null && holds(x, last, envs, asked);
  })?.id;
  return wrong(slip);
}

/** «n ≡ 0 [3] ∨ n ≡ 2 [3]», «x ≡ 7 [12]»: the residues modulo the step's modulus. */
function judgeResidues(arg: Extract<ArithLineArg, { kind: 'residues' }>, line: string): ExprVerdict {
  const M = big(arg.modulus);
  const got = new Set<string>();
  for (const part of line.split(/∨|ou/)) {
    const { chain, m } = splitModulus(part);
    const { sides, links } = chainOf(chain);
    if (m === null || links.length !== 1 || links[0] !== '≡' || sides[0] !== arg.letter) {
      return UNREADABLE;
    }
    const r = readIntExpr(sides[1]!);
    if (!r || M % m !== B0) {
      return r ? wrong() : UNREADABLE;
    }
    const v = mod(evalInt(r), m);
    for (let x = v; x < M; x += m) {
      got.add(x.toString());
    }
  }
  const want = new Set(arg.target.map(t => mod(big(t), M).toString()));
  return got.size === want.size && [...got].every(g => want.has(g)) ? accepted(true) : wrong();
}

function judgeDivides(arg: Extract<ArithLineArg, { kind: 'divides' }>, line: string): ExprVerdict {
  const ls = names(arg.letters);
  const envs = samplesOf(arg.letters ?? []);
  const parts = line.split('|');
  if (parts.length !== 2) {
    return UNREADABLE;
  }
  const d = readIntExpr(parts[0]!);
  const e = readIntExpr(parts[1]!, ls);
  const ref = readIntExpr(arg.ref, ls);
  if (!d || !e || !ref) {
    return UNREADABLE;
  }
  const dv = evalSafe(d);
  if (dv === null || dv === B0) {
    return UNREADABLE;
  }
  if (!holds(e, readIntExpr('0')!, envs, dv)) {
    return wrong();
  }
  return accepted(dv === big(arg.d) && holds(e, ref, envs));
}

// ---------------------------------------------------------------------------
// Solutions of ax + by = c.

function judgeSolutions(arg: Extract<ArithLineArg, { kind: 'solutions' }>, line: string): ExprVerdict {
  const a = big(arg.a);
  const b = big(arg.b);
  const c = big(arg.c);
  const want = dioph(a, b, c);
  // «S = ∅» when there is none.
  if (!want) {
    return /(^|=)∅$/.test(line) || /\{\}$/.test(line) ? accepted(true) : wrong();
  }
  const m = /\(([^()]*(?:\([^()]*\)[^()]*)*)\)\}?$/.exec(line);
  const parts = m?.[1]?.split(';');
  if (!parts || parts.length !== 2) {
    return UNREADABLE;
  }
  const letter = [...new Set((m![1]!.match(/[a-z]/g) ?? []))];
  if (letter.length !== 1) {
    return UNREADABLE;
  }
  const k = letter[0]!;
  const px = readIntExpr(parts[0]!, [k]);
  const py = readIntExpr(parts[1]!, [k]);
  if (!px || !py) {
    return UNREADABLE;
  }
  const at = (e: IntExpr, t: number) => evalInt(e, { [k]: big(t) });
  const x0 = at(px, 0);
  const y0 = at(py, 0);
  const dx = at(px, 1) - x0;
  const dy = at(py, 1) - y0;
  // Affine in k: the third point is on the line.
  if (at(px, 2) !== x0 + dx + dx || at(py, 2) !== y0 + dy + dy || at(px, -3) !== x0 - big(3) * dx) {
    return wrong();
  }
  const solves = (t: number) => a * at(px, t) + b * at(py, t) === c;
  if (![-2, 0, 1, 5].every(solves)) {
    // The step taken with the wrong sign: 13x = 8y read as x = 8k, y = −13k.
    const flipped = a * x0 + b * y0 === c && a * dx - b * dy === B0;
    return wrong(flipped ? 'ar_dioph_sign' : undefined);
  }
  // Every solution: the step is ±(b/d, −a/d), not a multiple of it.
  if (abs(dx) !== abs(want.dx)) {
    return wrong(abs(dx) > abs(want.dx) ? 'ar_dioph_not_divided' : undefined);
  }
  return accepted(true);
}

// ---------------------------------------------------------------------------
// A fraction made irreducible.

/** «p/q», «(42*14)/(42*33)», «14»: numerator and denominator, or null. */
function readFraction(side: string): [bigint, bigint] | null {
  let s = side;
  // ((588)/(1386)) as the editor serialises a fraction: the outer brackets off.
  while (s.startsWith('(') && s.endsWith(')') && closes(s) === s.length - 1) {
    s = s.slice(1, -1);
  }
  let depth = 0;
  let at = -1;
  for (let i = 0; i < s.length; i += 1) {
    const c = s[i];
    depth += c === '(' ? 1 : c === ')' ? -1 : 0;
    if (c === '/' && depth === 0) {
      if (at >= 0) {
        return null;
      }
      at = i;
    }
  }
  const num = readIntExpr(at < 0 ? s : s.slice(0, at));
  const den = at < 0 ? readIntExpr('1') : readIntExpr(s.slice(at + 1));
  const n = num ? evalSafe(num) : null;
  const d = den ? evalSafe(den) : null;
  return n === null || d === null || d === B0 ? null : [n, d];
}

/** A side «(1386 × 588)/42» that divides exactly, as its whole value; else null. */
function exactQuotient(side: string): IntExpr | null {
  const f = readFraction(side);
  return f === null || f[1] === B0 || f[0] % f[1] !== B0 ? null : { k: 'num', v: f[0] / f[1] };
}

/** The index of the bracket that closes the one at 0. */
function closes(s: string): number {
  let depth = 0;
  for (let i = 0; i < s.length; i += 1) {
    depth += s[i] === '(' ? 1 : s[i] === ')' ? -1 : 0;
    if (depth === 0) {
      return i;
    }
  }
  return -1;
}

function judgeFraction(arg: Extract<ArithLineArg, { kind: 'fraction' }>, line: string): ExprVerdict {
  const sides = line.split('=').map(readFraction);
  if (sides.some(x => x === null)) {
    return UNREADABLE;
  }
  const fs = sides as [bigint, bigint][];
  const same = (a: [bigint, bigint], b: [bigint, bigint]) => a[0] * b[1] === a[1] * b[0];
  for (let i = 0; i + 1 < fs.length; i += 1) {
    if (!same(fs[i]!, fs[i + 1]!)) {
      return { kind: 'mismatch', at: i };
    }
  }
  const last = fs[fs.length - 1]!;
  if (!same(last, [big(arg.p), big(arg.q)])) {
    return wrong();
  }
  const lastText = line.split('=').pop()!;
  const plain = /^\(?[0-9]+\)?(\/\(?[0-9]+\)?)?$/.test(lastText.replace(/[()]/g, ''));
  return accepted(plain && gcd(last[0], last[1]) === B1 && last[1] > B0);
}

// ---------------------------------------------------------------------------
// A residue table (ArithBoards).

/** The residues of expr modulo n for letter = 0 … n − 1 (the engine's row of the table). */
export function residueRow(letter: string, expr: string, modulus: number): number[] {
  const e = readIntExpr(expr, [letter]);
  if (!e || modulus < 2) {
    throw new EngineError(`residue table: ${expr} does not read in ${letter}`);
  }
  const m = big(modulus);
  return Array.from({ length: modulus }, (_, x) => Number(evalMod(e, m, { [letter]: big(x) })));
}

/** The line ArithBoards sends for a filled table. */
export const encodeResidueTable = (expr: string, modulus: number, cells: readonly (number | null)[]): string =>
  `residues(${expr};${modulus})=${cells.map(c => (c === null ? '?' : String(c))).join(';')}`;

const TABLE_LINE = /^residues\((.+);([0-9]+)\)=(.*)$/;

export const isResidueTableLine = (raw: string): boolean => TABLE_LINE.test(raw.replace(/\s+/g, ''));

function judgeTable(arg: Extract<ArithLineArg, { kind: 'table' }>, line: string): ExprVerdict {
  const m = TABLE_LINE.exec(line);
  if (!m || Number(m[2]) !== arg.modulus) {
    return UNREADABLE;
  }
  const want = residueRow(arg.letter, arg.expr, arg.modulus);
  const cells = m[3]!.split(';');
  if (cells.length !== arg.modulus) {
    return UNREADABLE;
  }
  if (cells.some(c => !/^[0-9]+$/.test(c))) {
    return accepted(false);
  }
  return cells.every((c, i) => Number(c) === want[i]) ? accepted(true) : wrong();
}

// ---------------------------------------------------------------------------

export function judgeArithLine(spec: ExprSpec, earlier: readonly string[], raw: string): ExprVerdict {
  const arg = spec.arith!;
  const line = clean(raw);
  if (line === '') {
    return UNREADABLE;
  }
  switch (arg.kind) {
    case 'division':
      return judgeDivision(big(arg.a), big(arg.b), dropName(line.split('='), []).join('='));
    case 'euclid':
      return judgeEuclid(big(arg.a), big(arg.b), earlier, line);
    case 'value':
      return judgeValue(spec, arg, line);
    case 'set':
      return judgeSet(arg, line);
    case 'identity':
      return judgeIdentity(arg, line);
    case 'congruence':
      return judgeCongruence(spec, arg, line);
    case 'residues':
      return judgeResidues(arg, line);
    case 'divides':
      return judgeDivides(arg, line);
    case 'solutions':
      return judgeSolutions(arg, line);
    case 'table':
      return judgeTable(arg, line);
    case 'fraction':
      return judgeFraction(arg, line);
  }
}

/** Content checks: is the written line right (final or not)? */
export function arithEqualsRef(spec: ExprSpec, expr: string): boolean {
  return judgeArithLine(spec, [], expr).kind === 'accepted';
}

/** Content checks: is the written line a finished answer of the step? */
export function arithFinal(spec: ExprSpec, expr: string, earlier: readonly string[] = []): boolean {
  const v = judgeArithLine(spec, earlier, expr);
  return v.kind === 'accepted' && v.final;
}


/** The pad of an arithmetic step (graph.ts `notationOf`, keys.ts ARITH rows). */
export interface ArithKeys {
  /** The line's letters (n, q, k, x). */
  letters?: readonly string[];
  /** ≡ and the brackets of [n]. */
  congruence?: boolean;
  /** PGCD( ; ) and PPCM( ; ); 'infix' (3ème): ∧ and PPCM( ; ). */
  gcd?: boolean | 'infix';
  /** ∣ (divides). */
  divides?: boolean;
  /** { } and «;». */
  sets?: boolean;
  /** ∈ and ℤ («k ∈ ℤ»). */
  integers?: boolean;
  /** ∨, drawn «ou», between residues. */
  or?: boolean;
}

/** What the pad shows for a step, from what its judge reads. */
export function arithKeysOf(arg: ArithLineArg): ArithKeys {
  const ls = (xs: readonly ArithLetter[] | undefined) => (xs ?? []).map(l => l.name);
  switch (arg.kind) {
    case 'division':
    case 'euclid':
      return {};
    case 'value':
      return arg.form === 'combo' || arg.form === 'primes' ? {} : { gcd: arg.infix ? 'infix' : true };
    case 'set':
      return { sets: true };
    case 'identity':
      return { letters: ls(arg.letters) };
    case 'congruence':
      return { congruence: true, ...((arg.letters ?? []).length > 0 && { letters: ls(arg.letters) }) };
    case 'residues':
      return { congruence: true, letters: [arg.letter], or: true };
    case 'divides':
      return { divides: true, ...((arg.letters ?? []).length > 0 && { letters: ls(arg.letters) }) };
    case 'solutions':
      return { sets: true, integers: true, letters: ['k'] };
    case 'table':
    case 'fraction':
      return {};
  }
}
