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
import functions2Library from '../content/methodMutations.functions2.misconceptions.json';
import trigLibrary from '../content/methodMutations.trig.misconceptions.json';
import complexLibrary from '../content/methodMutations.complex.misconceptions.json';
import numbersLibrary from '../content/methodMutations.numbers.misconceptions.json';
import vectorsLibrary from '../content/methodMutations.vectors.misconceptions.json';
import scalarLibrary from '../content/methodMutations.scalar.misconceptions.json';
import repereLibrary from '../content/methodMutations.repere.misconceptions.json';
import transformationsLibrary from '../content/methodMutations.transformations.misconceptions.json';
import spaceLibrary from '../content/methodMutations.space.misconceptions.json';
import statsLibrary from '../content/methodMutations.stats.misconceptions.json';
import arithLibrary from '../content/methodMutations.arith.misconceptions.json';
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
import './templatesGeoPlace';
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
import './templatesArea';
// Pack B2: algebra (docs/content/PACK_B2_PLAN.md).
import './templatesSystem';
import './templatesSystemChange';
// Pack B2.2: polynomials and the trinôme (tpl.polynomial), the table (comp.TableBuilder).
import './templatesPolynomial';
import './templatesTable';
// Pack B2.4: functions without a derivative (affine, variations, reference curves).
import './templatesFunctions2';
import './templatesTrig';
// Pack J: complex numbers (docs/content/PACK_J_PLAN.md).
import './templatesComplex';
import './templatesComplexGeo';
// Pack B2-line: numbers, absolute value (docs/content/PACK_B2_PLAN.md).
import './templatesNumbers';
import './templatesAbs';
import './templatesInterval';
// Pack G1: values, claims and areas of a figure (docs/content/PACK_G_PLAN.md).
import './templatesGeo';
// Pack V1: vectors and Chasles (docs/content/PACK_V_PLAN.md).
import './templatesVector';
// Pack V4: scalar product and sets of points (docs/content/PACK_V_PLAN.md).
import './templatesPs';
// Pack V2: dans un repère, coordinates and equations (docs/content/PACK_V_PLAN.md).
import './templatesRepere';
// Pack H: transformations (docs/content/PACK_H_PLAN.md).
import './templatesTransform';
// Pack H4: the conic template (conic_values) on V2's repère lines.
import './templatesConic';
// Pack I: space geometry (docs/content/PACK_I_PLAN.md).
import './templatesSpace';
// Pack L: statistics (docs/content/PACK_L_PLAN.md).
import './templatesStats';
// Pack K: arithmetic (docs/content/PACK_K_PLAN.md).
import './templatesArith';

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
  trigLibrary,
  complexLibrary,
  functions2Library,
  numbersLibrary,
  vectorsLibrary,
  scalarLibrary,
  repereLibrary,
  transformationsLibrary,
  spaceLibrary,
  statsLibrary,
  arithLibrary,
];

export const mutationLibrary = (): unknown[] => MUTATION_LIBRARIES.flat();
