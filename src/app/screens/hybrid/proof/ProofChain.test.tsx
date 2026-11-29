import React, { useState } from 'react';
import { Text } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';

import {
  INDUCTION_MOD6,
  LN_ALPHA,
  RESIDUES_CASES,
  TRUE_FALSE_ISOMETRY,
} from '../../../../proof/fixtures';
import type { ProofSpec } from '../../../../proof/schema';
import {
  EMPTY_PROOF,
  applyProofAct,
  type ProofAct,
  type ProofState,
} from '../../../../proof/state';
import { TEST_LABELS_FR } from './labels.test-fr';
import { ProofChain, type ProofFeedback } from './ProofChain';

/** The board's role in miniature: apply acts, turn outcomes into feedback. */
function Harness({ spec, stepwise = true }: { spec: ProofSpec; stepwise?: boolean }) {
  const [state, setState] = useState<ProofState>(EMPTY_PROOF);
  const [feedback, setFeedback] = useState<ProofFeedback | null>(null);
  const onAct = (act: ProofAct) => {
    const r = applyProofAct(spec, state, act, stepwise);
    setState(r.state);
    const o = r.outcome;
    setFeedback(
      o.result === 'not_enough'
        ? {
            slot: o.slot,
            tone: 'not_enough',
            text: o.missing.map(k => TEST_LABELS_FR.missing[k]).join(' ; '),
          }
        : o.result === 'wrong'
          ? { slot: o.slot, tone: 'wrong', text: o.misconceptionId }
          : null,
    );
  };
  return (
    <ProofChain
      spec={spec}
      state={state}
      stepwise={stepwise}
      subject="analysis"
      labels={TEST_LABELS_FR}
      onAct={onAct}
      feedback={feedback}
      renderLine={slot => <Text testID={`line-input-${slot}`}>ligne</Text>}
    />
  );
}

describe('ProofChain', () => {
  it('Pas à pas: only the current step is open, the goal waits at the bottom', async () => {
    await render(<Harness spec={LN_ALPHA} />);
    expect(screen.getByText('0 sur 4 étapes')).toBeTruthy();
    expect(screen.getByTestId('proof-claim-s1-s1.a')).toBeTruthy();
    expect(screen.queryByTestId('proof-claim-s2-s2.a')).toBeNull();
    expect(screen.getByText(LN_ALPHA.goal)).toBeTruthy();
    expect(screen.getByTestId('proof-goal').props.accessibilityState).toEqual({
      disabled: true,
    });
  });

  it('a right sentence opens « Pourquoi ? »; a tempting reason is named', async () => {
    await render(<Harness spec={LN_ALPHA} />);
    await fireEvent.press(screen.getByTestId('proof-claim-s1-s1.a'));
    expect(screen.getByTestId('proof-reasons-s1')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('proof-reason-s1-an.tvi'));
    await fireEvent.press(screen.getByTestId('proof-reason-validate-s1'));
    expect(screen.getByTestId('proof-feedback-s1')).toBeTruthy();
    expect(screen.getByText('proof.reason_wrong')).toBeTruthy();
  });

  it('« Vrai, mais pas assez » says what kind of reason is missing', async () => {
    await render(<Harness spec={LN_ALPHA} />);
    await fireEvent.press(screen.getByTestId('proof-claim-s1-s1.a'));
    await fireEvent.press(screen.getByTestId('proof-reason-s1-an.continuite-usuelles'));
    await fireEvent.press(screen.getByTestId('proof-reason-validate-s1'));
    await fireEvent.press(screen.getByTestId('proof-claim-s2-s2.a'));
    await fireEvent.press(screen.getByTestId('proof-reason-s2-q:2.b'));
    await fireEvent.press(screen.getByTestId('proof-reason-validate-s2'));
    expect(screen.getByText('2 sur 4 étapes')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('proof-claim-s3-s3.a'));
    await fireEvent.press(screen.getByTestId('proof-reason-s3-step:s1'));
    await fireEvent.press(screen.getByTestId('proof-reason-validate-s3'));
    expect(screen.getByText('Vrai, mais pas assez')).toBeTruthy();
    expect(
      screen.getByText(
        'il manque une étape d’avant ; il manque un théorème ou une propriété',
      ),
    ).toBeTruthy();
    // The line step is still closed (Pas à pas).
    expect(screen.queryByTestId('line-input-s4')).toBeNull();
  });

  it('cases count « x sur 5 cas »', async () => {
    await render(<Harness spec={RESIDUES_CASES} />);
    expect(screen.getByText('0 sur 5 cas')).toBeTruthy();
    expect(screen.getByTestId('line-input-c0')).toBeTruthy();
    expect(screen.queryByTestId('line-input-c1')).toBeNull();
  });

  it('induction shows the hypothesis as the HR card', async () => {
    await render(<Harness spec={INDUCTION_MOD6} />);
    expect(screen.getByText('Initialisation')).toBeTruthy();
    expect(screen.getByText('Hérédité')).toBeTruthy();
    expect(screen.getByTestId('proof-hr')).toBeTruthy();
  });

  it('true/false: the verdict comes first', async () => {
    await render(<Harness spec={TRUE_FALSE_ISOMETRY} />);
    await fireEvent.press(screen.getByTestId('proof-verdict-true'));
    expect(screen.getByText('proof.verdict_wrong')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('proof-verdict-false'));
    expect(screen.getByTestId('proof-claim-t1-t1.a')).toBeTruthy();
  });

  it('« J’écris seul »: every step is open at once', async () => {
    await render(<Harness spec={LN_ALPHA} stepwise={false} />);
    expect(screen.getByTestId('proof-claim-s2-s2.a')).toBeTruthy();
    expect(screen.getByTestId('line-input-s4')).toBeTruthy();
  });
});
