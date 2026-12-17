/**
 * Sequence templates (pack E, docs/content/E_PACK_PLAN.md sections 4 and 5):
 *
 * - `seq_lines`: generic steps (`step1` … `step8`) of kind `line` (an
 *   identity or a formula with terms), `value` (a term or a number from
 *   fixed terms), `claim` (a relation «pour tout n» read in «free») and
 *   `limit` (lim as n → +∞);
 * - `seq_terms`: the first terms (`term1` … `term4`);
 * - `seq_basic` (`tpl.sequence_basic`): arithmetic or geometric, the
 *   relation vₙ₊₁ = q vₙ, the first term, the general term, the sum, a term;
 * - `seq_induction` (`tpl.sequence_study`): a bound proved by récurrence,
 *   its init and its heredity, the whole proof checked by the engine;
 * - `seq_monotony`: uₙ₊₁ − uₙ (or uₙ₊₁/uₙ) and its sign;
 * - `seq_limit`: the limit (a lim line), and the fixed point f(x) = x.
 *
 * Every argument is checked when the graph is built (src/engine/sequences.ts:
 * terms, nature, heredity, monotony, limits): a false claim, a wrong ratio,
 * a wrong goal throws, so a content mistake cannot reach a student. Every
 * judge is an existing one, reached through the terms put in
 * (src/method/sequenceTerms.ts).
 */
import { evaluateReal, parseExpression } from '../engine/expression';
import { EngineError, type Fraction } from '../engine/rational';
import type { Interval, Rel } from '../engine/relation';
import {
  fixedPoints,
  heredity,
  holdsAlong,
  makeSystem,
  monotonyOf,
  natureOf,
  startOf,
  termExact,
  termText,
  termValue,
  FAR_INDEX,
  SEQUENCE_NAMES,
  type SequenceSystem,
} from '../engine/sequences';
import { interval } from './argInterval';
import { equalsRef, type ExprSpec } from './exprLine';
import type { Graph, GraphNode } from './graph';
import type { LimitSpec } from './limitLine';
import { lineLatex } from './lineChain';
import {
  confirmTarget,
  limitValueOf,
  type SeqLimitSpec,
  type SeqLimitValue,
} from './sequenceLimit';
import {
  expandContent,
  fixedTerms,
  freeBase,
  hullOf,
  termKey,
  termReading,
  termsIn,
  type TermMode,
  type TermSpec,
} from './sequenceTerms';
import {
  registerTemplate,
  templateOf,
  type Args,
  type GraphCtx,
  type Template,
} from './templates';

const SPEC = { reds: 0, blacks: 0, k: 0, j: 0 };
const NO_VALUE: Fraction = [0, 1];

export const SEQ_LINE_CARDS = [
  'step1',
  'step2',
  'step3',
  'step4',
  'step5',
  'step6',
  'step7',
  'step8',
] as const;
export const SEQ_TERM_CARDS = ['term1', 'term2', 'term3', 'term4'] as const;
export const SEQ_BASIC_CARDS = ['relation', 'first', 'general', 'sum', 'term'] as const;
export const SEQ_INDUCTION_CARDS = ['init', 'heredity', 'heredity2'] as const;
export const SEQ_MONOTONY_CARDS = ['difference', 'sign'] as const;
export const SEQ_LIMIT_CARDS = ['fixed', 'limit'] as const;
/** Pack E2 (E2.4): three consecutive terms; `rule` is a pick (2b = a + c, b² = ac). */
export const SEQ_THREE_CARDS = ['rule', 'equation'] as const;
/** Pack E2 (E2.2): a telescoping sum; `cancel` is a pick («les termes s'éliminent»). */
export const SEQ_TELESCOPE_CARDS = ['term', 'cancel', 'closed'] as const;

// ---------------------------------------------------------------------------
// Arguments.

const str = (o: Record<string, unknown>, key: string, what: string): string => {
  const v = o[key];
  if (typeof v !== 'string' || v.trim() === '') {
    throw new EngineError(`${what} needs ${key}`);
  }
  return v;
};

const strs = (o: Record<string, unknown>, key: string, what: string): string[] => {
  const v = o[key];
  if (v === undefined) {
    return [];
  }
  if (!Array.isArray(v) || !v.every(x => typeof x === 'string')) {
    throw new EngineError(`${what}: ${key} must be strings`);
  }
  return v as string[];
};

function slipsOf(o: Record<string, unknown>, what: string): { expr: string; id: string }[] {
  const v = o.knownWrong;
  if (v === undefined) {
    return [];
  }
  if (
    !Array.isArray(v) ||
    !v.every(
      x =>
        x !== null &&
        typeof x === 'object' &&
        typeof (x as { expr?: unknown }).expr === 'string' &&
        typeof (x as { id?: unknown }).id === 'string',
    )
  ) {
    throw new EngineError(`${what}: knownWrong must be {expr, id}`);
  }
  return v as { expr: string; id: string }[];
}

function finalsOf(o: Record<string, unknown>, what: string): string[][] | undefined {
  const v = o.finals;
  if (v === undefined) {
    return undefined;
  }
  if (!Array.isArray(v) || !v.every(l => Array.isArray(l) && l.every(x => typeof x === 'string'))) {
    throw new EngineError(`${what}: finals must be lists of terms (["v(n)"])`);
  }
  return v as string[][];
}

const systemOf = (args: Args, what: string): SequenceSystem => {
  try {
    return makeSystem(args.sequences);
  } catch (e) {
    throw new EngineError(`${what}: ${(e as Error).message}`);
  }
};

const nameArg = (args: Args, sys: SequenceSystem, what: string, fallback = 'u'): string => {
  const v = args.name ?? fallback;
  if (typeof v !== 'string' || !sys.defs[v]) {
    throw new EngineError(`${what}: name must be one of the sequences`);
  }
  return v;
};

/** The sequence names a set of texts writes. */
const namesIn = (sys: SequenceSystem, texts: readonly string[]): string[] => {
  const all = Object.keys(sys.defs);
  const out = new Set<string>();
  for (const t of texts) {
    for (const k of termsIn(t, all)) {
      out.add(k[0]!);
    }
  }
  return [...out];
};

