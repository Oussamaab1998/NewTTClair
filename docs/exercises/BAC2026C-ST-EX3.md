# bac2026c-st-ex3

- Chapter: `4s-st.variables-aleatoires` (Variables aléatoires réelles, year 4s, sciences-techniques). A real bac paper: it keeps its section and is not shared.
- Index id: `4s-ps-bac-st-2026c-3`. Question-id prefix: `b26st3`. Batch D2, round 2.
- Subject: probability
- Source: Bac Sciences techniques 2026, session de contrôle, exercice 3 (3 points), `docs/bac/sciences-techniques/2026-controle-ex3.md`; our corrigé in `docs/exercises/4s/4s-probabilites-statistiques/BAC_STATISTIQUES_PROBABILITES.md#exercice-b5`.
- Models in the app: `4s-variables-ex2` Partie B (the same four shapes: prob, threshold, conditional, binomial «au moins un»), `4s-probabilites-ex2` (pack M pilot), `bac2023c-st-ex3` (a ST bac paper).
- Stage: 4 done for this exercise (2026-12-10): registered by the coordinator; play test 16 passing; 4 tutor notes in `TUTOR_NOTES`. The full check waits on the app-wide rules, whose only failures belong to `3s-etude-ex3` and `3s-probabilites-ex4` (other builders, in progress).

## Stage 0: the plan

### The exercise, as printed

La durée de vie d'un téléviseur intelligent, exprimée en année, jusqu'à survienne la première panne est une variable aléatoire X qui suit une loi exponentielle de paramètre λ = 0,15. Toutes les probabilités seront arrondies à 10⁻³ près.
1) Calculer p(X ≥ 3).
2) A quel instant t, à un mois près, la probabilité qu'un téléviseur tombe en panne pour la première fois est égale à 0,5.
3) Sachant qu'un téléviseur n'a pas eu de panne au cours des trois premières années, quelle est la probabilité qu'il soit en état de marche au bout de six ans ?
4) On considère un lot de cinq téléviseurs fonctionnant de manière indépendante. Déterminer la probabilité que, dans ce lot, il y ait au moins un téléviseur qui n'ait pas eu de panne au cours des trois premières années.

In the JSON: `statement` = the opening paragraph (with the rounding sentence); the paper has one part with no intro; each question in its `wording`.

### The questions (four app questions, one per paper question)

