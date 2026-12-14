/**
 * Complex lines on the board (pack J, `line.complex`,
 * docs/content/PACK_J_PLAN.md (b)). A step about complex numbers is
 * written as a chain `a = b = c`, in i and the paper's names:
 *
 *   (1 + 5i)² = 1 + 10i + 25i² = −24 + 10i
 *   |z_A − z_B| = |1 + 5i| = √(1 + 25) = √26
 *   a = √3 + i = 2(√3/2 + i/2) = 2e^(iπ/6)
 *   arg(ab) ≡ arg a + arg b ≡ π/6 + π/2 ≡ 2π/3 [2π]
 *   (z − 2i)(z² − 2(1 + i)z − 4i) = z³ − (2 + 4i)z² + …     (z sampled)
 *   S = {1 + 2i ; 1 − 2i}
 *
 * Rules, as for the real lines (exprLine.ts):
 * - each side must equal the side before it; the first side must equal his
 *   last accepted line on this step, or the quantity the step asks (`ref`);
 * - a side is compared by value, at 10⁻¹² for a constant line and 10⁻⁹ at
 *   the sample points of its letters (z complex, x, y, θ, r real);
 * - an argument line (`angle`, or a line with ≡ … [2π]) compares modulo 2π;
 * - the step is finished when the last side is written in the step's form
 *   (algebraic a + ib, exponential re^(iθ) with r > 0, trigonometric
 *   r(cos θ + i sin θ), a real, an imaginary pure) or as one of its goals;
 * - a printed goal copied with no work (`given`) is skipped, not credited.
 *
 * Named slips: i² read as +1, a modulus with no root, a modulus with
 * (ib)², an argument with the wrong sign or off by π, the opposite, the
 * conjugate in place of the number, a negative modulus in front of e^(iθ),
 * and the content's own `knownWrong`. Nothing is generated and nothing
 * grades here: every value is computed by src/engine/complex.ts.
 */
import {
  c,
  carg,
  cconj,
  cmul,
  cneg,
  cabs,
  cdiv,
  csub,
  near,
  polyRoots,
  sameAngle,
  type C,
} from '../engine/complex';
import {
  complexLineLatex,
  cToString,
  evalC,
  evalSplit,
  hasI,
  normalizeComplexText,
  parseComplex,
  some,
  type CNode,
  type CScope,
} from '../engine/complexExpr';

export const COMPLEX_SLIPS = [
  'cx_i_squared',
  'cx_modulus_no_root',
  'cx_modulus_with_i',
  'cx_arg_sign',
  'cx_arg_plus_pi',
  'cx_opposite',
  'cx_conjugate',
  'cx_negative_modulus',
  'cx_missing_root',
  'cx_sqrt_negative',
] as const;
export type ComplexSlip = (typeof COMPLEX_SLIPS)[number];

export interface ComplexLetter {
  /** z (complex), or x, y, θ, r, b (real). */
  name: string;
  kind: 'complex' | 'real';
  /** Real letters: the interval sampled (θ: ]−π, π] by default, others [−5, 5]). */
  on?: readonly [number, number];
  /** Values the letter never takes (z ≠ −1, θ ≠ 0), as content texts. */
  exclude?: readonly string[];
}

export type ComplexForm =
  | 'algebraic'
  | 'exponential'
  | 'trig'
  | 'real'
  | 'imaginary'
  | 'any';

export interface ComplexSpec {
  /** What the step asks, in i and the step's names: `(1+5i)^2`, `abs(z_A-z_B)`, `arg(a)`. */
  ref: string;
  /**
   * The step's names and their values, in order (a later one may use an
   * earlier one and the letters): `{ z_A: '2+3i', a: 'sqrt(3)+i', "z'": '(z-i)/(z+1)' }`.
   */
  names?: Readonly<Record<string, string>>;
  letters?: readonly ComplexLetter[];
  /** The form that finishes the step. Absent: any right last side finishes. */
  form?: ComplexForm;
  /** Written forms that finish the step (compared as parsed, spaces and × do not count). */
  goals?: readonly string[];
  /** An argument: sides are compared modulo 2π. */
  angle?: boolean;
  /** The goal is printed (« Montrer que »): written alone, it is a copy of the question. */
  given?: boolean;
  /** The solutions of an equation step: `S = {…}` or `z = a ou z = b` finishes it. */
  solutions?: readonly string[];
  /** Known wrong values, by the slip they are. */
  knownWrong?: readonly { expr: string; id: string }[];
  /**
   * Names that may open a line alone, as a label (« δ = 1 + 5i »,
   * « z₁ = (3 + i + 1 + 5i)/2 = 2 + 3i »): that first side is dropped.
   */
  label?: readonly string[];
  /** The step asks a square root δ of this value (δ² = Δ): « δ = 1 + 5i » or « Δ = (1 + 5i)² ». */
  sqrtOf?: string;
  /** The step's equation « L = R » in its complex letter: ⟺ chains start from it. */
  equation?: string;
  /**
   * A set of points in x and y (z = x + iy, the letters x and y real; pack J,
   * 4s-ct-cpx-1 4b): his ⟺ chain goes from `start` (|z − z_A| = |z − z_B|)
   * to `goal` (x + 5y − 4 = 0). Each statement « L = R » stands for L − R,
   * or |A|² − |B|² when both sides are moduli (or a modulus and r ≥ 0); a link holds when the two are
   * the same up to a non-zero constant, at every sample.
   */
  plane?: { start: string; goal: string };
}

export type ComplexVerdict =
  | { kind: 'unreadable' }
  | { kind: 'unchanged' }
  | { kind: 'undetermined' }
  | { kind: 'accepted'; final: boolean; jumped: boolean }
  | { kind: 'skipped'; what: 'start' }
  /** Two sides of his own line that differ (`at`: the index of the side that does not hold). */
  | { kind: 'mismatch'; at: number; slip?: string }
  | { kind: 'wrong'; slip?: string };

// ---------------------------------------------------------------------------
// Samples

const COMPLEX_SAMPLES: readonly C[] = [
  c(1, 1),
  c(2, -1),
  c(-1, 2),
  c(0.5, 0.3),
  c(-1.5, -0.7),
  c(3, 0.25),
  c(-0.4, 1.9),
  c(1.3, -2.2),
];
const REAL_SAMPLES = [0.37, 1.21, -0.83, 2.05, -1.6, 0.92, -2.4, 2.71];
const ANGLE_SAMPLES = [0.37, 1.21, -0.83, 2.05, -1.6, 0.92, -2.4, 2.71, 3.0];