/** «free» when every term written has a free reading, else «terms». */
function modeFor(sys: SequenceSystem, names: readonly string[], asked: unknown): TermMode {
  if (asked === 'free' || asked === 'terms') {
    return asked;
  }
  const hasRecurrent = Object.values(sys.defs).some(d => d.kind === 'recurrent');
  const noSum = names.every(n => sys.defs[n]?.kind !== 'sum');
  return hasRecurrent && noSum ? 'free' : 'terms';
}

// ---------------------------------------------------------------------------
// Terms as LaTeX: u(n+1) → u_{n+1} (labels and reveals).

/** Pack E2: every sequence name (the paper's letters too), not after another letter. */
const NAMES_CLASS = `[${SEQUENCE_NAMES.join('')}]`;
const TERM = new RegExp(`(?<![A-Za-z])(${NAMES_CLASS})\\(([^()]*)\\)`, 'g');
/** A term with a whole index: u(3), A(24). */
const FIXED_TERM = new RegExp(`^(${NAMES_CLASS})\\((\\d+)\\)$`);

/** A line with terms, as LaTeX: the terms held aside, the rest by `lineLatex`. */
export function termsLatex(text: string): string {
  const held: string[] = [];
  const hold = text.replace(TERM, (_m, name: string, index: string) => {
    held.push(`${name}_{${index.replace(/\s+/g, '')}}`);
    return `Ⓐ${held.length - 1}Ⓑ`;
  });
  // The holders are not math: put them back after the rest is LaTeX.
  const parts = hold.split(/Ⓐ(\d+)Ⓑ/);
  return parts
    .map((p, i) => (i % 2 === 1 ? held[Number(p)]! : p === '' ? '' : lineLatex(p)))
    .join('');
}

// ---------------------------------------------------------------------------
// Nodes.

const baseNode = (id: string, card: string, label: string, nameKey: string): GraphNode => ({
  id,
  planCard: card,
  role: 'part',
  unit: 'ratio',
  value: NO_VALUE,
  forms: [],
  bareOk: false,
  inputs: [],
  shape: { kind: 'product', of: [] },
  main: true,
  label,
  nameKey,
});

interface LineStep {
  ref: string;
  goals?: readonly string[];
  finals?: readonly (readonly string[])[];
  mode?: unknown;
  on?: Interval;
  base?: string;
  given?: boolean;
  knownWrong?: readonly { expr: string; id: string }[];
  tiles?: readonly string[];
  label?: string;
  names?: readonly string[];
  /** Pack E2: a «terms» line written in k (the general term of a sum over k). */
  index?: 'k';
}

/** A line step: an expression line with the step's terms. */
function lineNode(sys: SequenceSystem, card: string, s: LineStep, what: string): GraphNode {
  const goals = s.goals ?? [];
  const knownWrong = s.knownWrong ?? [];
  const names = s.names ?? namesIn(sys, [s.ref, ...goals, ...knownWrong.map(w => w.expr)]);
  if (names.length === 0) {
    throw new EngineError(`${what}: ${s.ref} writes no term`);
  }
  const mode = s.index === 'k' ? 'terms' : modeFor(sys, names, s.mode);
  const terms: TermSpec = termReading({
    sys,
    mode,
    names,
    ...(s.index && { index: s.index }),
    ...(s.base !== undefined && { base: s.base }),
    ...(s.on && { on: s.on }),
    ...(s.tiles && { tiles: s.tiles }),
    ...(s.finals && { finals: s.finals }),
  });
  const spec: ExprSpec = {
    variable: 'x',
    ref: s.ref,
    goals,
    knownWrong,
    ...(s.given === true && { given: true }),
    terms,
  };
  // The content's own checks: the ref reads, each goal is it, each slip is not.
  expandContent(s.ref, terms, `${what} ref`);
  if (!equalsRef(spec, s.ref)) {
    throw new EngineError(`${what}: ${s.ref} cannot be compared (too few points read)`);
  }
  for (const g of goals) {
    if (!equalsRef(spec, g)) {
      throw new EngineError(`${what}: the goal ${g} is not ${s.ref}`);
    }
  }
  for (const w of knownWrong) {
    if (equalsRef(spec, w.expr)) {
      throw new EngineError(`${what}: the known wrong ${w.expr} is right`);
    }
  }
  return {
    ...baseNode(`seq_${card}`, card, s.label ?? termsLatex(s.ref), 'sequenceNode.line'),
    expr: spec,
  };
}

/** A value step: an exact line on fixed terms (u₂ = (u₁ + 4)/(u₁ + 1) = 23/11). */
function valueNode(
  sys: SequenceSystem,
  card: string,
  ref: string,
  what: string,
  label?: string,
): GraphNode {
  const all = Object.keys(sys.defs);
  const used = termsIn(ref, all);
  // u₀ … u₈, and a far term the ref writes (U₂₀ of a formula in n).
  const map: Record<string, string> = { ...fixedTerms(sys, all) };
  for (const k of used) {
    const m = FIXED_TERM.exec(k);
    if (!m || map[k] !== undefined) {
      continue;
    }
    const t = termText(sys, m[1]!, Number(m[2]));
    // A long sum of whole numbers (S₄₀ = 2665): its float value is exact.
    const v = t === null && Number(m[2]) <= FAR_INDEX ? termValue(sys, m[1]!, Number(m[2])) : NaN;
    if (t !== null) {
      map[k] = t;
    } else if (Number.isSafeInteger(v)) {
      map[k] = String(v);
    }
  }
  // The chips: the terms the ref writes, and the ones before it.
  const tiles = new Set<string>();
  for (const k of used) {
    const m = FIXED_TERM.exec(k);
    if (!m) {
      throw new EngineError(`${what}: ${ref} is a value: its terms have whole indices`);
    }
    const name = m[1]!;
    for (let i = startOf(sys, name); i < Math.min(Number(m[2]), 9); i++) {
      tiles.add(termKey(name, String(i)));
    }
  }
  const terms: TermSpec = {
    mode: 'terms',
    names: all,
    map,
    vars: [],
    tiles: [...tiles].filter(t => map[t] !== undefined),
  };
  const exact = expandContent(ref, terms, `${what} ref`);
  const p = parseExpression(exact, { variables: [], maxLength: 400 });
  if (!p.ok) {
    throw new EngineError(`${what}: ${ref} does not read as a number`);
  }
  const rational = used.every(k => {
    const m = FIXED_TERM.exec(k)!;
    return termExact(sys, m[1]!, Number(m[2])) !== null;
  });
  const spec: ExprSpec = {
    variable: 'x',
    exact: true,
    ref,
    goals: [],
    knownWrong: [],
    terms: { ...terms, finals: [[]], ...(rational && { simple: true }) },
  };
  return {
    ...baseNode(`seq_${card}`, card, label ?? termsLatex(ref), 'sequenceNode.value'),
    expr: spec,
  };
}

