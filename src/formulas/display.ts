/**
 * What the student sees of a rule, drawn from the expressions the checks
 * ran on (law.ts, identity.ts, limit.ts), never typed by hand:
 * - derivative: U is drawn u′, V is v′;
 * - identity: each letter as its rule shows it (p → P(A), w → u_{n});
 * - limit: lim with x → +∞, −∞, a⁺, a⁻ or a;
 * - theorem: French text, «Si …, alors …».
 * Every LaTeX result must parse in the native math renderer (checks.ts).
 */
import { parseExpression, toLatex, type Node } from '../engine/expression';
import { lettersOfRule, parseIn } from './identity';
import { parseInX, parseLaw } from './law';
import {
  FORMULA_VARIABLES,
  type DerivativeRule,
  type FormulaExample,
  type FormulaRule,
  type IdentityRule,
  type LimitRule,
  type LimitValue,
  type Statement,
} from './schema';

const SHOWN: Readonly<Record<string, string>> = { U: "u'", V: "v'" };
/** The hole's letter while a «Complète» template is parsed (not a law letter). */
const HOLE = 'Q';

function rename(node: Node, names: Readonly<Record<string, string>>): Node {
  switch (node.type) {
    case 'var':
      return { type: 'var', name: names[node.name] ?? node.name };
    case 'unary':
      return { ...node, arg: rename(node.arg, names) };
    case 'call':
      return { ...node, arg: rename(node.arg, names) };
    case 'binary':
      return {
        ...node,
        left: rename(node.left, names),
        right: rename(node.right, names),
      };
    default:
      return node;
  }
}