interface Context {
  names: readonly string[];
  /** One scope per sample: the letters, then the names. */
  scopes: CScope[];
  /** Constants only: a single exact-tolerance comparison. */
  constant: boolean;
  letterNames: readonly string[];
  complexLetters: readonly string[];
}

function inside(v: number, on: readonly [number, number] | undefined, def: [number, number]): boolean {
  const [lo, hi] = on ?? def;
  return v > lo && v < hi;
}

function contextOf(spec: ComplexSpec): Context | null {
  const letters = spec.letters ?? [];
  const nameKeys = Object.keys(spec.names ?? {});
  const all = [...letters.map(l => l.name), ...nameKeys];
  const parsedNames: [string, CNode][] = [];
  for (const k of nameKeys) {
    const p = parseComplex(spec.names![k]!, { names: all });
    if (!p.ok) {
      return null;
    }
    parsedNames.push([k, p.ast]);
  }
  const n = letters.length === 0 ? 1 : 8;
  const scopes: CScope[] = [];
  for (let s = 0; scopes.length < n && s < 24; s++) {
    const scope: Record<string, C> = {};
    let ok = true;
    for (const [j, l] of letters.entries()) {
      let v: C;
      if (l.kind === 'complex') {
        const base = COMPLEX_SAMPLES[(s + 3 * j) % COMPLEX_SAMPLES.length]!;
        v = s >= COMPLEX_SAMPLES.length ? c(base.re * 1.37 - 0.2, base.im * 0.71 + 0.3) : base;
      } else {
        const isAngle = /^[θαφt]$/.test(l.name);
        const pool = isAngle ? ANGLE_SAMPLES : REAL_SAMPLES;
        const raw = pool[(s + 2 * j) % pool.length]! * (s >= pool.length ? 0.61 : 1);
        const def: [number, number] = isAngle ? [-Math.PI, Math.PI] : [-5, 5];
        if (!inside(raw, l.on, def)) {
          const [lo, hi] = l.on ?? def;
          // fold into the interval
          v = c(lo + (((raw - lo) % (hi - lo)) + (hi - lo)) % (hi - lo));
          if (!(v.re > lo && v.re < hi)) {
            ok = false;
          }
        } else {
          v = c(raw);
        }
      }
      for (const ex of l.exclude ?? []) {
        const p = parseComplex(ex);
        if (p.ok && near(evalC(p.ast, {}), v, 1e-2)) {
          ok = false;
        }
      }
      scope[l.name] = v;
    }
    if (!ok) {
      continue;
    }
    for (const [k, ast] of parsedNames) {
      scope[k] = evalC(ast, scope);
    }
    scopes.push(scope);
  }
  return {
    names: all,
    scopes,
    constant: letters.length === 0,
    letterNames: letters.map(l => l.name),
    complexLetters: letters.filter(l => l.kind === 'complex').map(l => l.name),
  };
}

const valuesOf = (ast: CNode, ctx: Context): C[] => ctx.scopes.map(s => evalC(ast, s));
const defined = (v: C) => Number.isFinite(v.re) && Number.isFinite(v.im);

/** 'same' | 'differ' | 'none' (no sample defined on both). */
function compare(a: C[], b: C[], ctx: Context, mod: number | null): 'same' | 'differ' | 'none' {
  const tol = ctx.constant ? 1e-12 : 1e-9;
  let both = 0;
  for (let k = 0; k < a.length; k++) {
    const x = a[k]!;
    const y = b[k]!;
    if (!defined(x) || !defined(y)) {
      if (ctx.constant && defined(x) !== defined(y)) {
        return 'differ';
      }
      continue;
    }
    both++;
    const ok =
      mod !== null
        ? Math.abs(x.im) < 1e-9 && Math.abs(y.im) < 1e-9 && sameAngle(x.re, y.re, mod)
        : near(x, y, tol);
    if (!ok) {
      return 'differ';
    }
  }
  const need = ctx.constant ? 1 : Math.min(4, a.length);
  return both >= need ? 'same' : 'none';
}

// ---------------------------------------------------------------------------
// Forms (on the side as he wrote it)

function realWritten(n: CNode, ctx: Context): boolean {
  if (hasI(n) || some(n, m => m.t === 'var' && ctx.complexLetters.includes(m.name))) {
    return false;
  }
  return valuesOf(n, ctx).every(v => !defined(v) || Math.abs(v.im) <= 1e-9 * Math.max(1, Math.abs(v.re)));
}

function unparen(n: CNode): CNode {
  if (n.t === 'bin' && n.paren) {
    return { t: 'bin', op: n.op, a: n.a, b: n.b };
  }
  return n;
}

/** The top-level terms of a sum, with their signs; a parenthesized sum is one term. */
function terms(n: CNode): CNode[] {
  return flatTerms(unparen(n));
}
function flatTerms(m: CNode): CNode[] {
  if (m.t === 'bin' && (m.op === '+' || m.op === '-') && !m.paren) {
    const right = m.op === '-' ? ({ t: 'neg', a: m.b } as CNode) : m.b;
    return [...flatTerms(m.a), ...flatTerms(right)];
  }
  return [m];
}

/** b·i written with one i: i, 5i, i√3, −2i, 5i/2, i(√3 − 1). */
function imaginaryTerm(n: CNode, ctx: Context): boolean {
  switch (n.t) {
    case 'i':
      return true;
    case 'neg':
      return imaginaryTerm(n.a, ctx);
    case 'bin':
      if (n.op === '*') {
        return (
          (imaginaryTerm(n.a, ctx) && realWritten(n.b, ctx)) ||
          (realWritten(n.a, ctx) && imaginaryTerm(n.b, ctx))
        );
      }
      if (n.op === '/') {
        return imaginaryTerm(n.a, ctx) && realWritten(n.b, ctx);
      }
      return false;
    default:
      return false;
  }
}

function algebraic(n: CNode, ctx: Context): boolean {
  const ts = terms(n);
  let re = 0;
  let im = 0;
  for (const t of ts) {
    if (realWritten(t, ctx)) {
      re++;
    } else if (imaginaryTerm(t, ctx)) {
      im++;
    } else {
      return false;
    }
  }
  return re <= 1 && im <= 1;
}