/** One relation of a claim: «u(n+1) > 0», «u(n+1)-u(n) <= 0». */
function splitClaim(claim: string, what: string): { parts: string[]; rels: Rel[] } {
  const norm = claim.replace(/<=/g, '≤').replace(/>=/g, '≥');
  const parts: string[] = [];
  const rels: Rel[] = [];
  let cur = '';
  for (const c of norm) {
    if (c === '<' || c === '>' || c === '≤' || c === '≥') {
      parts.push(cur.trim());
      rels.push(c as Rel);
      cur = '';
    } else {
      cur += c;
    }
  }
  parts.push(cur.trim());
  if (rels.length < 1 || rels.length > 2 || parts.some(p => p === '')) {
    throw new EngineError(`${what}: ${claim} must be one or two relations (a < u(n) <= b)`);
  }
  return { parts, rels };
}

const FLIP: Record<Rel, Rel> = { '<': '>', '>': '<', '≤': '≥', '≥': '≤', '=': '=' };

/**
 * A claim «pour tout n» in «free», as fn_relation builds it (its judge, its
 * checks by `holdsOn` on I), with the step's terms put in: one node, or two
 * for a double inequality (the second half on `card2`).
 */
function claimNodes(
  sys: SequenceSystem,
  ctx: GraphCtx,
  o: {
    claim: string;
    on: Interval;
    given: boolean;
    card: string;
    card2?: string;
    base?: string;
    label?: string;
    /** Pack E2 (E2.3): n read as a real ≥ the start; the sums' closed forms. */
    real?: { closed?: Readonly<Record<string, string>> };
  },
  what: string,
): GraphNode[] {
  const { parts, rels } = splitClaim(o.claim, what);
  const names = namesIn(sys, parts);
  if (names.length === 0) {
    throw new EngineError(`${what}: ${o.claim} writes no term`);
  }
  const terms = o.real
    ? termReading({ sys, mode: 'real', names, ...(o.real.closed && { closed: o.real.closed }) })
    : termReading({
        sys,
        mode: 'free',
        names,
        ...(o.base !== undefined && { base: o.base }),
        on: o.on,
      });
  const x = (t: string) => expandContent(t, terms, what);
  // «a < E < b»: E < b on the card, a < E on card2 (fn_relation's lower half).
  const two = rels.length === 2;
  const lhs = two ? parts[1]! : parts[0]!;
  const rhs = two ? parts[2]! : parts[1]!;
  const rel = two ? rels[1]! : rels[0]!;
  const onArg = {
    from: Number.isFinite(o.on.from) ? o.on.from : '-inf',
    to: Number.isFinite(o.on.to) ? o.on.to : '+inf',
    fromOpen: o.on.fromOpen,
    toOpen: o.on.toOpen,
  };
  let g: Graph;
  try {
    g = templateOf('fn_relation')!.build(
      {
        lhs: x(lhs),
        rel,
        rhs: x(rhs),
        on: onArg,
        ...(o.given && { given: true }),
        ...(two && { lower: x(parts[0]!), lowerRel: rels[0]! }),
      },
      ctx,
    );
  } catch (e) {
    throw new EngineError(`${what}: ${o.claim}: ${(e as Error).message}`);
  }
  const out: GraphNode[] = [];
  for (const n of g.nodes) {
    if (!n.relation) {
      continue;
    }
    const second = n.planCard === 'bound';
    if (second && o.card2 === undefined) {
      throw new EngineError(`${what}: a double claim needs a second card`);
    }
    const card = second ? o.card2! : o.card;
    const shown = second
      ? `${parts[0]}${rels[0]}${lhs}`
      : `${lhs}${rel}${rhs}`;
    out.push({
      ...n,
      id: `seq_${card}`,
      planCard: card,
      label: o.label && !second ? o.label : termsLatex(shown),
      relation: { ...n.relation, terms },
    });
  }
  return out;
}

/** A limit step: lim as n → +∞ of a sequence, judged by the sequence judge. */
function limitNode(
  sys: SequenceSystem,
  defs: unknown,
  card: string,
  o: Record<string, unknown>,
  what: string,
): GraphNode {
  const target = str(o, 'target', what);
  const names = namesIn(sys, [target]);
  const terms = termReading({
    sys,
    mode: 'terms',
    names: names.length > 0 ? names : Object.keys(sys.defs),
    tiles: names.flatMap(n => [termKey(n, 'n')]),
  });
  const asked = o.value === undefined ? undefined : limitValueOf(o.value, `${what} value`);
  const base = { defs, terms, target, valueSlips: [] as { value: SeqLimitValue; id: string }[] };
  const value = confirmTarget(base, asked);
  const rawSlips = o.valueSlips;
  const valueSlips = Array.isArray(rawSlips)
    ? rawSlips.map((s: unknown, i) => {
        const r = (s ?? {}) as Record<string, unknown>;
        if (typeof r.id !== 'string') {
          throw new EngineError(`${what}: valueSlips[${i}] needs an id`);
        }
        const v = limitValueOf(r.value, `${what} valueSlips[${i}]`);
        if (v === value) {
          throw new EngineError(`${what}: the value slip ${String(r.value)} is the limit`);
        }
        return { value: v, id: r.id };
      })
    : [];
  const sequence: SeqLimitSpec = {
    ...base,
    value,
    valueSlips,
    ...(o.given === true && { given: true }),
  };
  const valueText = typeof value === 'number' ? String(o.value ?? value) : value;
  const limit: LimitSpec = {
    body: target,
    ref: target,
    point: '+inf',
    side: 'both',
    value: valueText,
    ...(o.given === true && { given: true }),
    needsWork: false,
    stage: 'value',
    goals: [],
    knownWrong: [],
    valueSlips: [],
    lemmas: [],
    sequence,
  };
  return {
    ...baseNode(
      `seq_${card}`,
      card,
      typeof o.label === 'string' ? o.label : `\\lim ${termsLatex(target)}`,
      'sequenceNode.limit',
    ),
    limit,
  };
}

