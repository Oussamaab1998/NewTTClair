# 4s-variables-ex2

- Chapter: `4s-se.variables-aleatoires` (Variables aléatoires, year 4s, sciences-experimentales)
- Also for: `4s-m.probabilites`, `4s-st.variables-aleatoires`, `4s-si.variables-aleatoires` (D128 sharing: a shared exercise, no `"section"` line)
- Subject: probability
- Source: our own exercise, `4s-ps-va-2` in `docs/exercises/4s/4s-probabilites-statistiques/VARIABLES_ALEATOIRES.md` (Exercice 4, «Composants électroniques : loi binomiale et loi exponentielle»), checked by `check_variables_aleatoires.py`.
- Model in the app: `4s-probabilites-ex2` (pack M pilot), `bac2022c-sc-ex2` (binomial_term, binomial_moments), `3s-probabilites-ex3` (binomial_extreme), `1s-equations-ex2` (num_exact).
- Batch D2, round 1. Question-id prefix: `va2`.
- Stage: 3 done (2026-12-10): `npm run check:exercise -- 4s-variables-ex2 --stage 3 --fast` passes. Ten app questions (A.1 folded into A.2.a), no «Bientôt». Not registered (waits for the coordinator).

## Stage 0: the plan

### The exercise, as printed

Une usine fabrique des composants électroniques. La probabilité qu'un composant pris au hasard soit défectueux est 0,05.

**Partie A.** On prélève au hasard 10 composants dans la production. La production est assez grande pour assimiler ce prélèvement à 10 tirages indépendants avec remise. On note X le nombre de composants défectueux parmi les 10.
1) Justifier que X suit une loi binomiale et préciser ses paramètres.
2) Calculer, à 10⁻³ près : a) la probabilité qu'aucun composant ne soit défectueux ; b) la probabilité qu'au moins un composant soit défectueux ; c) p(X = 2).
3) Calculer E(X) et V(X).
4) On prélève maintenant n composants (n ≥ 1) dans les mêmes conditions. Déterminer le plus petit entier n pour lequel la probabilité d'avoir au moins un composant défectueux est supérieure ou égale à 0,95.

**Partie B.** La durée de vie, en années, d'un composant non défectueux est une variable aléatoire D qui suit une loi exponentielle de paramètre λ (λ > 0). On sait que p(D > 2) = 0,8.
1) Montrer que λ = −(1/2) ln(0,8), puis donner l'arrondi de λ à 10⁻³.
2) Calculer p(D ≤ 4).
3) Un composant fonctionne depuis 3 ans. Quelle est la probabilité qu'il fonctionne encore au bout de 5 ans ?
4) Déterminer, à un mois près, la durée t telle que p(D ≤ t) = 0,5 (on utilisera la valeur exacte de λ).
5) Un appareil contient trois composants non défectueux qui fonctionnent indépendamment les uns des autres ; l'appareil fonctionne tant que ses trois composants fonctionnent. Calculer la probabilité que l'appareil fonctionne encore au bout de 2 ans.

In the JSON: `statement` = the first sentence (shared by both parts); each part's opening in its `intro`; each question in its `wording`.

### The questions: one app question per board step

Paper A.1 has no line to write (it names the law): it is folded into A.2.a as its first pick (`subs`, as `4s-probabilites-ex2` folds 1.b into 1.a). Nine app questions.

