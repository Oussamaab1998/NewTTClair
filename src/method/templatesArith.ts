/**
 * Arithmetic templates (pack K: `tpl.integers_basic`, `tpl.residues`,
 * `tpl.euclid_bezout`; docs/content/PACK_K_PLAN.md (c)). One template,
 * `ar_lines`: each step is one plan card and names the OPERATION it asks;
 * the engine (src/engine/arith.ts) computes the answer, the content never
 * writes it:
 *
 * - `division` {a, b}: «a = b × q + r», 0 ≤ r < b;
 * - `euclid` {a, b}: the rows of Euclid's ladder (any order, all of them);
 * - `gcd` / `lcm` {a, b, infix?}: PGCD(a ; b) or PPCM(a ; b) (the other one and
 *   a × b are its pack slips); `infix` (3ème): written a ∧ b, the pad has ∧;
 * - `factor` {n}: n as a product of primes;
 * - `divisors` {n}: the set of its positive divisors; `common_divisors` {a, b}:
 *   the divisors of PGCD(a ; b);
 * - `fraction` {p, q}: p/q made irreducible;
 * - `table` {letter, expr, modulus}: the residue table filled on ArithBoards
 *   (mockup A1), in place of the pad;
 * - `value` {expr}: any whole-number value (3^4 − 1, PGCD(…));
 * - `bezout` {a, b}: «PGCD(a ; b) = a × u + b × v», read back up the ladder;
 * - `identity` {letters, ref, mult, goal}: «ref = mult × (…) + r», r from the
 *   engine, `goal` the form it ends on (checked);
 * - `residue` {ref, modulus, letters?}: ref ≡ r [modulus], r from the engine
 *   and the same on every value the letters take (a case n ≡ 2 [5] is a
 *   letter with residue and modulus);
 * - `residues` {letter, modulus, zero}: the x modulo n with zero(x) ≡ 0 [n]
 *   (ax ≡ b, x² ≡ 3, a system through its residues);
 * - `divides` {d, ref, letters?}: «d ∣ ref», checked on every value;
 * - `solutions` {a, b, c}: every solution of ax + by = c;
 * - `couples` {a, b, c, xMin, xMax}: the solutions with xMin < x < xMax.
 *
 * Cards: `idea` and `conclude` (picks, no node), `step1` … `step6` (lines),
 * named in the content's own words. Each step may add `knownWrong` lines
 * ({expr, id}: an `ar_*` slip of the pack or the exercise's own `mut.<id>`).
 * Every argument is checked when the graph is built: a claim that does not
 * hold (7 does not divide ref, the residue changes with n) throws.
 */
import {
  B0,
  bezout,
  big,
  dioph,
  divisors,
  euclidSteps,
  evalInt,
  evalMod,
  factorise,
  gcd,
  lcm,
  mod,
  readIntExpr,
  type IntExpr,
} from '../engine/arith';
import { EngineError, type Fraction } from '../engine/rational';
import { arithFinal, encodeResidueTable, residueRow, samplesOf, type ArithLetter, type ArithLineArg } from './arithLine';
import { equalsRef, type ExprSpec } from './exprLine';
import type { Graph, GraphNode } from './graph';
import { registerTemplate, type Args, type Template } from './templates';

const SPEC = { reds: 0, blacks: 0, k: 0, j: 0 };
const NO_VALUE: Fraction = [0, 1];

export const ARITH_CARDS = ['idea', 'step1', 'step2', 'step3', 'step4', 'step5', 'step6', 'conclude'] as const;

const fail = (what: string, msg: string): never => {
  throw new EngineError(`ar_lines: ${what}: ${msg}`);
};

const int = (o: Record<string, unknown>, key: string, what: string): number => {
  const v = o[key];
  if (typeof v !== 'number' || !Number.isSafeInteger(v)) {
    return fail(what, `${key} must be a whole number`);
  }
  return v;
};

const str = (o: Record<string, unknown>, key: string, what: string): string => {
  const v = o[key];
  if (typeof v !== 'string' || v.trim() === '') {
    return fail(what, `needs ${key}`);
  }
  return v;
};

