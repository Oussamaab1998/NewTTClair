import '../../../i18n';

import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import { recogniseItem, trueFalseItem, type TrueFalseItem } from '../../../formulas/drills/drills';
import { DERIVATIVES, derivativeById } from '../../../formulas/themes';
import { RecogniseBody, TapFeedback } from './drillBodies';

const rule = derivativeById('deriv.quotient');
/** A false equality (one of the rule's traps) with an engine counter-example. */
function falseItem(): TrueFalseItem {
  for (let seed = 0; seed < 200; seed++) {
    const item = trueFalseItem(rule, seed);
    if (!item.isTrue && item.counterexample) {
      return item;
    }
  }
  throw new Error('no false item');
}

describe('the feedback after a tap', () => {
  const item = falseItem();
  const tap = { kind: 'true_false' as const, saidTrue: false };
  const trap = rule.traps.find(t => t.id === item.trapId)!;

  it('in a drill: the counter-example on the page', async () => {
    await render(<TapFeedback item={item} rule={rule} tap={tap} />);
    expect(screen.getByText(/Un contre-exemple/)).toBeTruthy();
    expect(screen.getByText(trap.why)).toBeTruthy();
    expect(screen.queryByTestId('drill-counter-more')).toBeNull();
  });

  it('compact (the feed): why and the right formula; the counter-example one tap away', async () => {
    const onMore = jest.fn();
    await render(<TapFeedback item={item} rule={rule} tap={tap} compact onMore={onMore} />);
    expect(screen.getByText(/Faux, bien vu\./)).toBeTruthy();
    expect(screen.queryByText(/Un contre-exemple/)).toBeNull();
    expect(screen.getByText(trap.why)).toBeTruthy();
    await fireEvent.press(screen.getByTestId('drill-counter-more'));
    expect(onMore).toHaveBeenCalledTimes(1);
  });

  it('compact, wrong: «Non : elle est fausse.»', async () => {
    await render(
      <TapFeedback item={item} rule={rule} tap={{ kind: 'true_false', saidTrue: true }} compact />,
    );
    expect(screen.getByText(/Non : elle est fausse\./)).toBeTruthy();
    // No link without a place to open it.
    expect(screen.queryByTestId('drill-counter-more')).toBeNull();
  });
});

describe('«Reconnaître» in the feed', () => {
  const pool = DERIVATIVES;
  const product = derivativeById('deriv.product');
  const item = recogniseItem(product, pool, 3);
  const wrong = item.options.find(o => !o.right)!;
  const right = item.options.find(o => o.right)!;

  it('collapsed after a tap: his pick and the right rule only', async () => {
    await render(
      <RecogniseBody item={item} tap={{ kind: 'recognise', ruleId: wrong.ruleId }} onTap={() => {}} collapse />,
    );
    expect(screen.getByTestId(`drill-option-${wrong.ruleId}`)).toBeTruthy();
    expect(screen.getByTestId(`drill-option-${right.ruleId}`)).toBeTruthy();
    expect(screen.queryAllByTestId(/^drill-option-/)).toHaveLength(2);
  });

  it('not collapsed before the tap', async () => {
    await render(<RecogniseBody item={item} tap={null} onTap={() => {}} collapse />);
    expect(screen.queryAllByTestId(/^drill-option-/)).toHaveLength(item.options.length);
  });

  it('compact, wrong: the title only (the right rule is marked on the page)', async () => {
    await render(
      <TapFeedback item={item} rule={product} tap={{ kind: 'recognise', ruleId: wrong.ruleId }} compact />,
    );
    expect(screen.getByText(/Non : la bonne règle est cochée\./)).toBeTruthy();
  });
});