| Paper | Id | Template, args | Cards (plan) | What he writes or picks | Uses |
|---|---|---|---|---|---|
| A.1 + A.2.a | `va2a2a` | `num_exact` ref `0.95^10`, target `0.95^10`, round 3 | idea, compute, approx, conclude | idea (pick): 10 independent Bernoulli trials, success «défectueux», p = 0,05, so X ~ 𝓑(10 ; 0,05) (wrong cards: 𝓑(10 ; 0,95), not binomial because «sans remise», 𝓑(0,05 ; 10)); compute: p(X = 0) = 0,95¹⁰ (line); approx 0,599 (line); conclude (pick) | — |
| A.2.b | `va2a2b` | `num_exact` ref `1-0.95^10`, round 3 | idea, compute, approx, conclude | idea (pick): «au moins un» = contraire de «aucun»; 1 − 0,95¹⁰ (line); 0,401 (line); conclude (pick) | va2a2a |
| A.2.c | `va2a2c` | `num_exact` ref `45*0.05^2*0.95^8`, round 3 | idea, compute, approx, conclude | idea (pick): C(10,2) × 0,05² × 0,95⁸ (the formula of the law, math on every card); 45 × 0,05² × 0,95⁸ (line); 0,075 (line); conclude (pick) | va2a2a |
| A.3 | `va2a3` | `binomial_moments` n 10, p 1/20 | mean1, meann, var1, varn | 0,05; 10 × 0,05 = 0,5; 0,05 × 0,95 = 0,0475; 10 × 0,0475 = 0,475 (four lines); a formula pick after varn (as `bac2022c-sc-ex2` 3b) | va2a2a |
| A.4 | `va2a4` | `num_repeat_smallest` p 1/20, target 19/20, nMin 1 | inequation, flip, solve, smallest | 0,95ⁿ ≤ 0,05 (line); ln(0,95) < 0, the sense changes (pick); n ≥ ln(0,05)/ln(0,95) (line); 59 (line; 58 is the slip `smallest_n_rounds_down`) | va2a2b |
| B.1 | `va2b1` | `prob_continuous` exponential, ask parameter, from {event {from 2}, p 0.8}, goals λ = −1/2·ln(0.8), round 3 | formula, equation, approx | formula p(D > t) = e^(−λt) (pick); e^(−2λ) = 0,8 ⇔ −2λ = ln 0,8 ⇔ λ = −1/2 ln 0,8 (⇔ lines); 0,112 (line) | — |
| B.2 | `va2b2` | `prob_continuous` prob, lambda −1/2·ln(0.8), variable D, event {to 4}, target 0.36 | formula, value | formula p(D ≤ t) = 1 − e^(−λt) (pick); 1 − e^(−4λ) = 1 − 0,8² = 0,36 (line; e^(−4λ) alone is the slip `exponential_side_swapped`) | va2b1 |
| B.3 | `va2b3` | `prob_continuous` conditional, event {from 5}, given {from 3}, meet, target 0.8 | formula, meet, quotient (see «Pack M») | formula p(A/B) = p(A ∩ B)/p(B) (pick); (D > 5) ∩ (D > 3) = (D > 5) (pick); e^(−5λ)/e^(−3λ) = e^(−2λ) = 0,8 (line) | va2b1 |
| B.4 | `va2b4` | `prob_continuous` threshold, lambda −1/2·ln(0.8), p 0.5, round 3, months | formula, equation, approx, months | formula (pick); 1 − e^(−λt) = 0,5 ⇔ e^(−λt) = 0,5 ⇔ t = ln 2/λ (⇔ lines, λ kept as a letter: the exact value, as the paper asks); 6,213 (line); 75 months (line; 74 is `rounds_down`, the months from the rounded t is `uses_rounded_value`) | va2b1 |
| B.5 | `va2b5` | `binomial_extreme` ask all, n 3, p 4/5 | independent, win, branch | independent (pick); p(D > 2) = 4/5 (line); 4/5 × 4/5 × 4/5 = 64/125 or 0,8 × 0,8 × 0,8 = 0,512 (line) | given p(D > 2) |

Pictures for the help: `ProbabilityTree`/`SlotsPattern` for the 10 trials and «aucun / au moins un» (`ComplementView`), `PartWholeBar` for the complement, `FunctionPlot` of a model e^(−a t) curve (named g) for the exponential law (survival read on the curve), `EventAreaModel` for (D > 5) ⊂ (D > 3), a three-branch path for B.5.

### The numbers (engine, 2026-12-08, graphs built by a scratch probe)

