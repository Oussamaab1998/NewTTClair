/**
 * The figure the board draws beside a question (a probability tree), as the
 * lesson board draws it. Pure, zero AI, opt-in by data: an exercise and a
 * question without a `figure` get null everywhere.
 * - printed: the exercise's figure exactly as authored (an empty branch
 *   stays empty), for «التمرين» and the trip;
 * - a question's own figure (the tree he builds in 1.a, or the one of
 *   another question it shares: 1.b and 1.c draw 1.a's) replaces the
 *   exercise's on its step card and in «اللي لقيناه»;
 * - live: on the step card and in «اللي لقيناه», a branch that names a
 *   method-graph node shows his value once he has it (credited in this
 *   question, or carried from an earlier one: for a question's figure, only
 *   from the questions that share it) and a "?" until then; the step card's
 *   copy is compact and marks what the step he is on is about (a tree of
 *   three levels then writes values on those branches only);
 * - a small tree example (a case counted whole): the same picture with
 *   counts of people instead of probabilities.
 * Nothing here shows a value he has not earned: a "?" carries no value at
 * all. Each live figure has a signature that changes exactly when the
 * picture does (the conductor state is a new object after every act, so the
 * view is memoised on the signature, not on identity).
 */
import type { z } from 'zod';

import type { PreparedEntry } from '../ai/move/prepared';
import { treeCaseCounts, type CaseSpec } from '../ai/session/state';
import type { ComponentSpec, JsonObject } from '../components/contract';
import type { ProbabilityTreePropsSchema } from '../components/probability2/schemas';
import type { LoadedExercise } from '../content/loader';
import type { Figure, MethodFrameStep } from '../content/schema';
import { parseRat, ratToString } from '../engine/rationalFormat';
import type { QuestionCtx } from './conductor/conductor';
import type { ConductorState } from './conductor/types';
import { isTouring, planStep } from './tour/tour';

/** The tree's props as content writes them (defaults not applied yet). */
export type TreeProps = z.input<typeof ProbabilityTreePropsSchema>;
type Branch = TreeProps['branches'][number];
type Mid = NonNullable<Branch['children']>[number];
type Leaf = NonNullable<Mid['children']>[number];
/** Any branch, at any level, with what leaves its end. */
type Edge = Leaf & { children?: readonly Edge[] | undefined };
export type TreeCase = Extract<CaseSpec, { kind: 'tree' }>;

const TREE = 'ProbabilityTree';

/** A figure to draw, and the string the view is memoised on. */
export interface LiveFigure {
  spec: ComponentSpec;
  signature: string;
}

/** The authored props when the figure is a tree (the only figure the lesson can fill). */
function treeOf(spec: ComponentSpec): TreeProps | null {
  const p = spec.props as unknown as Partial<TreeProps>;
  return spec.component === TREE && Array.isArray(p.branches)
    ? (p as TreeProps)
    : null;
}

const specOf = (spec: ComponentSpec, props: TreeProps): ComponentSpec => ({
  ...spec,
  props: props as unknown as JsonObject,
});

/** Every branch, every level, in reading order. */
const edgesOf = (branches: readonly Edge[]): Edge[] =>
  branches.flatMap(b => [b, ...(b.children ? edgesOf(b.children) : [])]);

const GEO = 'GeometryCanvas';
/** Pack I: the solid is pinned the same way (SolidViewer, mockup A). */
const PINNED: readonly string[] = [GEO, 'SolidViewer'];

/**
 * A plane figure (pack G1, mockup A «Figure épinglée»): the question's (or
 * the exercise's) GeometryCanvas, pinned above the board as a folded strip
 * that a tap opens; a tap on a point or a segment then writes its name on
 * his line. Null for any other figure (a tree stays on the step card).
 */
export function pinnedFigure(
  loaded: LoadedExercise,
  questionId: string,
): ComponentSpec | null {
  const q = questionFigure(loaded, questionId);
  if (!q || !PINNED.includes(q.figure.spec.component)) {
    return null;
  }
  return {
    ...q.figure.spec,
    props: { ...q.figure.spec.props, folded: true, pick: true },
  };
}

/** The exercise figure exactly as authored (blank branches stay blank), or null. */
export function printedFigure(ctx: {
  loaded: LoadedExercise;
}): ComponentSpec | null {
  return ctx.loaded.exercise.figure?.spec ?? null;
}

/**
 * The figure of a question: its own (or the one it shares, with its own
 * marks) and the questions that draw that same figure; else the exercise's
 * figure (family null: any earlier question fills it). Null without either,
 * and for a reference the loader would refuse.
 */
export function questionFigure(
  loaded: LoadedExercise,
  questionId: string,
): { figure: Figure; family: string[] | null } | null {
  const parts = loaded.exercise.parts;
  const own = parts.find(p => p.id === questionId)?.figure;
  if (!own) {
    const ex = loaded.exercise.figure;
    return ex ? { figure: ex, family: null } : null;
  }
  const ownerId = 'sameAs' in own ? own.sameAs : questionId;
  const owner = parts.find(p => p.id === ownerId)?.figure;
  if (!owner || !('spec' in owner)) {
    return null;
  }
  const family = parts
    .filter(
      p =>
        p.id === ownerId ||
        (p.figure !== undefined &&
          'sameAs' in p.figure &&
          p.figure.sameAs === ownerId),
    )
    .map(p => p.id);
  return { figure: { spec: owner.spec, marks: own.marks }, family };
}