const graphOf = (template: string, cards: readonly string[], nodes: GraphNode[]): Graph => {
  if (nodes.length === 0) {
    throw new EngineError(`${template}: no step`);
  }
  const used = cards.filter(c => nodes.some(n => n.planCard === c));
  // The last step is the question's result.
  const last = nodes.reduce((a, b) =>
    used.indexOf(b.planCard) > used.indexOf(a.planCard) ? b : a,
  );
  last.role = 'result';
  return {
    spec: SPEC,
    order: 'unordered',
    nodes,
    template,
    cards: used,
    mutate: () => [],
  };
};

const lineStepOf = (o: Record<string, unknown>, what: string): LineStep => ({
  ref: str(o, 'ref', what),
  goals: strs(o, 'goals', what),
  ...(finalsOf(o, what) && { finals: finalsOf(o, what)! }),
  ...(o.mode !== undefined && { mode: o.mode }),
  ...(o.on !== undefined && { on: interval(o as Args, 'on') }),
  ...(typeof o.base === 'string' && { base: o.base }),
  ...(o.given === true && { given: true }),
  knownWrong: slipsOf(o, what),
  ...(o.tiles !== undefined && { tiles: strs(o, 'tiles', what) }),
  ...(typeof o.label === 'string' && { label: o.label }),
  ...(o.index === 'k' && { index: 'k' as const }),
  // Pack E2: the sequences the step may write besides those of its texts (Uₙ on Vₙ's step).
  ...(o.names !== undefined && { names: strs(o, 'names', what) }),
});

// ---------------------------------------------------------------------------
// seq_lines

function buildLines(args: Args, ctx: GraphCtx): Graph {
  const sys = systemOf(args, 'seq_lines');
  const cards = args.cards;
  if (
    !Array.isArray(cards) ||
    cards.length === 0 ||
    !cards.every(c => (SEQ_LINE_CARDS as readonly unknown[]).includes(c)) ||
    new Set(cards).size !== cards.length
  ) {
    throw new EngineError(
      `seq_lines: cards are distinct keys among ${SEQ_LINE_CARDS.join(', ')}, in route order`,
    );
  }
  const steps = args.steps;
  if (!Array.isArray(steps) || steps.length === 0) {
    throw new EngineError('seq_lines needs steps');
  }
  const nodes: GraphNode[] = [];
  for (const raw of steps) {
    const o = (raw ?? {}) as Record<string, unknown>;
    const card = o.card;
    if (typeof card !== 'string' || !cards.includes(card)) {
      throw new EngineError('seq_lines: each step names one of the cards');
    }
    if (nodes.some(n => n.planCard === card)) {
      throw new EngineError(`seq_lines: the card ${card} has two steps`);
    }
    const what = `seq_lines ${card}`;
    switch (o.kind) {
      case 'line':
        nodes.push(lineNode(sys, card, lineStepOf(o, what), what));
        break;
      case 'value':
        nodes.push(
          valueNode(sys, card, str(o, 'ref', what), what, typeof o.label === 'string' ? o.label : undefined),
        );
        break;
      case 'claim': {
        // Pack E2 (E2.3): a sequence given in n (no recurrence) reads n as a
        // real ≥ the start; a double claim then takes card2 for its lower half.
        const real =
          o.mode === 'real' || (o.mode !== 'free' && !Object.values(sys.defs).some(d => d.kind === 'recurrent'));
        const card2 = typeof o.card2 === 'string' ? o.card2 : undefined;
        if (card2 !== undefined && (!cards.includes(card2) || card2 === card)) {
          throw new EngineError(`${what}: card2 ${card2} is not another card of the step`);
        }
        let ns: GraphNode[];
        if (real) {
          const names = namesIn(sys, [str(o, 'claim', what)]);
          const start = Math.max(...names.map(n => startOf(sys, n)));
          const closed = o.closed as Record<string, string> | undefined;
          ns = claimNodes(
            sys,
            ctx,
            {
              claim: str(o, 'claim', what),
              on: { from: start, to: Infinity, fromOpen: false, toOpen: true },
              given: o.given === true,
              card,
              ...(card2 !== undefined && { card2 }),
              ...(typeof o.label === 'string' && { label: o.label }),
              real: { ...(closed && { closed }) },
            },
            what,
          );
        } else {
          const base = typeof o.base === 'string' ? o.base : freeBase(sys);
          ns = claimNodes(
            sys,
            ctx,
            {
              claim: str(o, 'claim', what),
              on: o.on !== undefined ? interval(o as Args, 'on') : hullFor(sys, base),
              given: o.given === true,
              card,
              ...(card2 !== undefined && { card2 }),
              base,
              ...(typeof o.label === 'string' && { label: o.label }),
            },
            what,
          );
        }
        if (ns.length !== (card2 === undefined ? 1 : 2)) {
          throw new EngineError(`${what}: one relation per claim step (a double claim names card2)`);
        }
        if (ns.some(n => nodes.some(m => m.planCard === n.planCard))) {
          throw new EngineError(`${what}: a card has two steps`);
        }
        nodes.push(...ns);
        break;
      }
      case 'limit':
        nodes.push(limitNode(sys, args.sequences, card, o, what));
        break;
      default:
        throw new EngineError(`${what}: a step is of kind line, value, claim or limit`);
    }
  }
  return graphOf('seq_lines', cards as string[], nodes);
}

/** Where uₙ lives by default for a claim: the hull of its terms. */
const hullFor = (sys: SequenceSystem, base: string): Interval => hullOf(sys, base);

// ---------------------------------------------------------------------------
// seq_terms

function buildTerms(args: Args): Graph {
  const sys = systemOf(args, 'seq_terms');
  const name = nameArg(args, sys, 'seq_terms');
  const ask = args.ask;
  if (
    !Array.isArray(ask) ||
    ask.length === 0 ||
    ask.length > SEQ_TERM_CARDS.length ||
    !ask.every(
      k => Number.isInteger(k) && (k as number) >= startOf(sys, name) && (k as number) <= FAR_INDEX,
    )
  ) {
    throw new EngineError(`seq_terms: ask is a list of up to 4 indices (0 to ${FAR_INDEX})`);
  }
  const nodes = (ask as number[]).map((k, i) =>
    valueNode(sys, SEQ_TERM_CARDS[i]!, termKey(name, String(k)), `seq_terms ${name}(${k})`),
  );
  return graphOf('seq_terms', SEQ_TERM_CARDS, nodes);
}

