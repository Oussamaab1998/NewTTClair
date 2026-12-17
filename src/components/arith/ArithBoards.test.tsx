/**
 * ArithBoards (pack K, mockup A «Tableau et échelle»): the residue table
 * filled from the pad, a wrong cell marked, the line the board receives,
 * replay and the help picture; the ladder row by row with «Remonter»; the
 * cycle with its period; and the fallback on bad props.
 */
import React, { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import '../../i18n';
import { ComponentHost, type ComponentHostProps } from '../ComponentHost';
import type { ComponentEvent, ComponentHandle, ComponentSpec } from '../contract';
import { judgeExprLine } from '../../method/exprLine';
import { readCells } from './ArithBoards';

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

// 4s-ea-arith-1 3a: the squares modulo 5.
const squares: ComponentSpec = { component: 'ArithBoards', props: { board: 'residues', expr: 'x^(2)', modulus: 5, task: true } as never };

describe('ArithBoards, residue table', () => {
  it('fills, marks a wrong cell, then sends the right table as a line', async () => {
    const { events } = await host(squares);
    for (const v of [0, 1, 4, 3, 1]) {
      await tap(`arith-pad-${v}`);
    }
    await tap('arith-check');
    expect(screen.getByTestId('arith-note')).toBeTruthy();
    const checked = events.find(e => e.name === 'checked')!;
    expect(checked.payload).toMatchObject({ isCorrect: false, wrong: [3] });
    await tap('arith-cell-3');
    await tap('arith-pad-4');
    await tap('arith-check');
    const sent = events.find(e => e.name === 'submitted')!;
    expect(sent.payload.table).toBe('residues(x^(2);5)=0;1;4;4;1');
    expect(names(events).filter(n => n === 'cell_set')).toHaveLength(6);
    // The board judges the same line again.
    const v = judgeExprLine(
      { variable: 'n', ref: '', goals: [], knownWrong: [], arith: { kind: 'table', letter: 'x', expr: 'x^(2)', modulus: 5 } },
      [],
      sent.payload.table as string,
    );
    expect(v).toEqual({ kind: 'accepted', final: true, jumped: false });
  });
  it('replays his table with no event, and shows the engine row as a picture', async () => {
    const { events } = await host(squares, { mode: 'replay', snapshot: { cells: [0, 1, 4, null, 1] } });
    expect(screen.getByTestId('arith-cell-2')).toBeTruthy();
    expect(screen.queryByTestId('arith-check')).toBeNull();
    expect(events).toEqual([]);
    await host({ component: 'ArithBoards', props: { board: 'residues', expr: 'x^(2)+x', modulus: 3 } as never }, { mode: 'readonly' });
    expect(screen.getAllByText('2', { exact: true }).length).toBeGreaterThan(0);
  });
  it('reads a table line back', () => {
    expect(readCells('residues(x^(2);5)=0;1;?;4;1', 5)).toEqual([0, 1, null, 4, 1]);
  });
});

describe('ArithBoards, ladder and cycle', () => {
  it('shows the ladder row by row, rings the PGCD and climbs back up', async () => {
    const { events } = await host({ component: 'ArithBoards', props: { board: 'ladder', a: 17, b: 12, shown: 1, back: true } as never });
    expect(screen.queryByTestId('arith-row-1')).toBeNull();
    for (let i = 0; i < 3; i++) {
      await tap('arith-next');
    }
    expect(screen.getByTestId('arith-row-3')).toBeTruthy();
    expect(screen.getByText(/PGCD : 1\./)).toBeTruthy();
    await tap('arith-back');
    expect(names(events)).toEqual(['row_revealed', 'row_revealed', 'row_revealed', 'ladder_back']);
  });
  it('brackets the period of 2^k modulo 7', async () => {
    await host({ component: 'ArithBoards', props: { board: 'cycle', base: 2, modulus: 7, count: 6 } as never }, { mode: 'readonly' });
    expect(screen.getByText(/tous les 3/)).toBeTruthy();
    expect(screen.queryByTestId('arith-next')).toBeNull();
  });
  it('falls back on bad props', async () => {
    const { errors } = await host({ component: 'ArithBoards', props: { board: 'residues', expr: 'x^2', modulus: 40 } as never });
    expect(errors.length).toBeGreaterThan(0);
  });
});
