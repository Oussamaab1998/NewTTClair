/**
 * Events on a finite law (docs/exercises/3S-SE-PROBABILITES-EX1.md, owner's
 * yes 2026-11-29): a loaded die whose faces weigh 1 or 3 (« la face 6 est le
 * triple de la face 1 »), or a group of people counted in boxes (football
 * seul, les deux, natation seule, aucun) where everyone has the same chance.
 * One template, `prob_events`, with one `ask` per kind of question:
 *
 * - `unknown`: the law with an unknown q. Cards `rule`, `equation` (picks),
 *   `q` (line, 1/S where S is the sum of the weights), `big` (line, the face
 *   that weighs more), `table` (pick).
 * - `event`: p(A), p(B), p(A ∩ B). Cards `first`, `second`, `both` (lines):
 *   the sum of the outcomes' probabilities, or card / card(E) when `equi`.
 * - `union`: card `formula` (pick), `union` (line, p(A) + p(B) − p(A ∩ B)),
 *   then `then: "complement"` (line, 1 − p(A)) or `then: "neither"`
 *   (`contrary` pick, `neither` line, 1 − p(A ∪ B)).
 * - `neither`: cards `contrary` (pick), `union` (line, the value found
 *   before), `neither` (line).
 * - `compare`: cards `loaded` (line, p(A)), `fair` (line, p(A) on the same
 *   outcomes all equally likely), `compare`, `conclude` (picks; the engine
 *   checks their claims on the named values a = p(A), b = the fair one).
 * - `only_one`: cards `only_a`, `only_b` (lines: card(A) − card(A ∩ B), or
 *   p(A) − p(A ∩ B)), `result` (line).
 *
 * Every value is computed here from the weights with exact fractions
 * (src/engine/rational.ts), and every accepted form evaluates to its node's
 * value (checked when the graph is built). The slips are the real mistakes
 * of the plan: one face = one chance, the intersection counted twice, the
 * contrary of one event only, the two groups added with the people who do
 * both.
 *
 * Domain code, like the urn, tree, law and counting templates.
 */
import { evaluateExact, parseExpression } from '../engine/expression';
import {
  EngineError,
  add,
  frac,
  mul,
  sub,
  type Fraction,
} from '../engine/rational';
import { sameRat } from '../engine/rationalFormat';
import type { Graph, GraphNode, RawMutation, Unit } from './graph';
import { registerTemplate, type Args, type Template } from './templates';

const SPEC = { reds: 0, blacks: 0, k: 0, j: 0 };
const ONE: Fraction = [1, 1];

export const EVENT_ASKS = [
  'unknown',
  'event',
  'union',
  'neither',
  'compare',
  'only_one',
] as const;
type Ask = (typeof EVENT_ASKS)[number];

const CARDS: Record<Ask, readonly string[]> = {
  unknown: ['rule', 'equation', 'q', 'big', 'table'],
  event: ['first', 'second', 'both'],
  union: ['formula', 'union', 'complement', 'contrary', 'neither'],
  neither: ['contrary', 'union', 'neither'],
  compare: ['loaded', 'fair', 'compare', 'conclude'],
  only_one: ['only_a', 'only_b', 'result'],
};

interface Outcome {
  id: string;
  w: number;
}
interface EventArg {
  name: string;
  of: string[];
}
interface Data {
  ask: Ask;
  outcomes: Outcome[];
  /** Weights are counts of equally likely people: p = card / card(E). */
  equi: boolean;
  total: number;
  a: EventArg;
  b: EventArg;
  then: 'complement' | 'neither';
}

const fr = (f: Fraction): string => (f[1] === 1 ? `${f[0]}` : `${f[0]}/${f[1]}`);

function eventOf(args: Args, key: 'a' | 'b', ids: Set<string>): EventArg {
  const raw = args[key] as { name?: unknown; of?: unknown } | undefined;
  const name = raw?.name;
  const of = raw?.of;
  if (
    typeof name !== 'string' ||
    !/^[A-Z]$/.test(name) ||
    !Array.isArray(of) ||
    of.length === 0 ||
    !of.every(o => typeof o === 'string' && ids.has(o))
  ) {
    throw new EngineError(
      `prob_events: ${key} needs a one-letter name and outcomes of the law`,
    );
  }
  return { name, of: of as string[] };
}

