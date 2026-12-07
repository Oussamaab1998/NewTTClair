/**
 * Lines in whole-number letters, step by step (D126, piece 4; the small part
 * of C23): a question whose answers are formulas in n and m (« p(E) et p(F)
 * en fonction de n et m ») or chains of ⇔ on whole numbers (« E et F
 * indépendants ⇔ 2n = 3m », « 5k + 5 ≤ 30 ⇔ k ≤ 5 »). The letters and
 * their bounds are the question's (`letters`, src/method/intLetters.ts);
 * each step is one plan card:
 * - `kind: "line"`: a formula equal to `ref` at every point of the grid
 *   (exprLine.ts), with its known wrong lines; `goals` + `given` for a
 *   « Montrer que » whose form is printed;
 * - `kind: "equiv"`: a chain of ⇔ from `start` to one of `goals` (or, with
 *   `isolated`, until that letter stands alone against a number), each ⇔
 *   keeping the points where it holds (relationLine.ts).
 * Cards with no step are picks (the definition of independence, the list of
 * couples). The card keys are generic (`step1` … `step8`): the content's
 * own words name what each one does.
 *
 * Every argument is checked when the graph is built: a ref reads, each
 * known wrong line differs from it, each printed goal equals it, each ⇔ goal
 * has the start's solutions on the grid. A content mistake throws.
 */
import { EngineError, type Fraction } from '../engine/rational';
import { equalsRef, type ExprSpec } from './exprLine';
import type { Graph, GraphNode } from './graph';
import { readLetters, type IntLetter } from './intLetters';
import { lineLatex } from './lineChain';
import { IFF } from './lineSides';
import { relationContent, type EquivSpec } from './relationLine';
import { registerTemplate, type Args, type Template } from './templates';

const SPEC = { reds: 0, blacks: 0, k: 0, j: 0 };
const NO_VALUE: Fraction = [0, 1];

export const INT_LINE_CARDS = [
  'step1',
  'step2',
  'step3',
  'step4',
  'step5',
  'step6',
  'step7',
  'step8',
] as const;

const str = (o: Record<string, unknown>, key: string, what: string): string => {
  const v = o[key];
  if (typeof v !== 'string' || v.trim() === '') {
    throw new EngineError(`int_lines: ${what} needs ${key}`);
  }
  return v;
};

const strs = (o: Record<string, unknown>, key: string, what: string): string[] => {
  const v = o[key];
  if (v === undefined) {
    return [];
  }
  if (!Array.isArray(v) || !v.every(x => typeof x === 'string')) {
    throw new EngineError(`int_lines: ${what}: ${key} must be strings`);
  }
  return v as string[];
};

function slipsOf(
  o: Record<string, unknown>,
  what: string,
): { expr: string; id: string }[] {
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
    throw new EngineError(`int_lines: ${what}: knownWrong must be {expr, id}`);
  }
  return v as { expr: string; id: string }[];
}

function lineNode(
  o: Record<string, unknown>,
  card: string,
  letters: readonly IntLetter[],
): GraphNode {
  const what = `step ${card}`;
  const ref = str(o, 'ref', what);
  const goals = strs(o, 'goals', what);
  const spec: ExprSpec = {
    variable: 'n',
    letters,
    ref,
    goals,
    ...(o.given === true && { given: true }),
    knownWrong: slipsOf(o, what),
  };
  if (!equalsRef(spec, ref)) {
    throw new EngineError(`int_lines: ${what}: ${ref} does not read in ${letters.map(l => l.name).join(', ')}`);
  }
  for (const g of goals) {
    if (!equalsRef(spec, g)) {
      throw new EngineError(`int_lines: ${what}: the goal ${g} is not ${ref}`);
    }
  }
  for (const w of spec.knownWrong) {
    if (equalsRef(spec, w.expr)) {
      throw new EngineError(`int_lines: ${what}: the known wrong ${w.expr} is right`);
    }
  }
  return {
    id: `line_${card}`,
    planCard: card,
    role: 'part',
    unit: 'ratio',
    value: NO_VALUE,
    forms: [],
    bareOk: false,
    inputs: [],
    shape: { kind: 'product', of: [] },
    main: true,
    label: str(o, 'label', what),
    expr: spec,
  };
}