/** e^(W) with W imaginary pure (written with i). */
function expFactor(n: CNode, ctx: Context): boolean {
  if (n.t === 'bin' && n.op === '^' && n.a.t === 'e') {
    return hasI(n.b) && valuesOf(n.b, ctx).every(v => !defined(v) || Math.abs(v.re) < 1e-9);
  }
  if (n.t === 'call' && n.fn === 'exp') {
    return hasI(n.a) && valuesOf(n.a, ctx).every(v => !defined(v) || Math.abs(v.re) < 1e-9);
  }
  return false;
}

/** The real factor R in front of e^(iθ) or (cos θ + i sin θ), or 'one'; null if not this shape. */
function polarShape(
  n: CNode,
  ctx: Context,
  unit: (m: CNode) => boolean,
): CNode | 'one' | null {
  const m = unparen(n);
  if (unit(m)) {
    return 'one';
  }
  if (m.t === 'neg') {
    const inner = polarShape(m.a, ctx, unit);
    return inner === null ? null : { t: 'neg', a: inner === 'one' ? { t: 'num', value: 1, text: '1' } : inner };
  }
  if (m.t === 'bin' && m.op === '*') {
    if (unit(unparen(m.b)) && realWritten(m.a, ctx)) {
      return m.a;
    }
    if (unit(unparen(m.a)) && realWritten(m.b, ctx)) {
      return m.b;
    }
  }
  return null;
}

/** cos(A) + i·sin(B) with A = B. */
function trigUnit(n: CNode, ctx: Context): boolean {
  const ts = terms(n);
  if (ts.length !== 2) {
    return false;
  }
  const [a, b] = ts as [CNode, CNode];
  if (a.t !== 'call' || a.fn !== 'cos') {
    return false;
  }
  const sinArg = sinOfImag(b);
  if (!sinArg) {
    return false;
  }
  return realWritten(a.a, ctx) && compare(valuesOf(a.a, ctx), valuesOf(sinArg, ctx), ctx, null) === 'same';
}
function sinOfImag(n: CNode): CNode | null {
  if (n.t === 'bin' && n.op === '*') {
    if (n.a.t === 'i' && n.b.t === 'call' && n.b.fn === 'sin') {
      return n.b.a;
    }
    if (n.b.t === 'i' && n.a.t === 'call' && n.a.fn === 'sin') {
      return n.a.a;
    }
  }
  return null;
}

type FormCheck = 'yes' | 'no' | 'negative';

function inForm(n: CNode, form: ComplexForm, ctx: Context): FormCheck {
  switch (form) {
    case 'any':
      return 'yes';
    case 'real':
      return realWritten(n, ctx) ? 'yes' : 'no';
    case 'imaginary':
      return terms(n).length === 1 && imaginaryTerm(unparen(n), ctx) ? 'yes' : 'no';
    case 'algebraic':
      return algebraic(n, ctx) ? 'yes' : 'no';
    case 'exponential':
    case 'trig': {
      const unit =
        form === 'exponential'
          ? (m: CNode) => expFactor(m, ctx)
          : (m: CNode) => m.t === 'bin' && trigUnit(m, ctx);
      const r = polarShape(n, ctx, unit);
      if (r === null) {
        return 'no';
      }
      if (r === 'one') {
        return 'yes';
      }
      const vals = valuesOf(r, ctx).filter(defined);
      return vals.length > 0 && vals.every(v => v.re > 0) ? 'yes' : 'negative';
    }
  }
}

// ---------------------------------------------------------------------------
// Splitting a line

const squash = (s: string): string => s.replace(/\s+/g, '').replace(/[×·*]/g, '');

interface Split {
  sides: string[];
  /** The modulus of a congruence (2π, π), or null. */
  mod: number | null;
}

function splitSides(raw: string): Split | null {
  let text = raw.replace(/−/g, '-');
  let mod: number | null = null;
  const tail = /\s*\[\s*(\d*)\s*(?:π|pi)\s*\]\s*$/.exec(text);
  if (tail) {
    mod = (tail[1] ? Number(tail[1]) : 1) * Math.PI;
    text = text.slice(0, tail.index);
  }
  const sides: string[] = [];
  let depth = 0;
  let start = 0;
  let cong = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!;
    if (ch === '(' || ch === '{') {
      depth++;
    } else if (ch === ')' || ch === '}') {
      depth--;
      if (depth < 0) {
        return null;
      }
    } else if (depth === 0 && (ch === '=' || ch === '≡')) {
      cong = cong || ch === '≡';
      sides.push(text.slice(start, i));
      start = i + 1;
    }
  }
  sides.push(text.slice(start));
  if (depth !== 0 || sides.some(s => s.trim() === '')) {
    return null;
  }
  return { sides, mod: mod ?? (cong ? 2 * Math.PI : null) };
}

// ---------------------------------------------------------------------------
// Solution sets: S = {a ; b}, z = a ou z = b

function setValues(raw: string, ctx: Context, spec: ComplexSpec, at = 0): C[] | null {
  const t = raw.trim();
  const set = /^S\s*=\s*\{(.*)\}$/.exec(t);
  let parts: string[];
  if (set) {
    parts = set[1]!.split(';');
  } else if (/\sou\s|∨/.test(t)) {
    const letter = spec.letters?.find(l => l.kind === 'complex')?.name ?? 'z';
    parts = [];
    for (const piece of t.split(/\sou\s|∨/)) {
      const m = new RegExp(`^\\s*${letter}\\s*=(.*)$`).exec(piece);
      if (!m) {
        return null;
      }
      parts.push(m[1]!);
    }
  } else {
    return null;
  }
  const out: C[] = [];
  for (const p of parts) {
    const parsed = parseComplex(p.trim(), { names: ctx.names });
    if (!parsed.ok) {
      return null;
    }
    out.push(evalC(parsed.ast, ctx.scopes[at] ?? ctx.scopes[0]!));
  }
  return out;
}

function judgeSet(spec: ComplexSpec, ctx: Context, raw: string): ComplexVerdict | null {
  if (!spec.solutions) {
    return null;
  }
  const got = setValues(raw, ctx, spec);
  if (!got) {
    return null;
  }
  const want: C[] = [];
  for (const s of spec.solutions) {
    const p = parseComplex(s, { names: ctx.names });
    if (!p.ok) {
      return { kind: 'unreadable' };
    }
    want.push(evalC(p.ast, ctx.scopes[0]!));
  }
  const inWant = got.every(g => want.some(w => near(g, w, 1e-12)));
  const covers = want.every(w => got.some(g => near(g, w, 1e-12)));
  if (inWant && covers) {
    return { kind: 'accepted', final: true, jumped: false };
  }
  return inWant ? { kind: 'wrong', slip: 'cx_missing_root' } : { kind: 'wrong' };
}

