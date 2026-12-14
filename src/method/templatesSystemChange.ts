/**
 * «On pose X = |x| et Y = y²» (pack B2.1, `line.capital_letters`,
 * docs/content/PACK_B2_PLAN.md (b) 2): a system that becomes a linear one
 * in capital unknowns. Template `sys_change`, cards:
 * - `pose` (a pick: which X and Y turn it into the known system);
 * - `solve`: the linear system in X, Y on the board (src/method/systemLine.ts);
 * - `back`: from X = 2, Y = 3 back to x and y: |x| = 2, y² = 3, then the set
 *   of couples. When every X = g(x, y) is linear the back step is a linear
 *   system in x, y; otherwise each g is in one unknown (|x|, y², √y,
 *   1/(x − 1)) and the solutions are every combination of the roots
 *   (src/method/systemBack.ts);
 * - `conclude` (a pick).
 *
 * Args: `capitals` (["X", "Y"]), `defs` (the expressions they stand for, in
 * the unknowns), `unknowns` (default x, y), `equations` (the system in the
 * capitals), `back` (the content's set line, «S={(2;sqrt(3));…}», checked
 * against the engine's solutions, and shown by «show me»). Every argument is
 * checked when the graph is built: a content mistake throws (EngineError).
 */
import { evaluateReal, parseExpression } from '../engine/expression';
import { readTupleSet } from '../engine/intervals';
import { solve } from '../engine/linearSystem';
import { EngineError, type Fraction } from '../engine/rational';
import { sameReal } from '../engine/separable';
import type { Graph, GraphNode } from './graph';
import { lineLatex } from './lineChain';
import { CAPITAL_LETTERS, STEP_LETTERS } from './lineLetters';
import { separableSolutions } from './systemBack';
import { systemContent, systemSolution, type SystemSpec } from './systemLine';
import { registerTemplate, type Args, type Template } from './templates';

const SPEC = { reds: 0, blacks: 0, k: 0, j: 0 };
const NO_VALUE: Fraction = [0, 1];

export const SYSTEM_CHANGE_CARDS = ['pose', 'solve', 'back', 'conclude'] as const;

function list(args: Args, key: string, test: (x: string) => boolean, what: string): string[] {
  const v = args[key];
  if (!Array.isArray(v) || v.length < 2 || v.length > 3 || !v.every(x => typeof x === 'string' && test(x))) {
    throw new EngineError(`sys_change: ${key} must be 2 or 3 ${what}`);
  }
  return v as string[];
}

const textOf = (q: Fraction): string => (q[1] === 1 ? String(q[0]) : `${q[0]}/${q[1]}`);

function lineNode(id: string, card: string, spec: SystemSpec, label: string): GraphNode {
  return {
    id,
    planCard: card,
    role: 'result',
    unit: 'ratio',
    value: NO_VALUE,
    forms: [],
    bareOk: false,
    inputs: [],
    shape: { kind: 'product', of: [] },
    main: true,
    label,
    nameKey: 'systemNode.system',
    system: spec,
  };
}

/** The content's set line, read as numbers (null: it does not read). */
function backTuples(text: string, n: number): number[][] | null {
  const t = text.replace(/\s+/g, '');
  if (!t.startsWith('S=')) {
    return null;
  }
  const read = readTupleSet(t.slice(2), n, s => {
    const p = parseExpression(s, { variables: [] });
    return p.ok ? p.ast : null;
  });
  return read ? read.map(tu => tu.map(x => evaluateReal(x))) : null;
}

