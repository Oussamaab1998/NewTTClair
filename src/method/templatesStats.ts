/**
 * Statistics templates (pack L: docs/content/PACK_L_PLAN.md (c)), on the
 * exercise's own table (`data`): the pairs (xᵢ ; yᵢ) with named groups and
 * the fitted line estimates use, a series with counts, or classes.
 *
 * - `st_two` (`tpl.stats_two`): up to three value steps (cards value,
 *   value2, value3, each with its rounded card approx, approx2, approx3 when
 *   the paper rounds), a mean point (card point), a fitted line (card line),
 *   up to three drawings on StatsDistribution (cards place1 … place3: the
 *   cloud, a mean point, the line by two taps).
 * - `st_one` (`tpl.stats_one`): the same value steps on one series (mean,
 *   V, σ, median, quartiles, an interpolation).
 *
 * Each value step names its quantity (`q`: `mean(x)`, `var(y)`, `cov`, `r`,
 * `a`, `b`, `fit(8)`, `slope(G1,G2)`, src/engine/stats.ts `statQuantity`):
 * the engine computes it; the content never writes it. Its pack slips
 * (−x̄² forgotten, σ = V, the product x̄ȳ forgotten, a = cov/V(y), b = ȳ + a x̄,
 * the root of r forgotten, the year for the rank) are added from the data
 * when their value differs. `calc: true` keeps only the rounded card (a
 * calculator value straight away, owner's question 4). `facts` are claims a
 * pick relies on («la corrélation est forte»), checked when the graph is
 * built; a false one refuses the exercise. `idea: false` and `conclude:
 * false` drop a pick card (a plan has 3 to 5 cards).
 */
import { EngineError, toNumber, type Fraction } from '../engine/rational';
import { ratToDecimal } from '../engine/rationalFormat';
import {
  correlationOf,
  fitAt,
  fitOf,
  leastSquares,
  lineThrough,
  meanPoint,
  roundHalfUp,
  statNumber,
  statQuantity,
  statsDataOf,
  type StatsData,
  type StatValue,
} from '../engine/stats';
import type { Grid, PlaceTarget } from '../engine/placement';
import { StatsDistributionPropsSchema } from '../components/stats/statsDistributionSchema';
import { equalsRef, type ExprSpec } from './exprLine';
import type { Graph, GraphNode, RawMutation } from './graph';
import { statsComponentProps, type PlaceBoard, type PlaceObject, type PlaceSpec, type StatsPlace } from './placeLine';
import { registerTemplate, type Args, type Template } from './templates';
import { exprNode, graphOf, valueNode } from './templatesFunction';

/** Every card a statistics question may have; a graph keeps the ones it uses, in this order. */
export const STATS_CARDS = [
  'idea',
  'value',
  'approx',
  'value2',
  'approx2',
  'value3',
  'approx3',
  'point',
  'line',
  'place1',
  'place2',
  'place3',
  'conclude',
] as const;

const SUFFIX = ['', '2', '3'] as const;

const isRecord = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === 'object' && !Array.isArray(v);
const text = (v: unknown, what: string): string => {
  if (typeof v !== 'string' || v.trim() === '') {
    throw new EngineError(`${what} must be a text`);
  }
  return v;
};
const texts = (v: unknown, what: string): string[] => {
  if (v === undefined) {
    return [];
  }
  if (!Array.isArray(v) || !v.every(x => typeof x === 'string')) {
    throw new EngineError(`${what} must be texts`);
  }
  return v as string[];
};
const unique = (xs: string[]): string[] => [...new Set(xs)];

function placesArg(v: unknown, what: string): number | undefined {
  if (v === undefined) {
    return undefined;
  }
  const p = isRecord(v) ? v.places : v;
  if (typeof p !== 'number' || !Number.isInteger(p) || p < 0 || p > 6) {
    throw new EngineError(`${what}: round is { places: 0 to 6 } (half up, as the paper)`);
  }
  return p;
}

function wrongsArg(v: unknown, what: string): { expr: string; id: string }[] {
  if (v === undefined) {
    return [];
  }
  if (!Array.isArray(v) || !v.every(x => isRecord(x) && typeof x.expr === 'string' && typeof x.id === 'string')) {
    throw new EngineError(`${what}: knownWrong must be [{ expr, id }]`);
  }
  return (v as { expr: string; id: string }[]).map(w => ({ expr: w.expr, id: w.id.replace(/^mut\./, '') }));
}

