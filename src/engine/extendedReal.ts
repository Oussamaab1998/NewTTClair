/**
 * The extended reals of a written line (docs/LIM_RELATION_LINES_PLAN.md 1.3
 * and 2.1): a value side (`+∞`, `−∞`, `1/(0 + ∞)`, `0/(0 + 1)`) or a form
 * side (`∞/∞`, `+∞ − ∞`, `0 × ∞`, `0/0`), as the line reader
 * (src/method/lineSides.ts) needs them. The parser never reads ∞: the reader
 * holds it aside as a letter whose value here is an infinity with no sign
 * (`∞` written bare), and a sign written before it gives it one.
 *
 * There is ONE ∞-table in the engine: the limit engine's
 * (`evaluateExtended` in ./limit.ts, the operation theorems a student uses,
 * with the side of a 0 where the table knows it). This module only adapts
 * it to the reader's shape: a bare ∞ keeps no sign (the note asks
 * «+∞ ولا −∞؟»), and counts as +∞ inside a calculation; a finite value is
 * exact when the line's numbers give a rational (also through e⁰ = 1,
 * ln 1 = 0: `exactValue`). The form names are the limit engine's
 * (`inf-inf`, `0*inf`, `inf/inf`, `0/0`, and `1^inf`, `0^0`, `inf^0`).
 */
import type * as Q from './rational';
import type { Node } from './expression';
import { exactValue } from './exactValue';
import {
  evaluateExtended as limitTable,
  type ExtValue,
  type IndeterminateForm,
} from './limit';

/** The indeterminate forms a line may name (the limit engine's names). */
export type Form = IndeterminateForm;

export type XReal =
  | { k: 'num'; v: number; exact: Q.Fraction | null }
  /** sign 0: ∞ written with no sign (a value «+∞ ولا −∞؟»; +∞ in a calculation). */
  | { k: 'inf'; sign: 1 | -1 | 0 }
  | { k: 'form'; form: Form }
  /** No value: k/0, ln of a negative, sin at ∞... */
  | { k: 'undef' };

const UNDEF: XReal = { k: 'undef' };

/** The reader's value as an operand of the limit engine's table (a bare ∞ is +∞). */
function toTable(v: XReal): ExtValue {
  switch (v.k) {
    case 'num':
      return { kind: 'value', value: v.v, exact: v.exact };
    case 'inf':
      return { kind: 'infinity', sign: v.sign === 0 ? 1 : v.sign };
    case 'form':
      return { kind: 'form', form: v.form };
    case 'undef':
      return { kind: 'undefined' };
  }
}

function fromTable(v: ExtValue): XReal {
  switch (v.kind) {
    case 'value':
      return Number.isFinite(v.value)
        ? { k: 'num', v: v.value, exact: v.exact }
        : UNDEF;
    case 'infinity':
      return { k: 'inf', sign: v.sign };
    case 'form':
      return { k: 'form', form: v.form };
    case 'undefined':
      return UNDEF;
  }
}

/**
 * The extended-real value of a side with no variable, the held letters
 * standing for their values (`{ W: { k: 'inf', sign: 0 } }` for ∞).
 */
export function evaluateExtended(
  node: Node,
  scope: Readonly<Record<string, XReal>> = {},
): XReal {
  // ∞ alone: its sign is what he wrote (none).
  if (node.type === 'var') {
    return scope[node.name] ?? UNDEF;
  }
  const table: Record<string, ExtValue> = {};
  for (const [k, v] of Object.entries(scope)) {
    table[k] = toTable(v);
  }
  const r = fromTable(limitTable(node, table));
  if (r.k === 'num' && r.exact === null && Object.keys(scope).length === 0) {
    const q = exactValue(node);
    return q ? { ...r, exact: q } : r;
  }
  return r;
}
