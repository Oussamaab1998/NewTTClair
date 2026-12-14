/**
 * Polynomial templates (pack B2, `tpl.polynomial`,
 * docs/content/PACK_B2_PLAN.md (b) 3). Every number comes from
 * src/engine/polynomial.ts when the graph is built; a content mistake (a
 * wrong root, a form that is not the polynomial) throws EngineError.
 *
 * - `poly_roots` (cards `equation`, `delta`, `roots`, `conclude`): Δ (or Δ′
 *   with `reduced: true`) as a line, then the roots (x₁ = …, x₂ = …, or
 *   S = {…}) as lines. `expr` is the trinôme, or `sum` and `product` give
 *   X² − sX + p («deux réels de somme 7 et de produit 11»: `equation` is
 *   then the pick «ce sont les racines de X² − 7X + 11 = 0»). With Δ < 0 the
 *   `roots` card has no node: it is a pick (no real root, S = ∅).
 * - `poly_other_root` (cards `method`, `check`, `other`, `conclude`): a known
 *   root (`known`: «1 est une racine évidente»), checked as a line
 *   (3 × 1² + 7 × 1 − 10 = 0, or a + b + c = 0), then the other root by the
 *   product c/a (or the sum −b/a).
 * - `poly_rewrite` (cards `idea`, `rewrite`, `conclude`): «Écrire sous forme
 *   canonique», «Factoriser», «Développer»: the goal forms are the
 *   engine's (`to`: canonical, factored, expanded), plus the content's own
 *   `goals`, each checked equal.
 * - `poly_divide` (cards `method`, `check`, `factor`, `conclude`): a
 *   polynomial with a known root a: P(a) = 0 as a line, then
 *   P(x) = (x − a) Q(x) written down to the factored form (the quotient is
 *   the engine's; `quotient`, when given, is checked).
 * - `poly_set` (cards `rewrite`, `solve`, `conclude`): an equation or
 *   inequation in x solved with ⇔ down to its set (pack B1 `fn_equiv`
 *   `set: true`); the goal set is the engine's (`expect` checked).
 */
import {
  canonicalText,
  degreeOf,
  evalPoly,
  factoredTexts,
  fracText,
  linearText,
  mulPoly,
  dividePoly,
  polyOf,
  polyText,
  samePoly,
  sqrtFraction,
  sumProductTrinomial,
  surdOf,
  surdValue,
  trinomialOf,
  type Surd,
  type Trinomial,
} from '../engine/polynomial';
import { add, div, EngineError, equals, frac, mul, neg, sub, toNumber, type Fraction } from '../engine/rational';
import { exactValue } from '../engine/exactValue';
import { evaluateReal, parseExpression } from '../engine/expression';
import { equalsRef, type ExprSpec } from './exprLine';
import type { Graph, GraphNode } from './graph';
import type { PolyQuantity, PolySlip, PolySpec } from './polyLine';
import { registerTemplate, templateOf, type Args, type Template } from './templates';
import { exprNode, graphOf, slips, str, strs } from './templatesFunction';
import './templatesRelation';

const NO_VALUE: Fraction = [0, 1];
const DELTA = 'Δ';
const unique = (xs: string[]): string[] => [...new Set(xs)];

/** The letter of the trinôme: x, or a capital the paper names (X). */
function variableArg(args: Args): string {
  const v = args.variable ?? 'x';
  if (v !== 'x' && v !== 'X' && v !== 't') {
    throw new EngineError('template argument variable must be x, X or t');
  }
  return v;
}

/** The names of a root, as he may write them: x1, x₁, x', x0 (X1 for X). */
const rootLabels = (v: string): string[] => [`${v}1`, `${v}2`, `${v}'`, `${v}''`, `${v}0`];

