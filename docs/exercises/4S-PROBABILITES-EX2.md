# 4s-probabilites-ex2

- Chapter: `4s-m.probabilites` (year 4s)
- Also for: `4s-se.probabilites-ensemble-fini`, `4s-st.probabilites-ensemble-fini`, `4s-si.probabilites` (D128 sharing, `docs/content/SHARING.md` B13: the same programme text in the four sections). Shared, so the exercise JSON has no `section`.
- Subject: probability
- Source: our own exercise, `4s-ps-proba-2` in `docs/exercises/4s/4s-probabilites-statistiques/PROBABILITES.md` (Exercice 2, «Un dé et deux urnes», niveau devoir), checked by `check_probabilites.py` there. Reading notes: `docs/content/a6/4s-probabilites-statistiques.md` (the Q2 GAP: write p(E ∩ R) = p(E) × p(R/E) before the quotient).
- Models in the app: `bac2023c-st-ex3` (a die, then a draw chosen by it; `tree_from_urn` with given branches and `reads`), `bac2023c-ex2` (bayes on such a tree), `bac2025c-ex1` (`num_repeat_law`, `num_repeat_smallest`).
- **Pilot of pack M** (`docs/content/M_PACK_PLAN.md` 1a): the first exercise with `tree_from_urn` `ask: "independence"` (3.b, second half).
- Question-id prefix: `pm2`.
- Stage: 0 (plan) and stages 1 to 3 built; waits to register.

## Stage 0: the plan

### The exercise, as printed

On dispose d'un dé cubique équilibré dont les faces sont numérotées de 1 à 6, et de deux urnes U₁ et U₂ : U₁ contient 3 boules rouges et 2 boules noires ; U₂ contient 2 boules rouges et 3 boules noires. Les boules sont indiscernables au toucher. Une partie se déroule ainsi : on lance le dé ; si on obtient 1 ou 2, on tire simultanément deux boules de l'urne U₁ ; sinon, on tire simultanément deux boules de l'urne U₂.

On note les événements : E « le tirage se fait dans l'urne U₁ » ; R « les deux boules tirées sont rouges » ; M « les deux boules tirées sont de même couleur ».

1) a) Montrer que p(R/E) = 3/10 et p(R/Ē) = 1/10. b) Construire un arbre pondéré (E, Ē ; R, R̄). c) Montrer que p(R) = 1/6.
2) On a obtenu deux boules rouges. Probabilité que le tirage ait été fait dans U₁ ?
3) a) Calculer p(M/E) et p(M/Ē). b) En déduire p(M), puis montrer que E et M sont indépendants. c) Vrai ou faux en justifiant : « Sachant que les deux boules sont de même couleur, la probabilité que le tirage ait été fait dans U₁ est 1/3. »
4) n parties identiques et indépendantes ; pₙ = probabilité d'obtenir au moins une fois deux boules rouges. a) Montrer que pₙ = 1 − (5/6)ⁿ. b) Le plus petit n tel que pₙ ≥ 0,9.

### The questions: one app question per board step

| App question | Paper | Template (engine) | Cards (plan) | Uses |
|---|---|---|---|---|
| `pm2q1a` | 1.a + 1.b (sub) | `tree_from_urn` `ask: branches`, `first: true`, `notA: true`, given branches with `reads` (`a`: 2/6, `bGivenA`: C(3,2)/C(5,2), `bGivenNA`: C(2,2)/C(5,2)), `events: [E, R]` | first, not_a, after_a, after_na, tree (pick: R̄ = 1 − R on each node) | — |
| `pm2q1c` | 1.c | `tree_from_urn` `ask: total`, `[E, R]` | a_and_f, na_and_f, f | 1.a |
| `pm2q2` | 2 | `tree_from_urn` `ask: bayes`, `[E, R]` | which (pick), formula (pick), result | 1.a, 1.c |
| `pm2q3a` | 3.a | `tree_from_urn` `ask: branches`, `reads` (C(3,2)+C(2,2))/C(5,2) and (C(2,2)+C(3,2))/C(5,2), `[E, M]` | after_a, after_na, tree (pick: M is two reds OR two blacks) | p(E) of 1.a |
| `pm2q3b1` | 3.b (p(M)) | `tree_from_urn` `ask: total`, `[E, M]` | a_and_f, na_and_f, f | 3.a |
| `pm2q3b2` | 3.b (indépendants) | **pack M** `tree_from_urn` `ask: independence`, `[E, M]` | a_and_f, product, compare (pick, `count_claim` m vs q), conclude (pick) | 3.a, 3.b |
| `pm2q3c` | 3.c | `tree_from_urn` `ask: bayes`, `[E, M]`, plus a verdict pick after the result | which, formula, result, then the pick «Vrai» | 3.b |
| `pm2q4a` | 4.a | `num_repeat_law` p = 1/6, `at_least_one`, nMin 1 | p, opposite, none, result | 1.c |
| `pm2q4b` | 4.b | `num_repeat_smallest` p = 1/6, target 9/10, nMin 1 | inequation, flip, solve, smallest | 4.a |

