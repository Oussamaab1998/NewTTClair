/**
 * The help files of the exercises (schema.ts): the three-level ladder of
 * each step and the glossary the long press opens. Bundled (static
 * imports, Metro needs them); a file that does not parse gives no help
 * (the step falls back to the old hints) and is reported by help.test.ts.
 */
import ex2 from './bac2022c-ex2.json';
import ex4 from './bac2022c-ex4.json';
import scEx2 from './bac2022c-sc-ex2.json';
import tree from './bac2022p-sc-ex2.json';
import ex3sSeDenombrementEx2 from './3s-se-denombrement-ex2.json';
import ex3sSeDenombrementEx1 from './3s-se-denombrement-ex1.json';
import ex3sSeProbabilitesEx2 from './3s-se-probabilites-ex2.json';
import ex4sMExpEx1 from './4s-m-exp-ex1.json';
import ex4sMLnEx1 from './4s-m-ln-ex1.json';
import ex3sSeProbabilitesEx1 from './3s-se-probabilites-ex1.json';
import ex3sSeGeneralitesEx1 from './3s-se-generalites-ex1.json';
import ex3sSeContinuiteEx1 from './3s-se-continuite-ex1.json';
import ex3sSeLimitesContinuiteEx1 from './3s-se-limites-continuite-ex1.json';
import ex3sSeAsymptotesEx1 from './3s-se-asymptotes-ex1.json';
import ex3sSeAsymptotesEx2 from './3s-se-asymptotes-ex2.json';
import ex3sSeNombreDeriveEx1 from './3s-se-nombre-derive-ex1.json';
import ex3sSeNombreDeriveEx2 from './3s-se-nombre-derive-ex2.json';
import ex3sSeFonctionDeriveeEx1 from './3s-se-fonction-derivee-ex1.json';
import ex3sSeEtudeFonctionsEx1 from './3s-se-etude-fonctions-ex1.json';
import ex3sSeFonctionsTrigoEx1 from './3s-se-fonctions-trigo-ex1.json';
import exBac2026pEx4 from './bac2026p-ex4.json';
import exBac2025pEx4 from './bac2025p-ex4.json';
import exBac2026cEx4 from './bac2026c-ex4.json';
import exBac2025cEx2 from './bac2025c-ex2.json';
import exBac2024cEx3 from './bac2024c-ex3.json';
import exBac2025cEx1 from './bac2025c-ex1.json';
import exBac2026cEx2 from './bac2026c-ex2.json';
import exBac2024cEx4 from './bac2024c-ex4.json';
import exBac2024pEx3 from './bac2024p-ex3.json';
import exBac2023cEx3 from './bac2023c-ex3.json';
import exBac2023pEx4 from './bac2023p-ex4.json';
import exBac2023cEx2 from './bac2023c-ex2.json';
import exBac2022pEx4 from './bac2022p-ex4.json';
import ex4sLnEx2 from './4s-ln-ex2.json';
import ex3sDeriveeEx3 from './3s-derivee-ex3.json';
import ex3sProbabilitesEx3 from './3s-probabilites-ex3.json';
import ex3sAsymptotesEx5 from './3s-asymptotes-ex5.json';
import ex3sAsymptotesEx4 from './3s-asymptotes-ex4.json';
import ex3sContinuiteEx2 from './3s-continuite-ex2.json';
import ex3sMAsymptotesEx6 from './3s-m-asymptotes-ex6.json';
import ex3sStsiContinuiteEx4 from './3s-stsi-continuite-ex4.json';
import ex3sLimitesEx3 from './3s-limites-ex3.json';
import ex3sLimitesEx4 from './3s-limites-ex4.json';
import ex3sGeneralitesEx4 from './3s-generalites-ex4.json';
import ex3sDenombrementEx3 from './3s-denombrement-ex3.json';
import ex3sSiDerivabiliteEx6 from './3s-si-derivabilite-ex6.json';
import ex1sEquationsEx2 from './1s-equations-ex2.json';
import exBac2023cStEx3 from './bac2023c-st-ex3.json';
import ex3sDeriveeEx2 from './3s-derivee-ex2.json';
import ex3sNombreDeriveEx4 from './3s-nombre-derive-ex4.json';
import ex3sStsiDeriveeEx1 from './3s-stsi-derivee-ex1.json';
import ex4sDerivabiliteEx2 from './4s-derivabilite-ex2.json';
import ex3sEtudeEx4 from './3s-etude-ex4.json';
import ex3sNombreDeriveEx5 from './3s-nombre-derive-ex5.json';
import ex4sExpEx2 from './4s-exp-ex2.json';
import ex4sPrimitivesEx1 from './4s-primitives-ex1.json';
import ex4sSuitesEx1 from './4s-suites-ex1.json';
import ex4sProbabilitesEx2 from './4s-probabilites-ex2.json';
import ex4sVariablesEx1 from './4s-variables-ex1.json';
import ex3sDenombrementEx4 from './3s-denombrement-ex4.json';
import ex4sSuitesEx2 from './4s-suites-ex2.json';
import ex3sLimitesSuitesEx3 from './3s-limites-suites-ex3.json';
import ex3sAsymptotesEx3 from './3s-asymptotes-ex3.json';
import ex3sGeneralitesEx3 from './3s-generalites-ex3.json';
import ex4sDerivabiliteEx1 from './4s-derivabilite-ex1.json';
import ex4sLnEx3 from './4s-ln-ex3.json';
import ex4sVariablesEx2 from './4s-variables-ex2.json';
import ex3sProbabilitesEx4 from './3s-probabilites-ex4.json';
import exBac2026cStEx3 from './bac2026c-st-ex3.json';
import exBac2022cStEx3 from './bac2022c-st-ex3.json';
import ex3sNombreDeriveEx3 from './3s-nombre-derive-ex3.json';
import ex3sEtudeEx3 from './3s-etude-ex3.json';
import ex4sLimitesEx1 from './4s-limites-ex1.json';
import ex4sLimitesEx2 from './4s-limites-ex2.json';
import ex3sDeriveeEx4 from './3s-derivee-ex4.json';
import ex3sStsiEtudeEx4 from './3s-stsi-etude-ex4.json';
import ex4sDerivabiliteEx3 from './4s-derivabilite-ex3.json';
import ex4sExpEx3 from './4s-exp-ex3.json';
import exBac2025pSiEx4 from './bac2025p-si-ex4.json';
import ex4sReciproquesEx2 from './4s-reciproques-ex2.json';
import ex4sabInt5 from './4sab-int-5.json';
import ex1sNum23 from './1s-num2-3.json';
import ex4sDiffeqEx3 from './4s-diffeq-ex3.json';
import exBac2022pScEx4 from './bac2022p-sc-ex4.json';
import ex4sDiffeqEx1 from './4s-diffeq-ex1.json';
import ex4sReciproquesEx1 from './4s-reciproques-ex1.json';
import ex4sProbabilitesEx1 from './4s-probabilites-ex1.json';
import ex4sEtudeEx2 from './4s-etude-ex2.json';
import ex1sSys1 from './1s-sys-1.json';
import exBac2023pStEx4 from './bac2023p-st-ex4.json';
import exBac2022cScEx4 from './bac2022c-sc-ex4.json';
import exBac2023pSiEx4 from './bac2023p-si-ex4.json';
import ex3sStsiFonctionsEx3 from './3s-stsi-fonctions-ex3.json';
import exBac2026cSiEx4 from './bac2026c-si-ex4.json';
import ex1sThales2 from './1s-thales-2.json';
import ex2sT1Ch021 from './2s-t1-ch02-1.json';
import ex1sAff1 from './1s-aff-1.json';
import ex1sAng3 from './1s-ang-3.json';
import ex1sNum21 from './1s-num2-1.json';
import ex1sSys3 from './1s-sys-3.json';
import ex2sFref1 from './2s-fref-1.json';
import ex1sNum22 from './1s-num2-2.json';
import ex1sAlg2 from './1s-alg-2.json';
import ex1sAlg3 from './1s-alg-3.json';
import ex1sLin2 from './1s-lin-2.json';
import ex1sLin1 from './1s-lin-1.json';
import ex4sCtCpx1 from './4s-ct-cpx-1.json';
import ex1sAff2 from './1s-aff-2.json';
import ex1sEq3 from './1s-eq-3.json';
import ex1sThales3 from './1s-thales-3.json';
import ex2sT1Ch011 from './2s-t1-ch01-1.json';
import ex2sGen1 from './2s-gen-1.json';
import ex2sFref2 from './2s-fref-2.json';
import ex3sGpTr6 from './3s-gp-tr-6.json';
import ex2sFref3 from './2s-fref-3.json';
import ex4sPrimitivesEx2 from './4s-primitives-ex2.json';
import ex3sEtudeEx2 from './3s-etude-ex2.json';
import ex3sFonctionsTrigoEx3 from './3s-fonctions-trigo-ex3.json';
import ex3sFonctionsTrigoEx2 from './3s-fonctions-trigo-ex2.json';
import ex3sGpTr3 from './3s-gp-tr-3.json';
import ex3sGpTr7 from './3s-gp-tr-7.json';
import ex3sFonctionsTrigoEx4 from './3s-fonctions-trigo-ex4.json';
import ex1sSomvec1 from './1s-somvec-1.json';
import ex3sGpPs3 from './3s-gp-ps-3.json';
import ex1sRepere3 from './1s-repere-3.json';
import ex3sGpPs1 from './3s-gp-ps-1.json';
import ex2sT1Ch051 from './2s-t1-ch05-1.json';
import ex2sGan1 from './2s-gan-1.json';
import ex2sT1Ch012 from './2s-t1-ch01-2.json';
import ex2sT1Ch022 from './2s-t1-ch02-2.json';
import ex3sComplexesEx2 from './3s-complexes-ex2.json';
import ex3sComplexesEx3 from './3s-complexes-ex3.json';
import ex3sSiSystemesEx3 from './3s-si-systemes-ex3.json';
import ex3sSuitesReservoir from './3s-suites-reservoir.json';
import ex4sEtudeEx1 from './4s-etude-ex1.json';
import ex4sCtCpx2 from './4s-ct-cpx-2.json';
import ex4sCtCpx3 from './4s-ct-cpx-3.json';
import ex4sCtCpx4 from './4s-ct-cpx-4.json';
import ex2sGen2 from './2s-gen-2.json';
import ex2sT1Ch053 from './2s-t1-ch05-3.json';
import ex2sGan4 from './2s-gan-4.json';
import ex1sSomvec2 from './1s-somvec-2.json';
import ex1sAng1 from './1s-ang-1.json';
import ex1sRepere1 from './1s-repere-1.json';
import ex2sT1Ch032 from './2s-t1-ch03-2.json';
import ex1sTransl2 from './1s-transl-2.json';
import ex2sT1Ch031 from './2s-t1-ch03-1.json';
import ex1sTransl3 from './1s-transl-3.json';
import ex2sT1Ch073 from './2s-t1-ch07-3.json';
import ex3sEspVec1 from './3s-esp-vec-1.json';
import ex4sPsStat1 from './4s-ps-stat-1.json';
import ex2sSuar2 from './2s-suar-2.json';
import ex3sDiscretAri1 from './3s-discret-ari-1.json';
import ex1sTrigo1 from './1s-trigo-1.json';
import ex2sPar1 from './2s-par-1.json';
// new-exercise: imports (npm run new-exercise -- <id> --register writes above)
import { downloadedLesson } from '../lessons/downloaded';
import {
  HelpFileSchema,
  type GlossaryEntry,
  type HelpFile,
  type Ladder,
} from './schema';

