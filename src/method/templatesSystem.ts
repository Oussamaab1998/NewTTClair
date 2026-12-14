/**
 * System templates (pack B2, `line.system`, docs/content/PACK_B2_PLAN.md
 * (b) 1): `sys_solve`, a linear system of 2 or 3 equations solved on the
 * board, one equation per line (src/method/systemLine.ts), finished by its
 * solution set; or, with `equivalentTo`, «Montrer que (Σ) équivaut à …».
 *
 * Pack B2.1 (2026-12-12): `param` (a parameter m: one case `at`, or the
 * general case `except` the values where D(m) = 0, all of them checked) and
 * `cramer` (the named lines D, Dx, Dy, each checked against the engine's
 * determinant).
 *
 * Cards: `method` (a pick: substitution, élimination, Cramer), `solve` (the
 * lines), `conclude` (a pick: the interpretation, «deux droites
 * parallèles»). Cards with no node are picks.
 *
 * Every argument is checked by the engine when the graph is built, so a
 * content mistake throws (EngineError) and cannot reach a student: each
 * equation is linear in the unknowns with rational coefficients, the printed
 * equivalent system has the same solutions, and the content's own claim
 * (`expect`: the couple, «none», «infinite») is the engine's.
 */
import { det, rankOf, solve, type Row } from '../engine/linearSystem';
import { polynomialOf, rootsAreAll } from '../engine/systemParam';
import { EngineError, equals, type Fraction } from '../engine/rational';
import { exactValue } from '../engine/exactValue';
import { parseExpression } from '../engine/expression';
import type { Graph, GraphNode } from './graph';
import { lineLatex } from './lineChain';
import { STEP_LETTERS } from './lineLetters';
import {
  lettersOfSpec,
  systemContent,
  systemSolution,
  type SystemSpec,
} from './systemLine';
import { registerTemplate, type Args, type Template } from './templates';

const SPEC = { reds: 0, blacks: 0, k: 0, j: 0 };
const NO_VALUE: Fraction = [0, 1];

export const SYSTEM_CARDS = ['method', 'solve', 'conclude'] as const;

function strings(args: Args, key: string, required: boolean): string[] {
  const v = args[key];
  if (v === undefined && !required) {
    return [];
  }
  if (!Array.isArray(v) || v.length === 0 || !v.every(x => typeof x === 'string' && x.trim() !== '')) {
    throw new EngineError(`sys_solve: ${key} must be a list of equations`);
  }
  return v as string[];
}

function unknownsArg(args: Args): string[] {
  const v = args.unknowns ?? ['x', 'y'];
  if (!Array.isArray(v) || v.length < 2 || v.length > 3 || !v.every(x => typeof x === 'string')) {
    throw new EngineError('sys_solve: unknowns must be 2 or 3 letters');
  }
  const u = v as string[];
  for (const l of u) {
    // Pack B2: a system in declared capitals (X, Y) too.
    if (l !== 'x' && !STEP_LETTERS.includes(l)) {
      throw new EngineError(`sys_solve: the unknown ${l} is not a line letter`);
    }
  }
  if (new Set(u).size !== u.length) {
    throw new EngineError('sys_solve: the unknowns repeat');
  }
  return u;
}

function rowsOfEquations(
  eqs: readonly string[],
  unknowns: readonly string[],
  letters: readonly string[] = unknowns,
  fixed: Readonly<Record<string, Fraction>> = {},
): Row[] {
  return eqs.map(e => {
    const sides = e.split('=');
    if (sides.length !== 2) {
      throw new EngineError(`sys_solve: ${e} is not one equation`);
    }
    const row = systemContent.equationRow(sides[0]!, sides[1]!, unknowns, letters, fixed);
    if (!row) {
      throw new EngineError(`sys_solve: ${e} is not linear in ${unknowns.join(', ')}`);
    }
    return row;
  });
}