function dataOf(args: Args): Data {
  const ask = args.ask as Ask;
  if (!EVENT_ASKS.includes(ask)) {
    throw new EngineError(`prob_events: unknown ask ${String(args.ask)}`);
  }
  const raw = args.outcomes;
  if (!Array.isArray(raw) || raw.length < 2) {
    throw new EngineError('prob_events needs two outcomes or more');
  }
  const outcomes = raw.map((o: { id?: unknown; w?: unknown }) => {
    if (
      typeof o?.id !== 'string' ||
      typeof o.w !== 'number' ||
      !Number.isInteger(o.w) ||
      o.w < 0
    ) {
      throw new EngineError('prob_events: each outcome has an id and a weight');
    }
    return { id: o.id, w: o.w };
  });
  const ids = new Set(outcomes.map(o => o.id));
  if (ids.size !== outcomes.length) {
    throw new EngineError('prob_events: outcome ids repeat');
  }
  const total = outcomes.reduce((s, o) => s + o.w, 0);
  if (total <= 0) {
    throw new EngineError('prob_events: the weights add up to 0');
  }
  const equi = args.equi === true;
  const then = args.then === 'neither' ? 'neither' : 'complement';
  const one = { name: 'A', of: [outcomes[0]!.id] };
  const a = ask === 'unknown' ? one : eventOf(args, 'a', ids);
  const b =
    ask === 'unknown' || ask === 'compare' ? one : eventOf(args, 'b', ids);
  return { ask, outcomes, equi, total, a, b, then };
}

const weightOf = (d: Data, of: readonly string[]): number =>
  d.outcomes.filter(o => of.includes(o.id)).reduce((s, o) => s + o.w, 0);
const inter = (d: Data): string[] => d.a.of.filter(x => d.b.of.includes(x));
const unionOf = (d: Data): string[] => [...new Set([...d.a.of, ...d.b.of])];
const p = (d: Data, of: readonly string[]): Fraction =>
  frac(weightOf(d, of), d.total);

/** How a probability is written from its outcomes: 1/8 + 1/8 + 3/8, or 22/40. */
function sumForms(d: Data, of: readonly string[]): string[] {
  const value = p(d, of);
  const forms = [`${weightOf(d, of)}/${d.total}`, fr(value)];
  if (!d.equi) {
    const terms = d.outcomes
      .filter(o => of.includes(o.id) && o.w > 0)
      .map(o => `${o.w}/${d.total}`);
    if (terms.length > 1) {
      forms.unshift(terms.join('+'));
    }
  }
  return forms;
}

interface NodeDef {
  id: string;
  card: string;
  value: Fraction;
  forms: string[];
  unit?: Unit;
  bareOk?: boolean;
  inputs?: string[];
  label: string;
  role?: GraphNode['role'];
  slips?: [string, string][];
}

const labelP = (s: string): string => `p(${s})`;