/**
 * His value of a node, as a rational string, or null: credited on this
 * question's graph (the engine's value of the node), else carried from an
 * earlier question (the value its record kept): any question for the
 * exercise's figure, only a question of the same figure for a question's
 * own (1.a's p(RR) is not 2.a's).
 */
function valueFinder(
  ctx: QuestionCtx,
  s: ConductorState,
  family: readonly string[] | null,
): (node: string) => string | null {
  const credited = new Set(s.session.credited.main ?? []);
  const nodes = ctx.pack.main?.graph.nodes ?? [];
  const carried = Object.entries(s.carried ?? {});
  const from = (key: string): boolean => {
    if (family === null) {
      return true;
    }
    const q = key.slice(0, key.lastIndexOf('/'));
    return q !== ctx.questionId && family.includes(q);
  };
  return node => {
    const own = credited.has(node) ? nodes.find(n => n.id === node) : undefined;
    if (own) {
      return ratToString(own.value);
    }
    for (const [key, c] of carried) {
      const v = key.endsWith(`/${node}`) && from(key) ? parseRat(c.value) : null;
      if (v) {
        return ratToString(v);
      }
    }
    return null;
  };
}

/** The plan-card key of the frame he is on (a pick or a script frame: its card's). */
function cardKeyOf(ctx: QuestionCtx, step: MethodFrameStep): string | null {
  const f = step.frame;
  if (f.type === 'lines') {
    return f.key;
  }
  if (f.type !== 'cards' && f.type !== 'repair') {
    return null;
  }
  const plan = planStep(ctx)?.frame;
  return plan?.type === 'plan'
    ? plan.cards.find(c => c.id === step.group)?.key ?? null
    : null;
}

/** The figure with his values filled in; a tree only (another figure is drawn as authored). */
function fill(
  figure: Figure,
  found: (node: string) => string | null,
  o: {
    kind: 'step' | 'found';
    cardKey: string | null;
    /** The nodes of the step's card (his lines there give them). */
    cardNodes: ReadonlySet<string>;
  },
): LiveFigure {
  const tree = treeOf(figure.spec);
  if (!tree) {
    return { spec: figure.spec, signature: `${o.kind}|as-authored` };
  }
  const edge = (e: Edge): Edge => {
    if (e.node === undefined) {
      return e;
    }
    const value = found(e.node);
    if (value !== null) {
      return { ...e, p: value, show: 'found' };
    }
    // A "?" holds no value at all, even one the content wrote on the branch.
    const hidden: Edge = { ...e, show: 'hidden' };
    delete hidden.p;
    return hidden;
  };
  const filled = (es: readonly Edge[]): Edge[] =>
    es.map(e =>
      e.children ? { ...edge(e), children: filled(e.children) } : edge(e),
    );
  const branches = filled(tree.branches as readonly Edge[]);
  const edges = edgesOf(branches);
  const ids = new Set(edges.map(e => e.id));
  const step = o.kind === 'step';
  // A mark the content mistyped is dropped: the picture never falls back for it.
  const mark =
    step && o.cardKey !== null
      ? (figure.marks[o.cardKey] ?? []).filter(id => ids.has(id))
      : [];
  // The "?" asked for: the branch of the card's own node; else, on a marked
  // branch, one of the card's nodes (a question's figure: a card that gives
  // two branches, 2.a's « après R »).
  const hidden = (e: Edge) => e.show === 'hidden' && e.node !== undefined;
  const ask = step
    ? (
        edges.find(e => hidden(e) && e.node === o.cardKey) ??
        edges.find(
          e => hidden(e) && mark.includes(e.id) && o.cardNodes.has(e.node!),
        )
      )?.id
    : undefined;
  const props: TreeProps = {
    ...tree,
    branches: branches as Branch[],
    mark,
    compact: step,
  };
  if (ask !== undefined) {
    props.ask = ask;
  } else {
    delete props.ask;
  }
  return {
    spec: specOf(figure.spec, props),
    signature: [
      o.kind,
      mark.join(','),
      ask ?? '',
      ...edges.map(e => `${e.id}:${e.show ?? 'given'}:${e.p ?? ''}`),
    ].join('|'),
  };
}

/** The nodes of the question's graph a plan card settles. */
const nodesOfCard = (ctx: QuestionCtx, cardKey: string | null): Set<string> =>
  new Set(
    cardKey === null
      ? []
      : (ctx.pack.main?.graph.nodes ?? [])
          .filter(n => n.planCard === cardKey)
          .map(n => n.id),
  );

/**
 * The compact figure of the step card: null without a figure, while the
 * trip is shown and once the question is done. A similar question shows its
 * own figure as authored (another tree, nothing filled: it is without help).
 */
