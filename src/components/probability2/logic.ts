/**
 * Pure model of GroupBoxes and ChoiceProduct: every number the views show,
 * computed by the engine from the props; the findings and the `reveals`
 * declarations. No React here (the guard and the tests import it).
 */
import {
  arrangements,
  choose,
  factorial,
} from '../../engine/combinatorics';
import {
  chooseLine,
  productLine,
  sumLine,
} from '../../engine/calcLines';
import {
  listBoxes,
  sliceCountsFor,
  type Box,
  type SliceCount,
} from '../../engine/grouping';
import { frac, type Fraction } from '../../engine/rational';
import { ballLabels } from '../probability/logic';
import type { BallColor } from '../../engine/probability';
import type { RevealRule } from '../reveals';
import {
  makeFinding,
  type FindingHow,
  type FindingPayload,
} from './finding';
import {
  ANY_GROUP,
  combineCounts,
  stagedFactors,
  stagedLines,
} from '../../engine/stagedCount';
import {
  ChoiceProductPropsSchema,
  GroupBoxesPropsSchema,
  poolSpecOf,
  resolvedBoxMode,
  stageSpecOf,
  type ChoiceProductProps,
  type GroupBoxesProps,
  type PoolProps,
} from './schemas';

const int = (n: number): Fraction => frac(n);

// ---------------------------------------------------------------------------
// GroupBoxes

export interface BoxesModel {
  n: number;
  k: number;
  /** C(n,k): the boxes. */
  boxes: number;
  /** k!: the orderings inside one box. */
  perBox: number;
  /** A(n,k): the ordered draws. */
  ordered: number;
  groupBy: GroupBoxesProps['groupBy'];
  mode: 'show_all' | 'one_box_expanded';
  /** Ball id -> label (R1, N2). */
  labels: Map<string, string>;
  /** The boxes in urn order (ball_set), else null. */
  list: Box[] | null;
  /**
   * The box shown first when boxes come one at a time: the first one with
   * balls of two colours (a box of three reds shows less), else the first.
   */
  start: number;
  /** Boxes per number of balls with the property (property), else null. */
  slices: SliceCount[] | null;
  /** The calculation, built by the engine. */
  calc: string[];
}

export function boxesModel(p: GroupBoxesProps): BoxesModel {
  const n = p.balls.length;
  const boxes = choose(n, p.k);
  const perBox = factorial(p.k);
  const ordered = arrangements(n, p.k);
  const property = p.groupBy === 'ball_set' ? null : p.groupBy.property.value;
  const slices =
    property === null ? null : sliceCountsFor(p.balls, 'simultaneous', p.k, property);
  const list = property === null ? listBoxes(p.balls, p.k) : null;
  const colour = new Map(p.balls.map(b => [b.id, b.color]));
  const mixed = list?.findIndex(b => new Set(b.ballIds.map(id => colour.get(id))).size > 1) ?? -1;
  return {
    n,
    k: p.k,
    boxes,
    perBox,
    ordered,
    groupBy: p.groupBy,
    mode: resolvedBoxMode(p),
    labels: ballLabels(p.balls, true),
    list,
    start: Math.max(mixed, 0),
    slices,
    calc:
      slices === null
        ? [productLine([boxes, perBox]), chooseLine(n, p.k)]
        : [sumLine(slices.map(s => s.count)), chooseLine(n, p.k)],
  };
}

export function boxesFinding(
  m: BoxesModel,
  route: readonly string[],
  how: FindingHow,
): FindingPayload {
  const numbers: Record<string, string> =
    m.slices === null
      ? {
          boxes: String(m.boxes),
          perBox: String(m.perBox),
          ordered: String(m.ordered),
        }
      : {
          total: String(m.boxes),
          ...Object.fromEntries(m.slices.map((s, i) => [`slice${i}`, String(s.count)])),
        };
  return makeFinding({
    findingId:
      m.slices === null ? 'groupboxes.orderings_per_box' : 'groupboxes.slices',
    numbers,
    route: route.slice(0, 12),
    how,
    correct: null,
    calc: m.calc,
  });
}

const parseBoxes = (props: Record<string, unknown>): BoxesModel | null => {
  const r = GroupBoxesPropsSchema.safeParse(props);
  return r.success ? boxesModel(r.data) : null;
};

