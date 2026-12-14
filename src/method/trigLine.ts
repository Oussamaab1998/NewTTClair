/**
 * Trigonometry lines (pack F, docs/content/PACK_F_PLAN.md):
 *
 * - `line.angle` (`kind: 'angle'`): a measure of an angle with π, written
 *   as a chain of «=» and «≡ … [2π]» («29π/3 = 10π − π/3 ≡ −π/3 [2π]»), with
 *   the exercise's oriented angles of vectors by name («(w,u)», «(−u,2v)»).
 *   Each link holds exactly («=») or modulo 2π (or π) («≡», or any link that
 *   names a pair of vectors). The step ends on the measure the question asks
 *   (the principal one, in ]−π, π], by default).
 * - `tpl.trig` equations (`kind: 'solve'`): a chain of ⇔ from the equation to
 *   its solution set, in ℝ as families («x = π/6 + 2kπ ∨ x = 5π/6 + 2kπ»,
 *   «S = {π/6 + 2kπ ; 5π/6 + 2kπ}») or on an interval as points
 *   («S = {π/6 ; 5π/6}»). Each statement must have the engine's solution set
 *   (on the interval, when the step has one).
 *
 * Every verdict comes from src/engine/trig.ts; nothing here is a guess. A
 * line the reader cannot read is `unreadable`, never wrong.
 */
import { evaluateReal, parseExpression, type Node } from '../engine/expression';
import * as Q from '../engine/rational';
import type { Fraction } from '../engine/rational';
import {
  congruent,
  familyDiff,
  ONE,
  piCoef,
  piExpr,
  pointsIn,
  principal,
  readEquation,
  sameFamilies,
  TWO,
  vectorAngle,
  type Family,
  type PiInterval,
} from '../engine/trig';

export const TRIG_SLIPS = [
  'trig_family_missing',
  'trig_period_kpi',
  'trig_period_not_divided',
  'trig_sin_supplement',
  'trig_points_interval',
  'angle_not_principal',
  'angle_opposite_vector',
  'angle_equal_not_congruent',
] as const;
export type TrigSlip = (typeof TRIG_SLIPS)[number];

export interface AngleSpec {
  kind: 'angle';
  /** What is measured, as the paper writes it (`29π/3`, `(w,u)`): shown, never judged. */
  target: string;
  /** The engine's measure of the target (a multiple of π). */
  value: Fraction;
  /** The question asks for the principal measure (in ]−π, π]). */
  principal: boolean;
  /** The modulus of the answer: [2, 1] for [2π] (the default), [1, 1] for [π]. */
  modulus: Fraction;
  /** The directions of the exercise's vectors (engine), for the pairs (u,v). */
  dirs?: Readonly<Record<string, Fraction>>;
  /** The pairs the line may write, as chips on the pad: the asked pair, then the given ones (at most three). */
  pairs?: readonly string[];
}

export interface SolveSpec {
  kind: 'solve';
  /** The equation, in the engine's syntax (`cos(2*x+pi/3)=-1/2`). */
  equation: string;
  /** Its solution set in ℝ (engine). */
  families: readonly Family[];
  /** The interval of the question, when it asks for the solutions there. */
  on?: PiInterval;
  /** The engine's points on `on`. */
  points?: readonly Fraction[];
}

export type TrigSpec = AngleSpec | SolveSpec;

export type TrigVerdict =
  | { kind: 'unreadable' }
  | { kind: 'unchanged' }
  | { kind: 'accepted'; final: boolean }
  | { kind: 'wrong'; slip?: TrigSlip };

const IFF = '⇔';
const CONG = '≡';
const OR = '∨';

/** Spaces out, the minus signs and decimal commas the engine's way. */
function tidy(raw: string): string {
  return raw
    .replace(/\s+/g, '')
    .replace(/[−–]/g, '-')
    .replace(/×/g, '*')
    .replace(/(\d),(\d)/g, '$1.$2');
}

const squash = (s: string): string => tidy(s);