// ---------------------------------------------------------------------------
// Slips on a wrong side

function slipOf(
  prevAst: CNode | null,
  curAst: CNode,
  prev: C[],
  cur: C[],
  ctx: Context,
  mod: number | null,
  spec: ComplexSpec,
): string | undefined {
  for (const w of spec.knownWrong ?? []) {
    const p = parseComplex(w.expr, { names: ctx.names });
    if (p.ok && compare(valuesOf(p.ast, ctx), cur, ctx, mod) === 'same') {
      return w.id;
    }
  }
  const map = (f: (v: C) => C) => prev.map(f);
  const same = (xs: C[], m: number | null = mod) => compare(xs, cur, ctx, m) === 'same';
  if (mod !== null) {
    if (same(map(v => c(-v.re)))) {
      return 'cx_arg_sign';
    }
    if (same(map(v => c(v.re + Math.PI)))) {
      return 'cx_arg_plus_pi';
    }
    return undefined;
  }
  if (prevAst) {
    const split = ctx.scopes.map(s => evalSplit(prevAst, s));
    if (hasI(prevAst) && split.some(defined) && same(split) && !same(prev)) {
      return 'cx_i_squared';
    }
    const top = unparen(prevAst);
    if (top.t === 'call' && top.fn === 'abs') {
      const inner = valuesOf(top.a, ctx);
      const curTop = unparen(curAst);
      // √(a² + (ib)²) = √(a² − b²): the root of the wrong sum, even when it is negative
      if (
        curTop.t === 'call' &&
        curTop.fn === 'sqrt' &&
        compare(
          inner.map(v => c(v.re * v.re - v.im * v.im)),
          valuesOf(curTop.a, ctx),
          ctx,
          null,
        ) === 'same'
      ) {
        return 'cx_modulus_with_i';
      }
      if (same(inner.map(v => c(Math.sqrt(v.re * v.re - v.im * v.im))))) {
        return 'cx_modulus_with_i';
      }
      if (same(inner.map(v => c(v.re * v.re + v.im * v.im)))) {
        return 'cx_modulus_no_root';
      }
    }
  }
  if (prev.every(v => !defined(v) || Math.abs(v.im) < 1e-12) && same(map(v => c(v.re * v.re)))) {
    return 'cx_modulus_no_root';
  }
  if (prev.some(v => cabs(v) > 1e-9) && same(map(cneg))) {
    return 'cx_opposite';
  }
  if (prev.some(v => Math.abs(v.im) > 1e-9) && same(map(cconj))) {
    return 'cx_conjugate';
  }
  return undefined;
}

// ---------------------------------------------------------------------------
// The judge

/** The step's value at each sample, as a list (the ref read with the names). */
export function complexRefValues(spec: ComplexSpec): C[] | null {
  const ctx = contextOf(spec);
  if (!ctx) {
    return null;
  }
  const p = parseComplex(spec.ref, { names: ctx.names });
  return p.ok ? valuesOf(p.ast, ctx) : null;
}

export function judgeComplexLine(
  spec: ComplexSpec,
  accepted: readonly string[],
  raw: string,
): ComplexVerdict {
  const v = judgeLine(spec, accepted, raw);
  const unnamed =
    v.kind === 'undetermined' || ((v.kind === 'wrong' || v.kind === 'mismatch') && v.slip === undefined);
  if (unnamed && hasSqrtOfNegative(spec, raw)) {
    // √(−9): the root of a negative real is not written (PACK_J_PLAN (e) 3).
    return { kind: 'wrong', slip: 'cx_sqrt_negative' };
  }
  return v;
}

function hasSqrtOfNegative(spec: ComplexSpec, raw: string): boolean {
  const ctx = contextOf(spec);
  if (!ctx || !/sqrt|√/.test(raw)) {
    return false;
  }
  return raw
    .split(/⟺|⇔|<=>|=|≡|\sou\s|∨/)
    .some(side => {
      const p = parseComplex(side.trim(), { names: ctx.names });
      return p.ok && sqrtOfNegative(p.ast, ctx);
    });
}

function judgeLine(
  spec: ComplexSpec,
  accepted: readonly string[],
  raw: string,
): ComplexVerdict {
  const ctx = contextOf(spec);
  if (!ctx || ctx.scopes.length === 0) {
    return { kind: 'undetermined' };
  }
  if (accepted.some(a => squash(a) === squash(raw))) {
    return { kind: 'unchanged' };
  }
  if (spec.plane) {
    return judgePlane(spec.plane, ctx, accepted, raw);
  }
  if (EQUIV.test(raw)) {
    return judgeEquiv(spec, ctx, accepted, raw);
  }
  const set = judgeSet(spec, ctx, raw);
  if (set) {
    return set;
  }
  const split = splitSides(raw);
  if (!split) {
    return { kind: 'unreadable' };
  }
  const asts: CNode[] = [];
  for (const s of dropLabel(split.sides, spec)) {
    const p = parseComplex(s.trim(), { names: ctx.names });
    if (!p.ok) {
      return { kind: 'unreadable' };
    }
    asts.push(p.ast);
  }
  if (spec.sqrtOf !== undefined) {
    return judgeSqrt(spec, ctx, asts);
  }
  if (spec.solutions && !asts.some(a => usesLetter(a, ctx))) {
    return judgeRoot(spec, ctx, accepted, asts);
  }
  const mod = spec.angle ? split.mod ?? 2 * Math.PI : split.mod;
  const refP = parseComplex(spec.ref, { names: ctx.names });
  if (!refP.ok) {
    return { kind: 'undetermined' };
  }
  const ref = valuesOf(refP.ast, ctx);

  // Where the line starts: his last accepted line, else the ref.
  const last = lastSideOf(accepted[accepted.length - 1], ctx);
  const values = asts.map(a => valuesOf(a, ctx));
  const first = values[0]!;
  let jumped = false;
  let startAst: CNode | null = last?.ast ?? refP.ast;
  if (last && compare(last.values, first, ctx, mod) === 'same') {
    // continues his line
  } else if (compare(ref, first, ctx, mod) === 'same') {
    jumped = last !== null;
    startAst = refP.ast;
  } else {
    const r = compare(last?.values ?? ref, first, ctx, mod);
    if (r === 'none') {
      return { kind: 'undetermined' };
    }
    return {
      kind: 'wrong',
      ...optional(slipOf(startAst, asts[0]!, last?.values ?? ref, first, ctx, mod, spec)),
    };
  }
  for (let k = 1; k < values.length; k++) {
    const r = compare(values[k - 1]!, values[k]!, ctx, mod);
    if (r === 'none') {
      return { kind: 'undetermined' };
    }
    if (r === 'differ') {
      return {
        kind: 'mismatch',
        at: k,
        ...optional(slipOf(asts[k - 1]!, asts[k]!, values[k - 1]!, values[k]!, ctx, mod, spec)),
      };
    }
  }
  const lastAst = asts[asts.length - 1]!;
  const lastVals = values[values.length - 1]!;
  if (compare(ref, lastVals, ctx, mod) !== 'same') {
    // A right line on the way to something else (his own road).
    return { kind: 'accepted', final: false, jumped };
  }
  const goalHit = (spec.goals ?? []).some(g => {
    const p = parseComplex(g, { names: ctx.names });
    return p.ok && cToString(p.ast) === cToString(lastAst);
  });
  const form = inForm(lastAst, spec.form ?? 'any', ctx);
  if (form === 'negative') {
    return { kind: 'accepted', final: false, jumped };
  }
  const finished = spec.goals && spec.goals.length > 0 && !spec.form ? goalHit : goalHit || form === 'yes';
  if (finished && spec.given && accepted.length === 0 && asts.length <= 2 && isCopy(asts, refP.ast, ctx)) {
    return { kind: 'skipped', what: 'start' };
  }
  return { kind: 'accepted', final: finished, jumped };
}

