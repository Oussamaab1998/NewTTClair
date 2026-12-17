/**
 * Statistics (pack L, `engine.stats`: docs/content/PACK_L_PLAN.md (b)).
 *
 * Every value is an exact fraction (the series of the programme are short:
 * at most a few dozen values, so the sums stay small integers over small
 * denominators). σ and r are exact reals, given as a text the safe parser
 * reads (`sqrt(35/12)`) with their float. Nothing here is generated: the
 * content gives the table, the engine computes.
 *
 * Conventions of the Tunisian programme (CNP manuals, the copies read in
 * plan (a)): V = (1/N)Σnᵢxᵢ² − x̄², cov(x, y) = (1/N)Σxᵢyᵢ − x̄ȳ,
 * r = cov/(σ(x)σ(y)), the least-squares line of y in x: a = cov/V(x),
 * b = ȳ − a x̄; Mayer: the line through the mean points of two groups.
 * Median by ranks; quartiles «the smallest value whose cumulative count
 * reaches 25 % (75 %) of N»; a class series by linear interpolation.
 */
import { add, compare, div, EngineError, equals, frac, mul, sub, toNumber, type Fraction } from './rational';
import { parseRat, ratToString } from './rationalFormat';

// ---------------------------------------------------------------------------
// Reading the content's numbers.

/** A number of a table as the content writes it: «12», «2,4», «-0.5», «58/3». */
export function statNumber(v: unknown, what = 'a value'): Fraction {
  if (typeof v === 'number' && Number.isFinite(v)) {
    const r = parseRat(String(v));
    if (r) {
      return r;
    }
  }
  if (typeof v === 'string') {
    const t = v.trim().replace(/\s+/g, '').replace(',', '.').replace('−', '-');
    const r = parseRat(t);
    if (r) {
      return r;
    }
  }
  throw new EngineError(`stats: ${what} must be a number («12», «2,4», «58/3»), not ${JSON.stringify(v)}`);
}

const sum = (xs: readonly Fraction[]): Fraction => xs.reduce((s, x) => add(s, x), frac(0));
const sq = (x: Fraction): Fraction => mul(x, x);

// ---------------------------------------------------------------------------
// One series: values with counts (a discrete series, or class centres).

export interface Series {
  values: Fraction[];
  /** Counts nᵢ (whole numbers), one per value; all 1 for a plain list. */
  counts: number[];
}

export function seriesOf(values: readonly unknown[], counts?: readonly unknown[]): Series {
  if (values.length === 0) {
    throw new EngineError('stats: a series needs values');
  }
  const vs = values.map((v, i) => statNumber(v, `value ${i + 1}`));
  const ns = (counts ?? values.map(() => 1)).map((c, i) => {
    if (typeof c !== 'number' || !Number.isInteger(c) || c < 0) {
      throw new EngineError(`stats: count ${i + 1} must be a whole number`);
    }
    return c;
  });
  if (ns.length !== vs.length) {
    throw new EngineError('stats: one count per value');
  }
  if (ns.reduce((a, b) => a + b, 0) === 0) {
    throw new EngineError('stats: the total count is 0');
  }
  return { values: vs, counts: ns };
}

export const totalOf = (s: Series): number => s.counts.reduce((a, b) => a + b, 0);

/** Σ nᵢxᵢ. */
export const weightedSum = (s: Series): Fraction => sum(s.values.map((v, i) => mul(v, frac(s.counts[i]!))));
/** Σ nᵢxᵢ². */
export const weightedSquares = (s: Series): Fraction => sum(s.values.map((v, i) => mul(sq(v), frac(s.counts[i]!))));

export const meanOf = (s: Series): Fraction => div(weightedSum(s), frac(totalOf(s)));
/** V = (1/N)Σnᵢxᵢ² − x̄². */
export const varianceOf = (s: Series): Fraction => sub(div(weightedSquares(s), frac(totalOf(s))), sq(meanOf(s)));

/** The values one by one in increasing order (each repeated by its count). */
function sortedOut(s: Series): Fraction[] {
  const pairs = s.values.map((v, i) => ({ v, n: s.counts[i]! })).sort((a, b) => compare(a.v, b.v));
  return pairs.flatMap(p => Array.from({ length: p.n }, () => p.v));
}

/** The value of rank k (1-based) of the ordered series. */
export function valueOfRank(s: Series, k: number): Fraction {
  const out = sortedOut(s);
  if (!Number.isInteger(k) || k < 1 || k > out.length) {
    throw new EngineError(`stats: no value of rank ${k}`);
  }
  return out[k - 1]!;
}

