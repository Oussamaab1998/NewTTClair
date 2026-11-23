/**
 * The relation and limit keys (docs/LIM_RELATION_LINES_PLAN.md 4, D109): a
 * key is shown only where the step's judge reads it. A relation step gets
 * < ≤ > ≥ ⇔ 0 on « f(x) », an encadrement step its calculator with < ≤ > ≥ α,
 * a limit step lim ∞ 0 with their long-press variants; a parity step and
 * the probability calculators are unchanged.
 */
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import '../../i18n';
import i18n from '../../i18n';
import { CALC_ROWS, padLayers, type PadKey } from './keys';
import type { SheetStep } from './model';
import { infVariants, limVariants, nameTiles } from './pieces';
import { Worksheet, type SubmitInfo } from './Worksheet';
import { apply, emptyEditor, serialize } from '../lines/editor';

const STEP: SheetStep = { id: 'compare', label: { fr: 'La comparaison' } };
const ALL = (rows: readonly (readonly PadKey[])[]) => rows.flat();
const key = (k: string) =>
  fireEvent.press(screen.getByTestId(`worksheet-key-${k}`));
const submit = () => fireEvent.press(screen.getByTestId('worksheet-submit'));

beforeAll(() => i18n.changeLanguage('fr'));

describe('padLayers: the notation rows', () => {
  it('a relation step: a third row on « f(x) »', () => {
    const fx = padLayers({ letters: 'x', notation: { relations: true } })[0]!;
    expect(fx.rows.at(-1)).toEqual(['lt', 'le', 'gt', 'ge', 'iff', '0']);
    expect(fx.rows).toHaveLength(3);
  });
  it('a limit step: lim, ∞, 0', () => {
    const fx = padLayers({ letters: 'x', notation: { limits: true } })[0]!;
    expect(fx.rows.at(-1)).toEqual(['lim', 'inf', '0']);
  });
  it('an encadrement step: the calculator and < ≤ > ≥ α; a sign line: < ≤ > ≥', () => {
    expect(
      padLayers({ notation: { relations: true, alpha: true } })[0]!.rows,
    ).toEqual([...CALC_ROWS, ['lt', 'le', 'gt', 'ge', 'alpha']]);
    expect(
      padLayers({ notation: { relations: true } })[0]!.rows.at(-1),
    ).toEqual(['lt', 'le', 'gt', 'ge']);
  });
  it('every other pad is as before (no notation)', () => {
    expect(padLayers({ letters: 'x' })[0]!.rows).toHaveLength(2);
    expect(padLayers({ letters: 'x', notation: null })[0]!.rows).toHaveLength(
      2,
    );
    expect(padLayers({})).toEqual([{ id: 'calc', rows: CALC_ROWS }]);
    for (const opts of [{ letters: 'x' as const }, {}, { counting: true }]) {
      const keys = padLayers(opts).flatMap(l => ALL(l.rows));
      for (const k of ['lt', 'le', 'gt', 'ge', 'iff', 'lim', 'inf', 'alpha']) {
        expect(keys).not.toContain(k);
      }
    }
  });
  it('no row is wider than six keys', () => {
    for (const notation of [
      { relations: true },
      { limits: true },
      { relations: true, alpha: true },
    ]) {
      for (const letters of ['x' as const, undefined]) {
        for (const layer of padLayers({
          ...(letters && { letters }),
          notation,
        })) {
          for (const row of layer.rows) {
            expect(row.length).toBeLessThanOrEqual(6);
          }
        }
      }
    }
  });
});

