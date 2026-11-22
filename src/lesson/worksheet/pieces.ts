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

/** Each side of a line (labels like f(−x) do not read: they are skipped). */
const sidesOf = (raw: string, variables: readonly string[]): Node[][] =>
  raw
    .split('=')
    .map(side => fromExpression(side.trim(), variables))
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
    ...found.filter(p => p.length === 2 && p[0]?.k === 'sym' && p[1]?.k === 'pow'),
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
