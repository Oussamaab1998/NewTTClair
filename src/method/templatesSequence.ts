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

const TERM = /([uvwSIJK])\(([^()]*)\)/g;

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
}

/** A line step: an expression line with the step's terms. */
function lineNode(sys: SequenceSystem, card: string, s: LineStep, what: string): GraphNode {
  const goals = s.goals ?? [];
  const knownWrong = s.knownWrong ?? [];
  const names = s.names ?? namesIn(sys, [s.ref, ...goals, ...knownWrong.map(w => w.expr)]);
  if (names.length === 0) {
    throw new EngineError(`${what}: ${s.ref} writes no term`);
  }
  const mode = modeFor(sys, names, s.mode);
  const terms: TermSpec = termReading({
    sys,
    mode,
    names,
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
    const m = /^([uvwSIJK])\((\d+)\)$/.exec(k);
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
    const m = /^([uvwSIJK])\((\d+)\)$/.exec(k);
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
    const m = /^([uvwSIJK])\((\d+)\)$/.exec(k)!;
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
  },
  what: string,
): GraphNode[] {
  const { parts, rels } = splitClaim(o.claim, what);
  const names = namesIn(sys, parts);
  if (names.length === 0) {
    throw new EngineError(`${what}: ${o.claim} writes no term`);
  }
  const terms = termReading({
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
        const base = typeof o.base === 'string' ? o.base : freeBase(sys);
        const ns = claimNodes(
          sys,
          ctx,
          {
            claim: str(o, 'claim', what),
            on: o.on !== undefined ? interval(o as Args, 'on') : hullFor(sys, base),
            given: o.given === true,
            card,
            base,
            ...(typeof o.label === 'string' && { label: o.label }),
          },
          what,
        );
        if (ns.length !== 1) {
          throw new EngineError(`${what}: one relation per claim step (use two steps)`);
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
              finals: [[]],
              mode: 'terms',
              goals: strs(args, 'generalGoals', w),
              names: [name],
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
              finals: [[]],
              mode: 'terms',
              goals: strs(args, 'sumGoals', w),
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

function buildInduction(args: Args, ctx: GraphCtx): Graph {
  const what = 'seq_induction';
  const sys = systemOf(args, what);
  const name = nameArg(args, sys, what);
  const d = sys.defs[name]!;
  if (d.kind !== 'recurrent') {
    throw new EngineError(`${what}: ${name} is not a recurrent sequence`);
  }
  if (d.usesN) {
    throw new EngineError(`${what}: uₙ₊₁ = f(uₙ, n): a heredity with n is not read yet`);
  }
  const claim = str(args, 'claim', what);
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
] as const;

registerTemplate(template('seq_lines', SEQ_LINE_CARDS, buildLines));
registerTemplate(template('seq_terms', SEQ_TERM_CARDS, buildTerms));
registerTemplate(template('seq_basic', SEQ_BASIC_CARDS, buildBasic));
registerTemplate(template('seq_induction', SEQ_INDUCTION_CARDS, buildInduction));
registerTemplate(template('seq_monotony', SEQ_MONOTONY_CARDS, buildMonotony));
registerTemplate(template('seq_limit', SEQ_LIMIT_CARDS, buildLimit));
