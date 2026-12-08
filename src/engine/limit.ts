/**
 * Limits of a parsed expression (docs/LIM_RELATION_LINES_PLAN.md § 2.1).
 *
 * Two layers, both on the safe AST (`./expression`), nothing evaluated as
 * code:
 *
 * 1. **The rules** (`limitByRules`): a walk over the AST applying the
 *    theorems a student uses: sums, products and quotients in the extended
 *    reals (k/0⁺, k/0⁻, 0 × bounded), continuity of the elementary functions,
 *    exp and ln at the ends, plus a small table of known limits (leaves):
 *    the « croissances comparées » (eˣ/xⁿ, xⁿe⁻ˣ, x eˣ at −∞, ln x/xⁿ,
 *    (ln x)ⁿ/x, xⁿ ln x at 0⁺) and the rates at a point (ln u/(u − 1) with
 *    u → 1, (eᵘ − 1)/u, sin u/u, tan u/u with u → 0, (1 − cos u)/u²). When the
 *    walk meets a forme indéterminée it says which one; otherwise its result
 *    follows from the theorems and is the proof. The side of a 0 (0⁺ or 0⁻)
 *    comes from the operation rules when they know it, else from sampling
 *    that sub-expression on the asked side (the plan's choice).
 * 2. **The numbers** (`limitByNumbers`): values on points approaching the
 *    limit, each carried with a running bound of its rounding error, so the
 *    run stops at the noise floor and at overflow / underflow; then a
 *    convergence test (geometric decay of the increments and a tight error
 *    bar) or a divergence test. Anything else is `unclear`.
 *
 * `limitOf` combines them (plan § 2.1 table): the rules win when they decide
 * (numbers that clearly disagree make it `unknown`: a hole in the leaf
 * table); after a forme indéterminée the numbers decide only when clear.
 * Nothing here guesses: when in doubt the answer is `unknown`.
 *
 * Also: `formAt` (the forme indéterminée a student names), `checkLimit` (a
 * written value against the limit), `sameNear` (two bodies equal near the
 * point) and `evaluateExtended` (∞-arithmetic for value sides such as
 * `1/(0 + ∞)`, with the same table).
 */
import { toRational } from './analysis';
import { evaluateWith, toString, type Node, type NumberSystem } from './expression';
import { rng } from './expression/equivalence';
import type { FnName } from './expression/parse';
import * as Q from './rational';
import type { Fraction } from './rational';

// ---------------------------------------------------------------------------
// Public types

/** Where x goes: a number (with a side or both sides), +∞ or −∞. */
export type LimitPoint = number | '+inf' | '-inf';
export type Side = '+' | '-';
export interface LimitAt {
  readonly point: LimitPoint;
  /** Finite points only: '+' is x → a⁺, '-' is x → a⁻; absent is both sides. */
  readonly side?: Side | undefined;
}

/** The formes indéterminées (the first four are the ones the board names). */
export type IndeterminateForm =
  | 'inf-inf'
  | '0*inf'
  | 'inf/inf'
  | '0/0'
  | '1^inf'
  | '0^0'
  | 'inf^0';

/** The known limits the rules use as leaves. */
export type KnownLimitId =
  /** eˣ against a power or ln: eˣ/xⁿ → +∞, xⁿe⁻ˣ → 0, x eˣ → 0 at −∞. */
  | 'exp_vs_power'
  /** A power against ln at ±∞: ln x/xⁿ → 0, (ln x)ⁿ/x → 0. */
  | 'power_vs_ln'
  /** A power against ln at 0: x ln x → 0, xⁿ ln x → 0. */
  | 'power_ln_at_0'
  /** ln u/(u − 1) → 1 when u → 1 (so ln(1 + u)/u → 1 when u → 0). */
  | 'ln_rate'
  /** (eᵘ − 1)/u → 1 when u → 0. */
  | 'exp_rate'
  /** sin u/u → 1 when u → 0. */
  | 'sin_rate'
  /** tan u/u → 1 when u → 0. */
  | 'tan_rate'
  /** (1 − cos u)/u² → 1/2 when u → 0. */
  | 'cos_rate';

export interface LimitOptions {
  /** The variable that moves. Default 'x'. */
  readonly variable?: string;
}

/** What the rules (layer 1) say. */
export type RulesLimit =
  | {
      kind: 'value';
      value: number;
      /** The exact value when it is rational and the walk could follow it. */
      exact: Fraction | null;
      /** For a limit 0: the side it is approached from, null for both / unknown. */
      zeroSide: Side | null;
      /** Known limits used on the way. */
      known: readonly KnownLimitId[];
    }
  | { kind: 'infinity'; sign: 1 | -1; known: readonly KnownLimitId[] }
  /** No limit: sin x at +∞, or two sides that differ. */
  | { kind: 'none'; bounded: boolean }
  | { kind: 'fi'; form: IndeterminateForm }
  /** 'undefined': not defined near the point (ln x at −1); 'unsupported': no rule applies. */
  | { kind: 'unknown'; reason: 'unsupported' | 'undefined' };

/** What the numbers (layer 2) say. */
export type NumbersLimit =
  /** `value` ± `err` (the error bar covers the tail estimate and the rounding noise). */
  | { kind: 'converges'; value: number; err: number }
  | { kind: 'diverges'; sign: 1 | -1 }
  /** Both sides of a finite point, clearly different. */
  | { kind: 'sides_differ' }
  | { kind: 'unclear' };

/** Both layers together (`limitOf`). */
export type LimitResult =
  | {
      kind: 'value';
      value: number;
      /** Rules: the exact value when rational; numbers: always null. */
      exact: Fraction | null;
      /** Numbers only: the simplest fraction inside the error bar (a candidate, not a proof). */
      candidate: Fraction | null;
      /** 0 for the rules; the error bar for the numbers. */
      err: number;
      zeroSide: Side | null;
      by: 'rules' | 'numbers';
    }
  | { kind: 'infinity'; sign: 1 | -1; by: 'rules' | 'numbers' }
  | { kind: 'none'; by: 'rules' | 'numbers' }
  | {
      kind: 'unknown';
      /** The forme indéterminée the rules met, if any. */
      form?: IndeterminateForm;
      reason:
        | 'indeterminate' // the rules give a form and the numbers are unclear
        | 'disagree' // the rules decide and the numbers clearly say otherwise
        | 'unsupported'
        | 'undefined';
    };

// ---------------------------------------------------------------------------
// Internal limit values

type ZeroSign = '+' | '-' | '0' | null; // '0': identically zero (a constant)
type LV =
  | { k: 'F'; v: number; q: Fraction | null; zs: ZeroSign }
  | { k: 'I'; s: 1 | -1 }
  | { k: 'N'; bounded: boolean }
  | { k: 'U'; bounded: boolean }
  | { k: 'FI'; form: IndeterminateForm }
  | { k: 'X' };

type Pt =
  | { kind: 'inf'; sign: 1 | -1 }
  | { kind: 'fin'; a: number; q: Fraction | null; side: 1 | -1 };

/** An inexact value this close to 0 is taken as 0 (sin π, ln e − 1). */
const SNAP = 1e-12;
const ONE: Fraction = [1, 1];
const ZERO: Fraction = [0, 1];
const X: LV = { k: 'X' };

function exactOp(f: () => Fraction): Fraction | null {
  try {
    return f();
  } catch (e) {
    if (e instanceof Q.EngineError) {
      return null;
    }
    throw e;
  }
}

function F(v: number, q: Fraction | null, zs: ZeroSign = null): LV {
  if (!Number.isFinite(v)) {
    return { k: 'U', bounded: false };
  }
  let value = q ? Q.toNumber(q) : v;
  if (!q && value !== 0 && Math.abs(value) <= SNAP) {
    value = 0;
  }
  value += 0; // no -0
  return { k: 'F', v: value, q, zs: value === 0 ? zs : null };
}
const I = (s: number): LV => ({ k: 'I', s: s > 0 ? 1 : -1 });
const N = (bounded: boolean): LV => ({ k: 'N', bounded });
const U = (bounded: boolean): LV => ({ k: 'U', bounded });
const FI = (form: IndeterminateForm): LV => ({ k: 'FI', form });

const isConstZero = (a: LV): boolean => a.k === 'F' && a.zs === '0';
const bounded = (a: LV): boolean =>
  a.k === 'F' || ((a.k === 'N' || a.k === 'U') && a.bounded);
const flip = (z: ZeroSign): ZeroSign =>
  z === '+' ? '-' : z === '-' ? '+' : z;
const sideSign = (z: ZeroSign): number => (z === '+' ? 1 : z === '-' ? -1 : 0);
const signZero = (s: number): ZeroSign => (s > 0 ? '+' : s < 0 ? '-' : null);

// ---------------------------------------------------------------------------
// The extended-real table (sums, products, quotients, powers, functions)

function negLV(a: LV): LV {
  switch (a.k) {
    case 'F':
      return F(-a.v, a.q && exactOp(() => Q.neg(a.q!)), flip(a.zs));
    case 'I':
      return I(-a.s);
    default:
      return a;
  }
}

