/**
 * Lines on a trinôme step (pack B2, `tpl.polynomial`,
 * docs/content/PACK_B2_PLAN.md (b) 3): a named quantity, then its
 * calculation, each side checked by value against the engine's
 * (src/engine/polynomial.ts), never by the content:
 *
 *   Δ = b² − 4ac = (−5)² − 4 × 2 × (−3) = 49
 *   x₁ = (−b − √Δ)/(2a) = (5 − 7)/4 = −1/2
 *   S = {−1/2 ; 3}
 *   x₁ × x₂ = c/a = −10/3,  f(1) = 3 + 7 − 10 = 0
 *
 * A side may use the trinôme's own letters a, b, c and Δ (their values are
 * the step's). A quantity is reached when a side ends on a final form of its
 * value (`−1/2`, `(7 − √5)/2`); the step is finished when every goal
 * quantity has all its values reached, on this line or an earlier one.
 * A side equal to a known wrong value is a named slip (Δ = b² + 4ac, the
 * root with Δ in place of √Δ…).
 */
import { canonical, evaluateReal, parseExpression, type Node } from '../engine/expression';
import { fracText, surdForms, surdLatex, surdValue, type Surd } from '../engine/polynomial';
import { toNumber, type Fraction } from '../engine/rational';

export const POLY_SLIPS = [
  'poly_delta_plus',
  'poly_root_no_sqrt',
  'poly_root_minus_b',
  'poly_root_two_a',
  'poly_sum_sign',
  'poly_product_sign',
] as const;
export type PolySlip = (typeof POLY_SLIPS)[number];

export interface PolyQuantity {
  /** His spellings of its name, normalised (`Δ`, `x1`, `x'`, `f(1)`, `a+b+c`). */
  labels: readonly string[];
  /** The values it may stand for (a root's name: either root). */
  values: readonly Surd[];
  /** The step is finished when every value of every goal is reached. */
  goal: boolean;
  /** As shown («show me», the AI pack): `\Delta`. */
  tex: string;
  /**
   * A claim he knows before writing («vérifier que 1 est une racine»): the
   * value is reached only after a calculation on the same line (f(1) = 0
   * alone finishes nothing, D99).
   */
  work?: boolean;
}

export interface PolySpec {
  quantities: readonly PolyQuantity[];
  /** The letters his sides may use, and their values (a, b, c, Δ). */
  scope: Readonly<Record<string, Fraction>>;
  /** Known wrong values: a side equal to one of them (on a quantity with one of `labels`) is the slip. */
  slips: readonly { id: PolySlip; labels: readonly string[]; value: number }[];
  /**
   * A set line «S = {…}» (or «S = ∅») reaches the goal quantity whose
   * labels hold `S`: its values exactly, in final forms.
   */
  setLabel?: boolean;
}

export type PolyVerdict =
  | { kind: 'unreadable' }
  | { kind: 'unchanged' }
  | { kind: 'accepted'; final: boolean }
  | { kind: 'wrong'; slip?: PolySlip };

const DELTA = 'Δ';

