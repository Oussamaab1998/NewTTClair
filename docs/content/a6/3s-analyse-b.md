# A6 Job 1: re-solve of unit `3s-analyse-b` (3ème dérivée, étude de fonctions, fonctions trigonométriques, suites)

Index: `docs/exercises/index/3s-analyse-b.json` (24 entries). Skipped (`source` = `app:`): `3sab-fd-1`, `3sab-etu-1`, `3sab-trf-1`. Re-solved: 21 exercises (`own`), each statement first, the corrigé only afterwards. Exact values re-computed in Python with fractions (all sequence terms, closed forms, thresholds N, sums, solution counts of every `f(x) = m` discussion): all agree with the corrigés.

## Counts

| Kind | Count |
|---|---|
| WRONG | 0 |
| GAP | 1 |
| TOOL | 4 (3 real, 1 low: already disclosed in a file header) |
| STATEMENT | 1 (minor) |
| LEVEL | 3 (all borderline, low confidence) |

Exercises with «nothing found»: 13 of 21.

The three that matter most:
1. `3sab-trf-2` Q3 is tagged ST `fonctions-circulaires` but solves cos(2x + π/3) = −1/2, which is the content of ST `equations-trigonometriques`, a later chapter in the ST order.
2. Two exercises shared with SI contain a «curve built from another» question (`3sab-etu-3` Q6, f(|x|); `3sab-stsi-f-4` Q6, |f|). SHARING.md (T6) and the SI reading notes put that in M/SE/ST only, not SI.
3. No WRONG anywhere: every value, sign, table, set and count in the 21 corrigés is right. The only real gap is `3sab-sui-3` Q4a (the identity 1 − cos 2a = 2 sin² a is quoted as «découle de» a formula the statement does not give).

---

## 3sab-fd-2 — Optimisation : porte sous une arche

nothing found

(Checked: S = 24x − 2x³, p = −2x² + 4x + 24; S max 32 at x = 2 (4 m × 8 m); p max 26 at x = 1 (2 m × 11 m); the two doors differ; p(2) = 24.)

## 3sab-fd-3 — (x² + 3)/(x − 1) : dérivée, tableau, tangentes parallèles

nothing found

(Checked: limits, f' = (x − 3)(x + 1)/(x − 1)², local max −2 at −1, local min 6 at 3, T: y = −3x − 3, B(2, 7), T': y = −3x + 13, horizontal tangents at (−1, −2) and (3, 6), (x − 3)² ≥ 0. Fine for ST and SI.)

## 3sab-fd-4 — Une courbe et la courbe de sa dérivée

nothing found

(Checked: C₁ = f because f' must vanish where f has a horizontal tangent; a = 4, b = −3; table 0 ↘ −4 ↗ 1 ↘ 0; f − 1 and f + 4 identities; T: y = 4x − 3, relative position changes sign at 3/4 with contact at 0; discussion in m: 0, 1, 2, 1, 2, 1, 0 solutions as in the corrigé.)

## 3sab-etu-2 — Longueur d'une tangente : √(x² + 2x − 8)

nothing found

(Checked: MT² = ΩM² − 9; D_f; axis x = −1; vertical half-tangents at 2 and −4 (right-hand quotient √((x + 4)/(x − 2)) → +∞); f' = (x + 1)/√(…); asymptotes y = x + 1 and y = −x − 1, C below both; value table of Q6; MT = 4 for x = 4 and x = −6, ΩM = 5.)

## 3sab-etu-3 — Cubique x³ + 3x² − 1 : centre, tangente en I, discussion, f(|x|)

TOOL: Q6 (g(x) = f(|x|), «expliquer comment construire 𝒞'»). The slots tag SI `etude-fonctions-polynomes`. SHARING.md T6 gives «a curve drawn from another» to M/SE/ST only, and the SI reading notes (`docs/content/sources/3s-si.md`, EP and ER) list no f(|x|) or |f| question. Q1 to Q5 are fine for SI. Fix: keep Q6 for M/SE/ST only (mark it as an extra), or leave SI out of the slots for this exercise.

(Checked: limits, f' = 3x(x + 2), values 3 and −1, centre I(−1, 1), T: y = −3x − 2 with f − T = (x + 1)³, identities of Q4a, counts 1, 2, 3, 2, 1, g(x) = 0 has exactly 2 solutions ±γ.)

## 3sab-etu-4 — QCM et fonction homographique

nothing found

(Checked: A1 b), A2 b) (the centre is (1, 0): h(x) = (x − 1)³ − 3(x − 1)), A3 b); f = 2 + 1/(x + 1), asymptotes y = 2 and x = −1, f' < 0 on each interval but f is not decreasing on D_f (the corrigé says so), centre I(−1, 2), points (0, 3) and (−3/2, 0).)

## 3sab-trf-2 — 2 cos(2x + π/3) + 1 : période, axe, zéros

TOOL: Q3 (a) and the sign study 3 b) that depends on it). For ST the slot is `fonctions-circulaires`, but solving cos(2x + π/3) = −1/2 (the corrigé uses cos u = cos α ⟺ u = ±α + 2kπ) is the content of ST `equations-trigonometriques`, which comes later in the ST order (`src/content/curriculumMap.json`: fonctions-circulaires 6th, equations-trigonometriques 13th). The header justifies the ST tag with «le programme de ST contient les équations cos(ax + b) = c», which is true but in the later chapter. The ST reading notes (FC) show no equation solving in that chapter. Fix: Q3 for M/SE only, or tag ST only after `equations-trigonometriques`; Q1, Q2, Q4 are fine for ST.

