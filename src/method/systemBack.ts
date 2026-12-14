/**
 * Back from a change of unknown (pack B2.1, `line.capital_letters`,
 * docs/content/PACK_B2_PLAN.md (b) 2): «on pose X = |x| et Y = y²»; the
 * system in X and Y gave X = 2 and Y = 3, so |x| = 2 and y² = 3. Each
 * equation is in ONE unknown and need not be linear, so the solutions are
 * every combination of each unknown's roots (src/engine/separable.ts):
 * (±2 ; ±√3).
 *
 * His lines (the capitals stand for their values, so «X = |x|» reads as
 * |x| = 2):
 * - a statement in one unknown («|x| = 2», «x = 2 ou x = −2», «y² = 3 ⇔ y =
 *   √3 ou y = −√3») must have exactly that unknown's roots as its truth set
 *   (a lost root is `sys_root_lost`; an extra one is wrong);
 * - a statement in several unknowns must hold at every solution;
 * - a statement with numbers only must be true;
 * - the set of couples «S = {(2 ; √3) ; …}» finishes the step when it is
 *   exactly the solutions, in any order.
 * Nothing here grades and nothing is generated: every truth is computed.
 */
import {
  evaluateReal,
  parseExpression,
  PLACEHOLDERS,
  type Node,
} from '../engine/expression';
import { readSet, readTupleSet, tupleOf, type Truth } from '../engine/intervals';
import { REALS, sameTruthSet, type Chain, type Rel } from '../engine/relation';
import { rootsOf, sameReal } from '../engine/separable';
import { splitLine, normalizeLine, type Statement } from './lineSides';
import type { SystemSpec, SystemVerdict } from './systemLine';

const squash = (s: string): string => s.replace(/\s+/g, '');

/** The solutions, and each unknown's roots. */
export interface SeparableSolutions {
  roots: Record<string, number[]>;
  tuples: number[][];
  known: Record<string, number>;
}

function parse(text: string, letters: readonly string[]): Node | null {
  const p = parseExpression(text, { variables: [...letters] });
  return p.ok ? p.ast : null;
}

const mentionsAny = (n: Node, letters: readonly string[], out: Set<string>): void => {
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
      mentionsAny(n.arg, letters, out);
      return;
    case 'binary':
      mentionsAny(n.left, letters, out);
      mentionsAny(n.right, letters, out);
      return;
  }
};

function knownNumbers(spec: SystemSpec): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(spec.known ?? {})) {
    const n = parse(v, []);
    const x = n ? evaluateReal(n) : Number.NaN;
    if (!Number.isFinite(x)) {
      throw new Error(`content known value does not read: ${k} = ${v}`);
    }
    out[k] = x;
  }
  return out;
}

const letters = (spec: SystemSpec) => [...spec.unknowns, ...Object.keys(spec.known ?? {})];

const CACHE = new WeakMap<SystemSpec, SeparableSolutions>();

/**
 * The solutions of a separable spec: each equation `g(u) = c` in one
 * unknown, every unknown in exactly one equation. Throws (content refused)
 * for any other shape, or a form `rootsOf` does not know.
 */
export function separableSolutions(spec: SystemSpec): SeparableSolutions {
  const hit = CACHE.get(spec);
  if (hit) {
    return hit;
  }
  const known = knownNumbers(spec);
  const ls = letters(spec);
  const roots: Record<string, number[]> = {};
  for (const e of spec.equations) {
    const sides = e.split('=');
    const l = sides.length === 2 ? parse(sides[0]!, ls) : null;
    const r = sides.length === 2 ? parse(sides[1]!, ls) : null;
    if (!l || !r) {
      throw new Error(`separable: ${e} does not read`);
    }
    const inL = new Set<string>();
    const inR = new Set<string>();
    mentionsAny(l, spec.unknowns, inL);
    mentionsAny(r, spec.unknowns, inR);
    if (inL.size + inR.size !== 1) {
      throw new Error(`separable: ${e} is not in one unknown`);
    }
    const [g, c] = inL.size === 1 ? [l, r] : [r, l];
    const u = [...inL, ...inR][0]!;
    if (roots[u]) {
      throw new Error(`separable: ${u} is in two equations`);
    }
    const value = evaluateReal(c, known);
    const found = Number.isFinite(value) ? rootsOf(substituteKnown(g, known), u, value) : null;
    if (!found) {
      throw new Error(`separable: ${e} is not a form the engine undoes`);
    }
    roots[u] = found;
  }
  if (spec.unknowns.some(u => !roots[u])) {
    throw new Error('separable: an unknown has no equation');
  }
  let tuples: number[][] = [[]];
  for (const u of spec.unknowns) {
    tuples = tuples.flatMap(t => roots[u]!.map(v => [...t, v]));
  }
  const out = { roots, tuples, known };
  CACHE.set(spec, out);
  return out;
}

