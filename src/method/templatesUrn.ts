/**
 * Urn templates beyond the first question (Question 2): "no red" reuses the
 * same graph as "exactly one red" (j = 0) but knows the numbers of the
 * question before it (its inputs), so it can recognise the slips that come
 * from them; "at least one red" is the complement of "no red".
 *
 * Both read the question's own experiment (`ctx.experiment`, a bureau drawn
 * in order, a comité drawn at once) when their arguments do not give an
 * urn: the order of the draw (`orderOf`) and, with `value: 0`, the event on
 * the balls of value 0 (« au moins un garçon » when the girls carry 1).
 * With `ask: "count"` the question asks a number, not a probability
 * (docs/exercises/3S-SE-DENOMBREMENT-EX2.md, 1c, 2b, 2c): no ratio card, the
 * count is the result, and each part has its own card.
 *
 * Domain code: a new kind of question adds a template here, never a line of
 * the reducer, the loader or the schema.
 */
import { arrangements } from '../engine/combinatorics';
import { choose, EngineError, frac, type Fraction } from '../engine/rational';
import {
  buildUrnGraph,
  chooseForms,
  type Graph,
  type GraphNode,
  type Order,
  type RawMutation,
} from './graph';
import { distinctSlips, rawFor } from './mutations';
import {
  asksCount,
  orderOf,
  registerTemplate,
  urnOf,
  type Args,
  type GraphCtx,
  type Template,
} from './templates';

const fr = (v: Fraction): string =>
  v[1] === 1 ? String(v[0]) : `${v[0]}/${v[1]}`;
const falling = (n: number, k: number): string =>
  Array.from({ length: k }, (_, i) => String(n - i)).join('*');
const fact = (k: number): string =>
  Array.from({ length: k }, (_, i) => String(k - i)).join('*');

const int = (args: Args, key: string, fallback: number): number => {
  const v = args[key];
  return typeof v === 'number' && Number.isInteger(v) ? v : fallback;
};

/** The ball value the event counts (1 unless `value: 0`). */
const valueOf = (args: Args): number => int(args, 'value', 1);

/** Draws of k balls with exactly i reds: unordered C·C, ordered positions·A·A. */
const slice = (
  u: { reds: number; blacks: number; k: number },
  i: number,
  order: Order,
): number =>
  order === 'ordered'
    ? choose(u.k, i) * arrangements(u.reds, i) * arrangements(u.blacks, u.k - i)
    : choose(u.reds, i) * choose(u.blacks, u.k - i);

/** Draws with every ball red (« que des garçons »), as a student writes them. */
const allRedForms = (u: { reds: number; k: number }, order: Order): string[] =>
  order === 'ordered' ? [falling(u.reds, u.k)] : chooseForms(u.reds, u.k);

/** The plan-card keys of a count question (`ask: "count"`) of each urn template. */
export const EXACTLY_COUNT_CARDS = ['kind', 'reds', 'blacks', 'fav'] as const;
export const AT_LEAST_COUNT_CARDS = ['kind', 'none', 'fav'] as const;

/** The slips that come from the question before ("the A count for B", "one minus P(A)"). */
export function inputSlips(
  node: GraphNode,
  inputs: GraphCtx['inputs'],
  total: Fraction,
): RawMutation[] {
  const out: RawMutation[] = [];
  const a = inputs.A_count;
  const p = inputs.P_A;
  if (node.id === 'fav' && a && a[1] === 1) {
    out.push({ id: 'a_count_for_b', nodeId: 'fav', expr: String(a[0]) });
  }
  if (node.id === 'result' && p && a && a[1] === 1 && total[1] === 1) {
    out.push(
      { id: 'complement_of_A', nodeId: 'result', expr: `1-${fr(p)}` },
      {
        id: 'complement_of_A',
        nodeId: 'result',
        expr: `1-${a[0]}/${total[0]}`,
      },
      {
        id: 'complement_of_A',
        nodeId: 'result',
        expr: `(${total[0]}-${a[0]})/${total[0]}`,
      },
      { id: 'complement_of_A', nodeId: 'result', expr: fr(p) },
    );
  }
  return out;
}