- A.2: `num_exact` round nodes: 0,95¹⁰ ≈ **0,599**, 1 − 0,95¹⁰ ≈ **0,401**, 45 × 0,05² × 0,95⁸ ≈ **0,075** (same as the corrigé).
- A.3: `binomial_moments` n = 10, p = 1/20: E = 1/2 = 0,5, V = 19/40 = 0,475 (lines probed: credited).
- A.4: `num_repeat_smallest`: n = **59** (58 is the slip).
- B.1: λ = −(1/2) ln 0,8 ≈ **0,112**. B.2: **0,36**. B.3: **0,8**. B.4: t ≈ **6,213**, **75** months. B.5: `binomial_extreme`: **64/125 = 0,512**. All agree with the corrigé.

### Blocker: A.2.a to A.2.c (shared engine) — resolved

Resolved 2026-12-09: `equals` in `src/engine/rational.ts` now compares reduced parts and never cross-multiplies; the A.2 lines are credited (probed again). The original report follows.

Every line written on the `compute` card of these three graphs throws `EngineError: integer out of safe range` (6,3 × 10²⁵), the right line included. Cause: `checkEquivalence` (`src/engine/expression/equivalence.ts`, about line 140) compares two constant rationals exactly with `equals` (`src/engine/rational.ts:68`), which cross-multiplies 19¹⁰ × 20¹⁰. The values themselves fit; only the comparison overflows. Writing the ref as `(19/20)^10`, `(1-0,05)^10` or a wrong line `0,05^10` all throw the same way. `binomial_term` is no way round: no power key, and its forms are ten-factor products.

Fix proposed (shared engine, one small change, not mine to make): in `checkEquivalence`, when the exact comparison throws `EngineError`, fall back to the sampled real comparison already below it (relTol 1e-9); or make `equals` compare reduced fractions term by term before cross-multiplying. The same overflow can hit any exercise with a power of a decimal (binomial laws with n ≥ 8).

Default if no engine change: A.2.a to A.2.c «Bientôt» (the paper shows them, the board does not), A.1 folded into A.3's first pick instead, the seven other questions built as above.

### Pack M: what did not work as its note says

- `prob_continuous` conditional with λ as a letter (B.3): the `inter` and `given` cards never finish. «e^(−5λ)», «e^(−λ·5)», «p(D > 5) = e^(−5λ)» are all `support`; only «e^(−(−1/2·ln(0,8))·5)» is credited, because their goals are the engine's writing with λ replaced (`target` reaches only `quotient`). The quotient line e^(−5λ)/e^(−3λ) = e^(−2λ) = 0,8 is credited. Plan: leave `inter` and `given` out of the plan cards (formula, meet, quotient), if the stage 1 check allows a plan without them; otherwise report.
- `binomial_extreme` (B.5): «0,8^3» is `unreadable` (no power on that pad): he writes 0,8 × 0,8 × 0,8 = 0,512.

### What is new for the app

Nothing new apart from the engine fix above (no template, component, schema field or library word).

- The owner's answer (date, yes or changes): 2026-12-08, «Wait for engine fix»: no «Bientôt»; the build resumes once the shared engine fix for A.2 is in.

## Decisions