function equivNode(
  o: Record<string, unknown>,
  card: string,
  letters: readonly IntLetter[],
): GraphNode {
  const what = `step ${card}`;
  const start = str(o, 'start', what);
  const goals = strs(o, 'goals', what);
  const isolated = o.isolated;
  if (isolated !== undefined && !letters.some(l => l.name === isolated)) {
    throw new EngineError(`int_lines: ${what}: isolated is one of the letters`);
  }
  if (goals.length === 0 && isolated === undefined) {
    throw new EngineError(`int_lines: ${what} needs goals or isolated`);
  }
  const spec: EquivSpec = {
    kind: 'equiv',
    start,
    goals,
    on: { from: letters[0]!.min, to: Infinity, fromOpen: false, toOpen: true },
    letters,
    ...(isolated !== undefined && { isolated: isolated as IntLetter['name'] }),
  };
  const first = relationContent.chainOf(start, spec);
  for (const g of goals) {
    const v = relationContent.intLinks(
      [first, relationContent.chainOf(g, spec)],
      [IFF],
      letters,
    );
    if (v) {
      throw new EngineError(
        `int_lines: ${what}: the goal ${g} does not have the solutions of ${start} (${v.kind})`,
      );
    }
  }
  return {
    id: `equiv_${card}`,
    planCard: card,
    role: 'part',
    unit: 'ratio',
    value: NO_VALUE,
    forms: [],
    bareOk: false,
    inputs: [],
    shape: { kind: 'product', of: [] },
    main: true,
    label: typeof o.label === 'string' ? o.label : lineLatex(start),
    nameKey: 'relationNode.equiv',
    relation: spec,
  };
}

function build(args: Args): Graph {
  const letters = readLetters(args.letters, 'int_lines');
  const cards = args.cards;
  if (
    !Array.isArray(cards) ||
    cards.length === 0 ||
    !cards.every(c => (INT_LINE_CARDS as readonly unknown[]).includes(c)) ||
    new Set(cards).size !== cards.length
  ) {
    throw new EngineError(
      `int_lines: cards are distinct keys among ${INT_LINE_CARDS.join(', ')}, in route order`,
    );
  }
  const steps = args.steps;
  if (!Array.isArray(steps) || steps.length === 0) {
    throw new EngineError('int_lines needs steps');
  }
  const nodes: GraphNode[] = [];
  for (const raw of steps) {
    const o = (raw ?? {}) as Record<string, unknown>;
    const card = o.card;
    if (typeof card !== 'string' || !cards.includes(card)) {
      throw new EngineError('int_lines: each step names one of the cards');
    }
    if (nodes.some(n => n.planCard === card)) {
      throw new EngineError(`int_lines: the card ${card} has two steps`);
    }
    if (o.kind === 'line') {
      nodes.push(lineNode(o, card, letters));
    } else if (o.kind === 'equiv') {
      nodes.push(equivNode(o, card, letters));
    } else {
      throw new EngineError('int_lines: a step is of kind "line" or "equiv"');
    }
  }
  // The last step is the question's result.
  const last = nodes.reduce((a, b) =>
    cards.indexOf(b.planCard) > cards.indexOf(a.planCard) ? b : a,
  );
  last.role = 'result';
  return {
    spec: SPEC,
    order: 'unordered',
    nodes,
    template: 'int_lines',
    cards: cards as string[],
    mutate: () => [],
  };
}

const CACHE = new Map<string, Graph>();

const intLines: Template = {
  id: 'int_lines',
  cardKeys: INT_LINE_CARDS,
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

registerTemplate(intLines);
