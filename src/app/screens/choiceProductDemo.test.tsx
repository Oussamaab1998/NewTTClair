import React from 'react';
import { render, screen } from '@testing-library/react-native';

import '../../i18n';
import { ComponentHost } from '../../components/ComponentHost';
import type { ComponentEvent } from '../../components/contract';
import { choiceModel } from '../../components/probability2/logic';
import { ChoiceProductPropsSchema } from '../../components/probability2/schemas';
import { CHOICE_STAGES_CASES } from './choiceProductDemo';

describe('ChoiceProduct demo cases: the five uses of 3S-SE-DENOMBREMENT-EX2', () => {
  const totals = CHOICE_STAGES_CASES.map(c => {
    const props = ChoiceProductPropsSchema.parse(c.spec!.props);
    const m = choiceModel(props);
    return [m.layout, m.counts, m.product];
  });

  it('validate, with the counts and totals of the plan', () => {
    expect(totals).toEqual([
      ['rows', [4, 3], 12],
      ['rows', [6, 4, 8], 192],
      ['strip', Array(10).fill(3), 59049],
      ['strip', [10, 9, 8, 7, 6, 5, 4, 3, 2, 1], 3628800],
      ['block', [5, 720, 24], 86400],
    ]);
  });

  it.each(CHOICE_STAGES_CASES.map(c => [c.title, c] as const))('%s: live and replay render without a fallback', async (_t, c) => {
    const errors: unknown[] = [];
    const events: ComponentEvent[] = [];
    await render(
      <>
        <ComponentHost
          spec={c.spec!}
          defaultInstanceId="live"
          mode="interactive"
          onEvent={e => events.push(e)}
          onError={(...a) => errors.push(a)}
        />
        <ComponentHost
          spec={c.spec!}
          defaultInstanceId="replay"
          mode="replay"
          onEvent={e => events.push(e)}
          onError={(...a) => errors.push(a)}
          {...(c.replay?.snapshot && { snapshot: c.replay.snapshot })}
        />
      </>,
    );
    expect(errors).toEqual([]);
    expect(screen.getByTestId('choice-product-live')).toBeOnTheScreen();
    // the replay copy draws the recorded state: the engine's total is written
    expect(screen.getAllByTestId('choice-calc')).toHaveLength(1);
    expect(events).toEqual([]);
  });
});
