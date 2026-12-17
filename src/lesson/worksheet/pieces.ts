/**
 * Pieces of expressions for the chips above the keys
 * (docs/WRITING_KEYPAD_PLAN.md): the powers of e, the sums written in
 * parentheses (a denominator, a numerator, a factor) and the function groups
 * (ln(…), √…), taken from what the statement prints and from the lines the
 * engine credited him. Never a piece of a form a step must reach: the caller
 * passes only printed expressions and his own lines (hard rule 6), as for
 * the number tiles. Works for any exercise: nothing here knows ex4.
 *
 * The e-variants of the long press on e come from the same pieces: the powers
 * of e he can see, then e^□ (an empty exponent).
 */
import type { StudentLine } from '../../ai/session/state';
import {
  fromExpression,
  serialize,
  toLine,
  type Key,
  type Node,
} from '../lines/editor';
import type { Tile } from './tiles';
import {
  IFF,
  IMPLIES,
  RELATIONS,
  normalizeLine,
  splitTop,
} from '../../method/lineSides';

/** At most this many piece chips (the number tiles share the row). */
export const MAX_PIECES = 4;
/** A chip stays short (symbols in it): a longer piece is faster to type than to find. */
const MAX_SYMBOLS = 6;

/** The symbols of a piece, at every depth. */
const symbols = (nodes: readonly Node[]): number =>
  nodes.reduce(
    (sum, n) =>
      sum +
      (n.k === 'sym'
        ? 1
        : n.k === 'frac'
        ? symbols(n.num) + symbols(n.den)
        : n.k === 'pow'
        ? symbols(n.exp)
        : n.k === 'group'
        ? symbols(n.body)
        : n.k === 'choose'
        ? symbols(n.n) + symbols(n.r)
        : n.k === 'lim'
        ? 1 + symbols(n.at)
        : symbols(n.fill)),
    0,
  );

const isSign = (n: Node | undefined) =>
  n?.k === 'sym' && (n.v === '+' || n.v === '-');

/** A sum or a difference (a leading − alone is not one: −x is one thing). */
const isSum = (nodes: readonly Node[]) =>
  nodes.some((n, i) => i > 0 && isSign(n));

/** The pieces of one expression, outside in (the bigger piece first). */
function collect(nodes: readonly Node[], out: Node[][]): void {
  nodes.forEach((n, i) => {
    switch (n.k) {
      case 'sym': {
        const next = nodes[i + 1];
        if (n.v === 'e' && next?.k === 'pow') {
          out.push([n, next]);
        }
        return;
      }
      case 'frac':
        if (isSum(n.num)) {
          out.push([{ k: 'group', body: n.num }]);
        }
        if (isSum(n.den)) {
          out.push([{ k: 'group', body: n.den }]);
        }
        collect(n.num, out);
        collect(n.den, out);
        return;
      case 'pow':
        collect(n.exp, out);
        return;
      case 'group':
        if (n.fn || isSum(n.body)) {
          out.push([n]);
        }
        collect(n.body, out);
        return;
      case 'choose':
        collect(n.n, out);
        collect(n.r, out);
        return;
      case 'hole':
        collect(n.fill, out);
        return;
    }
  });
}

/** The body after a lim head (`lim(x→+∞)e^(-x)` → `e^(-x)`). */
function limBody(side: string): string {
  const open = side.indexOf('(');
  for (let k = open, depth = 0; k < side.length; k++) {
    depth += side[k] === '(' ? 1 : side[k] === ')' ? -1 : 0;
    if (depth === 0) {
      return side.slice(k + 1).trim();
    }
  }
  return '';
}

/**
 * Each side of a line, split at its "=" and relations (labels like f(−x) do
 * not read: they are skipped); a lim head is left out, its body is a side.
 */