function sumLV(a: LV, b: LV): LV {
  if (a.k === 'X' || b.k === 'X') {
    return X;
  }
  if (a.k === 'FI') {
    return a;
  }
  if (b.k === 'FI') {
    return b;
  }
  if (a.k === 'F' && b.k === 'F') {
    const q = a.q && b.q ? exactOp(() => Q.add(a.q!, b.q!)) : null;
    let zs: ZeroSign = null;
    if (a.v === 0 && b.v === 0) {
      zs =
        a.zs === '0'
          ? b.zs
          : b.zs === '0'
            ? a.zs
            : a.zs !== null && a.zs === b.zs
              ? a.zs
              : null;
    }
    return F(a.v + b.v, q, zs);
  }
  if (a.k === 'I' && b.k === 'I') {
    return a.s === b.s ? a : FI('inf-inf');
  }
  if (a.k === 'I' || b.k === 'I') {
    const inf = a.k === 'I' ? a : b;
    const other = a.k === 'I' ? b : a;
    return bounded(other) ? inf : U(false);
  }
  if (a.k === 'F' && b.k === 'N') {
    return N(b.bounded);
  }
  if (b.k === 'F' && a.k === 'N') {
    return N(a.bounded);
  }
  return U(bounded(a) && bounded(b));
}

function mulLV(a: LV, b: LV): LV {
  if (a.k === 'X' || b.k === 'X') {
    return X;
  }
  if (isConstZero(a) || isConstZero(b)) {
    return F(0, ZERO, '0');
  }
  if (a.k === 'FI') {
    return a;
  }
  if (b.k === 'FI') {
    return b;
  }
  if (a.k === 'F' && b.k === 'F') {
    const q = a.q && b.q ? exactOp(() => Q.mul(a.q!, b.q!)) : null;
    let zs: ZeroSign = null;
    if (a.v === 0 && b.v === 0) {
      zs =
        sideSign(a.zs) && sideSign(b.zs)
          ? signZero(sideSign(a.zs) * sideSign(b.zs))
          : null;
    } else if (a.v === 0 || b.v === 0) {
      const z = a.v === 0 ? a : b;
      const o = a.v === 0 ? b : a;
      zs = o.v > 0 ? z.zs : flip(z.zs);
    }
    return F(a.v * b.v, q, zs);
  }
  if (a.k === 'I' && b.k === 'I') {
    return I(a.s * b.s);
  }
  if ((a.k === 'F' && b.k === 'I') || (a.k === 'I' && b.k === 'F')) {
    const f = a.k === 'F' ? a : (b as Extract<LV, { k: 'F' }>);
    const inf = a.k === 'I' ? a : (b as Extract<LV, { k: 'I' }>);
    return f.v === 0 ? FI('0*inf') : I(Math.sign(f.v) * inf.s);
  }
  if (a.k === 'F' || b.k === 'F') {
    const f = (a.k === 'F' ? a : b) as Extract<LV, { k: 'F' }>;
    const o = a.k === 'F' ? b : a; // N or U
    if (f.v === 0) {
      // 0 × bounded = 0
      return bounded(o) ? F(0, ZERO, null) : U(false);
    }
    return o.k === 'N' ? N(o.bounded) : U(bounded(o));
  }
  if (a.k === 'I' || b.k === 'I') {
    return U(false);
  }
  return U(bounded(a) && bounded(b));
}

function divLV(a: LV, b: LV): LV {
  if (a.k === 'X' || b.k === 'X' || isConstZero(b)) {
    return X;
  }
  if (isConstZero(a)) {
    return F(0, ZERO, '0');
  }
  if (a.k === 'FI') {
    return a;
  }
  if (b.k === 'FI') {
    return b;
  }
  if (b.k === 'F') {
    if (b.v !== 0) {
      if (a.k === 'F') {
        const q = a.q && b.q ? exactOp(() => Q.div(a.q!, b.q!)) : null;
        return F(a.v / b.v, q, b.v > 0 ? a.zs : flip(a.zs));
      }
      if (a.k === 'I') {
        return I(a.s * Math.sign(b.v));
      }
      return a.k === 'N' ? N(a.bounded) : U(bounded(a));
    }
    // b → 0, not identically
    if (a.k === 'F' && a.v === 0) {
      return FI('0/0');
    }
    const side = sideSign(b.zs);
    if (a.k === 'F') {
      return side ? I(Math.sign(a.v) * side) : U(false);
    }
    if (a.k === 'I') {
      return side ? I(a.s * side) : U(false);
    }
    return U(false);
  }
  if (b.k === 'I') {
    if (a.k === 'F') {
      const zs =
        a.v !== 0 ? signZero(Math.sign(a.v) * b.s) : b.s > 0 ? a.zs : flip(a.zs);
      return F(0, ZERO, zs === '0' ? null : zs);
    }
    if (a.k === 'I') {
      return FI('inf/inf');
    }
    return bounded(a) ? F(0, ZERO, null) : U(false);
  }
  return U(false);
}

function isqrt(n: number): number | null {
  if (n < 0) {
    return null;
  }
  const r = Math.round(Math.sqrt(n));
  return r * r === n ? r : null;
}
function sqrtExact(q: Fraction | null): Fraction | null {
  if (!q) {
    return null;
  }
  const p = isqrt(q[0]);
  const d = isqrt(q[1]);
  return p !== null && d !== null ? [p, d] : null;
}

/** u^r for a constant exponent r. */
function powConst(u: LV, r: number, rq: Fraction | null): LV {
  if (u.k === 'X' || u.k === 'FI') {
    return u;
  }
  if (!Number.isFinite(r)) {
    return U(false);
  }
  if (r === 0) {
    return F(1, ONE);
  }
  if (r < 0) {
    return divLV(F(1, ONE), powConst(u, -r, rq && [-rq[0], rq[1]]));
  }
  const isInt = rq ? rq[1] === 1 : Number.isInteger(r);
  if (isInt) {
    if (u.k === 'F') {
      const q =
        u.q && r <= 64 ? exactOp(() => Q.pow(u.q!, r)) : null;
      let zs: ZeroSign = null;
      if (u.v === 0) {
        zs = u.zs === '0' || u.zs === null ? u.zs : r % 2 === 0 ? '+' : u.zs;
      }
      return F(u.v ** r, q, zs);
    }
    if (u.k === 'I') {
      return I(r % 2 === 0 ? 1 : u.s);
    }
    return U(bounded(u));
  }
  if (u.k === 'F') {
    if (u.v > 0) {
      let q: Fraction | null = null;
      if (rq && rq[1] === 2) {
        const root = sqrtExact(u.q);
        q = root && exactOp(() => Q.pow(root, rq[0]));
      }
      return F(u.v ** r, q);
    }
    if (u.v < 0) {
      return X;
    }
    if (u.zs === '+' || u.zs === '0') {
      return F(0, ZERO, u.zs);
    }
    return u.zs === '-' ? X : U(false);
  }
  if (u.k === 'I') {
    return u.s > 0 ? I(1) : X;
  }
  return U(false);
}

function expLV(u: LV): LV {
  switch (u.k) {
    case 'F':
      return F(Math.exp(u.v), u.q && u.q[0] === 0 ? ONE : null);
    case 'I':
      return u.s > 0 ? I(1) : F(0, ZERO, '+');
    case 'N':
      return u.bounded ? N(true) : U(false);
    case 'U':
      return U(u.bounded);
    default:
      return u;
  }
}

function lnLV(u: LV): LV {
  switch (u.k) {
    case 'F':
      if (u.v > 0) {
        return F(Math.log(u.v), u.q && Q.equals(u.q, ONE) ? ZERO : null);
      }
      if (u.v < 0 || u.zs === '-' || u.zs === '0') {
        return X;
      }
      return u.zs === '+' ? I(-1) : U(false);
    case 'I':
      return u.s > 0 ? I(1) : X;
    case 'N':
    case 'U':
      return U(false);
    default:
      return u;
  }
}

function callLV(fn: FnName, u: LV): LV {
  if (u.k === 'X' || u.k === 'FI') {
    return u;
  }
  switch (fn) {
    case 'exp':
      return expLV(u);
    case 'ln':
      return lnLV(u);
    case 'sqrt':
      return powConst(u, 0.5, [1, 2]);
    case 'abs':
      if (u.k === 'F') {
        const zs =
          u.v !== 0 ? null : u.zs === '0' ? '0' : u.zs === null ? null : '+';
        return F(Math.abs(u.v), u.q && [Math.abs(u.q[0]), u.q[1]], zs);
      }
      return u.k === 'I' ? I(1) : U(bounded(u));
    case 'sin':
    case 'cos': {
      if (u.k === 'F') {
        const atZero = u.q !== null && u.q[0] === 0;
        const q = atZero ? (fn === 'sin' ? ZERO : ONE) : null;
        return F(fn === 'sin' ? Math.sin(u.v) : Math.cos(u.v), q);
      }
      return u.k === 'I' ? N(true) : U(true);
    }
    case 'tan':
      if (u.k === 'F') {
        if (Math.abs(Math.cos(u.v)) <= SNAP) {
          return U(false); // a pole: no side known here
        }
        return F(Math.tan(u.v), u.q !== null && u.q[0] === 0 ? ZERO : null);
      }
      return u.k === 'I' ? N(false) : U(false);
    case 'arctan':
      // arctan tends to ±π/2 at ±∞; bounded everywhere.
      if (u.k === 'F') {
        return F(Math.atan(u.v), u.q !== null && u.q[0] === 0 ? ZERO : null, u.zs);
      }
      return u.k === 'I' ? F((u.s * Math.PI) / 2, null) : U(true);
    case 'log':
      if (u.k === 'F') {
        return u.v > 0
          ? F(Math.log10(u.v), u.q && Q.equals(u.q, ONE) ? ZERO : null)
          : U(false);
      }
      return u.k === 'I' && u.s > 0 ? I(1) : U(false);
    case 'floor':
      // E jumps at every whole number: there, the side decides (not known here).
      if (u.k === 'F') {
        const near = Math.abs(u.v - Math.round(u.v)) <= SNAP;
        return near ? U(true) : F(Math.floor(u.v), [Math.floor(u.v), 1]);
      }
      return u.k === 'I' ? I(u.s) : U(bounded(u));
  }
}