TOOL (low): the same Q3 for M and SE needs the double-angle and equation tools of tome 2 chapter 3 (`trigonometrie`), which come after `fonctions-trigonometriques` in the 3s-m and 3s-se order. The header discloses this («Outils autorisés : … chapitre 3 (Trigonométrie) du tome 2»), so it is a lesson-order point for the app, not a mistake in the file.

(Checked: period π, axis x = π/3 (also x = −π/6), f' = −4 sin(2x + π/3), table 2 ↘ −1 ↗ 3 ↘ 2, horizontal tangents (π/3, −1) and (5π/6, 3), zeros π/6 and π/2 in [0, π], signs as in the corrigé.)

## 3sab-trf-3 — Périodes, parité et étude de 3 sin 2x

nothing found

(Checked: periods 2π/3, π, 4; g odd, period π; g' = 6 cos 2x, table 0 ↗ 3 ↘ 0 on [0, π/2]; T: y = 6x.)

## 3sab-trf-4 — Étude de sin² x + cos x

LEVEL: marked `hard`, but this is the standard devoir exercise of the chapter. The Maths reading notes (`docs/content/sources/3s-m.md`, trf) list «f = 1 − cos 2x + 2 cos x: périodique, paire, restreindre à [0, π], f' = 2 sin x (2 cos x − 1), tableau, courbe sur [−π, 3π]» in 5 of 6 papers, and that is exactly Q1, Q2, Q5b here. The additions (limits as a nombre dérivé, discussion of f(x) = m) are routine. Compare `3sab-trf-1` (devoir), which is no easier. Low confidence: if `hard` means «the last exercise of the chapter», it can stay.

(Checked: f' = sin x (2 cos x − 1), f(0) = 1, f(π/3) = 5/4, f(π) = −1; f − 1 = cos x (1 − cos x); limits f'(0) = 0 and f'(π/2) = −1; counts for f(x) = m on [0, π]: 0, 1, 2 (m = 1: x = 0 and π/2), 2, 1, 0 as in the corrigé.)

## 3sab-sui-1 — uₙ = (3n + 1)/(n + 2) ; suite homographique bornée, suite auxiliaire

nothing found

(Checked: u₀…u₁₀, uₙ = 3 − 5/(n + 2), smallest n with uₙ > 2.99 is 499 (u₄₉₈ = 2.99 exactly); v₁, v₂, v₃ = 2/3, 14/11, 78/47; récurrence 0 ≤ vₙ < 2; vₙ₊₁ − vₙ = (2 − vₙ)(vₙ + 1)/(vₙ + 3); wₙ geometric of ratio 2/5, w₀ = −2, vₙ = 2(1 − (2/5)ⁿ)/(1 + 2(2/5)ⁿ), checked for n = 0 to 4.)

## 3sab-sui-2 — uₙ₊₁ = uₙ + 2n + 3

LEVEL: marked `basic`. It has a conjecture with a full proof by récurrence, an auxiliary arithmetic sequence and a sum computed two ways: in the ST reading notes (SU) a récurrence proof is a devoir-level task (basic there is a one-line QCM or data of an arithmetic sequence). I would call it `devoir`. Low confidence.

(Checked: u₁, u₂, u₃ = 4, 9, 16; uₙ = (n + 1)²; vₙ = 2n + 3, ratio 2 and v₀ = 3; smallest n with uₙ > 2026 is 45, since 45² = 2025.)

## 3sab-sui-3 — uₙ₊₁ = √(2 + uₙ) = 2 cos(π/2ⁿ⁺¹)

GAP: Q4a. The corrigé writes «1 − cos 2a = 2 sin² a (qui découle de cos 2a = 1 − 2 sin² a)». The statement recalls only cos 2a = 2 cos² a − 1, so «cos 2a = 1 − 2 sin² a» is used as if known. A teacher would ask for the one line cos 2a = 2cos² a − 1 = 2(1 − sin² a) − 1 = 1 − 2 sin² a. Fix: add that line to the corrigé, or recall both forms in the statement.

(Checked: u₁ = √2, u₂ = √(2 + √2); 0 ≤ uₙ < 2; uₙ₊₁² − uₙ² = (2 − uₙ)(1 + uₙ); uₙ = 2 cos(π/2ⁿ⁺¹) for n up to 11 numerically; cos(π/8) = √(2 + √2)/2, cos(π/16) = √(2 + √(2 + √2))/2.)

## 3sab-lsu-1 — Techniques de calcul de limites de suites

LEVEL: marked `basic`, but Q4 is the whole affine-recurrence study (x₀ = 5, xₙ₊₁ = −0.5xₙ + 3: not monotone, α = 2, geometric yₙ, limit, threshold N = 12) and it duplicates the skeleton of `3sab-lsu-3` (devoir: u₀ = 1, uₙ₊₁ = uₙ/2 + 3, same chain, same type of threshold question). With Q1 to Q3 the sheet has about 15 sub-questions. A student doing both meets the same exercise twice. Fix: drop Q4 here (basic = Q1 to Q3), or keep it and accept the overlap. Low confidence on the level itself; the overlap is certain.

(Checked: limits 2, 3/2, 3 (|wₙ − 3| ≤ 5/(n + 1)), −∞, 1/2; x₁, x₂, x₃ = 1/2, 11/4, 13/8; xₙ = 2 + 3(−1/2)ⁿ; N = 12 by exact computation.)

## 3sab-lsu-2 — Inégalité de contraction et lim Sₙ/n

STATEMENT: Q2 e) asks «un entier N» with |uₙ − 2| < 10⁻⁴ for n ≥ N; the corrigé gives N = 9 (from (1/3)ⁿ < 10⁻⁴). That is correct, but the smallest N that really works is 7 (exact computation: |u₇ − 2| < 10⁻⁴ ≤ |u₆ − 2|). Any N ≥ 7 is a correct answer. If the app checks this question, it must accept every N ≥ 7, not only 9. Minor.

(Checked: u₁ = 7/3, u₂ = 25/13, f decreasing and f([1, 3]) = [9/5, 7/3]; not monotone; uₙ₊₁ − 2 = −(uₙ − 2)/(uₙ + 2); |uₙ − 2| ≤ (1/3)ⁿ for n = 0 to 15; |Sₙ − 2n| < 3/2; lim Sₙ/n = 2.)

## 3sab-lsu-3 — Suite affine, suite géométrique auxiliaire, limites et deux sommes

nothing found

(Checked: u₁, u₂ = 7/2, 19/4; vₙ = −5(1/2)ⁿ, uₙ = 6 − 5(1/2)ⁿ; uₙ₊₁ − uₙ = 5(1/2)ⁿ⁺¹; Sₙ = −10(1 − (1/2)ⁿ⁺¹), S'ₙ = 6n − 4 + 10(1/2)ⁿ⁺¹ checked for n = 0 to 29; smallest n with uₙ > 5.99 is 9. Fine for ST and SI: no récurrence and no study of functions.)

## 3sab-stsi-f-1 — QCM sur les dérivées et étude de 2x³ − 3x² − 12x + 1

nothing found

(Checked: answers b, a, b, a; f' = 6(x − 2)(x + 1), max 8 at −1, min −19 at 2, T: y = −12x + 1.)

## 3sab-stsi-f-2 — Fonction par morceaux : demi-tangentes, approximation affine

nothing found

(Checked: continuity at 0; f'g(0) = −1, f'd(0) = 1/2, half-tangents y = −x + 1 and y = x/2 + 1; table +∞ ↘ 1 ↗ +∞; tangent at 3: y = x/4 + 5/4; √4.04 ≈ 2.01 against 2.009975; the limit is f'(3) = 1/4. The approximation affine is ST-only and the slot is ST only: correct.)

## 3sab-stsi-f-3 — Cubique ax³ + bx + c définie par des conditions

nothing found

(Checked: system gives a = 1, b = −3, c = 2; f' = 3(x − 1)(x + 1); f'' = 6x, I(0, 2); T: y = −3x + 2 with f − T = x³; identities of Q4a; counts 1, 2, 3, 2, 1 for m < 0, = 0, in ]0, 4[, = 4, > 4.)

## 3sab-stsi-f-4 — x + a + b/(x − 2) : paramètres, asymptotes, centre, courbe de |f|

TOOL: Q6 (g = |f|, «construire 𝒞'»). The slots tag SI `etude-fonctions-rationnelles`; SHARING.md T6 and the SI notes (ER) have no |f| question for SI. The reading notes give it to ST (EF: «|f| or a curve built from another», 3 of 10). Q1 to Q5 are fine for SI. Fix: Q6 for ST only (mark it as an extra), or drop it from the SI share.

(Checked: b = 4, a = 1; f = (x² − x + 2)/(x − 2); limits −∞, +∞, −∞, +∞; asymptotes y = x + 1 and x = 2; f' = x(x − 4)/(x − 2)²; local max −1 at 0, local min 7 at 4; centre I(2, 3); counts for f(x) = m: 2, 1, 0, 1, 2; x² − x + 2 > 0 so f has the sign of x − 2. The oblique asymptote is «déduite» from a given decomposition, as the ST rule asks.)

## 3sab-stsi-s-1 — Vrai/faux, suite arithmétique et suite géométrique

nothing found

(Checked: faux, vrai, vrai; U₀ = 2, U₂₀ = −58, Uₙ = 2 − 3n, n = 30, S = −1333; Wₙ = 2·3ⁿ, W₅ = 486, sum 728.)

## 3sab-stsi-s-2 — Suite homographique et suite auxiliaire géométrique (sans récurrence)

nothing found

(Checked: u₁, u₂, u₃ = 1, 5/3, 21/11; vₙ geometric of ratio 1/4, v₀ = −2; uₙ = (2 − 2(1/4)ⁿ)/(1 + 2(1/4)ⁿ) = 2 − 6(1/4)ⁿ/(1 + 2(1/4)ⁿ) = −1 + 3/(1 + 2(1/4)ⁿ) for n = 0 to 30; increasing; lim 2; Sₙ → −8/3. The admitted «uₙ ≥ 0» is true. No récurrence, no study of functions: right for SI's first chapter.)

---

## Notes for the coordinator (not findings)

- Method: each statement was solved by hand before the corrigé was read; every numeric claim was then re-computed with exact fractions (sequences) or a dense numeric scan (solution counts of f(x) = m), `python3 -I`, scripts in the scratch folder only.
- The tool-order checks used `src/content/curriculumMap.json` (chapter order per track). ST: fonctions-circulaires (6th) comes before angles-orientes, formules-trigonometriques, equations-trigonometriques (11th to 13th). SI: suites-reelles is the first chapter, so the SI-tagged suites exercises must avoid functions and récurrence: they do.
