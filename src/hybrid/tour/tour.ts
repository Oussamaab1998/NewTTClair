/**
 * The question trip and the map it shows (owner, 2026-10-30: "a very clear
 * map, easy sentences, a high view he can see whenever he wants" — not a
 * tour he builds). The first time he opens a question, the trip is shown:
 * the exercise from above, then this question's map. «نبداو» starts his
 * first step; the same map, with what is done and where he is, is the
 * «الطريق» sheet and the strip for the rest of the question. A step found in
 * an earlier question is reused (credited, its screens skipped). Pure.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { credit } from '../../ai/session/state';
import { downloadedLesson } from '../../content/lessons/downloaded';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import type { MethodFrameStep, Rich } from '../../content/schema';
import { stepOrderFor } from '../../method/route';
import ex2 from '../../content/trips.bac2022c-ex2.json';
import ex4 from '../../content/trips.bac2022c-ex4.json';
import tree from '../../content/trips.bac2022p-sc-ex2.json';
import scEx2 from '../../content/trips.sc-ex2.json';
import ex3sSeDenombrementEx2 from '../../content/trips.3s-se-denombrement-ex2.json';
import ex3sSeDenombrementEx1 from '../../content/trips.3s-se-denombrement-ex1.json';
import ex3sSeProbabilitesEx2 from '../../content/trips.3s-se-probabilites-ex2.json';
import ex4sMExpEx1 from '../../content/trips.4s-m-exp-ex1.json';
import ex4sMLnEx1 from '../../content/trips.4s-m-ln-ex1.json';
import ex3sSeProbabilitesEx1 from '../../content/trips.3s-se-probabilites-ex1.json';
import ex3sSeGeneralitesEx1 from '../../content/trips.3s-se-generalites-ex1.json';
import ex3sSeContinuiteEx1 from '../../content/trips.3s-se-continuite-ex1.json';
import ex3sSeLimitesContinuiteEx1 from '../../content/trips.3s-se-limites-continuite-ex1.json';
import ex3sSeAsymptotesEx1 from '../../content/trips.3s-se-asymptotes-ex1.json';
import ex3sSeAsymptotesEx2 from '../../content/trips.3s-se-asymptotes-ex2.json';
import ex3sSeNombreDeriveEx1 from '../../content/trips.3s-se-nombre-derive-ex1.json';
import ex3sSeNombreDeriveEx2 from '../../content/trips.3s-se-nombre-derive-ex2.json';
import ex3sSeFonctionDeriveeEx1 from '../../content/trips.3s-se-fonction-derivee-ex1.json';
import ex3sSeEtudeFonctionsEx1 from '../../content/trips.3s-se-etude-fonctions-ex1.json';
import ex3sSeFonctionsTrigoEx1 from '../../content/trips.3s-se-fonctions-trigo-ex1.json';
import exBac2026pEx4 from '../../content/trips.bac2026p-ex4.json';
import exBac2025pEx4 from '../../content/trips.bac2025p-ex4.json';
import exBac2026cEx4 from '../../content/trips.bac2026c-ex4.json';
import exBac2025cEx2 from '../../content/trips.bac2025c-ex2.json';
import exBac2024cEx3 from '../../content/trips.bac2024c-ex3.json';
import exBac2025cEx1 from '../../content/trips.bac2025c-ex1.json';
import exBac2026cEx2 from '../../content/trips.bac2026c-ex2.json';
import exBac2024cEx4 from '../../content/trips.bac2024c-ex4.json';
import exBac2024pEx3 from '../../content/trips.bac2024p-ex3.json';
import exBac2023cEx3 from '../../content/trips.bac2023c-ex3.json';
import exBac2023pEx4 from '../../content/trips.bac2023p-ex4.json';
import exBac2023cEx2 from '../../content/trips.bac2023c-ex2.json';
import exBac2022pEx4 from '../../content/trips.bac2022p-ex4.json';
import ex4sLnEx2 from '../../content/trips.4s-ln-ex2.json';
import ex3sDeriveeEx3 from '../../content/trips.3s-derivee-ex3.json';
import ex3sProbabilitesEx3 from '../../content/trips.3s-probabilites-ex3.json';
import ex3sAsymptotesEx5 from '../../content/trips.3s-asymptotes-ex5.json';
import ex3sAsymptotesEx4 from '../../content/trips.3s-asymptotes-ex4.json';
import ex3sContinuiteEx2 from '../../content/trips.3s-continuite-ex2.json';
import ex3sMAsymptotesEx6 from '../../content/trips.3s-m-asymptotes-ex6.json';
import ex3sStsiContinuiteEx4 from '../../content/trips.3s-stsi-continuite-ex4.json';
import ex3sLimitesEx3 from '../../content/trips.3s-limites-ex3.json';
import ex3sLimitesEx4 from '../../content/trips.3s-limites-ex4.json';
import ex3sGeneralitesEx4 from '../../content/trips.3s-generalites-ex4.json';
import ex3sDenombrementEx3 from '../../content/trips.3s-denombrement-ex3.json';
import ex3sSiDerivabiliteEx6 from '../../content/trips.3s-si-derivabilite-ex6.json';
import ex1sEquationsEx2 from '../../content/trips.1s-equations-ex2.json';
import exBac2023cStEx3 from '../../content/trips.bac2023c-st-ex3.json';
import ex3sDeriveeEx2 from '../../content/trips.3s-derivee-ex2.json';
import ex3sNombreDeriveEx4 from '../../content/trips.3s-nombre-derive-ex4.json';
import ex3sStsiDeriveeEx1 from '../../content/trips.3s-stsi-derivee-ex1.json';
import ex4sDerivabiliteEx2 from '../../content/trips.4s-derivabilite-ex2.json';
import ex3sEtudeEx4 from '../../content/trips.3s-etude-ex4.json';
import ex3sNombreDeriveEx5 from '../../content/trips.3s-nombre-derive-ex5.json';
import ex4sExpEx2 from '../../content/trips.4s-exp-ex2.json';
import ex4sPrimitivesEx1 from '../../content/trips.4s-primitives-ex1.json';
import ex4sSuitesEx1 from '../../content/trips.4s-suites-ex1.json';
import ex4sProbabilitesEx2 from '../../content/trips.4s-probabilites-ex2.json';
import ex4sVariablesEx1 from '../../content/trips.4s-variables-ex1.json';
import ex3sDenombrementEx4 from '../../content/trips.3s-denombrement-ex4.json';
import ex4sSuitesEx2 from '../../content/trips.4s-suites-ex2.json';
import ex3sLimitesSuitesEx3 from '../../content/trips.3s-limites-suites-ex3.json';
import ex3sAsymptotesEx3 from '../../content/trips.3s-asymptotes-ex3.json';
import ex3sGeneralitesEx3 from '../../content/trips.3s-generalites-ex3.json';
import ex4sDerivabiliteEx1 from '../../content/trips.4s-derivabilite-ex1.json';
import ex4sLnEx3 from '../../content/trips.4s-ln-ex3.json';
import ex4sVariablesEx2 from '../../content/trips.4s-variables-ex2.json';
import ex3sProbabilitesEx4 from '../../content/trips.3s-probabilites-ex4.json';
import exBac2026cStEx3 from '../../content/trips.bac2026c-st-ex3.json';
import exBac2022cStEx3 from '../../content/trips.bac2022c-st-ex3.json';
import ex3sNombreDeriveEx3 from '../../content/trips.3s-nombre-derive-ex3.json';
import ex3sEtudeEx3 from '../../content/trips.3s-etude-ex3.json';
import ex4sLimitesEx1 from '../../content/trips.4s-limites-ex1.json';
import ex4sLimitesEx2 from '../../content/trips.4s-limites-ex2.json';
import ex3sDeriveeEx4 from '../../content/trips.3s-derivee-ex4.json';
import ex3sStsiEtudeEx4 from '../../content/trips.3s-stsi-etude-ex4.json';
import ex4sDerivabiliteEx3 from '../../content/trips.4s-derivabilite-ex3.json';
import ex4sExpEx3 from '../../content/trips.4s-exp-ex3.json';
import exBac2025pSiEx4 from '../../content/trips.bac2025p-si-ex4.json';
import ex4sReciproquesEx2 from '../../content/trips.4s-reciproques-ex2.json';
import ex4sabInt5 from '../../content/trips.4sab-int-5.json';
import ex1sNum23 from '../../content/trips.1s-num2-3.json';
import ex4sDiffeqEx3 from '../../content/trips.4s-diffeq-ex3.json';
import exBac2022pScEx4 from '../../content/trips.bac2022p-sc-ex4.json';
import ex4sDiffeqEx1 from '../../content/trips.4s-diffeq-ex1.json';
import ex4sReciproquesEx1 from '../../content/trips.4s-reciproques-ex1.json';
import ex4sProbabilitesEx1 from '../../content/trips.4s-probabilites-ex1.json';
import ex4sEtudeEx2 from '../../content/trips.4s-etude-ex2.json';
import ex1sSys1 from '../../content/trips.1s-sys-1.json';
import exBac2023pStEx4 from '../../content/trips.bac2023p-st-ex4.json';
import exBac2022cScEx4 from '../../content/trips.bac2022c-sc-ex4.json';
import exBac2023pSiEx4 from '../../content/trips.bac2023p-si-ex4.json';
import ex3sStsiFonctionsEx3 from '../../content/trips.3s-stsi-fonctions-ex3.json';
import exBac2026cSiEx4 from '../../content/trips.bac2026c-si-ex4.json';
import ex1sThales2 from '../../content/trips.1s-thales-2.json';
import ex2sT1Ch021 from '../../content/trips.2s-t1-ch02-1.json';
import ex1sAff1 from '../../content/trips.1s-aff-1.json';
import ex1sAng3 from '../../content/trips.1s-ang-3.json';
import ex1sNum21 from '../../content/trips.1s-num2-1.json';
import ex1sSys3 from '../../content/trips.1s-sys-3.json';
import ex2sFref1 from '../../content/trips.2s-fref-1.json';
import ex1sNum22 from '../../content/trips.1s-num2-2.json';
import ex1sAlg2 from '../../content/trips.1s-alg-2.json';
import ex1sAlg3 from '../../content/trips.1s-alg-3.json';
import ex1sLin2 from '../../content/trips.1s-lin-2.json';
import ex1sLin1 from '../../content/trips.1s-lin-1.json';
import ex4sCtCpx1 from '../../content/trips.4s-ct-cpx-1.json';
import ex1sAff2 from '../../content/trips.1s-aff-2.json';
import ex1sEq3 from '../../content/trips.1s-eq-3.json';
import ex1sThales3 from '../../content/trips.1s-thales-3.json';
import ex2sT1Ch011 from '../../content/trips.2s-t1-ch01-1.json';
import ex2sGen1 from '../../content/trips.2s-gen-1.json';
import ex2sFref2 from '../../content/trips.2s-fref-2.json';
import ex3sGpTr6 from '../../content/trips.3s-gp-tr-6.json';
import ex2sFref3 from '../../content/trips.2s-fref-3.json';
import ex4sPrimitivesEx2 from '../../content/trips.4s-primitives-ex2.json';
import ex3sEtudeEx2 from '../../content/trips.3s-etude-ex2.json';
import ex3sFonctionsTrigoEx3 from '../../content/trips.3s-fonctions-trigo-ex3.json';
import ex3sFonctionsTrigoEx2 from '../../content/trips.3s-fonctions-trigo-ex2.json';
import ex3sGpTr3 from '../../content/trips.3s-gp-tr-3.json';
import ex3sGpTr7 from '../../content/trips.3s-gp-tr-7.json';
import ex3sFonctionsTrigoEx4 from '../../content/trips.3s-fonctions-trigo-ex4.json';
import ex1sSomvec1 from '../../content/trips.1s-somvec-1.json';
import ex3sGpPs3 from '../../content/trips.3s-gp-ps-3.json';
import ex1sRepere3 from '../../content/trips.1s-repere-3.json';
import ex3sGpPs1 from '../../content/trips.3s-gp-ps-1.json';
import ex2sT1Ch051 from '../../content/trips.2s-t1-ch05-1.json';
import ex2sGan1 from '../../content/trips.2s-gan-1.json';
import ex2sT1Ch012 from '../../content/trips.2s-t1-ch01-2.json';
import ex2sT1Ch022 from '../../content/trips.2s-t1-ch02-2.json';
import ex3sComplexesEx2 from '../../content/trips.3s-complexes-ex2.json';
import ex3sComplexesEx3 from '../../content/trips.3s-complexes-ex3.json';
import ex3sSiSystemesEx3 from '../../content/trips.3s-si-systemes-ex3.json';
import ex3sSuitesReservoir from '../../content/trips.3s-suites-reservoir.json';
import ex4sEtudeEx1 from '../../content/trips.4s-etude-ex1.json';
import ex4sCtCpx2 from '../../content/trips.4s-ct-cpx-2.json';
import ex4sCtCpx3 from '../../content/trips.4s-ct-cpx-3.json';
import ex4sCtCpx4 from '../../content/trips.4s-ct-cpx-4.json';
import ex2sGen2 from '../../content/trips.2s-gen-2.json';
import ex2sT1Ch053 from '../../content/trips.2s-t1-ch05-3.json';
import ex2sGan4 from '../../content/trips.2s-gan-4.json';
import ex1sSomvec2 from '../../content/trips.1s-somvec-2.json';
import ex1sAng1 from '../../content/trips.1s-ang-1.json';
import ex1sRepere1 from '../../content/trips.1s-repere-1.json';
import ex2sT1Ch032 from '../../content/trips.2s-t1-ch03-2.json';
import ex1sTransl2 from '../../content/trips.1s-transl-2.json';
import ex2sT1Ch031 from '../../content/trips.2s-t1-ch03-1.json';
import ex1sTransl3 from '../../content/trips.1s-transl-3.json';
import ex2sT1Ch073 from '../../content/trips.2s-t1-ch07-3.json';
import ex3sEspVec1 from '../../content/trips.3s-esp-vec-1.json';
import ex4sPsStat1 from '../../content/trips.4s-ps-stat-1.json';
import ex2sSuar2 from '../../content/trips.2s-suar-2.json';
import ex3sDiscretAri1 from '../../content/trips.3s-discret-ari-1.json';
import ex1sTrigo1 from '../../content/trips.1s-trigo-1.json';
import ex2sPar1 from '../../content/trips.2s-par-1.json';
// new-exercise: imports (npm run new-exercise -- <id> --register writes above)
import type { QuestionCtx } from '../conductor/conductor';
import type { ActOut, ConductorState, Reason } from '../conductor/types';
import { tierOf } from '../conductor/types';
import {
  TripFileSchema,
  type TripFile,
  type TripLine,
  type TripOverview,
  type TripQuestion,
} from './schema';

/** One trips file per exercise (an invalid file is dropped here; `TRIP_FILE_ISSUES` names it and a test keeps it empty). */
const SOURCES: readonly unknown[] = [
  scEx2,
  tree,
  ex2,
  ex4,
  ex3sSeDenombrementEx2,
  ex3sSeDenombrementEx1,
  ex3sSeProbabilitesEx2,
  ex4sMExpEx1,
  ex4sMLnEx1,
  ex3sSeProbabilitesEx1,
  ex3sSeGeneralitesEx1,
  ex3sSeContinuiteEx1,
  ex3sSeLimitesContinuiteEx1,
  ex3sSeAsymptotesEx1,
  ex3sSeAsymptotesEx2,
  ex3sSeNombreDeriveEx1,
  ex3sSeNombreDeriveEx2,
  ex3sSeFonctionDeriveeEx1,
  ex3sSeEtudeFonctionsEx1,
  ex3sSeFonctionsTrigoEx1,
  exBac2026pEx4,
  exBac2025pEx4,
  exBac2026cEx4,
  exBac2025cEx2,
  exBac2024cEx3,
  exBac2025cEx1,
  exBac2026cEx2,
  exBac2024cEx4,
  exBac2024pEx3,
  exBac2023cEx3,
  exBac2023pEx4,
  exBac2023cEx2,
  exBac2022pEx4,
  ex4sLnEx2,
  ex3sDeriveeEx3,
  ex3sProbabilitesEx3,
  ex3sAsymptotesEx5,
  ex3sAsymptotesEx4,
  ex3sContinuiteEx2,
  ex3sMAsymptotesEx6,
  ex3sStsiContinuiteEx4,
  ex3sLimitesEx3,
  ex3sLimitesEx4,
  ex3sGeneralitesEx4,
  ex3sDenombrementEx3,
  ex3sSiDerivabiliteEx6,
  ex1sEquationsEx2,
  exBac2023cStEx3,
  ex3sDeriveeEx2,
  ex3sNombreDeriveEx4,
  ex3sStsiDeriveeEx1,
  ex4sDerivabiliteEx2,
  ex3sEtudeEx4,
  ex3sNombreDeriveEx5,
  ex4sExpEx2,
  ex4sPrimitivesEx1,
  ex4sSuitesEx1,
  ex4sProbabilitesEx2,
  ex4sVariablesEx1,
  ex3sDenombrementEx4,
  ex4sSuitesEx2,
  ex3sLimitesSuitesEx3,
  ex3sAsymptotesEx3,
  ex3sGeneralitesEx3,
  ex4sDerivabiliteEx1,
  ex4sLnEx3,
  ex4sVariablesEx2,
  ex3sProbabilitesEx4,
  exBac2026cStEx3,
  exBac2022cStEx3,
  ex3sNombreDeriveEx3,
  ex3sEtudeEx3,
  ex4sLimitesEx1,
  ex4sLimitesEx2,
  ex3sDeriveeEx4,
  ex3sStsiEtudeEx4,
  ex4sDerivabiliteEx3,
  ex4sExpEx3,
  exBac2025pSiEx4,
  ex4sReciproquesEx2,
  ex4sabInt5,
  ex1sNum23,
  ex4sDiffeqEx3,
  exBac2022pScEx4,
  ex4sDiffeqEx1,
  ex4sReciproquesEx1,
  ex4sProbabilitesEx1,
  ex4sEtudeEx2,
  ex1sSys1,
  exBac2023pStEx4,
  exBac2022cScEx4,
  exBac2023pSiEx4,
  ex3sStsiFonctionsEx3,
  exBac2026cSiEx4,
  ex1sThales2,
  ex2sT1Ch021,
  ex1sAff1,
  ex1sAng3,
  ex1sNum21,
  ex1sSys3,
  ex2sFref1,
  ex1sNum22,
  ex1sAlg2,
  ex1sAlg3,
  ex1sLin2,
  ex1sLin1,
  ex4sCtCpx1,
  ex1sAff2,
  ex1sEq3,
  ex1sThales3,
  ex2sT1Ch011,
  ex2sGen1,
  ex2sFref2,
  ex3sGpTr6,
  ex2sFref3,
  ex4sPrimitivesEx2,
  ex3sEtudeEx2,
  ex3sFonctionsTrigoEx3,
  ex3sFonctionsTrigoEx2,
  ex3sGpTr3,
  ex3sGpTr7,
  ex3sFonctionsTrigoEx4,
  ex1sSomvec1,
  ex3sGpPs3,
  ex1sRepere3,
  ex3sGpPs1,
  ex2sT1Ch051,
  ex2sGan1,
  ex2sT1Ch012,
  ex2sT1Ch022,
  ex3sComplexesEx2,
  ex3sComplexesEx3,
  ex3sSiSystemesEx3,
  ex3sSuitesReservoir,
  ex4sEtudeEx1,
  ex4sCtCpx2,
  ex4sCtCpx3,
  ex4sCtCpx4,
  ex2sGen2,
  ex2sT1Ch053,
  ex2sGan4,
  ex1sSomvec2,
  ex1sAng1,
  ex1sRepere1,
  ex2sT1Ch032,
  ex1sTransl2,
  ex2sT1Ch031,
  ex1sTransl3,
  ex2sT1Ch073,
  ex3sEspVec1,
  ex4sPsStat1,
  ex2sSuar2,
  ex3sDiscretAri1,
  ex1sTrigo1,
  ex2sPar1,
  // new-exercise: sources
];
export const TRIP_FILE_ISSUES: string[] = [];
const FILES = SOURCES.flatMap(f => {
  // A release build's downloaded exercise has no file in the app (§6.11).
  if (f === null) {
    return [];
  }
  const r = TripFileSchema.safeParse(f);
  if (!r.success) {
    TRIP_FILE_ISSUES.push(r.error.message.slice(0, 300));
  }
  return r.success ? [r.data] : [];
});