const sidesOf = (raw: string, variables: readonly string[]): Node[][] =>
  (splitTop(normalizeLine(raw), [...RELATIONS, IFF, IMPLIES])?.parts ?? [])
    .map(side => {
      const t = side.trim();
      return fromExpression(/^lim\s*\(/.test(t) ? limBody(t) : t, variables);
    })
    .filter((nodes): nodes is Node[] => nodes !== null);

/** His lines the engine credited (the same rule as the earned number tiles). */
const credited = (lines: readonly StudentLine[]) =>
  lines.filter(l => l.match?.verdict === 'credit').map(l => l.raw);

/**
 * The piece chips, each once, short ones only, at most `MAX_PIECES`: the
 * groups (a sum in parentheses, ln(…), √…) before the powers of e (the long
 * press on e has those too); within each, his newest credited line first,
 * then his older ones, then the statement.
 */
export function pieceTiles(
  printed: readonly string[],
  lines: readonly StudentLine[],
  variables: readonly string[] = ['x'],
): Tile[] {
  const found: Node[][] = [];
  for (const raw of [...credited(lines).reverse(), ...printed]) {
    for (const side of sidesOf(raw, variables)) {
      collect(side, found);
    }
  }
  const isGroup = (nodes: Node[]) => nodes[0]?.k === 'group';
  const seen = new Set<string>();
  const tiles: Tile[] = [];
  for (const nodes of [
    ...found.filter(isGroup),
    ...found.filter(p => !isGroup(p)),
  ]) {
    const key = serialize(nodes);
    if (seen.has(key) || symbols(nodes) > MAX_SYMBOLS) {
      continue;
    }
    seen.add(key);
    tiles.push({ text: toLine(nodes), nodes, source: 'piece' });
  }
  return tiles.slice(0, MAX_PIECES);
}

/** One choice of the long press on e: what it puts in, or the keys it presses. */
export type Variant =
  | { id: string; nodes: Node[]; insert: Node[] }
  /** e^□: e and an empty exponent, the cursor in it. */
  | { id: string; nodes: Node[]; keys: Key[] };

const E: Node = { k: 'sym', v: 'e' };
const OPEN_POWER: Variant = {
  id: 'e^()',
  nodes: [E, { k: 'pow', exp: [] }],
  keys: ['e', 'pow'],
};

/** e^{□/□}: e and a fraction in its exponent, the cursor on top (e^{1/x}). */
const OPEN_FRACTION_POWER: Variant = {
  id: 'e^(/)',
  nodes: [E, { k: 'pow', exp: [{ k: 'frac', num: [], den: [] }] }],
  keys: ['e', 'pow', 'frac'],
};

/** At most this many powers of e in the long press (then e^□ and e^{□/□}). */
export const MAX_VARIANTS = 4;

/**
 * The long press on e: eˣ, then the powers of e in the statement and his
 * credited lines (e⁻ˣ, e²ˣ), each once, then e^□ and e^{□/□}.
 */
export function eVariants(
  printed: readonly string[],
  lines: readonly StudentLine[],
  variables: readonly string[] = ['x'],
): Variant[] {
  const found: Node[][] = [];
  for (const raw of [...printed, ...credited(lines)]) {
    for (const side of sidesOf(raw, variables)) {
      collect(side, found);
    }
  }
  const powers = [
    [E, { k: 'pow', exp: [{ k: 'sym', v: 'x' }] }] as Node[],
    ...found.filter(
      p => p.length === 2 && p[0]?.k === 'sym' && p[1]?.k === 'pow',
    ),
  ];
  const seen = new Set<string>();
  const out: Variant[] = [];
  for (const nodes of powers) {
    const id = serialize(nodes);
    if (!seen.has(id) && out.length < MAX_VARIANTS) {
      seen.add(id);
      out.push({ id, nodes, insert: nodes });
    }
  }
  return [...out, OPEN_POWER, OPEN_FRACTION_POWER];
}

// ---------------------------------------------------------------------------
// Relation and limit lines (docs/LIM_RELATION_LINES_PLAN.md 1.4, 4.2).

/**
 * The chips of the printed functions' names (open question 1 of the plan):
 * f(x) on a line with x, f(□) on a line of numbers (the cursor goes in).
 * Only names the step's judge reads (graph.ts `notationOf`).
 */
export function nameTiles(
  names: readonly string[],
  letters: 'x' | 'n' | null | undefined,
): Tile[] {
  return names.map(name =>
    letters === 'x'
      ? {
          text: `${name}(x)`,
          nodes: [{ k: 'group', name, body: [{ k: 'sym', v: 'x' }] }],
          source: 'piece',
        }
      : {
          text: `${name}(\u25A1)`,
          nodes: [{ k: 'group', name, body: [] }],
          source: 'piece',
          into: true,
        },
  );
}

/** Subscript characters of a term's index (ₙ ₊ ₋ ₀ … ₉), as escapes. */
const SUBSCRIPT: Readonly<Record<string, string>> = {
  n: '\u2099',
  // Pack E2: Uₖ, Uₖ₊₁ on a line in k.
  k: '\u2096',
  '+': '\u208A',
  '-': '\u208B',
  ...Object.fromEntries(
    Array.from({ length: 10 }, (_, d) => [String(d), String.fromCharCode(0x2080 + d)]),
  ),
};

/**
 * The chips of a sequence step's terms (pack E, `line.sequence`): `u(n+1)`
 * shown uₙ₊₁, a tap inserts the named group u(n+1), as the f(x) chip does.
 * Only terms whose index is n ± a digit or a whole number.
 */
export function termTiles(terms: readonly string[]): Tile[] {
  return terms.flatMap(t => {
    const m = /^([A-Za-z])\(([nk0-9+-]+)\)$/.exec(t);
    if (!m) {
      return [];
    }
    const name = m[1]!;
    const index = m[2]!;
    const body: Node[] = [...index].map(c => ({ k: 'sym', v: c }) as Node);
    return [
      {
        text: `${name}${[...index].map(c => SUBSCRIPT[c] ?? c).join('')}`,
        nodes: [{ k: 'group', name, body }],
        source: 'piece' as const,
      },
    ];
  });
}

const INF: Node = { k: 'sym', v: '\u221E' };
const limAt = (at: Node[]): Node[] => [{ k: 'lim', at }];
const digitsOf = (text: string): Node[] =>
  fromExpression(text, [], { line: true }) ?? [];

/**
 * The long press on lim: x → +∞, x → −∞, then for each finite point of the
 * step (the statement prints it) x → a⁺, x → a⁻, x → a, last x → □ (the
 * cursor in the subscript). Each inserts what typing it would (D97).
 */
export function limVariants(points: readonly string[] = []): Variant[] {
  const out: Variant[] = [
    {
      id: 'lim(x\u2192+\u221E)',
      nodes: limAt([{ k: 'sym', v: '+' }, INF]),
      insert: limAt([{ k: 'sym', v: '+' }, INF]),
    },
    {
      id: 'lim(x\u2192-\u221E)',
      nodes: limAt([{ k: 'sym', v: '-' }, INF]),
      insert: limAt([{ k: 'sym', v: '-' }, INF]),
    },
  ];
  for (const p of points) {
    const a = digitsOf(p);
    if (a.length === 0) {
      continue;
    }
    for (const mark of ['\u207A', '\u207B', '']) {
      const at = mark ? [...a, { k: 'sym' as const, v: mark }] : a;
      const nodes = limAt(at);
      out.push({ id: serialize(nodes), nodes, insert: nodes });
    }
  }
  return [...out, { id: 'lim(x\u2192)', nodes: limAt([]), keys: ['lim'] }];
}

/** The long press on ∞: +∞ and −∞. */
export function infVariants(): Variant[] {
  return ['+', '-'].map(sign => {
    const nodes: Node[] = [{ k: 'sym', v: sign }, INF];
    return { id: `${sign}\u221E`, nodes, insert: nodes };
  });
}