function readIn(text: string, letters: readonly string[]): Node | null {
  if (text === '') {
    return null;
  }
  const p = parseExpression(text, { variables: [...letters] });
  return p.ok ? p.ast : null;
}

function valueAt(n: Node, scope: Readonly<Record<string, number>> = {}): number {
  try {
    return evaluateReal(n, scope);
  } catch {
    return Number.NaN;
  }
}

// ---------------------------------------------------------------------------
// Angle lines.

const MODULUS = /(?:\[(\d*)(?:π|pi)\]|\((\d*)(?:π|pi)\)|mod(\d*)(?:π|pi))$/;

/** A vector in a pair: `u`, `-u`, `2v`, `-5w`. */
const VEC = /^(-?)(\d*(?:\.\d+)?)([a-z])$/;

/**
 * The pairs of vectors put in as their measures (`(w,u)` → `(7*pi/12)`); null
 * when a pair names a vector the exercise does not have.
 */
function expandPairs(
  side: string,
  dirs: Readonly<Record<string, Fraction>> | undefined,
): { text: string; pairs: boolean } | null {
  let pairs = false;
  let bad = false;
  const text = side.replace(/\(([^(),]+),([^(),]+)\)/g, (whole, a: string, b: string) => {
    const x = VEC.exec(a);
    const y = VEC.exec(b);
    if (!x || !y) {
      return whole;
    }
    if (!dirs || !dirs[x[3]!] || !dirs[y[3]!]) {
      bad = true;
      return whole;
    }
    pairs = true;
    const coef = (m: RegExpExecArray) =>
      (m[1] === '-' ? -1 : 1) * (m[2] === '' ? 1 : Number(m[2]));
    const q = vectorAngle(
      dirs,
      { coef: coef(x), name: x[3]! },
      { coef: coef(y), name: y[3]! },
    );
    return `(${piExpr(q)})`;
  });
  return bad ? null : { text, pairs };
}

/** A side that is one measure as an answer is written: `-π/3`, `5π/6`, `0`, `π`. */
const SIMPLE_MEASURE = /^-?(?:\d*(?:π|pi)(?:\/\d+)?|\(?-?\d*(?:π|pi)\/\d+\)?|0)$/;

function judgeAngle(spec: AngleSpec, raw: string): TrigVerdict {
  let line = tidy(raw);
  let modulus: Fraction = spec.modulus;
  const m = MODULUS.exec(line);
  if (m) {
    const n = m[1] ?? m[2] ?? m[3] ?? '';
    modulus = n === '' ? ONE : Q.frac(Number(n));
    line = line.slice(0, m.index);
  }
  // The links, in order: '=' or '≡'.
  const sides: string[] = [];
  const rels: ('=' | '≡')[] = [];
  let cur = '';
  for (const ch of line) {
    if (ch === '=' || ch === CONG) {
      sides.push(cur);
      rels.push(ch === '=' ? '=' : '≡');
      cur = '';
    } else {
      cur += ch;
    }
  }
  sides.push(cur);
  const read = sides.map(s => expandPairs(s, spec.dirs));
  if (read.some(r => r === null || r.text === '')) {
    return { kind: 'unreadable' };
  }
  const anyPair = read.some(r => r!.pairs);
  const values: Fraction[] = [];
  for (const r of read) {
    const n = readIn(r!.text, []);
    if (!n) {
      return { kind: 'unreadable' };
    }
    const q = piCoef(valueAt(n));
    if (!q) {
      return { kind: 'wrong' };
    }
    values.push(q);
  }
  // Every link holds.
  for (let i = 0; i < rels.length; i++) {
    const a = values[i]!;
    const b = values[i + 1]!;
    const loose = rels[i] === '≡' || anyPair;
    const holds = loose ? congruent(a, b, modulus) : Q.equals(a, b);
    if (!holds) {
      if (!loose && congruent(a, b, TWO)) {
        return { kind: 'wrong', slip: 'angle_equal_not_congruent' };
      }
      if (anyPair && congruent(a, Q.add(b, ONE), TWO)) {
        return { kind: 'wrong', slip: 'angle_opposite_vector' };
      }
      return { kind: 'wrong' };
    }
  }
  // A modulus finer than the question's (≡ … [π] for a [2π] answer) proves
  // less: right, never final.
  const ratio = Q.div(modulus, spec.modulus);
  const coarse = ratio[1] === 1 && ratio[0] >= 1;
  const first = values[0]!;
  const last = values[values.length - 1]!;
  if (!congruent(first, spec.value, spec.modulus) && sides.length > 1) {
    // A true line about something else: not this step's.
    return { kind: 'wrong' };
  }
  const lastText = sides[sides.length - 1]!;
  const isAnswer = SIMPLE_MEASURE.test(lastText);
  const answerOk =
    congruent(last, spec.value, spec.modulus) &&
    (!spec.principal ||
      (Q.equals(spec.modulus, TWO)
        ? Q.equals(last, principal(last))
        : Q.compare(last, Q.frac(-1, 2)) > 0 && Q.compare(last, Q.frac(1, 2)) <= 0));
  if (sides.length === 1) {
    // A bare measure: the answer, or a named slip.
    if (answerOk) {
      return { kind: 'accepted', final: true };
    }
    if (congruent(last, spec.value, spec.modulus)) {
      return { kind: 'wrong', slip: 'angle_not_principal' };
    }
    if (congruent(last, Q.add(spec.value, ONE), TWO)) {
      return { kind: 'wrong', slip: 'angle_opposite_vector' };
    }
    return { kind: 'wrong' };
  }
  return { kind: 'accepted', final: isAnswer && answerOk && coarse };
}

