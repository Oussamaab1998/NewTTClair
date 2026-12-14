/**
 * System lines on the board (pack B2, `line.system`,
 * docs/content/PACK_B2_PLAN.md (b) 1): a step that solves a linear system
 * of 2 or 3 equations, written one equation per line in the paper's letters.
 *
 * - Each equation he writes must FOLLOW from the system (its coefficient row
 *   is a combination of the system's rows, src/engine/linearSystem.ts), so
 *   a substitution, an elimination, Cramer's or Gauss's way pass in any
 *   order and a wrong line is caught where it happens. A chain
 *   `5x+2(3x-7)=11x-14=8` is checked link by link.
 * - The step is finished by the solution set: `S={(2;-1)}` (or `(x;y)=(2;-1)`),
 *   `S=∅` for a system with no solution, `S={(x;-x/2+2),x∈ℝ}` for infinitely
 *   many (checked at sampled values of the free letter). A couple alone that
 *   satisfies the system is a right line on the way (an example solution).
 * - «Montrer que (Σ) équivaut à …» (`equivalentTo`): finished when each
 *   printed equation has been reached, after some work (a printed equation
 *   copied first finishes nothing, D99).
 *
 * Named slips: a term moved without its sign, a right side not multiplied
 * with its equation, a sign lost on one term of a combination, the couple
 * written in the wrong order. Nothing here grades and nothing is generated:
 * every truth is an exact computation.
 */
import { exactValue } from '../engine/exactValue';
import { parseExpression, sameForm, type Node } from '../engine/expression';
import {
  cramer,
  isConsequence,
  rankOf,
  rowOf,
  rref,
  satisfies,
  solve,
  type Row,
  type Solution,
} from '../engine/linearSystem';
import {
  add,
  div,
  equals,
  frac,
  mul,
  neg,
  sub,
  type Fraction,
} from '../engine/rational';
import { normalizeLine, splitLine, splitTop } from './lineSides';
import { PARAM_SAMPLES } from '../engine/systemParam';
import { judgeSeparable, separableReveal } from './systemBack';

export const SYSTEM_SLIPS = [
  'sys_sign_moved',
  'sys_rhs_not_multiplied',
  'sys_combination_sign',
  'sys_couple_swapped',
  // Cramer's named lines (pack B2.1, 2026-12-12).
  'sys_det_plus',
  'sys_cramer_column',
  // Back from a change of unknown: a root lost (y² = 3 ⇒ y = √3 only).
  'sys_root_lost',
] as const;
export type SystemSlip = (typeof SYSTEM_SLIPS)[number];

export interface SystemSpec {
  /** The paper's unknowns, in the couple's order (`['x', 'y']`, `['a', 'b', 'c']`). */
  unknowns: readonly string[];
  /** The system, as the statement writes it (`3x-y=7`). */
  equations: readonly string[];
  /**
   * «Montrer que (Σ) équivaut à …»: the printed equations to reach. The
   * template checks they make a system with the same solutions.
   */
  equivalentTo?: readonly string[];
  /**
   * Letters with a known value on every line (pack B2.1, 2026-12-12): a
   * capital's value from the system before (X = 2 when X = |x|), or the
   * parameter at one case (m = 1). The template computes them.
   */
  known?: Readonly<Record<string, string>>;
  /**
   * The parameter of the coefficients, discussed (pack B2.1): its lines are
   * judged at sample values of m (PARAM_SAMPLES, never one of `except`, the
   * values where the system has no single solution, checked by the template).
   */
  param?: { name: string; except: readonly string[] };
  /** Cramer's named lines D, Dx, Dy (pack B2.1): the D key on the pad. */
  cramer?: boolean;
  /**
   * Back from a change of unknown (pack B2.1, `line.capital_letters`): each
   * equation in one unknown and not linear (|x| = 2, y² = 3, √y = 3); the
   * solutions are every combination of each unknown's roots
   * (src/method/systemBack.ts).
   */
  separable?: boolean;
  /** What «show me» gives when the template wrote it (checked by the engine): the set line. */
  reveal?: string;
}

