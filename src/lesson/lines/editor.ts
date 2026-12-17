/**
 * Structured math editor model (no React): a tree of symbols, fraction
 * slots, exponent slots and parenthesis groups. Groups are created as a pair,
 * so parentheses are always balanced; slots serialize with their own
 * parentheses, so "e^-2x" can never be read as e^(-2)·x.
 * JSON-only state (snapshots, replay).
 *
 * Exponent rule (so an exponent never swallows the rest of a line):
 * + and × and the fraction key leave the exponent first; − stays inside only
 * at the start of the exponent (e^{-x}), elsewhere it leaves too; digits,
 * letters, power and parentheses stay inside; → always leaves it.
 * The fraction key wraps the term left of the cursor (back to the last + or −
 * of the slot) as the numerator; with nothing there it inserts an empty one.
 * ")" leaves the nearest parenthesis group.
 *
 * 2D moves (innermost structure wins): ↓ leaves an exponent to its base, or
 * goes from a numerator to its denominator; ↑ enters the exponent next to
 * the cursor, or goes from a denominator to its numerator. Widen selects the
 * atom left of the cursor, then its term, its slot, the enclosing structure;
 * with a selection the fraction key and "( )" wrap it, ⌫ deletes it, any
 * other key ends it and acts after it. ⌫ deletes one piece (a power, a group
 * or a fraction is one piece); in an empty slot it dissolves the structure and
 * keeps the rest; at the start of a filled slot it only steps out to the left.
 * Rules in docs/EDITOR.md.
 *
 * Written lines (the worksheet): "=" lives at the top level only (typed in a
 * slot, it leaves every structure first) and splits the line into sides that
 * the term, widen and wrap rules never cross; "," is the decimal comma; ÷ is
 * the fraction key, so a divisor is always one stacked denominator and
 * "990 ÷ 3 × 2 × 1" cannot be written ambiguously; n, k, ! and C(n, r) write
 * counting formulas (C serialises as C((n),(r)), read by the engine's
 * counting notation).
 *
 * Relations and limits (docs/LIM_RELATION_LINES_PLAN.md 1.1 to 1.3, D109):
 * < ≤ > ≥ ⇔ (and ⇒) live at the top level like "=" and split the line into
 * sides the same way; ∞ and α are symbols; a `lim` node is « lim » with its
 * subscript slot (x → at) and covers the rest of its side, so it may only
 * start a side (`lim_not_at_start`). In the subscript, + or − typed after a
 * number or a ")" writes ⁺ or ⁻ (one side); at its start it is the sign of
 * the point (+∞, −1); → leaves it. A named group f(…) is a printed function.
 *
 * Scaffolds: a `hole` is a blank he fills; a node with `lock` is part of the
 * scaffold and cannot be edited or deleted. In a line with locks or holes
 * only the inside of a hole is writable: a key pressed elsewhere writes in the
 * next blank, a sign or ÷ the scaffold already has next is stepped over, "="
 * goes to the blank after the scaffold's "=", ⌫ never deletes a locked piece
 * (it goes back to the previous blank) and "clear" empties the blanks.
 */

import {
  PLACEHOLDERS,
  parseExpression,
  precedence,
  type Node as Expr,
} from '../../engine/expression';
import { GEO_WORDS } from '../../engine/geoWords';

export type Node =
  | { k: 'sym'; v: string; lock?: true }
  | { k: 'frac'; num: Node[]; den: Node[]; lock?: true }
  /** Superscript applied to the node before it. */
  | { k: 'pow'; exp: Node[]; lock?: true }
  /**
   * A parenthesis group; with `fn`, a named one: ln(…), √…, |…|, sin(…);
   * with `name`, a printed function: f(x), f(1,2) (`name` is its letter).
   * It types, moves, selects and deletes exactly like ( ).
   */
  | { k: 'group'; body: Node[]; fn?: Fn; name?: string; lock?: true }
  /**
   * C(n, r): r chosen among n, drawn C with n below and r above (C_n^r).
   * With `f: 'A'` it is A(n, r), the arrangements, drawn and read the same way.
   * With `f: 'V'` (pack V2) it is a vector's components as a column, n on
   * top (x) and r below (y), written col(x;y).
   */
  | { k: 'choose'; n: Node[]; r: Node[]; f?: 'A' | 'V'; lock?: true }
  /** A blank of a scaffold: he writes in it; it is never locked. */
  | { k: 'hole'; fill: Node[] }
  /**
   * « lim » with « x → at » under it: a prefix that covers the rest of its
   * side (`lim e⁻ˣ/(e⁻²ˣ+1)` is the limit of the whole side). `v` is the
   * line's variable (x).
   */
  | { k: 'lim'; at: Node[]; v?: string; lock?: true };

export type SlotName =
  | 'num'
  | 'den'
  | 'exp'
  | 'body'
  | 'n'
  | 'r'
  | 'fill'
  | 'at';
export type PathStep = { i: number; slot: SlotName };
export interface Cursor {
  path: PathStep[];
  at: number;
}
/** A run of whole atoms [from, to) in one slot. */
export interface Selection {
  path: PathStep[];
  from: number;
  to: number;
}
export interface EditorState {
  root: Node[];
  cursor: Cursor;
  /** Set by widen; any other key ends it. */
  sel?: Selection;
  /** The node a wrap just made (shown briefly). */
  flash?: { path: PathStep[]; index: number };
  /** A structural change this key made (the card offers its undo). */
  change?: Change;
  /**
   * The other reading of this key, offered once (the Worksheet's chip): the
   * fraction key that left an exponent to put the power over a bar also
   * reads as a fraction inside the exponent (e^{1/□}). Any key drops it.
   */
  alt?: EditorState;
}

export type Change =
  | 'fraction'
  | 'power'
  | 'group'
  | 'limit'
  | 'remove_fraction'
  | 'remove_power'
  | 'remove_group'
  | 'remove_limit';

const removal = (n: Node): Change | undefined =>
  n.k === 'frac'
    ? 'remove_fraction'
    : n.k === 'pow'
    ? 'remove_power'
    : n.k === 'group'
    ? 'remove_group'
    : n.k === 'lim'
    ? 'remove_limit'
    : undefined;

/** Symbols a key can insert (digits, variables, e, operators). */
export const SYMBOLS = [
  '0',
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  'x',
  't',
  'e',
  // π, the constant of a trigonometry line (2x − π/3).
  '\u03C0',
  '+',
  '-',
  '*',
  // Written lines (worksheet keys only).
  'n',
  'k',
  'm',
  ',',
  '=',
  '!',
  // Relation and limit lines (D109): relations, the infinity, alpha, and
  // the one-side marks of a lim subscript.
  '<',
  '\u2264',
  '>',
  '\u2265',
  '\u21D4',
  '\u21D2',
  '\u221E',
  '\u03B1',
  '\u207A',
  '\u207B',
  // Pack B1 (`line.letters`, `line.param`, `line.relation_const`): the
  // paper's letters and the constants' Greek names, one key each, shown
  // only on a step that writes them (keys.ts).
  'a',
  'b',
  'c',
  'd',
  'h',
  'p',
  'q',
  'r',
  's',
  'y',
  'z',
  '\u03B2',
  '\u03B3',
  '\u03B4',
  '\u03B8',
  '\u03BB',
  '\u03BC',
  '\u03C6',
  '\u03C9',
  // Pack B2.2 (`tpl.polynomial`): Δ, on a trinôme step only (keys.ts).
  '\u0394',
  // Pack B1 (`line.solution_set`): sets as the books write them, on a step
  // that reads sets only (keys.ts SET_ROWS). ∨ is «ou» (drawn «ou»).
  '\u2228',
  '\u2208',
  '\u222A',
  '\u2205',
  '\u211D',
  'S',
  '{',
  '}',
  '[',
  ']',
  ';',
  '\\',
  // Pack D (`line.integral`): the question's integrals by name, «I + J = π/2»,
  // one key each, shown only on a step that names them (A and C stay the
  // counting keys).
  'I',
  'J',
  'K',
  'L',
  // Pack B2 (`line.capital_letters`): the paper's capital unknowns (X = x²,
  // a system in X and Y, a length L, a bound M, P = −5,5X + 92,2) and
  // Cramer's determinants D, Dx, Dy; one key each, shown only on a step that
  // declares them (lineLetters.ts CAPITAL_LETTERS).
  'X',
  'Y',
  'Z',
  'M',
  'P',
  'D',
  // Pack G1 (`tpl.geo_values`, `tpl.geo_claims`, `tpl.areas`): the figure's
  // other point names, the angle mark ∠ABC, °, the area 𝒜(ABC), and the
  // claims' ∥ and ⊥; shown only on a step about a figure (keys.ts GEO).
  'A',
  'B',
  'C',
  'E',
  'F',
  'G',
  'H',
  'N',
  'O',
  'Q',
  'R',
  'T',
  'U',
  'V',
  'W',
  '∠',
  '°',
  '\u{1D49C}',
  '∥',
  '⊥',
  // Pack H (`tpl.transformations`): the composition f ∘ g and a circle 𝒞;
  // shown only on a step about maps (keys.ts TR_ROW).
  '\u2218',
  '\u{1D49E}',
  // Pack F (`line.angle`, `line.trig_solve`): ≡ … [2π] on an angle line,
  // «k ∈ ℤ» on an equation line, and the vectors u, v, w of a pair chip
  // «(−u,2v)» (pairTiles.ts); shown only on those steps (keys.ts).
  '\u2261',
  '\u2124',
  'u',
  'v',
  'w',
  // Pack V4 (`tpl.ps_values`): the scalar product «→AB · →AC», on a
  // scalar-product step only (keys.ts PS_ROW).
  '\u00B7',
  // Pack I (`tpl.space`): the produit vectoriel «→AB ∧ →AC», on a space step
  // whose exercise uses it (keys.ts SPACE_ROW).
  '\u2227',
  // Pack K (`line.congruence`, `tpl.integers_basic`): «7 ∣ n³ − n» (divides),
  // on a whole-number step only (keys.ts ARITH rows).
  '\u2223',
  // Pack G1: the claim words (« parallélogramme », « médiatrice de »), one
  // token each with its spaces, shown only on a step whose claims use them.
  ...GEO_WORDS,
] as const;
export type Sym = (typeof SYMBOLS)[number];