// ---------------------------------------------------------------------------
// Solution sets.

/** A statement of a ⇔ chain: a set (families and points), or an equation to sample. */
type Statement =
  | { kind: 'set'; families: Family[]; points: Fraction[]; answer: boolean }
  | { kind: 'equation'; h: Node };

const ELEMENT_K = /k∈(?:ℤ|Z)|k∈ℤ/;

/** `E(k)` with E affine in k: a family (base, |period|), a point (no k), or null. */
function elementOf(text: string): { family?: Family; point?: Fraction } | null {
  const n = readIn(text, ['k']);
  if (!n) {
    return null;
  }
  const v0 = valueAt(n, { k: 0 });
  const v1 = valueAt(n, { k: 1 });
  const v3 = valueAt(n, { k: 3 });
  if (![v0, v1, v3].every(Number.isFinite)) {
    return null;
  }
  const step = v1 - v0;
  if (Math.abs(v3 - (v0 + 3 * step)) > 1e-9 * Math.max(1, Math.abs(v3))) {
    return null;
  }
  const base = piCoef(v0);
  if (!base) {
    return null;
  }
  if (Math.abs(step) < 1e-12) {
    return { point: base };
  }
  const per = piCoef(Math.abs(step));
  return per ? { family: { base, period: per } } : null;
}

/** «x = E(k)» with x alone on the left, or null. */
function solvedFor(alt: string): string | null {
  const m = /^x=(.+)$/.exec(alt);
  return m ? m[1]! : null;
}

/**
 * An alternative that is an equation in x and k, affine in both
 * («2x+π/3=2π/3+2kπ»): its family of x; null when it is not such a line.
 */
function affineFamily(alt: string): { family?: Family; point?: Fraction } | null {
  const eq = alt.split('=');
  if (eq.length !== 2 || !/k/.test(alt)) {
    return null;
  }
  const l = readIn(eq[0]!, ['x', 'k']);
  const r = readIn(eq[1]!, ['x', 'k']);
  if (!l || !r) {
    return null;
  }
  const h = (x: number, k: number) => valueAt(l, { x, k }) - valueAt(r, { x, k });
  const c = h(0, 0);
  const hx = h(1, 0) - c;
  const hk = h(0, 1) - c;
  if (![c, hx, hk].every(Number.isFinite) || Math.abs(hx) < 1e-12) {
    return null;
  }
  for (const [x, k] of [
    [2.5, -3],
    [-1.25, 4],
  ] as const) {
    if (Math.abs(h(x, k) - (c + hx * x + hk * k)) > 1e-9 * Math.max(1, Math.abs(c) + 10)) {
      return null;
    }
  }
  // x = −(c + hk·k)/hx.
  const base = piCoef(-c / hx);
  const per = piCoef(Math.abs(hk / hx));
  return base && per ? { family: { base, period: per } } : null;
}

