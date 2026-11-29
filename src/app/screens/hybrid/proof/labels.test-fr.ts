/**
 * French labels for tests and the demo only. Stage B of
 * docs/bac/maths/PHASE0_PLAN.md moves them to i18n (`proof.*` keys in
 * fr.json, with their ar-TN twins); the screen then builds ProofLabels from t().
 */
import type { ProofLabels } from './labels';

export const TEST_LABELS_FR: ProofLabels = {
  yourProof: 'Ta preuve',
  progressSteps: (d, t) => `${d} sur ${t} étapes`,
  progressCases: (d, t) => `${d} sur ${t} cas`,
  because: 'car',
  pickSentence: 'Choisis la bonne phrase',
  whyTitle: 'Pourquoi ?',
  validate: 'Valider',
  otherReason: 'Autre raison…',
  searchPlaceholder: 'Chercher une raison',
  conclusionTag: 'Donc',
  groups: {
    init: 'Initialisation',
    heredity: 'Hérédité',
    analysis: 'Analyse',
    synthesis: 'Synthèse · réciproquement',
  },
  hypothesisTag: 'HR',
  chooseLink: 'Choisis le lien',
  negationTitle: 'Supposons le contraire',
  contradictsTitle: 'Contradiction avec …',
  verdictTrue: 'Vrai',
  verdictFalse: 'Faux',
  notEnoughTitle: 'Vrai, mais pas assez',
  missing: {
    theorem: 'il manque un théorème ou une propriété',
    earlier_step: 'il manque une étape d’avant',
    earlier_question: 'il manque une question d’avant',
    statement: 'il manque une donnée de l’énoncé',
    hypothesis: 'il manque l’hypothèse de récurrence',
    calc: 'il manque un calcul',
  },
  ref: {
    step: n => `étape ${n}`,
    question: q => `question ${q}`,
    statement: 'l’énoncé',
    hypothesis: 'HR',
    calc: 'calcul',
  },
};