/** A fraction's writings: «58/3»; «7/2» and «3,5» when its decimal is short. */
function formsOf(v: StatValue): string[] {
  if (!v.rat) {
    return [v.exact];
  }
  const dec = ratToDecimal(v.rat, 4);
  return unique([v.exact, ...(dec === null ? [] : [dec.replace('−', '-')])]);
}

const ratText = (f: Fraction): string => {
  const [n, d] = f;
  return d === 1 ? String(n) : `${n}/${d}`;
};

// ---------------------------------------------------------------------------
// The pack's slips, from the data (src/content/methodMutations.stats.misconceptions.json).

function packSlips(d: StatsData, q: string, right: number): { expr: string; id: string; value: number }[] {
  const m = /^([a-z]+)(?:\(([^)]*)\))?$/i.exec(q.replace(/\s+/g, ''));
  if (!m) {
    return [];
  }
  const name = m[1]!.toLowerCase();
  const arg = m[2] ? `(${m[2]})` : '';
  const val = (x: string) => statQuantity(d, x);
  const out: { expr: string; id: string; value: number }[] = [];
  const add = (id: string, v: StatValue | { exact: string; value: number }) => out.push({ expr: v.exact, id, value: v.value });
  const n = val(`n${arg.startsWith('(x') || arg.startsWith('(y') ? '' : arg}`).value;
  if (name === 'var') {
    const sq = val(`sumsq${arg}`).value / n;
    add('st_var_no_mean', { exact: String(sq), value: sq });
    const mean = val(`mean${arg}`).value;
    add('st_var_mean_not_squared', { exact: String(sq - mean), value: sq - mean });
  } else if (name === 'sd') {
    add('st_sd_is_var', val(`var${arg}`));
  } else if (name === 'cov' && d.pairs) {
    const v = val(`sumxy${arg}`).value / d.pairs.x.length;
    add('st_cov_no_product', { exact: String(v), value: v });
  } else if (name === 'a' && d.pairs) {
    const v = toNumber(val('cov').rat!) / toNumber(val('var(y)').rat!);
    add('st_a_swap', { exact: String(v), value: v });
  } else if (name === 'b' && d.pairs) {
    const ls = leastSquares(d.pairs);
    const v = toNumber(val('mean(y)').rat!) + toNumber(ls.a) * toNumber(val('mean(x)').rat!);
    add('st_b_sign', { exact: String(v), value: v });
  } else if (name === 'r' && d.pairs) {
    const v = toNumber(val('cov').rat!) / (toNumber(val('var(x)').rat!) * toNumber(val('var(y)').rat!));
    add('st_r_no_root', { exact: String(v), value: v });
  }
  // Only a slip whose value differs from the right one and from the others.
  const kept: typeof out = [];
  for (const s of out) {
    if (Number.isFinite(s.value) && Math.abs(s.value - right) > 1e-9 && !kept.some(k => Math.abs(k.value - s.value) < 1e-9)) {
      kept.push(s);
    }
  }
  return kept;
}

// ---------------------------------------------------------------------------
// Value steps.

interface ValueStep {
  q?: unknown;
  label?: unknown;
  goals?: unknown;
  round?: unknown;
  calc?: unknown;
  given?: unknown;
  knownWrong?: unknown;
  approxSlips?: unknown;
  /** The paper's year for the rank of an estimate (2026 for rank 8): its value is the slip «the year for the rank». */
  year?: unknown;
}