/** A number the content writes (`"-4/3"`, `2`): its exact value. */
function fractionArg(v: unknown, what: string): Fraction {
  const p =
    typeof v === 'number'
      ? parseExpression(String(v), { variables: [] })
      : typeof v === 'string'
      ? parseExpression(v, { variables: [] })
      : null;
  const q = p?.ok ? exactValue(p.ast) : null;
  if (!q) {
    throw new EngineError(`sys_solve: ${what} must be a rational number`);
  }
  return q;
}

/**
 * The parameter (pack B2.1): `param: { name: "m", at: "1" }` (one case: the
 * system at that value) or `param: { name: "m", except: ["1", "-1"] }` (the
 * general case: m is none of the values where D(m) = 0, and those are all
 * of them, checked on D(m) as a polynomial).
 */
function paramArg(
  args: Args,
  unknowns: readonly string[],
  equations: readonly string[],
): Pick<SystemSpec, 'known' | 'param'> {
  const v = args.param;
  if (v === undefined) {
    return {};
  }
  const o = (v ?? {}) as Record<string, unknown>;
  const name = o.name;
  if (typeof name !== 'string' || !STEP_LETTERS.includes(name) || unknowns.includes(name)) {
    throw new EngineError('sys_solve: param.name must be a line letter that is not an unknown');
  }
  if ((o.at === undefined) === (o.except === undefined)) {
    throw new EngineError('sys_solve: param takes one of at, except');
  }
  if (o.at !== undefined) {
    const q = fractionArg(o.at, 'param.at');
    return { known: { [name]: `${q[0]}/${q[1]}` } };
  }
  if (!Array.isArray(o.except)) {
    throw new EngineError('sys_solve: param.except must be a list of values');
  }
  const except = (o.except as unknown[]).map((x, i) => fractionArg(x, `param.except[${i}]`));
  if (equations.length !== unknowns.length) {
    throw new EngineError('sys_solve: a discussed parameter needs a square system');
  }
  const letters = [...unknowns, name];
  const D = polynomialOf(q => {
    try {
      return det(rowsOfEquations(equations, unknowns, letters, { [name]: q }).map(r => r.slice(0, -1)));
    } catch {
      return null;
    }
  });
  if (!D || D.length === 0) {
    throw new EngineError('sys_solve: D(m) is not a polynomial the engine reads, or it is 0');
  }
  const all = rootsAreAll(D, except);
  if (all !== true) {
    throw new EngineError(
      all === null
        ? 'sys_solve: the engine cannot confirm the values where D(m) = 0'
        : 'sys_solve: param.except is not exactly the values where D(m) = 0',
    );
  }
  return {
    param: { name, except: except.map(q => `${q[0]}/${q[1]}`) },
  };
}

/** The general case of a discussed parameter: `expect` holds entries in m, checked at each sample. */
function checkParamExpect(args: Args, spec: SystemSpec): void {
  const e = args.expect;
  if (e === undefined || !spec.param) {
    return;
  }
  const name = spec.param.name;
  if (!Array.isArray(e) || e.length !== spec.unknowns.length) {
    throw new EngineError('sys_solve: expect is a tuple of expressions in the parameter');
  }
  const nodes = (e as unknown[]).map(x => {
    const p = typeof x === 'string' ? parseExpression(x, { variables: [name] }) : null;
    if (!p?.ok) {
      throw new EngineError(`sys_solve: expect ${String(x)} does not read`);
    }
    return p.ast;
  });
  for (const inst of systemContent.rowsOf(spec).instances) {
    const sol = solve(inst.system);
    const ok =
      sol.kind === 'unique' &&
      nodes.every((n, i) => {
        const q = exactValue(n, inst.fixed);
        return q !== null && equals(q, sol.values[i]!);
      });
    if (!ok) {
      throw new EngineError(`sys_solve: expect ${JSON.stringify(e)} is not the solution for every m`);
    }
  }
}

