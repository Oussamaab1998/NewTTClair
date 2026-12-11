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
// new-exercise: imports (npm run new-exercise -- <id> --register writes above)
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
  // new-exercise: sources
};

const parsed = new Map<string, HelpFile | null>();

export function helpFor(exerciseId: string): HelpFile | null {
  if (!parsed.has(exerciseId)) {
    const raw = HELP_SOURCES[exerciseId];
    const r = raw === undefined ? null : HelpFileSchema.safeParse(raw);
    parsed.set(
      exerciseId,
      r?.success && r.data.exerciseId === exerciseId ? r.data : null,
    );
  }
  return parsed.get(exerciseId) ?? null;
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