function fractionArg(args: Args, key: string): Fraction {
  const raw = args[key];
  const text = typeof raw === 'number' ? String(raw) : typeof raw === 'string' ? raw : null;
  const p = text === null ? null : parseExpression(text, { variables: [] });
  const q = p?.ok ? exactValue(p.ast) : null;
  if (!q) {
    throw new EngineError(`template argument ${key} must be a rational number`);
  }
  return q;
}

function polyNode(id: string, card: string, spec: PolySpec, label: string): GraphNode {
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
    nameKey: `polyNode.${id}`,
    poly: spec,
  };
}

/** The trinôme's letters a, b, c and Δ for his sides. */
const scopeOf = (t: Trinomial): Record<string, Fraction> => ({
  a: t.a,
  b: t.b,
  c: t.c,
  [DELTA]: t.delta,
  [`${DELTA}'`]: t.reducedDelta,
});

/** The known wrong roots: Δ for √Δ, b for −b, 2 or a for 2a. */
function rootSlips(t: Trinomial, labels: readonly string[]): PolySpec['slips'] {
  const out: { id: PolySlip; labels: readonly string[]; value: number }[] = [];
  const a = toNumber(t.a);
  const b = toNumber(t.b);
  const d = toNumber(t.delta);
  const sq = Math.sqrt(Math.max(d, 0));
  const right = t.roots.map(surdValue);
  for (const s of [-1, 1]) {
    out.push({ id: 'poly_root_no_sqrt', labels, value: (-b + s * d) / (2 * a) });
    out.push({ id: 'poly_root_minus_b', labels, value: (b + s * sq) / (2 * a) });
    out.push({ id: 'poly_root_two_a', labels, value: (-b + s * sq) / 2 });
    out.push({ id: 'poly_root_two_a', labels, value: (-b + s * sq) / a });
  }
  return out.filter(x => Number.isFinite(x.value) && !right.some(r => Math.abs(r - x.value) < 1e-9));
}

// ---------------------------------------------------------------------------
// poly_roots

export const ROOTS_CARDS = ['equation', 'delta', 'roots', 'conclude'] as const;

function trinomialArg(args: Args, v: string, what: string): { t: Trinomial; text: string } {
  if (args.sum !== undefined || args.product !== undefined) {
    const t = sumProductTrinomial(fractionArg(args, 'sum'), fractionArg(args, 'product'));
    return { t, text: polyText([t.c, t.b, t.a], v) };
  }
  const expr = str(args, 'expr');
  const p = polyOf(expr, v, what);
  return { t: trinomialOf(p), text: expr };
}

/** The content's roots (`expect`: a list, or "none"), checked against the engine's. */
function checkRoots(args: Args, t: Trinomial, what: string): void {
  const e = args.expect;
  if (e === undefined) {
    return;
  }
  if (e === 'none') {
    if (t.roots.length > 0) {
      throw new EngineError(`${what}: expect none, the engine finds ${t.roots.length} root(s)`);
    }
    return;
  }
  if (!Array.isArray(e) || !e.every(x => typeof x === 'string')) {
    throw new EngineError(`${what}: expect is a list of roots or "none"`);
  }
  const got = (e as string[]).map(x => {
    const p = parseExpression(x.replace(/−/g, '-'), { variables: [] });
    if (!p.ok) {
      throw new EngineError(`${what}: expect ${x} does not read`);
    }
    return p.ast;
  });
  const values = t.roots.map(surdValue);
  if (got.length !== values.length) {
    throw new EngineError(`${what}: expect ${got.length} root(s), the engine finds ${values.length}`);
  }
  for (const g of got) {
    let real = Number.NaN;
    try {
      real = evaluateReal(g);
    } catch {
      real = Number.NaN;
    }
    if (!values.some(r => Math.abs(r - real) < 1e-9)) {
      throw new EngineError(`${what}: ${JSON.stringify(e)} are not the roots`);
    }
  }
}

