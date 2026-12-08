/**
 * The limit template `fn_limit_lines` (docs/LIM_RELATION_LINES_PLAN.md 3.1,
 * D109): a limit written in lim lines, judged by src/method/limitLine.ts.
 * Its arguments are a superset of `fn_limit`'s, so a question moves from one
 * to the other by its id and `at`.
 *
 * Cards: `rewrite` (lim lines down to a body with no forme indéterminée:
 * node `limit_form`, only when the engine finds a forme indéterminée at the
 * point; otherwise the card is the content's pick «pas de forme
 * indéterminée»), `limit` (the value: node `limit`, after the rewriting's
 * work), `interpret` (a pick).
 *
 * Every argument is checked by the engine when the graph is built, so a
 * content mistake throws (EngineError) and cannot reach a student: the
 * function reads, the limit is the engine's (`limitOf`; an unknown or
 * missing limit is refused), each rewritten goal is the function near the
 * point with no forme indéterminée, each known wrong rewriting differs near
 * the point, each value slip differs from the limit, each lemma has a limit
 * the engine knows and each of its slips differs from it.
 *
 * Domain code, like the function templates.
 */
import { constantPoint } from '../engine/constantPoint';
import { evaluateExtended } from '../engine/extendedReal';
import { parseExpression, type Node } from '../engine/expression';
import {
  checkLimit,
  limitOf,
  needsWork,
  sameNear,
  type LimitAt,
} from '../engine/limit';
import { EngineError, type Fraction } from '../engine/rational';
import type { Graph, GraphNode } from './graph';
import {
  limHead,
  limitAtOf,
  limitContent,
  renameLetter,
  substituteParam,
  usesLetter,
  wrapped,
  type LimitSpec,
  type ValueText,
} from './limitLine';
import { LINE_LETTERS } from './lineLetters';
import { lineLatex } from './lineChain';
import { substituteNames } from './lineSides';
import { registerTemplate, type Args, type Template } from './templates';

const SPEC = { reds: 0, blacks: 0, k: 0, j: 0 };
const NO_VALUE: Fraction = [0, 1];

// ---------------------------------------------------------------------------
// Arguments.

function str(args: Args, key: string): string {
  const v = args[key];
  if (typeof v !== 'string' || v.trim() === '') {
    throw new EngineError(`template argument ${key} must be an expression`);
  }
  return v;
}

function strs(args: Args, key: string): string[] {
  const v = args[key];
  if (v === undefined) {
    return [];
  }
  if (!Array.isArray(v) || !v.every(x => typeof x === 'string')) {
    throw new EngineError(`template argument ${key} must be expressions`);
  }
  return v as string[];
}

function pairs<K extends string>(
  args: Args,
  key: string,
  field: K,
): ({ id: string } & Record<K, string>)[] {
  const v = args[key];
  if (v === undefined) {
    return [];
  }
  if (
    !Array.isArray(v) ||
    !v.every(
      x =>
        x !== null &&
        typeof x === 'object' &&
        typeof (x as Record<string, unknown>)[field] === 'string' &&
        typeof (x as { id?: unknown }).id === 'string',
    )
  ) {
    throw new EngineError(
      `template argument ${key} must be {${field}, id} slips`,
    );
  }
  return v as ({ id: string } & Record<K, string>)[];
}

function numbers(args: Args, key: string): number[] {
  const v = args[key];
  if (v === undefined) {
    return [];
  }
  if (!Array.isArray(v) || !v.every(x => typeof x === 'number')) {
    throw new EngineError(`template argument ${key} must be numbers`);
  }
  return v as number[];
}

/** `at`: "+inf", "-inf", a number or a number as text; else fn_limit's `toward`. */
function pointOf(args: Args): LimitSpec['point'] {
  const v =
    args.at ?? (args.toward === '-inf' ? '-inf' : args.toward ?? '+inf');
  if (v === '+inf' || v === '-inf') {
    return v;
  }
  const n =
    typeof v === 'number'
      ? v
      : typeof v === 'string'
      ? constantPoint(v)?.value ?? NaN
      : NaN;
  if (!Number.isFinite(n)) {
    throw new EngineError(
      'template argument at must be "+inf", "-inf", a number or a constant ("pi/2")',
    );
  }
  return n;
}