export type SystemVerdict =
  | { kind: 'unreadable' }
  | { kind: 'unchanged' }
  | { kind: 'accepted'; final: boolean }
  /** A printed equation copied before any work (D99). */
  | { kind: 'skipped'; what: 'start' }
  | { kind: 'wrong'; slip?: SystemSlip };

const ZERO = frac(0);
const squash = (s: string): string => s.replace(/\s+/g, '');
const EMPTY = '∅';
const IN = '∈';
const REALS = 'ℝ';

function parseIn(text: string, letters: readonly string[]): Node | null {
  const p = parseExpression(text, { variables: [...letters] });
  return p.ok ? p.ast : null;
}

/** Every letter a line of the step may hold: the unknowns, the known letters, the parameter. */
export function lettersOfSpec(spec: SystemSpec): string[] {
  return [
    ...new Set([
      ...spec.unknowns,
      ...Object.keys(spec.known ?? {}),
      ...(spec.param ? [spec.param.name] : []),
    ]),
  ];
}

/** One numeric version of the system: its letters' values (known, m at a sample), its rows. */
interface Instance {
  fixed: Readonly<Record<string, Fraction>>;
  system: Row[];
}

/**
 * The row of `lhs = rhs`, or null when it is not a linear equation in the
 * unknowns (the other letters at their values in `fixed`).
 */
function equationRow(
  lhs: string,
  rhs: string,
  unknowns: readonly string[],
  letters: readonly string[] = unknowns,
  fixed: Readonly<Record<string, Fraction>> = {},
): Row | null {
  const l = parseIn(lhs, letters);
  const r = parseIn(rhs, letters);
  return l && r ? rowOf(l, r, unknowns, fixed) : null;
}

/** The values of the known letters (the template checked each is a number). */
function knownValues(spec: SystemSpec): Record<string, Fraction> {
  const out: Record<string, Fraction> = {};
  for (const [k, v] of Object.entries(spec.known ?? {})) {
    const p = parseIn(v, []);
    const q = p && exactValue(p);
    if (!q) {
      throw new Error(`content known value does not read: ${k} = ${v}`);
    }
    out[k] = q;
  }
  return out;
}

/** The system's rows at the letters' values (the content's own text: the template checked it reads). */
export function systemRows(
  spec: SystemSpec,
  fixed: Readonly<Record<string, Fraction>> = knownValues(spec),
): Row[] {
  const letters = lettersOfSpec(spec);
  return spec.equations.map(e => {
    const [l, r] = e.split('=');
    const row =
      l !== undefined && r !== undefined ? equationRow(l, r, spec.unknowns, letters, fixed) : null;
    if (!row) {
      throw new Error(`content equation does not read: ${e}`);
    }
    return row;
  });
}

/**
 * The versions of the system a line is judged on: one, or with a discussed
 * parameter, one per sample value of m where the system has one solution.
 */
function instancesOf(spec: SystemSpec): Instance[] {
  const known = knownValues(spec);
  if (!spec.param) {
    return [{ fixed: known, system: systemRows(spec, known) }];
  }
  const name = spec.param.name;
  const out: Instance[] = [];
  for (const q of PARAM_SAMPLES) {
    const fixed = { ...known, [name]: q };
    let system: Row[];
    try {
      system = systemRows(spec, fixed);
    } catch {
      continue;
    }
    if (solve(system).kind === 'unique') {
      out.push({ fixed, system });
    }
  }
  if (out.length < 4) {
    throw new Error('content system: too few values of the parameter with one solution');
  }
  return out;
}

// ---------------------------------------------------------------------------
// What a line says.

type LineRead =
  /** Equations, each adjacent pair of sides of each statement. */
  | { kind: 'equations'; rows: Row[]; links: [Node, Node][] }
  /** S = ∅. */
  | { kind: 'empty' }
  /** One tuple of numbers: S = {(…)} when `set`, a couple alone otherwise. */
  | { kind: 'tuple'; values: Fraction[]; set: boolean }
  /** S = {(…), t ∈ ℝ}: a tuple with free letters. */
  | { kind: 'family'; entries: Node[]; free: string[] }
  /** Cramer's named line: D, Dx … and the values of its sides. */
  | { kind: 'named'; name: string; target: Fraction; values: Fraction[] };