// ---------------------------------------------------------------------------
// Rounding-tracked evaluation (the numbers, the zero sides, sameNear)

const EPS = 2.220446049250313e-16;
const TINY = 2.2250738585072014e-308;

/** A float, a bound on its rounding error, and whether an overflow or underflow happened. */
interface TV {
  v: number;
  e: number;
  lost: boolean;
}
const fin = Number.isFinite;
const under = (r: number): boolean => r === 0 || Math.abs(r) < TINY;

const trackedSystem: NumberSystem<TV> = {
  num: n => ({ v: n.value, e: EPS * Math.abs(n.value), lost: false }),
  constant: name => {
    const v = name === 'pi' ? Math.PI : Math.E;
    return { v, e: EPS * v, lost: false };
  },
  unary: (op, a) => (op === '-' ? { v: -a.v, e: a.e, lost: a.lost } : a),
  binary: (op, a, b) => {
    const both = fin(a.v) && fin(b.v);
    let lost = a.lost || b.lost;
    let r: number;
    let e: number;
    switch (op) {
      case '+':
      case '-':
        r = op === '+' ? a.v + b.v : a.v - b.v;
        e = a.e + b.e + EPS * Math.abs(r);
        lost ||= both && !fin(r);
        break;
      case '*':
        r = a.v * b.v;
        e = Math.abs(a.v) * b.e + Math.abs(b.v) * a.e + EPS * Math.abs(r);
        lost ||= both && (!fin(r) || (a.v !== 0 && b.v !== 0 && under(r)));
        break;
      case '/':
        r = a.v / b.v;
        e = (a.e + Math.abs(r) * b.e) / Math.abs(b.v) + EPS * Math.abs(r);
        lost ||=
          both && b.v !== 0 && (!fin(r) || (a.v !== 0 && under(r)));
        break;
      case '^':
        r = Math.pow(a.v, b.v);
        if (a.v > 0) {
          e =
            Math.abs(r) *
              (Math.abs(b.v) * (a.e / a.v) + Math.abs(Math.log(a.v)) * b.e) +
            EPS * Math.abs(r);
        } else if (a.v < 0) {
          e =
            Math.abs(b.v * Math.pow(a.v, b.v - 1)) * a.e + EPS * Math.abs(r);
        } else {
          e = a.e;
        }
        lost ||=
          both &&
          ((!fin(r) && !(a.v === 0 && b.v < 0)) || (a.v !== 0 && under(r)));
        break;
    }
    return { v: r, e: fin(e) ? e : Infinity, lost };
  },
  call: (fn, a) => {
    let r: number;
    let e: number;
    let lost = a.lost;
    switch (fn) {
      case 'exp':
        r = Math.exp(a.v);
        e = Math.abs(r) * a.e + EPS * Math.abs(r);
        lost ||= fin(a.v) && (!fin(r) || under(r));
        break;
      case 'ln':
        r = a.v > 0 ? Math.log(a.v) : NaN;
        e = a.e / a.v + EPS * Math.abs(r);
        break;
      case 'sqrt':
        r = Math.sqrt(a.v);
        e = r > 0 ? a.e / (2 * r) + EPS * r : Math.sqrt(a.e);
        break;
      case 'abs':
        r = Math.abs(a.v);
        e = a.e;
        break;
      case 'sin':
        r = Math.sin(a.v);
        e = a.e + EPS;
        break;
      case 'cos':
        r = Math.cos(a.v);
        e = a.e + EPS;
        break;
      case 'tan':
        r = Math.tan(a.v);
        e = a.e * (1 + r * r) + EPS * Math.abs(r);
        break;
      case 'arctan':
        r = Math.atan(a.v);
        e = a.e / (1 + a.v * a.v) + EPS * Math.abs(r);
        break;
      case 'log':
        r = a.v > 0 ? Math.log10(a.v) : NaN;
        e = a.e / (a.v * Math.LN10) + EPS * Math.abs(r);
        break;
      case 'floor':
        r = Math.floor(a.v);
        // Near a whole number the floats cannot say which side: E is then
        // r or r − 1 (or r + 1), an error of 1 at most.
        e = Math.abs(a.v - Math.round(a.v)) <= a.e ? 1 : 0;
        break;
    }
    return { v: r, e: fin(e) ? e : Infinity, lost };
  },
};

function evalTracked(node: Node, variable: string, x: number): TV {
  try {
    return evaluateWith(node, trackedSystem, {
      [variable]: { v: x, e: EPS * Math.abs(x), lost: false },
    });
  } catch {
    return { v: NaN, e: Infinity, lost: true };
  }
}
const good = (t: TV): boolean => !t.lost && fin(t.v) && fin(t.e);

/**
 * Points approaching the limit, far to near (plan § 2.1, with a small
 * jitter). Toward ±∞, `per` points a decade from 10 to 10⁷ (4; a finer 16
 * when an exponential cut the first run short, `numbersOneSide`).
 */
function approachXs(pt: Pt, offset = 0, per = 4): number[] {
  const next = rng(offset === 0 ? 7919 : 104729);
  const xs: number[] = [];
  if (pt.kind === 'inf') {
    for (let k = per; k <= 7 * per; k++) {
      xs.push(pt.sign * 10 ** ((k + offset) / per) * (1 + 0.01 * (next() - 0.5)));
    }
  } else {
    for (let k = 4; k + offset <= 24; k++) {
      xs.push(pt.a + pt.side * 10 ** (-(k + offset) / 4) * (1 + 0.01 * (next() - 0.5)));
    }
  }
  return xs;
}

/** The sign of a sub-expression near the point (for a limit 0): the nearest reliable samples. */
function sampleZeroSide(node: Node, ctx: Ctx): '+' | '-' | null {
  const signs: number[] = [];
  for (const x of approachXs(ctx.pt)) {
    const t = evalTracked(node, ctx.variable, x);
    const reliable = good(t) && Math.abs(t.v) > 8 * t.e;
    if (!reliable) {
      if (signs.length > 0) {
        break;
      }
      continue;
    }
    signs.push(Math.sign(t.v));
  }
  const near = signs.slice(-8);
  if (near.length < 4 || near.some(s => s !== near[0])) {
    return null;
  }
  return near[0]! > 0 ? '+' : '-';
}

// ---------------------------------------------------------------------------
// The rules walk

interface Ctx {
  readonly variable: string;
  readonly pt: Pt;
  readonly memo: Map<Node, LV>;
  /** Nodes whose own operation gave a form that a known limit resolved. */
  readonly raw: Map<Node, IndeterminateForm>;
  readonly known: Set<KnownLimitId>;
  /** An oscillating part was met (sin x at +∞): the numbers are not trusted after it. */
  readonly seen: { oscillation: boolean };
}

const varMemo = new WeakMap<Node, Set<string>>();
function varsOf(node: Node): Set<string> {
  const hit = varMemo.get(node);
  if (hit) {
    return hit;
  }
  const out = new Set<string>();
  switch (node.type) {
    case 'var':
      out.add(node.name);
      break;
    case 'unary':
    case 'call':
      varsOf(node.arg).forEach(v => out.add(v));
      break;
    case 'binary':
      varsOf(node.left).forEach(v => out.add(v));
      varsOf(node.right).forEach(v => out.add(v));
      break;
  }
  varMemo.set(node, out);
  return out;
}
const hasVar = (node: Node, v: string): boolean => varsOf(node).has(v);

function numExact(n: Extract<Node, { type: 'num' }>): Fraction | null {
  const [int, dec = ''] = n.text.split('.');
  return exactOp(() => Q.frac(Number(int + dec), 10 ** dec.length));
}

function walk(node: Node, ctx: Ctx): LV {
  const hit = ctx.memo.get(node);
  if (hit) {
    return hit;
  }
  let lv = walkOnce(node, ctx);
  if (
    lv.k === 'FI' &&
    node.type === 'binary' &&
    (node.op === '*' || node.op === '/' || node.op === '^')
  ) {
    const leaf = tryLeaves(node, lv.form, ctx);
    if (leaf) {
      ctx.raw.set(node, lv.form);
      lv = leaf;
    }
  }
  if (lv.k === 'F' && lv.v === 0) {
    if (!hasVar(node, ctx.variable)) {
      lv = { ...lv, zs: '0' };
    } else if (lv.zs === null) {
      const s = sampleZeroSide(node, ctx);
      if (s) {
        lv = { ...lv, zs: s };
      }
    }
  }
  if (lv.k === 'N') {
    ctx.seen.oscillation = true;
  }
  ctx.memo.set(node, lv);
  return lv;
}

