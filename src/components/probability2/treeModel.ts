/**
 * Pure model of ProbabilityTree: the leaves and their paths, the expression
 * of a path (its visible values with a multiplication sign between them,
 * never a result), the spoken description of the picture, its finding and
 * what it reveals. The picture computes nothing: every value it writes is one
 * of its props. No React.
 */
import type { TFunction } from 'i18next';

import { frac, type Fraction } from '../../engine/rational';
import { parseRat } from '../../engine/rationalFormat';
import { pathTo } from '../../engine/tree';
import type { RevealRule } from '../reveals';
import { makeFinding, type FindingPayload } from './finding';
import {
  ProbabilityTreePropsSchema,
  engineTree,
  treeDepth,
  type ProbabilityTreeProps,
  type TreeEdgeProps,
  type TreeLeafProps,
} from './schemas';
import { countForm, parseTreeLabel, valueForm, valueParts } from './treeText';

const flat = (edges: readonly TreeEdgeProps[]): TreeLeafProps[] =>
  edges.flatMap(e => [e, ...(e.children ? flat(e.children) : [])]);
const ends = (edges: readonly TreeEdgeProps[]): string[] =>
  edges.flatMap(e => (e.children ? ends(e.children) : [e.id]));

/** Every branch in reading order: a branch, then the branches leaving its end (every level). */
export const allEdges = (p: ProbabilityTreeProps): TreeLeafProps[] =>
  flat(p.branches);

/** The ends of the paths, top to bottom. */
export const leafIds = (p: ProbabilityTreeProps): string[] => ends(p.branches);

/**
 * The name of a path: the labels along it (G, G, P read «GGP»; words are
 * kept apart by a space). Null when a label is not a plain letter or word
 * (a bar over it, or anything drawn as written), or the path does not exist.
 */
export function pathName(p: ProbabilityTreeProps, leaf: string): string | null {
  const path = pathOf(p, leaf);
  if (!path || path.length === 0) {
    return null;
  }
  const labels = path.map(e => parseTreeLabel(e.latex));
  if (labels.some(l => l.overline || !l.italic)) {
    return null;
  }
  const texts = labels.map(l => l.text);
  return texts.join(texts.every(t => t.length === 1) ? '' : ' ');
}

/** Does the tree write the name of every path at its end (absent: a tree of three levels does)? */
export const showsPathNames = (p: ProbabilityTreeProps): boolean =>
  p.pathNames ?? treeDepth(p.branches) > 2;

/** The branches from the root to the end of `id` (the engine walks the tree), or null. */
export function pathOf(
  p: ProbabilityTreeProps,
  id: string,
): TreeLeafProps[] | null {
  const ids = pathTo(engineTree(p.branches), id)?.map(b => b.id);
  if (!ids) {
    return null;
  }
  const byId = new Map(allEdges(p).map(e => [e.id, e]));
  return ids.flatMap(x => byId.get(x) ?? []);
}

/** Does the picture write the value of this branch (its count, in counts mode)? */
export function showsValue(e: TreeLeafProps, counts: boolean): boolean {
  const form = counts ? countForm(e, true) : valueForm(e, false);
  return form !== null && form.kind !== 'unknown';
}

/** Every branch of the path to this leaf shows its value. */
export function pathKnown(p: ProbabilityTreeProps, leaf: string): boolean {
  const counts = p.rootCount !== undefined;
  return pathOf(p, leaf)?.every(e => showsValue(e, counts)) ?? false;
}

/**
 * The path to a leaf as an expression: the values written on its branches
 * with a multiplication sign between them, never their product. Null when a
 * branch of the path shows no value, and in counts mode (counts are not
 * multiplied).
 */
export function pathLatex(
  p: ProbabilityTreeProps,
  leaf: string,
): string | null {
  if (p.rootCount !== undefined || !pathKnown(p, leaf)) {
    return null;
  }
  return (pathOf(p, leaf) ?? [])
    .map(e => {
      const v = valueParts(e.p ?? '');
      return v.kind === 'frac' ? `\\frac{${v.num}}{${v.den}}` : v.text;
    })
    .join(' \\times ');
}