function buildRoots(args: Args): Graph {
  const v = variableArg(args);
  const { t, text } = trinomialArg(args, v, 'poly_roots');
  checkRoots(args, t, 'poly_roots');
  const reduced = args.reduced === true;
  if (reduced && t.b[1] !== 1) {
    throw new EngineError('poly_roots: Δ′ needs b = 2b′ with b′ whole');
  }
  const scope = scopeOf(t);
  const deltaName = reduced ? `${DELTA}'` : DELTA;
  const deltaValue = reduced ? t.reducedDelta : t.delta;
  const deltaQ: PolyQuantity = {
    labels: [deltaName],
    values: [surdOf(deltaValue)],
    goal: true,
    tex: reduced ? "\\Delta'" : '\\Delta',
  };
  const quantities: PolyQuantity[] = [deltaQ];
  if (deltaValue[0] >= 0) {
    quantities.push({
      labels: [`sqrt(${deltaName})`],
      values: [sqrtFraction(deltaValue)],
      goal: false,
      tex: `\\sqrt{${reduced ? "\\Delta'" : '\\Delta'}}`,
    });
  }
  const deltaSlip = add(mul(t.b, t.b), mul(frac(4), mul(t.a, t.c)));
  const nodes: GraphNode[] = [
    polyNode(
      'delta',
      'delta',
      {
        quantities,
        scope,
        slips: equals(deltaSlip, t.delta)
          ? []
          : [{ id: 'poly_delta_plus', labels: [DELTA], value: toNumber(deltaSlip) }],
      },
      `\\Delta`,
    ),
  ];
  if (t.roots.length > 0) {
    // A double root may be written with the bare letter too: «X = 3».
    const labels = [...rootLabels(v), ...(t.roots.length === 1 ? [v] : []), 'S'];
    nodes.push(
      polyNode(
        'roots',
        'roots',
        {
          quantities: [
            { labels, values: t.roots, goal: true, tex: `${v}` },
            ...quantities.map(q => ({ ...q, goal: false })),
          ],
          scope,
          slips: rootSlips(t, labels),
          setLabel: true,
        },
        `${polyLatexOf(text)} = 0`,
      ),
    );
  }
  const cards = ROOTS_CARDS.filter(c => c !== 'equation' || args.sum !== undefined || args.equation === true);
  const g = graphOf('poly_roots', cards, nodes);
  return { ...g, printed: [text] };
}

const polyLatexOf = (text: string): string =>
  text.replace(/\*/g, ' ').replace(/\^(\d)/g, '^{$1}');

// ---------------------------------------------------------------------------
// poly_other_root

export const OTHER_ROOT_CARDS = ['method', 'check', 'other', 'conclude'] as const;