function walkOnce(node: Node, ctx: Ctx): LV {
  switch (node.type) {
    case 'num':
      return F(node.value, numExact(node), '0');
    case 'const':
      return F(node.name === 'pi' ? Math.PI : Math.E, null);
    case 'var': {
      if (node.name !== ctx.variable) {
        return U(false);
      }
      const pt = ctx.pt;
      if (pt.kind === 'inf') {
        return I(pt.sign);
      }
      return F(pt.a, pt.q, pt.a === 0 ? (pt.side > 0 ? '+' : '-') : null);
    }
    case 'unary':
      return node.op === '-' ? negLV(walk(node.arg, ctx)) : walk(node.arg, ctx);
    case 'call':
      return callLV(node.fn, walk(node.arg, ctx));
    case 'binary': {
      if (node.op === '^') {
        return powNode(node, ctx);
      }
      const l = walk(node.left, ctx);
      const r = walk(node.right, ctx);
      switch (node.op) {
        case '+':
          return sumLV(l, r);
        case '-':
          return sumLV(l, negLV(r));
        case '*':
          return mulLV(l, r);
        case '/':
          return divLV(l, r);
      }
    }
  }
}

function powNode(node: Extract<Node, { type: 'binary' }>, ctx: Ctx): LV {
  const v = ctx.variable;
  const base = node.left;
  const ex = node.right;
  if (!hasVar(ex, v)) {
    const r = walk(ex, ctx);
    if (r.k !== 'F') {
      return r.k === 'X' ? X : U(false);
    }
    return powConst(walk(base, ctx), r.v, r.q);
  }
  if (!hasVar(base, v)) {
    const b = walk(base, ctx);
    if (b.k !== 'F' || b.v <= 0) {
      return b.k === 'U' ? b : X;
    }
    if (b.v === 1) {
      return F(1, ONE);
    }
    const e = walk(ex, ctx);
    const lnb = base.type === 'const' && base.name === 'e' ? F(1, ONE) : lnLV(b);
    return expLV(mulLV(e, lnb));
  }
  // u^v = exp(v ln u)
  const lb = walk(base, ctx);
  const le = walk(ex, ctx);
  if (lb.k === 'F' && lb.v > 0 && le.k === 'F') {
    return F(lb.v ** le.v, null);
  }
  const lnb = lnLV(lb);
  const plain = mulLV(le, lnb);
  if (plain.k === 'FI' && plain.form === '0*inf' && le.k !== 'FI' && lnb.k !== 'FI') {
    const form: IndeterminateForm =
      le.k === 'F' ? (lb.k === 'I' ? 'inf^0' : '0^0') : '1^inf';
    const product: Node = {
      type: 'binary',
      op: '*',
      left: ex,
      right: { type: 'call', fn: 'ln', arg: base },
    };
    const p = walk(product, ctx);
    if (p.k === 'FI') {
      return FI(form);
    }
    ctx.raw.set(node, form);
    return expLV(p);
  }
  return expLV(plain);
}

// --- known limits (leaves) -------------------------------------------------

function tryLeaves(
  node: Extract<Node, { type: 'binary' }>,
  form: IndeterminateForm,
  ctx: Ctx,
): LV | null {
  if ((node.op === '/' || node.op === '*') && (form === '0/0' || form === '0*inf')) {
    const rate = rateOfFactors(node, ctx);
    if (rate) {
      return rate;
    }
  }
  const mode = monoMode(ctx.pt);
  if (mode) {
    const m = mono(node, mode, ctx, true);
    if (m) {
      const lv = monoLimit(m, mode, ctx);
      if (lv) {
        return lv;
      }
    }
  }
  return null;
}

/** The factors of a product / quotient, each with its exponent ±1 (a minus is the factor −1). */
function factorsOf(node: Node, exp: 1 | -1, out: { node: Node; exp: 1 | -1 }[]): void {
  if (node.type === 'binary' && (node.op === '*' || node.op === '/')) {
    factorsOf(node.left, exp, out);
    factorsOf(node.right, node.op === '*' ? exp : exp === 1 ? -1 : 1, out);
  } else if (node.type === 'unary') {
    if (node.op === '-') {
      out.push({ node: num(-1), exp: 1 });
    }
    factorsOf(node.arg, exp, out);
  } else {
    out.push({ node, exp });
  }
}

/**
 * A rate at a point with determined factors around it: 3(eˣ − 1)/x,
 * ln x/(2(x − 1)), (eˣ − 1)·(1/x). Exactly one factor tends to 0 on top and
 * one below; every other factor has a finite non-zero limit.
 */
function rateOfFactors(node: Extract<Node, { type: 'binary' }>, ctx: Ctx): LV | null {
  // Each side: the whole numerator / denominator, or its one factor that
  // tends to 0 with the other factors determined. So (e^{2x} − 1)/(2x) and
  // 3(eˣ − 1)/x are leaves, but (e^{2x} − 1)/x is not (2x is not x).
  type Part = { zero: Node; rest: LV };
  const factors: { node: Node; exp: 1 | -1 }[] = [];
  factorsOf(node, 1, factors);
  const side = (exp: 1 | -1): Part[] => {
    const parts: Part[] = [];
    if (node.op === '/') {
      const whole = exp === 1 ? node.left : node.right;
      if (isZero(walk(whole, ctx))) {
        parts.push({ zero: whole, rest: F(1, ONE) });
      }
    }
    let zero: Node | null = null;
    let rest: LV = F(1, ONE);
    for (const f of factors.filter(g => g.exp === exp)) {
      const lv = walk(f.node, ctx);
      if (lv.k !== 'F' || (lv.v === 0 && zero)) {
        return parts;
      }
      if (lv.v === 0) {
        zero = f.node;
      } else {
        rest = mulLV(rest, lv);
      }
    }
    if (zero && rest.k === 'F' && !parts.some(p => p.zero === zero)) {
      parts.push({ zero, rest });
    }
    return parts;
  };
  for (const top of side(1)) {
    for (const bottom of side(-1)) {
      const direct = rateLimit(top.zero, bottom.zero, ctx);
      const hit = direct ?? rateLimit(bottom.zero, top.zero, ctx);
      if (hit) {
        ctx.known.add(hit.id);
        const value = direct ? F(hit.value, hit.q) : F(1 / hit.value, Q.div(ONE, hit.q));
        return divLV(mulLV(top.rest, value), bottom.rest);
      }
    }
  }
  return null;
}

const isOne = (a: LV): boolean =>
  a.k === 'F' && (a.q ? Q.equals(a.q, ONE) : Math.abs(a.v - 1) <= SNAP);
const isZero = (a: LV): boolean => a.k === 'F' && a.v === 0;
const num = (value: number): Node => ({ type: 'num', value, text: String(value) });

/** e^U or exp(U): U, else null. */
function expArg(n: Node): Node | null {
  if (n.type === 'call' && n.fn === 'exp') {
    return n.arg;
  }
  if (n.type === 'binary' && n.op === '^' && n.left.type === 'const' && n.left.name === 'e') {
    return n.right;
  }
  return null;
}
const isNum = (n: Node, value: number): boolean => n.type === 'num' && n.value === value;

/** N/D as one of the rates at a point (N → 0 and D → 0 already). */
function rateLimit(
  numer: Node,
  denom: Node,
  ctx: Ctx,
): { value: number; q: Fraction; id: KnownLimitId } | null {
  // ln(U)/(U − 1), U → 1
  if (numer.type === 'call' && numer.fn === 'ln' && isOne(walk(numer.arg, ctx))) {
    const target: Node = { type: 'binary', op: '-', left: numer.arg, right: num(1) };
    if (sameFunction(denom, target, ctx)) {
      return { value: 1, q: ONE, id: 'ln_rate' };
    }
  }
  // (e^U − 1)/U, U → 0
  let e: Node | null = null;
  if (numer.type === 'binary' && numer.op === '-' && isNum(numer.right, 1)) {
    e = expArg(numer.left);
  } else if (
    numer.type === 'binary' &&
    numer.op === '+' &&
    numer.left.type === 'unary' &&
    numer.left.op === '-' &&
    isNum(numer.left.arg, 1)
  ) {
    e = expArg(numer.right);
  }
  if (e && isZero(walk(e, ctx)) && sameFunction(denom, e, ctx)) {
    return { value: 1, q: ONE, id: 'exp_rate' };
  }
  // sin(U)/U, tan(U)/U, U → 0
  if (
    numer.type === 'call' &&
    (numer.fn === 'sin' || numer.fn === 'tan') &&
    isZero(walk(numer.arg, ctx)) &&
    sameFunction(denom, numer.arg, ctx)
  ) {
    return { value: 1, q: ONE, id: numer.fn === 'sin' ? 'sin_rate' : 'tan_rate' };
  }
  // (1 − cos U)/U², U → 0
  let c: Node | null = null;
  if (numer.type === 'binary' && numer.op === '-' && isNum(numer.left, 1)) {
    c = numer.right;
  } else if (
    numer.type === 'binary' &&
    numer.op === '+' &&
    isNum(numer.right, 1) &&
    numer.left.type === 'unary' &&
    numer.left.op === '-'
  ) {
    c = numer.left.arg;
  }
  if (c && c.type === 'call' && c.fn === 'cos' && isZero(walk(c.arg, ctx))) {
    const square: Node = { type: 'binary', op: '^', left: c.arg, right: num(2) };
    if (sameFunction(denom, square, ctx)) {
      return { value: 0.5, q: [1, 2], id: 'cos_rate' };
    }
  }
  return null;
}