function valueNodes(d: StatsData, s: ValueStep, k: number): { nodes: GraphNode[]; roads: RawMutation[] } {
  const what = `stats value ${k + 1}`;
  const q = text(s.q, `${what}: q`);
  const v = statQuantity(d, q);
  const label = typeof s.label === 'string' ? s.label : q;
  const places = placesArg(s.round, what);
  const sfx = SUFFIX[k]!;
  const pack = packSlips(d, q, v.value);
  if (s.year !== undefined) {
    const fitName = /^fit(exact)?\(/.exec(q)?.[0];
    if (!fitName) {
      throw new EngineError(`${what}: year is for an estimate fit(x)`);
    }
    const y = statQuantity(d, `${fitName}${String(statNumber(s.year, 'year')[0])})`);
    pack.push({ expr: y.exact, id: 'st_year_rank', value: y.value });
  }
  const nodes: GraphNode[] = [];
  const roads: RawMutation[] = [];
  if (s.calc !== true) {
    const goals = unique([...formsOf(v), ...texts(s.goals, `${what}: goals`)]);
    const spec: ExprSpec = {
      variable: 'x',
      exact: true,
      ref: v.exact,
      goals,
      goalNames: [],
      knownWrong: [...pack.map(p => ({ expr: p.expr, id: p.id })), ...wrongsArg(s.knownWrong, what)],
      ...(s.given === true && { given: true }),
      statsSlips: true,
    };
    for (const g of goals) {
      if (!equalsRef(spec, g)) {
        throw new EngineError(`${what}: the form ${g} is not ${label} (${v.exact})`);
      }
    }
    for (const w of spec.knownWrong) {
      if (equalsRef(spec, w.expr)) {
        throw new EngineError(`${what}: the known wrong ${w.expr} is not wrong`);
      }
    }
    nodes.push({ ...exprNode(`value${sfx}`, `value${sfx}`, 'result', spec, label), nameKey: 'valueNode.value' });
  }
  if (places !== undefined) {
    const r = roundHalfUp(v.value, places);
    if (!r) {
      throw new EngineError(`${what}: ${label} ≈ ${v.value} is too close to a half to round surely`);
    }
    const shown = ratToDecimal(r, places) ?? ratText(r);
    nodes.push({
      ...valueNode(`approx${sfx}`, `approx${sfx}`, r, unique([shown.replace('−', '-'), ratText(r)]), {
        bareOk: true,
        label: `${label} \\approx`,
      }),
      nameKey: 'valueNode.approx',
    });
    for (const p of pack) {
      const pr = roundHalfUp(p.value, places);
      if (pr && toNumber(pr) !== toNumber(r)) {
        roads.push({ id: p.id, nodeId: `approx${sfx}`, expr: ratText(pr) });
      }
    }
    for (const w of wrongsArg(s.approxSlips, what)) {
      roads.push({ id: w.id, nodeId: `approx${sfx}`, expr: w.expr });
    }
  } else if (s.calc === true) {
    throw new EngineError(`${what}: calc: true needs round (the calculator's rounded value)`);
  }
  return { nodes, roads };
}

// ---------------------------------------------------------------------------
// A mean point and a fitted line.

interface PointStep {
  name?: unknown;
  x?: unknown;
  y?: unknown;
  round?: unknown;
  knownWrong?: unknown;
}

function pointNode(d: StatsData, s: PointStep): GraphNode {
  const name = text(s.name, 'stats point: name');
  const x = statQuantity(d, text(s.x, 'stats point: x'));
  const y = statQuantity(d, text(s.y, 'stats point: y'));
  const places = placesArg(s.round, 'stats point');
  const ref = `${name}(${x.exact} ; ${y.exact})`;
  const spec: ExprSpec = {
    variable: 'x',
    exact: true,
    ref,
    goals: [ref],
    goalNames: [],
    knownWrong: wrongsArg(s.knownWrong, 'stats point'),
    stats: { kind: 'point', name, target: [x.exact, y.exact], ...(places !== undefined && { round: places }) },
  };
  if (!equalsRef(spec, ref)) {
    throw new EngineError(`stats point: ${ref} does not read`);
  }
  for (const w of spec.knownWrong) {
    if (equalsRef(spec, w.expr)) {
      throw new EngineError(`stats point: the known wrong ${w.expr} is not wrong`);
    }
  }
  return { ...exprNode('point', 'point', 'result', spec, name), nameKey: 'valueNode.value' };
}

interface LineStep {
  name?: unknown;
  kind?: unknown;
  groups?: unknown;
  round?: unknown;
  letters?: unknown;
  knownWrong?: unknown;
  /** A line of given slope through G (3ème: «y = 4x + b passe par G»). */
  slope?: unknown;
}

function lineNode(d: StatsData, s: LineStep): GraphNode {
  const what = 'stats line';
  if (!d.pairs) {
    throw new EngineError(`${what}: a fitted line needs the pairs (x ; y)`);
  }
  const kind = s.kind ?? 'ls';
  let fit;
  if (kind === 'ls') {
    fit = leastSquares(d.pairs);
  } else if (kind === 'mayer') {
    const g = texts(s.groups, `${what}: groups`);
    if (g.length !== 2) {
      throw new EngineError(`${what}: a Mayer line names its two groups`);
    }
    fit = lineThrough(meanPoint({ x: pick(d, g[0]!, 'x'), y: pick(d, g[0]!, 'y') }), meanPoint({ x: pick(d, g[1]!, 'x'), y: pick(d, g[1]!, 'y') }));
  } else if (kind === 'through') {
    const a = statNumber(s.slope, `${what}: slope`);
    fit = { a, b: statQuantity(d, `through(${ratText(a)})`).rat! };
  } else {
    throw new EngineError(`${what}: kind is ls, mayer or through`);
  }
  const places = placesArg(s.round, what);
  const letters = isRecord(s.letters) ? { x: text(s.letters.x, `${what}: letters.x`), y: text(s.letters.y, `${what}: letters.y`) } : undefined;
  const name = typeof s.name === 'string' ? s.name : 'D';
  const lx = letters?.x ?? 'x';
  const ly = letters?.y ?? 'y';
  const aT = ratText(fit.a);
  const bT = ratText(fit.b);
  const exactLine = `${ly} = (${aT})${lx} + (${bT})`;
  let altB: string | undefined;
  let ref = exactLine;
  if (places !== undefined) {
    const ra = roundHalfUp(toNumber(fit.a), places);
    const rb = roundHalfUp(toNumber(fit.b), places);
    if (!ra || !rb) {
      throw new EngineError(`${what}: a coefficient is too close to a half to round surely`);
    }
    ref = `${ly} = ${(ratToDecimal(ra, places) ?? ratText(ra)).replace('−', '-')}${lx} + (${(ratToDecimal(rb, places) ?? ratText(rb)).replace('−', '-')})`;
    if (kind === 'ls') {
      const [gx, gy] = meanPoint(d.pairs);
      const b2 = toNumber(gy) - toNumber(ra) * toNumber(gx);
      const rb2 = roundHalfUp(b2, places);
      if (rb2 && toNumber(rb2) !== toNumber(rb)) {
        altB = String(b2);
      }
    }
  }
  const spec: ExprSpec = {
    variable: 'x',
    exact: true,
    ref,
    goals: [ref],
    goalNames: [],
    knownWrong: wrongsArg(s.knownWrong, what),
    stats: {
      kind: 'line',
      name,
      target: [aT, bT],
      ...(places !== undefined && { round: places }),
      ...(letters && { letters }),
      ...(altB !== undefined && { altB }),
    },
  };
  for (const line of [exactLine, ref]) {
    if (!equalsRef(spec, line)) {
      throw new EngineError(`${what}: ${line} does not read as the line`);
    }
  }
  for (const w of spec.knownWrong) {
    if (equalsRef(spec, w.expr)) {
      throw new EngineError(`${what}: the known wrong ${w.expr} is not wrong`);
    }
  }
  return { ...exprNode('line', 'line', 'result', spec, name), nameKey: 'geoNode.equation' };
}

function pick(d: StatsData, group: string, axis: 'x' | 'y'): Fraction[] {
  const ranks = d.groups?.[group];
  if (!ranks || !d.pairs) {
    throw new EngineError(`stats: no group ${group}`);
  }
  return ranks.map(r => (axis === 'x' ? d.pairs!.x : d.pairs!.y)[r - 1]!);
}

// ---------------------------------------------------------------------------
// Drawings on StatsDistribution (cards place1 … place3).

interface PlaceStep {
  /** What he draws: `cloud`, a mean point (`G`, `G1`, `G2`), the line `D` (the data's fit). */
  draw?: unknown;
  /** What is already drawn: `cloud`, `G`, `G1`, `G2`, `D`. */
  shown?: unknown;
}

const POINT_DRAW = /^G[12]?$/;

function meanPointOf(d: StatsData, name: string): [Fraction, Fraction] {
  if (!d.pairs) {
    throw new EngineError('stats: a mean point needs the pairs');
  }
  if (name === 'G') {
    return meanPoint(d.pairs);
  }
  return meanPoint({ x: pick(d, name, 'x'), y: pick(d, name, 'y') });
}

function gridArg(v: unknown): Grid {
  if (!isRecord(v) || !Array.isArray(v.x) || !Array.isArray(v.y)) {
    throw new EngineError('stats: grid must be { x: [from, to], y: [from, to], stepX, stepY }');
  }
  const num = (n: unknown, w: string) => {
    if (typeof n !== 'number' || !Number.isFinite(n)) {
      throw new EngineError(`stats: grid ${w} must be a number`);
    }
    return n;
  };
  return {
    x: [num(v.x[0], 'x from'), num(v.x[1], 'x to')],
    y: [num(v.y[0], 'y from'), num(v.y[1], 'y to')],
    stepX: v.stepX === undefined ? 1 : num(v.stepX, 'stepX'),
    stepY: v.stepY === undefined ? 1 : num(v.stepY, 'stepY'),
  };
}

function placeNode(d: StatsData, args: Args, s: PlaceStep, k: number): GraphNode {
  const what = `stats drawing ${k + 1}`;
  if (!d.pairs) {
    throw new EngineError(`${what}: a cloud needs the pairs (x ; y)`);
  }
  const grid = gridArg(args.grid);
  const draw = text(s.draw, `${what}: draw`);
  const shown = texts(s.shown, `${what}: shown`);
  const pts = d.pairs.x.map((x, i) => ({ x: toNumber(x), y: toNumber(d.pairs!.y[i]!) }));
  for (const p of pts) {
    if (p.x < grid.x[0] || p.x > grid.x[1] || p.y < grid.y[0] || p.y > grid.y[1]) {
      throw new EngineError(`${what}: the point (${p.x} ; ${p.y}) is off the grid`);
    }
  }
  const fitLine = (): { a: number; b: number } => {
    const f = fitOf(d);
    return { a: toNumber(f.a), b: toNumber(f.b) };
  };
  const printed: StatsPlace['printed'] = {
    ...(shown.includes('cloud') && { cloud: pts }),
    marks: shown.filter(n => POINT_DRAW.test(n)).map(n => {
      const [x, y] = meanPointOf(d, n);
      return { label: n, x: toNumber(x), y: toNumber(y) };
    }),
    ...(shown.includes('D') && { line: { label: 'D', ...fitLine() } }),
  };
  let objects: PlaceObject[];
  let targets: PlaceTarget[] = [];
  let cloud: { x: number; y: number }[] | undefined;
  if (draw === 'cloud') {
    objects = [{ id: 'M', label: 'M', kind: 'point' }];
    cloud = pts;
  } else if (POINT_DRAW.test(draw)) {
    const [x, y] = meanPointOf(d, draw);
    objects = [{ id: draw, label: draw, kind: 'point' }];
    targets = [{ kind: 'point', id: draw, x: toNumber(x), y: toNumber(y) }];
  } else if (draw === 'D') {
    const f = fitLine();
    objects = [{ id: 'D', label: 'D', kind: 'line' }];
    targets = [{ kind: 'line', id: 'D', slope: f.a, through: { x: 0, y: f.b }, anchor: 'any' }];
  } else {
    throw new EngineError(`${what}: draw is cloud, G, G1, G2 or D`);
  }
  const stats: StatsPlace = {
    mode: 'scatter',
    draw: draw === 'cloud' ? 'cloud' : draw === 'D' ? 'line' : 'point',
    count: pts.length,
    printed,
    ...(typeof args.xLabel === 'string' && { xLabel: args.xLabel }),
    ...(typeof args.yLabel === 'string' && { yLabel: args.yLabel }),
  };
  const board: PlaceBoard = { grid, curves: [], lines: [], points: [], objects, stats };
  const props = StatsDistributionPropsSchema.safeParse(statsComponentProps(board));
  if (!props.success) {
    throw new EngineError(`${what}: the drawing does not fit StatsDistribution: ${props.error.issues[0]?.message ?? ''}`);
  }
  const spec: PlaceSpec = { board, targets, ...(cloud && { stats: { cloud, grid } }) };
  return {
    id: `place${k + 1}`,
    planCard: `place${k + 1}`,
    role: 'result',
    unit: 'ratio',
    value: [0, 1],
    forms: [],
    bareOk: false,
    inputs: [],
    shape: { kind: 'product', of: [] },
    main: true,
    label: objects.map(o => o.label).join(', '),
    nameKey: 'drawNode.place',
    place: spec,
  };
}

// ---------------------------------------------------------------------------
// Facts a pick relies on.

function checkFacts(d: StatsData, v: unknown): void {
  if (v === undefined) {
    return;
  }
  if (!Array.isArray(v)) {
    throw new EngineError('facts must be [{ kind, … }]');
  }
  for (const f of v as Record<string, unknown>[]) {
    const kind = f.kind;
    if (kind === 'strong' || kind === 'weak') {
      const r = correlationOf(pairsNamedOrAll(d, f.group));
      const strong = Math.abs(r) >= Math.sqrt(3) / 2;
      if (strong !== (kind === 'strong')) {
        throw new EngineError(`fact ${kind}: |r| = ${Math.abs(r).toFixed(4)}, the correlation is ${strong ? 'strong' : 'weak'} (√3/2 ≈ 0,866)`);
      }
    } else if (kind === 'on_line') {
      const name = text(f.point, 'fact on_line: point');
      const g = texts(f.groups, 'fact on_line: groups');
      if (g.length !== 2) {
        throw new EngineError('fact on_line: the line through two groups (groups: ["G1", "G2"])');
      }
      const line = lineThrough(meanPointOf(d, g[0]!), meanPointOf(d, g[1]!));
      const [x, y] = meanPointOf(d, name);
      if (toNumber(fitAt(line, x)) !== toNumber(y)) {
        throw new EngineError(`fact on_line: ${name} is not on (${g[0]}${g[1]})`);
      }
    } else if (kind === 'closer') {
      // Two series compared by |r|: the content's other data block.
      const other = statsDataOf(f.other);
      if (!(Math.abs(correlationOf(pairsNamedOrAll(other, undefined))) > Math.abs(correlationOf(pairsNamedOrAll(d, undefined))))) {
        throw new EngineError('fact closer: the other series is not closer to a line');
      }
    } else {
      throw new EngineError(`fact ${String(kind)}: kind is strong, weak, on_line or closer`);
    }
  }
}

function pairsNamedOrAll(d: StatsData, group: unknown) {
  if (!d.pairs) {
    throw new EngineError('stats: this fact needs the pairs');
  }
  return typeof group === 'string' ? { x: pick(d, group, 'x'), y: pick(d, group, 'y') } : d.pairs;
}

// ---------------------------------------------------------------------------

function buildStats(id: string, args: Args): Graph {
  const d = statsDataOf(args.data);
  const valueSteps: ValueStep[] = Array.isArray(args.values) ? (args.values as ValueStep[]) : [];
  const placeSteps: PlaceStep[] = Array.isArray(args.place) ? (args.place as PlaceStep[]) : [];
  if (valueSteps.length > 3 || placeSteps.length > 3) {
    throw new EngineError(`${id}: at most 3 value steps and 3 drawings`);
  }
  if (id === 'st_one' && (args.point !== undefined || args.line !== undefined || placeSteps.length > 0)) {
    throw new EngineError('st_one: value steps only (the drawings come with slice L2)');
  }
  const nodes: GraphNode[] = [];
  const roads: RawMutation[] = [];
  valueSteps.forEach((s, k) => {
    const v = valueNodes(d, s, k);
    nodes.push(...v.nodes);
    roads.push(...v.roads);
  });
  if (isRecord(args.point)) {
    nodes.push(pointNode(d, args.point as PointStep));
  }
  if (isRecord(args.line)) {
    nodes.push(lineNode(d, args.line as LineStep));
  }
  placeSteps.forEach((s, k) => nodes.push(placeNode(d, args, s, k)));
  if (nodes.length === 0) {
    throw new EngineError(`${id}: a value, point, line or drawing step is needed`);
  }
  checkFacts(d, args.facts);
  const used = new Set(nodes.map(n => n.planCard));
  // A plan has 3 to 5 cards: `idea: false` or `conclude: false` drops a pick
  // card when the steps are many (as trig_circle).
  const cards = STATS_CARDS.filter(c => (c === 'idea' ? args.idea !== false : c === 'conclude' ? args.conclude !== false : used.has(c)));
  if (cards.length > 5) {
    throw new EngineError(`${id}: more than 5 cards (${cards.join(', ')}): drop idea or conclude, or split the question`);
  }
  return { ...graphOf(id, cards, nodes, roads), printed: [] };
}

const CACHE = new Map<string, Graph>();

const template = (id: string): Template => ({
  id,
  cardKeys: STATS_CARDS,
  build(args) {
    const key = `${id}|${JSON.stringify(args)}`;
    let g = CACHE.get(key);
    if (!g) {
      g = buildStats(id, args);
      CACHE.set(key, g);
    }
    return g;
  },
});

export const STATS_TEMPLATE_IDS = ['st_two', 'st_one'] as const;
for (const id of STATS_TEMPLATE_IDS) {
  registerTemplate(template(id));
}
