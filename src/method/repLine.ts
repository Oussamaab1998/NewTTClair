/**
 * A repère line (pack V, slice V2 «Dans un repère», `tpl.analytic_geometry`:
 * docs/content/PACK_V_PLAN.md (b), the owner's mockup A), judged by
 * src/engine/repere.ts on the figure's fixed coordinates:
 *
 * - a VALUE line (`repere_values`): the components of a vector
 *   «→AB = (2 − (−2) ; 3 − 1) = (4 ; 2)» (the pair as a column), a point
 *   «K((−2 + 4)/2 ; (1 + (−1))/2) = K(1 ; 0)», a distance «AB = √(4² + 2²) =
 *   2√5», det(→u, →v), a point from a condition with x and y its unknown
 *   coordinates («→AD = →BC», «x + 2 = 2», «D(0 ; −3)»). Each « = » must
 *   hold; the step is finished by a line that names the asked quantity and
 *   ends on one of the content's final forms.
 * - an EQUATION line (`repere_equations`): a line or a circle in a free point
 *   M(x ; y), judged as a set of points: «det(→AM, →AB) = 0 ⟺ 2x − 4y + 8 = 0
 *   ⟺ x − 2y + 4 = 0». Every equation must have the step's points; identities
 *   «det(→AM, →AB) = 2x − 4y + 8» are steps on the way; the step is finished
 *   by an equation written in the asked form (cartesian, reduced, centre and
 *   radius, expanded).
 *
 * The verdicts are the ones of an exact line (exprLine.ts), as pack G1's value
 * lines and pack V4's scalar-product lines: the board treats it as one.
 *
 * Nothing here grades: it says what the line is.
 */
import {
  equationForm,
  identity,
  linkHolds,
  readRepLine,
  readRepSide,
  repPlain,
  repScope,
  repSlip,
  repValue,
  sameEquation,
  sameFinalForm,
  sameName,
  unknownEnv,
  type EquationForm,
  type RepAst,
  type RepScope,
} from '../engine/repere';
import type { NamedVectors } from '../engine/vectors';
import type { ExprSpec, ExprVerdict } from './exprLine';
import { figureFromArg, type GeoFigureArg } from './geoLine';
import type { VecArrow } from './vectorLine';

/** What a repère step adds to its figure. */
export interface RepArg {
  named?: NamedVectors;
  /** «On note D(x ; y)»: x and y are this point's coordinates (a point from a condition). */
  unknown?: string;
  /** An equation step: the free point M(x ; y) and the form of the final line. */
  free?: string;
  equation?: EquationForm;
  /** The step's quantity has no name he can write (the midpoint of [BD]): any start counts. */
  nameless?: boolean;
  /** With `unknown`: the point where two lines meet (linear equations true at it are steps). */
  meet?: boolean;
}

export function repScopeOf(geo: GeoFigureArg): RepScope {
  const fig = figureFromArg(geo);
  const pos = fig.positions[0]!;
  const coords = new Map<string, readonly [number, number]>();
  for (const n of fig.names) {
    const p = pos.get(n);
    if (p) {
      coords.set(n, [p.x, p.y]);
    }
  }
  const r = geo.rep ?? {};
  // The free point M(x ; y) of an equation need not be drawn.
  if (r.free !== undefined && !coords.has(r.free)) {
    coords.set(r.free, [0, 0]);
  }
  return repScope(coords, {
    ...(r.named && { named: r.named }),
    ...(r.unknown !== undefined && { unknown: r.unknown }),
    ...(r.free !== undefined && { free: r.free }),
    ...(r.meet === true && { meet: true }),
  });
}

const squash = (s: string): string => s.replace(/\s+/g, '');

const kindOf = (a: RepAst, scope: RepScope): 'pair' | 'number' | null => {
  const env = unknownEnv(scope) ?? (scope.free !== undefined ? { x: 0.37, y: -1.21 } : null);
  const v = repValue(a, scope, env);
  return v === null ? null : typeof v === 'number' ? 'number' : 'pair';
};

/** The chain to judge: a lone side continues his last line, or names itself (K(1 ; 0)). */
function chainOf(sides: RepAst[], before: RepAst | null, ref: RepAst, scope: RepScope): RepAst[] {
  if (sides.length !== 1) {
    return sides;
  }
  const s = sides[0]!;
  if (s.t === 'labelled') {
    return [s.head, s];
  }
  const k = kindOf(s, scope);
  const start = [before, ref].find(x => x !== null && kindOf(x, scope) === k) ?? before ?? ref;
  return [start, s];
}

// ---------------------------------------------------------------------------
// Value lines.

