# 3s-se-limites-continuite-ex1

- Chapter: `3s-se.limites-et-continuite` (Limites et continuité, year 3s, sciences-experimentales)
- Subject: analysis
- Source: our own exercise, `docs/exercises/3se/T1_CH03_LIMITES_ET_CONTINUITE.md`, «Exercice 1 — Calcul de limites, limite à droite et à gauche, prolongement par continuité» (values checked by `docs/exercises/3se/check_t1_ch03.py`, 5,596 checks passed on 2026-11-29).
- Model in the app: `4s-m-ln-ex1` (limit lines), `bac2022c-ex4` (picks with «Ma copie»)
- Question id prefix: `lc1`
- Stage: 4 «Ready» and stage 5 simulator pass done (2026-11-29); full `npm run check` run by the coordinator

## Stage 0: the plan

### The exercise, as printed

**Partie A**

1. Calculer les limites suivantes, en justifiant.
   a) lim(x→2) (x³ − 8)/(x² − 4)  b) lim(x→1) (√(x + 3) − 2)/(x − 1)
   c) lim(x→3) √((x² − 9)/(x − 3))  d) lim(x→−1) (x² + 3x + 2)/(|x| − 1)
2. Soit h la fonction définie sur ℝ \ {0} par h(x) = (2x² + |x|)/x.
   a) Écrire h(x) sans valeur absolue pour x > 0, puis pour x < 0.
   b) Calculer lim(x→0⁺) h(x) et lim(x→0⁻) h(x).
   c) La fonction h admet-elle une limite en 0 ? Est-elle prolongeable par continuité en 0 ?

**Partie B** Soit f la fonction définie par f(x) = (x² − 3x + 2)/(√x − 1).

