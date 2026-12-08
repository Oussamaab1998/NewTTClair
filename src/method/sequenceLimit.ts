/**
 * Limit lines in n (pack E, `line.limit_n`, docs/content/E_PACK_PLAN.md
 * section 3): «lim Sₙ = lim (3/20)(1 − (−1/3)ⁿ⁺¹) = (3/20)(1 − 0) = 3/20»,
 * «lim vₙ = 0», «lim uₙ = 2(1 + 0)/(1 − 0) = 2». Reached through
 * `judgeLimitLine` when its spec has `sequence` (limitLine.ts).
 *
 * - A lim side (the editor's lim, at +∞ or with no point; n or x under it)
 *   whose body is the asked sequence, or his last body, at every n compared
 *   (n₀ … n₀ + 15, 40, 80), goes on with it; any other body is a part's limit
 *   (a lemma: right on the way, never the end). Another point is «Le mauvais
 *   point».
 * - A value side after a lim side is the limit of that body: `confirmsLimit`
 *   (src/engine/sequences.ts) says yes, no or cannot say. Value sides chained
 *   by "=" must be equal. ±∞ swapped is «Le signe de l'infini»; ∞ with no
 *   sign is a note; a content value slip is its own slip.
 * - A side in n with no lim is «La limite oubliée».
 * - The step ends on the asked sequence's value after a lim side of it; when
 *   the statement prints the value (`given`), only after some work (a
 *   rewriting, a substitution side, an earlier line).
 *
 * The terms are read along the sequence («terms», sequenceTerms.ts), at any
 * n, from the engine. Nothing here is generated.
 */
import { evaluateReal, parseExpression, type Node } from '../engine/expression';
import {
  confirmsLimit,
  makeSystem,
  startOf,
  terms,
  type SequenceSystem,
} from '../engine/sequences';
import { EngineError } from '../engine/rational';
import type { LimitVerdict } from './limitLine';
import { expandTerms, termKey, type TermSpec } from './sequenceTerms';

/** A limit as content and the judge hold it. */
export type SeqLimitValue = number | '+inf' | '-inf';

export interface SeqLimitSpec {
  /** The content's sequences (`makeSystem`'s input), rebuilt once per spec. */
  defs: unknown;
  /** The step's reading of its terms («terms»: placeholders). */
  terms: TermSpec;
  /** The sequence whose limit is asked, in terms or in n (`S(n)`, `(3/4)^n`). */
  target: string;
  /** Its limit, confirmed by the engine when the graph was built. */
  value: SeqLimitValue;
  /** The statement prints the value: the value alone is a copy (D99). */
  given?: boolean;
  /** Known wrong values (as printed), by slip. */
  valueSlips: readonly { value: SeqLimitValue; id: string }[];
}

const SYSTEMS = new Map<string, SequenceSystem>();
function systemOf(spec: SeqLimitSpec): SequenceSystem {
  const key = JSON.stringify(spec.defs);
  let s = SYSTEMS.get(key);
  if (!s) {
    s = makeSystem(spec.defs);
    SYSTEMS.set(key, s);
  }
  return s;
}

/** The placeholders of a «terms» reading: letter → (name, offset of n). */
function holdersOf(t: TermSpec): { letter: string; name: string; c: number }[] {
  const out: { letter: string; name: string; c: number }[] = [];
  for (const [key, letter] of Object.entries(t.map)) {
    const m = /^([A-Za-z])\(n([+-]\d+)?\)$/.exec(key);
    if (m && /^[A-Z]$/.test(letter)) {
      out.push({ letter, name: m[1]!, c: m[2] ? Number(m[2]) : 0 });
    }
  }
  return out;
}

export type Body = (n: number) => number;

/**
 * A body in n and terms as a function of n (the engine's terms put in), or
 * null when it does not read. A body with no n and no term is a constant.
 */
export function bodyOf(
  text: string,
  spec: SeqLimitSpec,
): { at: Body; usesN: boolean } | null {
  const t = spec.terms;
  const e = expandTerms(text, t);
  if (e === null) {
    return null;
  }
  const holders = holdersOf(t);
  const p = parseExpression(e, {
    variables: ['n', ...holders.map(h => h.letter)],
  });
  if (!p.ok) {
    return null;
  }
  const sys = systemOf(spec);
  const used = holders.filter(h => p.variables.includes(h.letter));
  const ast: Node = p.ast;
  return {
    usesN: p.variables.length > 0,
    at: (n: number) => {
      const scope: Record<string, number> = { n };
      for (const h of used) {
        const k = n + h.c;
        scope[h.letter] =
          k < startOf(sys, h.name) ? NaN : terms(sys, h.name, k + 1)[k]!;
      }
      return evaluateReal(ast, scope);
    },
  };
}