1.b has no question of its own: the `branches` ask ends with its `tree` card, a pick of the complement branch, and the figure shows the whole tree after it. The paper prints 1.b as a sub of 1.a (`subs`, as `3s-asymptotes-ex4` does). The gap map's row for 1.b named `tree_complete`; with p(R/Ē) given (not p(R)) its card `f_given_na` asks (1/15)/(2/3), a value he has not met yet, so it is not used.

### The numbers (engine)

All from `tree` (`solveTwoEventTree`) through the probe `tree_from_urn` graphs, and `smallestNAtLeastOnce`:

- p(E) = 2/6 = 1/3, p(Ē) = 2/3; p(R/E) = C(3,2)/C(5,2) = 3/10; p(R/Ē) = C(2,2)/C(5,2) = 1/10; p(R̄/E) = 7/10, p(R̄/Ē) = 9/10.
- p(E ∩ R) = 1/10, p(Ē ∩ R) = 1/15, p(R) = 1/6.
- p(E/R) = (1/10)/(1/6) = 3/5.
- p(M/E) = (3 + 1)/10 = 2/5, p(M/Ē) = (1 + 3)/10 = 2/5; p(E ∩ M) = 2/15, p(Ē ∩ M) = 4/15, p(M) = 2/5.
- p(E) × p(M) = 2/15 = p(E ∩ M) (`independence([1,3],[2,5],[2,15])`: independent).
- p(E/M) = (2/15)/(2/5) = 1/3 = p(E): «Vrai».
- pₙ = 1 − (5/6)ⁿ; (5/6)ⁿ ≤ 1/10 ⇔ n ≥ ln(0,1)/ln(5/6) ≈ 12,63, so n = 13 (`smallestNAtLeastOnce`, p = 1/6, target 9/10).

The corrigé agrees on every value.

### Steps, facts, pictures (D113)

- 1.a: the fact is «given E, the draw is in U₁: two balls among five». Picture: the two urns (`UrnModel`-like `SlotsPattern` in help) and the tree (`ProbabilityTree`, figure of the question, branches filled as he goes).
- 1.c: «R is reached by two paths». Picture: the tree with both R paths lit.
- 2: «we know R; we look for E: divide by p(R)». Picture: the tree with the R paths, the E one marked.
- 3.a: «M is two reds or two blacks: add the two counts». Picture: the urns with the two same-colour pairs.
- 3.b: p(M) by the paths; independence: p(E ∩ M) against p(E) × p(M), compared as numbers. Picture: `EventAreaModel` with E and M.
- 3.c: «independent: knowing M does not change p(E)». Picture: the same, plus the result 1/3 = p(E).
- 4: the complement «aucune fois R», then the inequation solved with ln (the sense flips because ln(5/6) < 0). Picture: `PartWholeBar` for the complement; a number line for n.

### New for the app

Nothing. Every template exists (pack M independence is built). Parallel batch: nothing new, defaults used.

### Questions for the owner (with a default)

- 1.b folded into 1.a's last card (default: yes, as `bac2023c-ex2` and `bac2023c-st-ex3` do).
- 3.c: the verdict «Vrai» is a pick after the computed p(E/M) (default). The corrigé's shorter road (independence ⇒ p(E/M) = p(E)) is the right card of that pick.