/** The exercises the board leads, with their help file. */
export const HELP_SOURCES: Readonly<Record<string, unknown>> = {
  'bac2022p-sc-ex2': tree,
  'bac2022c-sc-ex2': scEx2,
  'bac2022c-ex2': ex2,
  'bac2022c-ex4': ex4,
  '3s-se-denombrement-ex2': ex3sSeDenombrementEx2,
  '3s-se-denombrement-ex1': ex3sSeDenombrementEx1,
  '3s-se-probabilites-ex2': ex3sSeProbabilitesEx2,
  '4s-m-exp-ex1': ex4sMExpEx1,
  '4s-m-ln-ex1': ex4sMLnEx1,
  '3s-se-probabilites-ex1': ex3sSeProbabilitesEx1,
  '3s-se-generalites-ex1': ex3sSeGeneralitesEx1,
  '3s-se-continuite-ex1': ex3sSeContinuiteEx1,
  '3s-se-limites-continuite-ex1': ex3sSeLimitesContinuiteEx1,
  '3s-se-asymptotes-ex1': ex3sSeAsymptotesEx1,
  '3s-se-asymptotes-ex2': ex3sSeAsymptotesEx2,
  '3s-se-nombre-derive-ex1': ex3sSeNombreDeriveEx1,
  '3s-se-nombre-derive-ex2': ex3sSeNombreDeriveEx2,
  '3s-se-fonction-derivee-ex1': ex3sSeFonctionDeriveeEx1,
  '3s-se-etude-fonctions-ex1': ex3sSeEtudeFonctionsEx1,
  '3s-se-fonctions-trigo-ex1': ex3sSeFonctionsTrigoEx1,
  'bac2026p-ex4': exBac2026pEx4,
  'bac2025p-ex4': exBac2025pEx4,
  'bac2026c-ex4': exBac2026cEx4,
  'bac2025c-ex2': exBac2025cEx2,
  'bac2024c-ex3': exBac2024cEx3,
  'bac2025c-ex1': exBac2025cEx1,
  'bac2026c-ex2': exBac2026cEx2,
  'bac2024c-ex4': exBac2024cEx4,
  'bac2024p-ex3': exBac2024pEx3,
  'bac2023c-ex3': exBac2023cEx3,
  'bac2023p-ex4': exBac2023pEx4,
  'bac2023c-ex2': exBac2023cEx2,
  'bac2022p-ex4': exBac2022pEx4,
  '4s-ln-ex2': ex4sLnEx2,
  '3s-derivee-ex3': ex3sDeriveeEx3,
  '3s-probabilites-ex3': ex3sProbabilitesEx3,
  '3s-asymptotes-ex5': ex3sAsymptotesEx5,
  '3s-asymptotes-ex4': ex3sAsymptotesEx4,
  '3s-continuite-ex2': ex3sContinuiteEx2,
  '3s-m-asymptotes-ex6': ex3sMAsymptotesEx6,
  '3s-stsi-continuite-ex4': ex3sStsiContinuiteEx4,
  '3s-limites-ex3': ex3sLimitesEx3,
  '3s-limites-ex4': ex3sLimitesEx4,
  '3s-generalites-ex4': ex3sGeneralitesEx4,
  '3s-denombrement-ex3': ex3sDenombrementEx3,
  '3s-si-derivabilite-ex6': ex3sSiDerivabiliteEx6,
  '1s-equations-ex2': ex1sEquationsEx2,
  'bac2023c-st-ex3': exBac2023cStEx3,
  '3s-derivee-ex2': ex3sDeriveeEx2,
  '3s-nombre-derive-ex4': ex3sNombreDeriveEx4,
  '3s-stsi-derivee-ex1': ex3sStsiDeriveeEx1,
  '4s-derivabilite-ex2': ex4sDerivabiliteEx2,
  '3s-etude-ex4': ex3sEtudeEx4,
  '3s-nombre-derive-ex5': ex3sNombreDeriveEx5,
  '4s-exp-ex2': ex4sExpEx2,
  '4s-primitives-ex1': ex4sPrimitivesEx1,
  '4s-suites-ex1': ex4sSuitesEx1,
  '4s-probabilites-ex2': ex4sProbabilitesEx2,
  '4s-variables-ex1': ex4sVariablesEx1,
  '3s-denombrement-ex4': ex3sDenombrementEx4,
  '4s-suites-ex2': ex4sSuitesEx2,
  '3s-limites-suites-ex3': ex3sLimitesSuitesEx3,
  '3s-asymptotes-ex3': ex3sAsymptotesEx3,
  '3s-generalites-ex3': ex3sGeneralitesEx3,
  '4s-derivabilite-ex1': ex4sDerivabiliteEx1,
  '4s-ln-ex3': ex4sLnEx3,
  '4s-variables-ex2': ex4sVariablesEx2,
  '3s-probabilites-ex4': ex3sProbabilitesEx4,
  'bac2026c-st-ex3': exBac2026cStEx3,
  'bac2022c-st-ex3': exBac2022cStEx3,
  '3s-nombre-derive-ex3': ex3sNombreDeriveEx3,
  '3s-etude-ex3': ex3sEtudeEx3,
  '4s-limites-ex1': ex4sLimitesEx1,
  '4s-limites-ex2': ex4sLimitesEx2,
  '3s-derivee-ex4': ex3sDeriveeEx4,
  '3s-stsi-etude-ex4': ex3sStsiEtudeEx4,
  '4s-derivabilite-ex3': ex4sDerivabiliteEx3,
  '4s-exp-ex3': ex4sExpEx3,
  'bac2025p-si-ex4': exBac2025pSiEx4,
  '4s-reciproques-ex2': ex4sReciproquesEx2,
  '4sab-int-5': ex4sabInt5,
  '1s-num2-3': ex1sNum23,
  '4s-diffeq-ex3': ex4sDiffeqEx3,
  'bac2022p-sc-ex4': exBac2022pScEx4,
  '4s-diffeq-ex1': ex4sDiffeqEx1,
  '4s-reciproques-ex1': ex4sReciproquesEx1,
  '4s-probabilites-ex1': ex4sProbabilitesEx1,
  '4s-etude-ex2': ex4sEtudeEx2,
  '1s-sys-1': ex1sSys1,
  'bac2023p-st-ex4': exBac2023pStEx4,
  'bac2022c-sc-ex4': exBac2022cScEx4,
  'bac2023p-si-ex4': exBac2023pSiEx4,
  '3s-stsi-fonctions-ex3': ex3sStsiFonctionsEx3,
  'bac2026c-si-ex4': exBac2026cSiEx4,
  '1s-thales-2': ex1sThales2,
  '2s-t1-ch02-1': ex2sT1Ch021,
  '1s-aff-1': ex1sAff1,
  '1s-ang-3': ex1sAng3,
  '1s-num2-1': ex1sNum21,
  '1s-sys-3': ex1sSys3,
  '2s-fref-1': ex2sFref1,
  '1s-num2-2': ex1sNum22,
  '1s-alg-2': ex1sAlg2,
  '1s-alg-3': ex1sAlg3,
  '1s-lin-2': ex1sLin2,
  '1s-lin-1': ex1sLin1,
  '4s-ct-cpx-1': ex4sCtCpx1,
  '1s-aff-2': ex1sAff2,
  '1s-eq-3': ex1sEq3,
  '1s-thales-3': ex1sThales3,
  '2s-t1-ch01-1': ex2sT1Ch011,
  '2s-gen-1': ex2sGen1,
  '2s-fref-2': ex2sFref2,
  '3s-gp-tr-6': ex3sGpTr6,
  '2s-fref-3': ex2sFref3,
  '4s-primitives-ex2': ex4sPrimitivesEx2,
  '3s-etude-ex2': ex3sEtudeEx2,
  '3s-fonctions-trigo-ex3': ex3sFonctionsTrigoEx3,
  '3s-fonctions-trigo-ex2': ex3sFonctionsTrigoEx2,
  '3s-gp-tr-3': ex3sGpTr3,
  '3s-gp-tr-7': ex3sGpTr7,
  '3s-fonctions-trigo-ex4': ex3sFonctionsTrigoEx4,
  '1s-somvec-1': ex1sSomvec1,
  '3s-gp-ps-3': ex3sGpPs3,
  '1s-repere-3': ex1sRepere3,
  '3s-gp-ps-1': ex3sGpPs1,
  '2s-t1-ch05-1': ex2sT1Ch051,
  '2s-gan-1': ex2sGan1,
  '2s-t1-ch01-2': ex2sT1Ch012,
  '2s-t1-ch02-2': ex2sT1Ch022,
  '3s-complexes-ex2': ex3sComplexesEx2,
  '3s-complexes-ex3': ex3sComplexesEx3,
  '3s-si-systemes-ex3': ex3sSiSystemesEx3,
  '3s-suites-reservoir': ex3sSuitesReservoir,
  '4s-etude-ex1': ex4sEtudeEx1,
  '4s-ct-cpx-2': ex4sCtCpx2,
  '4s-ct-cpx-3': ex4sCtCpx3,
  '4s-ct-cpx-4': ex4sCtCpx4,
  '2s-gen-2': ex2sGen2,
  '2s-t1-ch05-3': ex2sT1Ch053,
  '2s-gan-4': ex2sGan4,
  '1s-somvec-2': ex1sSomvec2,
  '1s-ang-1': ex1sAng1,
  '1s-repere-1': ex1sRepere1,
  '2s-t1-ch03-2': ex2sT1Ch032,
  '1s-transl-2': ex1sTransl2,
  '2s-t1-ch03-1': ex2sT1Ch031,
  '1s-transl-3': ex1sTransl3,
  '2s-t1-ch07-3': ex2sT1Ch073,
  '3s-esp-vec-1': ex3sEspVec1,
  '4s-ps-stat-1': ex4sPsStat1,
  '2s-suar-2': ex2sSuar2,
  '3s-discret-ari-1': ex3sDiscretAri1,
  '1s-trigo-1': ex1sTrigo1,
  '2s-par-1': ex2sPar1,
  // new-exercise: sources
};