/** Same function near the point: written the same, or equal on the near samples. */
function sameFunction(a: Node, b: Node, ctx: Ctx): boolean {
  if (toString(a) === toString(b)) {
    return true;
  }
  const r = compareNear(a, b, nearXs(ctx.pt, null), ctx.variable, []);
  return r.verdict === 'same';
}

// Croissances comparées: c·e^{a t}·t^b·(ln t)^d with t → +∞, where
// t = x (+∞), −x (−∞), 1/x (0⁺), −1/x (0⁻).
type Mode = 'pinf' | 'minf' | 'zp' | 'zm';
interface Mono {
  c: number;
  a: number;
  b: number;
  d: number;
}
function monoMode(pt: Pt): Mode | null {
  if (pt.kind === 'inf') {
    return pt.sign > 0 ? 'pinf' : 'minf';
  }
  if (pt.a === 0) {
    return pt.side > 0 ? 'zp' : 'zm';
  }
  return null;
}

/** U = k·x + m, read off the AST; null when it is not linear in x. */
function linear(node: Node, ctx: Ctx): { k: number; m: number } | null {
  const v = ctx.variable;
  if (!hasVar(node, v)) {
    const c = walk(node, ctx);
    return c.k === 'F' ? { k: 0, m: c.v } : null;
  }
  switch (node.type) {
    case 'var':
      return { k: 1, m: 0 };
    case 'unary': {
      const l = linear(node.arg, ctx);
      return l && (node.op === '-' ? { k: -l.k, m: -l.m } : l);
    }
    case 'binary': {
      if (node.op === '+' || node.op === '-') {
        const l = linear(node.left, ctx);
        const r = linear(node.right, ctx);
        if (!l || !r) {
          return null;
        }
        const s = node.op === '+' ? 1 : -1;
        return { k: l.k + s * r.k, m: l.m + s * r.m };
      }
      if (node.op === '*') {
        const l = linear(node.left, ctx);
        const r = linear(node.right, ctx);
        if (!l || !r || (l.k !== 0 && r.k !== 0)) {
          return null;
        }
        return l.k === 0 ? { k: l.m * r.k, m: l.m * r.m } : { k: r.m * l.k, m: r.m * l.m };
      }
      if (node.op === '/' && !hasVar(node.right, v)) {
        const l = linear(node.left, ctx);
        const r = walk(node.right, ctx);
        return l && r.k === 'F' && r.v !== 0 ? { k: l.k / r.v, m: l.m / r.v } : null;
      }
      return null;
    }
    default:
      return null;
  }
}

function mono(node: Node, mode: Mode, ctx: Ctx, top = false): Mono | null {
  const v = ctx.variable;
  const regular = (): Mono | null => {
    if (top) {
      return null;
    }
    const lv = walk(node, ctx);
    return lv.k === 'F' && lv.v !== 0 ? { c: lv.v, a: 0, b: 0, d: 0 } : null;
  };
  if (!hasVar(node, v)) {
    return regular();
  }
  switch (node.type) {
    case 'var':
      return {
        c: mode === 'minf' || mode === 'zm' ? -1 : 1,
        a: 0,
        b: mode === 'pinf' || mode === 'minf' ? 1 : -1,
        d: 0,
      };
    case 'unary': {
      const m = mono(node.arg, mode, ctx);
      return m && (node.op === '-' ? { ...m, c: -m.c } : m);
    }
    case 'binary': {
      if (node.op === '*' || node.op === '/') {
        const l = mono(node.left, mode, ctx);
        const r = mono(node.right, mode, ctx);
        if (!l || !r) {
          return null;
        }
        const s = node.op === '*' ? 1 : -1;
        return { c: s > 0 ? l.c * r.c : l.c / r.c, a: l.a + s * r.a, b: l.b + s * r.b, d: l.d + s * r.d };
      }
      if (node.op === '^') {
        if (!hasVar(node.right, v)) {
          const r = walk(node.right, ctx);
          const m = mono(node.left, mode, ctx);
          if (!m || r.k !== 'F') {
            return null;
          }
          const isInt = r.q ? r.q[1] === 1 : Number.isInteger(r.v);
          if (!isInt && m.c < 0) {
            return null;
          }
          return { c: m.c ** r.v, a: m.a * r.v, b: m.b * r.v, d: m.d * r.v };
        }
        if (!hasVar(node.left, v)) {
          const b = walk(node.left, ctx);
          if (b.k !== 'F' || b.v <= 0) {
            return null;
          }
          return expMono(node.right, Math.log(b.v), mode, ctx) ?? regular();
        }
      }
      return regular();
    }
    case 'call': {
      switch (node.fn) {
        case 'exp':
          return expMono(node.arg, 1, mode, ctx) ?? regular();
        case 'ln':
          return lnMono(node.arg, mode, ctx) ?? regular();
        case 'sqrt': {
          const m = mono(node.arg, mode, ctx);
          return m && m.c > 0 ? { c: Math.sqrt(m.c), a: m.a / 2, b: m.b / 2, d: m.d / 2 } : null;
        }
        case 'abs': {
          const m = mono(node.arg, mode, ctx);
          return m && { ...m, c: Math.abs(m.c) };
        }
        default:
          return regular();
      }
    }
    default:
      return regular();
  }
}

/** e^{(k x + m)·lnb} as a scale factor (only at ±∞). */
function expMono(arg: Node, lnb: number, mode: Mode, ctx: Ctx): Mono | null {
  if (mode !== 'pinf' && mode !== 'minf') {
    return null;
  }
  const l = linear(arg, ctx);
  if (!l || l.k === 0) {
    return null;
  }
  return { c: Math.exp(l.m * lnb), a: (mode === 'pinf' ? 1 : -1) * l.k * lnb, b: 0, d: 0 };
}

/** ln of a scale monomial, when it is again one (ln x, ln(x²), ln(eˣ)). */
function lnMono(arg: Node, mode: Mode, ctx: Ctx): Mono | null {
  const m = mono(arg, mode, ctx);
  if (!m || m.c <= 0 || m.d !== 0) {
    return null;
  }
  const lc = Math.log(m.c);
  const terms = [Math.abs(lc) > 1e-15 ? 1 : 0, m.a !== 0 ? 1 : 0, m.b !== 0 ? 1 : 0];
  if (terms[0]! + terms[1]! + terms[2]! !== 1 || terms[0]) {
    return null;
  }
  return m.a !== 0 ? { c: m.a, a: 0, b: 1, d: 0 } : { c: m.b, a: 0, b: 0, d: 1 };
}

/** The croissances comparées: the leading scale decides (exp, then power, then ln). */
function monoLimit(m: Mono, mode: Mode, ctx: Ctx): LV | null {
  const used = [m.a, m.b, m.d].filter(t => t !== 0).length;
  if (used < 2 || !Number.isFinite(m.c) || m.c === 0) {
    return null; // one scale alone is a simplification, not a known limit
  }
  const lead = m.a !== 0 ? m.a : m.b !== 0 ? m.b : m.d;
  ctx.known.add(
    m.a !== 0 ? 'exp_vs_power' : mode === 'zp' || mode === 'zm' ? 'power_ln_at_0' : 'power_vs_ln',
  );
  return lead > 0 ? I(m.c) : F(0, ZERO, m.c > 0 ? '+' : '-');
}

// ---------------------------------------------------------------------------
// Points and the rules entry

function toPt(at: LimitAt, side: 1 | -1): Pt {
  if (at.point === '+inf' || at.point === '-inf') {
    return { kind: 'inf', sign: at.point === '+inf' ? 1 : -1 };
  }
  const a = at.point;
  return { kind: 'fin', a, q: Number.isInteger(a) ? [a, 1] : toRational(a), side };
}

/** The walks to run: one at ±∞ or for a one-sided point, two (right, left) for both sides. */
function sidesOf(at: LimitAt): (1 | -1)[] {
  if (at.point === '+inf' || at.point === '-inf') {
    return [1];
  }
  return at.side === '+' ? [1] : at.side === '-' ? [-1] : [1, -1];
}

function newCtx(variable: string, pt: Pt): Ctx {
  return {
    variable,
    pt,
    memo: new Map(),
    raw: new Map(),
    known: new Set(),
    seen: { oscillation: false },
  };
}

function otherVariables(ast: Node, variable: string): boolean {
  return [...varsOf(ast)].some(v => v !== variable);
}

