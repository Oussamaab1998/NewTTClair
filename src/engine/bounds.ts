/**
 * An encadrement deduced from a given one (pack B2-line, `tpl.numbers`):
 * «On donne 2,236 < √5 < 2,237. Donner un encadrement de b = √5 − 2.»
 *
 * His claim must follow from the given encadrement, not only be true: an
 * inequality he writes with the given number («2,236 − 2 < √5 − 2») must
 * hold for EVERY value of √5 between 2,236 and 2,237, so a slip on a bound
 * is refused even when the true √5 happens to satisfy it. Equalities
 * («a² = 9 + 4√5») and links without the given number are read at the true
 * values, as on any numbers line.
 *
 * How: the given number is replaced in each side by a hidden letter, decided
 * at several values across the given interval (its ends moved in by 10⁻⁴ of
 * its width, its middle, and between): the expressions of school
 * encadrements are monotone on so short an interval, so their extremes are
 * at the ends.
 */
import { evaluateReal, parseExpression, sameForm } from './expression';
import type { Node } from './expression';
import { EngineError } from './rational';

/** The hidden letter: never typed (the parser reads no «_»). */
export const BOUND_LETTER = '__bound';

export interface BoundedGiven {
  /** The given number, in the engine's syntax (`sqrt(5)`). */
  of: string;
  from: number;
  to: number;
}

/** The given number as a node (`sqrt(5)`). */
export function givenNode(of: string): Node {
  const p = parseExpression(of, { variables: [] });
  if (!p.ok) {
    throw new EngineError(`bounds: the given number ${of} does not read`);
  }
  return p.ast;
}

/** The given number's true value, and the values its letter takes across the interval. */
export function boundedCases(g: BoundedGiven): { at: number; cases: number[] } {
  const at = evaluateReal(givenNode(g.of));
  if (!(g.from < g.to) || !(g.from < at && at < g.to)) {
    throw new EngineError(`bounds: ${g.of} is not between ${g.from} and ${g.to}`);
  }
  const w = g.to - g.from;
  return { at, cases: [1e-4, 0.25, 0.5, 0.75, 1 - 1e-4].map(t => g.from + t * w) };
}

/** The node with every writing of the given number replaced by the hidden letter. */
export function withLetter(node: Node, of: Node): Node {
  if (sameForm(node, of)) {
    return { type: 'var', name: BOUND_LETTER };
  }
  switch (node.type) {
    case 'unary':
      return { ...node, arg: withLetter(node.arg, of) };
    case 'binary':
      return { ...node, left: withLetter(node.left, of), right: withLetter(node.right, of) };
    case 'call':
      return { ...node, arg: withLetter(node.arg, of) };
    default:
      return node;
  }
}

/** Is the given number written in this side? */
export function hasBoundLetter(node: Node): boolean {
  switch (node.type) {
    case 'var':
      return node.name === BOUND_LETTER;
    case 'unary':
    case 'call':
      return hasBoundLetter(node.arg);
    case 'binary':
      return hasBoundLetter(node.left) || hasBoundLetter(node.right);
    default:
      return false;
  }
}