/** The median by ranks: rank (N + 1)/2, or the mean of the ranks N/2 and N/2 + 1. */
export function medianOf(s: Series): Fraction {
  const n = totalOf(s);
  return n % 2 === 1 ? valueOfRank(s, (n + 1) / 2) : div(add(valueOfRank(s, n / 2), valueOfRank(s, n / 2 + 1)), frac(2));
}

export type QuartileRule = 'cnp' | 'rank';

/**
 * Q1 (p = 1/4) or Q3 (p = 3/4). `cnp`: the smallest value whose cumulative
 * count reaches p·N (CNP manuals, 2ème and 3ème); `rank`: the value of rank
 * E(p·N) + 1 when p·N is not whole, else of rank p·N (the same value, written
 * the way some devoirs do).
 */
export function quartileOf(s: Series, p: Fraction, rule: QuartileRule = 'cnp'): Fraction {
  const n = totalOf(s);
  const target = mul(p, frac(n));
  if (rule === 'rank') {
    const t = toNumber(target);
    const k = Number.isInteger(t) ? t : Math.floor(t) + 1;
    return valueOfRank(s, k);
  }
  const pairs = s.values.map((v, i) => ({ v, n: s.counts[i]! })).sort((a, b) => compare(a.v, b.v));
  let c = 0;
  for (const q of pairs) {
    c += q.n;
    if (compare(frac(c), target) >= 0) {
      return q.v;
    }
  }
  return pairs[pairs.length - 1]!.v;
}

/** The values whose count is the largest (one for a unimodal series). */
export function modesOf(s: Series): Fraction[] {
  const max = Math.max(...s.counts);
  return s.values.filter((_, i) => s.counts[i] === max);
}

export const rangeOf = (s: Series): Fraction => {
  const present = s.values.filter((_, i) => s.counts[i]! > 0).sort(compare);
  return sub(present[present.length - 1]!, present[0]!);
};

/** Cumulative counts in increasing order of the values (ECC). */
export function cumulativeCounts(s: Series): number[] {
  const order = s.values.map((v, i) => ({ v, i })).sort((a, b) => compare(a.v, b.v));
  let c = 0;
  return order.map(o => (c += s.counts[o.i]!));
}

/** How many values lie in [lo ; hi] (both ends counted). */
export function countBetween(s: Series, lo: number, hi: number): number {
  return s.values.reduce((acc, v, i) => {
    const x = toNumber(v);
    return x >= lo - 1e-12 && x <= hi + 1e-12 ? acc + s.counts[i]! : acc;
  }, 0);
}

/** Whether the quartile rules of the classes (CNP, ranks) give the same Q1 and Q3. */
export function quartileRulesAgree(s: Series): boolean {
  return [frac(1, 4), frac(3, 4)].every(p => equals(quartileOf(s, p, 'cnp'), quartileOf(s, p, 'rank')));
}

/** How many values lie in [x̄ − kσ ; x̄ + kσ] (exact: (x − x̄)² ≤ k²V). */
export function bandCount(s: Series, k: Fraction): number {
  const m = meanOf(s);
  const lim = mul(mul(k, k), varianceOf(s));
  return s.values.reduce((acc, v, i) => (compare(mul(sub(v, m), sub(v, m)), lim) <= 0 ? acc + s.counts[i]! : acc), 0);
}

// ---------------------------------------------------------------------------
// A class series: bounds [a₀ ; a₁[, [a₁ ; a₂[ … and their counts.

export interface ClassSeries {
  bounds: Fraction[];
  counts: number[];
}

export function classesOf(bounds: readonly unknown[], counts: readonly unknown[]): ClassSeries {
  const b = bounds.map((v, i) => statNumber(v, `bound ${i + 1}`));
  if (b.length < 2 || b.length !== counts.length + 1) {
    throw new EngineError('stats: classes need k + 1 bounds for k counts');
  }
  for (let i = 1; i < b.length; i++) {
    if (compare(b[i]!, b[i - 1]!) <= 0) {
      throw new EngineError('stats: class bounds must increase');
    }
  }
  return { bounds: b, counts: seriesOf(counts.map(() => 0), counts).counts };
}

export const centresOf = (c: ClassSeries): Fraction[] =>
  c.counts.map((_, i) => div(add(c.bounds[i]!, c.bounds[i + 1]!), frac(2)));

/** The series of the class centres, each with its class's count. */
export const centreSeries = (c: ClassSeries): Series => ({ values: centresOf(c), counts: [...c.counts] });

/**
 * The value where the cumulative count reaches p·N, by linear interpolation
 * in its class (the same as reading the polygon of cumulative counts).
 */