/** The parts of a tuple «(2;-1)» or «(2,5;-3)», or null. */
function tupleParts(text: string, n: number): string[] | null {
  const t = text.trim();
  if (!t.startsWith('(') || !t.endsWith(')')) {
    return null;
  }
  const inner = t.slice(1, -1);
  const bySemi = splitTop(inner, [';']);
  if (bySemi && bySemi.parts.length === n) {
    return bySemi.parts;
  }
  // «,» as the separator only when it cannot be a decimal comma: exactly n parts.
  const byComma = splitTop(inner, [',']);
  if (!inner.includes(';') && byComma && byComma.parts.length === n) {
    return byComma.parts;
  }
  return null;
}

/** The letters among `letters` an expression uses. */
function lettersIn(n: Node, letters: readonly string[], out: Set<string>): void {
  switch (n.type) {
    case 'var':
      if (letters.includes(n.name)) {
        out.add(n.name);
      }
      return;
    case 'num':
    case 'const':
      return;
    case 'unary':
    case 'call':
      lettersIn(n.arg, letters, out);
      return;
    case 'binary':
      lettersIn(n.left, letters, out);
      lettersIn(n.right, letters, out);
      return;
  }
}

/** «S = {…}», «S = ∅», «(x;y) = (…)», a couple alone; null when the line is none of these. */
function readSetLine(
  s: string,
  spec: SystemSpec,
  fixed: Readonly<Record<string, Fraction>>,
): LineRead | 'unreadable' | null {
  const n = spec.unknowns.length;
  let body: string | null = null;
  let set = false;
  const sEq = /^S=(.*)$/.exec(s);
  if (sEq) {
    const rest = sEq[1]!;
    if (rest === EMPTY || rest === '{}') {
      return { kind: 'empty' };
    }
    if (!rest.startsWith('{') || !rest.endsWith('}')) {
      return 'unreadable';
    }
    body = rest.slice(1, -1);
    set = true;
  } else {
    const names = `(${spec.unknowns.join(';')})`;
    const namesComma = `(${spec.unknowns.join(',')})`;
    if (s.startsWith(`${names}=`) || s.startsWith(`${namesComma}=`)) {
      body = s.slice(s.indexOf('=') + 1);
      set = true;
    } else if (s.startsWith('(') && !s.includes('=')) {
      body = s;
    } else {
      return null;
    }
  }
  // A family: «(x;-x/2+2),x∈ℝ» (the free letter's condition after the couple).
  let free: string[] = [];
  const inAt = body.indexOf(IN);
  if (inAt >= 0) {
    const close = body.lastIndexOf(')', inAt);
    const cond = body.slice(close + 1).replace(/^[,;]/, '');
    const m = new RegExp(`^([A-Za-z\\u03B1-\\u03C9])${IN}${REALS}$`).exec(cond);
    if (close < 0 || !m) {
      return 'unreadable';
    }
    free = [m[1]!];
    body = body.slice(0, close + 1);
  }
  const parts = tupleParts(body, n);
  if (!parts) {
    return 'unreadable';
  }
  const letters = [...new Set([...spec.unknowns, ...free])];
  const nodes = parts.map(p => parseIn(p, [...new Set([...letters, ...lettersOfSpec(spec)])]));
  if (nodes.some(x => x === null)) {
    return 'unreadable';
  }
  const used = new Set<string>();
  for (const x of nodes) {
    lettersIn(x!, letters, used);
  }
  if (used.size > 0) {
    // Letters in a set need their «∈ ℝ»; a couple alone is a number couple.
    if (!set || free.length === 0) {
      return 'unreadable';
    }
    return { kind: 'family', entries: nodes as Node[], free: [...used] };
  }
  const values = nodes.map(x => exactValue(x!, fixed));
  if (values.some(v => v === null)) {
    return 'unreadable';
  }
  return { kind: 'tuple', values: values as Fraction[], set };
}