/** The n at which two bodies are compared. */
function comparePoints(spec: SeqLimitSpec): number[] {
  const sys = systemOf(spec);
  const s = Math.max(0, ...spec.terms.names.map(n => startOf(sys, n)));
  return [...Array.from({ length: 16 }, (_, i) => s + i), s + 40, s + 80];
}

/** Are two bodies the same sequence (at every n compared where both are defined)? */
export function sameSequence(a: Body, b: Body, spec: SeqLimitSpec): boolean {
  let compared = 0;
  for (const n of comparePoints(spec)) {
    const x = a(n);
    const y = b(n);
    if (!Number.isFinite(x) || !Number.isFinite(y)) {
      continue;
    }
    if (Math.abs(x - y) > 1e-9 * Math.max(1, Math.abs(x), Math.abs(y))) {
      return false;
    }
    compared++;
  }
  return compared >= 6;
}

const asNumber = (v: SeqLimitValue): number =>
  v === '+inf' ? Infinity : v === '-inf' ? -Infinity : v;

/** A content value (`3/20`, `+inf`, `0`) as the judge holds it. */
export function limitValueOf(text: unknown, what: string): SeqLimitValue {
  if (text === '+inf' || text === '-inf') {
    return text;
  }
  if (typeof text === 'number' && Number.isFinite(text)) {
    return text;
  }
  if (typeof text === 'string') {
    const p = parseExpression(text, { variables: [] });
    const v = p.ok ? evaluateReal(p.ast) : NaN;
    if (Number.isFinite(v)) {
      return v;
    }
  }
  throw new EngineError(`${what}: ${String(text)} is not a limit (a number, +inf or -inf)`);
}

const LIM = /^lim\(([A-Za-z]?)→([^)]*)\)/;

type Side =
  | { kind: 'lim'; body: { at: Body; usesN: boolean }; text: string }
  | { kind: 'badPoint' }
  | { kind: 'value'; v: SeqLimitValue }
  | { kind: 'unsigned' }
  | { kind: 'expr' }
  | { kind: 'unreadable' };

function readSeqSide(text: string, spec: SeqLimitSpec): Side {
  const m = LIM.exec(text);
  if (m) {
    const letter = m[1] ?? '';
    const point = (m[2] ?? '').replace(/\s+/g, '');
    const okPoint = point === '' || point === '+∞' || point === '∞';
    if (!okPoint || !['', 'x', 'n'].includes(letter)) {
      return { kind: 'badPoint' };
    }
    const rest = text.slice(m[0].length).trim();
    const body = rest === '' ? null : bodyOf(rest, spec);
    return body ? { kind: 'lim', body, text: rest } : { kind: 'unreadable' };
  }
  const plain = text.replace(/\s+/g, '');
  if (plain === '+∞') {
    return { kind: 'value', v: '+inf' };
  }
  if (plain === '-∞' || plain === '−∞') {
    return { kind: 'value', v: '-inf' };
  }
  if (plain === '∞') {
    return { kind: 'unsigned' };
  }
  const b = bodyOf(text, spec);
  if (!b) {
    return { kind: 'unreadable' };
  }
  if (b.usesN) {
    return { kind: 'expr' };
  }
  const v = b.at(0);
  return Number.isFinite(v) ? { kind: 'value', v } : { kind: 'unreadable' };
}

const sameValue = (a: SeqLimitValue, b: SeqLimitValue): boolean =>
  typeof a === 'number' && typeof b === 'number'
    ? Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b))
    : a === b;

/** The top-level sides of a line (no "=" sits inside a lim head or a term). */
const sidesOf = (raw: string): string[] => raw.split('=').map(s => s.trim());

/** The last lim body of an accepted line, and whether it was the asked sequence. */
function lastBodyOf(
  line: string,
  spec: SeqLimitSpec,
  target: Body,
): { body: Body; onTarget: boolean } | null {
  let out: { body: Body; onTarget: boolean } | null = null;
  for (const s of sidesOf(line)) {
    const r = readSeqSide(s, spec);
    if (r.kind === 'lim') {
      const prev = out as { body: Body; onTarget: boolean } | null;
      const onTarget: boolean =
        sameSequence(r.body.at, target, spec) ||
        (prev?.onTarget === true && sameSequence(r.body.at, prev.body, spec));
      out = { body: r.body.at, onTarget };
    }
  }
  return out;
}