// ---------------------------------------------------------------------------
// seq_basic

const fracText = (q: Fraction): string => (q[1] === 1 ? String(q[0]) : `${q[0]}/${q[1]}`);

function confirmNumber(text: unknown, value: number, exact: Fraction | null, what: string): void {
  if (text === undefined) {
    return;
  }
  const p = typeof text === 'string' ? parseExpression(text, { variables: [] }) : null;
  let v = NaN;
  if (typeof text === 'number') {
    v = text;
  } else if (p?.ok) {
    try {
      v = evaluate(p.ast);
    } catch {
      v = NaN;
    }
  }
  if (!(Math.abs(v - value) <= 1e-9 * Math.max(1, Math.abs(value)))) {
    throw new EngineError(
      `${what}: the engine finds ${exact ? fracText(exact) : value}, not ${String(text)}`,
    );
  }
}

const evaluate = evaluateReal;

/**
 * The end of a «terms» step: with no goal, any formula in n alone (pack E);
 * with the paper's goal («Montrer que Aₙ = 6n² + 794n», pack E2), that goal,
 * given, so a copied goal is not his work.
 */
function goalsOrFormula(goals: string[]): Pick<LineStep, 'goals' | 'finals' | 'given'> {
  return goals.length > 0 ? { goals, given: true } : { goals, finals: [[]] };
}

function buildBasic(args: Args): Graph {
  const what = 'seq_basic';
  const sys = systemOf(args, what);
  const name = nameArg(args, sys, what, 'v');
  const nature = natureOf(sys, name);
  const want = args.nature;
  if (want !== 'arithmetic' && want !== 'geometric') {
    throw new EngineError(`${what}: nature is arithmetic or geometric`);
  }
  if (nature.kind !== want) {
    throw new EngineError(`${what}: ${name} is ${nature.kind}, not ${want}`);
  }
  if (nature.kind === 'geometric') {
    confirmNumber(args.ratio, nature.q, nature.exact, `${what} ratio`);
  } else if (nature.kind === 'arithmetic') {
    confirmNumber(args.difference, nature.r, nature.exact, `${what} difference`);
  }
  const ask = strs(args, 'ask', what);
  if (ask.length === 0 || !ask.every(a => (SEQ_BASIC_CARDS as readonly string[]).includes(a))) {
    throw new EngineError(`${what}: ask lists cards among ${SEQ_BASIC_CARDS.join(', ')}`);
  }
  const s = startOf(sys, name);
  const on = args.on !== undefined ? interval(args, 'on') : undefined;
  const nodes: GraphNode[] = [];
  for (const card of ask) {
    const w = `${what} ${card}`;
    switch (card) {
      case 'relation':
        nodes.push(
          lineNode(
            sys,
            'relation',
            {
              ref: termKey(name, 'n+1'),
              finals: [[termKey(name, 'n')]],
              given: args.given !== false,
              knownWrong: slipsOf(args, w),
              ...(args.mode !== undefined && { mode: args.mode }),
              ...(on && { on }),
              ...(typeof args.base === 'string' && { base: args.base }),
              names: namesFor(sys, name),
            },
            w,
          ),
        );
        break;
      case 'first':
        nodes.push(valueNode(sys, 'first', termKey(name, String(s)), w));
        break;
      case 'general':
        nodes.push(
          lineNode(
            sys,
            'general',
            {
              ref: termKey(name, 'n'),
              mode: 'terms',
              names: [name],
              // Pack E2: «Montrer que vₙ = …»: the goal is given, the step ends on it.
              ...goalsOrFormula(strs(args, 'generalGoals', w)),
            },
            w,
          ),
        );
        break;
      case 'sum': {
        const sumName = typeof args.sum === 'string' ? args.sum : 'S';
        const d = sys.defs[sumName];
        if (d?.kind !== 'sum' || d.of !== name) {
          throw new EngineError(`${w}: define ${sumName} as { "sum": "${name}" }`);
        }
        nodes.push(
          lineNode(
            sys,
            'sum',
            {
              ref: termKey(sumName, 'n'),
              mode: 'terms',
              ...goalsOrFormula(strs(args, 'sumGoals', w)),
              names: [name, sumName],
              tiles: [termKey(sumName, 'n'), termKey(name, String(s)), termKey(name, 'n')],
              ...(Array.isArray(args.sumKnownWrong) && {
                knownWrong: slipsOf({ knownWrong: args.sumKnownWrong }, w),
              }),
            },
            w,
          ),
        );
        break;
      }
      case 'term': {
        const k = args.k;
        if (typeof k !== 'number' || !Number.isInteger(k) || k < s || k > FAR_INDEX) {
          throw new EngineError(`${w}: k is the index of the term asked (up to ${FAR_INDEX})`);
        }
        if (!Number.isFinite(termValue(sys, name, k))) {
          throw new EngineError(`${w}: ${name}(${k}) is not a number`);
        }
        nodes.push(valueNode(sys, 'term', termKey(name, String(k)), w));
        break;
      }
    }
  }
  return graphOf(what, SEQ_BASIC_CARDS, nodes);
}

/** The names a relation line on v may write: v, and the sequence v is made from. */
function namesFor(sys: SequenceSystem, name: string): string[] {
  const d = sys.defs[name];
  return d?.kind === 'of' ? [d.base, name] : [name];
}

// ---------------------------------------------------------------------------
// seq_induction

/** The interval of a claim «a rel u(n) rel b» on u(n). */
function claimInterval(
  parts: readonly string[],
  rels: readonly Rel[],
  term: string,
  what: string,
): Interval {
  const num = (t: string): number => {
    const p = parseExpression(t, { variables: [] });
    const v = p.ok ? evaluate(p.ast) : NaN;
    if (!Number.isFinite(v)) {
      throw new EngineError(`${what}: ${t} must be a number`);
    }
    return v;
  };
  const I: Interval = { from: -Infinity, to: Infinity, fromOpen: true, toOpen: true };
  const apply = (rel: Rel, bound: number) => {
    // u rel bound
    if (rel === '<' || rel === '≤') {
      I.to = bound;
      I.toOpen = rel === '<';
    } else if (rel === '>' || rel === '≥') {
      I.from = bound;
      I.fromOpen = rel === '>';
    }
  };
  const t = (s: string) => s.replace(/\s+/g, '');
  if (rels.length === 1) {
    if (t(parts[0]!) === term) {
      apply(rels[0]!, num(parts[1]!));
    } else if (t(parts[1]!) === term) {
      apply(FLIP[rels[0]!], num(parts[0]!));
    } else {
      throw new EngineError(`${what}: the claim is on ${term}`);
    }
  } else {
    if (t(parts[1]!) !== term) {
      throw new EngineError(`${what}: a double claim is a rel ${term} rel b`);
    }
    apply(FLIP[rels[0]!], num(parts[0]!));
    apply(rels[1]!, num(parts[2]!));
  }
  return I;
}