describe('Worksheet: a relation step', () => {
  it('shows the relation row and sends a chain as the reader reads it', async () => {
    const onSubmit = jest.fn<void, [string, SubmitInfo]>();
    await render(
      <Worksheet
        step={STEP}
        prompt={null}
        lines={[]}
        tiles={nameTiles(['f'], 'x')}
        scaffold={null}
        letters="x"
        notation={{ relations: true }}
        onSubmit={onSubmit}
      />,
    );
    expect(screen.getByTestId('worksheet-key-ge')).toBeTruthy();
    expect(screen.queryByTestId('worksheet-key-lim')).toBeNull();
    // The name chip f(x), then − ( 2x − 1 ) > 0.
    await fireEvent.press(screen.getByTestId('worksheet-tile-0'));
    await key('-');
    await key('group');
    await key('2');
    await key('x');
    await key('-');
    await key('1');
    await key('close');
    await key('gt');
    await key('0');
    await submit();
    expect(onSubmit).toHaveBeenCalledWith('f(x)-(2x-1)>0', expect.anything());
    // The trace names the relation key by its key name.
    expect(onSubmit.mock.calls[0]![1].keys).toContain('gt');
  });
  it('a parity step shows no relation key', async () => {
    await render(
      <Worksheet
        step={STEP}
        prompt={null}
        lines={[]}
        tiles={[]}
        scaffold={null}
        letters="x"
        onSubmit={jest.fn()}
      />,
    );
    expect(screen.queryByTestId('worksheet-key-ge')).toBeNull();
  });
});

describe('Worksheet: an encadrement step (numbers)', () => {
  it('the calculator with α; f(□) puts the cursor inside', async () => {
    const onSubmit = jest.fn();
    await render(
      <Worksheet
        step={STEP}
        prompt={null}
        lines={[]}
        tiles={nameTiles(['f'], null)}
        scaffold={null}
        notation={{ relations: true, alpha: true }}
        onSubmit={onSubmit}
      />,
    );
    await key('0');
    await key(',');
    await key('4');
    await key('7');
    await key('lt');
    await key('alpha');
    await key('lt');
    await key('0');
    await key(',');
    await key('4');
    await key('8');
    await submit();
    expect(onSubmit).toHaveBeenCalledWith('0,47<α<0,48', expect.anything());
    await fireEvent.press(screen.getByTestId('worksheet-tile-0'));
    await key('1');
    await key(',');
    await key('2');
    await key('right');
    await key('lt');
    await key('0');
    await submit();
    expect(onSubmit).toHaveBeenLastCalledWith('f(1,2)<0', expect.anything());
  });
});

describe('Worksheet: a limit step (keys wired for the limit judge)', () => {
  const variants = { lim: limVariants(['1']), inf: infVariants() };
  it("the long press on lim gives the step's points; a variant inserts what typing writes", async () => {
    const onSubmit = jest.fn<void, [string, SubmitInfo]>();
    await render(
      <Worksheet
        step={STEP}
        prompt={null}
        lines={[]}
        tiles={[]}
        scaffold={null}
        letters="x"
        notation={{ limits: true }}
        keyVariants={variants}
        onSubmit={onSubmit}
      />,
    );
    await fireEvent(screen.getByTestId('worksheet-key-lim'), 'longPress');
    expect(screen.getByTestId('worksheet-variants')).toBeTruthy();
    for (const id of [
      'lim(x→+∞)',
      'lim(x→-∞)',
      'lim(x→1⁺)',
      'lim(x→1⁻)',
      'lim(x→1)',
      'lim(x→)',
    ]) {
      expect(screen.getByTestId(`worksheet-variant-${id}`)).toBeTruthy();
    }
    await fireEvent.press(screen.getByTestId('worksheet-variant-lim(x→1⁺)'));
    await key('x');
    await submit();
    expect(onSubmit).toHaveBeenCalledWith('lim(x→1⁺)x', expect.anything());
    // The same nodes as typing it: lim, 1, + (⁺ after a number).
    const typed = ['lim', '1', '+'].reduce(
      (s, k) => apply(s, k as never),
      emptyEditor(),
    );
    expect(serialize(typed.root)).toBe('lim(x→1⁺)');
  });
  it('the long press on ∞: +∞ and −∞', async () => {
    await render(
      <Worksheet
        step={STEP}
        prompt={null}
        lines={[]}
        tiles={[]}
        scaffold={null}
        letters="x"
        notation={{ limits: true }}
        keyVariants={variants}
        onSubmit={jest.fn()}
      />,
    );
    await fireEvent(screen.getByTestId('worksheet-key-inf'), 'longPress');
    expect(screen.getByTestId('worksheet-variant-+∞')).toBeTruthy();
    expect(screen.getByTestId('worksheet-variant--∞')).toBeTruthy();
  });
});