/** The goal written with no step between it and the question: «a = 2e^(iπ/6)» alone. */
function isCopy(asts: CNode[], ref: CNode, _ctx: Context): boolean {
  if (asts.length === 1) {
    return true;
  }
  // label = goal: the label is the ref itself (a name or the asked quantity).
  return cToString(asts[0]!) === cToString(ref) || asts[0]!.t === 'var';
}

function lastSideOf(line: string | undefined, ctx: Context): { ast: CNode; values: C[] } | null {
  if (line === undefined) {
    return null;
  }
  const s = splitSides(line);
  const side = s?.sides[s.sides.length - 1];
  if (!side) {
    return null;
  }
  const p = parseComplex(side.trim(), { names: ctx.names });
  return p.ok ? { ast: p.ast, values: valuesOf(p.ast, ctx) } : null;
}

const optional = (slip: string | undefined) => (slip ? { slip } : {});

/** For the content check at load: the step's value is the ref's, and every goal equals it. */
export function checkComplexSpec(spec: ComplexSpec): string[] {
  const errors: string[] = [];
  const ctx = contextOf(spec);
  if (!ctx) {
    return ['a name does not read'];
  }
  const refP = parseComplex(spec.ref, { names: ctx.names });
  if (!refP.ok) {
    return [`ref does not read: ${spec.ref}`];
  }
  const ref = valuesOf(refP.ast, ctx);
  const mod = spec.angle ? 2 * Math.PI : null;
  for (const g of spec.goals ?? []) {
    const p = parseComplex(g, { names: ctx.names });
    if (!p.ok) {
      errors.push(`goal does not read: ${g}`);
    } else if (compare(ref, valuesOf(p.ast, ctx), ctx, mod) !== 'same') {
      errors.push(`goal ${g} is not the ref's value`);
    } else if (spec.form && inForm(p.ast, spec.form, ctx) !== 'yes') {
      errors.push(`goal ${g} is not in ${spec.form} form`);
    }
  }
  for (const w of spec.knownWrong ?? []) {
    const p = parseComplex(w.expr, { names: ctx.names });
    if (!p.ok) {
      errors.push(`knownWrong does not read: ${w.expr}`);
    } else if (compare(ref, valuesOf(p.ast, ctx), ctx, mod) === 'same') {
      errors.push(`knownWrong ${w.expr} is right`);
    }
  }
  return errors;
}

/** Principal argument of the ref, for a reveal: a float. */
export const argOf = (v: C): number => carg(v);

// ---------------------------------------------------------------------------
// The board (frame.ts): the verdicts of the system / trig / poly judges

export type ComplexBoardVerdict =
  | { kind: 'unreadable' }
  | { kind: 'unchanged' }
  | { kind: 'skipped'; what: 'start' }
  | { kind: 'accepted'; final: boolean }
  | { kind: 'wrong'; slip?: string };

/** The judge's verdict in the board's words: a side that differs is a wrong line; no sample is unreadable. */
export function judgeComplexBoardLine(
  spec: ComplexSpec,
  accepted: readonly string[],
  raw: string,
): ComplexBoardVerdict {
  const v = judgeComplexLine(spec, accepted, raw);
  switch (v.kind) {
    case 'undetermined':
      return { kind: 'unreadable' };
    case 'mismatch':
      return v.slip ? { kind: 'wrong', slip: v.slip } : { kind: 'wrong' };
    case 'accepted':
      return { kind: 'accepted', final: v.final };
    default:
      return v;
  }
}

/** What «montre-moi» shows: the step's first goal, else the asked quantity. */
export function complexReveal(spec: ComplexSpec): string {
  const names = [...(spec.letters ?? []).map(l => l.name), ...Object.keys(spec.names ?? {})];
  if (spec.solutions) {
    return `S = \\left\\{ ${spec.solutions.map(s => complexLineLatex(s, names)).join(' \\ ; \\ ')} \\right\\}`;
  }
  const goal = spec.goals?.[0];
  return complexLineLatex(goal ? `${spec.ref} = ${goal}` : spec.ref, names);
}

// ---------------------------------------------------------------------------
// Pack J2 (tpl.complex_equation): labels, δ, roots, ⟺ chains, √ of a negative

const EQUIV = /⟺|⇔|<=>/;

/** z₁, z_1, z_{1} are one label. */
const labelKey = (s: string): string => normalizeComplexText(squash(s)).replace(/[_{}]/g, '');

/** « δ = 1 + 5i »: a first side that is one of the step's labels is dropped. */
function dropLabel(sides: readonly string[], spec: ComplexSpec): string[] {
  if (sides.length >= 2 && spec.label && spec.label.some(l => labelKey(l) === labelKey(sides[0]!))) {
    return sides.slice(1);
  }
  return [...sides];
}

