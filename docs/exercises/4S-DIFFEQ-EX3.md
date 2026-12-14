# 4s-diffeq-ex3

- Chapter: `4s-m.equations-differentielles` (Équations différentielles, year 4s, mathematiques). One chapter: the exercise keeps its section `mathematiques`.
- Index id `4s-aa-ed-3`, question prefix `dq3`, batch D3 round 1 (`docs/content/D_BATCH3.md`).
- Subject: analysis
- Source: our own exercise, `docs/exercises/4s/4s-analyse-a/EQUATIONS_DIFFERENTIELLES.md#exercice-3` (style bac, Maths); its check `check_equations_differentielles.py`.
- Models in the app: `4s-primitives-ex1` (pack C pilot), `4s-exp-ex3`, `4s-ln-ex2` (questions split per board step).
- Generators (outside the repo): shared notes folder `dq3/` (`gen_ex.py`, `gen_trips.py`, `gen_help.py`, `probe.ts`).
- Stage: 3 passes (`--fast`, 2026-12-11); waits for registration.

## Stage 0: the plan

### The exercise, as printed

On s'intéresse à la quantité de médicament, en milligrammes (mg), présente dans le sang d'un patient en fonction du temps t, en heures.

**Partie A — Injection unique.** À l'instant t = 0, on injecte 15 mg de médicament. On admet que la quantité q(t) présente à l'instant t est une fonction dérivable sur [0, +∞[ qui vérifie q′ = −kq, où k est un réel strictement positif, et q(0) = 15.

1) Exprimer q(t) en fonction de k et de t.
2) Au bout d'une heure, 40 % du médicament injecté a été éliminé. Montrer que k = ln(5/3).
3) a) Vérifier que q(t) = 15 × 0,6ᵗ.
   b) Déterminer à partir de quel instant la quantité de médicament devient inférieure à 2 mg. On donnera le résultat en heures et minutes (minutes arrondies par excès).

**Partie B — Perfusion.** On injecte maintenant le médicament de façon continue, à raison de 3 mg par heure, à partir de t = 0 (le sang ne contient pas de médicament à t = 0). On admet que la quantité p(t) vérifie : p′ = −kp + 3, avec k = ln(5/3), et p(0) = 0.

1) Résoudre l'équation différentielle y′ = −ky + 3 et en déduire que p(t) = (3/k)(1 − e^(−kt)).
2) a) Étudier le sens de variation de p sur [0, +∞[ et calculer lim p(t) quand t → +∞. Donner une valeur approchée à 10⁻² de cette limite et l'interpréter.
   b) Le médicament est efficace quand la quantité présente dans le sang dépasse 5 mg. Déterminer, à la minute près, l'instant à partir duquel le médicament est efficace.
3) a) Calculer ∫₀¹⁰ p(t) dt.
   b) En déduire la valeur moyenne de p sur [0, 10] ; en donner une valeur approchée à 10⁻² près.

The JSON has the first sentence as `statement`; each part's opening (with its function as a `math` line: q′ = −kq, q(0) = 15 for A; p(t) = (3/k)(1 − e^(−kt)) for B) is its `paper.intro`.

### The questions: one app question per board step