/** ln u, sin x, cos²x as in the textbook, not ln(u), cos(x)². */
const textbook = (latex: string): string =>
  latex
    .replace(/\\(sin|cos|tan)\\left\(([a-z])\\right\)\^\{2\}/g, '\\$1^{2}$2')
    .replace(/\\(ln|sin|cos|tan)\\left\(([a-z0-9]'?)\\right\)/g, '\\$1 $2');

/** A derivative-law expression as the student reads it (u′ for U). */
export function lawLatex(src: string): string {
  return textbook(toLatex(rename(parseLaw(src), SHOWN)));
}

// derivative

/** The left side, (of)′: the function the rule differentiates. */
export function ofLatex(rule: DerivativeRule): string {
  return `\\left(${lawLatex(rule.law.of)}\\right)'`;
}

/** The whole rule, e.g. (u/v)′ = (u′v − uv′)/v². */
export function ruleLatex(rule: DerivativeRule): string {
  return `${ofLatex(rule)}=${lawLatex(rule.law.d)}`;
}

/** A trap as a false statement, for «Vrai ou faux». */
export function trapLatex(rule: DerivativeRule, trapId: string): string {
  const trap = rule.traps.find(t => t.id === trapId);
  if (!trap) {
    throw new Error(`${rule.id}: no trap ${trapId}`);
  }
  return `${ofLatex(rule)}=${lawLatex(trap.d)}`;
}

/** «Complète»: the rule with "?" where the hole is. */
export function completeLatex(rule: DerivativeRule): string {
  const src = rule.complete.template.replace('?', HOLE);
  const r = parseExpression(src, { variables: [...FORMULA_VARIABLES, HOLE] });
  if (!r.ok) {
    throw new Error(`${rule.id}: cannot parse template "${src}": ${r.error.code}`);
  }
  return `${ofLatex(rule)}=${textbook(toLatex(rename(r.ast, { ...SHOWN, [HOLE]: '?' })))}`;
}

/** The example: f(x) and f′(x). */
export function exampleLatex(ex: FormulaExample): { f: string; d: string } {
  return {
    f: `f(x)=${toLatex(parseInX(ex.f))}`,
    d: `f'(x)=${toLatex(parseInX(ex.d))}`,
  };
}

// identity

const shownNames = (rule: IdentityRule): Record<string, string> =>
  Object.fromEntries(
    Object.entries(rule.letters).flatMap(([name, l]) => (l.show ? [[name, l.show]] : [])),
  );

/** An expression in the identity's letters, as shown. */
export function identityLatex(rule: IdentityRule, src: string): string {
  return textbook(toLatex(rename(parseIn(src, lettersOfRule(rule)), shownNames(rule))));
}

/** Numbers in place of the letters; a product of numbers is written with ×. */
function withValues(node: Node, values: Readonly<Record<string, number>>): Node {
  const num = (v: number): Node =>
    v < 0
      ? { type: 'unary', op: '-', arg: num(-v) }
      : { type: 'num', value: v, text: String(Math.round(v * 1e6) / 1e6) };
  const startsWithNumber = (n: Node): boolean =>
    n.type === 'num' ||
    (n.type === 'unary' && startsWithNumber(n.arg)) ||
    (n.type === 'binary' && startsWithNumber(n.left));
  switch (node.type) {
    case 'var':
      return node.name in values ? num(values[node.name]!) : node;
    case 'unary':
      return { ...node, arg: withValues(node.arg, values) };
    case 'call':
      return { ...node, arg: withValues(node.arg, values) };
    case 'binary': {
      const left = withValues(node.left, values);
      const right = withValues(node.right, values);
      if (node.op === '*' && startsWithNumber(right)) {
        return { type: 'binary', op: '*', left, right };
      }
      return { ...node, left, right };
    }
    default:
      return node;
  }
}

/** The worked example: the law with the example's numbers. */
export function identityExampleLatex(rule: IdentityRule): string | null {
  if (!rule.example) {
    return null;
  }
  const letters = lettersOfRule(rule);
  const side = (src: string) =>
    textbook(toLatex(withValues(parseIn(src, letters), rule.example!)));
  return `${side(rule.law.lhs)}=${side(rule.law.rhs)}`;
}

// limit

const atLatex = (rule: LimitRule): string => {
  const at = rule.law.at;
  if (at === '+inf') {
    return '+\\infty';
  }
  if (at === '-inf') {
    return '-\\infty';
  }
  const a = String(at.to);
  return at.side === 'right' ? `${a}^{+}` : at.side === 'left' ? `${a}^{-}` : a;
};

const limitF = (rule: LimitRule): string => {
  const r = parseExpression(rule.law.f, { variables: ['x', 'n'] });
  if (!r.ok) {
    throw new Error(`${rule.id}: cannot parse "${rule.law.f}": ${r.error.code}`);
  }
  return textbook(toLatex(r.ast));
};

export function limitValueLatex(v: LimitValue): string {
  if (v === '+inf') {
    return '+\\infty';
  }
  if (v === '-inf') {
    return '-\\infty';
  }
  const r = parseExpression(v, { variables: ['n'] });
  if (!r.ok) {
    throw new Error(`cannot parse limit value "${v}": ${r.error.code}`);
  }
  return toLatex(r.ast);
}

const limitLeft = (rule: LimitRule): string => `\\lim_{x\\to${atLatex(rule)}}${limitF(rule)}`;

// theorem

/** «Si A, B et C, alors D.» */
export function statementText(st: Statement, hide: number | null = null): string {
  const hyp = st.if.map((h, i) => (i === hide ? '…' : h));
  const joined =
    hyp.length === 1 ? hyp[0]! : `${hyp.slice(0, -1).join(', ')} et ${hyp.at(-1)!}`;
  return `Si ${joined}, alors ${st.then}.`;
}

// any kind

/** What a card shows: a formula (LaTeX) or a sentence (a theorem). */
export type Shown = { latex: string } | { text: string };

export function shownRule(rule: FormulaRule): Shown {
  switch (rule.kind) {
    case 'derivative':
      return { latex: ruleLatex(rule) };
    case 'identity':
      return { latex: `${identityLatex(rule, rule.law.lhs)}=${identityLatex(rule, rule.law.rhs)}` };
    case 'limit':
      return { latex: `${limitLeft(rule)}=${limitValueLatex(rule.law.value)}` };
    case 'theorem':
      return { text: statementText(rule.statement) };
  }
}

export function shownTrap(rule: FormulaRule, trapId: string): Shown {
  const missing = () => new Error(`${rule.id}: no trap ${trapId}`);
  switch (rule.kind) {
    case 'derivative':
      return { latex: trapLatex(rule, trapId) };
    case 'identity': {
      const t = rule.traps.find(x => x.id === trapId);
      if (!t) {
        throw missing();
      }
      return { latex: `${identityLatex(rule, rule.law.lhs)}=${identityLatex(rule, t.rhs)}` };
    }
    case 'limit': {
      const t = rule.traps.find(x => x.id === trapId);
      if (!t) {
        throw missing();
      }
      return { latex: `${limitLeft(rule)}=${limitValueLatex(t.value)}` };
    }
    case 'theorem': {
      const t = rule.traps.find(x => x.id === trapId);
      if (!t) {
        throw missing();
      }
      return { text: statementText(t.statement) };
    }
  }
}

/** «Complète»: the rule with its hole. */
export function shownComplete(rule: FormulaRule): Shown {
  switch (rule.kind) {
    case 'derivative':
      return { latex: completeLatex(rule) };
    case 'identity': {
      const src = rule.complete.template.replace('?', HOLE);
      const node = parseIn(src, [...lettersOfRule(rule), HOLE]);
      const rhs = textbook(toLatex(rename(node, { ...shownNames(rule), [HOLE]: '?' })));
      return { latex: `${identityLatex(rule, rule.law.lhs)}=${rhs}` };
    }
    case 'limit':
      return { latex: `${limitLeft(rule)}=?` };
    case 'theorem':
      return { text: statementText(rule.statement, rule.complete.hide) };
  }
}

/** The tiles of «Complète», as drawn. */
export function shownTiles(rule: FormulaRule): Shown[] {
  switch (rule.kind) {
    case 'derivative':
      return rule.complete.tiles.map(t => ({ latex: lawLatex(t) }));
    case 'identity':
      return rule.complete.tiles.map(t => ({ latex: identityLatex(rule, t) }));
    case 'limit':
      return rule.complete.tiles.map(t => ({ latex: limitValueLatex(t) }));
    case 'theorem':
      return rule.complete.tiles.map(t => ({ text: t }));
  }
}

/** The worked example lines, as LaTeX (none for limits and theorems). */
export function shownExample(rule: FormulaRule): string[] {
  switch (rule.kind) {
    case 'derivative': {
      const ex = exampleLatex(rule.example);
      return [ex.f, ex.d];
    }
    case 'identity': {
      const line = identityExampleLatex(rule);
      return line ? [line] : [];
    }
    default:
      return [];
  }
}