/** A downloaded package's trips, parsed once per package version. */
const downloadedTrips = new Map<string, TripFile | null>();

/** The trips file of an exercise as read (the coverage test checks it against the exercise). */
export function tripFileFor(exerciseId: string): TripFile | null {
  // A downloaded package's maps come first (docs/BACKEND_PLAN.md §6.10).
  const pack = downloadedLesson(exerciseId);
  if (pack) {
    const key = `${exerciseId}@${pack.version}`;
    if (!downloadedTrips.has(key)) {
      const r = pack.trips === null ? null : TripFileSchema.safeParse(pack.trips);
      downloadedTrips.set(
        key,
        r?.success && r.data.exerciseId === exerciseId ? r.data : null,
      );
    }
    return downloadedTrips.get(key) ?? null;
  }
  return FILES.find(f => f.exerciseId === exerciseId) ?? null;
}

/** A question's trip: the exercise overview and this question's map. */
export interface Trip {
  overview: TripOverview;
  question: TripQuestion;
}

/** The trip authored for a question, or null (the question starts at its first step). */
export function tourFor(exerciseId: string, questionId: string): Trip | null {
  const file = tripFileFor(exerciseId);
  const question = file?.questions[questionId];
  return file && question ? { overview: file.overview, question } : null;
}

/** The trip in the conductor state: shown (at 0) until «نبداو» (at 1). */
export interface TourProgress {
  kind: 'trip';
  at: number;
}

