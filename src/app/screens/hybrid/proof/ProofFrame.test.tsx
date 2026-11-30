/**
 * The proof frame as the board and the solo sheet use it: Pas à pas (one slot
 * open), and « J'écris seul » (every slot open, « Vérifier ma preuve »,
 * the first weak slot's word). Labels from i18n (fr).
 */
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import i18n from '../../../../i18n';
import { LN_ALPHA } from '../../../../proof/fixtures';
import { EMPTY_PROOF } from '../../../../proof/state';
import { ProofFrame, subjectOf } from './ProofFrame';

beforeAll(async () => {
  await i18n.changeLanguage('fr');
});

describe('ProofFrame', () => {
  it('Pas à pas: one slot open, his pick goes to the board as a proof act', async () => {
    const onAct = jest.fn();
    await render(
      <ProofFrame
        spec={LN_ALPHA}
        record={{ state: EMPTY_PROOF, last: null }}
        onAct={onAct}
      />,
    );
    expect(screen.queryByTestId('proof-check')).toBeNull();
    expect(screen.queryByTestId('proof-claim-s2-s2.a')).toBeNull();
    await fireEvent.press(screen.getByTestId('proof-claim-s1-s1.a'));
    expect(onAct).toHaveBeenCalledWith({
      kind: 'proof',
      act: { t: 'claim_pick', step: 's1', card: 's1.a' },
    });
  });

  it('J’écris seul: every slot open, « Vérifier ma preuve », the empty slot named', async () => {
    const onCheck = jest.fn();
    await render(
      <ProofFrame
        spec={LN_ALPHA}
        record={{ state: EMPTY_PROOF, last: { result: 'empty', slot: 's2' } }}
        onAct={jest.fn()}
        onCheck={onCheck}
      />,
    );
    expect(screen.getByTestId('proof-claim-s2-s2.a')).toBeTruthy();
    expect(screen.getByTestId('proof-feedback-s2')).toBeTruthy();
    expect(screen.getByText('Cette étape est encore vide.')).toBeTruthy();
    await fireEvent.press(screen.getByText('Vérifier ma preuve'));
    expect(onCheck).toHaveBeenCalledTimes(1);
  });

  it('lists the reasons of the proof’s subject', () => {
    expect(subjectOf(LN_ALPHA)).toBe('analysis');
  });
});