| App question | Paper | Template (pack) | Cards (pick / line) | Uses |
|---|---|---|---|---|
| `dq3A1` | A 1 | `diffeq` (C), variable t, param k > 0, constant c | form (pick), general (line), initial (line, c = 15), solution (line), conclude (pick) | — |
| `dq3A2` | A 2 | `fn_equiv` (B1), variable k | rewrite (pick: q(1) = 9 so 15e^(−k) = 9), solve (⇔ chain), conclude (pick) | A1 |
| `dq3A3a` | A 3a | `letter_lines` (B1), letter t, constant k = ln(5/3), `given` | idea (pick: e^(−kt) = (e^(−k))ᵗ), compute (line), conclude (pick) | A1, A2 |
| `dq3A3b` | A 3b | `fn_equiv`, variable t on [0, +∞[ | rewrite (pick: divide by 15), solve (⇔ chain, the sign of ln 0,6 flips the sense), conclude (pick: ≈ 3,944 h, so 3 h 57 min) | A3a |
| `dq3B1` | B 1 | `diffeq`, param k > 0, b = 3 | form, general, initial (c = −3/k, a line in k), solution, conclude | — |
| `dq3B2a1` | B 2a (variation) | `letter_lines`, letter t, constant k | idea (pick: derive e^(−kt)), compute (p′(t) = 3e^(−kt)), conclude (pick: p′ > 0, p strictly increasing) | B1 |
| `dq3B2a2` | B 2a (limit) | `fn_limit_lines` (variable t, param k with values ln(5/3), 1, 2) | rewrite (pick, no forme indéterminée), limit (lim line = 3/k), interpret (pick: ≈ 5,87 mg, the quantity tends to it) | B1 |
| `dq3B2b` | B 2b | `fn_equiv`, variable t, constant k | rewrite (pick: «dépasse 5» is p(t) ≥ 5), solve (⇔ chain), conclude (pick: ≈ 3,732 h, so 3 h 44 min) | B1 |
| `dq3B3a` | B 3a | `int_value` (D), variable t, param k > 0, name I | form (pick), primitive (F(t), up to a constant), value (F(10) − F(0) down to the value), conclude (pick) | B1 |
| `dq3B3b` | B 3b | `int_bounds` `ask: mean` (D), param k | integrate1 (pick: the value of I from 3a, a borrowed card key since the template gives two cards), mean (line), conclude (pick: ≈ 4,73 mg) | B3a |

No `extend` row: all nine rows of the gap map are `ok`.

### The numbers (engine)

Every line is judged by the engine at build (the probe `dq3/probe.ts` played each graph with these lines). Numeric approximations (only in pick cards and the conclusions) are computed by `check_equations_differentielles.py` and by Python's `math`, both agreeing:

| Value | Engine / computation | Result |
|---|---|---|
| general solution of q′ = −kq | `diffeq` `checkGeneral` | c e^(−kt); c = 15 |
| k | `fn_equiv` chain checked | ln(5/3) ≈ 0,511 |
| q(t) = 15 × 0,6ᵗ | `letter_lines` (equal to 15e^(−kt) at sampled t) | — |
| threshold of A3b | `fn_equiv` goal t > ln(2/15)/ln(0,6) = ln(15/2)/ln(5/3) | ≈ 3,944 h → 3 h 56,66 min → **3 h 57 min** |
| general solution of y′ = −ky + 3 | `diffeq` | c e^(−kt) + 3/k; c = −3/k |
| p′(t) | `letter_lines` | 3e^(−kt) > 0 |
| lim p | `fn_limit_lines` (param k) | 3/k = 3/ln(5/3) ≈ **5,87** |
| threshold of B2b | `fn_equiv` goal t ≥ −ln(1 − 5k/3)/k (1 − 5k/3 ≈ 0,149 > 0) | ≈ 3,732 h → 43,91 min → **3 h 44 min** |
| ∫₀¹⁰ p | `int_value` (F′ = p checked, value exact in k) | (3/k)(10 − (1 − e^(−10k))/k) ≈ 47,30 |
| mean value | `int_bounds` mean | (3/k)(1 − (1 − e^(−10k))/(10k)) ≈ **4,73** |

The corrigé's values agree with the engine (no typo found).

### Steps, facts, pictures (D113)

- A1, B1: the fact that decides is «les solutions de y′ = ay + b sont C e^(at) − b/a». Picture: `FunctionPlot` of a family member of a model equation (own numbers), with the point at t = 0 marked (the initial condition picks one curve).
- A2: the fact is «q(1) = 60 % of 15». Picture: `FunctionPlot` of a model decay with the point at t = 1.
- A3a: the fact is e^(−kt) = (e^(−k))ᵗ. Picture: the two writings of one model curve.
- A3b, B2b: the fact is «ln of a number between 0 and 1 is negative: dividing by it flips the sense». Picture: `FunctionPlot` of a model curve with a horizontal threshold line (as a second curve) and the crossing marked.
- B2a1: the fact is «e^(−kt) > 0». Picture: `FunctionPlot` of a model increasing curve.
- B2a2: the fact is e^(−kt) → 0 when t → +∞ (k > 0), read in a small table «terme | limite». Picture: `FunctionPlot` of e^(−t) going to 0.
- B3a: the fact is «∫ = F(b) − F(a)». Picture: `FunctionPlot` of a model integrand (the area figure `AreaUnderCurve` is not used: D_BATCH3 says not built yet for batch builders).
- B3b: the fact is «mean = ∫ / (b − a)». Picture: model curve with its mean as a horizontal line.

The «J'écris seul» sheet: no placement step, so nothing special.

### New for the app

Nothing. «parallel batch: nothing new, defaults used».

### Questions for the owner (with a default)

1. B2a is split into two board questions (variation, then limit), as other exercises do. Default: yes.
2. The hours-and-minutes answers (A3b, B2b) and the approximations (5,87; 4,73) are in the conclusion picks, not typed lines (no line judges «3 h 57 min»). Default: yes.
3. In B2a2 the limit line is written 3/k (the engine treats k as a parameter); 3/ln(5/3) is in the interpretation pick. Default: yes.

### Owner's answer

2026-12-11, batch D3: the owner said yes to the batch. parallel batch: nothing new, defaults used.

## Tutor notes (stage 4, for `TUTOR_NOTES['4s-diffeq-ex3']`, hybridOnly)

For `TUTOR_NOTES['4s-diffeq-ex3']` at stage 4 (English, for the model, `hybridOnly: true`). Every picture is drawn with a model of its own numbers, never the question's.

- **dq3A1 (q′ = −kq, q(0) = 15 ⇒ q(t) = 15e^{−kt}).** Read the equation as y′ = ay with a = −k (slip: a = k, `mut.dq3_exp_sign`); general solution c e^{−kt}, then t = 0 gives c = 15. Students put the condition into the equation (`dq3_condition_in_equation`) or stop at the general solution (`dq3_no_condition`). The initial line takes the bare value only. Picture: `FunctionPlot` of a model decay such as 10e^{−x/2} with a `point` marker at 0.
- **dq3A2 (q(1) = 9 ⇒ k = ln(5/3)).** 15e^{−k} = 9 ⇔ e^{−k} = 3/5 ⇔ −k = ln(3/5) ⇔ k = ln(5/3). Slips: «loses 40 %» read as 0,4 left (`dq3_percent_left`), ln(3/5) kept with the wrong sign (`mut.dq3_ln_inverse`), treating the drop as linear (`dq3_linear`). Note: fn_equiv also credits the bare printed goal. Picture: `FunctionPlot` of the model with an `hline` at the value after one hour.
- **dq3A3a (q(t) = 15 × 0,6^t).** e^{−kt} = (e^{−k})^t = 0,6^t. Slip: e^{−kt} as a sum or product of separate pieces (`mut.dq3_exp_product_as_sum`). Picture: `FunctionPlot` of 2 × 0,5^x vs the same curve written with e.
- **dq3A3b (q(t) < 2 ⇒ t > ln(2/15)/ln(0,6) ≈ 3,94 h ≈ 3 h 57 min).** Dividing by ln(0,6) < 0 flips the sense (`dq3_sense_flip`); 0,94 h is 57 min, not 94 min (`dq3_decimal_minutes`). Picture: `FunctionPlot` with an `hline` at the threshold and a `vline` at the crossing.
- **dq3B1 (p′ = −kp + 3, p(0) = 0 ⇒ p(t) = (3/k)(1 − e^{−kt})).** Form y′ = ay + b, a = −k, b = 3; constant solution −b/a = 3/k (sign slip `mut.dq3_particular_sign`; forgetting b, `dq3_forgot_b`); p(0) = 0 gives c = −3/k, then factor 3/k. Picture: `FunctionPlot` of (3/2)(1 − e^{−4x}) (solution of y′ = −4y + 6, y(0) = 0) with an `asymptote` at 1,5.
- **dq3B2a1 (p′(t) = 3e^{−kt} > 0, p strictly increasing).** Chain rule on e^{−kt} (forgetting −k, `mut.dq3_chain_forgot`; losing a minus, `mut.dq3_chain_sign`); e^{−kt} > 0 even with a negative exponent (`dq3_sign_from_exponent`). Picture: `FunctionPlot` of 2(1 − e^{−x}).
- **dq3B2a2 (lim p = 3/k ≈ 5,87 mg).** −kt → −∞ so e^{−kt} → 0 (not +∞, `dq3_exp_limit_sign`); increasing does not mean unbounded (`dq3_increasing_unbounded`). p stays below 3/k: horizontal asymptote. Picture: `FunctionPlot` of e^{−x} with an `asymptote` at 0, then 2(1 − e^{−x}) with an `asymptote` at 2.
- **dq3B2b (p(t) ≥ 5 ⇔ t ≥ −ln(1 − 5k/3)/k ≈ 3,73 h ≈ 3 h 44 min).** «dépasse» is ≥; isolate e^{−kt}, take ln, divide by −k < 0 (sense flips; `dq3_sense_flip`), minutes as in A3b. Picture: `FunctionPlot` of 2(1 − e^{−x}) with an `hline` at 1 and a `point` at ln 2.
- **dq3B3a (∫₀¹⁰ p = (3/k)(10 − (1 − e^{−10k})/k) ≈ 47,30).** Primitive F(t) = (3/k)(t + e^{−kt}/k); F(0) = 3/k² is not zero (`mut.dq3_forgot_lower`); substituting into p instead of F (`dq3_integral_of_f`). Picture: `FunctionPlot` of 2 − 2e^{−x} on [0, 1] with a `point` at 1 (no AreaUnderCurve, see deviations).
- **dq3B3b (mean = (1/10)∫ ≈ 4,73 mg).** Divide by b − a = 10 (`dq3_mean_no_divide`; a result above 3/k shows it). Pick card «integrate1» reuses B3a. Picture: `FunctionPlot` of 6x on [0, 2] with an `hline` at its mean 6.

## Deviations from the plan

- Paper `values` left empty: the fnAt values are not exact small fractions; the approximations live only in pick text.
- The mean is written `m` (KaTeX `\\mu` is not drawable by the help renderer).
- B3 pictures use `FunctionPlot` markers, not `AreaUnderCurve` (not in the help figure set).
- dq3B3b borrows the pick key `integrate1` so the card has 3 steps; dq3B3a primitive named F (int_value allows F/G only); dq3B2a2 has no function name p (fn_limit_lines restricts names).

## Decisions

## Open questions

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