function statementOf(text: string): Statement | null {
  let s = text;
  // «S = {…}», «S = ∅».
  const set = /^S(?:_?ℝ)?=(.*)$/.exec(s);
  if (set) {
    const body = set[1]!;
    if (body === '∅' || body === '{}') {
      return { kind: 'set', families: [], points: [], answer: true };
    }
    const inner = /^\{(.*)\}$/.exec(body);
    if (!inner) {
      return null;
    }
    const parts = inner[1]!
      .split(/[;,]/)
      .filter(p => p !== '' && !ELEMENT_K.test(p));
    const families: Family[] = [];
    const points: Fraction[] = [];
    for (const p of parts) {
      const e = elementOf(p);
      if (!e) {
        return null;
      }
      if (e.family) {
        families.push(e.family);
      } else if (e.point) {
        points.push(e.point);
      }
    }
    return { kind: 'set', families, points, answer: true };
  }
  // «…, k ∈ ℤ» at the end.
  s = s.replace(/,?k∈(?:ℤ|Z)$/, '');
  const alts = s.split(/∨|\|/).filter(a => a !== '');
  if (alts.length === 0) {
    return null;
  }
  const families: Family[] = [];
  const points: Fraction[] = [];
  let answer = true;
  let allSets = true;
  for (const alt of alts) {
    const solved = solvedFor(alt);
    const e = solved !== null ? elementOf(solved) : affineFamily(alt);
    if (!e) {
      allSets = false;
      break;
    }
    if (solved === null) {
      answer = false;
    }
    if (e.family) {
      families.push(e.family);
    } else if (e.point) {
      points.push(e.point);
    }
  }
  if (allSets) {
    return { kind: 'set', families, points, answer };
  }
  if (alts.length > 1) {
    // «cos x = 0 ∨ cos x = 1»: an «ou» of equations, sampled as one product.
    const hs = alts.map(a => equationNode(a));
    if (hs.some(h => h === null)) {
      return null;
    }
    return { kind: 'equation', h: hs.reduce((a, b) => mul(a!, b!))! };
  }
  const h = equationNode(alts[0]!);
  return h ? { kind: 'equation', h } : null;
}

const mul = (a: Node, b: Node): Node => ({ type: 'binary', op: '*', left: a, right: b });

/** `L = R` in x as the node L − R; null when it does not read. */
function equationNode(text: string): Node | null {
  const eq = text.split('=');
  if (eq.length !== 2) {
    return null;
  }
  const l = readIn(eq[0]!, ['x']);
  const r = readIn(eq[1]!, ['x']);
  return l && r ? { type: 'binary', op: '-', left: l, right: r } : null;
}

