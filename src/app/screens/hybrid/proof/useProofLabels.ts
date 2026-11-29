/**
 * ProofChain's texts from i18n (`proof.*` in fr.json / ar-TN.json). The frame
 * of the lesson is French (D96); the tutor's sentences stay in the content.
 */
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import type { ProofLabels } from './labels';

export function useProofLabels(): ProofLabels {
  const { t } = useTranslation();
  return useMemo(
    () => ({
      yourProof: t('proof.yourProof'),
      progressSteps: (done, total) => t('proof.progressSteps', { done, total }),
      progressCases: (done, total) => t('proof.progressCases', { done, total }),
      because: t('proof.because'),
      pickSentence: t('proof.pickSentence'),
      whyTitle: t('proof.whyTitle'),
      validate: t('proof.validate'),
      otherReason: t('proof.otherReason'),
      searchPlaceholder: t('proof.searchPlaceholder'),
      conclusionTag: t('proof.conclusionTag'),
      groups: {
        init: t('proof.groupInit'),
        heredity: t('proof.groupHeredity'),
        analysis: t('proof.groupAnalysis'),
        synthesis: t('proof.groupSynthesis'),
      },
      hypothesisTag: t('proof.hypothesisTag'),
      chooseLink: t('proof.chooseLink'),
      negationTitle: t('proof.negationTitle'),
      contradictsTitle: t('proof.contradictsTitle'),
      verdictTrue: t('proof.verdictTrue'),
      verdictFalse: t('proof.verdictFalse'),
      notEnoughTitle: t('proof.notEnoughTitle'),
      missing: {
        theorem: t('proof.missingTheorem'),
        earlier_step: t('proof.missingEarlierStep'),
        earlier_question: t('proof.missingEarlierQuestion'),
        statement: t('proof.missingStatement'),
        hypothesis: t('proof.missingHypothesis'),
        calc: t('proof.missingCalc'),
      },
      ref: {
        step: n => t('proof.refStep', { n }),
        question: q => t('proof.refQuestion', { q }),
        statement: t('proof.refStatement'),
        hypothesis: t('proof.refHypothesis'),
        calc: t('proof.refCalc'),
      },
    }),
    [t],
  );
}