/** A complex or real letter of the step in this side. */
const usesLetter = (n: CNode, ctx: Context): boolean =>
  some(n, m => m.t === 'var' && ctx.letterNames.includes(m.name));

/** √(a) with a a negative real constant (√(−9) = 3i is not written in a copy). */
function sqrtOfNegative(n: CNode, ctx: Context): boolean {
  return some(n, m => {
    if (m.t !== 'call' || m.fn !== 'sqrt' || usesLetter(m.a, ctx) || hasI(m.a)) {
      return false;
    }
    const v = evalC(m.a, ctx.scopes[0] ?? {});
    return Number.isFinite(v.re) && Math.abs(v.im) < 1e-12 && v.re < -1e-12;
  });
}

const constValue = (n: CNode, ctx: Context): C => evalC(n, ctx.scopes[0] ?? {});

/** Each side equals the one before it (a constant chain). */
function chainBreak(asts: readonly CNode[], ctx: Context, spec: ComplexSpec): ComplexVerdict | null {
  const values = asts.map(a => valuesOf(a, ctx));
  for (let k = 1; k < values.length; k++) {
    const r = compare(values[k - 1]!, values[k]!, ctx, null);
    if (r === 'none') {
      return { kind: 'undetermined' };
    }
    if (r === 'differ') {
      return {
        kind: 'mismatch',
        at: k,
        ...optional(slipOf(asts[k - 1]!, asts[k]!, values[k - 1]!, values[k]!, ctx, null, spec)),
      };
    }
  }
  return null;
}

const isSquare = (n: CNode): CNode | null => {
  const m = unparen(n);
  return m.t === 'bin' && m.op === '^' && m.b.t === 'num' && m.b.value === 2 ? m.a : null;
};

/** δ with δ² = Δ: « δ = 1 + 5i », or the chain « Δ = … = (1 + 5i)² ». */
function judgeSqrt(spec: ComplexSpec, ctx: Context, asts: readonly CNode[]): ComplexVerdict {
  const p = parseComplex(spec.sqrtOf!, { names: ctx.names });
  if (!p.ok) {
    return { kind: 'undetermined' };
  }
  const broken = chainBreak(asts, ctx, spec);
  if (broken) {
    return broken;
  }
  const delta = constValue(p.ast, ctx);
  const lastAst = asts[asts.length - 1]!;
  const v = constValue(lastAst, ctx);
  if (near(cmul(v, v), delta, 1e-12)) {
    return { kind: 'accepted', final: algebraic(lastAst, ctx), jumped: false };
  }
  if (near(v, delta, 1e-12)) {
    const root = isSquare(lastAst);
    return { kind: 'accepted', final: root !== null && algebraic(root, ctx), jumped: false };
  }
  for (const w of spec.knownWrong ?? []) {
    const k = parseComplex(w.expr, { names: ctx.names });
    if (k.ok && near(constValue(k.ast, ctx), v, 1e-12)) {
      return { kind: 'wrong', slip: w.id };
    }
  }
  // (a + ib)² read with i² = +1.
  if (some(lastAst, hasI) && near(evalSplit(lastAst, ctx.scopes[0] ?? {}), delta, 1e-12)) {
    return { kind: 'wrong', slip: 'cx_i_squared' };
  }
  return { kind: 'wrong' };
}

const solutionValues = (spec: ComplexSpec, ctx: Context, at = 0): C[] =>
  (spec.solutions ?? []).flatMap(s => {
    const p = parseComplex(s, { names: ctx.names });
    return p.ok ? [evalC(p.ast, ctx.scopes[at] ?? ctx.scopes[0] ?? {})] : [];
  });

/** « z₁ = (3 + i + 1 + 5i)/2 = 2 + 3i »: one root; the step ends when every root is written. */
function judgeRoot(
  spec: ComplexSpec,
  ctx: Context,
  accepted: readonly string[],
  asts: readonly CNode[],
): ComplexVerdict {
  const broken = chainBreak(asts, ctx, spec);
  if (broken) {
    return broken;
  }
  const want = solutionValues(spec, ctx);
  const lastAst = asts[asts.length - 1]!;
  const v = constValue(lastAst, ctx);
  if (want.some(w => near(w, v, 1e-12))) {
    const found = [v];
    for (const a of accepted) {
      const s = splitSides(a);
      const side = s ? dropLabel(s.sides, spec).at(-1) : undefined;
      const q = side ? parseComplex(side.trim(), { names: ctx.names }) : null;
      if (q?.ok) {
        found.push(constValue(q.ast, ctx));
      }
    }
    const all = want.every(w => found.some(f => near(f, w, 1e-12)));
    return { kind: 'accepted', final: all && algebraic(lastAst, ctx), jumped: false };
  }
  for (const w of spec.knownWrong ?? []) {
    const k = parseComplex(w.expr, { names: ctx.names });
    if (k.ok && near(constValue(k.ast, ctx), v, 1e-12)) {
      return { kind: 'wrong', slip: w.id };
    }
  }
  if (want.some(w => near(w, cneg(v), 1e-12))) {
    return { kind: 'wrong', slip: 'cx_opposite' };
  }
  return { kind: 'wrong' };
}

/** The coefficients of f(z) = L − R, highest first, when f is a polynomial of degree ≤ 7. */
function polynomialOf(l: CNode, r: CNode, letter: string, base: CScope): C[] | null | 'none' {
  const f = (w: C): C => {
    const scope = { ...base, [letter]: w };
    const a = evalC(l, scope);
    const b = evalC(r, scope);
    return c(a.re - b.re, a.im - b.im);
  };
  const N = 8;
  const rho = 1.3;
  const phi = 0.1;
  const vals: C[] = [];
  for (let j = 0; j < N; j++) {
    const t = (2 * Math.PI * j) / N + phi;
    const v = f(c(rho * Math.cos(t), rho * Math.sin(t)));
    if (!defined(v)) {
      return 'none';
    }
    vals.push(v);
  }
  const coef: C[] = [];
  for (let k = 0; k < N; k++) {
    let re = 0;
    let im = 0;
    for (let j = 0; j < N; j++) {
      const t = (-2 * Math.PI * j * k) / N;
      const v = vals[j]!;
      re += v.re * Math.cos(t) - v.im * Math.sin(t);
      im += v.re * Math.sin(t) + v.im * Math.cos(t);
    }
    // b_k = a_k ρ^k e^{ikφ}
    const scale = Math.pow(rho, k);
    const ct = Math.cos(-k * phi);
    const st = Math.sin(-k * phi);
    const br = re / N / scale;
    const bi = im / N / scale;
    coef.push(c(br * ct - bi * st, br * st + bi * ct));
  }
  const size = Math.max(1, ...coef.map(cabs));
  const clean = coef.map(k => (cabs(k) < 1e-9 * size ? c(0) : k));
  // A polynomial must hold at other points too (z̄, |z|, 1/z do not).
  for (const w of [c(0.37, 0.81), c(-1.1, 0.4), c(2.2, -0.9)]) {
    const got = f(w);
    let p = c(0);
    for (let k = clean.length - 1; k >= 0; k--) {
      p = c(p.re * w.re - p.im * w.im + clean[k]!.re, p.re * w.im + p.im * w.re + clean[k]!.im);
    }
    if (!defined(got) || !near(got, p, 1e-7)) {
      return null;
    }
  }
  let deg = clean.length - 1;
  while (deg > 0 && cabs(clean[deg]!) === 0) {
    deg--;
  }
  return clean.slice(0, deg + 1).reverse();
}