/** Cramer's names in a line: D, and D followed by an unknown (Dx, Dy, Dz). */
function cramerName(spec: SystemSpec): RegExp {
  const u = spec.unknowns.filter(l => /^[a-z]$/.test(l)).join('');
  return u === '' ? /D/g : new RegExp(`D([${u}])?`, 'g');
}

/** The determinant a name stands for: D, or Dᵢ for the unknown after D. */
function cramerValue(inst: Instance, spec: SystemSpec, name: string): Fraction | null {
  if (inst.system.length !== spec.unknowns.length) {
    return null;
  }
  const c = cramer(inst.system);
  if (name === 'D') {
    return c.D;
  }
  const i = spec.unknowns.indexOf(name.slice(1));
  return i < 0 ? null : c.Di[i]!;
}

const fractionText = (q: Fraction): string => `(${q[0]}/${q[1]})`;

/**
 * «D = 3 × 2 − (−1) × 5 = 11», «Dx = … = 22»: every side after the name is
 * the engine's determinant (exactly, at the letters' values).
 */
function readNamedLine(
  s: string,
  spec: SystemSpec,
  inst: Instance,
): LineRead | 'unreadable' | null {
  const m = new RegExp(`^(${cramerName(spec).source})=(.+)$`).exec(s);
  if (!m) {
    return null;
  }
  const target = cramerValue(inst, spec, m[1]!);
  if (!target) {
    return 'unreadable';
  }
  const sides = splitTop(m[m.length - 1]!, ['=']);
  if (!sides || sides.parts.some(p => p === '')) {
    return 'unreadable';
  }
  const values: Fraction[] = [];
  for (const side of sides.parts) {
    const n = parseIn(side, lettersOfSpec(spec));
    const v = n && exactValue(n, inst.fixed);
    if (!v) {
      return 'unreadable';
    }
    values.push(v);
  }
  return { kind: 'named', name: m[1]!, target, values };
}

function readLine(raw: string, spec: SystemSpec, inst: Instance): LineRead | 'unreadable' {
  let s = squash(normalizeLine(raw));
  const named = readNamedLine(s, spec, inst);
  if (named !== null) {
    return named;
  }
  if (/D/.test(s)) {
    // «x = Dx/D = 22/11 = 2»: the names stand for their values.
    let bad = false;
    s = s.replace(cramerName(spec), name => {
      const v = cramerValue(inst, spec, name);
      if (!v) {
        bad = true;
        return name;
      }
      return fractionText(v);
    });
    if (bad) {
      return 'unreadable';
    }
    raw = s;
  }
  const asSet = readSetLine(s, spec, inst.fixed);
  if (asSet !== null) {
    return asSet;
  }
  const parts = splitLine(raw);
  if (!parts) {
    return 'unreadable';
  }
  const letters = lettersOfSpec(spec);
  const rows: Row[] = [];
  const links: [Node, Node][] = [];
  for (const st of parts.statements) {
    if (st.set || st.sides.length < 2 || st.rels.some(r => r !== '=')) {
      return 'unreadable';
    }
    for (let i = 0; i + 1 < st.sides.length; i++) {
      const row = equationRow(st.sides[i]!, st.sides[i + 1]!, spec.unknowns, letters, inst.fixed);
      if (!row) {
        return 'unreadable';
      }
      rows.push(row);
      links.push([parseIn(st.sides[i]!, letters)!, parseIn(st.sides[i + 1]!, letters)!]);
    }
  }
  return rows.length > 0 ? { kind: 'equations', rows, links } : 'unreadable';
}

// ---------------------------------------------------------------------------
// Slips.

const isZero = (q: Fraction) => q[0] === 0;

