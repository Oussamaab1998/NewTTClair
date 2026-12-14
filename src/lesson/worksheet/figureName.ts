/**
 * The nodes a tap on the figure writes (pack G1, comp.GeometryCanvas): a
 * point's or a segment's letters as symbols (O, BD), a line in its
 * parentheses as a group ((AD)), a ray's bracket and parenthesis as
 * symbols ([AB)). src/components/geometry/figureNames.ts carries the name.
 */
import type { Node } from '../lines/editor';

const syms = (s: string): Node[] => [...s].map(v => ({ k: 'sym' as const, v }));

export function figureNameNodes(name: string): Node[] {
  const line = /^\(([^()]+)\)$/.exec(name);
  return line ? [{ k: 'group', body: syms(line[1]!) }] : syms(name);
}