/** The zeros of h on [lo, hi] (floats), found by sampling and refining. */
export function zerosOf(h: Node, lo: number, hi: number, samples = 4000): number[] {
  const f = (x: number) => valueAt(h, { x });
  const out: number[] = [];
  const push = (x: number) => {
    if (x >= lo - 1e-9 && x <= hi + 1e-9 && !out.some(y => Math.abs(y - x) < 1e-6)) {
      out.push(x);
    }
  };
  const dx = (hi - lo) / samples;
  let px = lo;
  let pv = f(lo);
  if (Math.abs(pv) < 1e-10) {
    push(lo);
  }
  for (let i = 1; i <= samples; i++) {
    const x = lo + i * dx;
    const v = f(x);
    if (Math.abs(v) < 1e-10) {
      push(x);
    } else if (Number.isFinite(v) && Number.isFinite(pv) && v * pv < 0) {
      // Bisect; a pole (tan) changes sign too, and is refused by its size.
      let a = px;
      let b = x;
      let fa = pv;
      for (let j = 0; j < 80; j++) {
        const mid = (a + b) / 2;
        const fm = f(mid);
        if (fm * fa <= 0) {
          b = mid;
        } else {
          a = mid;
          fa = fm;
        }
      }
      const z = (a + b) / 2;
      if (Math.abs(f(z)) < 1e-7) {
        push(z);
      }
    }
    px = x;
    pv = v;
  }
  // Touching zeros (cos x = 1): a small local minimum of |h|, refined.
  for (let i = 1; i < samples; i++) {
    const x = lo + i * dx;
    const a = Math.abs(f(x - dx));
    const b = Math.abs(f(x));
    const c = Math.abs(f(x + dx));
    if (b <= a && b <= c && b < 1e-3) {
      let l = x - dx;
      let r = x + dx;
      for (let j = 0; j < 100; j++) {
        const m1 = l + (r - l) / 3;
        const m2 = r - (r - l) / 3;
        if (Math.abs(f(m1)) < Math.abs(f(m2))) {
          r = m2;
        } else {
          l = m1;
        }
      }
      const z = (l + r) / 2;
      if (Math.abs(f(z)) < 1e-9) {
        push(z);
      }
    }
  }
  return out.sort((a, b) => a - b);
}

const toFloat = (q: Fraction): number => (Math.PI * q[0]) / q[1];

/** The window where an equation in x is compared: the interval, or [−2π, 2π]. */
function windowOf(spec: SolveSpec): PiInterval {
  return spec.on ?? { from: Q.frac(-2), to: TWO, closed: [true, true] };
}

/** A statement's truth set equals the engine's (on the step's interval when it has one). */
function sameAsSpec(spec: SolveSpec, s: Statement): boolean {
  const w = windowOf(spec);
  const want = pointsIn(spec.families, w);
  if (s.kind === 'set') {
    if (!spec.on) {
      return s.points.length === 0 && sameFamilies(s.families, spec.families);
    }
    if (s.answer && s.families.length === 0 && s.points.some(p => !inPi(p, w))) {
      return false;
    }
    const got = [...pointsIn(s.families, w), ...s.points.filter(p => inPi(p, w))];
    const uniq = got.filter((p, i) => got.findIndex(q => Q.equals(p, q)) === i).sort(Q.compare);
    return uniq.length === want.length && uniq.every((p, i) => Q.equals(p, want[i]!));
  }
  const zs = zerosOf(s.h, toFloat(w.from), toFloat(w.to)).filter(z =>
    inFloat(z, w),
  );
  const wf = want.map(toFloat);
  return zs.length === wf.length && zs.every((z, i) => Math.abs(z - wf[i]!) < 1e-6);
}

function inPi(p: Fraction, w: PiInterval): boolean {
  const a = Q.compare(p, w.from);
  const b = Q.compare(p, w.to);
  return (a > 0 || (a === 0 && w.closed[0])) && (b < 0 || (b === 0 && w.closed[1]));
}

function inFloat(z: number, w: PiInterval): boolean {
  const lo = toFloat(w.from);
  const hi = toFloat(w.to);
  return (z > lo + 1e-9 || (Math.abs(z - lo) <= 1e-9 && w.closed[0])) &&
    (z < hi - 1e-9 || (Math.abs(z - hi) <= 1e-9 && w.closed[1]));
}