/**
 * Function keys: each opens a named group, written as the safe parser reads
 * it (`ln(x)`, `sqrt(x)`, `abs(x)`, `sin(x)`). The parser reads every product
 * a student writes with them (`2ln(x)`, `xln(x)`, `ln(x)(1+x)`).
 */
export const FN_KEYS = [
  'ln',
  'sqrt',
  'abs',
  'sin',
  'cos',
  'tan',
  // Pack A: shown only where the step's function uses them (keys.ts).
  'arctan',
  'log',
  'floor',
  // Pack J: the conjugate, written conj(z), shown z with a bar (complex steps only).
  'conj',
  // Pack V1: the vector, written vec(AB), shown AB with its arrow (vector steps only).
  'vec',
  // Pack V4: the norm ‖u‖ (written norm(u)) and cos⁻¹ (written arccos(x)), scalar-product steps only.
  'norm',
  'arccos',
  // Pack V2: det(→u ; →v), repère steps only.
  'det',
  // Pack K: PGCD(a ; b) and PPCM(a ; b), whole-number steps only.
  'pgcd',
  'ppcm',
] as const;
export type Fn = (typeof FN_KEYS)[number];
export const isFnKey = (k: unknown): k is Fn =>
  typeof k === 'string' && (FN_KEYS as readonly string[]).includes(k);

export type Key =
  | Sym
  | Fn
  | 'frac'
  /** ÷: the fraction key under its school name (same behaviour). */
  | 'div'
  | 'pow'
  | 'group'
  /** An empty C(n, r), the cursor in n. */
  | 'choose'
  /** An empty A(n, r) (arrangements), the cursor in n. */
  | 'arrange'
  /** Pack V2: an empty column of components, the cursor on top. */
  | 'col'
  /** « lim » with an empty subscript, the cursor in it. */
  | 'lim'
  | 'left'
  | 'right'
  /** Leaves the nearest parenthesis group (the cursor goes after it). */
  | 'close'
  | 'up'
  | 'down'
  | 'widen'
  | 'back'
  | 'clear'
  /** A tap: the cursor goes to `at` in that slot (default: its end). */
  | { focus: PathStep[]; at?: number }
  /**
   * A tile: these nodes go in at the cursor. `via` names what was tapped in
   * the key trace (a number tile by default, a piece chip, a key variant).
   */
  | {
      insert: Node[];
      via?: 'tile' | 'piece' | 'variant' | 'voice';
      /** The cursor goes into the first empty slot of what went in (f(□)). */
      into?: true;
    };

export const emptyEditor = (): EditorState => ({
  root: [],
  cursor: { path: [], at: 0 },
});

const slotsOf = (n: Node): SlotName[] =>
  n.k === 'frac'
    ? ['num', 'den']
    : n.k === 'pow'
    ? ['exp']
    : n.k === 'group'
    ? ['body']
    : n.k === 'choose'
    ? ['n', 'r']
    : n.k === 'hole'
    ? ['fill']
    : n.k === 'lim'
    ? ['at']
    : [];

/** The nodes of one slot of a composite (empty for a symbol). */
function slotOf(n: Node, slot: SlotName): Node[] {
  switch (n.k) {
    case 'frac':
      return slot === 'den' ? n.den : n.num;
    case 'pow':
      return n.exp;
    case 'group':
      return n.body;
    case 'choose':
      return slot === 'r' ? n.r : n.n;
    case 'hole':
      return n.fill;
    case 'lim':
      return n.at;
    default:
      return [];
  }
}

function getSlot(root: Node[], path: readonly PathStep[]): Node[] {
  let cur = root;
  for (const { i, slot } of path) {
    cur = slotOf(cur[i]!, slot);
  }
  return cur;
}

/** Immutable update of the slot at `path`. */
function setSlot(
  root: Node[],
  path: readonly PathStep[],
  f: (slot: Node[]) => Node[],
): Node[] {
  if (path.length === 0) {
    return f(root);
  }
  const [{ i, slot }, ...rest] = path as [PathStep, ...PathStep[]];
  return root.map((n, k) =>
    k === i
      ? ({
          ...n,
          [slot]: setSlot(slotOf(n, slot), rest, f),
        } as Node)
      : n,
  );
}

const make = (
  key: 'frac' | 'pow' | 'group' | 'choose' | 'arrange' | 'col' | 'lim' | Fn,
): Node =>
  key === 'lim'
    ? { k: 'lim', at: [] }
    : key === 'frac'
    ? { k: 'frac', num: [], den: [] }
    : key === 'pow'
    ? { k: 'pow', exp: [] }
    : key === 'choose'
    ? { k: 'choose', n: [], r: [] }
    : key === 'arrange'
    ? { k: 'choose', n: [], r: [], f: 'A' }
    : key === 'col'
    ? { k: 'choose', n: [], r: [], f: 'V' }
    : isFnKey(key)
    ? { k: 'group', body: [], fn: key }
    : { k: 'group', body: [] };

/** The letter of a C(n, r) node: C, or A for arrangements. */
const chooseLetter = (n: { f?: 'A' | 'V' }): 'C' | 'A' | 'col' => (n.f === 'V' ? 'col' : n.f ?? 'C');

const isSym = (n: Node | undefined, ...vs: string[]) =>
  n?.k === 'sym' && vs.includes(n.v);

const isDigit = (n: Node | undefined) => n?.k === 'sym' && /^[0-9]$/.test(n.v);

/** The relations: top level only, like "=", and edges of a side (D109). */
export const RELATION_SYMS = [
  '<',
  '\u2264',
  '>',
  '\u2265',
  '\u21D4',
  '\u21D2',
] as const;
/** "=" and the relations: what splits a written line into sides (pack F2: ≡ … [2π] too). */
const EDGES: readonly string[] = ['=', '\u2261', ...RELATION_SYMS];
const isEdgeKey = (key: unknown): boolean =>
  typeof key === 'string' && EDGES.includes(key);

/**
 * The separators of set notation (pack B1): «ou», ∈, ∪, braces, brackets,
 * «;», \. Plain symbols, but a term never reaches past one (the fraction
 * key after 1 in «[0 ; 1» takes 1 alone), and a line is split at them when
 * it is read back.
 */
export const SET_SEPS: readonly string[] = [
  '\u2228',
  '\u2208',
  '\u222A',
  '{',
  '}',
  '[',
  ']',
  ';',
  '\\',
];
/** Atoms of set notation held aside when a line is read back: ∅, ℝ, S. */
const SET_ATOMS: readonly string[] = ['\u2205', '\u211D', 'S'];