/** What the student did with the tree: how many paths it has and how many are fully written. Never a product. */
export function treeFinding(
  p: ProbabilityTreeProps,
  route: readonly string[],
): FindingPayload {
  const leaves = leafIds(p);
  return makeFinding({
    findingId: 'tree.paths',
    numbers: {
      leaves: String(leaves.length),
      known: String(leaves.filter(id => pathKnown(p, id)).length),
    },
    route: route.slice(0, 12),
    how: 'found',
    correct: null,
  });
}

/** A label as it is said: the letter, or "not A" for an overline. */
export function spokenLabel(latex: string, t: TFunction): string {
  const l = parseTreeLabel(latex);
  return l.overline ? t('pv2.tree.not', { label: l.text }) : l.text;
}

/**
 * The whole picture in words, branch by branch in reading order: its value
 * as written, "unknown" for a "?", "empty" for a blank branch, and whether it
 * is the branch of the current step or the value asked for.
 */
export function describeTree(p: ProbabilityTreeProps, t: TFunction): string {
  const counts = p.rootCount !== undefined;
  const value = (e: TreeLeafProps): string => {
    const form = counts ? countForm(e, true) : valueForm(e, false);
    if (form === null) {
      return t('pv2.tree.blank');
    }
    if (form.kind === 'unknown') {
      return t('pv2.tree.unknown');
    }
    const text = form.kind === 'frac' ? `${form.num}/${form.den}` : form.text;
    return e.show === 'found' ? t('pv2.tree.found', { value: text }) : text;
  };
  const names = showsPathNames(p);
  // After a branch of the first level: its label; deeper: the labels of the way there.
  const sentence = (e: TreeEdgeProps, before: readonly TreeEdgeProps[]): string => {
    const name = names && !e.children ? pathName(p, e.id) : null;
    return [
      before.length > 0
        ? t('pv2.tree.branchAfter', {
            parent: before.map(x => spokenLabel(x.latex, t)).join(', '),
            label: spokenLabel(e.latex, t),
            value: value(e),
          })
        : t('pv2.tree.branch', {
            label: spokenLabel(e.latex, t),
            value: value(e),
          }),
      ...(name === null ? [] : [t('pv2.tree.pathName', { name })]),
      ...(p.mark.includes(e.id) ? [t('pv2.tree.marked')] : []),
      ...(p.ask === e.id ? [t('pv2.tree.asked')] : []),
    ].join(' ');
  };
  const walk = (
    edges: readonly TreeEdgeProps[],
    before: readonly TreeEdgeProps[],
  ): string[] =>
    edges.flatMap(e => [
      sentence(e, before),
      ...(e.children ? walk(e.children, [...before, e]) : []),
    ]);
  return [
    t('pv2.tree.title'),
    ...(p.rootCount === undefined
      ? []
      : [t('pv2.tree.root', { count: String(p.rootCount) })]),
    ...walk(p.branches, []),
  ].join(' ');
}

// ---------------------------------------------------------------------------
// Reveals

export const PROBABILITY_TREE_REVEALS: readonly RevealRule[] = [
  {
    value: 'branch_values',
    note: 'the tree writes the values passed in its props and shown as given or found (in counts mode: the count at the root and every shown count); a hidden or blank branch writes nothing, and no product or sum is ever computed on screen',
    by: 'props',
    minHint: 0,
    values: props => {
      const r = ProbabilityTreePropsSchema.safeParse(props);
      if (!r.success) {
        return [];
      }
      const counts = r.data.rootCount !== undefined;
      const out: Fraction[] = counts ? [frac(r.data.rootCount ?? 0)] : [];
      for (const e of allEdges(r.data)) {
        if (!showsValue(e, counts)) {
          continue;
        }
        const v = counts ? frac(e.count ?? 0) : parseRat(e.p ?? '');
        if (v) {
          out.push(v);
        }
      }
      return out;
    },
  },
];