/** His results of earlier questions, by "question/node" (from the records). */
export type Carried = Record<string, { line: string; value: string }>;

export const newTour = (): TourProgress => ({ kind: 'trip', at: 0 });

/** The trip is on: authored for the question and not started yet. */
export const isTouring = (ctx: QuestionCtx, s: ConductorState): boolean =>
  ctx.tour !== null && s.tour != null && s.tour.at < 1;

/** The plan frame of the question (its cards are the steps' cards). */
export function planStep(ctx: QuestionCtx): MethodFrameStep | null {
  for (const st of ctx.frames.values()) {
    if (st.frame.type === 'plan') {
      return st;
    }
  }
  return null;
}

/** The frames the trip replaces: ordering the plan and the word to read. */
export const tourReplaces = (st: MethodFrameStep): boolean =>
  st.frame.type === 'plan' || st.frame.type === 'read';

const out = (reason: Reason, reply: ActOut['reply'] = []): ActOut => ({
  tier: tierOf(reason),
  reason,
  reply,
  advanced: false,
});

const carriedOf = (s: ConductorState, key: string) =>
  (s.carried ?? {})[key] ?? null;

/** The main-graph node a plan card settles (its key, or the result for the last card). */
function nodeOfCard(ctx: QuestionCtx, cardId: string): string | null {
  const plan = planStep(ctx);
  if (plan?.frame.type !== 'plan') {
    return null;
  }
  const card = plan.frame.cards.find(c => c.id === cardId);
  const nodes = ctx.pack.main?.graph.nodes ?? [];
  if (!card) {
    return null;
  }
  if (nodes.some(n => n.id === card.key)) {
    return card.key;
  }
  const last = !plan.frame.cards.some(c => c.needs.includes(card.id));
  return last ? nodes.find(n => n.role === 'result')?.id ?? null : null;
}

