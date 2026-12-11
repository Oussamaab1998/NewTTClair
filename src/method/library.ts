/**
 * The shared `mut.*` misconception library: one JSON per family of slips,
 * merged here, so the loader imports ONE module and a new question adds a
 * file to this list (domain data), never a line of the loader.
 */
import baseLibrary from '../content/methodMutations.misconceptions.json';
import q2Library from '../content/methodMutations.q2.misconceptions.json';
import q3Library from '../content/methodMutations.q3.misconceptions.json';
import treeLibrary from '../content/methodMutations.tree.misconceptions.json';
import lawLibrary from '../content/methodMutations.law.misconceptions.json';
import analysisLibrary from '../content/methodMutations.analysis.misconceptions.json';
import countLibrary from '../content/methodMutations.count.misconceptions.json';
import drawsLibrary from '../content/methodMutations.draws.misconceptions.json';
import proofLibrary from '../content/methodMutations.proof.misconceptions.json';
// Registers the domain templates (Question 2, 3) the moment the library is loaded.
import './templatesUrn';
import './templatesBinomial';
import './templatesTree';
import './templatesDrawTree';
import './templatesLaw';
import './templatesFunction';
import './templatesRelation';
import './templatesLimit';
import './templatesValue';
import './templatesLetters';
import './templatesCalculus';
import './templatesCurve';
import './templatesDraw';
import './templatesCount';
import './templatesCountFormulas';
import './templatesEvents';
import './templatesUrnTree';
import './templatesIntLines';
import './templatesLawGiven';
// Pack M (docs/content/M_PACK_PLAN.md): two urns, two attributes, continuous laws.
import './templatesTwoUrns';
import './templatesContinuous';
// Pack E: sequences (docs/content/E_PACK_PLAN.md).
import './templatesSequence';
// Pack D: integrals (docs/content/D_PACK_PLAN.md).
import './templatesIntegral';

export const MUTATION_LIBRARIES: readonly unknown[][] = [
  baseLibrary,
  q2Library,
  q3Library,
  treeLibrary,
  lawLibrary,
  analysisLibrary,
  countLibrary,
  drawsLibrary,
  proofLibrary,
];

export const mutationLibrary = (): unknown[] => MUTATION_LIBRARIES.flat();