function judgeValues(spec: ExprSpec, scope: RepScope, accepted: readonly string[], typed: string): ExprVerdict {
  const rep = spec.geo!.rep!;
  const ref = readRepSide(spec.ref, scope);
  if (!ref) {
    throw new Error(`content quantity does not read: ${spec.ref}`);
  }
  const sides = readRepLine(typed, scope);
  if (!sides) {
    return { kind: 'unreadable' };
  }
  const last = accepted[accepted.length - 1];
  const prev = last !== undefined ? readRepLine(last.replace(/^\s*=/, ''), scope) : null;
  const chain = chainOf(sides, prev?.[prev.length - 1] ?? null, ref, scope);
  let undetermined = false;
  for (let k = 1; k < chain.length; k++) {
    const a = chain[k - 1]!;
    const b = chain[k]!;
    const r = linkHolds(a, b, scope);
    if (r === 'unknown') {
      undetermined = true;
      continue;
    }
    if (r === 'no') {
      const slip =
        spec.knownWrong.find(w => {
          const ws = readRepSide(w.expr, scope);
          return ws !== null && linkHolds(ws, b, scope) === 'yes';
        })?.id ??
        repSlip(a, b, scope) ??
        undefined;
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
  const isRef = (s: RepAst): boolean => sameName(s, ref);
  const reachedForm = spec.goals.some(g => {
    const gs = readRepSide(g, scope);
    return gs !== null && sameFinalForm(end, gs);
  });
  const named =
    rep.nameless === true ||
    chain.some(isRef) ||
    accepted.some(l => (readRepLine(l.replace(/^\s*=/, ''), scope) ?? []).some(isRef));
  const valueOk = linkHolds(end, ref, scope) === 'yes';
  // A nameless step (his start is any expression): a chain that ends on a known wrong value names the slip.
  if (rep.nameless === true && !valueOk) {
    const slip = spec.knownWrong.find(w => {
      const ws = readRepSide(w.expr, scope);
      return ws !== null && linkHolds(ws, end, scope) === 'yes';
    })?.id;
    if (slip !== undefined) {
      return { kind: 'wrong', slip, where: 'whole' };
    }
  }
  const final = reachedForm && named && valueOk;
  if (final && spec.given === true) {
    // Work shown: an earlier line, or a side that is neither the name alone nor a final form.
    const finalForm = (s: RepAst) => spec.goals.some(g => {
      const gs = readRepSide(g, scope);
      return gs !== null && sameFinalForm(s, gs);
    });
    const worked = accepted.length > 0 || chain.some(s => !(isRef(s) && s.t !== 'labelled') && !finalForm(s));
    if (!worked) {
      return { kind: 'skipped', what: 'start' };
    }
  }
  return { kind: 'accepted', final, jumped: final && accepted.length === 0 && chain.length <= 2 };
}

// ---------------------------------------------------------------------------
// Equation lines.

/** The clauses of a line «… ⟺ … ⟺ …», without the definition «M ∈ (AB)». */
const clausesOf = (typed: string): string[] =>
  repPlain(typed)
    .split(/⟺|⇔|<=>/)
    .filter(c => c !== '' && !c.includes('∈'));

type Clause = { kind: 'identity' } | { kind: 'equation'; a: RepAst; b: RepAst; last: boolean } | { kind: 'bad' };

function clause(text: string, scope: RepScope): Clause | null {
  const sides = readRepLine(text, scope);
  if (!sides || sides.length < 2) {
    return null;
  }
  let eq: { a: RepAst; b: RepAst; last: boolean } | null = null;
  for (let k = 1; k < sides.length; k++) {
    if (identity(sides[k - 1]!, sides[k]!, scope)) {
      continue;
    }
    if (eq) {
      return { kind: 'bad' };
    }
    eq = { a: sides[k - 1]!, b: sides[k]!, last: k === sides.length - 1 };
  }
  return eq ? { kind: 'equation', ...eq } : { kind: 'identity' };
}

function judgeEquation(spec: ExprSpec, scope: RepScope, accepted: readonly string[], typed: string): ExprVerdict {
  const form = spec.geo!.rep!.equation!;
  const target = readRepLine(spec.ref, scope);
  if (!target || target.length !== 2) {
    throw new Error(`content equation does not read: ${spec.ref}`);
  }
  const [ta, tb] = target as [RepAst, RepAst];
  const texts = clausesOf(typed);
  if (texts.length === 0) {
    return { kind: 'unreadable' };
  }
  const clauses: Clause[] = [];
  for (const t of texts) {
    const c = clause(t, scope);
    if (!c) {
      return { kind: 'unreadable' };
    }
    clauses.push(c);
  }
  for (const c of clauses) {
    if (c.kind === 'bad') {
      return { kind: 'wrong', where: 'whole' };
    }
    if (c.kind === 'equation' && !sameEquation(c.a, c.b, ta, tb, scope)) {
      const slip = spec.knownWrong.find(w => {
        const ws = readRepLine(w.expr, scope);
        return ws !== null && ws.length === 2 && sameEquation(c.a, c.b, ws[0]!, ws[1]!, scope);
      })?.id;
      return { kind: 'wrong', ...(slip !== undefined && { slip }), where: 'whole' };
    }
  }
  const lastClause = clauses[clauses.length - 1]!;
  const final = lastClause.kind === 'equation' && lastClause.last && equationForm(lastClause.a, lastClause.b, form);
  if (final && spec.given === true && accepted.length === 0 && clauses.length === 1) {
    return { kind: 'skipped', what: 'start' };
  }
  return { kind: 'accepted', final, jumped: final && accepted.length === 0 && clauses.length === 1 };
}

/** A repère line on the figure (`spec.geo.rep` set): the verdict of an exact line. */
export function judgeRepLine(spec: ExprSpec, accepted: readonly string[], raw: string): ExprVerdict {
  // «= (4 ; 2)» on its own line continues the line before, like «(4 ; 2)».
  const typed = raw.replace(/^\s*=/, '');
  if (typed.trim() === '') {
    return { kind: 'unreadable' };
  }
  const last = accepted[accepted.length - 1];
  if (last !== undefined && squash(last) === squash(raw)) {
    return { kind: 'unchanged' };
  }
  const scope = repScopeOf(spec.geo!);
  return spec.geo!.rep!.equation !== undefined ? judgeEquation(spec, scope, accepted, typed) : judgeValues(spec, scope, accepted, typed);
}

/** Does a written expression (an equation on an equation step) equal the step's quantity (content checks)? */
export function repEqualsRef(spec: ExprSpec, expr: string): boolean {
  const scope = repScopeOf(spec.geo!);
  if (spec.geo!.rep!.equation !== undefined) {
    const t = readRepLine(spec.ref, scope);
    const e = readRepLine(expr, scope);
    return t !== null && e !== null && t.length === 2 && e.length === 2 && sameEquation(e[0]!, e[1]!, t[0]!, t[1]!, scope);
  }
  const a = readRepSide(expr, scope);
  const b = readRepSide(spec.ref, scope);
  return a !== null && b !== null && linkHolds(a, b, scope) === 'yes';
}

// ---------------------------------------------------------------------------
// The arrows the figure draws after «Vérifier» (mockup A: on the grid, as a
// staircase «+4 →, +2 ↑»).

function vectorsIn(a: RepAst, named: NamedVectors, out: { from: string; to: string }[]): void {
  switch (a.t) {
    case 'vec':
      out.push({ from: a.from, to: a.to });
      return;
    case 'named': {
      const pq = named[a.name];
      if (pq) {
        out.push({ from: pq[0], to: pq[1] });
      }
      return;
    }
    case 'labelled':
      vectorsIn(a.head, named, out);
      return;
    case 'pair':
    case 'det':
    case 'add':
    case 'sub':
    case 'mul':
    case 'div':
    case 'pow':
      vectorsIn(a.a, named, out);
      vectorsIn(a.b, named, out);
      return;
    case 'neg':
    case 'paren':
    case 'fn':
      vectorsIn(a.a, named, out);
      return;
    default:
      return;
  }
}

/**
 * The vectors of his line to draw on the grid (null: nothing to draw): the
 * vectors he wrote, and the step's own vector; plain when the line is right,
 * dashed when it is wrong (the true vector: «from B to C, right then down»).
 */
export function repArrowsOf(spec: ExprSpec, accepted: readonly string[], raw: string): VecArrow[] | null {
  const rep = spec.geo?.rep;
  if (!rep || rep.equation !== undefined) {
    return null;
  }
  const scope = repScopeOf(spec.geo!);
  const sides = readRepLine(raw.replace(/^\s*=/, ''), scope);
  const ref = readRepSide(spec.ref, scope);
  if (!sides || !ref) {
    return null;
  }
  const v = judgeRepLine(spec, accepted, raw);
  const tone: VecArrow['tone'] = v.kind === 'accepted' ? 'ok' : v.kind === 'wrong' || v.kind === 'mismatch' ? 'off' : 'ok';
  if (v.kind === 'unreadable' || v.kind === 'undetermined') {
    return null;
  }
  const found: { from: string; to: string }[] = [];
  for (const s of [ref, ...sides]) {
    vectorsIn(s, rep.named ?? {}, found);
  }
  const seen = new Set<string>();
  const out: VecArrow[] = [];
  for (const f of found) {
    const key = `${f.from}>${f.to}`;
    if (f.from !== f.to && !seen.has(key)) {
      seen.add(key);
      out.push({ ...f, tone });
    }
  }
  return out.length > 0 ? out.slice(0, 6) : null;
}