type Solutions = { set: C[]; explicit: boolean } | 'all' | null;

function dedupe(vs: readonly C[]): C[] {
  const out: C[] = [];
  for (const v of vs) {
    if (!out.some(o => near(o, v, 1e-7))) {
      out.push(v);
    }
  }
  return out;
}

/** The solutions of one statement of a ⟺ chain, in the step's complex letter. */
function statementSolutions(text: string, spec: ComplexSpec, ctx: Context, at = 0): Solutions {
  const letter = spec.letters?.find(l => l.kind === 'complex')?.name ?? 'z';
  const set = setValues(text, ctx, spec, at);
  if (set) {
    return { set: dedupe(set), explicit: true };
  }
  const split = splitSides(text);
  if (!split || split.sides.length !== 2 || split.mod !== null) {
    return null;
  }
  const [lt, rt] = split.sides as [string, string];
  const l = parseComplex(lt.trim(), { names: ctx.names });
  const r = parseComplex(rt.trim(), { names: ctx.names });
  if (!l.ok || !r.ok) {
    return null;
  }
  // x and y (z = x + iy) belong to real chains (proof.equiv); θ, m … are parameters, sampled.
  if ([l.ast, r.ast].some(a => some(a, m => m.t === 'var' && (m.name === 'x' || m.name === 'y') && m.name !== letter))) {
    return null;
  }
  const coefs = polynomialOf(l.ast, r.ast, letter, ctx.scopes[at] ?? ctx.scopes[0] ?? {});
  if (coefs === null || coefs === 'none') {
    return null;
  }
  if (coefs.length === 1) {
    return cabs(coefs[0]!) === 0 ? 'all' : { set: [], explicit: true };
  }
  const isLetter = (n: CNode) => n.t === 'var' && n.name === letter;
  const explicit =
    (isLetter(l.ast) && !some(r.ast, isLetter)) || (isLetter(r.ast) && !some(l.ast, isLetter));
  try {
    return { set: dedupe(polyRoots(coefs)), explicit };
  } catch {
    return null;
  }
}

const sameSet = (a: readonly C[], b: readonly C[]): boolean =>
  a.length === b.length && a.every(x => b.some(y => near(x, y, 1e-7)));

/**
 * A ⟺ chain: « z² − 2z + 5 = 0 ⟺ (z − 1)² = −4 ⟺ z − 1 = 2i ou z − 1 = −2i ⟺ z = 1 + 2i ou z = 1 − 2i ».
 * Every statement has the solutions of the one before (the first: of the
 * step's equation, or of his last accepted statement). The step ends on an
 * explicit statement (z = … ou z = …, S = {…}) with the step's solutions.
 */
function judgeEquiv(
  spec: ComplexSpec,
  ctx: Context,
  accepted: readonly string[],
  raw: string,
): ComplexVerdict {
  const parts = raw.split(EQUIV).map(p => p.trim());
  if (parts.some(p => p === '')) {
    return { kind: 'unreadable' };
  }
  // A parameter (θ) is sampled: the chain must hold at each of 3 samples.
  const samples = ctx.constant || ctx.letterNames.length <= 1 ? [0] : [0, 1, 2].filter(k => k < ctx.scopes.length);
  let result: ComplexVerdict | null = null;
  for (const at of samples) {
    const v = judgeEquivAt(spec, ctx, accepted, parts, at);
    if (v.kind !== 'accepted') {
      return v;
    }
    result = result && result.kind === 'accepted' && !result.final ? result : v;
  }
  return result ?? { kind: 'undetermined' };
}

function judgeEquivAt(
  spec: ComplexSpec,
  ctx: Context,
  accepted: readonly string[],
  parts: readonly string[],
  at: number,
): ComplexVerdict {
  const sols = parts.map(p => statementSolutions(p, spec, ctx, at));
  if (sols.some(s => s === null)) {
    return { kind: 'undetermined' };
  }
  const lastLine = accepted[accepted.length - 1];
  const lastStatement = lastLine?.split(EQUIV).at(-1)?.trim();
  const fromLast = lastStatement ? statementSolutions(lastStatement, spec, ctx, at) : null;
  const fromEquation = spec.equation ? statementSolutions(spec.equation, spec, ctx, at) : null;
  const eq = (a: Solutions, b: Solutions): boolean =>
    a !== null && b !== null && (a === 'all' || b === 'all' ? a === b : sameSet(a.set, b.set));
  const first = sols[0]!;
  if (!eq(first, fromLast) && !eq(first, fromEquation)) {
    const base = fromLast ?? fromEquation;
    const missing =
      base !== null && base !== 'all' && first !== 'all' && first !== null &&
      first.set.every(x => base.set.some(y => near(x, y, 1e-7)));
    return missing ? { kind: 'wrong', slip: 'cx_missing_root' } : { kind: 'wrong' };
  }
  for (let k = 1; k < sols.length; k++) {
    if (!eq(sols[k - 1]!, sols[k]!)) {
      const a = sols[k - 1]!;
      const b = sols[k]!;
      const missing =
        a !== 'all' && b !== 'all' && a !== null && b !== null &&
        b.set.every(x => a.set.some(y => near(x, y, 1e-7)));
      return { kind: 'mismatch', at: k, ...(missing && { slip: 'cx_missing_root' }) };
    }
  }
  const last = sols[sols.length - 1]!;
  const want = solutionValues(spec, ctx, at);
  const final =
    last !== 'all' && last !== null && last.explicit && want.length > 0 && sameSet(dedupe(want), last.set);
  return { kind: 'accepted', final, jumped: false };
}