function buildOtherRoot(args: Args): Graph {
  const v = variableArg(args);
  const expr = str(args, 'expr');
  const t = trinomialOf(polyOf(expr, v, 'poly_other_root'));
  const known = fractionArg(args, 'known');
  if (!equals(evalPoly([t.c, t.b, t.a], known), frac(0))) {
    throw new EngineError(`poly_other_root: ${fracText(known)} is not a root of ${expr}`);
  }
  const product = div(t.c, t.a);
  const sum = div(neg(t.b), t.a);
  const other = known[0] === 0 ? sub(sum, known) : div(product, known);
  if (args.other !== undefined && !equals(fractionArg(args, 'other'), other)) {
    throw new EngineError(`poly_other_root: the other root is ${fracText(other)}`);
  }
  const scope = scopeOf(t);
  const name = typeof args.name === 'string' ? args.name : null;
  const k = fracText(known);
  const checkLabels = [
    '*',
    ...(name ? [`${name}(${k})`] : []),
    ...(equals(known, frac(1)) ? ['a+b+c'] : []),
    ...(equals(known, frac(-1)) ? ['a-b+c'] : []),
  ];
  const sumLabels = [`${v}1+${v}2`, `${v}'+${v}''`, `${v}2+${v}1`];
  const productLabels = [`${v}1*${v}2`, `${v}1${v}2`, `${v}'*${v}''`, `${v}'${v}''`, `${v}2*${v}1`];
  const nodes: GraphNode[] = [
    polyNode(
      'check',
      'check',
      {
        quantities: [{ labels: checkLabels, values: [surdOf(frac(0))], goal: true, work: true, tex: name ? `${name}(${k})` : '' }],
        scope,
        slips: [],
      },
      name ? `${name}(${k})` : `${k}`,
    ),
    polyNode(
      'other',
      'other',
      {
        quantities: [
          { labels: rootLabels(v), values: [surdOf(other)], goal: true, tex: `${v}_2` },
          { labels: productLabels, values: [surdOf(product)], goal: false, tex: `${v}_1 ${v}_2` },
          { labels: sumLabels, values: [surdOf(sum)], goal: false, tex: `${v}_1 + ${v}_2` },
        ],
        scope,
        slips: [
          ...(equals(product, neg(product)) ? [] : [{ id: 'poly_product_sign' as const, labels: productLabels, value: -toNumber(product) }]),
          ...(equals(sum, neg(sum)) ? [] : [{ id: 'poly_sum_sign' as const, labels: sumLabels, value: -toNumber(sum) }]),
          // The other root from −c/a or b/a.
          ...(known[0] === 0 ? [] : [{ id: 'poly_product_sign' as const, labels: rootLabels(v), value: -toNumber(other) }]),
        ],
      },
      `${v}_2`,
    ),
  ];
  const g = graphOf('poly_other_root', OTHER_ROOT_CARDS, nodes);
  return { ...g, printed: [expr] };
}

// ---------------------------------------------------------------------------
// poly_rewrite and poly_divide: an expr node from the polynomial to a form.

export const REWRITE_CARDS = ['idea', 'rewrite', 'conclude'] as const;
export const DIVIDE_CARDS = ['method', 'check', 'factor', 'conclude'] as const;

function rewriteNode(
  id: string,
  card: string,
  ref: string,
  goals: string[],
  args: Args,
  name: string | null,
): GraphNode {
  const spec: ExprSpec = {
    variable: 'x',
    ref,
    goals: unique(goals),
    knownWrong: slips(args, 'knownWrong'),
    // The form is found, not printed: a line that copies it is his answer.
    given: args.given === true,
  };
  for (const g of spec.goals) {
    if (!equalsRef(spec, g)) {
      throw new EngineError(`${id}: ${g} is not ${ref}`);
    }
  }
  for (const w of spec.knownWrong) {
    if (equalsRef(spec, w.expr)) {
      throw new EngineError(`${id}: the known wrong ${w.expr} is not wrong`);
    }
  }
  return { ...exprNode(id, card, 'result', spec, name ? `${name}(x)` : ''), nameKey: 'relationNode.rewrite' };
}

function nameArg(args: Args): string | null {
  const n = args.name;
  if (n === undefined) {
    return null;
  }
  if (typeof n !== 'string' || !/^[fghPQRT]$/.test(n)) {
    throw new EngineError('template argument name must be one letter (f, g, h, P, Q, R, T)');
  }
  return n;
}

function buildRewrite(args: Args): Graph {
  const expr = str(args, 'expr');
  const p = polyOf(expr, 'x', 'poly_rewrite');
  const to = args.to;
  let engine: string[];
  if (to === 'canonical') {
    engine = [canonicalText(trinomialOf(p))];
  } else if (to === 'factored' && degreeOf(p) !== 2) {
    // A cubic or an identité remarquable of degree 3 or 4 (x³ − 27, (a + b)³):
    // the content gives the factored form in `goals`, each checked equal.
    engine = [];
    if (strs(args, 'goals').length === 0) {
      throw new EngineError('poly_rewrite: a factored form of degree other than 2 needs goals');
    }
  } else if (to === 'factored') {
    engine = factoredTexts(trinomialOf(p));
    if (engine.length === 0) {
      throw new EngineError('poly_rewrite: Δ < 0, the trinôme has no factored form');
    }
  } else if (to === 'expanded') {
    engine = [polyText(p)];
  } else {
    throw new EngineError('template argument to must be canonical, factored or expanded');
  }
  const node = rewriteNode('rewrite_line', 'rewrite', expr, [...engine, ...strs(args, 'goals')], args, nameArg(args));
  return { ...graphOf('poly_rewrite', REWRITE_CARDS, [node]), printed: [expr] };
}