| Paper | Id | Template, args | Cards (plan) | What he writes or picks | Uses |
|---|---|---|---|---|---|
| 1 | `b26st3q1` | `prob_continuous` exponential, lambda 0.15, variable X, ask prob, event {from 3}, round 3 | formula, value, approx | formula p(X ≥ t) = e^(−λt) (pick; wrong cards 1 − e^(−λt) `mut.exponential_side_swapped`, e^(λt) `b26st3_exp_no_minus`); e^(−0,15×3) = e^(−0,45) (line; 1 − e^(−0,45) is the template's slip `exponential_side_swapped`); 0,638 (line) | — |
| 2 | `b26st3q2` | `prob_continuous` threshold, lambda 0.15, p 0.5, round 3, months | formula, equation, approx, months | formula p(X ≤ t) = 1 − e^(−λt) (pick); 1 − e^(−0,15t) = 0,5 ⇔ e^(−0,15t) = 0,5 ⇔ t = ln 2/0,15 (⇔ lines); 4,621 (line); 55 months (line) | — |
| 3 | `b26st3q3` | `prob_continuous` conditional, event {from 6}, given {from 3}, meet, round 3 | formula, meet, quotient, approx | formula p(A/B) = p(A ∩ B)/p(B) (pick); (X ≥ 6) ∩ (X ≥ 3) = (X ≥ 6) (pick); e^(−0,9)/e^(−0,45) = e^(−0,45) (line); 0,638 (line) | q1 |
| 4 | `b26st3q4` | `num_exact` ref 1−(1−e^(−0.45))^5, round 3, knownWrong 1−e^(−0.45)^5 (`b26st3_success_power`), (1−e^(−0.45))^5 (`b26st3_no_complement`), 1−0.362^5 (`uses_rounded_value`) | idea, compute, approx, conclude | idea (pick): the law, Y ~ 𝓑(5 ; e^(−0,45)) (wrong: 𝓑(5 ; 1 − e^(−0,45)) `b26st3_success_swapped`, 𝓑(e^(−0,45) ; 5) `b26st3_params_order`); compute: 1 − (1 − e^(−0,45))⁵ (line; its hints give «au moins un» = 1 − p(Y = 0)); 0,994 (line); conclude (pick) | q1 |

Q2: the board's final node is the months (55). The paper's «4 ans et 7 mois» is in the model write-up only.

Pictures for the help (example numbers only): `FunctionPlot` of a model survival curve e^(−a t) (named g) for q1 to q3; `EventAreaModel` for the nested events (X ≥ 6) ⊂ (X ≥ 3); `ComplementView` / `EventAreaModel` «aucun / au moins un» for q4. No `curve_draw` step, so the « J'écris seul » sheet keeps its keypad everywhere.

### The numbers (engine, 2026-12-10, graphs built by a scratch probe)

- q1: value node e^(−0,45), round **0,638** (319/500 shown as 0,638).
- q2: equiv node t = ln 2/0,15; approx **4,621**; months **55** (round(12 t) from the exact t).
- q3: quotient e^(−0,45); approx **0,638**.
- q4: `num_exact` 1 − (1 − e^(−0,45))⁵ ≈ **0,994**.
All agree with our corrigé (no official correction read).

### What is new for the app

Nothing: `prob_continuous` (pack M) and `num_exact` with `round` (pack A). Lines probed: all expected lines credited.

### Owner's answer

parallel batch: nothing new, defaults used

## Decisions

- **q4, deviation from the stage 0 plan:** `num_exact` has no `law` card key (the loader refuses it), so the planned «law» pick and «idea» (complement) pick could not both exist. As the gap-map note says, the `idea` card names the law. The complement «au moins un = 1 − aucun» moved into the compute card: its prompt, its first hint (with the math line), the recipe, and the slip `mut.b26st3_no_complement` when he writes (1 − e^(−0,45))⁵.
- **q4 slips:** 1 − 0,362⁵ and 1 − 0,3624⁵ (our corrigé's own rounded writing) are the shared slip `uses_rounded_value`, not a wrong answer. 1 − (1 − 0,638)⁵ lands there too (found by the template).
- **Variable letter:** the paper's X is kept; Y (the count of the lot) is ours, introduced on the q4 idea card and in the model write-up.
- **Warm-up:** copied from `4s-variables-ex2` (complement, a power, two independent trials): the same three prerequisites.
- **Help example law:** T exponential, λ = 0,04 (p(T ≥ 7) = e^(−0,28) ≈ 0,756; median ≈ 17,329 years ≈ 208 months; four lamps for q4, 1 − (1 − e^(−0,28))⁴ ≈ 0,996). No value of the exercise or its similar questions.

## Open questions

- None for the owner. Words I was unsure of: «يطيح en panne» for «tomber en panne» (used everywhere for the failure), «يخدم» for «fonctionner / en état de marche», «ما يكبرش» for «sans vieillissement» (taken from `4s-variables-ex2`).

## Tutor notes (stage 4, for `TUTOR_NOTES['bac2026c-st-ex3']`, hybridOnly)

- **b26st3q1** (p(X ≥ 3) = e^(−0,45) ≈ 0,638): the deciding fact is that the exponential law gives the survival p(X ≥ t) = e^(−λt) directly; the usual slip is 1 − e^(−λt) (that is p(X ≤ t)). Picture: a `FunctionPlot` of a model survival curve e^(−0,04x) named g (never the exercise's own λ), reading its height at a point; the formula pick's wrong cards map to `mut.exponential_side_swapped` and `b26st3_exp_no_minus` (`ComplementView`).
- **b26st3q2** (t = ln 2/0,15 ≈ 4,621 years, 55 months): split as formula pick (p(X ≤ t) = 1 − e^(−λt)), then the ⇔ chain isolating e^(−0,15t) and applying ln, then the rounding, then ×12 and round to the nearest month. Picture: the same `FunctionPlot` model curve, where it crosses one half. Stress the exact t in ×12 (`mut.uses_rounded_value`) and nearest, not floor (`mut.rounds_down`). 55 months is 4 years and 7 months.
- **b26st3q3** (p(X ≥ 6 / X ≥ 3) = e^(−0,45) ≈ 0,638): conditional formula (known event in the denominator, `b26st3_cond_upside_down`), then nested events (X ≥ 6) ⊂ (X ≥ 3) so the intersection is (X ≥ 6) (`b26st3_meet_larger`), then e^(−0,9)/e^(−0,45) by subtracting exponents. Pictures: `EventAreaModel` with two slices («vit 12 ans» inside «vit 5 a 12») for the nesting, and the `FunctionPlot` model curve for «no ageing» (the result equals q1).
- **b26st3q4** (Y ~ 𝓑(5 ; e^(−0,45)), p(Y ≥ 1) = 1 − (1 − e^(−0,45))⁵ ≈ 0,994): Y counts the TVs with no failure in three years, success = p(X ≥ 3) from q1 (`b26st3_success_swapped`, `b26st3_params_order`). «Au moins un» goes through «aucun» (`mut.b26st3_no_complement`); «aucun» is the failure to the 5th power, not the success (`mut.b26st3_success_power`); keep the exact value (`mut.uses_rounded_value`). Picture: `EventAreaModel` «aucune / au moins une» with a tiny «aucune» slice (four lamps model), and an `EventAreaModel` success/failure bar for the Bernoulli trial.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