/** By exercise id, or `id@version` for a downloaded package's help. */
const parsed = new Map<string, HelpFile | null>();

export function helpFor(exerciseId: string): HelpFile | null {
  // A downloaded package's help comes first (docs/BACKEND_PLAN.md §6.10).
  const pack = downloadedLesson(exerciseId);
  const key = pack ? `${exerciseId}@${pack.version}` : exerciseId;
  if (!parsed.has(key)) {
    const raw = pack ? pack.help ?? undefined : HELP_SOURCES[exerciseId];
    const r = raw === undefined ? null : HelpFileSchema.safeParse(raw);
    parsed.set(
      key,
      r?.success && r.data.exerciseId === exerciseId ? r.data : null,
    );
  }
  return parsed.get(key) ?? null;
}

/** The ladder of a step (null: none authored, the old hints apply). */
export function ladderFor(
  exerciseId: string,
  questionId: string,
  frameId: string,
): Ladder | null {
  return helpFor(exerciseId)?.ladders[questionId]?.[frameId] ?? null;
}

/** LaTeX compared without spaces, braces kept. */
export const glossaryKey = (s: string): string => s.replace(/\s+/g, '');

/** French words (no LaTeX): matched as whole words, spaces made single. */
const isWords = (m: string): boolean => !/[\\{}^_]/.test(m);
const words = (s: string): string => s.replace(/\s+/g, ' ').trim();
/** Latin letters, accents included (a word boundary for French). */
const LATIN = 'A-Za-z\\u00C0-\\u024F';
const escapeRe = (s: string): string =>
  s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Does the pressed text hold this match (a word inside a word does not count: "paire" in "impaire")? */
function holds(pressed: string, m: string): boolean {
  if (!isWords(m)) {
    const k = glossaryKey(m);
    return k.length > 0 && glossaryKey(pressed).includes(k);
  }
  const w = words(m);
  return (
    w.length > 0 &&
    new RegExp(`(^|[^${LATIN}])${escapeRe(w)}($|[^${LATIN}])`).test(
      words(pressed),
    )
  );
}

/** The glossary entries a long-pressed text names (an exact match first). */
export function glossaryMatches(
  exerciseId: string,
  pressed: string,
): GlossaryEntry[] {
  const all = helpFor(exerciseId)?.glossary ?? [];
  if (glossaryKey(pressed) === '') {
    return [];
  }
  const exact = all.filter(e =>
    e.match.some(m =>
      isWords(m)
        ? words(m) === words(pressed)
        : glossaryKey(m) === glossaryKey(pressed),
    ),
  );
  if (exact.length > 0) {
    return exact;
  }
  return all.filter(e => e.match.some(m => holds(pressed, m)));
}