function lettersArg(v: unknown, what: string): ArithLetter[] {
  if (v === undefined) {
    return [];
  }
  if (!Array.isArray(v)) {
    return fail(what, 'letters is a list');
  }
  return v.map(x => {
    const o = (x ?? {}) as Record<string, unknown>;
    const name = o.name;
    if (typeof name !== 'string' || !/^[a-z]$/.test(name)) {
      return fail(what, 'a letter is one small letter');
    }
    const out: ArithLetter = { name };
    if (o.residue !== undefined || o.modulus !== undefined) {
      out.residue = int(o, 'residue', what);
      out.modulus = int(o, 'modulus', what);
      if (out.modulus < 2 || out.residue < 0 || out.residue >= out.modulus) {
        return fail(what, `${name}: 0 ≤ residue < modulus, modulus ≥ 2`);
      }
    }
    if (o.integers === true) {
      out.integers = true;
    }
    if (o.is !== undefined) {
      out.is = str(o, 'is', what);
    }
    return out;
  });
}

function wrongsArg(v: unknown, what: string): { expr: string; id: string }[] {
  if (v === undefined) {
    return [];
  }
  if (
    !Array.isArray(v) ||
    !v.every(x => x && typeof x === 'object' && typeof (x as { expr?: unknown }).expr === 'string' && typeof (x as { id?: unknown }).id === 'string')
  ) {
    return fail(what, 'knownWrong must be {expr, id}');
  }
  return v as { expr: string; id: string }[];
}

const read = (s: string, letters: readonly string[], what: string): IntExpr =>
  readIntExpr(s, letters) ?? fail(what, `${s} does not read in ${letters.join(', ') || 'numbers'}`);

/** The one residue of ref modulo m over the letters' values, or a content mistake. */
function residueOf(ref: IntExpr, m: bigint, letters: readonly ArithLetter[], what: string): bigint {
  const rs = new Set(samplesOf(letters).map(e => evalMod(ref, m, e).toString()));
  if (rs.size !== 1) {
    return fail(what, `the residue modulo ${m} changes with the letters (${[...rs].slice(0, 4).join(', ')})`);
  }
  return big(Number([...rs][0]));
}

interface Built {
  arith: ArithLineArg;
  /** The engine's model line, shown at the end of the hint ladder. */
  model: string;
  /** The pack slips the engine adds (values that differ from the answer). */
  slips?: { expr: string; id: string }[];
}