/** The content's claim about the solutions, checked against the engine's. */
function checkExpect(args: Args, spec: SystemSpec): void {
  const e = args.expect;
  if (e === undefined) {
    return;
  }
  if (spec.param) {
    checkParamExpect(args, spec);
    return;
  }
  const sol = systemSolution(spec);
  if (e === 'none' || e === 'infinite') {
    const kind = e === 'none' ? 'none' : 'infinite';
    if (sol.kind !== kind) {
      throw new EngineError(`sys_solve: expect ${e}, the engine finds ${sol.kind}`);
    }
    return;
  }
  if (!Array.isArray(e) || e.length !== spec.unknowns.length) {
    throw new EngineError('sys_solve: expect is a tuple of values, "none" or "infinite"');
  }
  if (sol.kind !== 'unique') {
    throw new EngineError(`sys_solve: expect a couple, the engine finds ${sol.kind}`);
  }
  (e as unknown[]).forEach((v, i) => {
    const p = typeof v === 'string' ? parseExpression(v, { variables: [] }) : null;
    const q = p?.ok ? exactValue(p.ast) : null;
    if (!q || !equals(q, sol.values[i]!)) {
      throw new EngineError(`sys_solve: expect ${JSON.stringify(e)} is not the solution`);
    }
  });
}

/** Every instance of the spec reads (an Error of the judge becomes the content's EngineError). */
function instancesOrThrow(spec: SystemSpec) {
  try {
    return systemContent.rowsOf(spec).instances;
  } catch (e) {
    const m = /content equation does not read: (.*)$/.exec((e as Error).message);
    throw new EngineError(
      m
        ? `sys_solve: ${m[1]} is not linear in ${spec.unknowns.join(', ')}`
        : `sys_solve: ${(e as Error).message}`,
    );
  }
}

function buildSolve(args: Args): Graph {
  const unknowns = unknownsArg(args);
  const equations = strings(args, 'equations', true);
  if (equations.length > 3) {
    throw new EngineError('sys_solve: at most 3 equations');
  }
  const p = paramArg(args, unknowns, equations);
  const cramerLines = args.cramer === true;
  if (cramerLines && equations.length !== unknowns.length) {
    throw new EngineError('sys_solve: Cramer needs as many equations as unknowns');
  }
  if (cramerLines && unknowns.some(u => !/^[a-z]$/.test(u))) {
    throw new EngineError('sys_solve: Cramer names Dx, Dy: the unknowns are small letters');
  }
  const equivalentTo = strings(args, 'equivalentTo', false);
  const spec: SystemSpec = {
    unknowns,
    equations,
    ...(equivalentTo.length > 0 && { equivalentTo }),
    ...p,
    ...(cramerLines && { cramer: true }),
  };
  const letters = lettersOfSpec(spec);
  for (const inst of instancesOrThrow(spec)) {
    const rows = rowsOfEquations(equations, unknowns, letters, inst.fixed);
    if (equivalentTo.length > 0) {
      const goals = rowsOfEquations(equivalentTo, unknowns, letters, inst.fixed);
      const r = rankOf(rows);
      if (rankOf(goals) !== r || rankOf([...rows, ...goals]) !== r) {
        throw new EngineError('sys_solve: equivalentTo does not have the solutions of the system');
      }
    }
  }
  checkExpect(args, spec);
  const node: GraphNode = {
    id: 'system',
    planCard: 'solve',
    role: 'result',
    unit: 'ratio',
    value: NO_VALUE,
    forms: [],
    bareOk: false,
    inputs: [],
    shape: { kind: 'product', of: [] },
    main: true,
    label: equations.map(lineLatex).join(' \\\\ '),
    nameKey: 'systemNode.system',
    system: spec,
  };
  return {
    spec: SPEC,
    order: 'unordered',
    nodes: [node],
    template: 'sys_solve',
    cards: SYSTEM_CARDS,
    domain: 'analysis',
    mutate: () => [],
  };
}

/** Built once per arguments: the graph is read on every act, and never changed. */
const CACHE = new Map<string, Graph>();

const template = (
  id: string,
  cardKeys: readonly string[],
  build: (args: Args) => Graph,
): Template => ({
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

export const SYSTEM_TEMPLATE_IDS = ['sys_solve'] as const;

registerTemplate(template('sys_solve', SYSTEM_CARDS, buildSolve));