/** A term goes back to the last + or − of its slot, or to the "=" (or relation) of its side. */
const TERM_EDGE = ['+', '-', ...EDGES, ...SET_SEPS];

/** A lim starts its side: a term or a wrap never reaches back past it. */
const isLim = (n: Node | undefined) => n?.k === 'lim';

/**
 * Keys that leave an exponent before acting: ×, → and the fraction key after
 * a term (the hand test's e^{-x}×e^{2x} stays two powers; e^x then the
 * fraction key puts the power over a bar, its other reading is offered as
 * `alt`). + and − stay inside, so e^{x+1} and e^{2x-1} are typed as they read
 * (owner, 2026-11-21). In an empty exponent, or right after a sign, the
 * fraction key stays inside: e^{1/x}, e^{-1/x}. He leaves with a tap on the
 * main line or the empty field, → or a drag.
 */
const leavesExponent = (
  key: Key,
  slot: readonly Node[],
  at: number,
): boolean =>
  key === '*' ||
  key === 'right' ||
  (key === 'frac' && at > 0 && !isSym(slot[at - 1], '+', '-'));

/** The fraction key with a term left of the cursor: it becomes the numerator. */
function wrapTerm({ root, cursor: { path, at } }: EditorState) {
  const slot = getSlot(root, path);
  let start = at;
  while (
    start > 0 &&
    !isSym(slot[start - 1], ...TERM_EDGE) &&
    !isLim(slot[start - 1])
  ) {
    start -= 1;
  }
  // Right after a sign ("2×"): nothing to wrap, an empty fraction follows it.
  const [from, end] = trimSigns(slot, start, at);
  if (from === end || end < at) {
    return null;
  }
  const node: Node = { k: 'frac', num: slot.slice(from, at), den: [] };
  return {
    root: setSlot(root, path, sl => [
      ...sl.slice(0, from),
      node,
      ...sl.slice(at),
    ]),
    cursor: { path: [...path, { i: from, slot: 'den' as const }], at: 0 },
    change: 'fraction' as const,
  };
}

/**
 * A wrapped part never takes a sign at its edges: a trailing sign (and a
 * leading + or ×) stays outside the new fraction or parentheses; a leading −
 * stays inside (−x is one thing). An "=" never goes inside.
 */
function trimSigns(
  slot: readonly Node[],
  from: number,
  to: number,
): [number, number] {
  let f = from;
  let t = to;
  while (f < t && (isSym(slot[f], '+', '*', ...EDGES, ...SET_SEPS) || isLim(slot[f]))) {
    f += 1;
  }
  while (t > f && isSym(slot[t - 1], '+', '-', '*', ...EDGES, ...SET_SEPS)) {
    t -= 1;
  }
  return [f, t];
}

/** The side of a line ("=" splits it) holding [from, to): [start, end). */
function sideOf(
  slot: readonly Node[],
  from: number,
  to: number,
): [number, number] {
  let start = from;
  while (
    start > 0 &&
    !isSym(slot[start - 1], ...EDGES, ...SET_SEPS) &&
    !isLim(slot[start - 1])
  ) {
    start -= 1;
  }
  let end = to;
  while (end < slot.length && !isSym(slot[end], ...EDGES, ...SET_SEPS)) {
    end += 1;
  }
  return [start, end];
}

/** Atoms of a slot as [start, end): a number (decimal comma included), a
 * letter, a sign, a group, a fraction or a C(n, r), each with the powers and
 * factorials that follow it. */
function atoms(slot: readonly Node[]): [number, number][] {
  const out: [number, number][] = [];
  let i = 0;
  while (i < slot.length) {
    const start = i;
    const n = slot[i]!;
    i += 1;
    while (
      isDigit(n) &&
      (isDigit(slot[i]) || (isSym(slot[i], ',') && isDigit(slot[i + 1])))
    ) {
      i += 1;
    }
    if (!isSym(n, ...SIGNS)) {
      while (slot[i]?.k === 'pow' || isSym(slot[i], '!')) {
        i += 1;
      }
    }
    out.push([start, i]);
  }
  return out;
}

const select = (
  root: Node[],
  path: PathStep[],
  from: number,
  to: number,
): EditorState => ({ root, cursor: { path, at: to }, sel: { path, from, to } });

/** The enclosing structure as an atom of the parent slot (a power with its base). */
function enclosing(root: Node[], path: PathStep[]): EditorState | null {
  const last = path[path.length - 1];
  if (!last) {
    return null;
  }
  const parent = path.slice(0, -1);
  const atom = atoms(getSlot(root, parent)).find(
    ([a, b]) => a <= last.i && last.i < b,
  )!;
  return select(root, parent, atom[0], atom[1]);
}

function widen(s: EditorState): EditorState {
  const { root, cursor, sel } = s;
  if (!sel) {
    const slot = getSlot(root, cursor.path);
    const as = atoms(slot);
    let pick =
      as.find(([a, b]) => a < cursor.at && cursor.at <= b) ??
      as.find(([a]) => a === cursor.at);
    // A sign alone is never what to wrap: take the operand before it.
    if (pick && isSym(slot[pick[0]], ...SIGNS)) {
      const start = pick[0];
      pick = as.find(([, b]) => b === start) ?? pick;
    }
    return pick
      ? select(root, cursor.path, pick[0], pick[1])
      : enclosing(root, cursor.path) ?? s;
  }
  const slot = getSlot(root, sel.path);
  let start = sel.from;
  while (
    start > 0 &&
    !isSym(slot[start - 1], ...TERM_EDGE) &&
    !isLim(slot[start - 1])
  ) {
    start -= 1;
  }
  let end = sel.to;
  while (end < slot.length && !isSym(slot[end], ...TERM_EDGE)) {
    end += 1;
  }
  const [from, to] = trimSigns(slot, start, end);
  if (from < sel.from || to > sel.to) {
    return select(root, sel.path, from, to);
  }
  // The whole slot (one side of an "="), without a dangling sign at its end.
  const [side, sideEnd] = sideOf(slot, sel.from, sel.to);
  const [, whole] = trimSigns(slot, side, sideEnd);
  if (sel.from > side || sel.to < whole) {
    return select(root, sel.path, side, whole);
  }
  return enclosing(root, sel.path) ?? s;
}

/** A key with a selection: wrap or delete it, else end it and act after it. */
function applyToSelection(s: EditorState, sel: Selection, key: Key) {
  const { root } = s;
  const { path } = sel;
  const wrapping = key === 'frac' || key === 'group' || isFnKey(key);
  const [from, to] = wrapping
    ? trimSigns(getSlot(root, path), sel.from, sel.to)
    : [sel.from, sel.to];
  if (wrapping && from === to) {
    // Only signs were selected: as if nothing was, right after them.
    return apply({ root, cursor: { path, at: sel.to } }, key);
  }
  const picked = getSlot(root, path).slice(from, to);
  // A scaffold's locked parts are never wrapped or deleted.
  if (
    (wrapping || key === 'back') &&
    scaffolded(root) &&
    (!writable(root, path) || picked.some(n => n.k === 'hole' || n.lock))
  ) {
    return { root, cursor: s.cursor };
  }
  const replace = (nodes: Node[]) =>
    setSlot(root, path, sl => [
      ...sl.slice(0, from),
      ...nodes,
      ...sl.slice(to),
    ]);
  const flash = { path, index: from };
  if (isFnKey(key)) {
    // A function key wraps the selection: ln(…), √…, |…|.
    return {
      root: replace([{ k: 'group', body: picked, fn: key }]),
      cursor: { path, at: from + 1 },
      flash,
      change: 'group' as const,
    };
  }
  switch (key) {
    case 'widen':
      return widen(s);
    case 'frac':
      return {
        root: replace([{ k: 'frac', num: picked, den: [] }]),
        cursor: { path: [...path, { i: from, slot: 'den' as const }], at: 0 },
        flash,
        change: 'fraction' as const,
      };
    case 'group':
      return {
        root: replace([{ k: 'group', body: picked }]),
        cursor: { path, at: from + 1 },
        flash,
        change: 'group' as const,
      };
    case 'back':
      return { root: replace([]), cursor: { path, at: from } };
    case 'left':
      return { root, cursor: { path, at: from } };
    case 'right':
      return { root, cursor: { path, at: to } };
    default:
      return apply({ root, cursor: { path, at: to } }, key);
  }
}

/** ↓: leave an exponent to its base, or go from a numerator to its
 * denominator (from r, drawn above, to n in a C(n, r)). */