export function judgeSequenceLimit(
  spec: SeqLimitSpec,
  accepted: readonly string[],
  raw: string,
): LimitVerdict {
  const target = bodyOf(spec.target, spec);
  if (!target) {
    throw new EngineError(`limit_n: the target ${spec.target} does not read`);
  }
  const sides = sidesOf(raw);
  if (sides.some(s => s === '')) {
    return { kind: 'unreadable' };
  }
  const prevLine = accepted[accepted.length - 1];
  const prev = prevLine !== undefined ? lastBodyOf(prevLine, spec, target.at) : null;
  let cur: Body | null = prev?.body ?? null;
  let onTarget = prev?.onTarget ?? false;
  let worked = accepted.length > 0;
  let lastValue: SeqLimitValue | null = null;
  let afterLim = prev !== null;
  let lemma = false;
  for (let i = 0; i < sides.length; i++) {
    const r = readSeqSide(sides[i]!, spec);
    switch (r.kind) {
      case 'unreadable':
        return { kind: 'unreadable' };
      case 'badPoint':
        return { kind: 'wrong', slip: 'lim_wrong_point' };
      case 'expr':
        return { kind: 'wrong', slip: 'lim_dropped' };
      case 'unsigned':
        return { kind: 'note', code: 'inf_unsigned' };
      case 'lim': {
        const b = r.body.at;
        if (i > 0 && afterLim && cur) {
          // lim A = lim B: B must be A, written another way.
          if (!sameSequence(b, cur, spec)) {
            return { kind: 'mismatch', at: i - 1, shown: shown(sides, i - 1) };
          }
          worked = true;
        } else if (sameSequence(b, target.at, spec)) {
          onTarget = true;
          lemma = false;
        } else if (onTarget && cur && sameSequence(b, cur, spec)) {
          worked = true;
        } else {
          // A part's limit on the way (lim (−1/3)ⁿ⁺¹ = 0).
          onTarget = false;
          lemma = true;
        }
        cur = b;
        afterLim = true;
        lastValue = null;
        break;
      }
      case 'value': {
        if (afterLim && cur) {
          const c = confirmsLimit(cur, asNumber(r.v));
          if (c === 'no') {
            const slip = onTarget
              ? spec.valueSlips.find(s => sameValue(s.value, r.v))?.id
              : undefined;
            const swapped =
              typeof r.v === 'string' &&
              confirmsLimit(cur, -asNumber(r.v)) === 'yes';
            const id = slip ?? (swapped ? 'inf_sign' : undefined);
            return { kind: 'wrong', ...(id !== undefined && { slip: id }) };
          }
          if (c === 'undetermined') {
            return { kind: 'undetermined' };
          }
        } else if (lastValue !== null) {
          if (!sameValue(lastValue, r.v)) {
            return { kind: 'mismatch', at: i - 1, shown: shown(sides, i - 1) };
          }
          worked = true;
        } else {
          // A value alone: the asked sequence's limit, with no lim written.
          if (!sameValue(r.v, spec.value)) {
            const slip = spec.valueSlips.find(s => sameValue(s.value, r.v))?.id;
            return { kind: 'wrong', ...(slip !== undefined && { slip }) };
          }
          onTarget = true;
        }
        lastValue = r.v;
        afterLim = false;
        break;
      }
    }
  }
  const lastSide = readSeqSide(sides[sides.length - 1]!, spec);
  const final =
    onTarget &&
    lastSide.kind === 'value' &&
    sameValue(lastSide.v, spec.value);
  if (final && spec.given && !worked && sides.length <= 2) {
    return { kind: 'skipped' };
  }
  if (final && !spec.given && sides.length === 1 && accepted.length === 0) {
    // The value alone, nothing written about it: right, the step's answer.
    return { kind: 'accepted', final: true };
  }
  return {
    kind: 'accepted',
    final,
    ...(lemma && !final && { lemma: true }),
  };
}

/** His line with ≠ at the "=" that does not hold. */
function shown(sides: readonly string[], at: number): string {
  return sides
    .map((x, i) => (i === 0 ? x : `${i - 1 === at ? ' ≠ ' : ' = '}${x}`))
    .join('');
}

/** The value of the asked sequence's limit, by the engine; a content value must match it. */
export function confirmTarget(spec: Omit<SeqLimitSpec, 'value'>, value: SeqLimitValue | undefined): SeqLimitValue {
  const full = { ...spec, value: value ?? 0 } as SeqLimitSpec;
  const target = bodyOf(spec.target, full);
  if (!target) {
    throw new EngineError(`limit_n: ${spec.target} does not read`);
  }
  if (value !== undefined) {
    const c = confirmsLimit(target.at, asNumber(value));
    if (c !== 'yes') {
      throw new EngineError(
        `limit_n: the limit of ${spec.target} is not ${String(value)} (${c})`,
      );
    }
    return value;
  }
  // No value printed: the probe's, when it is a clear one.
  for (const L of ['+inf', '-inf'] as const) {
    if (confirmsLimit(target.at, asNumber(L)) === 'yes') {
      return L;
    }
  }
  throw new EngineError(`limit_n: give the value of lim ${spec.target} (the engine confirms it)`);
}

/** The keys a limit step's pad offers: its terms (see `termKey`). */
export const limitTiles = (spec: SeqLimitSpec): readonly string[] =>
  spec.terms.tiles.length > 0
    ? spec.terms.tiles
    : spec.terms.names.map(n => termKey(n, 'n'));