/** The point as the board prints it when content writes it with π (`"pi/2"` → π/2). */
/** A point written with π or e is printed as written (π/2, e), never 1,5707… or 2,718… */
function pointNameOf(args: Args): string | undefined {
  const v = args.at;
  return typeof v === 'string' && /pi|\be\b/.test(v)
    ? constantPoint(v)?.text
    : undefined;
}

function sideOf(args: Args, point: LimitSpec['point']): LimitSpec['side'] {
  const v = args.side ?? 'both';
  if (v !== 'both' && v !== 'right' && v !== 'left') {
    throw new EngineError('template argument side must be both, right or left');
  }
  if (v !== 'both' && typeof point !== 'number') {
    throw new EngineError('a one-sided limit needs a finite point');
  }
  return v;
}

/** The limit as content writes it: `value` ("+inf", "-inf", "1/2") or fn_limit's `limit` [num, den]. */
function valueArg(args: Args): ValueText {
  if (typeof args.value === 'string' && args.value.trim() !== '') {
    return args.value.trim();
  }
  const l = args.limit;
  if (
    Array.isArray(l) &&
    l.length === 2 &&
    l.every(x => typeof x === 'number' && Number.isInteger(x)) &&
    (l[1] as number) > 0
  ) {
    return `${l[0] as number}/${l[1] as number}`;
  }
  throw new EngineError(
    'fn_limit_lines needs value ("+inf", "-inf", a number) or limit [num, den]',
  );
}

/** The printed function's name, read as its expression: `{ f: expr }`. */
function namesOf(args: Args, expr: string): Record<string, string> | undefined {
  const name = args.name;
  if (name === undefined) {
    return undefined;
  }
  if (typeof name !== 'string' || !/^[fghuvφψ]$/.test(name)) {
    throw new EngineError(
      'template argument name must be one letter: f, g, h, u, v, φ or ψ',
    );
  }
  return { [name]: expr };
}

function readsIn(
  expr: string,
  names: Record<string, string> | undefined,
  what: string,
): Node {
  const text = names ? substituteNames(expr, names) ?? '' : expr;
  const p = parseExpression(text, { variables: ['x'] });
  if (!p.ok) {
    throw new EngineError(`${what}: ${expr} does not read`);
  }
  return p.ast;
}

/** A value (`+inf`, `0`, `e`) as the limit engine checks it. */
function written(v: ValueText, what: string) {
  const x = limitContent.valueOf(v);
  const w = x ? limitContent.writtenOf(x) : null;
  if (!x || !w) {
    throw new EngineError(`${what}: ${v} is not a value`);
  }
  return { x, w };
}

const pointWords = (at: LimitAt): string =>
  `${String(at.point)}${at.side ?? ''}`;

// ---------------------------------------------------------------------------
// fn_limit_lines.

export const LIMIT_CARDS = ['rewrite', 'limit', 'interpret'] as const;

function limitNode(
  id: string,
  card: string,
  role: GraphNode['role'],
  limit: LimitSpec,
  label: string,
): GraphNode {
  return {
    id,
    planCard: card,
    role,
    unit: 'ratio',
    value: NO_VALUE,
    forms: [],
    bareOk: false,
    inputs: [],
    shape: { kind: 'product', of: [] },
    main: true,
    label,
    nameKey: `limitNode.${id}`,
    limit,
  };
}

/** The node label, as the exam writes it: lim_{x→+∞} f(x) (a sum in brackets). */
const labelOf = (
  spec: Pick<LimitSpec, 'point' | 'side' | 'pointName' | 'letter'>,
  body: string,
): string => lineLatex(`${limHead(spec)}${wrapped(body)}`);

// ---------------------------------------------------------------------------
// A parameter (pack B1, `line.param`): lim(x→4⁻) (mx − 8) = 4m − 8.

/** Values of a parameter when content gives none: away from 0 and ±1, both signs. */
const PARAM_VALUES = ['2', '3', '-3'] as const;

