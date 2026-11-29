/**
 * The errors a proof chain can name (D115), with the French title and why
 * « Mes erreurs » shows (title ≤ 70, why ≤ 220 characters, like
 * src/mistakes/words.ts). Wired into named.ts / words.ts in stage B of
 * docs/bac/maths/PHASE0_PLAN.md. reviewed: false.
 */
import { SLIP } from './judge';

export interface SlipWords {
  title: string;
  why: string;
}

export const PROOF_SLIP_WORDS: Readonly<Record<string, SlipWords>> = {
  [SLIP.reasonWrong]: {
    title: 'Une raison qui ne justifie pas l’étape',
    why: 'Le théorème ou la question choisie ne donne pas cette phrase. Une raison doit avoir pour conclusion exactement ce que l’étape affirme.',
  },
  [SLIP.reasonNotEnough]: {
    title: 'Une raison vraie, mais pas suffisante',
    why: 'La raison est juste, mais il manque une hypothèse : un théorème ne s’applique que si toutes ses conditions sont vérifiées.',
  },
  [SLIP.claimWrong]: {
    title: 'Une étape fausse dans la preuve',
    why: 'La phrase de cette étape n’est pas vraie pour cette fonction ou ces nombres. Vérifie-la avant de chercher sa raison.',
  },
  [SLIP.linkOneWay]: {
    title: '« ⇔ » alors que la réciproque est fausse',
    why: 'Avec ⇔, chaque ligne doit entraîner la suivante ET la précédente. Ici seul le sens ⇒ est vrai.',
  },
  [SLIP.linkTooWeak]: {
    title: '« ⇒ » là où il faut « ⇔ »',
    why: 'Pour trouver un ensemble de points, il faut des équivalences : avec ⇒ seulement, on ne sait pas si tous les points trouvés conviennent.',
  },
  [SLIP.negationWrong]: {
    title: 'La mauvaise négation dans un raisonnement par l’absurde',
    why: 'Le contraire de « aucun point ne… » est « il existe au moins un point qui… », pas « tous les points… ».',
  },
  [SLIP.verdictWrong]: {
    title: 'Vrai ou faux : le mauvais verdict',
    why: 'Avant de justifier, teste l’affirmation sur un cas simple : un seul cas où elle ne marche pas suffit pour dire « Faux ».',
  },
  [SLIP.caseMissing]: {
    title: 'Un cas oublié',
    why: 'Une preuve par cas doit traiter tous les restes possibles (ou tous les signes). Un seul cas oublié et la conclusion ne tient plus.',
  },
  [SLIP.hrUnused]: {
    title: 'Une hérédité qui n’utilise pas l’hypothèse de récurrence',
    why: 'Dans l’hérédité, on part de la propriété au rang n (supposée vraie) pour montrer celle au rang n + 1.',
  },
  [SLIP.synthesisMissing]: {
    title: 'L’analyse sans la synthèse',
    why: 'L’analyse donne seulement des candidats. Il faut vérifier (« réciproquement ») qu’ils sont bien des solutions avant d’écrire l’ensemble.',
  },
};
