/**
 * A vector line (pack V, slice V1, `line.vector`: docs/content/PACK_V_PLAN.md
 * (b), the owner's mockup A «Flèche sur le pad»): a chain «→a = →b = →c»
 * written with the → key, judged on the figure (src/engine/vectors.ts):
 *
 * - every « = » must hold in each of the figure's positions; one that holds
 *   in some positions only is «pas toujours vrai» (with the first position
 *   where it fails, as G1's claims);
 * - a false link is one of the plan's named slips when the engine sees it
 *   (→BA for →AB, the Chasles result turned round, the midpoint without its
 *   2, Chasles with letters that do not meet), or a slip the content names;
 * - the step is finished by a line whose chain starts at the asked vector
 *   (on this line or an earlier one) and ends on one of the content's final
 *   forms (`goals`), or on a combination of the step's `basis` vectors.
 *
 * After «Vérifier», the pinned figure draws his line's vectors
 * (`vectorArrowsOf`): a right line's arrows plain, a wrong link's right side
 * dashed, so a reversed vector shows going the other way (not colour alone).
 *
 * Nothing here grades: it says what the line is.
 */
import {
  combo,
  readVecLine,
  readVecSide,
  sameCombo,
  scopeOf,
  simpleForm,
  factoredForm,
  termsOf,
  vecEqual,
  vecKey,
  vectorSlip,
  type Combo,
  type NamedVectors,
  type VecAst,
  type VecScope,
} from '../engine/vectors';
import { figureFromArg, type GeoFigureArg } from './geoLine';

export { VECTOR_SLIPS } from '../engine/vectors';

export interface VectorSpec extends GeoFigureArg {
  /** The asked vector or sum (`vec(ED)`, `vec(GA)+vec(GB)+vec(GC)`): the chain starts there. */
  ref: string;
  /** Its final forms (`2vec(AB)`, `vec(0)`), each equal to `ref` on the figure. */
  goals: readonly string[];
  /** Or: the last side is any combination of these vectors (`vec(AB)`, `vec(AC)`), each once. */
  basis?: readonly string[];
  /** The goal is printed (« Montrer que »): a line that only copies it finishes nothing. */
  given?: boolean;
  /** Known false sides and the slip each one is (`mut.<id>`). */
  knownWrong: readonly { expr: string; id: string }[];
  /** The vectors the exercise names (u→ = →AB), as two points. */
  named?: NamedVectors;
}

export type VectorVerdict =
  | { kind: 'unreadable' }
  | { kind: 'unchanged' }
  | { kind: 'accepted'; final: boolean; jumped: boolean }
  /** The goal copied with no work (`given`). */
  | { kind: 'skipped' }
  /** Link `at` (0 = between his first and second side) does not hold, no slip named. */
  | { kind: 'mismatch'; at: number }
  | { kind: 'wrong'; slip?: string }
  /** «Pas toujours vrai»: true in some positions only; `failsAt` is one where it is false. */
  | { kind: 'sometimes'; failsAt: number };

const squash = (s: string): string => s.replace(/\s+/g, '');
/** «= 2→AB» on its own line continues his last line, as on paper: the lone side. */
const continued = (raw: string): string => raw.trim().replace(/^=\s*/, '');

export const vectorScope = (spec: VectorSpec): VecScope => scopeOf(figureFromArg(spec), spec.named);

/** The chain to judge: a lone side continues his last line (or the asked vector). */
function chainOf(spec: VectorSpec, scope: VecScope, accepted: readonly string[], sides: VecAst[]): VecAst[] {
  if (sides.length !== 1) {
    return sides;
  }
  const last = accepted[accepted.length - 1];
  const prev = last !== undefined ? readVecLine(last, scope) : null;
  const before = prev?.[prev.length - 1] ?? readVecSide(spec.ref, scope);
  return before ? [before, sides[0]!] : sides;
}

const comboOrThrow = (a: VecAst | null, what: string): Combo => {
  const c = a ? combo(a) : null;
  if (!c) {
    throw new Error(`content vector does not read: ${what}`);
  }
  return c;
};

/** Is a side one of the step's final forms? */
function isFinalForm(spec: VectorSpec, scope: VecScope, side: VecAst): boolean {
  const c = combo(side);
  // Simple (each vector once), or one number times a simple sum (1/3(→AB + →AC)): both are the books' ends.
  if (!c || !(simpleForm(side) || factoredForm(side))) {
    return false;
  }
  if (spec.goals.some(g => sameCombo(comboOrThrow(readVecSide(g, scope), g), c))) {
    return true;
  }
  if (spec.basis && spec.basis.length > 0) {
    const keys = new Set(spec.basis.map(b => [...comboOrThrow(readVecSide(b, scope), b).keys()][0]!));
    return c.size > 0 && [...c.keys()].every(k => keys.has(k));
  }
  return false;
}