/** `param: { name: "m", values: [2, 3, -3] }`, or null. */
function paramArg(args: Args): { name: string; values: string[] } | null {
  const v = args.param;
  if (v === undefined) {
    return null;
  }
  const o = (v ?? {}) as Record<string, unknown>;
  const name = o.name;
  if (typeof name !== 'string' || name === 'x' || !LINE_LETTERS.includes(name)) {
    throw new EngineError(
      `template argument param.name must be one of the pad's letters but x (${LINE_LETTERS.join(' ')})`,
    );
  }
  const raw = o.values === undefined ? [...PARAM_VALUES] : o.values;
  if (
    !Array.isArray(raw) ||
    raw.length < 2 ||
    !raw.every(x => (typeof x === 'number' && Number.isFinite(x)) || typeof x === 'string')
  ) {
    throw new EngineError('template argument param.values must be two numbers or more');
  }
  const values = raw.map(x => String(x));
  for (const x of values) {
    const p = parseExpression(x, { variables: [] });
    if (!p.ok) {
      throw new EngineError(`template argument param.values: ${x} is not a number`);
    }
  }
  return { name, values };
}

/** Every text of the arguments with the parameter replaced by a value (the function's name kept). */
function argsAt(v: unknown, name: string, value: string, key = ''): unknown {
  if (typeof v === 'string') {
    return key === 'name' ? v : substituteParam(v, name, value);
  }
  if (Array.isArray(v)) {
    return v.map(x => argsAt(x, name, value));
  }
  if (v !== null && typeof v === 'object') {
    return Object.fromEntries(
      Object.entries(v).map(([k, x]) => [k, argsAt(x, name, value, k)]),
    );
  }
  return v;
}

/** `variable: "λ"`: the paper's letter under lim, when it is not x (pack B1). */
function variableArg(args: Args): string | null {
  const v = args.variable;
  if (v === undefined || v === 'x') {
    return null;
  }
  if (typeof v !== 'string' || !LINE_LETTERS.includes(v)) {
    throw new EngineError(
      `template argument variable must be one of the pad's letters (${LINE_LETTERS.join(' ')})`,
    );
  }
  if (paramArg(args)?.name === v) {
    throw new EngineError('template argument variable and param name the same letter');
  }
  return v;
}

/** Every text of the arguments with a letter renamed (the function's name kept). */
function argsRenamed(v: unknown, from: string, to: string, key = ''): unknown {
  if (typeof v === 'string') {
    return key === 'name' ? v : renameLetter(v, from, to);
  }
  if (Array.isArray(v)) {
    return v.map(x => argsRenamed(x, from, to));
  }
  if (v !== null && typeof v === 'object') {
    return Object.fromEntries(
      Object.entries(v).map(([k, x]) => [k, argsRenamed(x, from, to, k)]),
    );
  }
  return v;
}

function buildLimitLines(args: Args): Graph {
  const letter = variableArg(args);
  if (!letter) {
    return buildInX(args);
  }
  const rest: Args = Object.fromEntries(
    Object.entries(args).filter(([k]) => k !== 'variable'),
  );
  if (Object.values(rest).some(v => typeof v === 'string' && usesLetter(v, 'x'))) {
    throw new EngineError(`fn_limit_lines: a limit in ${letter} writes x`);
  }
  // The same limit in x, confirmed by the engine; printed in the letter.
  const inX = buildInX(argsRenamed(rest, letter, 'x') as Args);
  const expr = str(args, 'expr');
  const names = namesOf(args, expr);
  const name = names ? Object.keys(names)[0]! : undefined;
  const body =
    typeof args.body === 'string' && args.body.trim() !== ''
      ? args.body.trim()
      : name
      ? `${name}(${letter})`
      : expr;
  return {
    ...inX,
    nodes: inX.nodes.map(n => {
      const spec = n.limit!;
      const printed: LimitSpec = {
        ...spec,
        body,
        goals: strs(args, 'goals'),
        letter: { name: letter, spec },
      };
      return { ...n, limit: printed, label: labelOf(printed, body) };
    }),
  };
}