/** c₁, c₂ with c₁·a + c₂·b = t on the given positions, when exactly one couple does. */
function combination(
  a: Row,
  b: Row,
  t: Row,
  positions: readonly number[],
): [Fraction, Fraction] | null {
  const [p, q] = positions.filter(i => !(isZero(a[i]!) && isZero(b[i]!)));
  if (p === undefined || q === undefined) {
    return null;
  }
  const d = sub(mul(a[p]!, b[q]!), mul(a[q]!, b[p]!));
  if (isZero(d)) {
    return null;
  }
  const c1 = div(sub(mul(t[p]!, b[q]!), mul(t[q]!, b[p]!)), d);
  const c2 = div(sub(mul(a[p]!, t[q]!), mul(a[q]!, t[p]!)), d);
  const fits = positions.every(i =>
    equals(add(mul(c1, a[i]!), mul(c2, b[i]!)), t[i]!),
  );
  return fits ? [c1, c2] : null;
}

/** The slip a wrong equation is, if one is recognized. */
function slipOf(system: readonly Row[], pool: readonly Row[], row: Row): SystemSlip | undefined {
  const width = row.length;
  const last = width - 1;
  const follows = (r: Row) => isConsequence(system, r);
  // A term moved to the other side (or copied) without its sign.
  for (let p = 0; p < width; p++) {
    if (!isZero(row[p]!) && follows(row.map((v, i) => (i === p ? neg(v) : v)))) {
      return 'sys_sign_moved';
    }
  }
  const one = frac(1);
  // An equation multiplied (alone or in a combination) but not its right side.
  for (const a of pool) {
    for (const b of [...pool, row.map(() => ZERO)]) {
      if (a === b) {
        continue;
      }
      const coeffs = Array.from({ length: last }, (_, i) => i);
      const c =
        b.every(isZero) && a.slice(0, last).some(v => !isZero(v))
          ? scaleOf(a, row, coeffs)
          : combination(a, b, row, coeffs);
      if (!c) {
        continue;
      }
      const [c1, c2] = c;
      const bad = [
        !equals(c1, one) ? add(a[last]!, mul(c2, b[last]!)) : null,
        !equals(c2, one) && !b.every(isZero) ? add(mul(c1, a[last]!), b[last]!) : null,
      ];
      if (bad.some(v => v !== null && equals(v, row[last]!))) {
        return 'sys_rhs_not_multiplied';
      }
    }
  }
  // A combination of two equations with the sign of one term lost.
  for (let i = 0; i < pool.length; i++) {
    for (let j = i + 1; j < pool.length; j++) {
      const a = pool[i]!;
      const b = pool[j]!;
      for (let p = 0; p < width; p++) {
        const others = Array.from({ length: width }, (_, k) => k).filter(k => k !== p);
        const c = combination(a, b, row, others);
        if (!c || isZero(c[0]) || isZero(c[1])) {
          continue;
        }
        const [c1, c2] = c;
        const x = mul(c1, a[p]!);
        const y = mul(c2, b[p]!);
        const right = add(x, y);
        const lost = [sub(x, y), sub(y, x)];
        if (!equals(row[p]!, right) && lost.some(v => equals(v, row[p]!))) {
          return 'sys_combination_sign';
        }
      }
    }
  }
  return undefined;
}

/** k with k·a = t on the positions (a not zero there). */
function scaleOf(a: Row, t: Row, positions: readonly number[]): [Fraction, Fraction] | null {
  const p = positions.find(i => !isZero(a[i]!));
  if (p === undefined) {
    return null;
  }
  const k = div(t[p]!, a[p]!);
  return positions.every(i => equals(mul(k, a[i]!), t[i]!)) ? [k, ZERO] : null;
}

// ---------------------------------------------------------------------------
// The judge.