export const GROUP_BOXES_REVEALS: readonly RevealRule[] = [
  {
    value: 'box_list',
    note: 'every box is listed, so the number of boxes can be counted on screen',
    by: 'props',
    minHint: 0,
    values: p => {
      const m = parseBoxes(p);
      return m && m.list !== null && m.mode === 'show_all' ? [int(m.boxes)] : [];
    },
  },
  {
    value: 'totals',
    note: 'the number of boxes, the orderings of a box and the ordered draws, written once a box is opened',
    by: 'state',
    lockedBy: () => false,
    minHint: 0,
    values: p => {
      const m = parseBoxes(p);
      return m && m.slices === null
        ? [int(m.boxes), int(m.perBox), int(m.ordered)]
        : [];
    },
  },
  {
    value: 'slice_counts',
    note: 'the number of boxes in each slice, and their total',
    by: 'props',
    minHint: 0,
    values: p => {
      const m = parseBoxes(p);
      return m && m.slices !== null
        ? [...m.slices.map(s => int(s.count)), int(m.boxes)]
        : [];
    },
  },
];

// ---------------------------------------------------------------------------
// ChoiceProduct

export interface Item {
  id: string;
  label: string;
  color?: BallColor;
}

export function combinations<T>(items: readonly T[], size: number): T[][] {
  const out: T[][] = [];
  const walk = (start: number, picked: T[]): void => {
    if (picked.length === size) {
      out.push(picked);
      return;
    }
    for (let i = start; i < items.length; i++) {
      walk(i + 1, [...picked, items[i]!]);
    }
  };
  walk(0, []);
  return out;
}

/** How the stages are drawn. */
export type ChoiceLayout =
  /** Two list stages: all chips, and rows x columns (or end to end). As before the n-stage change. */
  | 'grid'
  /** 2 to 4 stages, one header each; the student opens a stage to see its chips. */
  | 'rows'
  /** More than 4 stages: a compact strip of cells, one stage open below it. */
  | 'strip'
  /** One block over the places of the pool. */
  | 'block';

/** Stages drawn as headers past this many become a strip of cells. */
export const MAX_ROWS = 4;
/** In the strip, the picture has done its work after picks in this many stages. */
export const STRIP_GATE = 3;

export interface StageModel {
  title: ChoiceProductProps['stages'][number]['title'];
  /** The stage's short LTR name in the strip: its tag, or its number. */
  tag: string;
  kind: 'list' | 'pool' | 'block';
  /** List stage: the items the student picks from. Pool stage: the pool items it may take (its group, or all). */
  items: Item[];
  /** Pool stage: the indexes of `items` in the pool. */
  candidates: number[];
  /** Pick this many (1 for pool stages). */
  size: number;
  /** List stage: every way to pick them, in reading order (the chips). Pool stage: one item each. */
  options: Item[][];
  /** More than one item per option: a subset (a pair). */
  subset: boolean;
  /** The engine's factor: C(n,size), or what is left of the group. */
  count: number;
}

export interface PoolModel {
  items: Item[];
  /** Group label of each item. */
  groupOf: string[];
  groups: { label: string; count: number }[];
  repeat: boolean;
}

export interface BlockModel {
  /** The glued group. */
  group: string;
  /** Places (= pool items) and items in the block. */
  n: number;
  k: number;
  /** Where the block can start: n - k + 1. */
  places: number;
  /** k! and (n - k)!. */
  inside: number;
  others: number;
  /** The label of every other item's group, in pool order (they fill the free places). */
  otherLabels: string[];
}

export interface ChoiceModel {
  layout: ChoiceLayout;
  stages: StageModel[];
  /** The factors, in order (the block: places, inside, others). */
  counts: number[];
  product: number;
  sum: number;
  pool: PoolModel | null;
  block: BlockModel | null;
  /** Each pool stage's items cannot repeat: stages are picked in order. */
  inOrder: boolean;
  /** The engine's calculation in each picture (computed once). */
  calc: { and: string[]; or: string[] };
}

