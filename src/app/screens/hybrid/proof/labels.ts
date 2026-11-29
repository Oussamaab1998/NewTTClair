/**
 * The texts ProofChain shows, passed in by the host. Stage A of
 * docs/bac/maths/PHASE0_PLAN.md: the host builds them from i18n keys added
 * in stage B (`proof.*` in fr.json / ar-TN.json); until then only tests and
 * the demo build them (labels.test-fr.ts). The component never holds text.
 */
import type { MissingKind } from '../../../../proof/judge';

export interface ProofLabels {
  yourProof: string;
  progressSteps: (done: number, total: number) => string;
  progressCases: (done: number, total: number) => string;
  because: string;
  pickSentence: string;
  whyTitle: string;
  validate: string;
  otherReason: string;
  searchPlaceholder: string;
  conclusionTag: string;
  groups: {
    init: string;
    heredity: string;
    analysis: string;
    synthesis: string;
  };
  hypothesisTag: string;
  chooseLink: string;
  negationTitle: string;
  contradictsTitle: string;
  verdictTrue: string;
  verdictFalse: string;
  notEnoughTitle: string;
  missing: Readonly<Record<MissingKind, string>>;
  ref: {
    step: (n: number) => string;
    question: (q: string) => string;
    statement: string;
    hypothesis: string;
    calc: string;
  };
}