/**
 * "Exactly j reds" asked as a number: the reds part, the blacks part, their
 * product (2b: C(6,2) × C(4,2) = 90), each on its own card. No total, no
 * ratio. One colour only (j = 0 or j = k): the count alone, on `fav`.
 */
function exactlyCount(
  g: Graph,
  u: { reds: number; blacks: number; k: number },
  j: number,
  extraMutate: (node: GraphNode) => RawMutation[],
): Graph {
  const card: Record<string, string> = {
    fav_red: 'reds',
    fav_black: 'blacks',
  };
  const nodes = g.nodes
    .filter(n => !['ord', 'orderings', 'total', 'result'].includes(n.id))
    .map((n): GraphNode => {
      if (card[n.id]) {
        return { ...n, planCard: card[n.id]!, main: true };
      }
      return n.id === 'fav' ? { ...n, role: 'result' } : n;
    });
  // A count question: the dénombrement keys on every line step (A(10,3), C(6,2)…).
  const graph: Graph = { ...g, nodes, countingKeys: true };
  const n = u.reds + u.blacks;
  const slips = (node: GraphNode): RawMutation[] => [
    ...rawFor(graph, node),
    ...extraMutate(node),
    // The members chosen without the colour split: C(10, 2) for « 2 filles ».
    ...(node.id === 'fav' && g.order === 'unordered' && j >= 2 && j < u.k
      ? [
          {
            id: 'colour_split_ignored',
            nodeId: 'fav',
            expr: chooseForms(n, j)[0]!,
          },
        ]
      : []),
  ];
  return {
    ...graph,
    cards: EXACTLY_COUNT_CARDS,
    mutate: distinctSlips(nodes, slips),
  };
}

/** "Exactly j red", now aware of an earlier question's numbers. */
const exactly: Template = {
  id: 'urn_exactly_j',
  cardKeys: ['total', 'fav', 'ratio', ...EXACTLY_COUNT_CARDS],
  build(args, ctx) {
    const u = urnOf(args, ctx);
    const j = int(args, 'j', 1);
    const g = buildUrnGraph({ ...u, j }, orderOf(args, ctx));
    const nodes = g.nodes.map(n =>
      n.id === 'total' && args.reuseTotal === true ? { ...n, bareOk: true } : n,
    );
    const total = nodes.find(n => n.id === 'total')!.value;
    const fav = nodes.find(n => n.id === 'fav');
    // A twin box compares with another event of its own (`aJ` reds), computed here.
    const aJ = typeof args.aJ === 'number' ? args.aJ : undefined;
    const aTwin =
      aJ !== undefined
        ? frac(choose(u.reds, aJ) * choose(u.blacks, u.k - aJ))
        : undefined;
    const vars: Record<string, Fraction> = {
      t: total,
      ...(fav && { b: fav.value }),
      ...((aTwin ?? ctx.inputs.A_count) && {
        a: (aTwin ?? ctx.inputs.A_count)!,
      }),
      ...(ctx.inputs.P_A && { p: ctx.inputs.P_A }),
    };
    const extraMutate = (node: GraphNode): RawMutation[] => [
      ...(j === 0 && node.id === 'fav' && u.reds >= u.k && u.k >= 2
        ? [
            {
              id: 'colour_swapped',
              nodeId: 'fav',
              expr: `${falling(u.reds, u.k)}/(${fact(u.k)})`,
            },
          ]
        : []),
      ...inputSlips(node, ctx.inputs, total),
      // Draws WITHOUT replacement taken for independent trials (Question 3's twist).
      ...(args.dependentTrap === true && node.id === 'result'
        ? [
            {
              id: 'binomial_for_dependent',
              nodeId: 'result',
              expr: `${choose(u.k, j)}*${Array.from(
                { length: j },
                () => `${u.reds}/${u.reds + u.blacks}`,
              )
                .concat(
                  Array.from(
                    { length: u.k - j },
                    () => `${u.blacks}/${u.reds + u.blacks}`,
                  ),
                )
                .join('*')}`,
            },
          ]
        : []),
    ];
    const built: Graph = {
      ...g,
      nodes,
      template: 'urn_exactly_j',
      cards: ['total', 'fav', 'ratio'],
      vars,
      extraMutate,
    };
    return asksCount(args) ? exactlyCount(built, u, j, extraMutate) : built;
  },
  call(cardKey, args, ctx) {
    const value = valueOf(args);
    const j = int(args, 'j', 1);
    const event = {
      id: 'value_eq',
      args: { valueFn: { id: 'count_value', args: { value } }, value: j },
    };
    if (cardKey === 'reds' || cardKey === 'blacks') {
      const u = urnOf(args, ctx);
      const [n, k] = cardKey === 'reds' ? [u.reds, j] : [u.blacks, u.k - j];
      return orderOf(args, ctx) === 'ordered'
        ? { fn: 'countExpr', args: { expr: `A(${n},${k})` } }
        : { fn: 'choose', args: { n, k } };
    }
    return cardKey === 'total'
      ? { fn: 'outcomeCount', args: {} }
      : cardKey === 'fav'
      ? { fn: 'count', args: { event } }
      : cardKey === 'ratio'
      ? { fn: 'probability', args: { event } }
      : null;
  },
};