/** Is the family (entries in the free letters) exactly the solution set? */
function familyIsSolution(
  rows: readonly Row[],
  sol: Solution,
  entries: readonly Node[],
  free: readonly string[],
  fixed: Readonly<Record<string, Fraction>> = {},
): boolean {
  if (sol.kind !== 'infinite' || free.length !== sol.free.length) {
    return false;
  }
  const n = entries.length;
  const at = (vals: readonly Fraction[]): Fraction[] | null => {
    const scope: Record<string, Fraction> = { ...fixed };
    free.forEach((f, i) => {
      scope[f] = vals[i]!;
    });
    const out: Fraction[] = [];
    for (const e of entries) {
      const v = exactValue(e, scope);
      if (!v) {
        return null;
      }
      out.push(v);
    }
    return out;
  };
  const samples = [frac(0), frac(1), frac(-2), frac(5, 3), frac(-7, 2)];
  const points: Fraction[][] = [];
  for (const s of samples) {
    const p = at(free.map((_, i) => (i === 0 ? s : samples[(i + 2) % samples.length]!)));
    if (!p || !satisfies(rows, p)) {
      return false;
    }
    points.push(p);
  }
  // As many independent directions as free unknowns: the whole set, not a part.
  const base = at(free.map(() => ZERO));
  if (!base) {
    return false;
  }
  const dirs: Row[] = [];
  for (let i = 0; i < free.length; i++) {
    const p = at(free.map((_, j) => (j === i ? frac(1) : ZERO)));
    if (!p) {
      return false;
    }
    dirs.push([...p.map((v, k) => sub(v, base[k]!)), ZERO]);
  }
  return n > 0 && rankOf(dirs) === free.length;
}

/** A link written in a printed equation's own form (either side first). */
function isGoalForm(link: readonly [Node, Node], goal: readonly [Node, Node]): boolean {
  return (
    (sameForm(link[0], goal[0]) && sameForm(link[1], goal[1])) ||
    (sameForm(link[0], goal[1]) && sameForm(link[1], goal[0]))
  );
}

interface State {
  /** His accepted equations' rows (the pool for the slips). */
  rows: Row[];
  /** Goals of `equivalentTo` reached. */
  reached: boolean[];
  /** Any accepted line yet. */
  worked: boolean;
}

/** The slip of a wrong determinant: a sum for the difference, the wrong column replaced. */
function namedSlip(inst: Instance, spec: SystemSpec, name: string, v: Fraction): SystemSlip | undefined {
  const n = spec.unknowns.length;
  if (inst.system.length !== n || n !== 2) {
    return undefined;
  }
  const A = inst.system.map(r => r.slice(0, n));
  const B = inst.system.map(r => r[n]!);
  const col = name === 'D' ? -1 : spec.unknowns.indexOf(name.slice(1));
  const M = A.map((r, i) => r.map((x, j) => (j === col ? B[i]! : x)));
  const plus = add(mul(M[0]![0]!, M[1]![1]!), mul(M[0]![1]!, M[1]![0]!));
  if (equals(v, plus) && !equals(v, cramer(inst.system).D)) {
    return 'sys_det_plus';
  }
  if (col >= 0) {
    const { D, Di } = cramer(inst.system);
    const others = [D, ...Di.filter((_, j) => j !== col), neg(Di[col]!)];
    if (others.some(o => equals(o, v)) && !equals(v, Di[col]!)) {
      return 'sys_cramer_column';
    }
  }
  return undefined;
}