/** Frames of a card whose line is already settled (a reused result) leave the route. */
function dropSettled(ctx: QuestionCtx, s: ConductorState): void {
  const credited = new Set(s.session.credited.main ?? []);
  s.route = s.route.filter(id => {
    const f = ctx.frames.get(id)?.frame;
    if (f?.type !== 'lines') {
      return true;
    }
    const answer = ctx.loaded.answers.get(stepKey.main(ctx.questionId, id)) as
      | ResolvedAnswer
      | undefined;
    const main =
      answer?.kind === 'method' && answer.frame === 'lines'
        ? answer.graph.nodes.find(n => n.planCard === f.key && n.main)
        : undefined;
    return !main || !credited.has(main.id);
  });
}

/**
 * One act while the trip is shown: null when it is not (the conductor
 * handles the act). Mutates the copied state it is given.
 */
export function tourAct(
  ctx: QuestionCtx,
  s: ConductorState,
  a: StudentAct,
): ActOut | null {
  const trip = ctx.tour;
  if (!trip || !s.tour || !isTouring(ctx, s)) {
    return null;
  }
  if (a.kind === 'free') {
    return out('free_text', [
      { kind: 'student', content: { kind: 'typed', raw: a.text } },
    ]);
  }
  if (a.kind !== 'continue') {
    return out('not_now');
  }
  // «نبداو»: his steps in the map's order, without the plan and the word
  // frames (the map showed them); what the word said still holds.
  const order = trip.question.steps.map(x => x.card);
  s.planOrder = order;
  s.session.planOrder = order;
  s.route = stepOrderFor(ctx.groupSteps, order).filter(id => {
    const st = ctx.frames.get(id);
    return st !== undefined && !tourReplaces(st);
  });
  for (const st of ctx.frames.values()) {
    if (st.frame.type === 'read') {
      for (const t of st.frame.targets) {
        s.facts = { ...s.facts, ...t.effect };
      }
    }
  }
  // A step found in an earlier question is his already.
  for (const step of trip.question.steps) {
    const c = step.reuse
      ? carriedOf(s, `${step.reuse.from}/${step.reuse.node}`)
      : null;
    if (step.reuse && c) {
      credit(s.session, 'main', step.reuse.node);
      s.nodeLines[step.reuse.node] = c.line;
      if (!s.session.known.includes(c.value)) {
        s.session.known.push(c.value);
      }
    }
  }
  s.tour.at = 1;
  dropSettled(ctx, s);
  s.at = 0;
  s.done = s.route.length === 0;
  return out('tour_done');
}