export function interpolate(c: ClassSeries, p: Fraction): Fraction {
  const n = c.counts.reduce((a, b) => a + b, 0);
  const target = mul(p, frac(n));
  let below = 0;
  for (let i = 0; i < c.counts.length; i++) {
    const above = below + c.counts[i]!;
    if (compare(frac(above), target) >= 0 && c.counts[i]! > 0) {
      const lo = c.bounds[i]!;
      const width = sub(c.bounds[i + 1]!, lo);
      return add(lo, mul(width, div(sub(target, frac(below)), frac(c.counts[i]!))));
    }
    below = above;
  }
  return c.bounds[c.bounds.length - 1]!;
}

/** The height of each class's rectangle when a class of width `unit` has its count as height. */
export const histogramHeights = (c: ClassSeries, unit: Fraction): Fraction[] =>
  c.counts.map((n, i) => div(mul(frac(n), unit), sub(c.bounds[i + 1]!, c.bounds[i]!)));

/** The cumulative frequency F(x) (0 to 1) of a class series at x, by linear interpolation. */
export function cumulativeAt(c: ClassSeries, x: Fraction): Fraction {
  const n = c.counts.reduce((a, b) => a + b, 0);
  let below = 0;
  for (let i = 0; i < c.counts.length; i++) {
    const lo = c.bounds[i]!;
    const hi = c.bounds[i + 1]!;
    if (compare(x, lo) < 0) {
      return div(frac(below), frac(n));
    }
    if (compare(x, hi) <= 0) {
      return div(add(frac(below), mul(frac(c.counts[i]!), div(sub(x, lo), sub(hi, lo)))), frac(n));
    }
    below += c.counts[i]!;
  }
  return frac(1);
}

// ---------------------------------------------------------------------------
// Two series: the pairs (xᵢ ; yᵢ), ranks 1 … n.

export interface Pairs {
  x: Fraction[];
  y: Fraction[];
}

export function pairsOf(x: readonly unknown[], y: readonly unknown[]): Pairs {
  if (x.length !== y.length || x.length < 2) {
    throw new EngineError('stats: two series of the same length (at least 2) are needed');
  }
  return {
    x: x.map((v, i) => statNumber(v, `x ${i + 1}`)),
    y: y.map((v, i) => statNumber(v, `y ${i + 1}`)),
  };
}

export const plain = (xs: readonly Fraction[]): Series => ({ values: [...xs], counts: xs.map(() => 1) });

/** The pairs of the given ranks (1-based), all of them when none. */
export function groupOf(p: Pairs, ranks?: readonly number[]): Pairs {
  if (!ranks) {
    return p;
  }
  for (const r of ranks) {
    if (!Number.isInteger(r) || r < 1 || r > p.x.length) {
      throw new EngineError(`stats: no point of rank ${r}`);
    }
  }
  return { x: ranks.map(r => p.x[r - 1]!), y: ranks.map(r => p.y[r - 1]!) };
}

export const covarianceOf = (p: Pairs): Fraction => {
  const n = frac(p.x.length);
  const sxy = sum(p.x.map((x, i) => mul(x, p.y[i]!)));
  return sub(div(sxy, n), mul(meanOf(plain(p.x)), meanOf(plain(p.y))));
};

export interface Fit {
  a: Fraction;
  b: Fraction;
}

/** The least-squares line of y in x: a = cov/V(x), b = ȳ − a x̄. */
export function leastSquares(p: Pairs): Fit {
  const vx = varianceOf(plain(p.x));
  if (equals(vx, frac(0))) {
    throw new EngineError('stats: V(x) = 0, no regression line');
  }
  const a = div(covarianceOf(p), vx);
  return { a, b: sub(meanOf(plain(p.y)), mul(a, meanOf(plain(p.x)))) };
}

/** The line through two points (Mayer: the mean points of two groups). */
export function lineThrough(g1: readonly [Fraction, Fraction], g2: readonly [Fraction, Fraction]): Fit {
  const dx = sub(g2[0], g1[0]);
  if (equals(dx, frac(0))) {
    throw new EngineError('stats: the two points have the same x');
  }
  const a = div(sub(g2[1], g1[1]), dx);
  return { a, b: sub(g1[1], mul(a, g1[0])) };
}

export const meanPoint = (p: Pairs): [Fraction, Fraction] => [meanOf(plain(p.x)), meanOf(plain(p.y))];

export const fitAt = (f: Fit, x: Fraction): Fraction => add(mul(f.a, x), f.b);

/** r as a float (σ are roots). */
export function correlationOf(p: Pairs): number {
  const vx = toNumber(varianceOf(plain(p.x)));
  const vy = toNumber(varianceOf(plain(p.y)));
  if (vx <= 0 || vy <= 0) {
    throw new EngineError('stats: a constant series has no r');
  }
  return toNumber(covarianceOf(p)) / Math.sqrt(vx * vy);
}