/** The known letters replaced by their numbers (a node with only the unknowns). */
function substituteKnown(n: Node, known: Readonly<Record<string, number>>): Node {
  switch (n.type) {
    case 'var':
      return Object.hasOwn(known, n.name)
        ? { type: 'num', value: known[n.name]!, text: String(known[n.name]) }
        : n;
    case 'num':
    case 'const':
      return n;
    case 'unary':
      return { ...n, arg: substituteKnown(n.arg, known) };
    case 'call':
      return { ...n, arg: substituteKnown(n.arg, known) };
    case 'binary':
      return {
        ...n,
        left: substituteKnown(n.left, known),
        right: substituteKnown(n.right, known),
      };
  }
}

const sameTuples = (a: readonly number[][], b: readonly number[][]): boolean =>
  a.length === b.length &&
  a.every(t => b.some(u => t.every((v, i) => sameReal(v, u[i]!)))) &&
  b.every(t => a.some(u => t.every((v, i) => sameReal(v, u[i]!))));

const readNumber = (t: string): Node | null => {
  const n = parse(t, []);
  if (!n) {
    return null;
  }
  try {
    return Number.isFinite(evaluateReal(n)) ? n : null;
  } catch {
    return null;
  }
};

/** «S = {…}», «(x ; y) = (…)», or a couple alone: its tuples (and whether it is a set). */
function readTuples(s: string, spec: SystemSpec): { tuples: number[][]; set: boolean } | 'unreadable' | null {
  const n = spec.unknowns.length;
  const names = [`(${spec.unknowns.join(';')})=`, `(${spec.unknowns.join(',')})=`];
  let body: string;
  let set = true;
  if (s.startsWith('S=')) {
    const read = readTupleSet(s.slice(2), n, readNumber);
    return read ? { tuples: read.map(t => t.map(x => evaluateReal(x))), set } : 'unreadable';
  }
  const name = names.find(x => s.startsWith(x));
  if (name) {
    body = s.slice(name.length);
  } else if (s.startsWith('(') && !s.includes('=')) {
    body = s;
    set = false;
  } else {
    return null;
  }
  const t = tupleOf(body, n, readNumber);
  return t ? { tuples: [t.map(x => evaluateReal(x))], set } : 'unreadable';
}

/** A statement as the chains it is the union of (its letters read; the known ones as constants). */
function truthOf(st: Statement, spec: SystemSpec): Chain[] | null {
  const ls = letters(spec);
  if (st.set?.kind === 'or') {
    const out: Chain[] = [];
    for (const p of st.set.parts) {
      const c = truthOf(p, spec);
      if (!c) {
        return null;
      }
      out.push(...c);
    }
    return out;
  }
  if (st.set?.kind === 'in') {
    if (!spec.unknowns.includes(st.set.letter)) {
      return null;
    }
    return readSet(st.set.set, { type: 'var', name: st.set.letter }, readNumber);
  }
  if (st.rels.length === 0 || st.sides.length < 2) {
    return null;
  }
  const sides: Node[] = [];
  for (const side of st.sides) {
    const n = parse(side, ls);
    if (!n) {
      return null;
    }
    sides.push(n);
  }
  return [{ sides, rels: st.rels as Rel[] }];
}

const relHolds = (rel: Rel, a: number, b: number): boolean => {
  const eq = sameReal(a, b);
  switch (rel) {
    case '=':
      return eq;
    case '<':
      return a < b && !eq;
    case '>':
      return a > b && !eq;
    case '≤':
      return a < b || eq;
    case '≥':
      return a > b || eq;
  }
};