/** His line in the parser's spelling: ×, −, √, subscripts, primes. */
export function normalise(raw: string): string {
  return raw
    .replace(/[×·]/g, '*')
    .replace(/−/g, '-')
    .replace(/′/g, "'")
    .replace(/″/g, "''")
    .replace(/₁/g, '1')
    .replace(/₂/g, '2')
    .replace(/₀/g, '0')
    .replace(/_/g, '')
    .replace(/\s+/g, '')
    .replace(/√\(/g, 'sqrt(')
    .replace(/√([0-9]+(?:,[0-9]+)?|[A-Za-zΔ]'?)/g, 'sqrt($1)');
}

const close = (a: number, b: number): boolean =>
  Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));

/** A side's value with the step's letters, or null when it does not read. */
function sideValue(text: string, spec: PolySpec): { value: number; ast: Node } | null {
  let t = text;
  // Δ′ then Δ: their values, as numbers in brackets.
  for (const name of [`${DELTA}'`, DELTA]) {
    const v = spec.scope[name];
    if (v !== undefined) {
      t = t.split(name).join(`(${fracText(v)})`);
    }
  }
  if (t.includes(DELTA)) {
    return null;
  }
  const letters = Object.keys(spec.scope).filter(k => /^[a-z]$/.test(k));
  const p = parseExpression(t, { variables: letters });
  if (!p.ok) {
    return null;
  }
  const scope: Record<string, number> = {};
  for (const l of letters) {
    scope[l] = toNumber(spec.scope[l]!);
  }
  try {
    const value = evaluateReal(p.ast, scope);
    return Number.isFinite(value) ? { value, ast: p.ast } : null;
  } catch {
    return null;
  }
}

const FORMS = new WeakMap<Surd, Set<string>>();
function formsOf(s: Surd): Set<string> {
  let f = FORMS.get(s);
  if (!f) {
    f = new Set(
      surdForms(s).flatMap(text => {
        const p = parseExpression(text, { variables: [] });
        return p.ok ? [canonical(p.ast)] : [];
      }),
    );
    FORMS.set(s, f);
  }
  return f;
}

/** Is this side written as a final form of the value (no calculation left)? */
const isFinal = (ast: Node, s: Surd): boolean => formsOf(s).has(canonical(ast));

type Read =
  | { kind: 'unreadable' }
  | { kind: 'wrong'; slip?: PolySlip }
  /** The quantity, and the values his line reached in a final form. */
  | { kind: 'ok'; q: PolyQuantity; reached: Surd[] };

/** The elements of `{a ; b}` (or ∅). */
function setItems(text: string): string[] | null {
  if (text === '∅' || text === '{}') {
    return [];
  }
  if (!text.startsWith('{') || !text.endsWith('}')) {
    return null;
  }
  const inner = text.slice(1, -1);
  return inner === '' ? [] : inner.split(';');
}

function readSetLine(sides: string[], spec: PolySpec): Read {
  const q = spec.quantities.find(x => x.labels.includes('S'));
  if (!q || sides.length !== 1) {
    return { kind: 'unreadable' };
  }
  const items = setItems(sides[0]!);
  if (!items) {
    return { kind: 'unreadable' };
  }
  const reached: Surd[] = [];
  for (const it of items) {
    const v = sideValue(it, spec);
    if (!v) {
      return { kind: 'unreadable' };
    }
    const s = q.values.find(x => close(surdValue(x), v.value));
    if (!s || reached.includes(s)) {
      return { kind: 'wrong' };
    }
    if (!isFinal(v.ast, s)) {
      // A set holds its final values, not a calculation.
      return { kind: 'wrong' };
    }
    reached.push(s);
  }
  if (reached.length !== q.values.length) {
    return { kind: 'wrong' };
  }
  return { kind: 'ok', q, reached };
}

function readLine(raw: string, spec: PolySpec): Read {
  const line = normalise(raw);
  const parts = line.split('=');
  if (parts.length < 2 || parts.some(x => x === '')) {
    return { kind: 'unreadable' };
  }
  const [label, ...rest] = parts as [string, ...string[]];
  if (label === 'S' && spec.setLabel && /[{}∅]/.test(rest[0] ?? '')) {
    return readSetLine(rest, spec);
  }
  // A named quantity; or, on a quantity that takes any calculation ('*':
  // «3 × 1² + 7 × 1 − 10 = 0»), the first part is a side too.
  const named = spec.quantities.find(x => x.labels.includes(label));
  const q = named ?? spec.quantities.find(x => x.labels.includes('*'));
  if (!q) {
    return { kind: 'unreadable' };
  }
  const sides = named ? rest : parts;
  let value: Surd | null = null;
  let last: Node | null = null;
  for (const side of sides) {
    const v = sideValue(side, spec);
    if (!v) {
      return { kind: 'unreadable' };
    }
    const s: Surd | null = value ?? q.values.find(x => close(surdValue(x), v.value)) ?? null;
    if (!s || !close(surdValue(s), v.value)) {
      const slip = spec.slips.find(x => x.labels.some(l => q.labels.includes(l)) && close(x.value, v.value));
      return slip ? { kind: 'wrong', slip: slip.id } : { kind: 'wrong' };
    }
    value = s;
    last = v.ast;
  }
  const worked = !q.work || sides.length >= 2;
  return { kind: 'ok', q, reached: value && last && worked && isFinal(last, value) ? [value] : [] };
}

export function judgePolyLine(spec: PolySpec, before: readonly string[], raw: string): PolyVerdict {
  const squash = (s: string) => normalise(s);
  if (before.some(b => squash(b) === squash(raw))) {
    return { kind: 'unchanged' };
  }
  // «x₁ = … et x₂ = …» (or «ou») on one line: each piece is read on its own.
  const pieces = (line: string) => line.split(/\s+(?:et|ou)\s+/);
  const mine = pieces(raw).map(p => readLine(p, spec));
  const off = mine.find(x => x.kind !== 'ok');
  if (off) {
    return off as Exclude<Read, { kind: 'ok' }>;
  }
  const reached = new Map<PolyQuantity, Set<Surd>>();
  for (const b of before) {
    for (const x of pieces(b).map(p => readLine(p, spec))) {
      if (x.kind === 'ok') {
        const set = reached.get(x.q) ?? new Set<Surd>();
        x.reached.forEach(s => set.add(s));
        reached.set(x.q, set);
      }
    }
  }
  for (const x of mine) {
    if (x.kind === 'ok') {
      const set = reached.get(x.q) ?? new Set<Surd>();
      x.reached.forEach(s => set.add(s));
      reached.set(x.q, set);
    }
  }
  const final = spec.quantities
    .filter(q => q.goal)
    .every(q => q.values.every(v => reached.get(q)?.has(v) ?? false));
  return { kind: 'accepted', final };
}

/** What «show me» writes: each goal quantity with its values. */
export function polyReveal(spec: PolySpec): string {
  return spec.quantities
    .filter(q => q.goal)
    .map(q => {
      if (q.labels.includes('S')) {
        return q.values.length === 0
          ? 'S = \\emptyset'
          : `S = \\{${q.values.map(surdLatex).join(' \\; ; \\; ')}\\}`;
      }
      return q.values.map(v => `${q.tex} = ${surdLatex(v)}`).join(' \\quad ');
    })
    .join(' \\quad ');
}