/**
 * Pack E2 (E2.5): «uₙ = E(n)» by induction, the recurrence in n or not. The
 * claim is checked along n = start … 60. The init is a line on u(from) that
 * ends on a number; the heredity a «terms» line from uₙ₊₁ to `goals` (the
 * claim at n + 1 as printed, «(n+2)^2»), given: his work must use uₙ.
 */
function buildInductionEquality(args: Args, sys: SequenceSystem, name: string, lhs: string, rhs: string): Graph {
  const what = 'seq_induction';
  const term = termKey(name, 'n');
  if (lhs !== term) {
    throw new EngineError(`${what}: an equality claim is ${term} = an expression in n`);
  }
  const p = parseExpression(rhs, { variables: ['n'] });
  if (!p.ok) {
    throw new EngineError(`${what}: ${rhs} is not an expression in n`);
  }
  const from = typeof args.from === 'number' ? args.from : startOf(sys, name);
  for (let n = from; n <= 60; n++) {
    const want = termValue(sys, name, n);
    const got = evaluateReal(p.ast, { n });
    if (!(Math.abs(got - want) <= 1e-9 * Math.max(1, Math.abs(want)))) {
      throw new EngineError(`${what}: ${name}(${n}) = ${want}, not ${got}`);
    }
  }
  const goals = strs(args, 'goals', what);
  if (goals.length === 0) {
    throw new EngineError(`${what}: an equality claim needs goals (the claim at n + 1, as printed)`);
  }
  const init = lineNode(
    sys,
    'init',
    {
      ref: termKey(name, String(from)),
      mode: 'terms',
      names: [name],
      goals: [],
      finals: [[]],
      knownWrong: [],
      label: termsLatex(`${termKey(name, String(from))}=${rhs.replace(/(?<![A-Za-z])n(?![A-Za-z])/g, `(${from})`)}`),
    },
    `${what} init`,
  );
  const heredityNode = lineNode(
    sys,
    'heredity',
    {
      ref: termKey(name, 'n+1'),
      mode: 'terms',
      names: [name],
      goals,
      given: true,
      knownWrong: slipsOf(args, what),
      ...(typeof args.label === 'string' && { label: args.label }),
    },
    `${what} heredity`,
  );
  return graphOf(what, SEQ_INDUCTION_CARDS, [
    { ...init, id: 'seq_init' },
    { ...heredityNode, id: 'seq_heredity' },
  ]);
}

function buildInduction(args: Args, ctx: GraphCtx): Graph {
  const what = 'seq_induction';
  const sys = systemOf(args, what);
  const name = nameArg(args, sys, what);
  const d = sys.defs[name]!;
  if (d.kind !== 'recurrent') {
    throw new EngineError(`${what}: ${name} is not a recurrent sequence`);
  }
  const claim = str(args, 'claim', what);
  const eq = /^([^<>≤≥=]+)=([^<>≤≥=]+)$/.exec(claim.replace(/\s+/g, ''));
  if (eq) {
    return buildInductionEquality(args, sys, name, eq[1]!, eq[2]!);
  }
  if (d.usesN) {
    throw new EngineError(`${what}: uₙ₊₁ = f(uₙ, n): a heredity with n is read for an equality claim only`);
  }
  const { parts, rels } = splitClaim(claim, what);
  const term = termKey(name, 'n');
  const I = claimInterval(parts, rels, term, what);
  const from = typeof args.from === 'number' ? args.from : startOf(sys, name);
  // The whole proof, checked: the init, the heredity on I, the first terms.
  const init = termValue(sys, name, from);
  const inI = (v: number) =>
    (I.fromOpen ? v > I.from : v >= I.from) && (I.toOpen ? v < I.to : v <= I.to);
  if (!inI(init)) {
    throw new EngineError(`${what}: ${name}(${from}) = ${init} does not satisfy ${claim}`);
  }
  const h = heredity(d.f, I, I);
  if (!h.ok) {
    throw new EngineError(
      `${what}: the heredity fails: f(${h.x}) = ${h.image} is outside the claim`,
    );
  }
  const along = holdsAlong(sys, name, v => inI(v));
  if (!along.ok) {
    throw new EngineError(`${what}: ${name}(${along.n}) = ${along.value} breaks ${claim}`);
  }
  // init: a claim between numbers, u(from) put in exactly.
  const initTerm = termKey(name, String(from));
  const map = fixedTerms(sys, [name]);
  const initText = map[initTerm];
  if (initText === undefined) {
    throw new EngineError(`${what}: ${initTerm} has no exact value`);
  }
  const initClaim = claim.split(term).join(`(${initText})`);
  const numbers = templateOf('num_claim')!.build({ claim: initClaim }, ctx);
  const initNode = numbers.nodes.find(n => n.relation)!;
  const initTerms: TermSpec = {
    mode: 'terms',
    names: [name],
    map,
    vars: [],
    tiles: [initTerm],
  };
  const nodes: GraphNode[] = [
    {
      ...initNode,
      id: 'seq_init',
      planCard: 'init',
      role: 'part',
      label: termsLatex(claim.split(term).join(initTerm)),
      relation: { ...initNode.relation!, terms: initTerms },
    },
  ];
  // heredity: the claim on u(n+1), for every u(n) of I.
  const next = termKey(name, 'n+1');
  const heredityClaim = claim.split(term).join(next);
  nodes.push(
    ...claimNodes(
      sys,
      ctx,
      {
        claim: heredityClaim,
        on: I,
        given: true,
        card: 'heredity',
        card2: 'heredity2',
        base: name,
      },
      what,
    ),
  );
  return graphOf(what, SEQ_INDUCTION_CARDS, nodes);
}

// ---------------------------------------------------------------------------
// seq_monotony

