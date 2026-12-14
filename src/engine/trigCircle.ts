/**
 * Points on the trigonometric circle (pack F2, `comp.TrigCircle`, mockup A
 * «Toucher les graduations», chosen by the owner on 2026-12-12). Pure: the
 * graduations (every π/division), a placement as one line, and its judge.
 *
 * A placement is written `A(-π/6) B(2π/3) C(π/4)` (named points) or
 * `(π/6) (5π/6)` (points with no name): each angle is the principal measure
 * of a graduation, in ]−π, π], as a multiple of π. Two angles are the same
 * point when they are congruent modulo 2π. Nothing here uses a float.
 */
import * as Q from './rational';
import type { Fraction } from './rational';
import { congruent, piText, principal } from './trig';

/** The divisions the circle can have: graduations every π/4, π/6 or π/12. */
export const DIVISIONS = [4, 6, 12] as const;
export type Division = (typeof DIVISIONS)[number];

/** A point's name: a capital letter, then at most one digit, subscript digit or prime. */
export const POINT_NAME = /^[A-Z](?:[0-9₀-₉]|′)?$/;

export interface CirclePoint {
  /** null for a point with no name. */
  name: string | null;
  /** The principal measure, as a multiple of π. */
  at: Fraction;
}

/** How many graduations the circle has (24 for π/12). */
export const tickCount = (d: Division): number => 2 * d;

/** The angle of graduation k (0 ≤ k < 2d), as its principal measure. */
export const tickAngle = (k: number, d: Division): Fraction => principal(Q.frac(k, d));

/** The graduation of an angle, or null when it is not on one. */
export function tickOf(at: Fraction, d: Division): number | null {
  const k = Q.mul(at, Q.frac(d));
  if (k[1] !== 1) {
    return null;
  }
  const n = tickCount(d);
  return ((k[0] % n) + n) % n;
}

/** The graduations that carry their measure (multiples of π/6 and π/4, and the axes). */
export function isLabelled(k: number, d: Division): boolean {
  const den = tickAngle(k, d)[1];
  return den === 1 || den === 2 || den === 3 || den === 4 || den === 6;
}

/** An angle as the paper writes it: `-π/6`, `2π/3`, `0`, `π`. */
export const angleText = (at: Fraction): string => piText(principal(at));

const ANGLE = /^([-−]?)(\d*)π(?:\/(\d+))?$|^0$/;

/** `-π/6`, `2π/3`, `π`, `0` (the minus sign or a hyphen): its multiple of π, or null. */
export function readAngle(text: string): Fraction | null {
  const m = ANGLE.exec(text.trim());
  if (!m) {
    return null;
  }
  if (m[0] === '0') {
    return [0, 1];
  }
  const n = m[2] === '' ? 1 : Number(m[2]);
  const d = m[3] === undefined ? 1 : Number(m[3]);
  if (n === 0 || d === 0) {
    return null;
  }
  return Q.frac(m[1] === '' ? n : -n, d);
}

const ITEM = /([A-Z](?:[0-9₀-₉]|′)?)?\(([^()]*)\)/g;

/** A placement line, or null when it does not read (mixed named and unnamed points, a name twice). */
export function decodePlacement(raw: string): CirclePoint[] | null {
  const text = raw.trim();
  if (text === '') {
    return [];
  }
  const out: CirclePoint[] = [];
  let rest = text;
  for (const m of text.matchAll(ITEM)) {
    const at = readAngle(m[2]!);
    if (!at) {
      return null;
    }
    out.push({ name: m[1] ?? null, at: principal(at) });
    rest = rest.replace(m[0], '');
  }
  if (rest.trim() !== '' || out.length === 0) {
    return null;
  }
  const named = out.filter(p => p.name !== null);
  if (named.length !== 0 && named.length !== out.length) {
    return null;
  }
  if (new Set(named.map(p => p.name)).size !== named.length) {
    return null;
  }
  return out;
}

/** The line of a placement: `A(-π/6) B(2π/3)`. */
export const encodePlacement = (points: readonly CirclePoint[]): string =>
  points.map(p => `${p.name ?? ''}(${angleText(p.at)})`).join(' ');

export type CircleWhy = 'count' | 'place' | 'name';

export type CircleVerdict =
  | { ok: true }
  /** What is off, and the name (or, with no names, his angle) it is about; `at` is empty for a point missing. */
  | { ok: false; why: CircleWhy; at: string };

/**
 * His placement against the engine's: named points by their names, points
 * with no name as a set. Never says where a point should be.
 */
export function judgePlacement(want: readonly CirclePoint[], got: readonly CirclePoint[]): CircleVerdict {
  const named = want.some(p => p.name !== null);
  if (named) {
    for (const g of got) {
      if (!want.some(w => w.name === g.name)) {
        return { ok: false, why: 'name', at: g.name ?? '' };
      }
    }
    for (const w of want) {
      const g = got.find(x => x.name === w.name);
      if (!g) {
        return { ok: false, why: 'count', at: w.name ?? '' };
      }
      if (!congruent(g.at, w.at)) {
        return { ok: false, why: 'place', at: w.name ?? '' };
      }
    }
    return { ok: true };
  }
  for (const g of got) {
    if (!want.some(w => congruent(w.at, g.at))) {
      return { ok: false, why: 'place', at: angleText(g.at) };
    }
  }
  const distinct = got.filter((g, i) => got.findIndex(x => congruent(x.at, g.at)) === i);
  return distinct.length === want.length && got.length === want.length
    ? { ok: true }
    : { ok: false, why: 'count', at: '' };
}