function buildStep(o: Record<string, unknown>, what: string): Built {
  const kind = o.kind;
  const lettersOf = () => lettersArg(o.letters, what);
  const names = (ls: readonly ArithLetter[]) => ls.map(l => l.name);
  switch (kind) {
    case 'division': {
      const a = int(o, 'a', what);
      const b = int(o, 'b', what);
      if (b <= 0) {
        fail(what, 'b > 0');
      }
      const q = (big(a) - mod(big(a), big(b))) / big(b);
      return { arith: { kind, a, b }, model: `${a}=${b}*${q}+${mod(big(a), big(b))}` };
    }
    case 'euclid': {
      const a = int(o, 'a', what);
      const b = int(o, 'b', what);
      const rows = euclidSteps(big(a), big(b));
      if (rows.length > 8) {
        fail(what, 'more than 8 rows: too long for a step');
      }
      return {
        arith: { kind, a, b },
        model: rows.map(r => `${r.a}=${r.b}*${r.q}+${r.r}`).join(' ; ')
      };
    }
    case 'gcd':
    case 'lcm': {
      const a = big(int(o, 'a', what));
      const b = big(int(o, 'b', what));
      const g = gcd(a, b);
      const l = lcm(a, b);
      const v = kind === 'gcd' ? g : l;
      const slips: { expr: string; id: string }[] = [];
      const other = kind === 'gcd' ? l : g;
      if (other !== v) {
        slips.push({ expr: other.toString(), id: 'ar_gcd_lcm_swap' });
      }
      if (kind === 'lcm' && a * b !== v) {
        slips.push({ expr: (a * b).toString(), id: 'ar_lcm_product' });
      }
      const name = kind === 'gcd' ? 'PGCD' : 'PPCM';
      const infix = o.infix === true;
      return {
        arith: { kind: 'value', target: v.toString(), ...(infix && { infix: true as const }) },
        model: infix && kind === 'gcd' ? `${a}\u2227${b}=${v}` : `${name}(${a};${b})=${v}`,
        slips
      };
    }
    case 'factor': {
      const n = int(o, 'n', what);
      if (n < 2) {
        fail(what, 'n ≥ 2');
      }
      const fs = factorise(big(n));
      const model = fs.map(f => (f.e === 1 ? `${f.p}` : `${f.p}^(${f.e})`)).join('*');
      return { arith: { kind: 'value', target: String(n), form: 'primes' }, model: `${n}=${model}` };
    }
    case 'divisors': {
      const n = int(o, 'n', what);
      if (n < 1) {
        fail(what, 'n ≥ 1');
      }
      const ds = divisors(big(n)).map(String);
      return { arith: { kind: 'set', target: ds }, model: `D(${n})={${ds.join(';')}}` };
    }
    case 'common_divisors': {
      const a = big(int(o, 'a', what));
      const b = big(int(o, 'b', what));
      const ds = divisors(gcd(a, b)).map(String);
      return { arith: { kind: 'set', target: ds }, model: `D={${ds.join(';')}}` };
    }
    case 'fraction': {
      const pn = int(o, 'p', what);
      const qn = int(o, 'q', what);
      if (qn <= 0 || pn < 0) {
        fail(what, 'p ≥ 0 and q > 0');
      }
      const d = gcd(big(pn), big(qn));
      return {
        arith: { kind: 'fraction', p: pn, q: qn },
        model: `${pn}/${qn}=${big(pn) / d}/${big(qn) / d}`,
      };
    }
    case 'table': {
      const letter = typeof o.letter === 'string' ? o.letter : 'x';
      const expr = str(o, 'expr', what);
      const modulus = int(o, 'modulus', what);
      if (modulus < 2 || modulus > 12) {
        fail(what, 'a table has 2 to 12 columns');
      }
      return {
        arith: { kind: 'table', letter, expr, modulus },
        model: encodeResidueTable(expr, modulus, residueRow(letter, expr, modulus)),
      };
    }
    case 'value': {
      const e = read(str(o, 'expr', what), [], what);
      const v = evalInt(e).toString();
      return { arith: { kind: 'value', target: v }, model: `${str(o, 'expr', what)}=${v}` };
    }
    case 'bezout': {
      const a = int(o, 'a', what);
      const b = int(o, 'b', what);
      const { u, v, d } = bezout(big(a), big(b));
      // a·u + b·v with the signs of the paper (1 = 5 × 17 − 7 × 12).
      const cu = a < 0 ? -u : u;
      const cv = b < 0 ? -v : v;
      return {
        arith: { kind: 'value', target: d.toString(), form: 'combo', combo: [Math.abs(a), Math.abs(b)] },
        model: `${d}=${cu}*${Math.abs(a)}+${cv}*${Math.abs(b)}`.replace(/\+-/g, '-'),
      };
    }
    case 'identity': {
      const letters = lettersOf();
      const ls = names(letters);
      const refText = str(o, 'ref', what);
      const ref = read(refText, ls, what);
      const mult = int(o, 'mult', what);
      if (mult < 2) {
        fail(what, 'mult ≥ 2');
      }
      const rest = residueOf(ref, big(mult), letters, what);
      // The written form the step ends on («6(6q^2+10q+4)+1»): checked by the judge below.
      const goal = str(o, 'goal', what);
      return {
        arith: { kind, letters, ref: refText, mult, rest: Number(rest) },
        model: `${refText}=${goal}`,
      };
    }
    case 'residue': {
      const letters = lettersOf();
      const ls = names(letters);
      const refText = str(o, 'ref', what);
      const ref = read(refText, ls, what);
      const modulus = int(o, 'modulus', what);
      if (modulus < 2) {
        fail(what, 'modulus ≥ 2');
      }
      const r = residueOf(ref, big(modulus), letters, what);
      return {
        arith: { kind: 'congruence', modulus, ref: refText, target: Number(r), ...(letters.length > 0 && { letters }) },
        model: `${refText}≡${r}[${modulus}]`
      };
    }
    case 'residues': {
      const letter = str(o, 'letter', what);
      if (!/^[a-z]$/.test(letter)) {
        fail(what, 'letter is one small letter');
      }
      const modulus = int(o, 'modulus', what);
      const zero = read(str(o, 'zero', what), [letter], what);
      const target: number[] = [];
      for (let x = 0; x < modulus; x += 1) {
        if (evalMod(zero, big(modulus), { [letter]: big(x) }) === B0) {
          target.push(x);
        }
      }
      if (target.length === 0) {
        fail(what, 'no residue: write the step as a claim (no solution), not as residues');
      }
      return {
        arith: { kind, letter, modulus, target },
        model: target.map(t => `${letter}≡${t}[${modulus}]`).join('∨')
      };
    }
    case 'divides': {
      const letters = lettersOf();
      const ls = names(letters);
      const d = int(o, 'd', what);
      const refText = str(o, 'ref', what);
      const ref = read(refText, ls, what);
      if (d < 2 || residueOf(ref, big(d), letters, what) !== B0) {
        fail(what, `${d} does not divide ${refText}`);
      }
      return {
        arith: { kind, d, ref: refText, ...(letters.length > 0 && { letters }) },
        model: `${d}∣${refText}`
      };
    }
    case 'solutions': {
      const a = int(o, 'a', what);
      const b = int(o, 'b', what);
      const c = int(o, 'c', what);
      const s = dioph(big(a), big(b), big(c));
      const model = s
        ? `S={(${s.x0}+${s.dx}k;${s.y0}+${s.dy}k),k∈ℤ}`.replace(/\+-/g, '-')
        : 'S=∅';
      return { arith: { kind, a, b, c }, model };
    }
    case 'couples': {
      const a = int(o, 'a', what);
      const b = int(o, 'b', what);
      const c = int(o, 'c', what);
      const lo = int(o, 'xMin', what);
      const hi = int(o, 'xMax', what);
      const s = dioph(big(a), big(b), big(c));
      const out: string[] = [];
      if (s) {
        const step = s.dx < B0 ? -s.dx : s.dx;
        const from = big(lo) + big(1);
        for (let x = from + mod(s.x0 - from, step); x < big(hi); x += step) {
          const k = (x - s.x0) / s.dx;
          out.push(`${x};${s.y0 + s.dy * k}`);
          if (out.length > 12) {
            fail(what, 'more than 12 couples in the window');
          }
        }
      }
      return {
        arith: { kind: 'set', couples: true, target: out },
        model: `S={${out.map(p => `(${p})`).join(';')}}`
      };
    }
    default:
      return fail(what, `unknown kind ${String(kind)}`);
  }
}