function buildMonotony(args: Args, ctx: GraphCtx): Graph {
  const what = 'seq_monotony';
  const sys = systemOf(args, what);
  const name = nameArg(args, sys, what);
  const direction = args.direction;
  if (direction !== 'increasing' && direction !== 'decreasing') {
    throw new EngineError(`${what}: direction is increasing or decreasing`);
  }
  const m = monotonyOf(sys, name);
  if (m.kind !== direction) {
    throw new EngineError(`${what}: the terms of ${name} are ${m.kind}, not ${direction}`);
  }
  const ratio = args.by === 'ratio';
  const diff = ratio
    ? `${termKey(name, 'n+1')}/${termKey(name, 'n')}`
    : `${termKey(name, 'n+1')}-${termKey(name, 'n')}`;
  const base = sys.defs[name]?.kind === 'recurrent' ? name : undefined;
  const on =
    args.on !== undefined
      ? interval(args, 'on')
      : base !== undefined
      ? hullFor(sys, base)
      : undefined;
  const nodes: GraphNode[] = [
    lineNode(
      sys,
      'difference',
      {
        ref: diff,
        goals: strs(args, 'goals', what),
        ...(args.goals === undefined && { finals: [[termKey(name, 'n')], []] }),
        knownWrong: slipsOf(args, what),
        ...(on && { on }),
        ...(base !== undefined && { base }),
        ...(args.mode !== undefined && { mode: args.mode }),
      },
      what,
    ),
  ];
  if (base !== undefined && on) {
    const strict = args.strict !== false;
    const rel = direction === 'increasing' ? (strict ? '>' : '>=') : strict ? '<' : '<=';
    nodes.push(
      ...claimNodes(
        sys,
        ctx,
        {
          claim: `${diff}${rel}${ratio ? '1' : '0'}`,
          on,
          given: false,
          card: 'sign',
          base,
        },
        what,
      ),
    );
  }
  return graphOf(what, SEQ_MONOTONY_CARDS, nodes);
}

// ---------------------------------------------------------------------------
// seq_limit

function buildLimit(args: Args, ctx: GraphCtx): Graph {
  const what = 'seq_limit';
  const sys = systemOf(args, what);
  const nodes: GraphNode[] = [];
  const fixed = args.fixed as Record<string, unknown> | undefined;
  if (fixed !== undefined) {
    // f(x) = x solved on I, as fn_equiv solves it; the engine says ℓ is the
    // only fixed point there.
    const name = nameArg(fixed as Args, sys, `${what} fixed`);
    const d = sys.defs[name];
    if (d?.kind !== 'recurrent' || d.usesN) {
      throw new EngineError(`${what}: fixed needs uₙ₊₁ = f(uₙ)`);
    }
    const on = interval(fixed as Args, 'on');
    const goals = strs(fixed, 'goals', what);
    const pts = fixedPoints(d.f, on);
    if (pts.length !== 1) {
      throw new EngineError(`${what}: f(x) = x has ${pts.length} solutions on the interval, not one`);
    }
    const limit = termValue(sys, name, 16000);
    if (!(Math.abs(limit - pts[0]!) < 1e-6)) {
      throw new EngineError(`${what}: ${name} does not tend to the fixed point ${pts[0]}`);
    }
    const f = expandContent(termKey(name, 'n+1'), termReading({ sys, mode: 'free', names: [name], base: name, on }), what);
    const onArg = {
      from: Number.isFinite(on.from) ? on.from : '-inf',
      to: Number.isFinite(on.to) ? on.to : '+inf',
      fromOpen: on.fromOpen,
      toOpen: on.toOpen,
    };
    const g = templateOf('fn_equiv')!.build({ start: `${f}=x`, goals, on: onArg }, ctx);
    const n = g.nodes.find(x => x.relation)!;
    nodes.push({
      ...n,
      id: 'seq_fixed',
      planCard: 'fixed',
      role: 'part',
      label: typeof fixed.label === 'string' ? fixed.label : `f(x)=x`,
    });
  }
  if (args.target !== undefined) {
    nodes.push(limitNode(sys, args.sequences, 'limit', args as Record<string, unknown>, what));
  }
  return graphOf(what, SEQ_LIMIT_CARDS, nodes);
}

// ---------------------------------------------------------------------------
// seq_three (pack E2, E2.4): «a, b et c, dans cet ordre, trois termes
// consécutifs d'une suite arithmétique (géométrique)».

/**
 * `terms`: the three expressions in x as printed; `nature`; `goals`: the
 * solution line of the equation («x=3», or a set «S={6;-2}»). The rule itself is the
 * `rule` card, a pick the content writes (2b = a + c, b² = ac); the equation
 * is fn_equiv's chain of ⇔ from the rule written with the terms. The engine
 * checks that every solution gives three terms of that nature (a ratio that
 * is a number: no term 0 for a geometric one), and that the goals are the
 * equation's solutions.
 */