function buildDivide(args: Args): Graph {
  const expr = str(args, 'expr');
  const P = polyOf(expr, 'x', 'poly_divide');
  const root = fractionArg(args, 'root');
  if (!equals(evalPoly(P, root), frac(0))) {
    throw new EngineError(`poly_divide: ${fracText(root)} is not a root of ${expr}`);
  }
  const { quotient } = dividePoly(P, [neg(root), frac(1)]);
  if (args.quotient !== undefined) {
    const q = polyOf(str(args, 'quotient'), 'x', 'poly_divide quotient');
    if (!samePoly(q, quotient)) {
      throw new EngineError(`poly_divide: the quotient is ${polyText(quotient)}`);
    }
  }
  if (!samePoly(mulPoly([neg(root), frac(1)], quotient), P)) {
    throw new EngineError('poly_divide: the division does not check');
  }
  const name = nameArg(args);
  const k = fracText(root);
  const t = quotient.length === 3 ? trinomialOf(quotient) : null;
  const scope = t ? scopeOf(t) : {};
  const goal = `(${linearText(root)})(${polyText(quotient)})`;
  const nodes: GraphNode[] = [
    polyNode(
      'check',
      'check',
      {
        quantities: [
          {
            labels: ['*', ...(name ? [`${name}(${k})`] : [])],
            values: [surdOf(frac(0))],
            goal: true,
            work: true,
            tex: name ? `${name}(${k})` : '',
          },
        ],
        scope,
        slips: [],
      },
      name ? `${name}(${k})` : k,
    ),
    rewriteNode('factor_line', 'factor', expr, [goal, `(${polyText(quotient)})(${linearText(root)})`, ...strs(args, 'goals')], args, name),
  ];
  return { ...graphOf('poly_divide', DIVIDE_CARDS, nodes), printed: [expr] };
}

// ---------------------------------------------------------------------------
// poly_set: «Résoudre» down to the set, by fn_equiv (pack B1), with the
// engine's set checked against the content's.

export const SET_CARDS = ['rewrite', 'solve', 'conclude'] as const;

function buildSet(args: Args): Graph {
  const equiv = templateOf('fn_equiv');
  if (!equiv) {
    throw new EngineError('poly_set: fn_equiv is not registered');
  }
  const g = equiv.build({ ...args, set: true }, { inputs: {} });
  return { ...g, template: 'poly_set', cards: SET_CARDS };
}

// ---------------------------------------------------------------------------

/** Built once per arguments: the graph is read on every act, and never changed. */
const CACHE = new Map<string, Graph>();

const template = (id: string, cardKeys: readonly string[], build: (args: Args) => Graph): Template => ({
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

export const POLYNOMIAL_TEMPLATE_IDS = ['poly_roots', 'poly_other_root', 'poly_rewrite', 'poly_divide', 'poly_set'] as const;

registerTemplate(template('poly_roots', ROOTS_CARDS, buildRoots));
registerTemplate(template('poly_other_root', OTHER_ROOT_CARDS, buildOtherRoot));
registerTemplate(template('poly_rewrite', REWRITE_CARDS, buildRewrite));
registerTemplate(template('poly_divide', DIVIDE_CARDS, buildDivide));
registerTemplate(template('poly_set', SET_CARDS, buildSet));

// Re-exported for tests.
export const polynomialContent = { trinomialArg, rootSlips, scopeOf };
export type { Surd };