export function stepFigure(
  ctx: QuestionCtx,
  s: ConductorState,
): LiveFigure | null {
  if (s.done || isTouring(ctx, s)) {
    return null;
  }
  const step = ctx.frames.get(s.route[s.at] ?? '');
  if (!step) {
    return null;
  }
  if (step.frame.type === 'similar') {
    const own = step.frame.slot.figure?.spec;
    if (!own) {
      return null;
    }
    const tree = treeOf(own);
    return {
      spec: tree ? specOf(own, { ...tree, compact: true }) : own,
      signature: `similar|${step.frame.slot.id}`,
    };
  }
  const q = questionFigure(ctx.loaded, ctx.questionId);
  // A plane figure is pinned above the board instead (pinnedFigure).
  if (!q || PINNED.includes(q.figure.spec.component)) {
    return null;
  }
  const cardKey = cardKeyOf(ctx, step);
  return fill(q.figure, valueFinder(ctx, s, q.family), {
    kind: 'step',
    cardKey,
    // The exercise's figure asks only the branch named by the card (as before).
    cardNodes:
      q.family === null ? new Set<string>() : nodesOfCard(ctx, cardKey),
  });
}

/**
 * The figure with everything he found so far, full size, nothing marked
 * («اللي لقيناه»; the trip may draw it too: the full tree, filled).
 */
export function foundFigure(
  ctx: QuestionCtx,
  s: ConductorState,
): LiveFigure | null {
  const q = questionFigure(ctx.loaded, ctx.questionId);
  return q
    ? fill(q.figure, valueFinder(ctx, s, q.family), {
        kind: 'found',
        cardKey: null,
        cardNodes: new Set(),
      })
    : null;
}

// ---------------------------------------------------------------------------
// A small tree example, counted whole.

const NOT_A = '\\overline{A}';
const NOT_F = '\\overline{F}';

/** The branches a quantity is about: a path, one branch, or the two ends of an event. */
const ABOUT: Readonly<Record<string, readonly string[]>> = {
  a: ['a'],
  not_a: ['na'],
  f_given_a: ['a.f'],
  nf_given_a: ['a.nf'],
  f_given_na: ['na.f'],
  nf_given_na: ['na.nf'],
  a_and_f: ['a', 'a.f'],
  a_and_nf: ['a', 'a.nf'],
  na_and_f: ['na', 'na.f'],
  na_and_nf: ['na', 'na.nf'],
  f: ['a.f', 'na.f'],
  not_f: ['a.nf', 'na.nf'],
  a_given_f: ['a', 'a.f'],
  na_given_f: ['na', 'na.f'],
  a_given_nf: ['a', 'a.nf'],
  na_given_nf: ['na', 'na.nf'],
};

/** The one shape whose asked end is not printed: he finds it as what is left of everyone in F. */
const foundByDifference = (spec: TreeCase): boolean =>
  spec.template === 'tree_other_path' && spec.node === 'na_and_f';

/** What a small tree case is, as one string (its views are memoised on it). */
export const treeCaseSignature = (spec: TreeCase): string =>
  `case|${spec.template}|${spec.node}|${spec.n}|${spec.a}|${spec.af}|${spec.naf}`;

export interface TreeCaseView {
  /** The ProbabilityTree props, counts mode. */
  props: TreeProps;
  /** The same as a spec the component host draws. */
  spec: ComponentSpec;
  /** Everyone in F, shown on its own line when the asked end is hidden; else null. */
  total: number | null;
  /** Every count the card shows (they become known numbers of the session). */
  visible: number[];
  /** What the view of this case is memoised on. */
  signature: string;
}

/** A small tree case as its card draws it; null for a case that is not a tree. */
export function treeCaseView(
  from: CaseSpec | Pick<PreparedEntry, 'spec'>,
): TreeCaseView | null {
  const spec = 'spec' in from ? from.spec : from;
  if (spec.kind !== 'tree') {
    return null;
  }
  const c = treeCaseCounts(spec);
  const rest = foundByDifference(spec);
  const props: TreeProps = {
    rootCount: c.n,
    mark: [...(ABOUT[spec.node] ?? [])],
    branches: [
      {
        id: 'a',
        latex: 'A',
        count: c.a,
        children: [
          { id: 'a.f', latex: 'F', count: c.af },
          { id: 'a.nf', latex: NOT_F, count: c.anf },
        ],
      },
      {
        id: 'na',
        latex: NOT_A,
        count: c.na,
        children: [
          {
            id: 'na.f',
            latex: 'F',
            count: c.naf,
            ...(rest && { countShow: 'hidden' as const }),
          },
          { id: 'na.nf', latex: NOT_F, count: c.nanf },
        ],
      },
    ],
    // The hidden end is the one "?" he is asked for.
    ...(rest && { ask: 'na.f' }),
  };
  return {
    props,
    spec: { component: TREE, props: props as unknown as JsonObject },
    total: rest ? c.f : null,
    visible: [c.n, c.a, c.na, c.af, c.anf, ...(rest ? [c.f] : [c.naf]), c.nanf],
    signature: treeCaseSignature(spec),
  };
}