function buildInX(args: Args): Graph {
  const param = paramArg(args);
  if (!param) {
    return buildOne(args);
  }
  const rest: Args = Object.fromEntries(
    Object.entries(args).filter(([k]) => k !== 'param'),
  );
  // One graph per value, each confirmed by the limit engine.
  const cases = param.values.map(v => {
    try {
      return buildOne(argsAt(rest, param.name, v) as Args);
    } catch (e) {
      throw new EngineError(
        `fn_limit_lines at ${param.name} = ${v}: ${(e as Error).message}`,
      );
    }
  });
  const ids = (g: Graph) => g.nodes.map(n => n.id).join(',');
  if (cases.some(g => ids(g) !== ids(cases[0]!))) {
    throw new EngineError(
      `fn_limit_lines: the values of ${param.name} do not give the same steps (a forme indéterminée for some only): choose param.values`,
    );
  }
  const expr = str(args, 'expr');
  const names = namesOf(args, expr);
  const name = names ? Object.keys(names)[0]! : undefined;
  const body =
    typeof args.body === 'string' && args.body.trim() !== ''
      ? args.body.trim()
      : name
      ? `${name}(x)`
      : expr;
  const base = cases[0]!;
  return {
    ...base,
    nodes: base.nodes.map((n, i) => {
      const spec = n.limit!;
      const printed: LimitSpec = {
        ...spec,
        body,
        value: valueArg(args),
        goals: strs(args, 'goals'),
        param: {
          name: param.name,
          values: param.values,
          cases: cases.map(g => g.nodes[i]!.limit!),
        },
      };
      return { ...n, limit: printed, label: labelOf(spec, body) };
    }),
  };
}