function down(s: EditorState): EditorState {
  const { root, cursor } = s;
  for (let k = cursor.path.length - 1; k >= 0; k -= 1) {
    const step = cursor.path[k]!;
    const outer = cursor.path.slice(0, k);
    if (step.slot === 'exp') {
      return { root, cursor: { path: outer, at: step.i } };
    }
    if (step.slot === 'num') {
      return moveTo(s, [...outer, { i: step.i, slot: 'den' }]);
    }
    // Pack V2: a column has x on top (n), y below (r).
    if (step.slot === 'n' && isColumn(root, outer, step.i)) {
      return moveTo(s, [...outer, { i: step.i, slot: 'r' }]);
    }
    if (step.slot === 'r' && !isColumn(root, outer, step.i)) {
      return moveTo(s, [...outer, { i: step.i, slot: 'n' }]);
    }
  }
  return s;
}

/** Is the node at `i` of the slot `path` a column of components (pack V2)? */
function isColumn(root: Node[], path: readonly PathStep[], i: number): boolean {
  const n = getSlot(root, path)[i];
  return n?.k === 'choose' && n.f === 'V';
}

/** ↑: enter the exponent next to the cursor, or go from a denominator to its
 * numerator (from n to r in a C(n, r)). */
function up(s: EditorState): EditorState {
  const { root, cursor } = s;
  const slot = getSlot(root, cursor.path);
  const pow =
    slot[cursor.at]?.k === 'pow'
      ? cursor.at
      : slot[cursor.at - 1]?.k === 'pow'
      ? cursor.at - 1
      : -1;
  if (pow >= 0) {
    const exp = [...cursor.path, { i: pow, slot: 'exp' as const }];
    return { root, cursor: { path: exp, at: getSlot(root, exp).length } };
  }
  for (let k = cursor.path.length - 1; k >= 0; k -= 1) {
    const step = cursor.path[k]!;
    if (step.slot === 'at') {
      // Up out of a lim's subscript: after the lim, where its body goes.
      return { root, cursor: { path: cursor.path.slice(0, k), at: step.i + 1 } };
    }
    if (step.slot === 'den') {
      return moveTo(s, [
        ...cursor.path.slice(0, k),
        { i: step.i, slot: 'num' },
      ]);
    }
    const outer = cursor.path.slice(0, k);
    if (step.slot === 'r' && isColumn(root, outer, step.i)) {
      return moveTo(s, [...outer, { i: step.i, slot: 'n' }]);
    }
    if (step.slot === 'n' && !isColumn(root, outer, step.i)) {
      return moveTo(s, [...outer, { i: step.i, slot: 'r' }]);
    }
  }
  return s;
}

/** A key that cannot be (part of) the point of a lim's subscript. */
function leavesLimPoint(key: Exclude<Key, 'div'>): boolean {
  if (typeof key === 'object') {
    return (
      'insert' in key &&
      key.insert.some(
        n =>
          (n.k === 'group' && (n.fn !== undefined || n.name !== undefined)) ||
          (n.k === 'sym' && n.v === 'x') ||
          n.k === 'lim',
      )
    );
  }
  return isFnKey(key) || key === 'x' || key === 'lim';
}

/** Numerator <-> denominator: the cursor goes to the end of the other slot. */
function moveTo(s: EditorState, target: PathStep[]): EditorState {
  return {
    root: s.root,
    cursor: { path: target, at: getSlot(s.root, target).length },
  };
}

export function apply(s: EditorState, key: Key): EditorState {
  if (key === 'div') {
    return apply(s, 'frac');
  }
  if (s.sel) {
    return applyToSelection(s, s.sel, key);
  }
  return (scaffolded(s.root) && overScaffold(s, key)) || applyPlain(s, key);
}

/** One key without a selection (a scaffold's redirects are already done). */
function applyPlain(s: EditorState, key: Exclude<Key, 'div'>): EditorState {
  const { root, cursor } = s;
  const { path, at } = cursor;
  const slot = getSlot(root, path);
  const parent = path.slice(0, -1);
  const last = path[path.length - 1];

  // "=" and the relations live at the top level: typed in a slot, they leave every structure.
  if (isEdgeKey(key) && path.length > 0) {
    return applyPlain({ root, cursor: { path: [], at: path[0]!.i + 1 } }, key);
  }
  // Pack V2: «;» on a column's top component goes down to the second one.
  if (key === ';' && last?.slot === 'n' && isColumn(root, parent, last.i)) {
    return down(s);
  }
  // In a lim's subscript, + or − after a number or a ")" is the side: ⁺ or ⁻.
  if (
    last?.slot === 'at' &&
    (key === '+' || key === '-') &&
    at > 0 &&
    (isDigit(slot[at - 1]) || slot[at - 1]?.k === 'group')
  ) {
    return applyPlain(s, key === '+' ? '\u207A' : '\u207B');
  }
  // In a lim's subscript, a function, a printed f(x), x or another lim is
  // never the point x tends to: it goes after the lim, where its body is
  // (students tap \u03C6(x) right after 0\u207A and found it under the lim).
  if (last?.slot === 'at' && leavesLimPoint(key)) {
    return applyPlain({ root, cursor: { path: parent, at: last.i + 1 } }, key);
  }
  if (last?.slot === 'exp' && leavesExponent(key, slot, at)) {
    const out = { root, cursor: { path: parent, at: last.i + 1 } };
    if (key === 'right') {
      return out;
    }
    const done = apply(out, key);
    // The fraction key put the power over a bar; inside the exponent is the
    // other reading, offered once.
    const inside = key === 'frac' ? wrapTerm(s) : null;
    return inside ? { ...done, alt: inside } : done;
  }
  if (typeof key === 'object') {
    if ('insert' in key) {
      if (!writable(root, path)) {
        return s;
      }
      const next = setSlot(root, path, sl => [
        ...sl.slice(0, at),
        ...key.insert,
        ...sl.slice(at),
      ]);
      // f(□): the cursor in the first empty slot of what went in.
      const k = key.into
        ? key.insert.findIndex(n =>
            slotsOf(n).some(name => slotOf(n, name).length === 0),
          )
        : -1;
      if (k >= 0) {
        const n = key.insert[k]!;
        const name = slotsOf(n).find(x => slotOf(n, x).length === 0)!;
        return {
          root: next,
          cursor: { path: [...path, { i: at + k, slot: name }], at: 0 },
        };
      }
      return { root: next, cursor: { path, at: at + key.insert.length } };
    }
    const len = getSlot(root, key.focus).length;
    return {
      root,
      cursor: { path: key.focus, at: Math.min(key.at ?? len, len) },
    };
  }
  switch (key) {
    case 'clear':
      return scaffolded(root)
        ? scaffoldEditor(emptyHoles(root))
        : emptyEditor();
    case 'up':
      return up(s);
    case 'down':
      return down(s);
    case 'widen':
      return widen(s);
    case 'close': {
      const k = path.map(p => p.slot).lastIndexOf('body');
      return k < 0
        ? s
        : { root, cursor: { path: path.slice(0, k), at: path[k]!.i + 1 } };
    }
    case 'frac':
    case 'pow':
    case 'group':
    case 'choose':
    case 'arrange':
    case 'col':
    case 'lim':
    case 'ln':
    case 'sqrt':
    case 'abs':
    case 'sin':
    case 'cos':
    case 'tan':
    case 'arctan':
    case 'log':
    case 'floor':
    case 'conj':
    case 'vec':
    case 'norm':
    case 'arccos':
    case 'det':
    case 'pgcd':
    case 'ppcm': {
      if (!writable(root, path)) {
        return s;
      }
      const wrapped = key === 'frac' ? wrapTerm(s) : null;
      if (wrapped) {
        return wrapped;
      }
      const node = make(key);
      return {
        root: setSlot(root, path, sl => [
          ...sl.slice(0, at),
          node,
          ...sl.slice(at),
        ]),
        cursor: { path: [...path, { i: at, slot: slotsOf(node)[0]! }], at: 0 },
        // The undo chip of the analysis lines (no C(n, r) or A(n, r) key there).
        ...(key !== 'choose' &&
          key !== 'arrange' &&
          key !== 'col' && {
            change:
              key === 'frac'
                ? ('fraction' as const)
                : key === 'pow'
                ? ('power' as const)
                : key === 'lim'
                ? ('limit' as const)
                : ('group' as const),
          }),
      };
    }
    case 'left': {
      if (at > 0) {
        const prev = slot[at - 1]!;
        const slots = slotsOf(prev);
        if (slots.length > 0) {
          const name = slots[slots.length - 1]!;
          const inner = [...path, { i: at - 1, slot: name }];
          return {
            root,
            cursor: { path: inner, at: getSlot(root, inner).length },
          };
        }
        return { root, cursor: { path, at: at - 1 } };
      }
      if (!last) {
        return s;
      }
      // The slot before this one in the same structure (numerator, n), at its end.
      const names = slotsOf(getSlot(root, parent)[last.i]!);
      const before = names[names.indexOf(last.slot) - 1];
      if (before) {
        const other = [...parent, { i: last.i, slot: before }];
        return {
          root,
          cursor: { path: other, at: getSlot(root, other).length },
        };
      }
      return { root, cursor: { path: parent, at: last.i } };
    }
    case 'right': {
      if (at < slot.length) {
        const next = slot[at]!;
        const slots = slotsOf(next);
        if (slots.length > 0) {
          return {
            root,
            cursor: { path: [...path, { i: at, slot: slots[0]! }], at: 0 },
          };
        }
        return { root, cursor: { path, at: at + 1 } };
      }
      if (!last) {
        return s;
      }
      // The slot after this one in the same structure (denominator, r), at its start.
      const names = slotsOf(getSlot(root, parent)[last.i]!);
      const after = names[names.indexOf(last.slot) + 1];
      if (after) {
        return {
          root,
          cursor: { path: [...parent, { i: last.i, slot: after }], at: 0 },
        };
      }
      return { root, cursor: { path: parent, at: last.i + 1 } };
    }
    case 'back': {
      // A scaffold: nothing locked is deleted, a blank is never dissolved.
      if (
        scaffolded(root) &&
        (!writable(root, path) ||
          (at === 0 && last && getSlot(root, parent)[last.i]!.k === 'hole'))
      ) {
        return toPreviousHole(s);
      }
      if (at > 0) {
        // One piece: a symbol, or a whole power / group / fraction.
        const change = removal(slot[at - 1]!);
        return {
          root: setSlot(root, path, sl => [
            ...sl.slice(0, at - 1),
            ...sl.slice(at),
          ]),
          cursor: { path, at: at - 1 },
          ...(change && { change }),
        };
      }
      if (!last) {
        return s;
      }
      if (slot.length > 0) {
        // At the start of a filled slot: step out to the left of the structure.
        return { root, cursor: { path: parent, at: last.i } };
      }
      // An empty slot dissolves its structure; the other slot's content stays.
      const owner = getSlot(root, parent)[last.i]!;
      const names = slotsOf(owner);
      const kept = names
        .filter(name => name !== last.slot)
        .flatMap(name => slotOf(owner, name));
      const change = removal(owner);
      return {
        root: setSlot(root, parent, sl => [
          ...sl.slice(0, last.i),
          ...kept,
          ...sl.slice(last.i + 1),
        ]),
        // After a returning numerator; before a returning denominator.
        cursor: {
          path: parent,
          at: names.indexOf(last.slot) > 0 ? last.i + kept.length : last.i,
        },
        ...(change && { change }),
      };
    }
    default:
      return writable(root, path)
        ? {
            root: setSlot(root, path, sl => [
              ...sl.slice(0, at),
              { k: 'sym', v: key },
              ...sl.slice(at),
            ]),
            cursor: { path, at: at + 1 },
          }
        : s;
  }
}

