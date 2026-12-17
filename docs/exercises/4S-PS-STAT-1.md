# 4s-ps-stat-1

- Chapter: `4s-se.statistiques` (Statistiques, year 4s, sciences-experimentales)
- Subject: statistics
- Source: our own exercise, «Exercice 5 — Chiffre d'affaires d'une entreprise» of `docs/exercises/4s/4s-probabilites-statistiques/STATISTIQUES.md` (values checked by `check_statistiques.py`)
- Model in the app: none before it (the pilot of pack L, `docs/content/PACK_L_PLAN.md`)
- Stage: 0 done (the plan is the pack plan's pilot)

## Stage 0: the plan

- The exercise: the table «Année 2019 … 2024 / Rang x 1 … 6 / y (milliers de dinars) 12, 15, 17, 21, 24, 27», then questions 1) to 6) as in STATISTIQUES.md. `statement` is the sentence and the table (the table as a `math` array).
- The numbers (engine `src/engine/stats.ts`, `statQuantity` on `{ x: [1..6], y: [12, 15, 17, 21, 24, 27], groups: { G1: [1,2,3], G2: [4,5,6] } }`): mean(x) = 7/2, mean(y) = 58/3, var(x) = 35/12, var(y) = 242/9, cov = 53/6, r ≈ 0,997, a = 106/35 ≈ 3,03, b = 131/15 ≈ 8,73, fit(8) = 32,97 (rounded line), mean(y,G1) = 44/3, slope(G1,G2) = 28/9, intercept(G1,G2) = 76/9, Mayer at 7/2 = 58/3, Mayer at 8 = 100/3 ≈ 33,33; 5.b: 3,03x + 8,73 > 40 ⟺ x > 3127/303 ≈ 10,32, rank 11, year 2029. Same as the corrigé.
- The 11 questions and their cards (every args and line is checked on the board by `src/method/packL.test.ts`, «the pilot 4s-ps-stat-1»):

| id | label | template, cards | the board |
|---|---|---|---|
| st1Q1 | 1 | st_two: idea, place1, conclude | StatsDistribution: the cloud, six taps |
| st1Q2 | 2 | st_two: value (x̄), value2 (ȳ), point (G), place1 | G placed on the cloud |
| st1Q3a | 3.a | st_two: idea, value (V(x)), value2 (cov), approx3 (r, calculator), conclude | |
| st1Q3b | 3.b | st_two: idea, approx (r), conclude; fact `strong` | |
| st1Q4 | 4 | st_two: value (a), approx, value2 (b), approx2, line (D) | |
| st1Q4b | 4 (suite) | st_two: idea, place1 (D by two taps), conclude | cloud and G shown |
| st1Q5a | 5.a | st_two: idea, value (fit(8), slip year 2026), conclude | |
| st1Q5b | 5.b | fn_equiv: rewrite, solve, conclude (rank 11, year 2029) | |
| st1Q6a | 6.a | st_two: idea, value (ȳ of G₁), value2 (slope), line ((G₁G₂)) | |
| st1Q6b | 6.b | st_two (Mayer fit): idea, value (28/9 × 3,5 + 76/9 = 58/3), conclude; fact `on_line` | |
| st1Q6c | 6.c | st_two (Mayer fit): idea, value (100/3), approx (33,33), conclude | |

- New for the app: pack L (engine.stats, tpl.stats_two, comp.StatsDistribution, the subject `statistics`): approved with the pack plan.
- The owner's answer: 2026-12-17, «OK, A and defaults» (the pack L plan, its version A and every default; this exercise is its pilot).

## Decisions

- The grid of the drawings: x from 0 to 8 by 0,5, y from 8 to 34 by 1 (the paper's 1 cm for 2 thousand dinars does not fit a phone; every point and G fall on or within half a square of a crossing).
- 3.a: r is a calculator value (default 4 of the pack plan); V(x) and cov are worked by hand because 4 uses them.

## Open questions

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