// ---------------------------------------------------------------------------
// The map: shown by the trip, then «الطريق» and the strip.

export type RoadStatus = 'done' | 'now' | 'later';

/** A line of the map, with his own line when it is an earlier result he has. */
export interface MapLine {
  says: Rich;
  fr: string | null;
  his: { line: string; value: string } | null;
}

export interface RoadView {
  /** The exercise from above: its questions, this one marked. */
  overview: {
    says: Rich;
    questions: {
      id: string;
      says: Rich;
      fr: string | null;
      link: Rich | null;
      current: boolean;
    }[];
  } | null;
  /** Later questions: what changed since the one before. */
  changed: Rich | null;
  have: MapLine[];
  goal: MapLine | null;
  /** The steps in order, with where he is. */
  steps: {
    cardId: string;
    title: Rich;
    says: Rich;
    fr: string | null;
    status: RoadStatus;
    /** His line that settled it (or the earlier question's, reused). */
    line: string | null;
    reused: boolean;
  }[];
  finish: MapLine | null;
  after: { kind: 'recipe' | 'similar'; says: Rich; status: RoadStatus }[];
  /** The trip was shown and he started. */
  ready: boolean;
}

const mapLine = (s: ConductorState, l: TripLine): MapLine => ({
  says: l.says,
  fr: l.fr ?? null,
  his: l.carried ? carriedOf(s, `${l.carried.from}/${l.carried.node}`) : null,
});