const isLocked = (n: Node) => 'lock' in n && n.lock === true;

/** A line with a scaffold: it holds locked parts or blanks. */
export function scaffolded(root: readonly Node[]): boolean {
  return root.some(n => n.k === 'hole' || isLocked(n));
}

/** Everywhere in a plain line; in a scaffold, only inside a blank. */
function writable(root: readonly Node[], path: readonly PathStep[]): boolean {
  let locked = scaffolded(root);
  let slot: readonly Node[] = root;
  for (const { i, slot: name } of path) {
    const n = slot[i]!;
    locked = n.k === 'hole' ? false : locked || isLocked(n);
    slot = slotOf(n, name);
  }
  return !locked;
}

const samePath = (a: readonly PathStep[], b: readonly PathStep[]) =>
  a.length === b.length &&
  a.every((p, k) => p.i === b[k]!.i && p.slot === b[k]!.slot);

const startsWith = (path: readonly PathStep[], prefix: readonly PathStep[]) =>
  prefix.length <= path.length &&
  samePath(path.slice(0, prefix.length), prefix);

/** A scaffold in reading order: its blanks, its locked signs, the bar of a locked fraction. */
type Cell =
  | { kind: 'hole'; path: PathStep[] }
  | { kind: 'sym'; v: string }
  | { kind: 'bar' };

interface Stream {
  cells: Cell[];
  /** The cell right after the cursor (when it is not in a blank). */
  at: number;
  /** The blank the cursor is in, if any. */
  hole: number | null;
  /** The cursor is at the end of that blank, which is not empty. */
  afterFilled: boolean;
}

function stream(root: readonly Node[], cursor: Cursor): Stream {
  const cells: Cell[] = [];
  const found = { at: -1, hole: -1, afterFilled: false };
  const here = (path: PathStep[], i: number) => {
    if (found.at < 0 && cursor.at === i && samePath(path, cursor.path)) {
      found.at = cells.length;
    }
  };
  const walk = (nodes: readonly Node[], path: PathStep[]) => {
    nodes.forEach((n, i) => {
      here(path, i);
      if (n.k === 'hole') {
        const fill = [...path, { i, slot: 'fill' as const }];
        if (found.hole < 0 && startsWith(cursor.path, fill)) {
          found.hole = cells.length;
          found.afterFilled =
            cursor.path.length === fill.length &&
            n.fill.length > 0 &&
            cursor.at === n.fill.length;
        }
        cells.push({ kind: 'hole', path: fill });
      } else if (n.k === 'sym') {
        if (isLocked(n)) {
          cells.push({ kind: 'sym', v: n.v });
        }
      } else {
        slotsOf(n).forEach((name, j) => {
          if (j > 0 && n.k === 'frac' && isLocked(n)) {
            cells.push({ kind: 'bar' });
          }
          walk(slotOf(n, name), [...path, { i, slot: name }]);
        });
      }
    });
    here(path, nodes.length);
  };
  walk(root, []);
  return {
    cells,
    at: found.at < 0 ? cells.length : found.at,
    hole: found.hole < 0 ? null : found.hole,
    afterFilled: found.afterFilled,
  };
}

/** The cursor at the end of the first blank from cell `from` on, or null. */
function intoHole(
  root: Node[],
  cells: readonly Cell[],
  from: number,
): EditorState | null {
  const cell = cells.slice(from).find(c => c.kind === 'hole');
  return cell?.kind === 'hole'
    ? { root, cursor: { path: cell.path, at: getSlot(root, cell.path).length } }
    : null;
}

/** ⌫ in a scaffold where nothing may be deleted: to the end of the previous blank. */
function toPreviousHole(s: EditorState): EditorState {
  const { cells, at, hole } = stream(s.root, s.cursor);
  for (let c = (hole ?? at) - 1; c >= 0; c -= 1) {
    const cell = cells[c]!;
    if (cell.kind === 'hole') {
      return intoHole(s.root, cells, c)!;
    }
  }
  return s;
}

/** Signs and ÷ he may type over when the scaffold has them next. */
const OVER: readonly string[] = ['+', '-', '*', ...EDGES, 'frac'];
const MOVES: readonly string[] = [
  'left',
  'right',
  'up',
  'down',
  'widen',
  'close',
  'back',
  'clear',
];

/** A key in a scaffold outside a blank, or a sign the scaffold already has (null: act as usual). */
function overScaffold(
  s: EditorState,
  key: Exclude<Key, 'div'>,
): EditorState | null {
  if (typeof key === 'object' ? 'focus' in key : MOVES.includes(key)) {
    return null;
  }
  const { root } = s;
  const { cells, at, hole, afterFilled } = stream(root, s.cursor);
  const typed = typeof key === 'string' ? key : '';
  if (hole !== null && !isEdgeKey(key) && !(afterFilled && OVER.includes(typed))) {
    return null; // in a blank: he writes there
  }
  const from = hole === null ? at : hole + 1;
  const next = cells[from];
  const same =
    (next?.kind === 'sym' && next.v === typed) ||
    (next?.kind === 'bar' && typed === 'frac');
  if (same) {
    return intoHole(root, cells, from + 1) ?? s;
  }
  if (isEdgeKey(key)) {
    // "=" (a relation) is the scaffold's: the blank after its next one.
    const eq = cells.findIndex(
      (c, i) => i >= from && c.kind === 'sym' && c.v === typed,
    );
    return (eq >= 0 && intoHole(root, cells, eq + 1)) || s;
  }
  if (hole !== null) {
    return null; // a sign inside a blank (10 − 3)
  }
  // A locked spot: what he types goes in the next blank.
  const moved = intoHole(root, cells, from);
  return moved ? applyPlain(moved, key) : s;
}