function buildOne(args: Args): Graph {
  const expr = str(args, 'expr');
  const names = namesOf(args, expr);
  readsIn(expr, undefined, 'fn_limit_lines expr');
  const name = names ? Object.keys(names)[0]! : undefined;
  const body =
    typeof args.body === 'string' && args.body.trim() !== ''
      ? args.body.trim()
      : name
      ? `${name}(x)`
      : expr;
  const refAst = readsIn(body, names, 'fn_limit_lines body');
  const ref = names ? substituteNames(body, names)! : body;
  const point = pointOf(args);
  const pointName = pointNameOf(args);
  const side = sideOf(args, point);
  const at = limitAtOf({ point, side });
  const exclude = numbers(args, 'exclude');
  const near = exclude.length > 0 ? { exclude } : {};

  // The limit is the engine's: unknown or missing is refused.
  const limit = limitOf(refAst, at);
  if (limit.kind === 'unknown') {
    throw new EngineError(
      `fn_limit_lines: the engine cannot confirm the limit of ${body} at ${pointWords(
        at,
      )} (${limit.reason})`,
    );
  }
  if (limit.kind === 'none') {
    throw new EngineError(
      `fn_limit_lines: ${body} has no limit at ${pointWords(at)}`,
    );
  }
  const value = valueArg(args);
  if (
    checkLimit(refAst, at, written(value, 'fn_limit_lines value').w).verdict !==
    'yes'
  ) {
    throw new EngineError(
      `fn_limit_lines: the limit of ${body} at ${pointWords(
        at,
      )} is not ${value}`,
    );
  }
  const goals = strs(args, 'goals');
  for (const g of goals) {
    const ast = readsIn(g, names, 'fn_limit_lines goals');
    if (sameNear(ast, refAst, at, near).verdict !== 'same') {
      throw new EngineError(
        `fn_limit_lines: the goal ${g} is not ${body} near the point`,
      );
    }
    if (needsWork(ast, at)) {
      throw new EngineError(
        `fn_limit_lines: the goal ${g} still holds a forme indéterminée`,
      );
    }
  }
  const knownWrong = pairs(args, 'knownWrong', 'expr');
  for (const w of knownWrong) {
    const ast = readsIn(w.expr, names, 'fn_limit_lines knownWrong');
    if (sameNear(ast, refAst, at, near).verdict !== 'different') {
      throw new EngineError(
        `fn_limit_lines: the known wrong ${w.expr} is not wrong near the point`,
      );
    }
  }
  // fn_limit's value roads (`1/(1+1)`) are value slips here.
  const valueSlips = [
    ...pairs(args, 'valueSlips', 'value'),
    ...pairs(args, 'limitSlips', 'expr').map(x => ({
      value: x.expr,
      id: x.id,
    })),
  ];
  for (const s of valueSlips) {
    if (
      checkLimit(refAst, at, written(s.value, 'fn_limit_lines valueSlips').w)
        .verdict !== 'no'
    ) {
      throw new EngineError(
        `fn_limit_lines: the value slip ${s.value} is not wrong`,
      );
    }
  }
  // fn_limit's number lines of the value: each must be the limit.
  const limitValue = written(value, 'fn_limit_lines value').x;
  for (const f of strs(args, 'limitForms')) {
    const p = parseExpression(f, { variables: [] });
    const v = p.ok ? evaluateExtended(p.ast) : null;
    if (!v || !limitContent.sameValue(v, limitValue)) {
      throw new EngineError(`fn_limit_lines: the form ${f} is not ${value}`);
    }
  }
  const lemmasRaw = args.lemmas;
  if (lemmasRaw !== undefined && !Array.isArray(lemmasRaw)) {
    throw new EngineError('template argument lemmas must be a list');
  }
  const lemmas = ((lemmasRaw ?? []) as unknown[]).map((l, i) => {
    const o = (l ?? {}) as Record<string, unknown>;
    const lemmaExpr = str(o, 'expr');
    const ast = readsIn(lemmaExpr, names, `fn_limit_lines lemmas[${i}]`);
    const lim = limitOf(ast, at);
    if (lim.kind === 'unknown' || lim.kind === 'none') {
      throw new EngineError(
        `fn_limit_lines: the engine cannot confirm the limit of the lemma ${lemmaExpr}`,
      );
    }
    const slips = pairs(o, 'slips', 'value');
    for (const s of slips) {
      if (
        checkLimit(ast, at, written(s.value, 'fn_limit_lines lemma slip').w)
          .verdict !== 'no'
      ) {
        throw new EngineError(
          `fn_limit_lines: the lemma slip ${s.value} of ${lemmaExpr} is not wrong`,
        );
      }
    }
    return { expr: lemmaExpr, slips };
  });

  const work = needsWork(refAst, at);
  const common: Omit<LimitSpec, 'stage'> = {
    body,
    ref,
    ...(names && { names }),
    point,
    ...(pointName !== undefined && { pointName }),
    side,
    value,
    ...(args.given === true && { given: true }),
    needsWork: work,
    goals,
    knownWrong,
    valueSlips,
    lemmas,
    ...near,
  };
  const label = labelOf(common, body);
  const nodes: GraphNode[] = [];
  if (work) {
    nodes.push(
      limitNode(
        'limit_form',
        'rewrite',
        'part',
        { ...common, stage: 'rewrite' },
        label,
      ),
    );
  }
  nodes.push(
    limitNode(
      'limit',
      'limit',
      'result',
      {
        ...common,
        stage: 'value',
        ...(work && { workFrom: ['limit_form'] }),
      },
      label,
    ),
  );
  return {
    spec: SPEC,
    order: 'unordered',
    nodes,
    template: 'fn_limit_lines',
    cards: LIMIT_CARDS,
    domain: 'analysis',
    mutate: () => [],
  };
}

// ---------------------------------------------------------------------------

/** Built once per arguments: the graph is read on every act, and never changed. */
const CACHE = new Map<string, Graph>();

const fnLimitLines: Template = {
  id: 'fn_limit_lines',
  cardKeys: LIMIT_CARDS,
  build(args) {
    const key = JSON.stringify(args);
    let graph = CACHE.get(key);
    if (!graph) {
      const built = buildLimitLines(args);
      // The function's definition is printed in the statement: piece chips.
      // `hidden: true` (Pack 0 fix 0.9): f is only drawn (an annex curve),
      // its formula checks his lines but is never offered as chips.
      graph = {
        ...built,
        printed: args.hidden === true ? [] : [str(args, 'expr')],
      };
      CACHE.set(key, graph);
    }
    return graph;
  },
};

export const LIMIT_TEMPLATE_IDS = ['fn_limit_lines'] as const;

registerTemplate(fnLimitLines);