function stepNode(o: Record<string, unknown>, card: string): GraphNode {
  const what = `step ${card}`;
  const b = buildStep(o, what);
  const spec: ExprSpec = {
    variable: 'n',
    exact: true,
    ref: b.model,
    goals: [b.model],
    knownWrong: [...(b.slips ?? []), ...wrongsArg(o.knownWrong, what)],
    arith: b.arith,
  };
  // The engine's model line must finish its own step (the ladder: all rows at once).
  const lines = b.arith.kind === 'euclid' ? b.model.split(' ; ') : [b.model];
  const last = lines[lines.length - 1]!;
  if (!arithFinal(spec, last, lines.slice(0, -1))) {
    fail(what, `the model line ${last} does not finish the step`);
  }
  for (const w of spec.knownWrong) {
    if (equalsRef(spec, w.expr)) {
      fail(what, `the known wrong ${w.expr} is right`);
    }
  }
  return {
    id: `ar_${card}`,
    planCard: card,
    role: 'part',
    unit: 'ratio',
    value: NO_VALUE,
    forms: [],
    bareOk: false,
    inputs: [],
    shape: { kind: 'product', of: [] },
    main: true,
    label: typeof o.label === 'string' ? o.label : b.model,
    expr: spec,
  };
}

function build(args: Args): Graph {
  const cards = args.cards;
  if (
    !Array.isArray(cards) ||
    cards.length === 0 ||
    !cards.every(c => (ARITH_CARDS as readonly unknown[]).includes(c)) ||
    new Set(cards).size !== cards.length
  ) {
    throw new EngineError(`ar_lines: cards are distinct keys among ${ARITH_CARDS.join(', ')}, in route order`);
  }
  const steps = args.steps;
  if (!Array.isArray(steps) || steps.length === 0) {
    throw new EngineError('ar_lines needs steps');
  }
  const nodes: GraphNode[] = [];
  for (const raw of steps) {
    const o = (raw ?? {}) as Record<string, unknown>;
    const card = o.card;
    if (typeof card !== 'string' || !cards.includes(card) || card === 'idea' || card === 'conclude') {
      throw new EngineError('ar_lines: each step names one of the step cards');
    }
    if (nodes.some(n => n.planCard === card)) {
      throw new EngineError(`ar_lines: the card ${card} has two steps`);
    }
    nodes.push(stepNode(o, card));
  }
  const last = nodes.reduce((a, b) => (cards.indexOf(b.planCard) > cards.indexOf(a.planCard) ? b : a));
  last.role = 'result';
  return {
    spec: SPEC,
    order: 'unordered',
    nodes,
    template: 'ar_lines',
    cards: cards as string[],
    mutate: () => [],
  };
}

const CACHE = new Map<string, Graph>();

const arLines: Template = {
  id: 'ar_lines',
  cardKeys: ARITH_CARDS,
  build(args) {
    const key = JSON.stringify(args);
    let g = CACHE.get(key);
    if (!g) {
      g = build(args);
      CACHE.set(key, g);
    }
    return g;
  },
};

registerTemplate(arLines);