function nodesOf(d: Data): NodeDef[] {
  const A = d.a.name;
  const B = d.b.name;
  const pA = p(d, d.a.of);
  const pB = p(d, d.b.of);
  const ab = inter(d);
  const pAB = p(d, ab);
  const pU = p(d, unionOf(d));
  const n = d.outcomes.length;
  const cA = weightOf(d, d.a.of);
  const cB = weightOf(d, d.b.of);
  const cAB = weightOf(d, ab);
  const T = d.total;
  const sumAB = `${fr(pA)}+${fr(pB)}-${fr(pAB)}`;
  const unionNode: NodeDef = {
    id: 'union',
    card: 'union',
    value: pU,
    forms: [sumAB, `${cA}/${T}+${cB}/${T}-${cAB}/${T}`, fr(pU)],
    inputs: [],
    label: labelP(`${A} \\cup ${B}`),
    slips: [
      ['union_forgets_intersection', `${fr(pA)}+${fr(pB)}`],
      ['union_as_intersection', fr(pAB)],
    ],
  };
  const neitherNode: NodeDef = {
    id: 'neither',
    card: 'neither',
    value: sub(ONE, pU),
    forms: [`1-${fr(pU)}`, fr(sub(ONE, pU))],
    inputs: ['union'],
    label: labelP(`\\overline{${A} \\cup ${B}}`),
    role: 'result',
    slips: [
      ['neither_one_event_only', `1-${fr(pA)}`],
      ['neither_subtracts_each', `1-${fr(pA)}-${fr(pB)}`],
      ['forgot_one_minus', fr(pU)],
    ],
  };
  switch (d.ask) {
    case 'unknown': {
      const heavy = d.outcomes.reduce((m, o) => (o.w > m.w ? o : m));
      const light = d.outcomes.filter(o => o.w === 1);
      if (heavy.w < 2 || light.length !== n - 1) {
        throw new EngineError(
          'prob_events unknown: every outcome weighs q but one, which weighs more',
        );
      }
      const q = frac(1, T);
      return [
        {
          id: 'q',
          card: 'q',
          value: q,
          forms: [`1/(${light.length}+${heavy.w})`, `1/${T}`],
          label: 'q',
          slips: [
            ['law_ignores_weight', `1/${n}`],
            // 5q + 3 = 1: the triple written as a number.
            ['law_weight_added_once', `(1-${heavy.w})/${light.length}`],
          ],
        },
        {
          id: 'big',
          card: 'big',
          value: mul(frac(heavy.w), q),
          forms: [`${heavy.w}*1/${T}`, `${heavy.w}/${T}`],
          inputs: ['q'],
          label: labelP(heavy.id),
          role: 'result',
          slips: [
            ['big_as_q', `1/${T}`],
            ['law_ignores_weight', `1/${n}`],
          ],
        },
      ];
    }
    case 'event': {
      const counted = (of: readonly string[]): [string, string][] =>
        d.equi
          ? [['divides_by_group', `${weightOf(d, of)}/${cA + cB}`]]
          : [['counts_outcomes_not_weights', `${of.length}/${n}`]];
      return [
        {
          id: 'first',
          card: 'first',
          value: pA,
          forms: sumForms(d, d.a.of),
          label: labelP(A),
          slips: counted(d.a.of),
        },
        {
          id: 'second',
          card: 'second',
          value: pB,
          forms: sumForms(d, d.b.of),
          label: labelP(B),
          slips: counted(d.b.of),
        },
        {
          id: 'both',
          card: 'both',
          value: pAB,
          forms: sumForms(d, ab),
          label: labelP(`${A} \\cap ${B}`),
          role: 'result',
          slips: [
            ...counted(ab),
            ['intersection_as_product', `${fr(pA)}*${fr(pB)}`],
          ],
        },
      ];
    }
    case 'union':
      return d.then === 'complement'
        ? [
            unionNode,
            {
              id: 'complement',
              card: 'complement',
              value: sub(ONE, pA),
              forms: [`1-${fr(pA)}`, fr(sub(ONE, pA))],
              label: labelP(`\\overline{${A}}`),
              role: 'result',
              slips: [
                ['complement_as_other', `1-${fr(pB)}`],
                ['forgot_one_minus', fr(pA)],
              ],
            },
          ]
        : [unionNode, neitherNode];
    case 'neither':
      return [{ ...unionNode, bareOk: true, slips: [] }, neitherNode];
    case 'compare': {
      const fair = frac(d.a.of.length, n);
      return [
        {
          id: 'loaded',
          card: 'loaded',
          value: pA,
          forms: sumForms(d, d.a.of),
          bareOk: true,
          label: labelP(A),
        },
        {
          id: 'fair',
          card: 'fair',
          value: fair,
          forms: [`${d.a.of.length}/${n}`, fr(fair)],
          label: labelP(A),
          role: 'result',
          slips: [['fair_keeps_weights', fr(pA)]],
        },
      ];
    }
    case 'only_one': {
      const unit: Unit = d.equi ? 'count' : 'ratio';
      const oa = d.equi ? frac(cA - cAB) : sub(pA, pAB);
      const ob = d.equi ? frac(cB - cAB) : sub(pB, pAB);
      const res = d.equi ? frac(cA - cAB + cB - cAB, T) : add(oa, ob);
      const aForm = d.equi ? `${cA}-${cAB}` : `${fr(pA)}-${fr(pAB)}`;
      const bForm = d.equi ? `${cB}-${cAB}` : `${fr(pB)}-${fr(pAB)}`;
      return [
        {
          id: 'only_a',
          card: 'only_a',
          value: oa,
          forms: [aForm, fr(oa)],
          unit,
          label: d.equi ? `\\text{${A} seul}` : labelP(`${A} \\text{ seul}`),
          slips: [['only_keeps_both', d.equi ? `${cA}` : fr(pA)]],
        },
        {
          id: 'only_b',
          card: 'only_b',
          value: ob,
          forms: [bForm, fr(ob)],
          unit,
          label: d.equi ? `\\text{${B} seul}` : labelP(`${B} \\text{ seul}`),
          slips: [['only_keeps_both', d.equi ? `${cB}` : fr(pB)]],
        },
        {
          id: 'result',
          card: 'result',
          value: res,
          forms: d.equi
            ? [
                `(${fr(oa)}+${fr(ob)})/${T}`,
                `${fr(oa)}/${T}+${fr(ob)}/${T}`,
                `${cA + cB - cAB}/${T}-${cAB}/${T}`,
                fr(res),
              ]
            : [`${fr(oa)}+${fr(ob)}`, `${fr(pU)}-${fr(pAB)}`, fr(res)],
          inputs: ['only_a', 'only_b'],
          label: labelP('\\text{un seul}'),
          role: 'result',
          slips: [
            ['only_one_keeps_both', fr(frac(cA + cB, T))],
            ['only_one_as_union', fr(pU)],
          ],
        },
      ];
    }
  }
}