function buildThree(args: Args, ctx: GraphCtx): Graph {
  const what = 'seq_three';
  const terms = strs(args, 'terms', what);
  if (terms.length !== 3) {
    throw new EngineError(`${what}: terms are the three expressions in x, in order`);
  }
  const nature = args.nature;
  if (nature !== 'arithmetic' && nature !== 'geometric') {
    throw new EngineError(`${what}: nature is arithmetic or geometric`);
  }
  const [a, b, c] = terms.map(t => `(${t})`) as [string, string, string];
  const start = nature === 'arithmetic' ? `2*${b}=${a}+${c}` : `${b}^2=${a}*${c}`;
  const goals = strs(args, 'goals', what);
  if (goals.length === 0) {
    throw new EngineError(`${what}: goals are the solution lines (x=3)`);
  }
  const asts = terms.map((t, i) => {
    const p = parseExpression(t, { variables: ['x'] });
    if (!p.ok) {
      throw new EngineError(`${what}: term ${i + 1} ${t} does not read`);
    }
    return p.ast;
  });
  // Every value of x the goals name gives three terms of that nature.
  // «x=3», or a set «S={6;-2}» (then fn_equiv reads sets).
  const set = goals.some(g => /^\s*S\s*=/.test(g));
  const xs = goals
    .flatMap(g => {
      const m = /^\s*S\s*=\s*\{(.*)\}\s*$/.exec(g);
      return m ? m[1]!.split(';') : [g.replace(/^\s*x\s*=\s*/, '')];
    })
    .map(t => {
      const p = parseExpression(t.trim(), { variables: [] });
      if (!p.ok) {
        throw new EngineError(`${what}: goal ${t} is not a number (x=3, S={6;-2})`);
      }
      return evaluateReal(p.ast);
    });
  for (const x of xs) {
    const [u, v, w] = asts.map(n => evaluateReal(n, { x })) as [number, number, number];
    const close = (p: number, q: number) => Math.abs(p - q) <= 1e-9 * Math.max(1, Math.abs(p), Math.abs(q));
    const ok =
      nature === 'arithmetic'
        ? close(v - u, w - v)
        : u !== 0 && v !== 0 && close(v / u, w / v);
    if (!ok) {
      throw new EngineError(`${what}: for x = ${x} the terms ${u}, ${v}, ${w} are not ${nature}`);
    }
  }
  const on = args.on !== undefined ? args.on : { from: '-inf', to: 'inf', fromOpen: true, toOpen: true };
  let g: Graph;
  try {
    g = templateOf('fn_equiv')!.build({ start, goals, on, ...(set && { set: true }) }, ctx);
  } catch (e) {
    throw new EngineError(`${what}: ${(e as Error).message}`);
  }
  const node = g.nodes.find(n => n.relation);
  if (!node) {
    throw new EngineError(`${what}: the equation has no line step`);
  }
  return {
    spec: SPEC,
    order: 'unordered',
    nodes: [
      {
        ...node,
        id: 'seq_three_equation',
        planCard: 'equation',
        role: 'result',
        label: typeof args.label === 'string' ? args.label : lineLatex(start),
      },
    ],
    template: what,
    cards: [...SEQ_THREE_CARDS],
    mutate: () => [],
  };
}

// ---------------------------------------------------------------------------
// seq_telescope (pack E2, E2.2): Tₙ = sum over k of a summand that is
// g(k) − g(k + 1), so Tₙ = g(first) − g(last + 1).

/**
 * `sum`: the name of a sum sequence (`{ "sum": "U(k)*U(k+1)", "from": 0 }`);
 * `term`: the line in k of the summand as a difference (`ref`, `goals`,
 * `knownWrong`); `cancel`: g(k), an expression in k. The `cancel` card is a
 * pick the content writes; the engine checks that the summand is g(k) −
 * g(k + 1) and that Tₙ = g(first) − g(n + 1) (k = 0 … 40). `closed`: the
 * closed form of Tₙ as a «terms» line (`goals`, `knownWrong`).
 */
function buildTelescope(args: Args): Graph {
  const what = 'seq_telescope';
  const sys = systemOf(args, what);
  const name = typeof args.sum === 'string' ? args.sum : '';
  const d = sys.defs[name];
  if (d?.kind !== 'sum') {
    throw new EngineError(`${what}: ${name} is not a sum`);
  }
  const g = typeof args.cancel === 'string' ? parseExpression(args.cancel, { variables: ['k'] }) : null;
  if (!g?.ok) {
    throw new EngineError(`${what}: cancel is g(k), an expression in k`);
  }
  const gAt = (k: number) => evaluateReal(g.ast, { k });
  const close = (p: number, q: number) => Math.abs(p - q) <= 1e-9 * Math.max(1, Math.abs(p), Math.abs(q));
  const start = startOf(sys, name);
  const first = start + d.upTo;
  for (let i = 0; i <= 40; i++) {
    const n = start + i;
    const k = first + i;
    const summand = termValue(sys, name, n) - (i === 0 ? 0 : termValue(sys, name, n - 1));
    if (!close(summand, gAt(k) - gAt(k + 1))) {
      throw new EngineError(`${what}: the term of index ${k} is not g(${k}) - g(${k + 1})`);
    }
    if (!close(termValue(sys, name, n), gAt(first) - gAt(k + 1))) {
      throw new EngineError(`${what}: ${name}(${n}) is not g(${first}) - g(${k + 1})`);
    }
  }
  const term = (args.term ?? {}) as Record<string, unknown>;
  const closed = (args.closed ?? {}) as Record<string, unknown>;
  const termStep = { ...lineStepOf(term, `${what}.term`), index: 'k' as const, mode: 'terms' };
  const closedStep: LineStep = {
    ref: termKey(name, 'n'),
    mode: 'terms',
    names: [name],
    knownWrong: slipsOf(closed, `${what}.closed`),
    ...(typeof closed.label === 'string' && { label: closed.label }),
    ...goalsOrFormula(strs(closed, 'goals', `${what}.closed`)),
  };
  const termNode = lineNode(sys, 'term', termStep, `${what}.term`);
  const closedNode = lineNode(sys, 'closed', closedStep, `${what}.closed`);
  closedNode.role = 'result';
  return {
    spec: SPEC,
    order: 'unordered',
    nodes: [termNode, closedNode],
    template: what,
    cards: [...SEQ_TELESCOPE_CARDS],
    mutate: () => [],
  };
}

// ---------------------------------------------------------------------------

const CACHE = new Map<string, Graph>();

const template = (
  id: string,
  cardKeys: readonly string[],
  build: (args: Args, ctx: GraphCtx) => Graph,
): Template => ({
  id,
  cardKeys,
  build(args, ctx) {
    const key = `${id}|${JSON.stringify(args)}`;
    let g = CACHE.get(key);
    if (!g) {
      g = build(args, ctx);
      CACHE.set(key, g);
    }
    return g;
  },
});

export const SEQUENCE_TEMPLATE_IDS = [
  'seq_lines',
  'seq_terms',
  'seq_basic',
  'seq_induction',
  'seq_monotony',
  'seq_limit',
  'seq_three',
  'seq_telescope',
] as const;

registerTemplate(template('seq_lines', SEQ_LINE_CARDS, buildLines));
registerTemplate(template('seq_terms', SEQ_TERM_CARDS, buildTerms));
registerTemplate(template('seq_basic', SEQ_BASIC_CARDS, buildBasic));
registerTemplate(template('seq_induction', SEQ_INDUCTION_CARDS, buildInduction));
registerTemplate(template('seq_monotony', SEQ_MONOTONY_CARDS, buildMonotony));
registerTemplate(template('seq_limit', SEQ_LIMIT_CARDS, buildLimit));
registerTemplate(template('seq_three', SEQ_THREE_CARDS, buildThree));
registerTemplate(template('seq_telescope', SEQ_TELESCOPE_CARDS, buildTelescope));