// ---------------------------------------------------------------------------
// Rounding, as the paper asks («à 10⁻² près», half-up).

/** v rounded to `places` decimals, half away from zero, as a fraction; null when too close to a half to say. */
export function roundHalfUp(v: number, places: number): Fraction | null {
  const scale = 10 ** places;
  const s = Math.abs(v) * scale;
  if (Math.abs(s - Math.floor(s) - 0.5) < 1e-7) {
    return null;
  }
  return frac(Math.sign(v) * Math.round(s), scale);
}

// ---------------------------------------------------------------------------
// The quantities a step asks for, by name.

/** A value as an exact text the safe parser reads, and its float. */
export interface StatValue {
  exact: string;
  value: number;
  /** The fraction, when the value is one (not σ or r). */
  rat?: Fraction;
}

const ratValue = (f: Fraction): StatValue => ({ exact: ratToString(f), value: toNumber(f), rat: f });
const rootValue = (f: Fraction): StatValue => {
  // A perfect square of a fraction: give the fraction.
  const [n, d] = f;
  const sn = Math.round(Math.sqrt(n));
  const sd = Math.round(Math.sqrt(d));
  if (n >= 0 && sn * sn === n && sd * sd === d) {
    return ratValue(frac(sn, sd));
  }
  return { exact: `sqrt(${ratToString(f)})`, value: Math.sqrt(toNumber(f)) };
};

/** The data of a statistics block: a series with counts, classes, or pairs. */
export interface StatsData {
  /** One series (values, counts) or the classes (bounds, counts). */
  series?: Series;
  classes?: ClassSeries;
  pairs?: Pairs;
  /** Named groups of ranks (1-based): `{ G1: [1, 2, 3], G2: [4, 5, 6] }`. */
  groups?: Record<string, number[]>;
  /** The fitted line estimates use (`fit(8)`), rounded as the paper's line. */
  /** `through`: the line of the given slope through G (3ème). */
  fit?: { kind: 'ls' | 'mayer' | 'through'; round?: number; groups?: [string, string]; slope?: Fraction };
  /** Named series (`{ X: {values, counts}, Y: … }`; a two-way table gives X and Y, its marginals). */
  named?: Record<string, Series>;
  /** A two-way table: x values, y values, counts[j][i] for y_j and x_i. */
  table?: { x: Fraction[]; y: Fraction[]; counts: number[][] };
  /** The quartile rule the wording states (when the rules disagree it must state one). */
  rule?: QuartileRule;
}

