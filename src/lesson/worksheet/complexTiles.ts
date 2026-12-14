/**
 * The chips of a complex step's point names (pack J4): z_A, z_B, z_C as on
 * the copy. A tap types the letters z then A (both are pad symbols); the
 * complex reader reads zA as the step's name z_A (src/engine/complexExpr.ts).
 * Only names whose letters are all pad symbols get a chip.
 */
import { SYMBOLS, type Node } from '../lines/editor';
import type { Tile } from './tiles';

const isSymbol = (c: string): boolean => (SYMBOLS as readonly string[]).includes(c);

export function complexNameTiles(names: readonly string[]): Tile[] {
  return names.flatMap(name => {
    const letters = [...name.replace(/_/g, '')];
    if (letters.length === 0 || !letters.every(isSymbol)) {
      return [];
    }
    const nodes: Node[] = letters.map(v => ({ k: 'sym', v }) as Node);
    return [{ text: name, nodes, source: 'piece' as const }];
  });
}