function checkForm(form: string, value: Fraction, id: string): void {
  const parsed = parseExpression(form);
  const v = parsed.ok ? evaluateExact(parsed.ast) : null;
  if (!v || !sameRat(v, value)) {
    throw new EngineError(`prob_events: form ${form} of ${id} is not ${fr(value)}`);
  }
}

function build(args: Args): Graph {
  const d = dataOf(args);
  const defs = nodesOf(d);
  const nodes: GraphNode[] = defs.map(nd => {
    const forms = [...new Set(nd.forms)];
    forms.forEach(f => checkForm(f, nd.value, nd.id));
    return {
      id: nd.id,
      planCard: nd.card,
      role: nd.role ?? 'part',
      unit: nd.unit ?? 'ratio',
      value: nd.value,
      forms,
      bareOk: nd.bareOk ?? false,
      inputs: nd.inputs ?? [],
      shape: { kind: 'product', of: [] },
      main: true,
      label: nd.label,
    };
  });
  const slipsOf = new Map(defs.map(nd => [nd.id, nd.slips ?? []]));
  const mutate = (nd: GraphNode): RawMutation[] =>
    (slipsOf.get(nd.id) ?? [])
      .map(([id, expr]) => ({ id, nodeId: nd.id, expr }))
      .filter(m => {
        const parsed = parseExpression(m.expr);
        const v = parsed.ok ? evaluateExact(parsed.ast) : null;
        // A slip landing on the right value is no slip on these numbers.
        return v !== null && !sameRat(v, nd.value);
      });
  const cards =
    d.ask === 'union'
      ? d.then === 'complement'
        ? ['formula', 'union', 'complement']
        : ['formula', 'union', 'contrary', 'neither']
      : CARDS[d.ask];
  const pA = p(d, d.a.of);
  const vars: Record<string, Fraction> =
    d.ask === 'compare'
      ? { a: pA, b: frac(d.a.of.length, d.outcomes.length) }
      : { s: frac(d.total), a: pA, b: p(d, d.b.of) };
  return {
    spec: SPEC,
    order: 'unordered',
    nodes,
    template: 'prob_events',
    cards,
    mutate,
    vars,
  };
}

const CACHE = new Map<string, Graph>();

const probEvents: Template = {
  id: 'prob_events',
  cardKeys: [...new Set(Object.values(CARDS).flat())],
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

registerTemplate(probEvents);