1. Déterminer l'ensemble de définition D_f de f.
2. Montrer que pour tout x de D_f : f(x) = (x − 2)(√x + 1).
3. En déduire lim(x→1) f(x).
4. Montrer que f est prolongeable par continuité en 1 et définir son prolongement F.
5. Montrer que F est continue sur [0, +∞[.

### The questions (12 in the app), the numbers from the engine, the steps

Every value below is the engine's: `limitOf` (src/engine/limit.ts) on the expression, and the graph built by its template (it throws on a wrong value). Printed by a script on 2026-11-29; all match the source's correction.

| id | label | template | engine | steps (plan cards) |
|---|---|---|---|---|
| lc1A1a | 1.a | `fn_limit_lines` expr `(x^3-8)/(x^2-4)`, at 2, goals `(x^2+2x+4)/(x+2)` | form 0/0; limit 3 (rules on the goal: exact 3) | rewrite (line: factorise by x − 2, simplify, inside lim), limit (line), interpret (pick: the curve comes to (2 ; 3) with a hole) |
| lc1A1b | 1.b | expr `(sqrt(x+3)-2)/(x-1)`, at 1, goals `1/(sqrt(x+3)+2)` | 0/0; 1/4 | rewrite (line: quantité conjuguée), limit (line), interpret (pick) |
| lc1A1c | 1.c | expr `sqrt((x^2-9)/(x-3))`, at 3, goals `sqrt(x+3)` | 0/0 inside; √6 ≈ 2.449 | rewrite (line: simplify under the root), limit (line, √6), interpret (pick) |
| lc1A1d | 1.d | expr `(x^2+3x+2)/(abs(x)-1)`, at −1, goals `-(x+2)` | 0/0; −1 | rewrite (line: near −1, \|x\| = −x, factorise), limit (line), interpret (pick) |
| lc1A2r | 2.a–b | expr `(2x^2+abs(x))/x`, name h, at 0 right, goals `2x+1` | right 1 | rewrite (line: x > 0, \|x\| = x, h(x) = 2x + 1 inside lim), limit, interpret (pick: open end at (0 ; 1)) |
| lc1A2l | 2.a–b | same h, at 0 left, goals `2x-1` | left −1 | the same on x < 0 |
| lc1A2c | 2.c | `fn_sketch` expr h (three picks) | two-sided limit at 0: none (engine `kind: none`) | compare the two limits, «pas de limite en 0», «pas prolongeable» |
| lc1B1 | B.1 | `fn_equiv` start `sqrt(x)-1=0` on [0, +∞[, goals `x=1` | same truth set | conditions (pick: x ≥ 0 and √x − 1 ≠ 0), solve (line chain ⇔), conclude (pick: D_f = [0, 1[ ∪ ]1, +∞[) |
| lc1B2 | B.2 | `fn_rewrite` ref f, target `(x-2)(sqrt(x)+1)`, exclude 1 | identity holds | idea (pick: the two factorisations), rewrite (line, calculation first: «Montrer que»), conclude (pick) |
| lc1B3 | B.3 | `fn_limit_lines` expr f, at 1, goals `(x-2)(sqrt(x)+1)` | 0/0; −2 | rewrite (line: use B.2), limit (line), interpret (pick) |
| lc1B4 | B.4 | `fn_sketch` expr `(x-2)(sqrt(x)+1)` (three picks) | — (uses B.3: −2) | the finite limit at 1, «prolongeable», the definition of F (with «Ma copie») |
| lc1B5 | B.5 | `fn_sketch` expr `(x-2)(sqrt(x)+1)` (three picks) | — | the pieces are continuous, F = (x − 2)(√x + 1) on [0, +∞[, conclusion |

Values in `values` (shown with `\val{}`): `g2` = (2² + 2·2 + 4)/(2 + 2) = 3, `u1` = 1/(√4 + 2) = 1/4, `w1` = −(−1 + 2) = −1, `hr` = 2·0 + 1 = 1, `hl` = 2·0 − 1 = −1, `phi1` = (1 − 2)(√1 + 1) = −2 (all `fnAt`).

### For each question: the fact that decides, the picture, the split

- A1a–A1d, B3: the fact is «x = a gives 0/0: a common factor (x − a) hides in the numerator and the denominator». Level 1 names it with the math. Picture (level 2 `figure`): `FunctionPlot` of the simplified function with `vline`/`hline` markers at the point: the curve goes through the point the limit names. Split: rewrite line first (no value), then the limit line.
- A1d, A2r, A2l: the fact is «near −1 (or for x < 0), |x| = −x». Picture: `FunctionPlot` of |x|.
- A2c: the fact is «a limit exists only when the right and left limits are equal». Picture: `FunctionPlot` of h on [−2, 2] (two half-lines, a jump at 0).
- B1: the fact is «√x needs x ≥ 0, and a denominator is never 0».
- B4, B5: the fact is «prolongeable = a finite limit at a point where f is not defined». Picture: `FunctionPlot` of (x − 2)(√x + 1) with markers at (1 ; −2).

### What is new for the app

Nothing: every question uses a template already in the app (`fn_limit_lines`, `fn_equiv`, `fn_rewrite`, `fn_sketch` with only picks as in `4s-m-ln-ex1` B.5), every picture `FunctionPlot`.

### The owner's answer

parallel batch: nothing new, defaults used (2026-11-29). Decisions taken by default, for the owner to judge:

1. **2.a and 2.b are joined, one side per question** (lc1A2r for x > 0, lc1A2l for x < 0): the rewrite step of each limit is exactly 2.a for that side (transform first, then read, rule 7). Writing 2.a alone would need two more questions that only copy the rewrite. Default: keep them joined.
2. **Partie A, question 1 has no function**, but the board pins a part's first math line. Default: the paper's Partie A opening is the sentence «Calculer les limites suivantes, en justifiant.», with the four limits as one `math` block; each question also pins its own limit as its goal while he writes.
3. **Questions 2.c, B.4 and B.5 are picks only** (no line to write): they are reasoning sentences, written on the copy with «Ma copie».

## Decisions

- **Skills: only ids already in `src/content/skillMap.json`** (the warm-up checks it; the map is shared, so no new skill was added). The map has no skill for a limit at a point, one-sided limits, continuity or the domain. Used instead: `forme-indeterminee`, `algebraic-fractions`, `limit-at-infinity` (the board's generic limit skill), `writing-domain-check` (B.1), `writing-conclusion` (2.c, B.4, B.5). For the owner: add `limit-at-point`, `one-sided-limit`, `continuity-extension`, `domain-of-definition` (year 3s) once, for every 3ème analysis exercise. Default: keep the closest existing ones until then.
- The generator of the content (Python, scratchpad) is not kept in the repo; later edits go straight into the JSON files.
- Its own help test: `src/content/help/3s-se-limites-continuite-ex1.test.ts` reads the JSON only (no catalog), so it runs before registration (4 tests, pass).

## Tutor notes (stage 4, for `TUTOR_NOTES['3s-se-limites-continuite-ex1']`, `hybridOnly: true`)

- **lc1A1a** (1.a, lim x→2 of (x³ − 8)/(x² − 4) = 3): 0/0 at 2, so x − 2 divides both; x³ − 8 = (x − 2)(x² + 2x + 4), x² − 4 = (x − 2)(x + 2); simplify inside the limit, then substitute. Common slips: 0/0 read as 0, x³ − 8 = (x − 2)(x² + 4). Picture: `FunctionPlot` of (x² + 2x + 4)/(x + 2) on [0, 4] with `vline` x = 2 and `hline` y = 3 (the curve runs into the empty point (2 ; 3)).
- **lc1A1b** (1.b, (√(x + 3) − 2)/(x − 1) at 1 = 1/4): multiply top and bottom by the conjugate √(x + 3) + 2; the top becomes x − 1 and cancels. Slip: conjugate with the same sign. Picture: `FunctionPlot` of 1/(√(x + 3) + 2) on [−2, 4], markers x = 1 and y = 0.25.
- **lc1A1c** (1.c, √((x² − 9)/(x − 3)) at 3 = √6): simplify under the root to x + 3 (positive near 3), the root stays to the end. Slip: answer 6 (root dropped). Picture: `FunctionPlot` of √(x + 3) on [1, 5], markers x = 3, y ≈ 2.449.
- **lc1A1d** (1.d, (x² + 3x + 2)/(|x| − 1) at −1 = −1): near −1, x < 0 so |x| = −x and |x| − 1 = −(x + 1); x² + 3x + 2 = (x + 1)(x + 2); the limit is −(x + 2) at −1. Slips: |x| = x (gives 0), lost minus (gives 1). Picture: `FunctionPlot` of |x| on [−3, 3] (the left branch is −x), then of −(x + 2) with markers x = −1, y = −1.
- **lc1A2r / lc1A2l** (2.a–b, h(x) = (2x² + |x|)/x): for x > 0, h(x) = 2x + 1, limit 1 at 0⁺; for x < 0, h(x) = 2x − 1, limit −1 at 0⁻. Slip: the two sides swapped. Picture: `FunctionPlot` of h on [−2, 2] with `hline` y = 1 and y = −1 (two half-lines and a jump at 0).
- **lc1A2c** (2.c, picks): the right and left limits differ (1 ≠ −1), so no limit at 0, so h is not prolongeable par continuité (a prolongement needs a finite limit). Slips: one side is enough, the mean of the two, 1 and −1 «equal up to the sign». Picture: the same `FunctionPlot` of h with both `hline`s: one point cannot close the jump.
- **lc1B1** (B.1, D_f): √x needs x ≥ 0 and √x − 1 ≠ 0; solve √x − 1 = 0 ⇔ √x = 1 ⇔ x = 1; D_f = [0, 1[ ∪ ]1, +∞[. Slips: the root condition forgotten (ℝ \ {1}), the denominator forgotten ([0, +∞[). Picture: `FunctionPlot` of √x on [0, 4] (nothing left of 0).
- **lc1B2** (B.2, f(x) = (x − 2)(√x + 1) on D_f): x² − 3x + 2 = (x − 1)(x − 2) and x − 1 = (√x − 1)(√x + 1) for x ≥ 0; simplify by √x − 1 ≠ 0 on D_f. «Montrer que»: the calculation must come before the given form. Slips: x − 1 = (√x − 1)², simplifying at x = 1. No picture needed; if asked, `FunctionPlot` of (x − 2)(√x + 1) on [0, 3].
- **lc1B3** (B.3, lim x→1 f(x) = −2): use B.2 inside the limit, then substitute 1: (1 − 2)(1 + 1). Picture: `FunctionPlot` of (x − 2)(√x + 1) on [0, 3] with markers x = 1 and y = −2 (empty point (1 ; −2) on the curve of f).
- **lc1B4** (B.4, picks): 1 ∉ D_f and the limit at 1 is finite (−2), so f is prolongeable par continuité at 1; F(x) = f(x) on D_f, F(1) = −2 (so F(x) = (x − 2)(√x + 1) for x ≥ 0). Slips: F(1) = 0, F without its value at 1, «not defined so no limit». Picture: the same `FunctionPlot` with markers x = 1, y = −2: the point is now on the curve of F.
- **lc1B5** (B.5, picks): √x is continuous on [0, +∞[ (right-continuous at 0), x − 2 is affine; F = (x − 2)(√x + 1) on all of [0, +∞[ (also at 1), a product of continuous functions, so continuous. Slips: √x not continuous at 0, continuity at 1 only. Picture: `FunctionPlot` of (x − 2)(√x + 1) on [0, 3]: drawn without lifting the pencil, starting at (0 ; −2).

## Open questions

- **Pinned line on 1.c and 1.d** (shared code, `HybridLessonScreen.tsx` `definition`): the board pins the part's FIRST math line, so on 1.c and 1.d it shows the a) b) row, not their own limit. Proposed shared fix: when a question's wording has its own math line, pin that instead of the part's opening. Default until then: the two-row opening (a)+b), c)+d)).

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