/** A scaffold line ready to fill: the cursor in its first blank. */
export function scaffoldEditor(root: Node[]): EditorState {
  return (
    intoHole(root, stream(root, { path: [], at: 0 }).cells, 0) ?? {
      root,
      cursor: { path: [], at: root.length },
    }
  );
}

/** The same nodes with every blank emptied. */
export function emptyHoles(nodes: readonly Node[]): Node[] {
  return nodes.map(n => {
    if (n.k === 'hole') {
      return { k: 'hole', fill: [] };
    }
    let out: Node = n;
    for (const name of slotsOf(n)) {
      out = { ...out, [name]: emptyHoles(slotOf(n, name)) } as Node;
    }
    return out;
  });
}

/** True when every blank of a scaffold line is still empty (he wrote nothing). */
export function holesEmpty(nodes: readonly Node[]): boolean {
  return nodes.every(n =>
    n.k === 'hole'
      ? n.fill.length === 0
      : slotsOf(n).every(name => holesEmpty(slotOf(n, name))),
  );
}

/**
 * Safe-parser syntax; every slot keeps its own parentheses. A C(n, r) is
 * C((n),(r)) (the engine's counting notation); a blank is written like a
 * group, so the string does not keep the scaffold (the nodes do).
 */
export function serialize(nodes: readonly Node[]): string {
  return nodes
    .map(n => {
      switch (n.k) {
        case 'sym':
          return n.v;
        case 'frac':
          return `((${serialize(n.num)})/(${serialize(n.den)}))`;
        case 'pow':
          return `^(${serialize(n.exp)})`;
        case 'group':
          return `${n.fn ?? n.name ?? ''}(${serialize(n.body)})`;
        case 'choose':
          return `${chooseLetter(n)}((${serialize(n.n)}),(${serialize(n.r)}))`;
        case 'hole':
          return `(${serialize(n.fill)})`;
        case 'lim':
          return `lim(${n.v ?? 'x'}\u2192${serialize(n.at)})`;
      }
    })
    .join('');
}

/**
 * The line as the engine reads a written line (`10*9*8/(3*2*1)=120`,
 * `C(10,3)`, `5!`): the same value as `serialize`, with parentheses only where
 * the reading needs them. A denominator of more than one atom is always in
 * parentheses, and a fraction next to a factor (× after it, a number or a
 * group touching it) is grouped whole, so no "/" is ever followed by a bare
 * product (`(990/3)*2*1`, never `990/3*2*1`: nothing to read back). What is
 * sent when he submits a line.
 */
export function toLine(nodes: readonly Node[]): string {
  return nodes
    .map((n, i) => {
      switch (n.k) {
        case 'sym':
          return n.v;
        case 'frac': {
          const num = toLine(n.num);
          const den = toLine(n.den);
          const top = n.num.some(m => isSym(m, '+', '-')) ? `(${num})` : num;
          const bottom = oneAtom(n.den) ? den : `(${den})`;
          const alone =
            (i === 0 ||
              isSym(nodes[i - 1], '+', '-', ...EDGES, ...SET_SEPS) ||
              isLim(nodes[i - 1])) &&
            (i === nodes.length - 1 ||
              isSym(nodes[i + 1], '+', '-', ...EDGES, ...SET_SEPS));
          return alone ? `${top}/${bottom}` : `(${top}/${bottom})`;
        }
        case 'pow':
          return `^(${toLine(n.exp)})`;
        case 'group':
          return `${n.fn ?? n.name ?? ''}(${toLine(n.body)})`;
        case 'choose':
          // Pack V2: the column's two components, «;» between them (a comma may be a decimal).
          return n.f === 'V' ? `col(${toLine(n.n)};${toLine(n.r)})` : `${chooseLetter(n)}(${toLine(n.n)},${toLine(n.r)})`;
        case 'hole':
          return oneAtom(n.fill) ? toLine(n.fill) : `(${toLine(n.fill)})`;
        case 'lim':
          return `lim(${n.v ?? 'x'}\u2192${toLine(n.at)})`;
      }
    })
    .join('');
}

/** One number, letter, group, C(n, r) or blank (with its powers): needs no parentheses. */
function oneAtom(nodes: readonly Node[]): boolean {
  const as = atoms(nodes);
  return (
    as.length === 1 && nodes[0]?.k !== 'frac' && !isSym(nodes[0], ...SIGNS)
  );
}

/** Symbols typed so far (the key trace logged with an answer is separate). */
export const isEmpty = (s: EditorState) => s.root.length === 0;

/**
 * Inverse of `serialize` for lines the editor wrote (the reducer gets only
 * the string); null for anything else (then the parser alone decides).
 */