/** The content's data block: `{ x, y, groups?, fit? }`, `{ values, counts? }` or `{ bounds, counts }`. */
export function statsDataOf(raw: unknown): StatsData {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new EngineError('stats: data must be { x, y } or { values, counts } or { bounds, counts }');
  }
  const o = raw as Record<string, unknown>;
  const out: StatsData = {};
  if (Array.isArray(o.x) || Array.isArray(o.y)) {
    if (!Array.isArray(o.x) || !Array.isArray(o.y)) {
      throw new EngineError('stats: data needs both x and y');
    }
    out.pairs = pairsOf(o.x, o.y);
  }
  if (Array.isArray(o.values)) {
    out.series = seriesOf(o.values, Array.isArray(o.counts) ? o.counts : undefined);
  }
  if (Array.isArray(o.bounds)) {
    if (!Array.isArray(o.counts)) {
      throw new EngineError('stats: classes need counts');
    }
    out.classes = classesOf(o.bounds, o.counts);
  }
  if (o.series !== undefined) {
    if (o.series === null || typeof o.series !== 'object' || Array.isArray(o.series)) {
      throw new EngineError('stats: series are named: { X: { values, counts }, Y: … }');
    }
    out.named = {};
    for (const [k, v] of Object.entries(o.series as Record<string, unknown>)) {
      const r = v as Record<string, unknown> | null;
      if (!r || !Array.isArray(r.values)) {
        throw new EngineError(`stats: series ${k} needs values`);
      }
      out.named[k] = seriesOf(r.values, Array.isArray(r.counts) ? r.counts : undefined);
    }
  }
  if (o.table !== undefined) {
    const t = o.table as Record<string, unknown> | null;
    if (!t || !Array.isArray(t.x) || !Array.isArray(t.y) || !Array.isArray(t.counts)) {
      throw new EngineError('stats: a two-way table is { x, y, counts } (counts[j][i] for y_j and x_i)');
    }
    const xs = t.x.map((v, i) => statNumber(v, `table x ${i + 1}`));
    const ys = t.y.map((v, i) => statNumber(v, `table y ${i + 1}`));
    const rows = t.counts as unknown[];
    if (rows.length !== ys.length || !rows.every(r => Array.isArray(r) && r.length === xs.length)) {
      throw new EngineError('stats: a two-way table has one row of counts per y, one count per x');
    }
    const counts = rows.map(r => seriesOf((r as unknown[]).map(() => 0), r as unknown[]).counts);
    out.table = { x: xs, y: ys, counts };
    out.named = {
      ...out.named,
      X: { values: xs, counts: xs.map((_, i) => counts.reduce((a, r) => a + r[i]!, 0)) },
      Y: { values: ys, counts: counts.map(r => r.reduce((a, b) => a + b, 0)) },
    };
  }
  if (o.rule !== undefined) {
    if (o.rule !== 'cnp' && o.rule !== 'rank') {
      throw new EngineError('stats: rule is "cnp" or "rank"');
    }
    out.rule = o.rule;
  }
  if (!out.pairs && !out.series && !out.classes && !out.named) {
    throw new EngineError('stats: data must be { x, y } or { values, counts } or { bounds, counts }');
  }
  if (o.groups !== undefined) {
    if (!out.pairs || o.groups === null || typeof o.groups !== 'object') {
      throw new EngineError('stats: groups are named ranks of the pairs: { G1: [1, 2, 3] }');
    }
    out.groups = {};
    for (const [k, v] of Object.entries(o.groups as Record<string, unknown>)) {
      if (!Array.isArray(v) || v.length === 0) {
        throw new EngineError(`stats: group ${k} must be a list of ranks`);
      }
      groupOf(out.pairs, v as number[]);
      out.groups[k] = v as number[];
    }
  }
  if (o.fit !== undefined) {
    const f = o.fit as Record<string, unknown>;
    if (!out.pairs || (f.kind !== 'ls' && f.kind !== 'mayer' && f.kind !== 'through')) {
      throw new EngineError('stats: fit must be { kind: "ls" | "mayer" | "through", round?, groups?, slope? } on pairs');
    }
    if (f.kind === 'through' && f.slope === undefined) {
      throw new EngineError('stats: a fit through G gives its slope: { kind: "through", slope: 4 }');
    }
    if (f.round !== undefined && (typeof f.round !== 'number' || !Number.isInteger(f.round) || f.round < 0 || f.round > 6)) {
      throw new EngineError('stats: fit.round is a number of decimals (0 to 6)');
    }
    const groups = f.groups as [string, string] | undefined;
    if (f.kind === 'mayer' && (!groups || groups.length !== 2 || !groups.every(g => out.groups?.[g]))) {
      throw new EngineError('stats: a Mayer fit names its two groups: groups: ["G1", "G2"]');
    }
    out.fit = {
      kind: f.kind,
      ...(typeof f.round === 'number' && { round: f.round }),
      ...(groups && { groups }),
      ...(f.kind === 'through' && { slope: statNumber(f.slope, 'fit.slope') }),
    };
  }
  return out;
}

/** The pairs of a group name, or all of them (`all`, or no name). */
function pairsNamed(d: StatsData, g: string | undefined): Pairs {
  if (!d.pairs) {
    throw new EngineError('stats: this quantity needs the pairs (x ; y)');
  }
  if (g === undefined || g === 'all') {
    return d.pairs;
  }
  const ranks = d.groups?.[g];
  if (!ranks) {
    throw new EngineError(`stats: no group ${g}`);
  }
  return groupOf(d.pairs, ranks);
}

/** The one series a quantity speaks of: x or y of the pairs, the series, or the class centres. */
function seriesNamed(d: StatsData, which: string | undefined, g?: string): Series {
  if (which !== undefined && d.named?.[which]) {
    return d.named[which];
  }
  if (which === 'x' || which === 'y') {
    const p = pairsNamed(d, g);
    return plain(which === 'x' ? p.x : p.y);
  }
  if (d.series) {
    return d.series;
  }
  if (d.classes) {
    return centreSeries(d.classes);
  }
  throw new EngineError('stats: this quantity needs a series');
}

/** The fit of the data (`fit`), exact or with its coefficients rounded as the paper's line. */
export function fitOf(d: StatsData, rounded = true): Fit {
  const f = d.fit;
  if (!f || !d.pairs) {
    throw new EngineError('stats: no fit given (data.fit)');
  }
  const throughG = (slope: Fraction): Fit => {
    const [gx, gy] = meanPoint(d.pairs!);
    return { a: slope, b: sub(gy, mul(slope, gx)) };
  };
  const exact =
    f.kind === 'ls'
      ? leastSquares(d.pairs)
      : f.kind === 'through'
        ? throughG(f.slope!)
        : lineThrough(meanPoint(pairsNamed(d, f.groups![0])), meanPoint(pairsNamed(d, f.groups![1])));
  if (!rounded || f.round === undefined) {
    return exact;
  }
  const a = roundHalfUp(toNumber(exact.a), f.round);
  const b = roundHalfUp(toNumber(exact.b), f.round);
  if (!a || !b) {
    throw new EngineError('stats: a coefficient of the fit is too close to a half to round surely');
  }
  return { a, b };
}

