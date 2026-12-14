/**
 * TrigCircle (pack F2, comp.TrigCircle, mockup A «Toucher les graduations»):
 * points put by taps on the graduations, named in the question's order, a
 * point taken away by a second tap, the engine's verdict in task mode (never
 * the right graduation), the line the board receives, replay, and the
 * fallback. Then the pure pieces: the circle's engine (graduations, the
 * placement line, its judge), the tap model, and the board's template
 * `trig_circle`.
 */
import React, { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import '../../i18n';
import { ComponentHost, type ComponentHostProps } from '../ComponentHost';
import type { ComponentEvent, ComponentHandle, ComponentResult, ComponentSpec } from '../contract';
import { theme } from '../../theme';
import {
  decodePlacement,
  encodePlacement,
  isLabelled,
  judgePlacement,
  readAngle,
  tickAngle,
  tickOf,
} from '../../engine/trigCircle';
import { circlePointsOf, isComplete, tapTick, type Placed } from './trigCircleModel';
import { judgeCircleLine } from '../../method/circleLine';
import { evaluateLine } from '../../method/frame';
import { notationOf, type Graph } from '../../method/graph';
import { mutationsFor } from '../../method/mutations';
import { buildGraphFor } from '../../method/templates';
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

// The circle as the component draws it before its first layout.
const SIZE = Math.min(theme.plot.defaultWidth, 340);
const R = SIZE / 2 - 38;
/** A touch near the angle q·π, a little off the circle: it snaps to the graduation. */
const touch = async (q: number, off = 0.03) => {
  const a = Math.PI * (q + off / 12);
  return fireEvent.press(screen.getByTestId('trig-circle-touch'), {
    nativeEvent: { locationX: SIZE / 2 + R * Math.cos(a), locationY: SIZE / 2 - R * Math.sin(a) },
  });
};

// 3s-gp-tr-3 Q1: the images of 47π/6, −22π/3 and 1001π/4.
const ABC = { names: ['A', 'B', 'C'] };

describe('TrigCircle, mockup A', () => {
  it('names the points in order, takes one away by a second tap, sends the line', async () => {
    const { events, ref } = await host({ component: 'TrigCircle', props: ABC as never });
    await touch(-1 / 6);
    await touch(2 / 3);
    await touch(1 / 4);
    expect(screen.getByTestId('trig-circle-readout')).toHaveTextContent('A = −π/6 B = 2π/3 C = π/4');
    expect(ref.current?.getStateSnapshot?.()).toEqual({ placed: 'A(-π/6) B(2π/3) C(π/4)' });
    // B taken away, then put again: it gets its name back.
    await touch(2 / 3);
    await touch(3 / 4);
    expect(ref.current?.getStateSnapshot?.()).toEqual({ placed: 'A(-π/6) B(3π/4) C(π/4)' });
    await tap('trig-circle-check');
    expect(names(events)).toEqual(['put_point', 'put_point', 'put_point', 'remove_point', 'put_point', 'submitted']);
    expect(events[0]!.payload).toEqual({ name: 'A', k: 22, at: '-π/6' });
    // Free mode: no target, no verdict; the board judges his line.
    expect(events.at(-1)!.payload).toEqual({ placement: 'A(-π/6) B(3π/4) C(π/4)', attempt: 1 });
  });

  it('Vérifier waits for every named point; a tap in the middle does nothing', async () => {
    const { events } = await host({ component: 'TrigCircle', props: ABC as never });
    await touch(0);
    fireEvent.press(screen.getByTestId('trig-circle-touch'), { nativeEvent: { locationX: SIZE / 2, locationY: SIZE / 2 } });
    await tap('trig-circle-check');
    expect(names(events)).toEqual(['put_point']);
  });

  it('task mode: the engine says which point is off, never where it goes', async () => {
    const { events, results } = await host({
      component: 'TrigCircle',
      props: { ...ABC, target: 'A(-π/6) B(2π/3) C(π/4)' } as never,
    });
    await touch(-1 / 6);
    await touch(1 / 3);
    await touch(1 / 4);
    await tap('trig-circle-check');
    expect(screen.getByTestId('trig-circle-wrong')).toBeTruthy();
    expect(events.at(-1)!.payload).toEqual({
      placement: 'A(-π/6) B(π/3) C(π/4)',
      attempt: 1,
      isCorrect: false,
      why: 'place',
      at: 'B',
    });
    expect(JSON.stringify(events.at(-1)!.payload)).not.toContain('2π/3');
    await touch(1 / 3);
    await touch(2 / 3);
    await tap('trig-circle-check');
    expect(screen.getByTestId('trig-circle-correct')).toBeTruthy();
    expect(results.map(r => r.correct)).toEqual([false, true]);
  });

  it('points with no name, up to maxPoints', async () => {
    const { events } = await host({ component: 'TrigCircle', props: { maxPoints: 2 } as never });
    await touch(1 / 6);
    await touch(5 / 6);
    await touch(-1 / 2);
    expect(names(events)).toEqual(['put_point', 'put_point']);
    await tap('trig-circle-check');
    expect(events.at(-1)!.payload).toEqual({ placement: '(π/6) (5π/6)', attempt: 1 });
  });

  it('replay draws his line and emits nothing', async () => {
    const { events } = await host(
      { component: 'TrigCircle', props: { ...ABC, placed: 'A(-π/6) B(2π/3)' } as never },
      { mode: 'replay' },
    );
    expect(screen.getByTestId('trig-circle-readout')).toHaveTextContent('A = −π/6 B = 2π/3');
    await touch(1 / 4);
    expect(events).toEqual([]);
    expect(screen.queryByTestId('trig-circle-check')).toBeNull();
  });

  it('falls back on props it cannot draw', async () => {
    for (const props of [
      { division: 5 },
      { names: ['A', 'A'] },
      { names: ['a'] },
      { names: ['A'], target: '(π/6)' },
      { division: 4, target: '(π/6)' },
      { maxPoints: 1, placed: '(π/6) (5π/6)' },
    ]) {
      const r = await host({ component: 'TrigCircle', props: props as never });
      expect([props, r.errors.length > 0]).toEqual([props, true]);
    }
  });
});

describe('the circle engine', () => {
  it('graduations: every π/12, the strong ones labelled', () => {
    expect(tickAngle(22, 12)).toEqual([-1, 6]);
    expect(tickAngle(12, 12)).toEqual([1, 1]);
    expect(tickOf([47, 6], 12)).toBe(22);
    expect(tickOf([1, 5], 12)).toBeNull();
    expect(Array.from({ length: 24 }, (_, k) => k).filter(k => isLabelled(k, 12))).toHaveLength(16);
  });

  it('reads and writes a placement; refuses a mixed or doubled one', () => {
    for (const s of ['A(-π/6) B(2π/3) C(π/4)', '(π/6) (5π/6)', 'M₁(0) M₂(π)']) {
      expect(encodePlacement(decodePlacement(s)!)).toBe(s);
    }
    expect(decodePlacement('A(13π/6)')).toEqual([{ name: 'A', at: [1, 6] }]);
    expect(decodePlacement('A(−π/6)')).toEqual([{ name: 'A', at: [-1, 6] }]);
    expect(readAngle('pi/6')).toBeNull();
    expect(decodePlacement('A(π/6) (π/3)')).toBeNull();
    expect(decodePlacement('A(π/6) A(π/3)')).toBeNull();
    expect(decodePlacement('A(π/6) x')).toBeNull();
  });

  it('judges named points by name and points with no name as a set, modulo 2π', () => {
    const want = decodePlacement('A(-π/6) B(2π/3) C(π/4)')!;
    expect(judgePlacement(want, decodePlacement('C(π/4) A(11π/6) B(2π/3)')!)).toEqual({ ok: true });
    expect(judgePlacement(want, decodePlacement('A(π/6) B(2π/3) C(π/4)')!)).toEqual({ ok: false, why: 'place', at: 'A' });
    expect(judgePlacement(want, decodePlacement('A(-π/6) B(2π/3)')!)).toEqual({ ok: false, why: 'count', at: 'C' });
    expect(judgePlacement(want, decodePlacement('A(-π/6) B(2π/3) C(π/4) D(0)')!)).toEqual({ ok: false, why: 'name', at: 'D' });
    const set = decodePlacement('(π/6) (5π/6)')!;
    expect(judgePlacement(set, decodePlacement('(5π/6) (π/6)')!)).toEqual({ ok: true });
    expect(judgePlacement(set, decodePlacement('(π/6) (π/3)')!)).toEqual({ ok: false, why: 'place', at: 'π/3' });
    expect(judgePlacement(set, decodePlacement('(π/6)')!)).toEqual({ ok: false, why: 'count', at: '' });
  });
});

describe('the tap model', () => {
  const room = { names: ['A', 'B'], maxPoints: 2 };
  it('names in order, a freed name comes back, nothing past the last name', () => {
    let pts: Placed[] = tapTick([], 2, room).points;
    pts = tapTick(pts, 8, room).points;
    expect(isComplete(pts, room)).toBe(true);
    expect(tapTick(pts, 5, room).event).toBeNull();
    const freed = tapTick(pts, 2, room);
    expect(freed.event).toEqual({ name: 'remove_point', payload: { name: 'A', k: 2 } });
    const back = tapTick(freed.points, 4, room);
    expect(back.event).toEqual({ name: 'put_point', payload: { name: 'A', k: 4 } });
    expect(encodePlacement(circlePointsOf(back.points, 12, room))).toBe('A(π/3) B(2π/3)');
  });
});

describe('trig_circle on the board', () => {
  const build = (args: object): Graph => buildGraphFor({ template: 'trig_circle', args: args as never }, { inputs: {} });
  const POINTS = [
    { name: 'A', angle: '47*pi/6' },
    { name: 'B', angle: '-22*pi/3' },
    { name: 'C', angle: '1001*pi/4' },
  ];

  it('puts the circle in place of the pad, never its target, and judges his points', () => {
    const g = build({ points: POINTS });
    expect(g.cards).toEqual(['idea', 'place', 'conclude']);
    const node = g.nodes.find(n => n.circle)!;
    expect(node.circle!.target).toBe('A(-π/6) B(2π/3) C(π/4)');
    expect(notationOf(node)?.circle).toEqual({ division: 12, names: ['A', 'B', 'C'], maxPoints: 3 });
    expect(judgeCircleLine(node.circle!, 'A(-π/6) B(2π/3) C(π/4)')).toEqual({ kind: 'right' });
    expect(judgeCircleLine(node.circle!, 'A(π/6) B(2π/3) C(π/4)')).toEqual({ kind: 'wrong', code: 'circle_place', label: 'A' });
    const table = mutationsFor(g);
    const o = evaluateLine({ raw: 'A(-π/6) B(2π/3) C(π/4)', graph: g, table, card: 'place', credited: new Set(), accepted: [] }).outcome;
    expect(o.kind).toBe('credit');
    const w = evaluateLine({ raw: 'A(-π/6) B(2π/3)', graph: g, table, card: 'place', credited: new Set(), accepted: [] }).outcome;
    expect(w).toMatchObject({ kind: 'expr_wrong', place: { code: 'circle_count', label: 'C' } });
  });

  it('with measures, each principal measure is a line first, on its own card', () => {
    // Three measures: a plan has at most 5 cards, so the idea card goes.
    expect(() => build({ points: POINTS, measures: true })).toThrow(/more than 5 cards/);
    const g = build({ points: POINTS, measures: true, idea: false });
    expect(g.cards).toEqual(['measure', 'measure2', 'measure3', 'place', 'conclude']);
    expect(g.nodes.map(n => [n.id, n.planCard])).toEqual([
      ['measure', 'measure'],
      ['measure2', 'measure2'],
      ['measure3', 'measure3'],
      ['circle', 'place'],
    ]);
    const table = mutationsFor(g);
    const line = (raw: string, card: string) =>
      evaluateLine({ raw, graph: g, table, card, credited: new Set(), accepted: [] }).outcome;
    expect(line('47π/6≡-π/6[2π]', 'measure')).toMatchObject({ kind: 'credit' });
    expect(line('-22π/3≡2π/3[2π]', 'measure2')).toMatchObject({ kind: 'credit' });
  });

  it('points with no name, checked by their sine', () => {
    const g = build({ points: [{ angle: 'pi/6' }, { angle: '5*pi/6' }], check: { fn: 'sin', value: '1/2' } });
    expect(notationOf(g.nodes[0])?.circle).toEqual({ division: 12, maxPoints: 2 });
    expect(judgeCircleLine(g.nodes[0]!.circle!, '(5π/6) (π/6)')).toEqual({ kind: 'right' });
  });

  it('refuses content the circle cannot hold', () => {
    expect(() => build({ points: [{ angle: 'pi/5' }] })).toThrow(/graduation/);
    expect(() => build({ points: [{ angle: 'pi/6' }, { angle: 'pi/3' }], check: { fn: 'sin', value: '1/2' } })).toThrow(/sin/);
    expect(() => build({ points: [{ name: 'A', angle: 'pi/6' }, { angle: 'pi/3' }] })).toThrow(/name/);
    expect(() => build({ points: [{ angle: 'pi/6' }, { angle: '13*pi/6' }] })).toThrow(/twice/);
    expect(() => build({ points: [{ name: 'A', angle: 'pi/6' }], division: 4 })).toThrow();
  });
});
