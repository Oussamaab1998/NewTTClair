/**
 * The chips of an angle step's pairs of vectors (pack F2, `line.angle`):
 * (u, v), (−u, 2v) as the paper writes them. A tap types the whole pair, a
 * group of pad symbols (`(-u,2v)`); the angle judge reads it by Chasles
 * (src/method/trigLine.ts). Only pairs whose characters are all pad symbols
 * get a chip; at most three (PACK_F_PLAN (e) 3, the owner's default).
 */
import { SYMBOLS, type Node } from '../lines/editor';
import type { Tile } from './tiles';

export const MAX_PAIR_CHIPS = 3;

const isSymbol = (c: string): boolean => (SYMBOLS as readonly string[]).includes(c);
const PAIR = /^\((-?\d*[a-z]),(-?\d*[a-z])\)$/;

export function pairTiles(pairs: readonly string[]): Tile[] {
  return pairs.slice(0, MAX_PAIR_CHIPS).flatMap(pair => {
    const text = pair.replace(/\s+/g, '').replace(/−/g, '-');
    const m = PAIR.exec(text);
    const inside = m ? [...`${m[1]},${m[2]}`] : [];
    if (!m || !inside.every(isSymbol)) {
      return [];
    }
    const nodes: Node[] = [{ k: 'group', body: inside.map(v => ({ k: 'sym', v }) as Node) }];
    return [{ text: text.replace(/-/g, '−').replace(',', ', '), nodes, source: 'piece' as const }];
  });
}
