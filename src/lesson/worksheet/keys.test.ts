import { FN_KEYS } from '../lines/editor';
import { a11yName, CALC_ROWS, padLayers, type PadKey } from './keys';

const ALL = (rows: readonly (readonly PadKey[])[]) => rows.flat();

describe('padLayers: the pad of a line', () => {
  it('probability lines keep their calculator (one layer, as before D97)', () => {
    expect(padLayers({})).toEqual([{ id: 'calc', rows: CALC_ROWS }]);
    expect(padLayers({ counting: true })[0]!.rows.at(-1)).toEqual([
      'n',
      'k',
      '!',
      'choose',
    ]);
    expect(padLayers({ counting: 'numbers' })[0]!.rows.at(-1)).toEqual([
      '!',
      'choose',
    ]);
    expect(padLayers({ letters: 'n' })[0]!.rows.at(-1)).toEqual([
      'n',
      'pow',
      'choose',
    ]);
  });
  it('lines with x: f(x), 123 and Fonctions, with every function key', () => {
    const layers = padLayers({ letters: 'x' });
    expect(layers.map(l => l.id)).toEqual(['fx', 'digits', 'fn']);
    expect(ALL(layers[0]!.rows)).toEqual(
      expect.arrayContaining(['x', 'e', 'frac', 'pow', 'group', 'close']),
    );
    // Every usual function key, then π (trigonometry lines: 2x − π/3).
    // tan⁻¹, log and E(x) only on a step whose function uses them (pack A).
    // conj: pack J's complex row only; vec: pack V1's vector row only.
    // norm, arccos: pack V4's scalar-product row only; det: pack V2's repère row only;
    // pgcd, ppcm: pack K's whole-number rows only.
    const rare = ['arctan', 'log', 'floor', 'conj', 'vec', 'norm', 'arccos', 'det', 'pgcd', 'ppcm'];
    expect(ALL(layers[2]!.rows)).toEqual([
      ...FN_KEYS.filter(k => !rare.includes(k)),
      '\u03C0',
    ]);
    expect(
      padLayers({ letters: 'x', notation: { functions: ['arctan'] } })[2]!.rows.at(-1),
    ).toEqual(['arctan']);
    // Every digit and the arrows are on « 123 ».
    expect(ALL(layers[1]!.rows)).toEqual(
      expect.arrayContaining([
        ...'0123456789'.split(''),
        ',',
        'left',
        'right',
      ]),
    );
  });
  it('no row is wider than six keys (a 280 pt card holds six 44 pt keys)', () => {
    for (const opts of [{}, { letters: 'x' as const }, { counting: true }]) {
      for (const layer of padLayers(opts)) {
        for (const row of layer.rows) {
          expect(row.length).toBeLessThanOrEqual(6);
        }
      }
    }
  });
  it('every key that is not a digit has a spoken name', () => {
    for (const opts of [{}, { letters: 'x' as const }, { counting: true }]) {
      for (const k of padLayers(opts).flatMap(l => ALL(l.rows))) {
        if (!/^[0-9]$/.test(k)) {
          expect([k, a11yName(k)]).toEqual([k, expect.any(String)]);
        }
      }
    }
  });
});