function sameValue(a: Extract<LV, { k: 'F' }>, b: Extract<LV, { k: 'F' }>): boolean {
  if (a.q && b.q) {
    return Q.equals(a.q, b.q);
  }
  return Math.abs(a.v - b.v) <= 1e-12 * Math.max(1, Math.abs(a.v), Math.abs(b.v));
}

function combineSides(r: LV, l: LV): LV {
  if (r.k === 'X') {
    return l;
  }
  if (l.k === 'X') {
    return r;
  }
  if (r.k === 'FI') {
    return r;
  }
  if (l.k === 'FI') {
    return l;
  }
  if (r.k === 'F' && l.k === 'F') {
    return sameValue(r, l) ? F(r.v, r.q ?? l.q, r.zs === l.zs ? r.zs : null) : N(true);
  }
  if (r.k === 'I' && l.k === 'I') {
    return r.s === l.s ? r : N(false);
  }
  if ((r.k === 'F' || r.k === 'I') && (l.k === 'F' || l.k === 'I')) {
    return N(false);
  }
  if (r.k === 'N' || l.k === 'N') {
    return N(bounded(r) && bounded(l));
  }
  return U(bounded(r) && bounded(l));
}

interface RulesRun {
  lv: LV;
  known: Set<KnownLimitId>;
  /** The form a known limit resolved at the top node, per side. */
  topRaw: IndeterminateForm | null;
  /** Some part oscillates (no limit, bounded or not). */
  oscillation: boolean;
}

function runRules(ast: Node, at: LimitAt, variable: string): RulesRun {
  if (otherVariables(ast, variable)) {
    return { lv: U(false), known: new Set(), topRaw: null, oscillation: false };
  }
  const known = new Set<KnownLimitId>();
  let topRaw: IndeterminateForm | null = null;
  let oscillation = false;
  const results = sidesOf(at).map(side => {
    const ctx = newCtx(variable, toPt(at, side));
    const lv = walk(ast, ctx);
    ctx.known.forEach(k => known.add(k));
    oscillation ||= ctx.seen.oscillation;
    let top: Node = ast;
    while (top.type === 'unary') {
      top = top.arg;
    }
    topRaw ??= ctx.raw.get(top) ?? null;
    return lv;
  });
  const lv = results.length === 2 ? combineSides(results[0]!, results[1]!) : results[0]!;
  return { lv, known, topRaw, oscillation };
}

function publicRules(lv: LV, known: Set<KnownLimitId>): RulesLimit {
  const k = [...known].sort();
  switch (lv.k) {
    case 'F':
      return {
        kind: 'value',
        value: lv.v,
        exact: lv.q,
        zeroSide: lv.zs === '+' || lv.zs === '-' ? lv.zs : null,
        known: k,
      };
    case 'I':
      return { kind: 'infinity', sign: lv.s, known: k };
    case 'N':
      return { kind: 'none', bounded: lv.bounded };
    case 'FI':
      return { kind: 'fi', form: lv.form };
    case 'U':
      return { kind: 'unknown', reason: 'unsupported' };
    case 'X':
      return { kind: 'unknown', reason: 'undefined' };
  }
}

/**
 * Layer 1: the limit by the operation rules and the known-limit leaves.
 * A `value` or `infinity` is proved by the theorems; `fi` names the forme
 * indéterminée met first (deepest, leftmost); `none` is « pas de limite ».
 */
export function limitByRules(
  ast: Node,
  at: LimitAt,
  options: LimitOptions = {},
): RulesLimit {
  const r = runRules(ast, at, options.variable ?? 'x');
  return publicRules(r.lv, r.known);
}

/** A limit as an operand of the ∞-table (a numbers value near a fraction counts as it). */
function operandLV(r: LimitResult): LV {
  switch (r.kind) {
    case 'value':
      return r.by === 'numbers' && r.candidate
        ? F(Q.toNumber(r.candidate), r.candidate)
        : F(r.value, r.exact, r.zeroSide);
    case 'infinity':
      return I(r.sign);
    case 'none':
      return N(false);
    case 'unknown':
      return U(false);
  }
}

/** The form of the top operation, its operands' limits taken from `limitOf` (both layers). */
function topForm(ast: Node, at: LimitAt, options: LimitOptions): IndeterminateForm | null {
  let top: Node = ast;
  while (top.type === 'unary') {
    top = top.arg;
  }
  if (top.type !== 'binary') {
    return null;
  }
  const l = operandLV(limitOf(top.left, at, options));
  const r = operandLV(limitOf(top.right, at, options));
  const lv =
    top.op === '+'
      ? sumLV(l, r)
      : top.op === '-'
        ? sumLV(l, negLV(r))
        : top.op === '*'
          ? mulLV(l, r)
          : top.op === '/'
            ? divLV(l, r)
            : extPow(l, r);
  return lv.k === 'FI' ? lv.form : null;
}

/**
 * Every forme indéterminée a student may name for this body at this point,
 * preferred first: the top operation's (its operands' limits known:
 * f(x) − (x − 1) at +∞ is « ∞ − ∞ »), the first one the rules are left with
 * (ln x − x + 1 at +∞: « ∞ − ∞ » inside), and the one a known limit
 * resolves at the top (ln x / x at +∞ is « ∞/∞ », (eˣ − 1)/x at 0 « 0/0 »).
 * Empty when the operation rules give the limit directly.
 */
export function formsAt(
  ast: Node,
  at: LimitAt,
  options: LimitOptions = {},
): IndeterminateForm[] {
  const r = runRules(ast, at, options.variable ?? 'x');
  const forms = [
    r.lv.k === 'FI' ? topForm(ast, at, options) : null,
    r.lv.k === 'FI' ? r.lv.form : null,
    r.topRaw,
  ];
  return [...new Set(forms.filter((f): f is IndeterminateForm => f !== null))];
}

/** The preferred form of `formsAt`, or null when there is none. */
export function formAt(
  ast: Node,
  at: LimitAt,
  options: LimitOptions = {},
): IndeterminateForm | null {
  return formsAt(ast, at, options)[0] ?? null;
}

/**
 * Does this body need work before its value (plan § 2.3, D99)? True exactly
 * when the rules are left with a forme indéterminée; a known limit is no
 * work ((eˣ − 1)/x at 0 can be written = 1).
 */
export function needsWork(ast: Node, at: LimitAt, options: LimitOptions = {}): boolean {
  return limitByRules(ast, at, options).kind === 'fi';
}

// ---------------------------------------------------------------------------
// Layer 2: the numbers

interface Sample {
  x: number;
  v: number;
  e: number;
}
interface Run {
  samples: Sample[];
  /** The run ended on +Infinity / −Infinity (an overflow of the value itself). */
  overflowTo: 1 | -1 | null;
  /** The run stopped before its last point (an overflow, an underflow, a lost value). */
  cut: boolean;
}

function runOf(ast: Node, variable: string, pt: Pt, offset = 0, per = 4): Run {
  const samples: Sample[] = [];
  let overflowTo: 1 | -1 | null = null;
  let cut = false;
  for (const x of approachXs(pt, offset, per)) {
    const t = evalTracked(ast, variable, x);
    if (good(t)) {
      samples.push({ x, v: t.v, e: t.e });
      continue;
    }
    if (samples.length > 0) {
      if (t.v === Infinity || t.v === -Infinity) {
        overflowTo = t.v > 0 ? 1 : -1;
      }
      cut = true;
      break;
    }
  }
  return { samples, overflowTo, cut };
}

const UNCLEAR: NumbersLimit = { kind: 'unclear' };
const RATIO = 0.85;
const NOISE = 8;

function convergence(pre: Sample[], post: Sample[]): NumbersLimit | null {
  const m = pre.length;
  if (m === 0) {
    return null;
  }
  const inc: number[] = [];
  for (let i = 0; i + 1 < m; i++) {
    inc.push(pre[i + 1]!.v - pre[i]!.v);
  }
  const tail = inc.slice(-6);
  let r = 0;
  for (let j = 1; j < tail.length; j++) {
    const prev = Math.abs(tail[j - 1]!);
    const cur = Math.abs(tail[j]!);
    if (cur > RATIO * prev) {
      return null;
    }
    if (prev > 0) {
      r = Math.max(r, cur / prev);
    }
  }
  if (tail.length < 2) {
    r = RATIO;
  }
  const end = pre[m - 1]!;
  const scale = Math.max(1, Math.abs(end.v));
  const evidence = post.filter(p => NOISE * p.e <= 1e-4 * scale).length;
  if (tail.length + evidence < 6) {
    return null;
  }
  const last = tail[tail.length - 1] ?? 0;
  const rest = (Math.abs(last) * r) / (1 - r);
  const sameSign = last !== 0 && tail.every(t => t * last > 0);
  const value = end.v + (sameSign ? Math.sign(last) * rest : 0);
  const err = 2 * rest + (sameSign ? 0 : Math.abs(last)) + NOISE * end.e;
  if (err > 1e-4 * Math.max(1, Math.abs(value))) {
    return null;
  }
  return { kind: 'converges', value: value + 0, err };
}