function step(
  spec: SystemSpec,
  inst: Instance,
  goals: readonly (readonly [Node, Node])[],
  state: State,
  raw: string,
): { verdict: SystemVerdict; state: State } {
  const keep = (verdict: SystemVerdict) => ({ verdict, state });
  const system = inst.system;
  const read = readLine(raw, spec, inst);
  if (read === 'unreadable') {
    return keep({ kind: 'unreadable' });
  }
  const sol = solve(system);
  switch (read.kind) {
    case 'named': {
      const bad = read.values.find(v => !equals(v, read.target));
      if (bad) {
        const slip = namedSlip(inst, spec, read.name, bad);
        return keep(slip ? { kind: 'wrong', slip } : { kind: 'wrong' });
      }
      return {
        verdict: { kind: 'accepted', final: false },
        state: { ...state, worked: true },
      };
    }
    case 'empty':
      return keep(
        sol.kind === 'none' && goals.length === 0
          ? { kind: 'accepted', final: true }
          : { kind: 'wrong' },
      );
    case 'family':
      return keep(
        goals.length === 0 && familyIsSolution(system, sol, read.entries, read.free, inst.fixed)
          ? { kind: 'accepted', final: true }
          : { kind: 'wrong' },
      );
    case 'tuple': {
      if (satisfies(system, read.values)) {
        // The set of a system with one solution finishes it; a couple alone
        // (or one couple of infinitely many) is a right line on the way.
        const final = read.set && sol.kind === 'unique' && goals.length === 0;
        if (read.set && sol.kind !== 'unique') {
          return keep({ kind: 'wrong' });
        }
        return {
          verdict: { kind: 'accepted', final },
          state: { ...state, worked: true },
        };
      }
      if (
        sol.kind === 'unique' &&
        read.values.length === 2 &&
        equals(read.values[0]!, sol.values[1]!) &&
        equals(read.values[1]!, sol.values[0]!)
      ) {
        return keep({ kind: 'wrong', slip: 'sys_couple_swapped' });
      }
      return keep({ kind: 'wrong' });
    }
    case 'equations': {
      for (const row of read.rows) {
        const numbersOnly = row.slice(0, -1).every(isZero);
        if (!isConsequence(system, row, numbersOnly)) {
          const slip = slipOf(system, [...system, ...state.rows], row);
          return keep(slip ? { kind: 'wrong', slip } : { kind: 'wrong' });
        }
      }
      if (goals.length > 0) {
        const hits = goals.map(g => read.links.some(l => isGoalForm(l, g)));
        const onlyGoals = read.links.every(l => goals.some(g => isGoalForm(l, g)));
        if (!state.worked && onlyGoals && read.rows.length === 1) {
          return keep({ kind: 'skipped', what: 'start' });
        }
        const reached = state.reached.map((v, i) => v || hits[i]!);
        return {
          verdict: { kind: 'accepted', final: reached.every(Boolean) },
          state: {
            rows: [...state.rows, ...read.rows],
            reached,
            worked: true,
          },
        };
      }
      return {
        verdict: { kind: 'accepted', final: false },
        state: { ...state, rows: [...state.rows, ...read.rows], worked: true },
      };
    }
  }
}

type Goal = readonly [Node, Node];
const ROWS = new WeakMap<
  SystemSpec,
  { system: Row[]; goals: Goal[]; instances: Instance[] }
>();

function rowsOf(spec: SystemSpec): { system: Row[]; goals: Goal[]; instances: Instance[] } {
  let r = ROWS.get(spec);
  if (!r) {
    const instances = instancesOf(spec);
    const letters = lettersOfSpec(spec);
    r = {
      system: instances[0]!.system,
      instances,
      goals: (spec.equivalentTo ?? []).map(e => {
        const [l, rr] = e.split('=');
        const a = l === undefined ? null : parseIn(l, letters);
        const b = rr === undefined ? null : parseIn(rr, letters);
        if (!a || !b) {
          throw new Error(`content equation does not read: ${e}`);
        }
        return [a, b] as const;
      }),
    };
    ROWS.set(spec, r);
  }
  return r;
}

/** The verdict of the line on one version of the system, after his accepted lines. */
function judgeOn(
  spec: SystemSpec,
  inst: Instance,
  goals: readonly Goal[],
  accepted: readonly string[],
  raw: string,
): SystemVerdict {
  let state: State = { rows: [], reached: goals.map(() => false), worked: false };
  for (const a of accepted) {
    const s = step(spec, inst, goals, state, a);
    if (s.verdict.kind === 'accepted') {
      state = s.state;
    }
  }
  return step(spec, inst, goals, state, raw).verdict;
}

export function judgeSystemLine(
  spec: SystemSpec,
  accepted: readonly string[],
  raw: string,
): SystemVerdict {
  const last = accepted[accepted.length - 1];
  if (last !== undefined && squash(last) === squash(raw)) {
    return { kind: 'unchanged' };
  }
  if (spec.separable) {
    return judgeSeparable(spec, accepted, raw);
  }
  const { instances, goals } = rowsOf(spec);
  const verdicts = instances.map(inst => judgeOn(spec, inst, goals, accepted, raw));
  if (instances.length === 1) {
    return verdicts[0]!;
  }
  // A discussed parameter: the line must hold at every value of m where it
  // reads (a line with 1/(m + 1) does not read at m = −1); at four at least.
  const read = verdicts.filter(v => v.kind !== 'unreadable');
  if (read.length < 4) {
    return { kind: 'unreadable' };
  }
  const wrong = read.find(v => v.kind === 'wrong');
  if (wrong) {
    return wrong;
  }
  const skipped = read.find(v => v.kind === 'skipped');
  if (skipped) {
    return skipped;
  }
  const accepts = read.filter(
    (v): v is Extract<SystemVerdict, { kind: 'accepted' }> => v.kind === 'accepted',
  );
  if (accepts.length !== read.length) {
    return { kind: 'unreadable' };
  }
  return { kind: 'accepted', final: accepts.every(v => v.final) };
}