/** The slip a wrong answer set shows, when it is a known one. */
function setSlip(spec: SolveSpec, s: Extract<Statement, { kind: 'set' }>): TrigSlip | undefined {
  if (spec.on && s.families.length === 0) {
    return 'trig_points_interval';
  }
  if (s.families.length === 0) {
    return undefined;
  }
  const key = (f: Family) => `${f.period[0]}/${f.period[1]}`;
  const want = new Set(spec.families.map(key));
  const his = new Set(s.families.map(key));
  const onePeriod = want.size === 1 && his.size === 1 && [...want][0] !== [...his][0];
  const ratio = Q.div(s.families[0]!.period, spec.families[0]!.period);
  const d = familyDiff(s.families, spec.families);
  if (d.extra.length === 0 && d.missing.length > 0) {
    // Fewer solutions than the engine's: 2x = θ + 2kπ divided on θ only,
    // 2kπ written for kπ (tan), or a family forgotten.
    const a = argumentSlope(spec.equation);
    if (onePeriod && a !== null && Q.equals(ratio, a)) {
      return 'trig_period_not_divided';
    }
    if (onePeriod && /^tan\(/.test(spec.equation)) {
      return 'trig_period_kpi';
    }
    return 'trig_family_missing';
  }
  if (onePeriod && Q.compare(ratio, ONE) < 0) {
    // More solutions: kπ written for 2kπ.
    return 'trig_period_kpi';
  }
  // sin x = sin θ answered ±θ.
  if (/^sin\(/.test(spec.equation) && s.families.length === spec.families.length) {
    const neg = spec.families.map(f => ({ base: Q.neg(f.base), period: f.period }));
    if (sameFamilies([...spec.families.slice(0, 1), ...neg.slice(0, 1)], s.families)) {
      return 'trig_sin_supplement';
    }
  }
  return undefined;
}

/** |a| of the equation's argument a·x + b, when it is not 1 (else null). */
function argumentSlope(equation: string): Fraction | null {
  try {
    const eq = readEquation(equation);
    const a: Fraction = [Math.abs(eq.u.a[0]), eq.u.a[1]];
    return Q.equals(a, ONE) ? null : a;
  } catch {
    return null;
  }
}

function judgeSolve(spec: SolveSpec, raw: string): TrigVerdict {
  const line = tidy(raw);
  const parts = line.split(IFF).filter(p => p !== '');
  if (parts.length === 0) {
    return { kind: 'unreadable' };
  }
  const statements = parts.map(statementOf);
  if (statements.some(s => s === null)) {
    return { kind: 'unreadable' };
  }
  for (const s of statements) {
    if (!sameAsSpec(spec, s!)) {
      if (s!.kind === 'set' && s!.answer) {
        const slip = setSlip(spec, s!);
        return slip ? { kind: 'wrong', slip } : { kind: 'wrong' };
      }
      return { kind: 'wrong' };
    }
  }
  const last = statements[statements.length - 1]!;
  const final =
    last.kind === 'set' &&
    last.answer &&
    (spec.on ? last.families.length === 0 : last.points.length === 0);
  return { kind: 'accepted', final };
}

// ---------------------------------------------------------------------------

export function judgeTrigLine(
  spec: TrigSpec,
  accepted: readonly string[],
  raw: string,
): TrigVerdict {
  const last = accepted[accepted.length - 1];
  if (last !== undefined && squash(last) === squash(raw)) {
    return { kind: 'unchanged' };
  }
  if (tidy(raw) === '') {
    return { kind: 'unreadable' };
  }
  return spec.kind === 'angle' ? judgeAngle(spec, raw) : judgeSolve(spec, raw);
}

/** «Show me»: the engine's answer, as the board writes it. */
export function trigReveal(spec: TrigSpec): string {
  if (spec.kind === 'angle') {
    const v = spec.principal ? principal(spec.value) : spec.value;
    return `${spec.target}${CONG}${piExpr(v).replace(/\*?pi/g, 'π')}[2π]`;
  }
  const show = (q: Fraction) => piExpr(q).replace(/\*?pi/g, 'π');
  if (spec.on) {
    const pts = spec.points ?? [];
    return pts.length === 0 ? 'S=∅' : `S={${pts.map(show).join(';')}}`;
  }
  if (spec.families.length === 0) {
    return 'S=∅';
  }
  return spec.families
    .map(f => {
      const per = Q.equals(f.period, ONE) ? 'kπ' : `${show(f.period).replace('π', 'kπ')}`;
      const base = show(f.base);
      return `x=${base === '0' ? '' : `${base}+`}${per}`;
    })
    .join(OR);
}