function divergence(s: Sample[], overflowTo: 1 | -1 | null): NumbersLimit | null {
  // A monotone tail of at least 5 values (up to 6), each step above the noise.
  if (s.length < 5) {
    return null;
  }
  const t = s.slice(-6);
  const d: number[] = [];
  for (let j = 0; j + 1 < t.length; j++) {
    d.push(t[j + 1]!.v - t[j]!.v);
    if (Math.abs(d[j]!) <= NOISE * (t[j]!.e + t[j + 1]!.e)) {
      return null;
    }
  }
  const last = t[t.length - 1]!;
  const sd = Math.sign(d[d.length - 1]!);
  if (d.some(x => Math.sign(x) !== sd) || Math.sign(last.v) !== sd) {
    return null;
  }
  // Large and still growing, or increments that do not decay, or an overflow.
  const k = d.length;
  const big = Math.abs(last.v) > 1e6 && Math.abs(last.v) >= 2 * Math.abs(t[t.length - 4]!.v);
  const nonDecaying =
    Math.abs(d[k - 2]!) >= 0.98 * Math.abs(d[k - 3]!) &&
    Math.abs(d[k - 1]!) >= 0.98 * Math.abs(d[k - 2]!);
  if (big || nonDecaying || overflowTo === sd) {
    return { kind: 'diverges', sign: sd > 0 ? 1 : -1 };
  }
  return null;
}

/** Converges, diverges or unclear, from one run (plan § 2.1, with the noise bound). */
function classify(run: Run): NumbersLimit {
  const s = run.samples;
  const n = s.length;
  if (n < 4) {
    return UNCLEAR;
  }
  // The noise floor: the first increment not above the rounding noise.
  let cut = -1;
  for (let i = 0; i + 1 < n; i++) {
    if (Math.abs(s[i + 1]!.v - s[i]!.v) <= NOISE * (s[i]!.e + s[i + 1]!.e)) {
      cut = i;
      break;
    }
  }
  if (cut >= 0) {
    const ref = s[cut]!;
    const post = s.slice(cut + 1);
    const flat = post.every(p => Math.abs(p.v - ref.v) <= NOISE * (p.e + ref.e));
    if (flat) {
      return convergence(s.slice(0, cut + 1), post) ?? UNCLEAR;
    }
  }
  return convergence(s, []) ?? divergence(s, run.overflowTo) ?? UNCLEAR;
}

function numbersOneSide(
  ast: Node,
  variable: string,
  pt: Pt,
): { result: NumbersLimit; defined: boolean } {
  let run = runOf(ast, variable, pt);
  let per = 4;
  // An exponential that overflows early (e^(4x) past x ≈ 177) leaves too few
  // points on the coarse grid: the same run on a finer one, before the cut.
  if (pt.kind === 'inf' && run.cut && run.samples.length < 8) {
    const fine = runOf(ast, variable, pt, 0, 16);
    if (fine.samples.length > run.samples.length) {
      run = fine;
      per = 16;
    }
  }
  const defined = run.samples.length > 0;
  const first = classify(run);
  if (first.kind === 'unclear') {
    return { result: first, defined };
  }
  // A second run on interleaved points must not contradict the first (and
  // must confirm a divergence): an oscillation rarely passes twice.
  const second = classify(runOf(ast, variable, pt, 0.5, per));
  if (first.kind === 'diverges') {
    const confirmed = second.kind === 'diverges' && second.sign === first.sign;
    return { result: confirmed ? first : UNCLEAR, defined };
  }
  if (first.kind === 'converges') {
    const contradicts =
      second.kind === 'diverges' ||
      (second.kind === 'converges' && Math.abs(second.value - first.value) > first.err + second.err);
    return { result: contradicts ? UNCLEAR : first, defined };
  }
  return { result: first, defined };
}

/**
 * Layer 2: the limit estimated on points approaching it (x = ±10^{k/4} up to
 * 10⁷, or a ± 10^{−k/4} down to 10⁻⁶). `converges` needs the last six
 * increments to shrink at least geometrically (ratio ≤ 0.85) and an error
 * bar ≤ 10⁻⁴·max(1, |v|); `diverges` a monotone tail that is large and
 * still growing, or whose increments do not decay, or that overflows. The
 * run stops at an overflow or underflow, and at the rounding-noise floor
 * (each value carries a bound of its rounding error).
 */
export function limitByNumbers(
  ast: Node,
  at: LimitAt,
  options: LimitOptions = {},
): NumbersLimit {
  const variable = options.variable ?? 'x';
  if (otherVariables(ast, variable)) {
    return { kind: 'unclear' };
  }
  const sides = sidesOf(at).map(side => numbersOneSide(ast, variable, toPt(at, side)));
  const [a, b] = sides;
  if (!b || !b.defined) {
    return a!.result;
  }
  if (!a!.defined) {
    return b.result;
  }
  const r = a!.result;
  const l = b.result;
  if (r.kind === 'unclear' || l.kind === 'unclear') {
    return { kind: 'unclear' };
  }
  if (r.kind === 'converges' && l.kind === 'converges') {
    const gap = Math.abs(r.value - l.value);
    if (gap <= r.err + l.err) {
      return {
        kind: 'converges',
        value: (r.value + l.value) / 2,
        err: Math.max(r.err, l.err) + gap / 2,
      };
    }
    return { kind: 'sides_differ' };
  }
  if (r.kind === 'diverges' && l.kind === 'diverges' && r.sign === l.sign) {
    return r;
  }
  return { kind: 'sides_differ' };
}

// ---------------------------------------------------------------------------
// Both layers

function agrees(rules: LV, numbers: NumbersLimit): boolean {
  if (numbers.kind === 'unclear') {
    return true;
  }
  if (rules.k === 'F') {
    return (
      numbers.kind === 'converges' &&
      Math.abs(numbers.value - rules.v) <= 3 * numbers.err + 1e-7 * Math.max(1, Math.abs(rules.v))
    );
  }
  if (rules.k === 'I') {
    return numbers.kind === 'diverges' && numbers.sign === rules.s;
  }
  return false;
}

function fromNumbers(n: NumbersLimit): LimitResult | null {
  switch (n.kind) {
    case 'converges': {
      const candidate = toRational(n.value, { maxDen: 100, tol: Math.max(n.err, 1e-12) });
      return {
        kind: 'value',
        value: n.value,
        exact: null,
        candidate,
        err: n.err,
        zeroSide: null,
        by: 'numbers',
      };
    }
    case 'diverges':
      return { kind: 'infinity', sign: n.sign, by: 'numbers' };
    case 'sides_differ':
      return { kind: 'none', by: 'numbers' };
    case 'unclear':
      return null;
  }
}

/**
 * The limit, both layers (plan § 2.1): the rules when they decide (and the
 * numbers do not clearly say otherwise), else the numbers when they are
 * clear, else `unknown`. Never a guess.
 */
export function limitOf(ast: Node, at: LimitAt, options: LimitOptions = {}): LimitResult {
  const variable = options.variable ?? 'x';
  const { lv, oscillation } = runRules(ast, at, variable);
  if (lv.k === 'N') {
    return { kind: 'none', by: 'rules' };
  }
  if (lv.k === 'X') {
    return { kind: 'unknown', reason: 'undefined' };
  }
  const numbers = limitByNumbers(ast, at, options);
  if (lv.k === 'F' || lv.k === 'I') {
    if (!agrees(lv, numbers)) {
      return { kind: 'unknown', reason: 'disagree' };
    }
    return lv.k === 'F'
      ? {
          kind: 'value',
          value: lv.v,
          exact: lv.q,
          candidate: null,
          err: 0,
          zeroSide: lv.zs === '+' || lv.zs === '-' ? lv.zs : null,
          by: 'rules',
        }
      : { kind: 'infinity', sign: lv.s, by: 'rules' };
  }
  // After a forme indéterminée (or no rule), the numbers decide only when
  // clear, and never when some part oscillates (x sin x looks monotone on
  // a few samples).
  const byNumbers = oscillation ? null : fromNumbers(numbers);
  if (byNumbers) {
    return byNumbers;
  }
  return lv.k === 'FI'
    ? { kind: 'unknown', form: lv.form, reason: 'indeterminate' }
    : { kind: 'unknown', reason: 'unsupported' };
}

/**
 * A written limit: a number expression (no x), ±∞, or a value already read
 * in the extended reals (a side such as `1/(0 + ∞)`, `evaluateExtended`).
 */
export type WrittenLimit =
  | Node
  | '+inf'
  | '-inf'
  | { readonly value: number; readonly exact: Fraction | null };

export interface LimitCheck {
  verdict: 'yes' | 'no' | 'unknown';
  /** Why `no`: the sign of ∞, a value for ∞, ∞ for a value, another value, no limit. */
  why?: 'inf_sign' | 'value_for_infinity' | 'infinity_for_value' | 'other_value' | 'no_limit';
  limit: LimitResult;
}

/** The value of a constant expression, exact when the rules can follow it (ln 1 = 0). */
function constantValue(node: Node): LV {
  const ctx = newCtx('x', { kind: 'inf', sign: 1 });
  return varsOf(node).size > 0 ? U(false) : walk(node, ctx);
}