const poolItems = (pool: PoolProps): PoolModel => {
  const items: Item[] = [];
  const groupOf: string[] = [];
  for (const g of pool.groups) {
    for (let i = 1; i <= g.count; i++) {
      items.push({ id: `${g.label}${i}`, label: `${g.label}${i}` });
      groupOf.push(g.label);
    }
  }
  return {
    items,
    groupOf,
    groups: pool.groups.map(g => ({ label: g.label, count: g.count })),
    repeat: pool.repeat,
  };
};

function listItems(s: ChoiceProductProps['stages'][number]): Item[] {
  const labels = s.balls ? ballLabels(s.balls, true) : null;
  return s.balls
    ? s.balls.map(b => ({
        id: b.id,
        label: labels!.get(b.id) ?? b.id,
        ...(b.color !== undefined && { color: b.color }),
      }))
    : (s.labels ?? []).map(l => ({ id: l, label: l }));
}

export function choiceModel(p: ChoiceProductProps): ChoiceModel {
  const st = stagedFactors(p.stages.map(stageSpecOf), p.pool && poolSpecOf(p.pool));
  const pool = p.pool ? poolItems(p.pool) : null;
  const counts = st.factors.map(f => f.count);
  const stages = p.stages.map<StageModel>((s, i) => {
    const tag = s.tag ?? String(i + 1);
    if (s.from !== undefined && pool) {
      const candidates = pool.items.flatMap((_, j) =>
        s.from === ANY_GROUP || pool.groupOf[j] === s.from ? [j] : [],
      );
      const items = candidates.map(j => pool.items[j]!);
      return {
        title: s.title,
        tag,
        kind: 'pool',
        items,
        candidates,
        size: 1,
        options: items.map(it => [it]),
        subset: false,
        count: st.factors[i]!.count,
      };
    }
    if (s.block !== undefined && pool) {
      return {
        title: s.title,
        tag,
        kind: 'block',
        items: [],
        candidates: [],
        size: 1,
        options: [],
        subset: false,
        count: counts[0]!,
      };
    }
    const items = listItems(s);
    const size = s.size ?? 1;
    return {
      title: s.title,
      tag,
      kind: 'list',
      items,
      candidates: [],
      size,
      options: combinations(items, size),
      subset: size > 1,
      count: choose(items.length, size),
    };
  });
  const blockStage = st.shape === 'block' ? p.stages[0]!.block : undefined;
  const block: BlockModel | null =
    blockStage !== undefined && pool
      ? {
          group: blockStage,
          n: st.factors[0]!.n,
          k: st.factors[0]!.k,
          places: counts[0]!,
          inside: counts[1]!,
          others: counts[2]!,
          otherLabels: pool.groupOf.filter(g => g !== blockStage),
        }
      : null;
  const layout: ChoiceLayout =
    block !== null
      ? 'block'
      : st.shape === 'lists' && stages.length === 2
        ? 'grid'
        : stages.length > MAX_ROWS
          ? 'strip'
          : 'rows';
  return {
    layout,
    stages,
    counts,
    product: combineCounts('and', counts),
    sum: combineCounts('or', counts),
    pool,
    block,
    inOrder: pool !== null && !pool.repeat,
    calc: { and: stagedLines(st, 'and'), or: block ? [] : stagedLines(st, 'or') },
  };
}

/** The calculation of the student's picks: the count of each subset stage (or the block's orderings), then the product or the sum. */
export function choiceCalc(m: ChoiceModel, mode: 'and' | 'or'): string[] {
  return m.block || mode === 'and' ? m.calc.and : m.calc.or;
}

/**
 * Pool items each stage cannot take because an earlier stage has one (a
 * stage that repeats takes nothing away). An earlier stage with no pick yet
 * is shown as taking the last item it could: the count of what is left is
 * always the engine's factor.
 */
export function takenBefore(
  m: ChoiceModel,
  stage: number,
  picks: readonly (number | null)[],
): Set<number> {
  const taken = new Set<number>();
  if (!m.inOrder) {
    return taken;
  }
  for (let j = 0; j < stage; j++) {
    const pick = picks[j];
    const cands = m.stages[j]!.candidates;
    if (pick !== null && pick !== undefined && !taken.has(pick)) {
      taken.add(pick);
      continue;
    }
    for (let c = cands.length - 1; c >= 0; c--) {
      if (!taken.has(cands[c]!)) {
        taken.add(cands[c]!);
        break;
      }
    }
  }
  return taken;
}