function buildChange(args: Args): Graph {
  // The new unknowns: declared capitals (X, Y), or the paper's own small
  // letters (3s-discret-sys-4: the system in x, y, z, then x = u², y = v, z = 1/w).
  const capitals = list(args, 'capitals', x => STEP_LETTERS.includes(x), 'line letters or declared capitals');
  const defs = list(args, 'defs', x => x.trim() !== '', 'expressions');
  const unknowns =
    args.unknowns === undefined
      ? ['x', 'y']
      : list(args, 'unknowns', x => STEP_LETTERS.includes(x) && !CAPITAL_LETTERS.includes(x), 'small letters');
  if (defs.length !== capitals.length || new Set(capitals).size !== capitals.length) {
    throw new EngineError('sys_change: one def per capital, no capital twice');
  }
  if (capitals.some(c => unknowns.includes(c))) {
    throw new EngineError('sys_change: the new unknowns and the old ones share a letter');
  }
  const equations = args.equations;
  if (!Array.isArray(equations) || !equations.every(e => typeof e === 'string')) {
    throw new EngineError('sys_change: equations must be a list of equations in the capitals');
  }
  // The system in the capitals: one solution, computed.
  const top: SystemSpec = { unknowns: capitals, equations: equations as string[] };
  let sol;
  try {
    sol = systemSolution(top);
  } catch (e) {
    throw new EngineError(`sys_change: ${(e as Error).message}`);
  }
  if (sol.kind !== 'unique') {
    throw new EngineError('sys_change: the system in the capitals must have one solution');
  }
  const known: Record<string, string> = {};
  capitals.forEach((c, i) => {
    known[c] = textOf(sol.values[i]!);
  });
  const backEquations = defs.map((d, i) => `${d}=${known[capitals[i]!]}`);
  // Linear in the unknowns: a system again; otherwise one unknown per equation.
  const linear = backEquations.every(e => {
    const [l, r] = e.split('=');
    return systemContent.equationRow(l!, r!, unknowns) !== null;
  });
  const backText = typeof args.back === 'string' ? args.back : null;
  if (!backText) {
    throw new EngineError('sys_change: back must be the set line of the solutions');
  }
  const want = backTuples(backText, unknowns.length);
  if (!want) {
    throw new EngineError(`sys_change: back ${backText} does not read as a set of couples`);
  }
  const back: SystemSpec = {
    unknowns,
    equations: backEquations,
    known,
    reveal: backText.replace(/\s+/g, ''),
    ...(!linear && { separable: true }),
  };
  let got: number[][];
  try {
    if (linear) {
      const s = solve(systemContent.rowsOf(back).system);
      if (s.kind !== 'unique') {
        throw new EngineError('sys_change: the way back must have one solution');
      }
      got = [s.values.map(q => q[0] / q[1])];
    } else {
      got = separableSolutions(back).tuples;
    }
  } catch (e) {
    throw e instanceof EngineError ? e : new EngineError(`sys_change: ${(e as Error).message}`);
  }
  const same =
    got.length === want.length &&
    got.every(t => want.some(u => t.every((v, i) => sameReal(v, u[i]!)))) &&
    want.every(t => got.some(u => t.every((v, i) => sameReal(v, u[i]!))));
  if (!same) {
    throw new EngineError(`sys_change: back ${backText} is not the engine's solutions`);
  }
  const nodes = [
    lineNode('system', 'solve', top, (equations as string[]).map(lineLatex).join(' \\\\ ')),
    lineNode(
      'back',
      'back',
      back,
      capitals.map((c, i) => lineLatex(`${c}=${defs[i]}`)).join(' \\\\ '),
    ),
  ];
  return {
    spec: SPEC,
    order: 'unordered',
    nodes,
    template: 'sys_change',
    cards: SYSTEM_CHANGE_CARDS,
    domain: 'analysis',
    mutate: () => [],
  };
}

const CACHE = new Map<string, Graph>();

const template = (id: string, cardKeys: readonly string[], build: (a: Args) => Graph): Template => ({
  id,
  cardKeys,
  build(args) {
    const key = `${id}|${JSON.stringify(args)}`;
    let g = CACHE.get(key);
    if (!g) {
      g = build(args);
      CACHE.set(key, g);
    }
    return g;
  },
});

export const SYSTEM_CHANGE_TEMPLATE_IDS = ['sys_change'] as const;

registerTemplate(template('sys_change', SYSTEM_CHANGE_CARDS, buildChange));