// ---------------------------------------------------------------------------
// Sets of points in x and y (plane)

/** One statement « L = R » as its values L − R (|A|² − |B|² for two moduli) at the samples; null if unreadable. */
function planeValues(text: string, ctx: Context): C[] | null {
  const split = splitSides(text);
  if (!split || split.sides.length !== 2 || split.mod !== null) {
    return null;
  }
  const [lt, rt] = split.sides as [string, string];
  const l = parseComplex(lt.trim(), { names: ctx.names });
  const r = parseComplex(rt.trim(), { names: ctx.names });
  if (!l.ok || !r.ok) {
    return null;
  }
  // |A| = |B| or |A| = r (r ≥ 0): both sides are not negative, so it stands for |A|² − r².
  const isAbs = (n: CNode) => n.t === 'call' && n.fn === 'abs';
  const nonNegative = (n: CNode) => {
    if (isAbs(n)) {
      return true;
    }
    if (some(n, m => m.t === 'var')) {
      return false;
    }
    const v = evalC(n, {});
    return Math.abs(v.im) < 1e-12 && v.re >= 0;
  };
  const moduli = (isAbs(l.ast) || isAbs(r.ast)) && nonNegative(l.ast) && nonNegative(r.ast);
  const out = ctx.scopes.map(s => {
    const a = evalC(l.ast, s);
    const b = evalC(r.ast, s);
    return moduli ? c(cabs(a) ** 2 - cabs(b) ** 2) : csub(a, b);
  });
  return out.every(defined) ? out : null;
}

const tiny = (v: C, scale: number) => cabs(v) <= 1e-9 * Math.max(1, scale);

/** b = k·a for one non-zero constant k at every sample (the same set of points). */
function proportional(a: readonly C[], b: readonly C[]): boolean {
  const scale = Math.max(...a.map(cabs), ...b.map(cabs));
  let k: C | null = null;
  for (let i = 0; i < a.length; i++) {
    const x = a[i]!;
    const y = b[i]!;
    if (tiny(x, scale) || tiny(y, scale)) {
      if (!(tiny(x, scale) && tiny(y, scale))) {
        return false;
      }
      continue;
    }
    const q = cdiv(y, x);
    if (k === null) {
      k = q;
    } else if (!near(k, q, 1e-7 * Math.max(1, cabs(k)))) {
      return false;
    }
  }
  return true;
}

const flat = (t: string) => squash(t).replace(/\u2212/g, '-');

/**
 * The plane chain: each statement holds the same points as the one before
 * (the first: his last accepted statement, or the start). It ends on the
 * goal, written with k = 1, after at least one statement of his own between
 * the start and the goal (the goal is printed: copying it finishes nothing).
 */
function judgePlane(
  plane: { start: string; goal: string },
  ctx: Context,
  accepted: readonly string[],
  raw: string,
): ComplexVerdict {
  const parts = raw.split(EQUIV).map(p => p.trim());
  if (parts.some(p => p === '')) {
    return { kind: 'unreadable' };
  }
  const values = parts.map(p => planeValues(p, ctx));
  if (values.some(v => v === null)) {
    return { kind: 'undetermined' };
  }
  const vs = values as C[][];
  const start = planeValues(plane.start, ctx);
  const goal = planeValues(plane.goal, ctx);
  if (!start || !goal) {
    return { kind: 'undetermined' };
  }
  // z = x + iy, or any identity written alone: a support line.
  if (vs.length === 1 && vs[0]!.every(v => tiny(v, 1))) {
    return { kind: 'accepted', final: false, jumped: false };
  }
  const lastStatement = accepted[accepted.length - 1]?.split(EQUIV).at(-1)?.trim();
  const last = lastStatement ? planeValues(lastStatement, ctx) : null;
  if (!(last && proportional(last, vs[0]!)) && !proportional(start, vs[0]!)) {
    return { kind: 'wrong' };
  }
  for (let k = 1; k < vs.length; k++) {
    if (!proportional(vs[k - 1]!, vs[k]!)) {
      return { kind: 'mismatch', at: k };
    }
  }
  const end = vs[vs.length - 1]!;
  const isGoal = end.every((v, i) => near(v, goal[i]!, 1e-9 * Math.max(1, cabs(goal[i]!))));
  const known = new Set([flat(plane.start), flat(plane.goal)]);
  const own = [...accepted.flatMap(a => a.split(EQUIV)), ...parts].some(p => !known.has(flat(p.trim())));
  return { kind: 'accepted', final: isGoal && own, jumped: false };
}

/** For the content check at load: the plane chain's goal holds the start's points. Null when right. */
export function planeProblem(spec: ComplexSpec): string | null {
  const ctx = contextOf(spec);
  if (!ctx || !spec.plane) {
    return 'a plane chain needs its start and goal';
  }
  const start = planeValues(spec.plane.start, ctx);
  const goal = planeValues(spec.plane.goal, ctx);
  if (!start || !goal) {
    return 'the plane start or goal does not read';
  }
  return proportional(start, goal) ? null : `${spec.plane.goal} is not the set of ${spec.plane.start}`;
}

/** The roots of the step's equation, computed (floats); null when it is not a polynomial equation. */
export function equationRoots(spec: ComplexSpec): C[] | null {
  const ctx = contextOf(spec);
  if (!ctx || !spec.equation) {
    return null;
  }
  const s = statementSolutions(spec.equation, spec, ctx);
  return s === null || s === 'all' ? null : s.set;
}

/**
 * For the content check at load: the step's solutions are exactly the roots
 * of its equation (at 3 samples of a parameter θ). Null when right.
 */
export function equationProblem(spec: ComplexSpec): string | null {
  const ctx = contextOf(spec);
  if (!ctx || !spec.equation || !spec.solutions) {
    return 'an equation and its solutions are needed';
  }
  const samples = ctx.letterNames.length <= 1 ? [0] : [0, 1, 2].filter(k => k < ctx.scopes.length);
  for (const at of samples) {
    const s = statementSolutions(spec.equation, spec, ctx, at);
    if (s === null || s === 'all') {
      return `${spec.equation} is not a polynomial equation`;
    }
    if (!sameSet(s.set, dedupe(solutionValues(spec, ctx, at)))) {
      return `the solutions are not the roots of ${spec.equation}`;
    }
  }
  return null;
}
