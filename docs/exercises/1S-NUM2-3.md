# 1s-num2-3

- Chapter: `1s.activites-numeriques-ii` (Activités numériques II, year 1s)
- Subject: analysis (algebra: radicals, order, inequalities)
- Source: our own exercise, «Exercice 3» of `docs/exercises/1s/CH10_ACTIVITES_NUMERIQUES_II.md` (values checked by `check_ch10.py`)
- Model in the app: `4s-limites-ex2` (picks, lines and proof chains), `1s-equations-ex2` (a 1ère exercise)
- Stage: 4, in the app (registered 2026-12-11). Pack G0 pilot (`docs/content/PACK_G_PLAN.md`), built under the owner's order of 2026-12-11.
- Generator (outside the repo): the shared notes folder, `g0-num23/` (`./run.sh <stage>`).

## Séries and devoirs read first (chapter Activités numériques II, 1ère)

Read 2026-12-11, summaries only, no text copied. Each line: site, kind, year, what the chapter part asks.

devoir.tn, «Devoirs de contrôle n°2» of 1ère (https://www.devoir.tn/secondaire/1-ère-année/Mathématiques/Devoirs/Devoirs-de-contrôle-n°2.html, about 110 files, 14 opened):

1. contrôle n°2 with correction, 2015-2016: two radical expressions reduced to √5 + 2 and √5 − 2, proved inverses, then their inverses and squares; then Thalès.
2. contrôle n°2, lycée pilote, 2015-2016: |x + a| < r as an interval, √0,999 against 0,999, rounding; (1 − √5)² used to simplify a quotient.
3. contrôle n°2, 2017-2018: sums of radicals reduced to k√3 and k√2 and compared; an area (p − q√r)(p + q√r); an interval, then encadrements of x + 1 and x².
4. contrôle n°2, 2019-2020: powers of 10; a and b reduced to 5 ∓ 2√6, proved inverses, then 1/a² + …; three reals ordered.
5. contrôle n°2, lycée pilote, 2021-2022: the sign of 3√2 − 4 by comparing 3√2 and 4; a rationalised denominator; |x − 2| < 4; bounds of a sum of 1/(n + k).
6. contrôle n°2, 2016-2017: true or false on √(a² + b²) and |a| + |b|; squares of 1 + √5 and 1 − √3; encadrements of 3x − 2, −2x + 3 and x/(x + 2).
7. contrôle n°2, 2014-2015: √4 + √9; 1 ≤ 2x − 3 ≤ 7 as an interval; encadrements of −2a + 1 and a²; no radical in a denominator.
8. contrôle n°2, 2015-2016: √(a²) = a when a < 0; 0,9 against 0,9²; the inverse of 2 − √3; a nested root and a radical sum proved inverses.
9. contrôle n°2, 2018-2019: ordering powers of ten and fractions with roots; a telescoping sum of 1/(√(k + 1) + √k); A = 8 + 3√7 and B = 8 − 3√7: sign, inverses, 1/A + 1/B and A²⁰¹⁸B²⁰¹⁸.
10. contrôle n°2, 2012-2013 (a scan): the inverse of √3 − √2, scientific notation, the golden ratio by default and by excess, φ = 1 + 1/φ.

devoir.tn, «Séries» of 1ère:

11. «Activité numérique 2»: mostly chapter I (sets, primes, scientific notation); a few chapter II items (a√7, products with √5).
12. «Activités numériques, algébriques et géométriques» 1: pairs proved opposite or inverse (√2 ± 1, √5 ± 2, 3 ± 2√2), 1/(√(n + 1) + √n) = √(n + 1) − √n and its telescoping use. The closest match.
13. the same series, 2: an inequality on positive reals using a/b + b/a; nested radicals as one radical.

sigmaths.net (1ère):

14. «Devoir de contrôle n°2», 2016, two versions (doc_id 365, 366): radical expressions to forms like 2√3 − 4, the sign by comparing squares, an order on a² and b², one number the inverse of another. Close: doc_id 375 (2018), 86 (2010).
15. «Devoir de contrôle n°2», 2017-2018, three class versions (doc_id 295 to 297), and «DC2 2019/20» (doc_id 411): encadrements of x + 3, 1/(x + 3) and a rational expression; (√5 − 3)² for an integer; A = 5 + 2√6 and B = 5 − 2√6, inverses, (√3 ± √2)².

tadris.tn now opens an online-lessons app, with no séries or devoirs; tadris.com did not answer.

What the papers share: p + q√r and p − q√r proved inverses (items 1, 4, 8, 9, 12, 15: our question 1); an encadrement by squares then by inverses (items 3, 6, 15: our question 2); a/b + b/a ≥ 2 on positive reals (item 13: our question 3). The exercise keeps these shapes with its own numbers and words.

## Stage 0: the plan

The exercise, as printed (our own):

> On pose a = √5 + 2 et b = √5 − 2.
> 1. a) Montrer que ab = 1. b) En déduire A = a²⁰²⁶ × b²⁰²⁵ et B = a⁻⁶ × b⁻⁵. c) Calculer a + b, puis a² + b² et 1/a + 1/b.
> 2. a) Montrer que 4 < a < 5, puis que 0 < b < 1/4. b) On donne 2,236 < √5 < 2,237. Donner un encadrement de b, puis de a².
> 3. Soient x et y deux réels strictement positifs. a) Montrer que x/y + y/x − 2 = (x − y)²/(xy). En déduire que x/y + y/x ≥ 2. b) Montrer que (x + y)(1/x + 1/y) = 2 + x/y + y/x. En déduire que 1/x + 1/y ≥ 4/(x + y). Pour quels réels a-t-on l'égalité ? c) Calculer a/b + b/a, et vérifier le a) pour x = a et y = b.

