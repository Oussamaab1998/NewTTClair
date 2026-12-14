/**
 * TableBuilder (pack B2, mockup A «Ligne par ligne»): the row of x typed and
 * checked first, then each row by taps, a wrong row marked with what to look
 * at, the next row opened on a right one, the line the board receives, the
 * printed row of x, replay, a help picture, and the fallback.
 */
import React, { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import '../../i18n';
import { ComponentHost, type ComponentHostProps } from '../ComponentHost';
import type { ComponentEvent, ComponentHandle, ComponentSpec } from '../contract';
import { encodeTable, signTableOf, tableAnswer, valuesTableOf } from '../../engine/signTable';

async function host(spec: ComponentSpec, extra: Partial<ComponentHostProps> = {}) {
  const events: ComponentEvent[] = [];
  const errors: unknown[][] = [];
  const ref = createRef<ComponentHandle>();
  await render(
    <ComponentHost
      spec={spec}
      defaultInstanceId="t1"
      mode="interactive"
      onEvent={e => events.push(e)}
      onError={(...a) => errors.push(a)}
      handleRef={ref}
      {...extra}
    />,
  );
  return { events, errors, ref };
}
const tap = (id: string) => fireEvent.press(screen.getByTestId(id));
const names = (events: ComponentEvent[]) => events.map(e => e.name);

// 2s-t1-ch02-1 Q3b: (2x² − 5x − 3)/(x − 1).
const model = signTableOf({
  factors: [{ expr: '2x^2-5x-3' }, { expr: 'x-1', den: true }],
  label: '\\frac{2x^2-5x-3}{x-1}',
});
const spec: ComponentSpec = { component: 'TableBuilder', props: { model, typedX: true } as never };

const typeValue = async (keys: string[]) => {
  for (const k of keys) await tap(`tb-key-${k}`);
  await tap('tb-key-ok');
};
/** Taps a cell until it shows the value (a cycle of three). */
const setCell = async (row: string, j: number, times: number) => {
  for (let i = 0; i < times; i++) await tap(`tb-cell-${row}-${j}`);
};
// Taps per cell: sign + 1, − 2; mark 0 1, ‖ 2; empty 0.
const SIGN = { '+': 1, '-': 2 } as const;
const MARK = { '': 0, '0': 1, '‖': 2 } as const;
const fillRow = async (row: string, cells: string[]) => {
  for (let j = 0; j < cells.length; j++) {
    const c = cells[j]!;
    await setCell(row, j, j % 2 === 0 ? SIGN[c as '+' | '-'] : MARK[c as '' | '0' | '‖']);
  }
};

describe('TableBuilder, mockup A', () => {
  it('the row of x first: a forgotten forbidden value is marked, then the rows open one by one', async () => {
    const { events, ref } = await host(spec);
    expect(screen.getByTestId('tb-progress')).toHaveTextContent('1 / 4', { exact: false });
    expect(screen.getByTestId('tb-row-r1')).toHaveTextContent('après', { exact: false });
    await typeValue(['−', '1', '/', '2']);
    await typeValue(['3']);
    await tap('tb-check');
    expect(screen.getByTestId('tb-wrong')).toHaveTextContent('dénominateur', { exact: false });
    expect(events.at(-1)).toMatchObject({ name: 'row_checked', payload: { row: 'x', ok: false, code: 'table_x_missing' } });
    // He takes 3 back, adds 1 then 3.
    await tap('tb-x-1');
    await typeValue(['1']);
    await typeValue(['3']);
    await tap('tb-check');
    expect(screen.queryByTestId('tb-wrong')).toBeNull();
    expect(screen.getByTestId('tb-progress')).toHaveTextContent('2 / 4', { exact: false });
    // Row 1 with one wrong cell: marked, and only that one.
    await fillRow('r1', ['+', '0', '-', '', '+', '0', '+']);
    await tap('tb-check');
    expect(events.at(-1)).toMatchObject({ name: 'row_checked', payload: { row: 'r1', ok: false, code: 'table_sign', cells: [4] } });
    await setCell('r1', 4, 2); // + → − → (empty) … tap twice more lands on −
    await setCell('r1', 4, 2);
    await tap('tb-check');
    expect(events.at(-1)).toMatchObject({ name: 'row_checked', payload: { row: 'r1', ok: true } });
    await fillRow('r2', ['-', '', '-', '0', '+', '', '+']);
    await tap('tb-check');
    // The last row: 0 at the forbidden value is named.
    await fillRow('p', ['-', '0', '+', '0', '-', '0', '+']);
    await tap('tb-check');
    expect(screen.getByTestId('tb-wrong')).toHaveTextContent('valeur interdite', { exact: false });
    await setCell('p', 3, 1);
    await tap('tb-check');
    expect(screen.getByTestId('tb-correct')).toBeTruthy();
    const sent = events.find(e => e.name === 'submitted')!;
    expect(sent.payload.table).toBe(encodeTable(tableAnswer(model)));
    expect(names(events)).toContain('x_value_added');
    expect(names(events)).toContain('cell_set');
    expect(ref.current?.getStateSnapshot()).toMatchObject({ active: 4 });
  });

  it('a printed row of x starts on the first row', async () => {
    await host({ component: 'TableBuilder', props: { model, typedX: false } as never });
    expect(screen.getByTestId('tb-progress')).toHaveTextContent('1 / 3', { exact: false });
    expect(screen.getByTestId('tb-x-1')).toHaveTextContent('1');
  });

  it('a values table: typed cells', async () => {
    const values = valuesTableOf('x^2-1', ['-1', '2']);
    const { events } = await host({ component: 'TableBuilder', props: { model: values, typedX: false } as never });
    await tap('tb-cell-f-0');
    await typeValue(['0']);
    await tap('tb-cell-f-1');
    await typeValue(['3']);
    await tap('tb-check');
    expect(events.find(e => e.name === 'submitted')?.payload.table).toBe('tableau x: -1;2 | f: 0 3');
  });

  it('replay and the help picture: no touch, no event', async () => {
    const line = encodeTable(tableAnswer(model));
    const { events } = await host({ component: 'TableBuilder', props: { model, filled: line } as never }, { mode: 'readonly' });
    expect(screen.queryByTestId('tb-check')).toBeNull();
    expect(screen.getByTestId('tb-cell-p-3')).toHaveTextContent('‖');
    await tap('tb-cell-p-3');
    expect(events).toEqual([]);
    await host({ component: 'TableBuilder', props: { model, reveal: true } as never }, { mode: 'readonly' });
    expect(screen.getAllByTestId('tb-cell-r2-3')[0]).toHaveTextContent('0');
  });

  it('bad props fall back, never crash', async () => {
    const { errors } = await host({ component: 'TableBuilder', props: { model: { kind: 'sign', points: [], ends: ['a', 'b'], rows: [] } } as never });
    expect(errors.length).toBeGreaterThan(0);
  });
});