export function roadView(ctx: QuestionCtx, s: ConductorState): RoadView {
  const trip = ctx.tour;
  const touring = isTouring(ctx, s);
  const credited = new Set(s.session.credited.main ?? []);
  const frameNow =
    s.done || touring ? null : ctx.frames.get(s.route[s.at] ?? '');
  // A step found in an earlier question: his line from there (done even
  // before «نبداو» credits it).
  const reusedLine = (id: string): string | null => {
    const r = trip?.question.steps.find(x => x.card === id)?.reuse;
    return r ? carriedOf(s, `${r.from}/${r.node}`)?.line ?? null : null;
  };
  // A frame works a card when it is in the card's group, or when it has the
  // card's id (a proof placed after the lines it gathers: `m.c_tvi`).
  const worksCard = (frameId: string, card: string): boolean =>
    ctx.frames.get(frameId)?.group === card || frameId.endsWith(`.${card}`);
  const cardDone = (id: string): boolean => {
    if (reusedLine(id) !== null) {
      return true;
    }
    const node = nodeOfCard(ctx, id);
    if (node) {
      return credited.has(node);
    }
    // A card with no line of its own (a pick, a proof): done once its frames are behind him.
    const at = s.route.findIndex(r => worksCard(r, id));
    return (
      s.done ||
      (at >= 0 && at < s.at && !(frameNow && worksCard(frameNow.id, id)))
    );
  };
  const cards = trip?.question.steps.map(x => x.card) ?? [];
  // The step he is on; while the trip is shown, the first one not settled.
  const nowCard = touring
    ? cards.find(id => !cardDone(id)) ?? null
    : frameNow
    ? cards.find(id => frameNow.id.endsWith(`.${id}`)) ?? frameNow.group
    : null;
  const steps = (trip?.question.steps ?? []).map(x => {
    const node = nodeOfCard(ctx, x.card);
    const status: RoadStatus =
      nowCard === x.card ? 'now' : cardDone(x.card) ? 'done' : 'later';
    return {
      cardId: x.card,
      title: x.title,
      says: x.says,
      fr: x.fr ?? null,
      status,
      line: (node ? s.nodeLines[node] : undefined) ?? reusedLine(x.card),
      reused: reusedLine(x.card) !== null,
    };
  });
  // After the steps: the recipe, then the similar questions.
  const kindNow = frameNow?.frame.type;
  const passedKind = (k: 'recipe' | 'similar') => {
    if (s.done) {
      return true;
    }
    const last = s.route
      .map((r, i) => (ctx.frames.get(r)?.frame.type === k ? i : -1))
      .filter(i => i >= 0)
      .pop();
    return last !== undefined && last < s.at;
  };
  const after = (trip?.question.after ?? []).map(x => ({
    kind: x.kind,
    says: x.says,
    status: (kindNow === x.kind
      ? 'now'
      : passedKind(x.kind)
      ? 'done'
      : 'later') as RoadStatus,
  }));
  return {
    overview: trip
      ? {
          says: trip.overview.says,
          questions: trip.overview.questions.map(q => ({
            id: q.id,
            says: q.says,
            fr: q.fr ?? null,
            link: q.link ?? null,
            current: q.id === ctx.questionId,
          })),
        }
      : null,
    changed: trip?.question.changed ?? null,
    have: (trip?.question.have ?? []).map(l => mapLine(s, l)),
    goal: trip ? mapLine(s, trip.question.goal) : null,
    steps,
    finish: trip ? mapLine(s, trip.question.finish) : null,
    after,
    ready: !touring,
  };
}
