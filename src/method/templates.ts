/**
 * The registry of graph templates (docs/METHOD_LESSON_PLAN.md, addendum C and
 * D): a template turns the arguments of a `method` block into the expected
 * solution graph and says which plan-card keys it has. Questions are DATA
 * that name a template; a new kind of question adds an entry HERE (domain
 * code), never a line of the reducer, the loader or the schema.
 */
import type { Rich } from '../content/schema';
import type { Experiment } from '../engine/calls';
import { EngineError, type Fraction } from '../engine/rational';
import { buildUrnGraph, type Graph, type Order } from './graph';

export interface GraphCtx {
  /** The question's urn counts (reds = balls of value 1, blacks = value 0, balls drawn), when it has one. */
  urn?: { reds: number; blacks: number; k: number };
  /**
   * The question's random experiment (its own, else the exercise's): the
   * draw (in order or at once), the balls by value, their ids. A template
   * reads what it needs from it when its arguments do not say.
   */
  experiment?: Experiment;
  /** Values of earlier questions' nodes (cross-question inputs). */
  inputs: Readonly<Record<string, Fraction>>;
}

export type Args = Readonly<Record<string, unknown>>;

export interface Template {
  id: string;
  /** The plan-card keys of the template, in route order. */
  cardKeys: readonly string[];
  build(args: Args, ctx: GraphCtx): Graph;
  /** The engine call whose value a card's main node has, for the procedure rows of the content. */
  call?(
    cardKey: string,
    args: Args,
    ctx: GraphCtx,
  ): { fn: string; args: unknown } | null;
}

const int = (args: Args, key: string, fallback?: number): number => {
  const v = args[key];
  if (typeof v === 'number' && Number.isInteger(v)) {
    return v;
  }
  if (fallback !== undefined) {
    return fallback;
  }
  throw new EngineError(`template argument ${key} must be an integer`);
};

const ownUrn = (args: Args): boolean =>
  ['reds', 'blacks', 'k'].every(k => typeof args[k] === 'number');

/**
 * The urn of a question: its own arguments, else the question's experiment
 * (`ctx.urn`). `value: 0` reads the event on the balls of value 0 (« au
 * moins un garçon » when the girls carry 1): the two colours change places.
 */
export function urnOf(
  args: Args,
  ctx: GraphCtx,
): { reds: number; blacks: number; k: number } {
  if (ownUrn(args)) {
    return {
      reds: int(args, 'reds'),
      blacks: int(args, 'blacks'),
      k: int(args, 'k'),
    };
  }
  if (!ctx.urn) {
    throw new EngineError(
      'this template needs the exercise urn or reds, blacks and k',
    );
  }
  const value = int(args, 'value', 1);
  if (value !== 0 && value !== 1) {
    throw new EngineError('value must be 0 or 1 (the colour the event counts)');
  }
  return value === 1
    ? ctx.urn
    : { reds: ctx.urn.blacks, blacks: ctx.urn.reds, k: ctx.urn.k };
}

/**
 * Drawn in order or not: the `order` argument, else the question's own
 * experiment (a bureau is drawn in order) when the urn is the question's;
 * a question with its own urn in its arguments is unordered unless it says.
 */
export function orderOf(args: Args, ctx: GraphCtx): Order {
  if (args.order === 'ordered' || args.order === 'unordered') {
    return args.order;
  }
  return !ownUrn(args) && ctx.experiment?.draw === 'ordered'
    ? 'ordered'
    : 'unordered';
}

/** The question asks a number (« combien de comités ») and not a probability: no ratio card. */
export const asksCount = (args: Args): boolean => args.ask === 'count';

const eventExactly = (j: number) => ({
  id: 'value_eq',
  args: { valueFn: { id: 'count_value', args: { value: 1 } }, value: j },
});

const URN_CARDS = ['total', 'fav', 'ratio'] as const;

/** "Exactly j red among the k drawn" (j = 0 is "no red"): the nodes are generic over j. */
const urnExactlyJ: Template = {
  id: 'urn_exactly_j',
  cardKeys: URN_CARDS,
  build(args, ctx) {
    const u = urnOf(args, ctx);
    const order: Order = args.order === 'ordered' ? 'ordered' : 'unordered';
    const g = buildUrnGraph({ ...u, j: int(args, 'j') }, order);
    return { ...g, template: 'urn_exactly_j', cards: URN_CARDS };
  },
  call(cardKey, args) {
    const event = eventExactly(int(args, 'j'));
    return cardKey === 'total'
      ? { fn: 'outcomeCount', args: {} }
      : cardKey === 'fav'
      ? { fn: 'count', args: { event } }
      : cardKey === 'ratio'
      ? { fn: 'probability', args: { event } }
      : null;
  },
};

const REGISTRY = new Map<string, Template>([[urnExactlyJ.id, urnExactlyJ]]);

/** Domain modules register their templates here (Question 2, Question 3). */
export function registerTemplate(t: Template): void {
  REGISTRY.set(t.id, t);
}
export const templateOf = (id: string): Template | undefined =>
  REGISTRY.get(id);
export const templateIds = (): string[] => [...REGISTRY.keys()];

/**
 * The graph of a content block. What a node counts is named here, once: the
 * content's `names` (the exercise's own words) win; a counting question's
 * other nodes get the counting words (`method.countNode.<id>`), so a line
 * of « combien de bureaux » is never named with the urn words of a
 * probability question (« الاحتمال », « التيراجات »).
 */
export function buildGraphFor(
  g: {
    template: string;
    args: Args;
    names?: Readonly<Record<string, Rich>> | undefined;
  },
  ctx: GraphCtx,
): Graph {
  const t = REGISTRY.get(g.template);
  if (!t) {
    throw new EngineError(`unknown graph template ${g.template}`);
  }
  const graph = t.build(g.args, ctx);
  const names = g.names;
  if (!graph.countingKeys && !names) {
    return graph;
  }
  return {
    ...graph,
    nodes: graph.nodes.map(n => {
      const name = names?.[n.id];
      return {
        ...n,
        ...(name !== undefined && { name }),
        ...(graph.countingKeys &&
          n.nameKey === undefined && { nameKey: `countNode.${n.id}` }),
      };
    }),
  };
}