Built: all 8 questions (status `available`). 1.a, 2.a, 3.a, 3.b by pack G0 (2026-12-11); 1.b, 1.c, 2.b, 3.c by pack B2-line (2026-12-12, generator in the shared notes folder `b2-line/num23/`, `q_b2.py` and `help_b.py`):

- 1.b `num_power` with a and b as constants, A on card compute and B on card compute2 (`more`); the exponents are compared on a log scale, so A = (ab)²⁰²⁵ × a is read as a step.
- 1.c `num_power` with `more`: a + b, a² + b², 1/a + 1/b on cards compute, compute2, compute3.
- 2.b `num_bounds` from 2,236 < √5 < 2,237: each inequality he writes with √5 must hold for the whole given interval; the end is the paper's 17,944 < a² < 17,948 (by a² = 9 + 4√5). Squaring 4,236 < a < 4,237 gives a wider true encadrement: accepted as a step, not as the end (default, owner may want it as an end).
- 3.c `num_power`: a/b + b/a = a² + b² = 18, then a pick: 18 ≥ 2 checks 3.a.

| Question | Plan cards | What he does | Engine |
|---|---|---|---|
| 1.a | idea, compute, conclude | picks (u + v)(u − v) = u² − v²; writes (√5 + 2)(√5 − 2) = (√5)² − 2² = 5 − 4 = 1 after the printed «ab =»; picks «a and b are inverses» | `num_exact` ref (√5 + 2)(√5 − 2), target 1; slips 5 + 4, 5 − 2 |
| 2.a | idea, compare, conclude (proof) | picks «4 < 5 < 9»; writes 2 + 2 < √5 + 2 < 3 + 2; builds a 4-step proof with reason cards | `num_claim` 4 < √5 + 2 < 5 (constant a) |
| 3.a | idea, compute, conclude (proof) | picks the common denominator xy; writes the identity line; builds a 5-step proof | `letter_lines` x, y in ]0, +∞[, ref x/y + y/x − 2, goal (x − y)²/(xy), given |
| 3.b | idea, compute, conclude (proof) | picks «four products»; writes the expansion; builds a 4-step proof with the case of equality | `letter_lines`, ref (x + y)(1/x + 1/y), goal 2 + x/y + y/x, given |

The proofs (src/proof, shape `chain`), reasons from the new lower cards (`src/content/reasons/lower.json`, pack G0):

- 2.a: s1 «2 < √5 < 3» [al.racine-ordre]; s2 his line [step 1, al.ajouter-membres]; s3 «b = 1/a» [q:1.a, al.inverses-produit-un]; s4 «0 < b < 1/4» [steps 2 and 3, al.inverse-ordre].
- 3.a: s1 his line; s2 «(x − y)² ≥ 0» [al.carre-positif]; s3 «xy > 0» [the statement, al.produit-signe]; s4 the quotient ≥ 0 [steps 2 and 3, al.quotient-signe]; s5 «x/y + y/x ≥ 2» [steps 1 and 4, al.signe-difference or al.ajouter-membres].
- 3.b: s1 his line; s2 «≥ 4» [step 1, q:3.a, al.ajouter-membres]; s3 «1/x + 1/y ≥ 4/(x + y)» [step 2, al.multiplier-positif]; s4 «égalité si et seulement si x = y» [q:3.a, al.carre-nul].

New for the app: the lower reason cards (subject `algebra`) and their use in a proof's line step with reasons (2.a s2). Both are part of the owner's pack G order of 2026-12-11.

- The owner's answer: the pack G0 order of 2026-12-11 (pilot named in `docs/content/PACK_G_PLAN.md`); the four `soon` questions are an open question below.

## Decisions

- 1.a is `num_exact`, not `letter_lines` with a and b as constants: `letter_lines` needs a letter, and a dummy x would show on the keypad. The line is written after a printed «ab =» (as «B(15) =» in 1s-equations-ex2); «ab = …» typed by him is unreadable, and the hint says so.
- 2.a: the board line is 4 < a < 5 only; b is done in the proof (s3, s4), because `num_claim` finishes on one chain.
- Help pictures are `FunctionPlot` models (√x, 1/x, (x − 7)(x + 7), (x − 12)², x², 12/x). `PointPlacer` is lesson-only for the AI for now.

## Tutor notes

In `src/ai/packs/notes.ts` (`TUTOR_NOTES['1s-num2-3']`), one per built question, each naming its `FunctionPlot` model.

## Open questions

1. «Pourquoi ?» shows the French `short` of a lower card; its derja `say` is stored but not shown yet. Default: show it with the French in a later UI pass.
2. Subject `algebra` for the lower cards: «Autre raison…» in these proofs lists only the 19 lower cards, not the 229 bac cards. Default: keep it.
3. The four `soon` questions. Done 2026-12-12 (pack B2-line), see above.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