/** The marks of `stageDots` (shapes, never colour alone). */
export const DOT_FREE = '\u25cf';
export const DOT_TAKEN = '\u25cb';
export const DOT_OUT = '\u00b7';

/** A pool stage at a glance: per group, ● an item it may take, ○ one an earlier stage took, · one outside its group. */
export function stageDots(
  m: ChoiceModel,
  stage: number,
  picks: readonly (number | null)[],
): string {
  const pool = m.pool;
  const s = m.stages[stage];
  if (!pool || !s || s.kind !== 'pool') {
    return '';
  }
  const taken = takenBefore(m, stage, picks);
  const allowed = new Set(s.candidates);
  const named = pool.groups.length > 1;
  let at = 0;
  return pool.groups
    .map(g => {
      let marks = '';
      for (let i = 0; i < g.count; i++, at++) {
        marks += !allowed.has(at) ? DOT_OUT : taken.has(at) ? DOT_TAKEN : DOT_FREE;
      }
      return named ? `${g.label} ${marks}` : marks;
    })
    .join('  ');
}

/** The first stage the student may open: in order without repetition, anyone otherwise. */
export function firstOpenable(m: ChoiceModel, picks: readonly (number | null)[]): number {
  if (!m.inOrder) {
    return m.stages.length - 1;
  }
  const i = picks.findIndex(x => x === null);
  return i === -1 ? m.stages.length - 1 : i;
}

/** The factors as the picture writes them before the total: `10 × 9 × 8`, `3 × 3 × … × 3`. */
export function factorText(counts: readonly number[], mode: 'and' | 'or'): string {
  const op = mode === 'and' ? ' \u00d7 ' : ' + ';
  const shown =
    counts.length <= MAX_ROWS
      ? counts.map(String)
      : [String(counts[0]), String(counts[1]), '\u2026', String(counts[counts.length - 1])];
  return shown.join(op);
}

export function choiceFinding(
  m: ChoiceModel,
  mode: 'and' | 'or',
  route: readonly string[],
  how: FindingHow,
): FindingPayload {
  if (m.block) {
    return makeFinding({
      findingId: 'choiceproduct.block',
      numbers: {
        places: String(m.block.places),
        inside: String(m.block.inside),
        others: String(m.block.others),
        total: String(m.product),
      },
      route: route.slice(0, 12),
      how,
      correct: null,
      calc: choiceCalc(m, 'and'),
    });
  }
  return makeFinding({
    findingId: `choiceproduct.${mode}`,
    numbers: {
      ...Object.fromEntries(m.counts.map((c, i) => [`stage${i + 1}`, String(c)])),
      total: String(mode === 'and' ? m.product : m.sum),
    },
    route: route.slice(0, 12),
    how,
    correct: null,
    calc: choiceCalc(m, mode),
  });
}

const parseChoice = (props: Record<string, unknown>): ChoiceModel | null => {
  const r = ChoiceProductPropsSchema.safeParse(props);
  return r.success ? choiceModel(r.data) : null;
};

export const CHOICE_PRODUCT_REVEALS: readonly RevealRule[] = [
  {
    value: 'stage_sizes',
    note: 'the options of each stage are listed or counted (a pool: its groups and what each stage may take; a block: the places and the two groups), so they can be read on screen',
    by: 'props',
    minHint: 0,
    values: p => {
      const m = parseChoice(p);
      if (!m) {
        return [];
      }
      if (m.block) {
        return [m.block.n, m.block.k, m.block.n - m.block.k].map(int);
      }
      const pool = m.pool ? [m.pool.items.length, ...m.pool.groups.map(g => g.count)] : [];
      return [...new Set([...m.counts, ...pool])].map(int);
    },
  },
  {
    value: 'total',
    note: 'the product (and the sum) of the counts, written once the student has picked in the stages; a block: its places, inside and others orderings and their product, written once it has slid to every place',
    by: 'state',
    lockedBy: () => false,
    minHint: 0,
    values: p => {
      const m = parseChoice(p);
      if (!m) {
        return [];
      }
      return m.block
        ? [m.block.places, m.block.inside, m.block.others, m.product].map(int)
        : [int(m.product), int(m.sum)];
    },
  },
];