/** Is the union of chains true at this point (every letter given)? */
function trueAt(chains: readonly Chain[], scope: Readonly<Record<string, number>>): boolean {
  return chains.some(c => {
    try {
      const v = c.sides.map(n => evaluateReal(n, scope));
      return (
        v.every(Number.isFinite) && c.rels.every((rel, i) => relHolds(rel, v[i]!, v[i + 1]!))
      );
    } catch {
      return false;
    }
  });
}

type One = { kind: 'ok' } | { kind: 'wrong'; lost: boolean } | { kind: 'unreadable' };

/** One statement against the solutions. */
function judgeStatement(st: Statement, spec: SystemSpec, sol: SeparableSolutions): One {
  const chains = truthOf(st, spec);
  if (!chains) {
    return { kind: 'unreadable' };
  }
  const used = new Set<string>();
  for (const c of chains) {
    for (const n of c.sides) {
      mentionsAny(n, spec.unknowns, used);
    }
  }
  if (used.size === 1) {
    const u = [...used][0]!;
    const roots = sol.roots[u]!;
    // The roots as named constants (never a float written into the line).
    const names = roots.map((_, i) => PLACEHOLDERS[i]!);
    const constants: Record<string, number> = { ...sol.known };
    roots.forEach((r, i) => {
      constants[names[i]!] = r;
    });
    const target: Truth =
      roots.length === 0
        ? { sides: [{ type: 'num', value: 0, text: '0' }, { type: 'num', value: 1, text: '1' }], rels: ['='] }
        : {
            any: names.map(name => ({
              sides: [
                { type: 'var', name: u },
                { type: 'var', name },
              ] as Node[],
              rels: ['='] as Rel[],
            })),
          };
    const v = sameTruthSet({ any: chains }, target, REALS, { variable: u, constants });
    if (v.kind === 'same') {
      return { kind: 'ok' };
    }
    // Every root kept? Then he lost one (P ⇒ Q, not back).
    const scope = (x: number) => ({ ...sol.known, [u]: x });
    const lost = roots.some(r => !trueAt(chains, scope(r))) && roots.some(r => trueAt(chains, scope(r)));
    return { kind: 'wrong', lost };
  }
  if (sol.tuples.length === 0) {
    return { kind: 'unreadable' };
  }
  const scopeOf = (t: readonly number[]) => {
    const s: Record<string, number> = { ...sol.known };
    spec.unknowns.forEach((u, i) => {
      s[u] = t[i]!;
    });
    return s;
  };
  return sol.tuples.every(t => trueAt(chains, scopeOf(t)))
    ? { kind: 'ok' }
    : { kind: 'wrong', lost: false };
}

export function judgeSeparable(
  spec: SystemSpec,
  _accepted: readonly string[],
  raw: string,
): SystemVerdict {
  const sol = separableSolutions(spec);
  const s = squash(normalizeLine(raw));
  const tuples = readTuples(s, spec);
  if (tuples === 'unreadable') {
    return { kind: 'unreadable' };
  }
  if (tuples) {
    if (tuples.set) {
      return sameTuples(tuples.tuples, sol.tuples)
        ? { kind: 'accepted', final: true }
        : { kind: 'wrong' };
    }
    // A couple alone: one solution, a line on the way.
    const one = tuples.tuples[0];
    return tuples.tuples.length === 1 &&
      one !== undefined &&
      sol.tuples.some(t => t.every((v, i) => sameReal(v, one[i]!)))
      ? { kind: 'accepted', final: false }
      : { kind: 'wrong' };
  }
  const parts = splitLine(raw);
  if (!parts || parts.statements.length === 0) {
    return { kind: 'unreadable' };
  }
  for (const st of parts.statements) {
    const v = judgeStatement(st, spec, sol);
    if (v.kind === 'unreadable') {
      return v;
    }
    if (v.kind === 'wrong') {
      return v.lost ? { kind: 'wrong', slip: 'sys_root_lost' } : { kind: 'wrong' };
    }
  }
  return { kind: 'accepted', final: false };
}

/** The set line of the solutions, as numbers (the template gives the exact one in `reveal`). */
export function separableReveal(spec: SystemSpec): string {
  const sol = separableSolutions(spec);
  if (sol.tuples.length === 0) {
    return 'S=∅';
  }
  const text = (v: number) => String(Math.round(v * 1e6) / 1e6).replace('.', ',');
  return `S={${sol.tuples.map(t => `(${t.map(text).join(';')})`).join(';')}}`;
}
