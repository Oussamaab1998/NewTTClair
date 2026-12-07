# Which exercises can be shared between sections (step A1 of CONTENT_PLAN.md)

Built 2026-12-06 from the official programme «Programmes de mathématiques, 3ème & 4ème années» (Sept. 2006, https://www.sigmaths.net/Programme%20math_3_4.pdf):
- 3ème: Maths p. 8–15, Sc. exp p. 16–22, Sc. techniques p. 23–27, Sc. info p. 28–34;
- 4ème: Maths p. 44–51, Sc. exp p. 52–57, Sc. techniques p. 58–63, Sc. info p. 64–70.

Two textbooks with a text layer were also read: 4ème Maths tome 2 and 4ème Sc. info. The other 4ème books are scans and were not read.

`reviewed: false`. Step A2 is the owner's reading. **Step A3 (séries, devoirs and bac papers read online, 2026-12-06) corrected the programme in several places: see «What the séries and devoirs changed» at the end, which wins over the tables where they disagree.** Per-class details: `docs/content/sources/<track>.md`.

**1ère and 2ème need no table.** Each is one class: 1ère is common to all students, and 2ème Sciences and Technologie de l'informatique share one programme and one textbook (one track, `2s-sc`).

Section codes: **M** Mathématiques, **SE** Sciences expérimentales, **ST** Sciences techniques, **SI** Sciences de l'informatique.

## What the programmes say, in short

- **M and SE have word-for-word the same analysis programme, in 3ème and in 4ème.** Their analysis exercises can always be shared.
- **They differ elsewhere:**
  - 3ème: SE has no rotations, no produit vectoriel, no sphère and no arithmetic.
  - 4ème: M alone has isométries, déplacements, similitudes, coniques, arithmetic and the transformations of space.
- **ST is a lighter M:**
  - limits are intuitive, «no definitions»;
  - every theorem is admitted;
  - in 3ème, finding an oblique asymptote is «hors programme».
- **SI is lighter still:**
  - in 4ème, no trigonometric functions at all;
  - complex numbers without argument, trigonometric or exponential form;
  - SI's own chapters: logique, systèmes de numération, systèmes linéaires (and arithmetic).
- **4ème probability, random variables and statistics have the same text in all four sections.**

## How an exercise is shared

Each «topic» below groups the chapters of different sections that teach the same mathematics; titles often differ. A topic gets one of three verdicts:

- **SHARE ALL:** one exercise fits every section listed, as it is.
- **CORE + EXTRA:** exercises on the common core fit every section; a section that goes further also gets an exercise of its own for its extra content.
- **OWN:** the chapter exists in one section only.

**How the 3 per chapter are filled** (proposed; the owner may change it):
- **SHARE ALL:** 3 shared exercises.
- **CORE + EXTRA:**
  - the lightest group gets 3 core exercises;
  - each deeper group gets 2 of those core exercises + 1 of its own, on its extra content.
- **OWN:** 3 of its own.
- **Bac year only:** of each chapter's 3, the «bac-style» one comes from **that section's own bac papers**, because the same chapter is asked at different depths in each section's bac.

Rules for every shared exercise:
- **Wording:** no «prove the theorem» or «by the definition» question when ST or SI is in the share (their theorems are admitted).
- **4ème SI:** no sin/cos/tan in an analysis exercise shared with SI.
- **SI complex numbers:** only modulus, conjugate and equations.
- **3ème ST:** an oblique asymptote is asked as «show this line is an asymptote» or «deduce it» after a given decomposition, not «find a and b» (A3).
- **Notions taught later:** an exercise uses only notions every section in its share has already been taught. Chapter order differs: in 4ème, ST does integrals after exp and sequences last, and SI does sequences first.
- **Neutral names:** where the sections name a notion differently, the exercise avoids the name. For example, «déterminant de trois vecteurs» in M/SE is «produit mixte» in ST.

## 3ème année

| # | Topic | Chapters (M / SE / ST / SI) | Common core | Who goes further, with what | Verdict |
|---|---|---|---|---|---|
| T1 | General facts on functions | `generalites-sur-les-fonctions` in all four | domain, parity, periodicity, variations, extrema, operations | M/SE: domain of √f (f polynomial or rational), majorant/minorant, restriction. ST also lists second-degree equations and inequations. | CORE + EXTRA (M/SE) |
| T2 | Limits, asymptotes | M/SE `limites-et-continuite` + `limites-et-asymptotes`; ST `notion-de-limite`; SI `limites-continuite` | limits at a point and at infinity, operations, asymptotes x=a, y=b, branches infinies (intuitive) | M/SE: definitions, prolongement par continuité, limit through the nombre dérivé, a rewrite to find a limit. **Finding an oblique asymptote: M, SE, SI; not ST.** | CORE + EXTRA (M/SE; an oblique-asymptote exercise for M/SE/SI) |
| T3 | Continuity | M/SE `continuite`; ST `continuite`; SI `limites-continuite` | continuity at a point or on an interval, from a formula or a graph | M/SE: image of an interval, f(x)=k has a solution (theorem not named «TVI»), dichotomy | CORE + EXTRA (M/SE) |
| T4 | Nombre dérivé, tangent | M/SE `nombre-derive`; ST/SI `derivabilite` | taux d'accroissement, tangent and half-tangents, approximate value | M/SE: approximation affine named, nombre dérivé used for a limit | CORE + EXTRA (small, M/SE) |
| T5 | Derivative, variations | M/SE `fonction-derivee`; ST `derivabilite`; SI `fonctions-derivees` | derivative by operations, sign of f′ → variations, extrema | none | SHARE ALL |
| T6 | Étude de fonctions | M/SE/ST `etude-de-fonctions`; SI `etude-fonctions-polynomes` + `etude-fonctions-rationnelles` | polynomials (degrees 1–3, bicarrées), affines par intervalles, (ax+b)/(cx+d), (ax²+bx+c)/(dx+e), √(ax+b), symmetry, relative position | M/SE/ST: (ax²+bx+c)/(dx²+ex+f), √(ax²+bx+c), a curve drawn from another | CORE + EXTRA (M/SE/ST; oblique asymptote not for ST) |
| T7 | Circular functions | M/SE `fonctions-trigonometriques`; ST `fonctions-circulaires`; SI `etude-fonctions-rationnelles` (trig part) | sin(ax+b), cos(ax+b) | M/SE/ST: tan | CORE + EXTRA (tan: M/SE/ST) |
| T8 | Sequences | M/SE `suites-reelles` + `limites-de-suites-reelles`; ST/SI `suites-reelles` | arithmetic and geometric, sum of a geometric sequence, its limit, u(n+1)=a·u(n)+b with an auxiliary geometric sequence | M/SE/ST: homographic f. M/SE only: u(n)=f(n), monotone and bounded by récurrence, convergence by definition, 3 comparison theorems (proved) | CORE + EXTRA. `limites-de-suites-reelles` is M+SE only (SHARE ALL between them). |
| T9 | Dot product in the plane | M/SE/ST `produit-scalaire-dans-le-plan`; SI `produit-scalaire` | lengths and angles, Al-Kashi, equation of a line or a circle | M/SE/ST: lieux, configurations, lignes de niveau (unsure whether SI covers them) | SHARE ALL for computations; lignes de niveau M/SE/ST |
| T10 | Angles orientés | M/SE/ST `angles-orientes`; SI: arcs orientés only, inside `trigonometrie` | oriented arcs, a measure of an angle, trig circle | M/SE: mesure principale, inscribed angle, déterminant of two vectors, sets of points (MA,MB) ≡ α | CORE + EXTRA (M/SE) |
| T11 | Trigonometry | M/SE `trigonometrie`; ST `formules-trigonometriques` + `equations-trigonometriques`; SI `trigonometrie` | cos/sin/tan of a real, addition and double-angle formulas, cos x = c and sin x = c | M/SE/ST: cos(ax+b)=c, tan x = c, inequations; M/SE: coordonnées polaires, a cos x + b sin x = r cos(x−φ) | CORE + EXTRA (two groups) |
| T12 | Complex numbers | M/SE/ST `nombres-complexes` | algebraic and trig form, affixe, conjugate, modulus and argument | none | SHARE ALL (M/SE/ST) |
| T13 | Vectors in space | M/SE/ST `vecteurs-de-l-espace` | operations, a basis of three vectors | name det(u,v,w) in no shared exercise | SHARE ALL (M/SE/ST) |
| T14 | Dot product in space | M `produit-scalaire-et-vectoriel-espace` (part); SE `produit-scalaire-dans-l-espace`; ST `produit-scalaire-espace` | same text in all three | none | SHARE ALL (M/SE/ST) |
| T15 | Produit vectoriel | M `produit-scalaire-et-vectoriel-espace` (part); ST `produit-vectoriel-mixte` | properties, areas, sets of points | «produit mixte» named only in ST (unsure for M) | SHARE ALL (M+ST) |
| T16 | Lines and planes in space | M `droites-plans-sphere` (part); SE `droites-et-plans`; ST `droites-et-plans-de-l-espace` | parametric line and plane, cartesian plane, intersections | M/SE: cartesian equations of a line, relative position | CORE + EXTRA (M/SE) |
| T17 | Dénombrement | `denombrement` in all four | arrangements, permutations, combinaisons, binomial formula | nᵖ named in ST/SI (unsure in M/SE) | SHARE ALL |
| T18 | Probability | `probabilites` in all four | probability on a finite set, union and intersection, equiprobability | M/SE: successive trials, trees | CORE + EXTRA (M/SE) |
| T19 | Statistics | M/SE/ST `statistiques` (SI: none) | one-variable and two-variable series, point moyen | M/SE: distribution normale | CORE + EXTRA (M/SE) |
| T20 | Arithmetic | M `divisibilite` + `nombres-premiers`; SI `arithmetique` | division euclidienne, PGCD, PPCM, Gauss, primes | M: Fermat, decomposition, primality by √n, notations a\|b, ∧, ∨; SI: crible, sets of divisors | CORE + EXTRA (M) |

**3ème OWN chapters:**
- **M:**
  - `rotations` (definition, properties, composing two rotations with the same centre);
  - the sphère part of `droites-plans-sphere`.
- **SI:**
  - `logique` (propositions, truth tables, De Morgan, contraposée);
  - `systemes-de-numeration` (bases 2, 8, 16);
  - `systemes-lineaires` (2×2 to 3×3, substitution, Gauss pivot).

## 4ème année (Bac)

| # | Topic | Chapters (M / SE / ST / SI) | Common core | Who goes further, with what | Verdict |
|---|---|---|---|---|---|
| B1 | Limits and continuity | M/SE/ST `continuite-et-limites`; SI `limites-de-fonctions` + `continuite` | limit operations, order, composition, TVI, bijection, asymptotes, dichotomy | M/SE: continuous on [a,b] is bounded and reaches its bounds. **SI: no trig.** | CORE + EXTRA (core without trig) |
| B2 | Derivatives | `derivabilite` (M/SE/ST); SI `derivation-primitives` | derivative, composition, variations, f″ and inflexion, derivative of a reciprocal, inequalities des accroissements finis | M/SE prove, ST/SI admit; SI has no affine approximation and no trig | SHARE ALL (non-trig) |
| B3 | Reciprocal functions | M/SE `fonctions-reciproques`; ST `fonction-strictement-monotone`; SI `continuite` (part IV) | bijection, curve of f⁻¹, (f⁻¹)′, x^(1/n) | reciprocals of trig functions in M/SE: unsure | CORE + EXTRA |
| B4 | Function study | SE/ST/SI `etude-de-fonctions` (M: inside other chapters) | polynomial and rational functions | M/SE/ST: trig functions | CORE + EXTRA (trig: M/SE/ST) |
| B5 | Primitives | `primitives` (M/SE/ST); SI `derivation-primitives` | primitives of usual functions, the one that vanishes at a | none (no trig for SI) | SHARE ALL |
| B6 | Integrals | `integrales` in all four | F(b)−F(a), linearity, Chasles, positivity, **integration by parts**, mean value, areas | M/SE/ST: volumes. M/SE: x ↦ ∫ₐ^{v(x)} f, integral sequences, rectangle method | CORE + EXTRA (two groups) |
| B7 | Logarithm | `fonction-logarithme` in all four | ln, limits, ln(u(x)) | M/SE: x^r; the SI book adds log decimal | SHARE ALL (core) |
| B8 | Exponential | `fonction-exponentielle` in all four | exp, limits, e^{u(x)}, a^x | M/SE: x^r as a family | SHARE ALL (core) |
| B9 | Sequences | `suites-reelles` in all four | bounds, monotone convergence, comparison, u(n+1)=f(u(n)) and l = f(l) | M/SE: suites adjacentes, integral sequences; SI: an algorithm or flowchart | CORE + EXTRA (M/SE) |
| B10 | Differential equations | M/SE `equations-differentielles` | y′ = ay + b, y″ + ω²y = 0 | none | SHARE ALL (M+SE) |
| B11 | Complex numbers | M `nombres-complexes`; SE/ST `nombres-complexes` + `equations-a-coefficients-complexes`; SI `nombres-complexes` | **for all four:** algebraic form, conjugate, modulus, square roots, second-degree equations | M/SE/ST: argument, trig and exponential forms, Euler, nth roots. M: translations, homothéties, rotations in complex form | CORE + EXTRA (three levels) |
| B12 | Space geometry | M `geometrie-dans-l-espace`; SE `produit-scalaire-vectoriel-espace` + `droites-plans-spheres`; ST `produit-scalaire-vectoriel-mixte` + `droites-et-plans-dans-l-espace` | dot and cross products, distances, lines, planes, sphere (SE and ST: identical text) | M: translations and homothéties of space | CORE + EXTRA (M) |
| B13 | Probability | M `probabilites`; SE/ST `probabilites-ensemble-fini`; SI `probabilites` | **same text in all four:** conditional probability, independence, total probability, Bayes, trees | none | SHARE ALL |
| B14 | Random variables | M `probabilites`; SE/ST/SI `variables-aleatoires` | **same text in all four:** law, E, V, σ, Bernoulli, binomial, uniform and exponential laws, cumulative distribution function | none | SHARE ALL |
| B15 | Statistics | `statistiques` in all four | **same text in all four:** two variables, covariance, correlation, regression lines (least squares, Mayer) | none | SHARE ALL |
| B16 | Arithmetic | M `divisibilite` + `identite-de-bezout`; SI `arithmetique` | **same programme text:** divisibility, congruences, PGCD/PPCM, Bézout, ax + by = c | M book: Fermat, inverse mod n | CORE + EXTRA (M) |

**4ème OWN chapters:**
- **M:**
  - `isometries-du-plan`;
  - `deplacements`;
  - `similitudes`;
  - `coniques`.
- **SI:**
  - `systemes-lineaires` (matrices up to 3×3, determinants, inverse, systems). A «three planes» exercise from SE/ST could be reworded for it (unsure).

## What this means for the count (estimate)

Counted with the filling rule above:
- one count per topic, plus 1 per deeper group;
- OWN chapters: 3 each;
- Bac: 2 shared + 1 from each section's own bac paper per chapter.

| Year | Chapter slots × 3 (no sharing) | With sharing (estimate) | Already written (lists, not built) |
|---|---|---|---|
| 1ère | 48 | 48 | 32 |
| 2ème | 57 | 57 | 38 |
| 3ème | 231 | about 92 | 40 (Sc. exp) |
| Bac | 198 | about 110 to 120 (66 of them from the bac papers) | the bac Maths papers (18 papers; they fill the 19 M slots' bac-style exercise) |
| **Total** | **534** | **about 300** | |

Sharing cuts the work from 534 to about 300 exercises (about 40 % less). About 130 of those 300 are already written (the 110 in the 1ère, 2ème and 3ème Sc. exp lists) or exist as bac Maths exercises. The other sections' bac papers (SE, ST, SI) still have to be collected.

## To check in step A3 (séries and devoirs online): all answered, see the next section

These are things the programme leaves open; the séries and devoirs of each section will tell:
1. **Programme age:** the programme is from 2006. Any later reduction (allègement) is not in it.
   - The 4ème SI programme still lists graph theory and lines and planes in space, but the SI textbook has neither, so they were probably dropped.
2. **Récurrence** has no chapter of its own in any section. It is probably taught inside suites (M/SE/ST) and logique (SI).
3. **3ème ST:**
   - second-degree equations and inequations have no chapter (probably inside généralités);
   - which trig equations ST really solves: cos x = c, or cos(ax+b) = c.
4. **«Produit mixte» vs «déterminant de trois vecteurs»:** what M uses.
5. **nᵖ** (applications of a finite set) in M/SE dénombrement.
6. **Lignes de niveau** in SI.
7. **Reciprocals of trig functions** in 4ème M/SE.
8. **Congruences** in 3ème M `divisibilite`.
9. **x^r** in 4ème ST.

## Possible changes to the curriculum map (not made; owner to say)

- 4ème SI: graph theory and space geometry are not in the map. Leave them out if A3 confirms they were dropped.
- 3ème: no change; every programme block has a chapter.

## What the séries and devoirs changed (A3, 2026-12-06)

Six readers went through about 500 documents: devoirs, séries and bac papers, mostly from 2018 or later, from devoir.tn, devoirat.net and sigmaths.net. Details and links are in `docs/content/sources/`. Counts are their reading notes (about ±2).

### Corrections to the tables

**3ème**
- **M vs SE analysis:** the basic and devoir exercises are shared as they are; the same teachers give both classes the same functions and steps. The hard / bac-style exercise is a Maths extra. Maths-only extras seen:
  - double-radical limits;
  - x − E(x);
  - TVI with an encadrement to 10⁻³;
  - abstract function families;
  - √ with vertical half-tangents;
  - a parameter for continuity and derivability.
- **ST goes beyond its 2006 text.** Teachers ask:
  - oblique asymptotes (show or deduce), f″ and inflexion, the approximation affine, existence of a solution on an interval (T2, T4, T6);
  - cos(ax+b) = c and a cos x + b sin x = r cos(x−φ) (T11).

  So ST joins the M/SE group for these extras: T11 becomes core + one extra group (M/SE/ST).
- **SI:**
  - SI asks tan and cos(2x) = c (T7, T11), and lignes de niveau (T9).
  - Its own chapters are barely tested: `logique` once in 38 papers, `systemes-de-numeration` never.
  - Récurrence is taught at the start of `arithmetique`.
- **T20 arithmetic, M:** congruences a ≡ b [n] are not used in 3ème, only remainders and divisibility. Récurrence for M lives in `divisibilite` (4³ᵏ − 1 divisible by 7, Σk²).
- **T15:** M writes AB∧AC and never says «produit mixte»; ST never says it either.
- **T17:** nᵖ is used in all sections, without its name.

**Bac year**
- **B6 integrals:**
  - x ↦ ∫ₐ^{v(x)} f and integral sequences are also in SE and ST devoirs, so the extra group is M/SE/ST, not M/SE.
  - **Volumes of revolution are asked nowhere** (0 devoirs, 0 bac papers in SE or ST): drop them from the extras.
  - SI: areas and integration by parts only.
- **B3:** reciprocals of trig functions are asked in M (written tan⁻¹, never «arctan») and in SE. M has a standard skeleton: h = f(cos²x) bijective, the derivative of h⁻¹, k(x) + k(1/x) constant.
- **B9:** suites adjacentes are SE (and M) only, 0 in ST. ST bac papers ask a récurrence by name in 9 of 9.
- **B10:** differential equations: in M devoirs only the first order is really solved (the second order is a QCM or V/F). In SE they are in 2018-19 devoirs but in 0 of the 10 SE bac papers of 2022–26.
- **B12:** SE and ST use the same space-geometry questions (sharing confirmed). There is no produit mixte; a volume is a third of the base area times a distance.
- **B11:** the SE bac complex exercise opens with a second-degree equation (10 of 10 papers), usually with a hint (Δ = (…)² or a given root). SI never asks an argument or an exponential form.
- **4ème SI:**
  - graph theory left the programme in 2009/10 (stated in the 2009 bac correction);
  - space geometry is gone from the exams;
  - reciprocal functions are in 2018-25 devoirs but in no SI bac paper since 2022;
  - probability is in no SI bac paper since 2018 (devoirs until 2017-18);
  - trig appears only in bounds such as |sin x| ≤ 1.

### Chapters that seem to have faded (owner decided 2026-12-06: 1 exercise each, built last)

In the papers read, these chapters stop appearing after some year, but no official lightened programme was found to confirm it:

| Class | Chapter | What the readers saw |
|---|---|---|
| 1ère | `quart-de-tour`, `sections-planes-d-un-solide`, `exploitation-de-l-information` | in every paper up to May 2018, in none of 2018-19 to 2021-22 |
| 3ème M | `statistiques` | in no Maths paper since 2010-11 (0 of 46 since 2013); Sc. exp still has it |
| 3ème SI | `logique`, `systemes-de-numeration` | once and never in 38 papers |
| Bac M | `coniques`, `statistiques` | 0 of 31 devoirs since 2020-21; never a whole bac exercise |
| Bac SE | `equations-differentielles` | 2018-19 devoirs only, 0 bac 2022–26 |
| Bac SI | `probabilites`, `variables-aleatoires` | devoirs until 2017-18, no bac since 2018 |

**Decided (owner, 2026-12-06):** keep each of these chapters in the app (it is still in the textbook, and a teacher may still teach it), but give it **1 exercise instead of 3**, and build it last.

### What real devoirs look like (for every A4 writer)

- **A QCM or V/F opener** («avec justification») of 3 to 4 points starts most devoirs de contrôle n°1 and about 1 paper in 4.
- **Graph reading** is everywhere: «number of solutions of f(x) = m», limits and branches read on a curve, f(|x|) and |f| curves, u₁ to u₃ built on the curve with y = x (ST bac).
- **Stories are rare in geometry and analysis.** They appear in systems, statistics and some optimisation problems.
- **Habits by class:**
  - 1ère: «I = B*C» for a midpoint; systems «deduce» a second system in |x|, x², √x or 1/y.
  - 2ème: barycentre exercises end with sets of points ‖aMA + bMB + cMC‖ = k; images are written f⟨(AC)⟩; «sans calculer Δ» with sums like x₁³ + x₂³; u(n+1) = a·u(n) + b with an auxiliary geometric sequence, already in 2ème.
- **Exercises are reused** across years and schools, sometimes word for word, and the year a site gives a file is often wrong (only the printed date counts).
- **Bac shapes:**
  - ST: complex and analysis 9/9, space 8/9, a sequence 6/9; probability and statistics mostly in the contrôle session.
  - SI since 2022: complex first, then two or three of arithmetic, matrices, statistics and a sequence, then ln or exp analysis worth 6–7 points; statistics only in the contrôle session.
  - SE: space geometry left the bac in 2022–23, then came back in every paper of 2024–26; statistics in the contrôle sessions, often with a ln-transformed second model.

### The existing lists need reshaping, not only a 3rd exercise (A5)

The 110 written exercises (1ère, 2ème, 3ème Sc. exp) mostly have a good first exercise. The second is usually a story («voiture–antenne», «toboggan», «grande roue», clock face, bridge, ice-cream cone), and no paper has stories like these. Some topics they teach are absent from real 3ème Sc. exp papers: dichotomie, tan study, binomial formula, one-variable statistics. A5 keeps a story as the «basic» exercise where it fits, and makes the other two devoir-shaped. The per-chapter advice is in each class file («Existing 2 / 3rd» lines).

### Bac papers of the other sections

- **Sc. exp:** all 10 papers of 2022–26 found.
- **Technique:** 9 found; 2024 contrôle missing.
- **Info:** 7 found; 2024 principale, 2024 contrôle and 2025 contrôle missing.

Each paper's overview (points, chapter, one line) is in `docs/content/sources/4s-se.md`, `4s-st.md` and `4s-si.md`. The exact file links (their names carry teacher names, so they are kept out of the project) are in `~/Documents/reactnative/tteclair-sources/2026-12-06-a3/`.