/** The engine's solution of a step's system (for the template's checks and «show me»). */
export function systemSolution(spec: SystemSpec): Solution {
  return solve(rowsOf(spec).system);
}

/** Exact fraction as the board writes it: `-1`, `5/2`. */
function numberText(q: Fraction): string {
  return q[1] === 1 ? String(q[0]) : `${q[0]}/${q[1]}`;
}

/** `k·letter` as the board writes it: `x`, `-x`, `3x`, `-x/2`, `3x/2`; '' when k = 0. */
function termText(k: Fraction, letter: string): string {
  if (k[0] === 0) {
    return '';
  }
  const num = k[0] === 1 ? '' : k[0] === -1 ? '-' : String(k[0]);
  return k[1] === 1 ? `${num}${letter}` : `${num}${letter}/${k[1]}`;
}

/**
 * The family of a system with exactly one free unknown, as the reader of a
 * set line reads it: `S={(x;-x/2+2),x∈ℝ}`. The system is reduced with its
 * columns reversed, so the last unknowns are solved in terms of the first
 * (y in terms of x, as the books write it). Null for another count of free
 * unknowns (the reader takes one free letter).
 */
function familyText(spec: SystemSpec, sol: Extract<Solution, { kind: 'infinite' }>): string | null {
  if (sol.free.length !== 1) {
    return null;
  }
  const n = spec.unknowns.length;
  const back = (j: number): number => n - 1 - j;
  const reversed = rowsOf(spec).system.map(r => [...r.slice(0, n).reverse(), r[n]!]);
  const { rows: m, pivots } = rref(reversed);
  const f = Array.from({ length: n }, (_, j) => j).find(j => !pivots.includes(j))!;
  const letter = spec.unknowns[back(f)]!;
  const entries = spec.unknowns.map((u, i) => {
    const r = pivots.indexOf(back(i));
    if (r < 0) {
      return u;
    }
    const term = termText(neg(m[r]![f]!), letter);
    const c = m[r]![n]!;
    if (term === '') {
      return numberText(c);
    }
    return c[0] === 0 ? term : `${term}${c[0] > 0 ? '+' : ''}${numberText(c)}`;
  });
  return `S={(${entries.join(';')}),${letter}${IN}${REALS}}`;
}

/**
 * What «show me» gives at the end of the help ladder (hard rule 6): the
 * solution set the engine computed, or the printed equations to reach.
 * Never a chain of work it does not have. A family with one free unknown is
 * written as the set line that finishes the step; with more, the reduced
 * system's independent equations.
 */
export function systemReveal(spec: SystemSpec): string {
  if (spec.reveal !== undefined) {
    return spec.reveal;
  }
  if (spec.separable) {
    return separableReveal(spec);
  }
  if (spec.equivalentTo && spec.equivalentTo.length > 0) {
    return spec.equivalentTo.join(' ; ');
  }
  const sol = systemSolution(spec);
  if (sol.kind === 'unique') {
    return `S={(${sol.values.map(numberText).join(';')})}`;
  }
  if (sol.kind === 'none') {
    return `S=${EMPTY}`;
  }
  // Infinitely many: the family when one unknown is free, else the system
  // reduced to its independent equations.
  return familyText(spec, sol) ?? spec.equations.slice(0, sol.rank).join(' ; ');
}

/** For the content's checks (templatesSystem.ts). */
export const systemContent = { equationRow, readLine, rowsOf, knownValues };
