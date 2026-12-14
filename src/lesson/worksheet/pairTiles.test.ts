/**
 * Pack F2 keys (PACK_F_PLAN (e) 3, the owner's default): ≡ and the brackets
 * of [2π] on an angle line, ℤ and π on an equation line, and the pairs of
 * vectors as chips (at most three); each typed line reads on the board.
 */
import { apply, emptyEditor, toLine, type Key } from '../lines/editor';
import { CONGRUENCE_ROW, INTEGER_ROW, a11yName, padLayers } from './keys';
import { MAX_PAIR_CHIPS, pairTiles } from './pairTiles';
import { evaluateLine } from '../../method/frame';
import { notationOf, type Graph } from '../../method/graph';
import { mutationsFor } from '../../method/mutations';
import { buildGraphFor } from '../../method/templates';
import '../../method/library';

const build = (template: string, args: object): Graph =>
  buildGraphFor({ template, args: args as never }, { inputs: {} });
const typed = (keys: readonly Key[]) => toLine(keys.reduce(apply, emptyEditor()).root);

describe('pack F2 keys and chips', () => {
  it('an angle line: ≡ [ ] on the calculator, and the pairs as chips', () => {
    const angles = { '(u,v)': 'pi/3', '(u,w)': '-3*pi/4' };
    const g = build('angle_measure', { of: '(-u,v)', angles, expect: '-2*pi/3' });
    const n = notationOf(g.nodes[0]);
    expect(n).toEqual({ exact: true, congruence: true, pairs: ['(-u,v)', '(u,v)', '(u,w)'] });
    const rows = padLayers({ notation: n })[0]!.rows;
    expect(rows).toContainEqual(CONGRUENCE_ROW);
    expect(a11yName('≡')).toBe('congruent');

    const tiles = pairTiles(n!.pairs!);
    expect(tiles.map(t => t.text)).toEqual(['(−u, v)', '(u, v)', '(u, w)']);
    // The chip, then ≡ π + the second chip, then [2π]: the line the judge reads.
    const line = (raw: string) =>
      evaluateLine({ raw, graph: g, table: mutationsFor(g), card: 'measure', credited: new Set(), accepted: [] }).outcome;
    const chip = toLine(tiles[0]!.nodes);
    expect(chip).toBe('(-u,v)');
    const typedLine = `${chip}${typed(['≡', 'π', '+'])}${toLine(tiles[1]!.nodes)}${typed(['[', '2', 'π', ']'])}`;
    expect(typedLine).toBe('(-u,v)≡π+(u,v)[2π]');
    expect(line(typedLine)).toMatchObject({ kind: 'support' });
    expect(line(`${chip}${typed(['≡', '-', '2', 'π', 'frac', '3', 'right', '[', '2', 'π', ']'])}`)).toMatchObject({
      kind: 'credit',
    });
  });

  it('at most three chips; a pair the pad cannot type has none', () => {
    expect(pairTiles(['(u,v)', '(v,w)', '(u,w)', '(w,u)'])).toHaveLength(MAX_PAIR_CHIPS);
    expect(pairTiles(['(i,j)', '(AB,AC)'])).toEqual([]);
  });

  it('an equation line: ℤ and π on « f(x) »', () => {
    const g = build('trig_solve', { equation: 'tan(x)=1' });
    const n = notationOf(g.nodes.find(x => x.trig?.kind === 'solve'));
    expect(n).toMatchObject({ realLetters: ['x', 'k'], sets: true, integers: true });
    const fx = padLayers({ letters: 'x', notation: n })[0]!.rows;
    expect(fx).toContainEqual(INTEGER_ROW);
    expect(a11yName('ℤ')).toBe('integers');
  });
});