export function judgeVectorLine(spec: VectorSpec, accepted: readonly string[], raw: string): VectorVerdict {
  if (raw.trim() === '') {
    return { kind: 'unreadable' };
  }
  const last = accepted[accepted.length - 1];
  if (last !== undefined && squash(last) === squash(raw)) {
    return { kind: 'unchanged' };
  }
  const fig = figureFromArg(spec);
  const scope = scopeOf(fig, spec.named);
  const named = spec.named ?? {};
  const sides = readVecLine(continued(raw), scope);
  if (!sides) {
    return { kind: 'unreadable' };
  }
  const refCombo = comboOrThrow(readVecSide(spec.ref, scope), spec.ref);
  const chain = chainOf(spec, scope, accepted, sides);
  for (let k = 1; k < chain.length; k++) {
    const a = chain[k - 1]!;
    const b = chain[k]!;
    const v = vecEqual(fig, combo(a)!, combo(b)!, named);
    if (v.holds === 'always') {
      continue;
    }
    if (v.holds === 'sometimes') {
      return { kind: 'sometimes', failsAt: v.failsAt };
    }
    const known = spec.knownWrong.find(w => {
      const ws = readVecSide(w.expr, scope);
      const wc = ws ? combo(ws) : null;
      return wc !== null && vecEqual(fig, wc, combo(b)!, named).holds === 'always';
    })?.id;
    const slip = known ?? vectorSlip(fig, a, b, named) ?? undefined;
    if (sides.length === 1 || slip !== undefined) {
      return { kind: 'wrong', ...(slip !== undefined && { slip }) };
    }
    return { kind: 'mismatch', at: k - 1 };
  }
  const isRef = (s: VecAst): boolean => {
    const c = combo(s);
    return c !== null && sameCombo(c, refCombo);
  };
  const end = chain[chain.length - 1]!;
  const named0 =
    chain.some(isRef) ||
    accepted.some(l => (readVecLine(l, scope) ?? []).some(isRef));
  const valueOk = vecEqual(fig, combo(end)!, refCombo, named).holds === 'always';
  const final = named0 && valueOk && isFinalForm(spec, scope, end);
  if (final && spec.given === true) {
    const worked = accepted.length > 0 || chain.some(s => !isRef(s) && s !== end);
    if (!worked) {
      return { kind: 'skipped' };
    }
  }
  return { kind: 'accepted', final, jumped: final && accepted.length === 0 && chain.length <= 2 };
}

// ---------------------------------------------------------------------------
// The arrows the figure draws after «Vérifier».

/** One arrow on the figure: →from to, plain (his right vectors) or dashed (the side that does not match). */
export interface VecArrow {
  from: string;
  to: string;
  tone: 'ok' | 'off';
}

function pairsOf(a: VecAst, named: NamedVectors): { from: string; to: string }[] {
  const ts = termsOf(a);
  const out: { from: string; to: string }[] = [];
  const walk = (x: VecAst): void => {
    if (x.t === 'vec') {
      if (x.v.kind === 'pair') {
        out.push({ from: x.v.from, to: x.v.to });
      } else if (x.v.kind === 'named' && named[x.v.name]) {
        const [from, to] = named[x.v.name]!;
        out.push({ from, to });
      }
    } else if (x.t !== 'num') {
      walk(x.a);
      if ('b' in x) {
        walk(x.b);
      }
    }
  };
  if (ts) {
    for (const t of ts) {
      walk({ t: 'vec', v: t.v });
    }
  } else {
    walk(a);
  }
  return out;
}

/**
 * His line's vectors to draw on the figure (null: nothing to draw, a line
 * that does not read). On a wrong link: the vectors of its left side plain,
 * of its right side dashed; on a right line: every vector plain, once.
 */
export function vectorArrowsOf(spec: VectorSpec, accepted: readonly string[], raw: string): VecArrow[] | null {
  const fig = figureFromArg(spec);
  const scope = scopeOf(fig, spec.named);
  const named = spec.named ?? {};
  const sides = readVecLine(continued(raw), scope);
  if (!sides) {
    return null;
  }
  const chain = chainOf(spec, scope, accepted, sides);
  const seen = new Set<string>();
  const out: VecArrow[] = [];
  const push = (from: string, to: string, tone: VecArrow['tone']) => {
    const key = `${from}>${to}>${tone}`;
    if (from !== to && !seen.has(key)) {
      seen.add(key);
      out.push({ from, to, tone });
    }
  };
  for (let k = 1; k < chain.length; k++) {
    const a = chain[k - 1]!;
    const b = chain[k]!;
    if (vecEqual(fig, combo(a)!, combo(b)!, named).holds !== 'always') {
      for (const p of pairsOf(a, named)) {
        push(p.from, p.to, 'ok');
      }
      for (const p of pairsOf(b, named)) {
        push(p.from, p.to, 'off');
      }
      return out.slice(0, 6);
    }
  }
  for (const s of chain) {
    for (const p of pairsOf(s, named)) {
      push(p.from, p.to, 'ok');
    }
  }
  return out.slice(0, 6);
}

/** The keys of the vectors a spec uses (the content check: every point is on the figure). */
export const specVectorKeys = (spec: VectorSpec): string[] => {
  const scope = vectorScope(spec);
  return [spec.ref, ...spec.goals, ...(spec.basis ?? [])].flatMap(t => {
    const a = readVecSide(t, scope);
    return a ? (termsOf(a) ?? []).map(x => vecKey(x.v)) : [];
  });
};