const QUANTITY = /^([a-z0-9']+)(?:\(([^()]*)\))?$/i;

/**
 * A quantity by name, computed from the data:
 * - one series: `n`, `mean`, `var`, `sd`, `median`, `q1`, `q3`, `iqr`,
 *   `range`, `sum`, `sumsq` (Σnᵢxᵢ²), `count(4,6)` (how many values in
 *   [4 ; 6]); of x or y of the pairs:
 *   `mean(x)`, `var(y)`, `sd(x)`, `sum(x)`, `sumsq(y)`, and of a group:
 *   `mean(x,G1)`;
 * - two series: `cov`, `r`, `a`, `b` (least squares of y in x), `sumxy`;
 *   `slope(G1,G2)`, `intercept(G1,G2)` (the line through the groups' mean
 *   points); `fit(8)`: the data's fit at x = 8 with its rounded coefficients;
 *   `fitexact(8)`; `through(4)`: b of the line of slope 4 through G;
 *   `residual(3)`: yᵢ − (a xᵢ + b) of rank 3 with the rounded fit;
 * - classes: `interp(1/2)`: the value where the cumulative count reaches
 *   half of N (`interp(1/4)`, `interp(3/4)`).
 */
export function statQuantity(d: StatsData, q: string): StatValue {
  const m = QUANTITY.exec(q.replace(/\s+/g, ''));
  if (!m) {
    throw new EngineError(`stats: «${q}» is not a quantity`);
  }
  const name = m[1]!.toLowerCase();
  const argList = m[2] === undefined || m[2] === '' ? [] : m[2].split(',');
  const [a0, a1] = argList;
  switch (name) {
    case 'n':
      return ratValue(frac(d.pairs && !d.series && !d.classes ? d.pairs.x.length : totalOf(seriesNamed(d, a0, a1))));
    case 'mean':
      return ratValue(meanOf(seriesNamed(d, a0, a1)));
    case 'sum':
      return ratValue(weightedSum(seriesNamed(d, a0, a1)));
    case 'sumsq':
      return ratValue(weightedSquares(seriesNamed(d, a0, a1)));
    case 'var':
      return ratValue(varianceOf(seriesNamed(d, a0, a1)));
    case 'sd':
      return rootValue(varianceOf(seriesNamed(d, a0, a1)));
    case 'median':
      return ratValue(d.classes && !d.series ? interpolate(d.classes, frac(1, 2)) : medianOf(seriesNamed(d, a0)));
    case 'q1':
    case 'q3': {
      const p = name === 'q1' ? frac(1, 4) : frac(3, 4);
      if (d.classes && !d.series && a0 === undefined) {
        return ratValue(interpolate(d.classes, p));
      }
      const s = seriesNamed(d, a0);
      if (!d.rule && !quartileRulesAgree(s)) {
        throw new EngineError('stats: the quartile rules disagree on this series: the wording must state its rule (data.rule "cnp" or "rank")');
      }
      return ratValue(quartileOf(s, p, d.rule ?? 'cnp'));
    }
    case 'iqr':
      return ratValue(sub(statRat(d, a0 === undefined ? 'q3' : `q3(${a0})`), statRat(d, a0 === undefined ? 'q1' : `q1(${a0})`)));
    case 'mode': {
      const m = modesOf(seriesNamed(d, a0));
      if (m.length !== 1) {
        throw new EngineError('stats: the series has more than one mode');
      }
      return ratValue(m[0]!);
    }
    case 'max':
    case 'min': {
      const s = seriesNamed(d, a0);
      const present = s.values.filter((_, i) => s.counts[i]! > 0).sort(compare);
      return ratValue(name === 'min' ? present[0]! : present[present.length - 1]!);
    }
    case 'pct': {
      // The percentage of the values in [lo ; hi]: pct(0,2) («au plus 2»).
      if (a0 === undefined || a1 === undefined) {
        throw new EngineError('stats: pct(lo,hi) names both ends');
      }
      const s = seriesNamed(d, argList[2]);
      const c = countBetween(s, toNumber(statNumber(a0, 'lo')), toNumber(statNumber(a1, 'hi')));
      return ratValue(div(frac(100 * c), frac(totalOf(s))));
    }
    case 'band':
    case 'bandpct': {
      // How many values (or what percent) lie in [x̄ − kσ ; x̄ + kσ]: band(1).
      const s = seriesNamed(d, a1);
      const c = bandCount(s, statNumber(a0 ?? '1', 'k'));
      return ratValue(name === 'band' ? frac(c) : div(frac(100 * c), frac(totalOf(s))));
    }
    case 'cdf': {
      // Classes: the cumulative frequency at x, in % (cdf(15) = 30).
      if (!d.classes || a0 === undefined) {
        throw new EngineError('stats: cdf(x) needs classes');
      }
      return ratValue(mul(frac(100), cumulativeAt(d.classes, statNumber(a0, 'x'))));
    }
    case 'cells': {
      // A two-way table: the count of the cells with x in [x1 ; x2] and y in [y1 ; y2].
      const t = d.table;
      if (!t || argList.length !== 4) {
        throw new EngineError('stats: cells(x1,x2,y1,y2) needs a two-way table');
      }
      const [x1, x2, y1, y2] = argList.map((v, i) => toNumber(statNumber(v, `cells ${i + 1}`)));
      const inside = (v: Fraction, lo: number, hi: number) => toNumber(v) >= lo! - 1e-12 && toNumber(v) <= hi! + 1e-12;
      let c = 0;
      t.y.forEach((y, j) => t.x.forEach((x, i) => (inside(x, x1!, x2!) && inside(y, y1!, y2!) ? (c += t.counts[j]![i]!) : 0)));
      return ratValue(frac(c));
    }
    case 'range':
      return ratValue(rangeOf(seriesNamed(d, a0)));
    case 'count': {
      // How many values lie in [lo ; hi] (a margin read on a table): count(4,6).
      if (a0 === undefined || a1 === undefined) {
        throw new EngineError('stats: count(lo,hi) names both ends');
      }
      return ratValue(frac(countBetween(seriesNamed(d, argList[2]), toNumber(statNumber(a0, 'lo')), toNumber(statNumber(a1, 'hi')))));
    }
    case 'interp': {
      if (!d.classes || a0 === undefined) {
        throw new EngineError('stats: interp(p) needs classes');
      }
      return ratValue(interpolate(d.classes, statNumber(a0, 'p')));
    }
    case 'sumxy': {
      const p = pairsNamed(d, a0);
      return ratValue(sum(p.x.map((x, i) => mul(x, p.y[i]!))));
    }
    case 'cov':
      return ratValue(covarianceOf(pairsNamed(d, a0)));
    case 'r': {
      const p = pairsNamed(d, a0);
      const c = covarianceOf(p);
      const vx = varianceOf(plain(p.x));
      const vy = varianceOf(plain(p.y));
      return { exact: `(${ratToString(c)})/sqrt((${ratToString(vx)})*(${ratToString(vy)}))`, value: correlationOf(p) };
    }
    case 'a':
      return ratValue(leastSquares(pairsNamed(d, a0)).a);
    case 'b':
      return ratValue(leastSquares(pairsNamed(d, a0)).b);
    case 'slope':
    case 'intercept': {
      if (a0 === undefined || a1 === undefined) {
        throw new EngineError(`stats: ${name}(G1,G2) names two groups`);
      }
      const f = lineThrough(meanPoint(pairsNamed(d, a0)), meanPoint(pairsNamed(d, a1)));
      return ratValue(name === 'slope' ? f.a : f.b);
    }
    case 'fit':
    case 'fitexact': {
      if (a0 === undefined) {
        throw new EngineError(`stats: ${name}(x) needs x`);
      }
      return ratValue(fitAt(fitOf(d, name === 'fit'), statNumber(a0, 'x')));
    }
    case 'through': {
      if (a0 === undefined) {
        throw new EngineError('stats: through(slope) needs the slope');
      }
      const [gx, gy] = meanPoint(pairsNamed(d, a1));
      return ratValue(sub(gy, mul(statNumber(a0, 'slope'), gx)));
    }
    case 'residual': {
      const k = Number(a0);
      const p = pairsNamed(d, undefined);
      if (!Number.isInteger(k) || k < 1 || k > p.x.length) {
        throw new EngineError(`stats: residual(${a0}): no point of that rank`);
      }
      return ratValue(sub(p.y[k - 1]!, fitAt(fitOf(d), p.x[k - 1]!)));
    }
    default:
      throw new EngineError(`stats: «${q}» is not a quantity the engine knows`);
  }
}

// ---------------------------------------------------------------------------
// A row of a table (a step of TableBuilder's values row): one cell per value or class.

export const STAT_ROWS = [
  'counts',
  'freq',
  'pct',
  'ecc',
  'ecd',
  'fcc',
  'fcd',
  'fccpct',
  'fcdpct',
  'centres',
  'products',
  'squares',
  'angles',
  'index',
] as const;
export type StatRowKind = (typeof STAT_ROWS)[number];

/**
 * A row computed from the data, under the x row of the table:
 * - one series (or a named one, `of`), or classes: `counts`, `freq` (nᵢ/N),
 *   `pct` (100 nᵢ/N), `ecc`/`ecd` (cumulative counts, increasing or
 *   decreasing), `fcc`/`fcd` (as fractions), `fccpct`/`fcdpct` (in %),
 *   `centres` (classes), `products` (nᵢxᵢ), `squares` (nᵢxᵢ²), `angles` (the
 *   pie's 360 nᵢ/N degrees);
 * - the pairs: `index` (yᵢ/y₁ × 100, base 100 at the first x).
 * `under` is the x row (values, the lower bounds of the classes, or the x of the pairs).
 */
export function statRow(d: StatsData, kind: StatRowKind, of?: string): { under: Fraction[]; cells: Fraction[] } {
  if (kind === 'index') {
    const p = pairsNamed(d, undefined);
    if (equals(p.y[0]!, frac(0))) {
      throw new EngineError('stats: an index needs a first value other than 0');
    }
    return { under: [...p.x], cells: p.y.map(y => div(mul(y, frac(100)), p.y[0]!)) };
  }
  const classes = of === undefined && !d.series && d.classes ? d.classes : undefined;
  const s = classes ? centreSeries(classes) : seriesNamed(d, of);
  const order = s.values.map((v, i) => ({ v, n: s.counts[i]! })).sort((a, b) => compare(a.v, b.v));
  const under = classes ? classes.bounds.slice(0, -1) : order.map(o => o.v);
  const n = totalOf(s);
  const counts = order.map(o => o.n);
  let c = 0;
  const ecc = counts.map(k => (c += k));
  const ecd = ecc.map((_, i) => n - (i === 0 ? 0 : ecc[i - 1]!));
  const f = (k: number, scale: number) => div(frac(k * scale), frac(n));
  switch (kind) {
    case 'counts':
      return { under, cells: counts.map(k => frac(k)) };
    case 'freq':
      return { under, cells: counts.map(k => f(k, 1)) };
    case 'pct':
      return { under, cells: counts.map(k => f(k, 100)) };
    case 'ecc':
      return { under, cells: ecc.map(k => frac(k)) };
    case 'ecd':
      return { under, cells: ecd.map(k => frac(k)) };
    case 'fcc':
      return { under, cells: ecc.map(k => f(k, 1)) };
    case 'fcd':
      return { under, cells: ecd.map(k => f(k, 1)) };
    case 'fccpct':
      return { under, cells: ecc.map(k => f(k, 100)) };
    case 'fcdpct':
      return { under, cells: ecd.map(k => f(k, 100)) };
    case 'centres':
      if (!classes) {
        throw new EngineError('stats: centres need classes');
      }
      return { under, cells: centresOf(classes) };
    case 'products':
      return { under, cells: order.map(o => mul(o.v, frac(o.n))) };
    case 'squares':
      return { under, cells: order.map(o => mul(mul(o.v, o.v), frac(o.n))) };
    case 'angles':
      return { under, cells: counts.map(k => f(k, 360)) };
  }
}

function statRat(d: StatsData, q: string): Fraction {
  const v = statQuantity(d, q);
  if (!v.rat) {
    throw new EngineError(`stats: ${q} is not a fraction`);
  }
  return v.rat;
}

/** The value of a quantity as a fraction (refuses σ and r). */
export const statFraction = statRat;

// ---------------------------------------------------------------------------
// A drawn cloud (comp.StatsDistribution, the board's place step).

export type CloudWhy = 'off' | 'missing';

/**
 * His points against the data's: each of his must be one of the data's
 * points within half a square (each used once), and none may be missing.
 * Returns null when right, else the first of his points that is off (its id)
 * or `missing`.
 */
export function judgeCloud(
  grid: { stepX: number; stepY: number },
  cloud: readonly { x: number; y: number }[],
  his: readonly { id: string; at: { x: number; y: number } }[],
): { why: CloudWhy; id?: string } | null {
  const half = (d: number, step: number) => Math.abs(d) <= step / 2 + 1e-9;
  const free = cloud.map(() => true);
  for (const p of his) {
    const k = cloud.findIndex((t, i) => free[i] && half(p.at.x - t.x, grid.stepX) && half(p.at.y - t.y, grid.stepY));
    if (k < 0) {
      return { why: 'off', id: p.id };
    }
    free[k] = false;
  }
  return free.some(f => f) ? { why: 'missing' } : null;
}