/**
 * Is `written` the limit of `ast` at `at`? Exact when both values are
 * rational; a written finite value must otherwise lie within 10⁻⁹ of the
 * rules' value, or inside the numbers' error bar; a written ±∞ must have
 * the sign. `unknown` when the limit is unknown or the written value is not
 * a real number.
 */
export function checkLimit(
  ast: Node,
  at: LimitAt,
  written: WrittenLimit,
  options: LimitOptions = {},
): LimitCheck {
  const limit = limitOf(ast, at, options);
  if (limit.kind === 'unknown') {
    return { verdict: 'unknown', limit };
  }
  if (written === '+inf' || written === '-inf') {
    const sign = written === '+inf' ? 1 : -1;
    if (limit.kind === 'infinity') {
      return limit.sign === sign
        ? { verdict: 'yes', limit }
        : { verdict: 'no', why: 'inf_sign', limit };
    }
    return {
      verdict: 'no',
      why: limit.kind === 'none' ? 'no_limit' : 'infinity_for_value',
      limit,
    };
  }
  const w =
    'type' in written ? constantValue(written) : F(written.value, written.exact);
  if (w.k !== 'F') {
    return { verdict: 'unknown', limit };
  }
  if (limit.kind === 'infinity') {
    return { verdict: 'no', why: 'value_for_infinity', limit };
  }
  if (limit.kind === 'none') {
    return { verdict: 'no', why: 'no_limit', limit };
  }
  let same: boolean;
  if (limit.exact && w.q) {
    same = Q.equals(limit.exact, w.q);
  } else {
    const tol = 1e-9 * Math.max(1, Math.abs(limit.value));
    same = Math.abs(w.v - limit.value) <= limit.err + tol;
  }
  return same ? { verdict: 'yes', limit } : { verdict: 'no', why: 'other_value', limit };
}

// ---------------------------------------------------------------------------
// Equal near the point (plan § 2.3)

export interface SameNearOptions extends LimitOptions {
  /** Points to skip (within 10⁻³); the limit point itself is never skipped. */
  readonly exclude?: readonly number[];
}

export type SameNearResult =
  | { verdict: 'same'; checkedPoints: number; domainDiffers: boolean }
  | { verdict: 'different'; x: number; a: number; b: number }
  | { verdict: 'undetermined' };

/** Near samples: a ± h for 24 h from 0.5 down to 10⁻⁶, or ±x for 30 x from 2 up to 10⁶. */
function nearXs(pt: Pt, sides: (1 | -1)[] | null): number[] {
  const xs: number[] = [];
  if (pt.kind === 'inf') {
    for (let i = 0; i < 30; i++) {
      xs.push(pt.sign * 2 * (5e5 ** (i / 29)));
    }
    return xs;
  }
  const ss = sides ?? [pt.side];
  for (let i = 0; i < 24; i++) {
    const h = 0.5 * ((1e-6 / 0.5) ** (i / 23));
    for (const s of ss) {
      xs.push(pt.a + s * h);
    }
  }
  return xs;
}

function compareNear(
  a: Node,
  b: Node,
  xs: readonly number[],
  variable: string,
  skip: readonly number[],
): SameNearResult {
  let checked = 0;
  let domainDiffers = false;
  for (const x of xs) {
    if (skip.some(p => Math.abs(x - p) < 1e-3)) {
      continue;
    }
    const ta = evalTracked(a, variable, x);
    const tb = evalTracked(b, variable, x);
    const ga = good(ta);
    const gb = good(tb);
    if (ga !== gb && !(ta.lost || tb.lost)) {
      domainDiffers = true;
    }
    if (!ga || !gb) {
      continue;
    }
    checked++;
    const tol = 1e-9 * Math.max(Math.abs(ta.v), Math.abs(tb.v)) + NOISE * (ta.e + tb.e);
    if (Math.abs(ta.v - tb.v) > tol) {
      return { verdict: 'different', x, a: ta.v, b: tb.v };
    }
  }
  return checked < 6
    ? { verdict: 'undetermined' }
    : { verdict: 'same', checkedPoints: checked, domainDiffers };
}

/**
 * Are two bodies the same function near the point (a punctured
 * neighbourhood on the asked side, or large |x|)? Sampled with the
 * tolerance of `checkEquivalence` (10⁻⁹ relative) plus each value's rounding
 * bound, at least 6 points where both are defined.
 */
export function sameNear(
  a: Node,
  b: Node,
  at: LimitAt,
  options: SameNearOptions = {},
): SameNearResult {
  const variable = options.variable ?? 'x';
  const pt = toPt(at, at.side === '-' ? -1 : 1);
  const xs = nearXs(pt, pt.kind === 'fin' ? sidesOf(at) : null);
  const point = typeof at.point === 'number' ? at.point : null;
  const skip = (options.exclude ?? []).filter(p => point === null || Math.abs(p - point) > 1e-12);
  return compareNear(a, b, xs, variable, skip);
}

// ---------------------------------------------------------------------------
// ∞-arithmetic for value and form sides (1/(0 + ∞), ∞/∞)

/** A value side: a number, ±∞, a forme indéterminée, or nothing (2/0, ln(−1)). */
export type ExtValue =
  | { kind: 'value'; value: number; exact: Fraction | null }
  | { kind: 'infinity'; sign: 1 | -1 }
  | { kind: 'form'; form: IndeterminateForm }
  | { kind: 'undefined' };

/** a^b where both are limits: ∞⁰, 0⁰ and 1^∞ are forms; 2^∞ = +∞, 2^(−∞) = 0. */
function extPow(a: LV, b: LV): LV {
  if (a.k === 'X' || b.k === 'X') {
    return X;
  }
  if (a.k === 'FI') {
    return a;
  }
  if (b.k === 'FI') {
    return b;
  }
  if (b.k === 'F' && b.v === 0) {
    return a.k === 'I' ? FI('inf^0') : a.k === 'F' && a.v === 0 ? FI('0^0') : F(1, ONE);
  }
  if (b.k === 'F') {
    return powConst(a, b.v, b.q);
  }
  if (b.k === 'I' && a.k === 'F' && a.v > 0) {
    return isOne(a) ? FI('1^inf') : expLV(mulLV(b, lnLV(a)));
  }
  if (b.k === 'I' && a.k === 'I') {
    return a.s > 0 ? (b.s > 0 ? I(1) : F(0, ZERO, '+')) : X;
  }
  return U(false);
}

/** Every number is a limit here: `0` is « tends to 0 » with no sign, so 0 × ∞ is a form. */
const extSystem: NumberSystem<LV> = {
  num: n => F(n.value, numExact(n), null),
  constant: name => F(name === 'pi' ? Math.PI : Math.E, null),
  unary: (op, a) => (op === '-' ? negLV(a) : a),
  binary: (op, a, b) => {
    switch (op) {
      case '+':
        return sumLV(a, b);
      case '-':
        return sumLV(a, negLV(b));
      case '*':
        return mulLV(a, b);
      case '/':
        return divLV(a, b);
      case '^':
        return extPow(a, b);
    }
  },
  call: (fn, a) => callLV(fn, a),
};

function toExt(lv: LV): ExtValue {
  switch (lv.k) {
    case 'F':
      return { kind: 'value', value: lv.v, exact: lv.q };
    case 'I':
      return { kind: 'infinity', sign: lv.s };
    case 'FI':
      return { kind: 'form', form: lv.form };
    default:
      return { kind: 'undefined' };
  }
}
function fromExt(v: ExtValue): LV {
  switch (v.kind) {
    case 'value':
      return F(v.value, v.exact, null);
    case 'infinity':
      return I(v.sign);
    case 'form':
      return FI(v.form);
    case 'undefined':
      return X;
  }
}

/**
 * A side with no variable in the extended reals: the reader holds `∞` aside
 * as a letter and maps it here (`{ w: { kind: 'infinity', sign: 1 } }`).
 * `1/(0 + ∞)` is 0, `∞/∞` and `0 × ∞` are forms, `2/0` is undefined (no sign).
 */
export function evaluateExtended(
  node: Node,
  scope: Readonly<Record<string, ExtValue>> = {},
): ExtValue {
  try {
    const lvScope: Record<string, LV> = {};
    for (const [k, v] of Object.entries(scope)) {
      lvScope[k] = fromExt(v);
    }
    return toExt(evaluateWith(node, extSystem, lvScope));
  } catch {
    return { kind: 'undefined' };
  }
}

// ---------------------------------------------------------------------------
// Helpers for content

/** `at` from template arguments: "+inf", "-inf" or a number; side "both", "right" or "left". */
export function limitAt(
  point: string | number,
  side: 'both' | 'right' | 'left' = 'both',
): LimitAt {
  const p: LimitPoint =
    point === '+inf' || point === '-inf'
      ? point
      : typeof point === 'number'
        ? point
        : Number(point.replace(',', '.'));
  if (typeof p === 'number' && !Number.isFinite(p)) {
    throw new Q.EngineError(`not a limit point: ${String(point)}`);
  }
  if (typeof p !== 'number' || side === 'both') {
    return { point: p };
  }
  return { point: p, side: side === 'right' ? '+' : '-' };
}
