/**
 * A scalar-product line (pack V, slice V4, `tpl.ps_values`:
 * docs/content/PACK_V_PLAN.md (b)), judged on the figure by
 * src/engine/scalarProduct.ts:
 *
 * «→AB·→AC = 4 × 3 × cos(π/3) = 6», «BC² = AB² + AC² − 2→AB·→AC = 13»,
 * «→AB·→AM = →AB·(→AC + →CM) = 6 + →AB·→CM» (an identity: M is free, so each
 * «=» is tested in every position of M), «θ = arccos(−1/2) = 2π/3».
 *
 * The verdicts are the ones of an exact line (exprLine.ts), as a value line
 * of pack G1 (geoLine.ts): a right line is a step on the way; the step is
 * finished by a line that names the asked quantity and ends on one of the
 * content's final forms (a number written as the content writes it, or an
 * expression such as «6 + →AB·→CM», compared up to order). A wrong link is
 * named by the content's known wrong lines, then by the engine's slips
 * (PS_SLIPS: the cosine forgotten, the sign of a scalar product, a square for
 * its root).
 *
 * Nothing here grades: it says what the line is.
 */
import { parseExpression, sameForm } from '../engine/expression';
import {
  canon,
  hasFigure,
  psPlain,
  psSame,
  psSlip,
  readPsLine,
  psArrowsForgotten,
  readPsSide,
  type PsNode,
  type PsScope,
} from '../engine/scalarProduct';
import type { NamedVectors } from '../engine/vectors';
import type { ExprSpec, ExprVerdict } from './exprLine';
import { figureFromArg, type GeoFigureArg } from './geoLine';

/** What a scalar-product step adds to its figure: its named vectors and named angles. */
export interface PsArg {
  named?: NamedVectors;
  /** «θ l'angle géométrique de u et v»: θ → [the two vectors, as the line writes them]. */
  angles?: Readonly<Record<string, readonly [string, string]>>;
}

export const psScopeOf = (geo: GeoFigureArg): PsScope => {
  const fig = figureFromArg(geo);
  return {
    names: fig.names,
    ...(geo.ps?.named && { named: geo.ps.named }),
    ...(geo.ps?.angles && { angles: geo.ps.angles }),
  };
};

const squash = (s: string): string => s.replace(/\s+/g, '');

/** A side written as a number only, in the safe parser's syntax (for the final-form test). */
function numberForm(text: string): ReturnType<typeof parseExpression> | null {
  const s = psPlain(text);
  if (/[A-Za-z]/.test(s.replace(/sqrt|cos|sin|pi/g, ''))) {
    return null;
  }
  const p = parseExpression(s.replace(/,/g, '.'), { variables: [] });
  return p.ok ? p : null;
}

/** Is `end` written as the final form `goal` (a number as written, or an expression up to order)? */
export function psFinalForm(endText: string, end: PsNode, goal: string, scope: PsScope): boolean {
  const g = readPsSide(goal, scope);
  if (!g) {
    return false;
  }
  if (!hasFigure(g)) {
    if (hasFigure(end)) {
      return false;
    }
    const a = numberForm(endText);
    const b = numberForm(goal);
    return a !== null && b !== null && a.ok && b.ok && sameForm(a.ast, b.ast);
  }
  return canon(end) === canon(g);
}

/** A scalar-product line on the figure (`spec.geo.ps` set): the verdict of an exact line. */
export function judgePsLine(spec: ExprSpec, accepted: readonly string[], typed: string): ExprVerdict {
  // «= 6» on its own line continues the line before, like «6».
  const raw = typed.replace(/^\s*=/, '');
  const geo = spec.geo!;
  const fig = figureFromArg(geo);
  const scope = psScopeOf(geo);
  if (raw.trim() === '') {
    return { kind: 'unreadable' };
  }
  const last = accepted[accepted.length - 1];
  if (last !== undefined && squash(last) === squash(raw)) {
    return { kind: 'unchanged' };
  }
  const ref = readPsSide(spec.ref, scope);
  if (!ref) {
    throw new Error(`content quantity does not read: ${spec.ref}`);
  }
  const texts = psPlain(raw).split('=');
  const sides = readPsLine(raw, scope);
  if (!sides) {
    return { kind: 'unreadable' };
  }
  const isRef = (s: PsNode) => canon(s) === canon(ref);
  // «AB·AC = 6»: the asked scalar product with its arrows left off.
  // Only with a dot between the names: «AB × AC = 12» is a true line about lengths.
  if (/[A-Z]\s*[\u00B7\u22C5\u2219.]\s*[A-Z]/.test(raw) && sides.some(x => psArrowsForgotten(x, ref))) {
    return { kind: 'wrong', slip: 'ps_lengths_product', where: 'whole' };
  }
  const before = (() => {
    if (last === undefined) {
      return ref;
    }
    const prev = readPsLine(last, scope);
    return prev?.[prev.length - 1] ?? ref;
  })();
  // A lone side continues his last line (or the asked quantity).
  const chain = sides.length === 1 ? [before, sides[0]!] : sides;
  let undetermined = false;
  for (let k = 1; k < chain.length; k++) {
    const r = psSame(fig, chain[k - 1]!, chain[k]!, scope);
    if (r === 'unknown') {
      undetermined = true;
      continue;
    }
    if (r === 'no') {
      const slip =
        spec.knownWrong.find(w => {
          const ws = readPsSide(w.expr, scope);
          return ws !== null && psSame(fig, ws, chain[k]!, scope) === 'yes';
        })?.id ?? psSlip(fig, chain[k - 1]!, chain[k]!, scope) ?? undefined;
      if (sides.length === 1 || slip !== undefined) {
        return { kind: 'wrong', ...(slip !== undefined && { slip }), where: 'whole' };
      }
      return { kind: 'mismatch', at: k - 1 };
    }
  }
  if (undetermined) {
    return { kind: 'undetermined' };
  }
  const end = chain[chain.length - 1]!;
  const endText = texts[texts.length - 1]!;
  const reachedForm = spec.goals.some(g => psFinalForm(endText, end, g, scope));
  // The step's quantity must be on this line, or begin an earlier one.
  const named =
    chain.some(isRef) ||
    accepted.some(a => {
      const s = readPsLine(a, scope);
      return s !== null && s.some(isRef);
    });
  const valueOk = psSame(fig, end, ref, scope) === 'yes';
  const final = reachedForm && named && valueOk;
  if (final && spec.given === true) {
    const worked = accepted.length > 0 || chain.some(s => !isRef(s) && s !== end);
    if (!worked) {
      return { kind: 'skipped', what: 'start' };
    }
  }
  return {
    kind: 'accepted',
    final,
    jumped: final && accepted.length === 0 && chain.length <= 2,
  };
}

/** Does a written expression equal the step's quantity on the figure (content checks)? */
export function psEqualsRef(spec: ExprSpec, expr: string): boolean {
  const geo = spec.geo!;
  const fig = figureFromArg(geo);
  const scope = psScopeOf(geo);
  const a = readPsSide(expr, scope);
  const b = readPsSide(spec.ref, scope);
  return a !== null && b !== null && psSame(fig, a, b, scope) === 'yes';
}
