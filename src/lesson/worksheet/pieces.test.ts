import { parseExpression } from '../../engine/expression';
import { serialize, toLine } from '../lines/editor';
import { eVariants, MAX_PIECES, pieceTiles } from './pieces';
import { studentLine } from './sampleLines';

/** ex4's function, as its graph prints it (bac2022c-ex4.json). */
const F = 'e^x/(1+e^(2x))';

describe('pieceTiles: chips from the statement and his credited lines', () => {
  it('the statement gives its sum in parentheses and its powers of e', () => {
    const tiles = pieceTiles([F], []);
    expect(tiles.map(t => serialize(t.nodes))).toEqual([
      '(1+e^(2x))',
      'e^(x)',
      'e^(2x)',
    ]);
    expect(tiles.every(t => t.source === 'piece')).toBe(true);
  });
  it('his credited line adds its pieces; a line with a slip adds none', () => {
    const tiles = pieceTiles(
      [F],
      [
        studentLine('L1', 'f(-x)=e^(-x)/(1+e^(-2x))', 'credit'),
        studentLine('L2', '=e^(3x)/(1+e^(4x))', 'slip'),
      ],
    );
    // Groups first (his newest line first), then the powers of e.
    expect(tiles.map(t => serialize(t.nodes))).toEqual([
      '(1+e^(-2x))',
      '(1+e^(2x))',
      'e^(-x)',
      'e^(-2x)',
    ]);
    expect(tiles).toHaveLength(MAX_PIECES);
  });
  it('works for any analysis statement (ln, √, a sum on top)', () => {
    const pieces = pieceTiles(['(x+1)ln(x)', 'sqrt(x^2+1)/(x-1)'], []).map(t =>
      serialize(t.nodes),
    );
    expect(pieces).toEqual(['(x+1)', 'ln(x)', '(x-1)', 'sqrt(x^(2)+1)']);
    // A long piece is no chip.
    expect(pieceTiles(['(x^3+2x^2-5x+1)/x'], [])).toEqual([]);
  });
  it('nothing for a statement the keys cannot write, or none given', () => {
    expect(pieceTiles([], [])).toEqual([]);
    expect(pieceTiles(['0.5x+pi'], [])).toEqual([]);
  });
  it('every chip is a piece the parser reads', () => {
    for (const t of pieceTiles([F, '(x+1)ln(x)'], [])) {
      expect(parseExpression(toLine(t.nodes), { variables: ['x'] }).ok).toBe(true);
    }
  });
});

describe('eVariants: the long press on e', () => {
  it('eˣ, the powers of e he can see, then e^□', () => {
    const v = eVariants(
      [F],
      [studentLine('L1', 'f(-x)=e^(-x)/(1+e^(-2x))', 'credit')],
    );
    expect(v.map(x => x.id)).toEqual([
      'e^(x)',
      'e^(2x)',
      'e^(-x)',
      'e^(-2x)',
      'e^()',
      'e^(/)',
    ]);
    const open = v[v.length - 2]!;
    expect('keys' in open && open.keys).toEqual(['e', 'pow']);
    const fraction = v[v.length - 1]!;
    expect('keys' in fraction && fraction.keys).toEqual(['e', 'pow', 'frac']);
  });
  it('a statement without e still offers eˣ and e^□', () => {
    expect(eVariants(['x^2+1'], []).map(x => x.id)).toEqual([
      'e^(x)',
      'e^()',
      'e^(/)',
    ]);
  });
});