/** "At least one red": all the draws minus the draws with no red. */
const atLeastOne: Template = {
  id: 'urn_at_least_one',
  cardKeys: ['total', 'fav', 'ratio', ...AT_LEAST_COUNT_CARDS],
  build(args, ctx) {
    const u = urnOf(args, ctx);
    if (int(args, 'j', 1) !== 1) {
      throw new EngineError('urn_at_least_one needs j = 1');
    }
    const order = orderOf(args, ctx);
    const count = asksCount(args);
    const base = buildUrnGraph({ ...u, j: 0 }, order);
    const support = base.nodes.filter(n => n.planCard === 'total');
    const total = base.nodes.find(n => n.id === 'total')!;
    const noneBase = base.nodes.find(n => n.id === 'fav')!;
    const none: GraphNode = {
      ...noneBase,
      id: 'none',
      role: 'part',
      // Asked as a number, « que des filles » is a step of its own.
      ...(count ? { planCard: 'none', main: true } : { main: false }),
      bareOk: false,
    };
    const slices: string[] = [];
    for (let i = 1; i <= Math.min(u.k, u.reds); i++) {
      if (u.k - i <= u.blacks) {
        slices.push(String(slice(u, i, order)));
      }
    }
    const favValue = frac(total.value[0] - none.value[0]);
    const fav: GraphNode = {
      id: 'fav',
      planCard: 'fav',
      role: count ? 'result' : 'combine',
      unit: order === 'ordered' ? 'ordered' : 'groups',
      value: favValue,
      forms: [
        `${total.value[0]}-${none.value[0]}`,
        ...total.forms.flatMap(t => none.forms.map(n => `(${t})-(${n})`)),
        slices.join('+'),
      ],
      bareOk: false,
      inputs: ['total', 'none'],
      shape: { kind: 'difference', of: ['total', 'none'] },
      main: true,
    };
    const a = ctx.inputs.A_count;
    const p = ctx.inputs.P_A;
    if (count) {
      // The total is the earlier question's count, written again to subtract from.
      const totalHere: GraphNode = {
        ...total,
        planCard: 'fav',
        role: 'support',
        main: false,
        bareOk: true,
        inputs: [],
      };
      const nodes = [none, totalHere, fav];
      const graph: Graph = { ...base, nodes };
      const exactlyOne =
        a && a[1] === 1
          ? String(a[0])
          : u.reds >= 1 && u.k - 1 <= u.blacks
          ? String(slice(u, 1, order))
          : null;
      const slips = (node: GraphNode): RawMutation[] => {
        if (node.id === 'none') {
          return [
            ...rawFor(graph, node),
            // « que des garçons » counted for « que des filles ».
            ...(u.reds >= u.k
              ? allRedForms(u, order).map(expr => ({
                  id: 'colour_swapped',
                  nodeId: 'none',
                  expr,
                }))
              : []),
          ];
        }
        if (node.id === 'fav') {
          return [
            {
              id: 'forgot_to_subtract',
              nodeId: 'fav',
              expr: String(none.value[0]),
            },
            ...(exactlyOne !== null
              ? [
                  {
                    id: 'exactly_instead_of_at_least',
                    nodeId: 'fav',
                    expr: exactlyOne,
                  },
                ]
              : []),
            ...(u.reds >= u.k
              ? allRedForms(u, order).map(expr => ({
                  id: 'all_instead_of_at_least',
                  nodeId: 'fav',
                  expr,
                }))
              : []),
          ];
        }
        return [];
      };
      // Drawn in order, C(n, k) can land on the count of « que des filles »
      // (C(10,3) = 120 = A(6,3)): written that way it is the slip, not a credit.
      const traps = (node: GraphNode): RawMutation[] =>
        node.id === 'none' && order === 'ordered' && u.k >= 2
          ? chooseForms(u.reds + u.blacks, u.k).map(expr => ({
              id: 'order_ignored',
              nodeId: 'none',
              expr,
            }))
          : [];
      return {
        ...graph,
        template: 'urn_at_least_one',
        cards: AT_LEAST_COUNT_CARDS,
        // A count question: the dénombrement keys on every line step (A(6,3)…).
        countingKeys: true,
        vars: { t: total.value, b: favValue },
        mutate: distinctSlips(nodes, slips),
        traps,
      };
    }
    const resultBase = base.nodes.find(n => n.id === 'result')!;
    const resultValue = frac(
      favValue[0] * total.value[1],
      favValue[1] * total.value[0],
    );
    const pNone = fr(resultBase.value);
    const result: GraphNode = {
      ...resultBase,
      value: resultValue,
      forms: [
        `${fr(favValue)}/${fr(total.value)}`,
        fr(resultValue),
        `1-${pNone}`,
        `1-${none.value[0]}/${total.value[0]}`,
        `(${total.value[0]}-${none.value[0]})/${total.value[0]}`,
      ],
      inputs: ['fav', 'total'],
      shape: { kind: 'ratio', num: 'fav', den: 'total' },
    };
    const nodes = [...support, none, fav, result];
    const graph: Graph = { ...base, nodes };
    const mutate = (node: GraphNode): RawMutation[] => {
      if (node.id === 'total' || node.id === 'none') {
        return rawFor(graph, node);
      }
      if (node.id === 'fav') {
        return [
          {
            id: 'forgot_to_subtract',
            nodeId: 'fav',
            expr: String(none.value[0]),
          },
          ...(a && a[1] === 1
            ? [
                {
                  id: 'exactly_instead_of_at_least',
                  nodeId: 'fav',
                  expr: String(a[0]),
                },
              ]
            : []),
          { id: 'drop_division', nodeId: 'fav', expr: `${total.value[0]}` },
        ];
      }
      if (node.id === 'result') {
        return [
          { id: 'forgot_one_minus', nodeId: 'result', expr: pNone },
          ...(p
            ? [
                {
                  id: 'complement_of_wrong_event',
                  nodeId: 'result',
                  expr: `1-${fr(p)}`,
                },
              ]
            : []),
          ...(p
            ? [
                {
                  id: 'adds_wrong_cases',
                  nodeId: 'result',
                  expr: `${fr(p)}+${pNone}`,
                },
              ]
            : []),
          {
            id: 'swap_numerator_denominator',
            nodeId: 'result',
            expr: `${total.value[0]}/${favValue[0]}`,
          },
        ];
      }
      return [];
    };
    return {
      ...graph,
      template: 'urn_at_least_one',
      cards: ['total', 'fav', 'ratio'],
      vars: { t: total.value, b: favValue },
      mutate,
    };
  },
  call(cardKey, args) {
    const value = valueOf(args);
    // « Aucun garçon » and « au moins un garçon » on the question's own experiment.
    const any = { id: 'any_value', args: { value } };
    return cardKey === 'total'
      ? { fn: 'outcomeCount', args: {} }
      : cardKey === 'none'
      ? { fn: 'count', args: { event: { id: 'not', args: { event: any } } } }
      : cardKey === 'fav' && asksCount(args)
      ? { fn: 'count', args: { event: any } }
      : null;
  },
};

registerTemplate(exactly);
registerTemplate(atLeastOne);
