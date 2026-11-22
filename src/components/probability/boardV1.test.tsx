/**
 * The v1 probability components on the lesson board
 * (docs/exercises/3S-SE-PROBABILITES-EX2.md, «What is new» 9 and 10):
 * white balls (letter B, a white fill with an ink outline), and the board's
 * gate of Urn, OutcomeSpace, ComplementView and EventPicker: with `explore`
 * they hold their stage until `explored`; without it (the guided lesson, the
 * AI) nothing changes.
 */
import React, { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import '../../i18n';
import { urnLine } from '../../ai/packs/build';
import type { Experiment } from '../../engine/calls';
import { BallColorSchema, enumerateOutcomes, type Ball } from '../../engine/probability';
import { contrast } from '../../theme/contrast';
import { theme } from '../../theme';
import { propsOf } from '../../planner/llm/catalog';
import { ComponentHost } from '../ComponentHost';
import type { ComponentEvent, ComponentHandle, ComponentSpec } from '../contract';
import { isGate, opensGate, resolveSpec } from '../registry';
import { ExploredPayloadSchema } from '../probability2/finding';
import { ballLabels, outcomeLabel } from './logic';

/** The urn of the exercise: 3 red (value 1), 2 white (value 0). */
const URN: Ball[] = [
  ...['r1', 'r2', 'r3'].map(id => ({ id, value: 1, color: 'red' as const })),
  ...['b1', 'b2'].map(id => ({ id, value: 0, color: 'white' as const })),
];
const WITH: Experiment = { urn: URN, draw: 'ordered_with_replacement', k: 2 };
const WITHOUT: Experiment = { urn: URN, draw: 'ordered', k: 2 };
const AT_ONCE: Experiment = { urn: URN, draw: 'simultaneous', k: 2 };
const SAME = { id: 'all_equal' } as const;
const A_WHITE = { id: 'any_value', args: { value: 0 } } as const;

async function mount(
  spec: ComponentSpec,
  experiment: Experiment,
  o: { mode?: 'interactive' | 'readonly' | 'replay'; snapshot?: Record<string, unknown> } = {},
) {
  const events: ComponentEvent[] = [];
  const errors: unknown[][] = [];
  const ref = createRef<ComponentHandle>();
  await render(
    <ComponentHost
      spec={spec}
      defaultInstanceId="b1"
      mode={o.mode ?? 'interactive'}
      experiment={experiment}
      onEvent={e => events.push(e)}
      onError={(...a) => errors.push(a)}
      handleRef={ref}
      {...(o.snapshot && { snapshot: o.snapshot as never })}
    />,
  );
  return { events, errors, ref };
}
const explored = (events: ComponentEvent[]) => events.filter(e => e.name === 'explored');

describe('white balls', () => {
  it('white is a ball colour; the urn check keeps one value per colour', () => {
    expect(BallColorSchema.options).toContain('white');
    expect(resolveSpec({ component: 'Urn', props: {} }, WITH).ok).toBe(true);
    const mixed = [
      ...['r1', 'r2', 'r3'].map(id => ({ id, value: 1, color: 'red' })),
      { id: 'b1', value: 0, color: 'white' },
      { id: 'b2', value: 1, color: 'white' },
    ];
    expect(resolveSpec({ component: 'Urn', props: { balls: mixed } }, WITH)).toMatchObject({ ok: false });
  });

  it('a white ball shows the letter B, numbered within its colour', () => {
    expect([...ballLabels(URN, true).values()]).toEqual(['R₁', 'R₂', 'R₃', 'B₁', 'B₂']);
    const labels = ballLabels(URN, true);
    const draws = enumerateOutcomes(URN, 'ordered', 2);
    expect(draws).toHaveLength(20);
    expect(outcomeLabel(draws.find(d => d.id === 'r1-b2')!, labels, 'ordered')).toBe('(R₁ ; B₂)');
    expect(enumerateOutcomes(URN, 'ordered_with_replacement', 2)).toHaveLength(25);
    expect(enumerateOutcomes(URN, 'simultaneous', 2)).toHaveLength(10);
  });

  it('in the Urn: the letter, a spoken colour, a white fill drawn by an ink outline', async () => {
    const { errors } = await mount({ component: 'Urn', props: {} }, WITH);
    expect(errors).toEqual([]);
    expect(screen.getByText('B₂')).toBeOnTheScreen();
    expect(screen.getByTestId('urn-ball-b1')).toHaveProp('accessibilityLabel', 'كورة بيضاء 1');
    expect(screen.getByTestId('urn-ball-b1')).toHaveStyle({
      backgroundColor: theme.color.ball.white.fill,
      borderColor: theme.color.ball.white.edge,
    });
    // red keeps its look: the edge is its fill
    expect(screen.getByTestId('urn-ball-r1')).toHaveStyle({
      backgroundColor: theme.color.ball.red.fill,
      borderColor: theme.color.ball.red.fill,
    });
  });

  it('never colour alone: the letter is readable on white, the outline stands out from the card and the paper', () => {
    const { white } = theme.color.ball;
    expect(contrast(white.text, white.fill)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(white.edge, theme.color.card)).toBeGreaterThanOrEqual(3);
    expect(contrast(white.edge, theme.color.paper)).toBeGreaterThanOrEqual(3);
  });

  it("the AI pack counts the whites; a red and black urn's line is as before", () => {
    expect(urnLine(AT_ONCE, 'question')).toBe('Urn: 3 red, 2 white, 2 drawn, draw simultaneous.');
    expect(urnLine(WITH, 'exercise')).toBe(
      'Urn: 3 red (R1..R3), 2 white (B1..B2), 2 drawn, draw: ordered_with_replacement. "main" lists and engine_call "exercise" use these balls.',
    );
    const rn: Experiment = {
      urn: [
        { id: 'r1', value: 1, color: 'red' },
        { id: 'n1', value: 0, color: 'black' },
        { id: 'n2', value: 0, color: 'black' },
      ],
      draw: 'simultaneous',
      k: 2,
    };
    expect(urnLine(rn, 'question')).toBe('Urn: 1 red, 2 black, 2 drawn, draw simultaneous.');
  });
});

describe('the board gate: registry and props', () => {
  const NAMES = ['Urn', 'OutcomeSpace', 'EventPicker', 'ComplementView'] as const;

  it('a gate only with explore; `explored` opens it, nothing else does', () => {
    for (const name of NAMES) {
      expect(isGate(name, {})).toBe(false);
      expect(isGate(name, { explore: false })).toBe(false);
      expect(isGate(name, { explore: true })).toBe(true);
      expect(opensGate(name, 'explored')).toBe(true);
    }
    expect(opensGate('EventPicker', 'submitted')).toBe(false);
    expect(opensGate('Urn', 'selection_complete')).toBe(false);
  });

  it('a displayed urn has nothing to tap; an EventPicker gate needs its way out', () => {
    const r = resolveSpec({ component: 'Urn', props: { explore: true } }, WITH);
    expect(r.ok ? '' : r.detail).toMatch(/explore: explore needs mode select/);
    expect(resolveSpec({ component: 'Urn', props: { explore: true, mode: 'select' } }, WITH).ok).toBe(true);
    const e = resolveSpec({ component: 'EventPicker', props: { event: SAME, explore: true } }, WITH);
    expect(e.ok ? '' : e.detail).toMatch(/maxAttempts: explore needs maxAttempts/);
    expect(
      resolveSpec({ component: 'EventPicker', props: { event: SAME, explore: true, maxAttempts: 3 } }, WITH).ok,
    ).toBe(true);
  });

  it('the AI is never told about explore (the cached prompt is unchanged)', () => {
    for (const name of NAMES) {
      expect(propsOf(name)).not.toMatch(/explore/);
    }
  });
});

describe('the board gate: each component emits explored once', () => {
  it('Urn: once k balls are drawn', async () => {
    const { events, ref } = await mount({ component: 'Urn', props: { mode: 'select', explore: true } }, WITH);
    await fireEvent.press(screen.getByTestId('urn-ball-r1'));
    expect(explored(events)).toEqual([]);
    await fireEvent.press(screen.getByTestId('urn-ball-b2'));
    expect(explored(events).map(e => e.payload)).toEqual([{ why: 'draw_complete', how: 'done' }]);
    expect(ExploredPayloadSchema.safeParse(explored(events)[0]!.payload).success).toBe(true);
    await fireEvent.press(screen.getByTestId('urn-ball-r2'));
    expect(explored(events)).toHaveLength(1);
    expect(ref.current!.getStateSnapshot()).toEqual({ selected: ['b2', 'r2'], explored: true });
  });

  it('Urn without explore: the same events as before, and the same snapshot', async () => {
    const { events, ref } = await mount({ component: 'Urn', props: { mode: 'select' } }, WITH);
    await fireEvent.press(screen.getByTestId('urn-ball-r1'));
    await fireEvent.press(screen.getByTestId('urn-ball-b2'));
    expect(events.map(e => e.name)).toEqual(['ball_toggled', 'ball_toggled', 'selection_complete']);
    expect(ref.current!.getStateSnapshot()).toEqual({ selected: ['r1', 'b2'] });
  });

  it('Urn resumed from a snapshot that explored: no second explored', async () => {
    const { events } = await mount({ component: 'Urn', props: { mode: 'select', explore: true } }, WITH, {
      snapshot: { selected: [], explored: true },
    });
    await fireEvent.press(screen.getByTestId('urn-ball-r1'));
    await fireEvent.press(screen.getByTestId('urn-ball-r2'));
    expect(explored(events)).toEqual([]);
  });

  it('OutcomeSpace: at the first tap on a draw', async () => {
    const { events, ref } = await mount(
      { component: 'OutcomeSpace', props: { colorBy: 'event', event: SAME, explore: true } },
      WITHOUT,
    );
    await fireEvent.press(screen.getByTestId('outcome-r1-r2'));
    await fireEvent.press(screen.getByTestId('outcome-r1-b1'));
    expect(explored(events).map(e => e.payload)).toEqual([{ why: 'outcome_tapped', how: 'done' }]);
    expect(ref.current!.getStateSnapshot()).toMatchObject({ explored: true });
    // without explore: no explored, the snapshot as before
    const plain = await mount({ component: 'OutcomeSpace', props: {} }, WITHOUT);
    await fireEvent.press(screen.getByTestId('outcome-r1-r2'));
    expect(explored(plain.events)).toEqual([]);
    expect(plain.ref.current!.getStateSnapshot()).toEqual({ focus: 'r1-r2', legend: null, expanded: false });
  });

  it('ComplementView: when the unknown side is revealed (or the draws listed)', async () => {
    const { events } = await mount(
      { component: 'ComplementView', props: { event: A_WHITE, explore: true } },
      WITH,
    );
    await fireEvent.press(screen.getByTestId('complement-side-event'));
    await fireEvent.press(screen.getByTestId('complement-toggle'));
    expect(explored(events).map(e => e.payload)).toEqual([{ why: 'revealed', how: 'done' }]);
    const shown = await mount(
      { component: 'ComplementView', props: { event: A_WHITE, interactive: false, explore: true } },
      WITH,
    );
    await fireEvent.press(screen.getByTestId('complement-toggle'));
    expect(explored(shown.events).map(e => e.payload)).toEqual([{ why: 'outcomes_listed', how: 'done' }]);
  });

  it('EventPicker: at the first right check, never at a wrong one', async () => {
    const { events, ref } = await mount(
      { component: 'EventPicker', props: { event: SAME, explore: true, maxAttempts: 3 } },
      AT_ONCE,
    );
    await fireEvent.press(screen.getByTestId('pick-r1-r2'));
    await fireEvent.press(screen.getByTestId('picker-check'));
    expect(explored(events)).toEqual([]);
    for (const id of ['r1-r3', 'r2-r3', 'b1-b2']) {
      await fireEvent.press(screen.getByTestId(`pick-${id}`));
    }
    await fireEvent.press(screen.getByTestId('picker-check'));
    expect(explored(events).map(e => e.payload)).toEqual([{ why: 'correct', how: 'done' }]);
    expect(ref.current!.getStateSnapshot()).toMatchObject({ done: true, explored: true });
  });

  it('EventPicker: the last wrong check allowed opens the gate as skipped (never a trap)', async () => {
    const { events } = await mount(
      { component: 'EventPicker', props: { event: SAME, explore: true, maxAttempts: 2 } },
      AT_ONCE,
    );
    await fireEvent.press(screen.getByTestId('pick-r1-b1'));
    await fireEvent.press(screen.getByTestId('picker-check'));
    await fireEvent.press(screen.getByTestId('picker-check'));
    expect(events.map(e => e.name).slice(-2)).toEqual(['attempts_exhausted', 'explored']);
    expect(explored(events).map(e => e.payload)).toEqual([{ why: 'attempts_spent', how: 'skipped' }]);
  });

  it('read-only and replay copies emit nothing', async () => {
    for (const mode of ['readonly', 'replay'] as const) {
      const { events } = await mount({ component: 'Urn', props: { mode: 'select', explore: true } }, WITH, { mode });
      await fireEvent.press(screen.getByTestId('urn-ball-r1'));
      await fireEvent.press(screen.getByTestId('urn-ball-r2'));
      expect(events).toEqual([]);
    }
  });
});
