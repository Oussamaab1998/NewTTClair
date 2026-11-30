/**
 * A proof frame on the board (C1, D115): ProofChain fed by the conductor's
 * view (spec, his state with line steps filled from his credited lines, the
 * last outcome). Acts go back to the conductor as `{ kind: 'proof', act }`.
 * On the solo sheet (`onCheck`): every slot is open, nothing is judged until
 * « Vérifier ma preuve », which marks the first weak slot only (choice 5).
 */
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { StudentAct } from '../../../../ai/checks/autoCheck';
import { reasonById } from '../../../../content/reasons';
import type { ReasonSubject } from '../../../../content/reasons/schema';
import type { ProofRecord } from '../../../../hybrid/conductor/types';
import { kindOf } from '../../../../proof/judge';
import { stepsOf, type ProofSpec } from '../../../../proof/schema';
import { PROOF_SLIP_WORDS } from '../../../../proof/slips';
import { theme } from '../../../../theme';
import { ProofChain, type ProofFeedback } from './ProofChain';
import { useProofLabels } from './useProofLabels';

/** The subject of a proof's reason cards (« Autre raison… » lists it). */
export function subjectOf(spec: ProofSpec): ReasonSubject {
  for (const st of stepsOf(spec)) {
    for (const ref of st.reasons?.sets.flat() ?? []) {
      if (kindOf(ref) === 'theorem') {
        const card = reasonById(ref);
        if (card) {
          return card.subject;
        }
      }
    }
  }
  return 'analysis';
}

interface Props {
  spec: ProofSpec;
  record: ProofRecord;
  onAct: (a: StudentAct) => void;
  readonly?: boolean;
  /** On the solo sheet: « Vérifier ma preuve ». */
  onCheck?: () => void;
  waiting?: boolean;
}

export function ProofFrame({
  spec,
  record,
  onAct,
  readonly = false,
  onCheck,
  waiting = false,
}: Props) {
  const { t } = useTranslation();
  const labels = useProofLabels();
  const o = record.last;
  const feedback: ProofFeedback | null =
    o?.result === 'not_enough'
      ? {
          slot: o.slot,
          tone: 'not_enough',
          text: o.missing.map(k => labels.missing[k]).join(' '),
        }
      : o?.result === 'wrong'
        ? {
            slot: o.slot,
            tone: 'wrong',
            text: PROOF_SLIP_WORDS[o.misconceptionId]?.why ?? t('proof.wrong'),
          }
        : o?.result === 'empty'
          ? { slot: o.slot, tone: 'not_enough', text: t('proof.emptySlot') }
          : null;
  const chain = (
    <ProofChain
      spec={spec}
      state={record.state}
      stepwise={!onCheck}
      subject={subjectOf(spec)}
      labels={labels}
      onAct={act => onAct({ kind: 'proof', act })}
      renderLine={() => null}
      feedback={feedback}
      readonly={readonly}
    />
  );
  if (!onCheck) {
    return chain;
  }
  return (
    <View style={styles.solo}>
      {chain}
      {!readonly && (
        <Pressable
          style={[styles.check, waiting && styles.off]}
          accessibilityRole="button"
          disabled={waiting}
          testID="proof-check"
          onPress={onCheck}
        >
          <Text style={styles.checkText}>{t('proof.checkProof')}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  solo: { gap: theme.space.md },
  check: {
    minHeight: theme.size.touch,
    borderRadius: theme.radius.button,
    backgroundColor: theme.color.inkFill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.space.lg,
  },
  checkText: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.textOnAccent,
  },
  off: { opacity: theme.opacity.disabled },
});
