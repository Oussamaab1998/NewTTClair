/**
 * IntervalBuilder (pack B2-line, comp.IntervalBuilder, mockup A «Poser les
 * bornes»): ends put by taps on G0's graduated line, a bracket turned by a
 * second tap, ∞ by its button, a second piece, the engine's verdict in task
 * mode (never the right ends), the line the board receives, replay, and the
 * fallback. Then the pure pieces: the tap model, the drawing's line and its
 * judge, and the board's template `interval_draw`.
 */
import React, { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import '../../i18n';
import { ComponentHost, type ComponentHostProps } from '../ComponentHost';
import type { ComponentEvent, ComponentHandle, ComponentResult, ComponentSpec } from '../contract';
import { stripOf } from '../geometry/PointPlacer';
import { decodeDrawing, encodeDrawing, judgeDrawing } from '../../engine/intervalDrawing';
import { addPiece, emptyModel, isComplete, nudge, setInfinity, tapTick, drawingOf } from './intervalModel';
import { graduatedOf } from './intervalGraduated';
import { judgeIntervalLine } from '../../method/intervalLine';
import { evaluateLine } from '../../method/frame';
import type { Graph } from '../../method/graph';
import { mutationsFor } from '../../method/mutations';
import { buildGraphFor } from '../../method/templates';
import { notationOf } from '../../method/graph';
import '../../method/library';

async function host(spec: ComponentSpec, extra: Partial<ComponentHostProps> = {}) {
  const events: ComponentEvent[] = [];
  const errors: unknown[][] = [];
  const results: ComponentResult[] = [];
  const ref = createRef<ComponentHandle>();
  await render(
    <ComponentHost
      spec={spec}
      defaultInstanceId="t1"
      mode="interactive"
      onEvent={e => events.push(e)}
      onError={(...a) => errors.push(a)}
      onResult={r => results.push(r)}
      handleRef={ref}
      {...extra}
    />,
  );
  return { events, errors, results, ref };
}
const tap = (id: string) => fireEvent.press(screen.getByTestId(id));
const names = (events: ComponentEvent[]) => events.map(e => e.name);

// 1s-num2-1 6a: the line from 0 to 2 in quarters, the set [1 ; 7/4].
const LINE = { from: 0, to: 2, step: '1/4' };
const strip = stripOf({ from: 0, to: 2, step: 0.25 }, 320);
/** A touch near x on the line: it snaps to the graduation. */
const touch = async (x: number) =>
  fireEvent.press(screen.getByTestId('interval-line'), { nativeEvent: { locationX: strip.px(x) + 2, locationY: 40 } });

describe('IntervalBuilder, mockup A', () => {
  it('puts two closed ends, turns one open by a second tap, sends the line', async () => {
    const { events, ref } = await host({ component: 'IntervalBuilder', props: { line: LINE } as never });
    await touch(1);
    await touch(1.75);
    expect(screen.getByTestId('interval-readout')).toHaveTextContent('[1 ; 7/4]');
    await touch(1.75);
    expect(screen.getByTestId('interval-readout')).toHaveTextContent('[1 ; 7/4[');
    expect(ref.current?.getStateSnapshot?.()).toEqual({ placed: '[1;7/4[' });
    await tap('interval-check');
    expect(names(events)).toEqual(['put_end', 'put_end', 'toggle_end', 'submitted']);
    // Free mode: no target, no verdict; the board judges his line.
    expect(events.at(-1)!.payload).toEqual({ set: '[1;7/4[', attempt: 1 });
  });

  it('a third tap on an open end takes it away; Vérifier waits for a whole piece', async () => {
    const { events } = await host({ component: 'IntervalBuilder', props: { line: LINE } as never });
    await touch(0.5);
    await touch(0.5);
    await touch(0.5);
    expect(names(events)).toEqual(['put_end', 'toggle_end', 'remove_end']);
    await tap('interval-check');
    expect(names(events)).not.toContain('submitted');
  });

  it('∞ by its button, a second piece, then the union', async () => {
    const { events } = await host({ component: 'IntervalBuilder', props: { line: LINE, maxPieces: 2 } as never });
    await tap('interval-minus-inf');
    await touch(0.5);
    await touch(0.5);
    await tap('interval-add-piece');
    await touch(1.5);
    await tap('interval-plus-inf');
    await touch(1.5);
    expect(screen.getByTestId('interval-readout')).toHaveTextContent(']\u2212\u221e ; 1/2[\u222a]3/2 ; +\u221e[');
    await tap('interval-check');
    expect(names(events)).toEqual([
      'set_infinity', 'put_end', 'toggle_end', 'add_piece', 'put_end', 'set_infinity', 'toggle_end', 'submitted',
    ]);
  });

  it('task mode: the engine says what is off, never the right end', async () => {
    const { events, results } = await host({
      component: 'IntervalBuilder',
      props: { line: LINE, target: '[1;7/4]' } as never,
    });
    await touch(1);
    await touch(1.5);
    await tap('interval-check');
    expect(screen.getByTestId('interval-wrong')).toBeTruthy();
    expect(events.at(-1)!.payload).toEqual({ set: '[1;3/2]', attempt: 1, isCorrect: false, why: 'end', at: '3/2' });
    expect(JSON.stringify(events.at(-1)!.payload)).not.toContain('7/4');
    await tap('interval-right');
    await tap('interval-check');
    expect(screen.getByTestId('interval-correct')).toBeTruthy();
    expect(results.map(r => r.correct)).toEqual([false, true]);
    expect(events.at(-1)!.payload).toMatchObject({ set: '[1;7/4]', attempt: 2, isCorrect: true });
  });

  it('replay draws his line and emits nothing', async () => {
    const { events } = await host(
      { component: 'IntervalBuilder', props: { line: LINE, placed: ']1/2;3/2]' } as never },
      { mode: 'replay' },
    );
    expect(screen.getByTestId('interval-readout')).toHaveTextContent(']1/2 ; 3/2]');
    await touch(1);
    expect(events).toEqual([]);
    expect(screen.queryByTestId('interval-check')).toBeNull();
  });

  it('falls back on props it cannot draw', async () => {
    const { errors } = await host({ component: 'IntervalBuilder', props: { line: { from: 0, to: 1, step: '1/3', x: 1 } } as never });
    expect(errors.length).toBeGreaterThan(0);
    const r = await host({ component: 'IntervalBuilder', props: { line: { from: 0, to: 1, step: 0.3 } } as never });
    expect(r.errors.length).toBeGreaterThan(0);
  });
});

describe('the tap model', () => {
  const g = graduatedOf({ from: 0, to: 2, step: '1/4' } as never);
  it('two ends make a piece; with two, a tap moves the nearer one', () => {
    let m = tapTick(emptyModel(), 4).model;
    m = tapTick(m, 6).model;
    expect(isComplete(m)).toBe(true);
    const c = tapTick(m, 7);
    expect(c.event?.name).toBe('move_end');
    expect(encodeDrawing(drawingOf(c.model, g)!)).toBe('[1;7/4]');
    const n = nudge(c.model, 1, g.count);
    expect(encodeDrawing(drawingOf(n.model, g)!)).toBe('[1;2]');
    expect(nudge(n.model, 1, g.count).event).toBeNull();
  });
  it('a lone closed end is a point; no new piece before a whole one', () => {
    expect(addPiece(emptyModel(), 2).event).toBeNull();
    const m = tapTick(emptyModel(), 4).model;
    expect(encodeDrawing(drawingOf(m, g)!)).toBe('{1}');
    expect(addPiece(m, 2).event?.name).toBe('add_piece');
    expect(addPiece(m, 1).event).toBeNull();
  });
  it('∞ replaces the end on its side; a second tap takes it back', () => {
    let m = tapTick(emptyModel(), 2).model;
    m = tapTick(m, 6).model;
    const c = setInfinity(m, 1);
    expect(encodeDrawing(drawingOf(c.model, g)!)).toBe('[1/2;+∞[');
    expect(setInfinity(c.model, 1).event?.name).toBe('remove_infinity');
  });
});

describe('the drawing as a line', () => {
  it('reads the books syntax back, ∅ and ℝ included', () => {
    for (const s of ['[1;7/4]', ']-∞;-3[∪]1;+∞[', '{2}', '[-1/2;0[']) {
      expect(encodeDrawing(decodeDrawing(s)!)).toBe(s);
    }
    expect(decodeDrawing('S=∅')).toEqual([]);
    expect(decodeDrawing('ℝ')).toHaveLength(1);
    expect(decodeDrawing('[2;1]')).toBeNull();
    expect(decodeDrawing('[-∞;1]')).toBeNull();
  });
  it('judges the first thing off from the left', () => {
    const want = decodeDrawing('[1;7/4]')!;
    expect(judgeDrawing(want, decodeDrawing(']1;7/4]')!)).toEqual({ ok: false, why: 'bracket', at: '1' });
    expect(judgeDrawing(want, decodeDrawing('[1;+∞[')!)).toEqual({ ok: false, why: 'inf', at: '+∞' });
    expect(judgeDrawing(want, decodeDrawing('[0;1/2]∪[1;7/4]')!)).toEqual({ ok: false, why: 'count', at: '' });
    expect(judgeDrawing(want, decodeDrawing('x∈[1;7/4]')!)).toEqual({ ok: true });
  });
});

describe('interval_draw on the board', () => {
  const build = (args: object): Graph => buildGraphFor({ template: 'interval_draw', args: args as never }, { inputs: {} });

  it('puts the line in place of the pad and judges his drawing', () => {
    const g = build({ line: LINE, set: '[1;7/4]', start: '-1<=4x-5<=2' });
    const node = g.nodes.find(n => n.interval)!;
    expect(notationOf(node)?.interval).toMatchObject({ line: LINE });
    expect(judgeIntervalLine(node.interval!, '[1;7/4]')).toEqual({ kind: 'right' });
    expect(judgeIntervalLine(node.interval!, '[1;7/4[')).toMatchObject({ kind: 'wrong', code: 'interval_bracket' });
    const table = mutationsFor(g);
    const o = evaluateLine({ raw: '[1;7/4]', graph: g, table, card: 'draw', credited: new Set(), accepted: [] }).outcome;
    expect(o.kind).toBe('credit');
    const w = evaluateLine({ raw: '[1;3/2]', graph: g, table, card: 'draw', credited: new Set(), accepted: [] }).outcome;
    expect(w).toMatchObject({ kind: 'expr_wrong', place: { code: 'interval_end' } });
  });

  it('refuses a set the inequation does not give, or ends off the line', () => {
    expect(() => build({ line: LINE, set: '[1;3/2]', start: '-1<=4x-5<=2' })).toThrow();
    expect(() => build({ line: { from: 0, to: 2, step: '1/2' }, set: '[1;7/4]' })).toThrow();
  });
});