export function deserialize(raw: string): Node[] | null {
  let i = 0;
  const symbols = SYMBOLS as readonly string[];
  const expect = (c: string) => {
    if (raw[i] !== c) {
      throw new Error(c);
    }
    i += 1;
  };
  const slot = (): Node[] => {
    expect('(');
    const nodes = seq();
    expect(')');
    return nodes;
  };
  const seq = (): Node[] => {
    const nodes: Node[] = [];
    for (;;) {
      const c = raw[i];
      if (c === undefined || c === ')' || c === '/') {
        return nodes;
      }
      // A claim word (pack G1), before the letters it is made of.
      const word = GEO_WORDS.find(w => raw.startsWith(w, i));
      if (word) {
        nodes.push({ k: 'sym', v: word });
        i += word.length;
        continue;
      }
      // Pack V2: a column "col((x),(y))", before the symbols.
      if (raw.startsWith('col((', i)) {
        i += 3;
        expect('(');
        const n = slot();
        expect(',');
        const r = slot();
        expect(')');
        nodes.push({ k: 'choose', n, r, f: 'V' });
        continue;
      }
      // A function group, before the symbols ("tan(" is not t, a, n).
      const fn = FN_KEYS.find(f => raw.startsWith(`${f}(`, i));
      if (fn) {
        i += fn.length;
        nodes.push({ k: 'group', body: slot(), fn });
        continue;
      }
      // A lim head, before the symbols: "lim(" + its variable + "→".
      const lim = /^lim\(([a-z])\u2192/.exec(raw.slice(i));
      if (lim) {
        i += lim[0].length;
        const at = seq();
        expect(')');
        nodes.push(
          lim[1] === 'x' ? { k: 'lim', at } : { k: 'lim', at, v: lim[1]! },
        );
        continue;
      }
      // A printed function's name: f(…).
      if (NAME_LETTERS.includes(c) && raw[i + 1] === '(') {
        i += 1;
        nodes.push({ k: 'group', body: slot(), name: c });
        continue;
      }
      // "C((n),(r))" before the point names C and A (pack G1).
      const choose = (c === 'C' || c === 'A') && raw.startsWith('((', i + 1);
      // 𝒜 is two UTF-16 units (pack G1).
      const wide = raw.codePointAt(i)! > 0xffff ? String.fromCodePoint(raw.codePointAt(i)!) : c;
      if (!choose && symbols.includes(wide)) {
        nodes.push({ k: 'sym', v: wide });
        i += wide.length;
      } else if (c === '^') {
        i += 1;
        nodes.push({ k: 'pow', exp: slot() });
      } else if (c === 'C' || c === 'A') {
        // "C((n),(r))", or "A((n),(r))" for arrangements
        i += 1;
        expect('(');
        const n = slot();
        expect(',');
        const r = slot();
        expect(')');
        nodes.push(
          c === 'A' ? { k: 'choose', n, r, f: 'A' } : { k: 'choose', n, r },
        );
      } else if (c === '(') {
        nodes.push(fracOrGroup());
      } else {
        throw new Error(c);
      }
    }
  };
  // "((a)/(b))" is a fraction; anything else starting with "(" is a group
  // (a group body never holds a top-level "/").
  const fracOrGroup = (): Node => {
    const start = i;
    try {
      expect('(');
      const num = slot();
      expect('/');
      const den = slot();
      expect(')');
      return { k: 'frac', num, den };
    } catch {
      i = start;
      return { k: 'group', body: slot() };
    }
  };
  try {
    const nodes = seq();
    return i === raw.length ? nodes : null;
  } catch {
    return null;
  }
}

export type LineIssueKind =
  | 'empty_slot'
  | 'double_operator'
  | 'operator_at_start'
  | 'operator_at_end'
  | 'power_without_base';

/** A written line (`diagnoseLine`) can also fail on the worksheet's own keys. */
export type WrittenIssueKind =
  | LineIssueKind
  /** A "!" after nothing a factorial can apply to (a number, n, k, a group). */
  | 'factorial_without_base'
  /** A comma not between two digits, or a second comma in one number. */
  | 'misplaced_comma'
  /** An "=" inside a fraction, a group or a blank (only the line has sides). */
  | 'misplaced_equals'
  /** A relation (<, ≤, >, ≥, ⇔) inside a fraction, a group or a blank. */
  | 'misplaced_relation'
  /** « lim » after something on its side (`2 lim f(x)`): it starts a side. */
  | 'lim_not_at_start'
  /** « lim » with nothing after it on its side. */
  | 'lim_without_body';

/** Why a line cannot be read, and where: a slot, or one node of it. */
export interface LineIssue<K extends WrittenIssueKind = LineIssueKind> {
  kind: K;
  path: PathStep[];
  index?: number;
}

const OPERATORS = ['+', '-', '*'];
/** Operators and the "=" (relations) between sides: a sign is never wrapped alone. */
const SIGNS = [...OPERATORS, ...EDGES];
/** The letters of a printed function's name group (f(x), φ(x)): never a key's symbol. */
export const NAME_LETTERS: readonly string[] = [
  'f',
  'g',
  'h',
  'u',
  'v',
  // Pack E (`line.sequence`): sequence terms wₙ and the sums Sₙ, written
  // w(n), S(n) like a printed function (S alone stays the set's S).
  'w',
  'S',
  // Pack D: a primitive written by name, F(2) − F(0); integral sequences I(n).
  'F',
  'G',
  'I',
  'J',
  'K',
  '\u03C6',
  '\u03C8',
];

/** A "," must sit inside one number: a digit on each side, once per number. */
function badComma(nodes: readonly Node[], i: number): boolean {
  if (!isDigit(nodes[i - 1]) || !isDigit(nodes[i + 1])) {
    return true;
  }
  for (let j = i - 1; j >= 0 && !isSym(nodes[j], ...SIGNS); j -= 1) {
    if (isSym(nodes[j], ',')) {
      return true;
    }
    if (!isDigit(nodes[j])) {
      return false;
    }
  }
  return false;
}

/**
 * The first unreadable spot in reading order. Stricter than the parser on
 * purpose: "2×−x" or "x++1" need parentheses on paper too. Parentheses are
 * always paired by the editor, so a missing one cannot happen. Each side of
 * an "=" is read like a line of its own (a − may start it).
 */
export function diagnose(
  nodes: readonly Node[],
  path: PathStep[] = [],
): LineIssue | null {
  // Without the written-line rules only the analysis kinds come out.
  return check(nodes, path, false) as LineIssue | null;
}

/** `diagnose` for a written line: also the comma, "!" and "=" rules. */
export function diagnoseLine(
  nodes: readonly Node[],
): LineIssue<WrittenIssueKind> | null {
  return check(nodes, [], true);
}

function check(
  nodes: readonly Node[],
  path: PathStep[],
  written: boolean,
): LineIssue<WrittenIssueKind> | null {
  for (let i = 0; i < nodes.length; i += 1) {
    const n = nodes[i]!;
    const prev = nodes[i - 1];
    // A lim's subscript may start with the sign of its point (+∞).
    const inAt = path[path.length - 1]?.slot === 'at';
    const op = isSym(n, ...OPERATORS);
    const eq = isSym(n, ...EDGES);
    const sideStart =
      i === 0 || isSym(prev, ...EDGES, ...SET_SEPS) || isLim(prev);
    // « = +∞ »: the + is the sign of the infinity, as a − may be (UX test B4).
    const infSign = isSym(n, '+') && isSym(nodes[i + 1], '∞');
    if (written && eq && path.length > 0) {
      return {
        kind: isSym(n, '=') ? 'misplaced_equals' : 'misplaced_relation',
        path,
        index: i,
      };
    }
    if (written && n.k === 'lim') {
      if (path.length > 0 || !(i === 0 || isSym(prev, ...EDGES))) {
        return { kind: 'lim_not_at_start', path, index: i };
      }
      const next = nodes[i + 1];
      if (next === undefined || isSym(next, ...EDGES)) {
        return { kind: 'lim_without_body', path, index: i };
      }
    }
    if (
      (op && sideStart && !isSym(n, '-') && !(inAt && isSym(n, '+')) && !infSign) ||
      (eq && i === 0)
    ) {
      return { kind: 'operator_at_start', path, index: i };
    }
    if ((op && isSym(prev, ...OPERATORS)) || (eq && isSym(prev, ...SIGNS))) {
      return { kind: 'double_operator', path, index: i };
    }
    if (n.k === 'pow' && (sideStart || isSym(prev, ...OPERATORS))) {
      return { kind: 'power_without_base', path, index: i };
    }
    if (
      written &&
      isSym(n, '!') &&
      !(
        isDigit(prev) ||
        isSym(prev, 'n', 'k', 'm') ||
        prev?.k === 'group' ||
        prev?.k === 'hole'
      )
    ) {
      return { kind: 'factorial_without_base', path, index: i };
    }
    if (written && isSym(n, ',') && badComma(nodes, i)) {
      return { kind: 'misplaced_comma', path, index: i };
    }
    for (const name of slotsOf(n)) {
      const inner = slotOf(n, name);
      const at = [...path, { i, slot: name }];
      const issue =
        inner.length === 0
          ? { kind: 'empty_slot' as const, path: at }
          : check(inner, at, written);
      if (issue) {
        return issue;
      }
    }
    if (
      ((op || eq) && i === nodes.length - 1) ||
      (op && isSym(nodes[i + 1], ...EDGES))
    ) {
      return { kind: 'operator_at_end', path, index: i };
    }
  }
  return null;
}

export interface FromOptions {
  /**
   * A written line (the worksheet, his own earlier lines): sides joined by
   * "=", the counting notation C(n,k) / C(n;k) and n!, the decimal comma.
   * Off (default): the reading of the analysis lines, unchanged.
   */
  line?: boolean;
}

/**
 * A parsed expression as editor nodes (copy the previous line or the start
 * expression into the editor). Parentheses only where the reading needs
 * them, as in the rendered formula; null for what the keys cannot write
 * (decimals; decimals are fine in a written line; π has its key). Functions become
 * function groups, exp(u) becomes e^(u).
 */
export function fromExpression(
  src: string,
  variables: readonly string[],
  opts: FromOptions = {},
): Node[] | null {
  if (opts.line) {
    return fromLine(src, variables);
  }
  const r = parseExpression(src, { variables: [...variables] });
  return r.ok ? fromAst(r.ast, PLAIN) : null;
}

interface AstCtx {
  /** Placeholder name -> the nodes it stands for (a C(n, r), a factorial). */
  parts: ReadonlyMap<string, Node[]>;
  /** The decimal comma can be written. */
  comma: boolean;
}

const PLAIN: AstCtx = { parts: new Map(), comma: false };

/**
 * Names the parser reads as variables while a C( ), a "!", ∞, α or a
 * printed f(…) is held aside: private-use characters no student types (pack
 * B2, `line.capital_letters`: X, Y, L are his own letters on some steps).
 */
const HELD = PLACEHOLDERS;

/** Index of the ")" that closes the "(" at `open`, or -1. */
function closing(s: string, open: number): number {
  let depth = 0;
  for (let i = open; i < s.length; i += 1) {
    depth += s[i] === '(' ? 1 : s[i] === ')' ? -1 : 0;
    if (depth === 0) {
      return i;
    }
  }
  return -1;
}

/**
 * "a=b<c⇔d": each side read on its own, joined by its "=" or relation
 * symbol (split at depth 0, so a lim head is never cut).
 */
function fromLine(src: string, variables: readonly string[]): Node[] | null {
  const parts = new Map<string, Node[]>();
  const out: Node[] = [];
  let depth = 0;
  let start = 0;
  const sides: { text: string; edge: string | null }[] = [];
  for (let i = 0; i < src.length; i += 1) {
    const c = src[i]!;
    depth += c === '(' ? 1 : c === ')' ? -1 : 0;
    if (depth === 0 && (EDGES.includes(c) || SET_SEPS.includes(c))) {
      sides.push({ text: src.slice(start, i), edge: c });
      start = i + 1;
    }
  }
  sides.push({ text: src.slice(start), edge: null });
  for (let k = 0; k < sides.length; k += 1) {
    const { text, edge } = sides[k]!;
    // Set notation (pack B1): nothing between two of its separators («]∪[»).
    const besideSet =
      (edge !== null && SET_SEPS.includes(edge)) ||
      (k > 0 && SET_SEPS.includes(sides[k - 1]!.edge ?? ''));
    const nodes =
      besideSet && text.trim() === '' ? [] : fromSide(text, variables, parts);
    if (!nodes) {
      return null;
    }
    out.push(...nodes, ...(edge ? [{ k: 'sym' as const, v: edge }] : []));
  }
  return out;
}

/**
 * One side: C( ) and "!" are read first and held aside under a placeholder
 * name (the parser has no grammar for them), then the parser reads the rest.
 */
function fromSide(
  side: string,
  variables: readonly string[],
  parts: Map<string, Node[]>,
): Node[] | null {
  const hold = (nodes: Node[]): string | null => {
    const name = HELD[parts.size];
    if (name !== undefined) {
      parts.set(name, nodes);
    }
    return name ?? null;
  };
  const read = (text: string): Node[] | null => {
    const r = parseExpression(text, {
      variables: [...variables, ...parts.keys()],
    });
    return r.ok ? fromAst(r.ast, { parts, comma: true }) : null;
  };
  let text = '';
  let i = 0;
  // A lim head, held aside first: its subscript, then the body as a side.
  const lim = /^\s*lim\(([a-z])\u2192/.exec(side);
  if (lim) {
    const open = side.indexOf('(');
    const close = closing(side, open);
    if (close < 0) {
      return null;
    }
    const at = fromAt(side.slice(lim[0].length, close), variables, parts);
    const body = side.slice(close + 1);
    const rest = body.trim() === '' ? [] : fromSide(body, variables, parts);
    if (!at || !rest) {
      return null;
    }
    return [
      lim[1] === 'x' ? { k: 'lim', at } : { k: 'lim', at, v: lim[1]! },
      ...rest,
    ];
  }
  while (i < side.length) {
    const c = side[i]!;
    if (c === '\u221E' || c === '\u03B1' || SET_ATOMS.includes(c)) {
      const name = hold([{ k: 'sym', v: c }]);
      if (!name) {
        return null;
      }
      text += name;
      i += 1;
    } else if (
      NAME_LETTERS.includes(c) &&
      side[i + 1] === '(' &&
      !/[A-Za-z]/.test(side[i - 1] ?? '')
    ) {
      // A printed function's name: f(…), its argument read as a side.
      const close = closing(side, i + 1);
      const body = close < 0 ? null : fromSide(side.slice(i + 2, close), variables, parts);
      const name = body && hold([{ k: 'group', body, name: c }]);
      if (!name) {
        return null;
      }
      text += name;
      i = close + 1;
    } else if ((c === 'C' || c === 'A') && side[i + 1] === '(') {
      const close = closing(side, i + 1);
      const body = close < 0 ? '' : side.slice(i + 2, close);
      const args = body.split(body.includes(';') ? ';' : ',');
      const n = args.length === 2 ? fromSide(args[0]!, variables, parts) : null;
      const r = n && fromSide(args[1]!, variables, parts);
      const name =
        r &&
        hold([
          c === 'A'
            ? { k: 'choose', n: n!, r, f: 'A' }
            : { k: 'choose', n: n!, r },
        ]);
      if (!name) {
        return null;
      }
      text += name;
      i = close + 1;
    } else if (c === '!') {
      // The factorial of what was just written: a number, a letter or a group.
      const m = /(?:[0-9]+|[nk]|\))\s*$/.exec(text);
      if (!m) {
        return null;
      }
      let start = m.index;
      let base: Node[] | null;
      if (m[0].trim() === ')') {
        start = text.lastIndexOf('(', start);
        while (start >= 0 && closing(text, start) !== m.index) {
          start = text.lastIndexOf('(', start - 1);
        }
        const inner = start < 0 ? null : read(text.slice(start + 1, m.index));
        base = inner && [{ k: 'group', body: inner }];
      } else {
        base = [...m[0].trim()].map(v => ({ k: 'sym' as const, v }));
      }
      const name = base && hold([...base, { k: 'sym', v: '!' }]);
      if (!name) {
        return null;
      }
      text = text.slice(0, start) + name;
      i += 1;
    } else {
      text += c;
      i += 1;
    }
  }
  return read(text);
}

/** A lim's subscript (`+∞`, `−∞`, `1⁺`, `0⁻`, `1/2`): its sign and marks as symbols. */
function fromAt(
  text: string,
  variables: readonly string[],
  parts: Map<string, Node[]>,
): Node[] | null {
  let t = text.trim();
  let mark: Node[] = [];
  if (t.endsWith('\u207A') || t.endsWith('\u207B')) {
    mark = [{ k: 'sym', v: t.slice(-1) }];
    t = t.slice(0, -1);
  }
  if (t === '') {
    return mark.length > 0 ? null : [];
  }
  const inf = /^([+-]?)\u221E$/.exec(t);
  if (inf) {
    return [
      ...(inf[1] ? [{ k: 'sym' as const, v: inf[1] }] : []),
      { k: 'sym', v: '\u221E' },
    ];
  }
  const plus = t.startsWith('+') ? [{ k: 'sym' as const, v: '+' }] : [];
  const nodes = fromSide(plus.length > 0 ? t.slice(1) : t, variables, parts);
  return nodes && [...plus, ...nodes, ...mark];
}

function fromAst(n: Expr, ctx: AstCtx): Node[] | null {
  const group = (inner: Node[] | null): Node[] | null =>
    inner && [{ k: 'group', body: inner }];
  const wrapIf = (c: Expr, wrap: boolean) =>
    wrap ? group(fromAst(c, ctx)) : fromAst(c, ctx);
  const symbols = SYMBOLS as readonly string[];
  switch (n.type) {
    case 'num':
      return /^[0-9]+$/.test(n.text) ||
        (ctx.comma && /^[0-9]+\.[0-9]+$/.test(n.text))
        ? [...n.text.replace('.', ',')].map(v => ({ k: 'sym' as const, v }))
        : null;
    case 'const':
      return n.name === 'e'
        ? [{ k: 'sym', v: 'e' }]
        : n.name === 'pi'
        ? [{ k: 'sym', v: '\u03C0' }]
        : null;
    case 'var':
      return (
        ctx.parts.get(n.name) ??
        (symbols.includes(n.name) ? [{ k: 'sym', v: n.name }] : null)
      );
    case 'call': {
      const arg = fromAst(n.arg, ctx);
      if (!arg) {
        return null;
      }
      // exp(u) is written as the keys write it: e^(u).
      return n.fn === 'exp'
        ? [
            { k: 'sym', v: 'e' },
            { k: 'pow', exp: arg },
          ]
        : [{ k: 'group', body: arg, fn: n.fn }];
    }
    case 'unary': {
      const arg = wrapIf(
        n.arg,
        precedence(n.arg) === 1 || n.arg.type === 'unary',
      );
      return arg && [{ k: 'sym', v: n.op }, ...arg];
    }
    case 'binary': {
      const { op, left, right } = n;
      if (op === '/') {
        const num = fromAst(left, ctx);
        const den = fromAst(right, ctx);
        return num && den && [{ k: 'frac', num, den }];
      }
      if (op === '^') {
        const base = wrapIf(left, precedence(left) < 5);
        const exp = fromAst(right, ctx);
        return base && exp && [...base, { k: 'pow', exp }];
      }
      const isFrac = (c: Expr) => c.type === 'binary' && c.op === '/';
      const l =
        op === '*'
          ? wrapIf(left, !isFrac(left) && precedence(left) === 1)
          : fromAst(left, ctx);
      const r =
        op === '*'
          ? wrapIf(
              right,
              // A sum or a signed factor on the right of × needs parentheses.
              precedence(right) === 1 || right.type === 'unary',
            )
          : wrapIf(
              right,
              right.type === 'unary' || (op === '-' && precedence(right) === 1),
            );
      if (!l || !r) {
        return null;
      }
      return n.implicit ? [...l, ...r] : [...l, { k: 'sym', v: op }, ...r];
    }
  }
}