### Owner's answer

Parallel batch: nothing new, defaults used.

## Tutor notes (stage 4, for `TUTOR_NOTES['4s-probabilites-ex2']`, hybridOnly)

All pictures are in the help file (`src/content/help/4s-probabilites-ex2.json`, kinds `idea.picture` and `example.picture`); the exercise's own steps carry no component. Every picture uses a small model (a die of eight faces, an urn of 5 red and 3 black, a tree 2/9, 5/8, 3/8, an independent tree 2/7, 4/9, a repetition with p = 3/8), never the question's values.

- **pm2q1a (1.a with 1.b folded in, the tree).** p(E) is read on the die (2 faces of 6), p(Ē) = 1 − p(E); each R branch is read in its own urn with combinations (C(3,2)/C(5,2), C(2,2)/C(5,2)); the R̄ branches come from «the branches of one node add up to 1» (a pick). Pictures: `EventAreaModel` of the die faces, `Urn` of the model urn, `ProbabilityTree` with the two branches of one node marked. Watch for the two R branches summed as if a column (mut.sums_a_column) and for Ē mixed with R̄ (pm2_level_mixed).
- **pm2q1c (1.c, p(R)).** Path E then R (multiply), path Ē then R, then add the two paths (total probability). Picture: `ProbabilityTree` with the path, then both paths, marked. Watch for adding along a path, the branch given as the path, one path only, and the two branches added.
- **pm2q2 (2, p(E/R)).** Which is known (R, after the bar), the formula p(E∩R)/p(R), then the quotient 3/5. Picture: `ProbabilityTree` with the R branches marked (we walk the tree backwards). Watch for p(R/E) read from the tree (mut.condition_for_reverse), the intersection given as the conditional, and the quotient upside down.
- **pm2q3a (3.a, the M tree).** M is «two red or two black»: add the two counts in each urn ((C(3,2)+C(2,2))/C(5,2) = 2/5, the same 2/5 under Ē). Pictures: `Urn`, then `EventAreaModel` splitting the pairs into 2 red, 2 black, mixed. Watch for M read as «two red» (pm2_same_colour_is_red).
- **pm2q3b1 (3.b, p(M)).** Same three moves as 1.c, with M. Picture: `ProbabilityTree` paths. Value 2/5.
- **pm2q3b2 (3.b, E and M independent).** Write p(E∩M) = 2/15 and p(E)×p(M) = 2/15, compare (a count_claim pick), conclude «indépendants» (a pick against «incompatibles» and against «equal means dependent»). Pictures: `ProbabilityTree` of the independent model (equal B branches under both nodes), `EventAreaModel` with a non-empty A∩B. Note: with these numbers p(M/E) = p(M), so the intersection line and the product line are the same line (1/3×2/5 = 2/15); each card credits it on its own.
- **pm2q3c (3.c, «p(E/M) = 1/3», true or false).** Same three moves as 2, then a verdict pick (vrai, with the calculation; not the branch p(M/E), not the intersection). Picture: `ProbabilityTree` of the independent model. The verdict links back to 3.b: independent, so p(E/M) = p(E).
- **pm2q4a (4.a, pₙ).** p = p(R) = 1/6 on each épreuve (balls put back, die thrown again), «au moins une fois» through its contrary «aucune fois» (a pick), (5/6)ⁿ, then pₙ = 1 − (5/6)ⁿ. Pictures: `EventAreaModel` «aucune / au moins une», `FunctionPlot` of (5/8)ˣ going down. Watch for «exactly once» or «every time» as the contrary, and n×p.
- **pm2q4b (4.b, the smallest n with pₙ ≥ 0,9).** Isolate the power ((5/6)ⁿ ≤ 1/10), ln(5/6) < 0 (a pick), n ln(5/6) ≤ ln(1/10), then n ≥ 12,6…, so n = 13. Pictures: `FunctionPlot` of (5/8)ˣ under a bound, `FunctionPlot` of ln below the axis before 1. Watch for the sense not changed when dividing by ln(5/6), and for the nearest integer (13 here by luck, but 12 if rounded down).