- 2026-12-09: engine fix in, all questions built as planned (owner's «Wait for engine fix»).

### Deviations from the plan (stage 1 to 3)

- B.2 has three plan cards, not two: a borrowed `given` pick between formula and value, «e^(−4λ) = (e^(−2λ))²» (wrong cards: «2 e^(−2λ)», «e^(−2λ) + 2», misconception `va2_exp_double`). Two cards were too short a road and the square is the step students miss.
- B.3 plan cards are formula, meet, quotient only (`inter` and `given` left out, see «Pack M»); the stage 1 check accepts it.
- A.3 keeps the formula pick `p_formula` after `varn` (as planned).
- Help pictures: the ten trials are drawn with `EventAreaModel` (aucun / au moins un / k = 2 slices), not `ProbabilityTree`/`SlotsPattern` (a ten-level tree is unreadable); `PartWholeBar` not used. `ComplementView` and `SlotsPattern` appear only as repair components of misconceptions.
- New misconceptions in our own file: `va2_exp_no_minus`, `va2_exp_double`, `va2_cond_upside_down`, `va2_meet_larger`, `va2_adds_independent`, plus a French title/why for `mut.swaps_success_failure` (the library entry had none; added in our file only).
- Help examples use their own numbers, away from the question and the similar questions: binomial n = 5, p = 0,3 (E example n = 7); exponential p(T > 5) = 0,75; three lamps at 0,85; inequation target 0,99 (n = 13).

## Tutor notes

One per app question: the picture the tutor reaches for, the component, what to say.

- **va2a2a (A.1 + A.2.a, «aucun»)**: picture = the ten draws as ten success/failure boxes; component `EventAreaModel` (slices k = 0, 1, 2, 3 to 5; event «aucun»). Say: each component is a Bernoulli trial, «défectueux» is the success X counts, so X ~ 𝓑(10 ; 0,05); «aucun» is the failure ten times, 0,95¹⁰ ≈ 0,599. Watch: 0,05¹⁰ (`va2_success_power`), 𝓑(10 ; 0,95) (`va2_success_swapped`).
- **va2a2b («au moins un»)**: picture = the same rectangle split «aucun» / the rest; component `EventAreaModel` (or `ComplementView` on a slip). Say: «au moins un» has ten cases, its contrary has one; 1 − 0,95¹⁰ ≈ 0,401. Watch: «un seul», «tous défectueux» as the contrary.
- **va2a2c (p(X = 2))**: picture = the k = 2 slice of the rectangle; component `EventAreaModel`. Say: places of the two defectives C(10, 2) = 45, times 0,05², times 0,95⁸; exponents add to 10. Watch: forgetting C(10, 2) or the 0,95⁸.
- **va2a3 (E(X), V(X))**: picture = one trial as a success/failure bar, then ten copies; component `EventAreaModel`. Say: one trial has mean p and variance p(1 − p); independent trials add: E = 0,5, V = 0,475. Watch: V = np² or V = np.
- **va2a4 (smallest n)**: picture = the decreasing curve 0,95ⁿ and the line 0,05; component `FunctionPlot` (model curve 0,7ˣ in the help). Say: isolate the power, apply ln, ln(0,95) < 0 so the sense flips, n ≥ 58,4…, so n = 59. Watch: 58 (`smallest_n_rounds_down`), keeping the sense.
- **va2b1 (λ)**: picture = the survival curve e^(−λt) passing through 0,8 at t = 2; component `FunctionPlot`. Say: p(D > t) = e^(−λt), so e^(−2λ) = 0,8, ln, divide by −2; λ ≈ 0,112. Watch: 1 − e^(−λt) for p(D > t), the missing minus sign.
- **va2b2 (p(D ≤ 4))**: picture = the same curve at t = 4 (area above the curve = dead); component `FunctionPlot`. Say: p(D ≤ 4) = 1 − e^(−4λ) and e^(−4λ) = (e^(−2λ))² = 0,64, so 0,36; no need for λ in decimals. Watch: 0,64 (side swapped), 2 e^(−2λ).
- **va2b3 (p(D > 5 / D > 3))**: picture = «vit 3 ans» containing «vit 8 ans»; component `EventAreaModel`. Say: what we know goes at the bottom; (D > 5) is inside (D > 3) so the intersection is (D > 5); subtract exponents: e^(−2λ) = 0,8 — the law does not age. Watch: quotient upside down, the bigger event as intersection, ignoring the condition.
- **va2b4 (t at one month)**: picture = where the curve crosses 0,5; component `FunctionPlot`. Say: 1 − e^(−λt) = 0,5 ⇔ t = ln 2 / λ with the exact λ; t ≈ 6,213 years, × 12 ≈ 74,6, so 75 months. Watch: 74 (rounds down), months from λ ≈ 0,112 (`uses_rounded_value`).
- **va2b5 (three components)**: picture = a three-level tree, «marche / panne» on each branch, the top path marked; component `ProbabilityTree`. Say: «indépendamment» and «all three» mean multiply: 0,8 × 0,8 × 0,8 = 0,512. Watch: adding, 0,2 instead of 0,8, «× 3».

## Open questions

1. ~~The engine fix for A.2~~ — done 2026-12-09.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
