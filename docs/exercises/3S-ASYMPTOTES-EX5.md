# 3s-asymptotes-ex5

- Chapter: `3s-se.limites-et-asymptotes` (Limites et comportements asymptotiques, year 3s)
- Also for (D128 sharing, linked by the coordinator at registration): `3s-m.limites-et-asymptotes`, `3s-st.notion-de-limite`, `3s-si.limites-continuite`. Shared exercise: no `"section"` in the JSON.
- Subject: analysis
- Source: our own exercise, `3s-aa-asy-5` in `docs/exercises/3se/T1_CH04_LIMITES_COMPORTEMENTS_ASYMPTOTIQUES.md` (Exercice 5), with its corrigé.
- Models in the app (structure only, every text rewritten for f): `3s-se-asymptotes-ex2` (√ with the quantité conjuguée, oblique asymptote, an equation with √), `3s-se-etude-fonctions-ex1` (rational piece: f(x) − (x + 1), position), `3s-se-asymptotes-ex1` (`la1A3b2`, a √ difference with a constant), `3s-se-limites-continuite-ex1` (`lc1A2c`, «limite en 0 ?» by cards), `3s-se-nombre-derive-ex2` (`nd2q1`, a finite one-sided limit), `4s-ln-ex2` (`lxA2`, `fn_value`), `bac2026p-ex4` (`b26p4_1b2`, f(x)/x at +∞).
- Question-id prefix: `as5` (batch D1).
- Stage: 3 (stages 1 to 3 pass with `--fast`); waits for registration (stage 4) in batch D1.
- Generator: `as5/` in the batch's side-session notes folder (edit the .py, never the JSON by hand).

## Stage 0: the plan

### The exercise, as printed

Soit f la fonction définie sur ℝ par

    f(x) = x + 1 + 2 / (x − 1)       si x ≤ 0
    f(x) = √(x² + 2x + 4) − 3        si x > 0

On note 𝒞 sa courbe dans un repère orthonormé.

1. a) Calculer f(0), lim(x→0⁻) f(x) et lim(x→0⁺) f(x).
   b) f admet-elle une limite en 0 ? Que peut-on dire de la courbe au point d'abscisse 0 ?
2. a) Calculer lim(x→−∞) f(x).
   b) Montrer que la droite Δ : y = x + 1 est une asymptote à 𝒞 au voisinage de −∞, et préciser la position de 𝒞 par rapport à Δ sur ]−∞, 0].
3. a) Calculer lim(x→+∞) f(x).
   b) Montrer que pour tout x > 0 : f(x) − (x − 2) = 3 / (√(x² + 2x + 4) + x + 1).
   c) En déduire que la droite Δ′ : y = x − 2 est une asymptote à 𝒞 au voisinage de +∞, et préciser la position de 𝒞 par rapport à Δ′.
4. a) Calculer lim(x→+∞) f(x)/x et lim(x→+∞) (f(x) − x), puis lim(x→−∞) f(x)/x et lim(x→−∞) (f(x) − x).
   b) Comparer avec les asymptotes Δ et Δ′.
5. Résoudre dans ℝ l'équation f(x) = 0.

In the JSON: no `statement` (the paper starts with «1.»); one paper part whose `intro` holds «Soit f la fonction définie sur ℝ par» + the `math` line of the two pieces (pinned on every step, D113 rule 1), then «On note 𝒞 …».

### The questions: one app question per board step (18, none «Bientôt»)

The engine reads one expression per graph, so every graph uses the piece that holds on its side: g₁(x) = x + 1 + 2/(x − 1) for x ≤ 0, g₂(x) = √(x² + 2x + 4) − 3 for x > 0 (written `expr`, `name: "f"`).

| Paper | Id | Template | Cards | What he writes or picks | Uses |
|---|---|---|---|---|---|
| 1.a | `as5Q1a1` | `fn_value` piece 1 at 0, target −1 | replace, value, conclude | 0 ≤ 0: the first piece (pick); f(0) = 0 + 1 + 2/(0 − 1) = −1 (line) | — |
| 1.a | `as5Q1a2` | `fn_limit_lines` piece 1 at 0⁻, value −1 | rewrite, limit, interpret | no forme indéterminée, replace (pick); lim line; the value of the rational piece at 0 (pick) | as5Q1a1 |
| 1.a | `as5Q1a3` | `fn_limit_lines` piece 2 at 0⁺, value −1 | rewrite, limit, interpret | x² + 2x + 4 → 4 > 0 (pick); lim line; the right-hand limit (pick) | — |
| 1.b | `as5Q1b` | `fn_sketch` (picks only, like `lc1A2c`) | compare, limit, extend | both sides −1 (pick); limit −1 = f(0) (pick); the curve drawn without lifting the pencil at (0, −1) (pick) | as5Q1a1-3 |
| 2.a | `as5Q2a` | `fn_limit_lines` piece 1 at −∞, value −∞ | rewrite, limit, interpret | x + 1 → −∞, 2/(x − 1) → 0, no forme indéterminée (pick); lim line; interpret (pick) | — |
| 2.b | `as5Q2b1` | `fn_limit_lines` body f(x) − (x + 1) at −∞, value 0, `given`, goal 2/(x − 1) | rewrite, limit, interpret | the difference simplified (line); its limit (line); Δ asymptote at −∞ (pick) | — |
| 2.b | `as5Q2b2` | `fn_relation` f(x) − (x + 1) < 0 on ]−∞, 0] | rewrite, compare, conclude | relation line; 𝒞 below Δ (pick) | as5Q2b1 |
| 3.a | `as5Q3a` | `fn_limit_lines` piece 2 at +∞, value +∞ | rewrite, limit, interpret | x² + 2x + 4 → +∞ (pick); lim line; interpret (pick) | — |
| 3.b | `as5Q3b` | `fn_rewrite` ref √(x² + 2x + 4) − 3 − (x − 2), target 3/(√(x² + 2x + 4) + x + 1), goals the conjugate steps | idea, rewrite, conclude | quantité conjuguée (pick); lines; conclusion (pick) | — |
| 3.c | `as5Q3c1` | `fn_limit_lines` body f(x) − (x − 2) at +∞, value 0, `given`, goal 3/(…) | rewrite, limit, interpret | lines; Δ′ asymptote at +∞ (pick) | as5Q3b |
| 3.c | `as5Q3c2` | `fn_relation` f(x) − (x − 2) > 0 on ]0, +∞[ | rewrite, compare, conclude | relation line; 𝒞 above Δ′ (pick) | as5Q3b |
| 4.a | `as5Q4a1` | `fn_limit_lines` body f(x)/x at +∞, value 1, goal √(1 + 2/x + 4/x²) − 3/x | rewrite, limit, interpret | lines; interpret (pick) | — |
| 4.a | `as5Q4a2` | `fn_limit_lines` body f(x) − x at +∞, value −2, goal 3/(…) − 2 | rewrite, limit, interpret | lines; interpret (pick) | as5Q3b |
| 4.a | `as5Q4a3` | `fn_limit_lines` body f(x)/x at −∞, value 1, goal 1 + 1/x + 2/(x(x − 1)) | rewrite, limit, interpret | lines; interpret (pick) | — |
| 4.a | `as5Q4a4` | `fn_limit_lines` body f(x) − x at −∞, value 1, goal 1 + 2/(x − 1) | rewrite, limit, interpret | lines; interpret (pick) | — |
| 4.b | `as5Q4b` | `fn_sketch` (picks only) | compare, limit, extend | 1 = coefficient directeur of both (pick); −2 and 1 = the ordonnées à l'origine (pick); parallel, distinct (pick) | as5Q2b1, as5Q3c1, as5Q4a1-4 |
| 5 | `as5Q5a` | `fn_equiv` on ]−∞, 0]: x + 1 + 2/(x − 1) = 0 ⇔ (x + 1)(x − 1) + 2 = 0 ⇔ x² + 1 = 0 | rewrite, solve, conclude | multiply by x − 1 ≠ 0 (pick); ⇔ lines; no solution, x² + 1 ≥ 1 (pick) | — |
| 5 | `as5Q5b` | `fn_equiv` on ]0, +∞[: √(x² + 2x + 4) − 3 = 0 ⇔ … ⇔ x = −1 + √6 | rewrite, solve, conclude | square, both sides ≥ 0 (pick); ⇔ lines; keep −1 + √6 > 0, S = {−1 + √6} (pick) | as5Q5a |

### The numbers (engine)

All 18 graphs were built on 2026-12-08 with the templates' own checks (probe `as5/probe.ts` + `as5/cases.json`): every target, limit and ⇔ chain accepted.

- `fn_value`: f(0) = 0 + 1 + 2/(0 − 1) = −1.
- `fn_limit_lines`: −1 at 0⁻ (piece 1), −1 at 0⁺ (piece 2), −∞ at −∞, +∞ at +∞; f(x) − (x + 1) → 0 at −∞ (goal 2/(x − 1)); f(x) − (x − 2) → 0 at +∞ (goal 3/(√(x² + 2x + 4) + x + 1)); f(x)/x → 1 at ±∞; f(x) − x → −2 at +∞, → 1 at −∞.
- `fn_rewrite`: √(x² + 2x + 4) − 3 − (x − 2) = 3/(√(x² + 2x + 4) + x + 1) (the denominator > 0 on ℝ, since √((x + 1)² + 3) > |x + 1|).
- `fn_relation`: f(x) − (x + 1) < 0 on ]−∞, 0]; f(x) − (x − 2) > 0 on ]0, +∞[.
- `fn_equiv`: on ]−∞, 0], x + 1 + 2/(x − 1) = 0 ⇔ x² + 1 = 0; on ]0, +∞[, √(x² + 2x + 4) − 3 = 0 ⇔ x = −1 + √6 (≈ 1,449).
- The corrigé agrees with the engine on every value (no typo found).

### Steps, facts, pictures (D113)

- **1.a** Fact: 0 ≤ 0, so f(0) uses the first piece; each one-sided limit uses the piece of its side and has no forme indéterminée (replace). Picture: `FunctionPlot` of a model piecewise curve (two pieces meeting) — a model, never f. Slip: `as5_wrong_piece` (f(0) from the second piece, √4 − 3 also −1: so the slip is the sign, 0 + 1 + 2 = 3, `as5_den_sign`).
- **1.b** Fact: left limit = right limit = f(0), so the limit exists and the two pieces join. Picture: model piecewise curve that joins. Slip: «no limit because two formulas» (`as5_two_formulas`).
- **2.a / 3.a** Fact: no forme indéterminée: (−∞) + 0 = −∞; √ of +∞ is +∞. Small table «terme | limite».
- **2.b / 3.c** Fact: f(x) − (droite) → 0 is the definition of an asymptote; the sign of the difference gives the position. Picture: `FunctionPlot` of a model with its oblique asymptote.
- **3.b** Fact: multiply by the quantité conjuguée √A + B; (√A)² − B² = A − B². Slip: `(x + 1)² = x² + 1`.
- **4.a** Fact: f(x)/x → a and f(x) − ax → b give y = ax + b. Rule 7: transform first (factorise x under √), then read.
- **4.b** Fact: same a = 1 on both sides, b = 1 at −∞ and −2 at +∞: two parallel, distinct asymptotes.
- **5** Fact: solve on each piece, keep only the roots inside the piece's interval. Picture: a number line with the interval ]0, +∞[.

Similar questions (same structure and twist): models with other numbers (for example g(x) = x − 2 + 3/(x − 1), h(x) = √(x² + 4x + 8) − 2), never a value of this exercise.

### New for the app

Nothing new. Every template and argument exists (B1 not needed).

### Questions for the owner (with a default)

- **Q1. Four sections.** Shared by SE, M, ST, SI (D128). No sin/cos. **Default: in all four chapters.**
- **Q2. The words.** Derja + simple-French twins, `reviewed: false`. **Default: yes.**

### Owner's answer

2026-12-08: parallel batch: nothing new, defaults used.

## Decisions

Deviations from the paper (all within existing templates; nothing new for the app):

- **1.a** is three board questions: f(0) (`fn_value`), the limit at 0 on the left (`fn_limit_lines`, first expression) and on the right (`fn_limit_lines`, second expression). Splitting by side keeps «which expression» a visible step.
- **1.b** (continuity at 0) is its own card question (`fn_sketch` picks: compare the two sides, the limit at 0, limit = f(0)).
- **2.b** and **3.c** are each split into «the asymptote» (`fn_limit_lines` on the difference, `given`) and «the position» (`fn_relation`, sign of the difference on the side's interval).
- **4.a** is four questions (f(x)/x then f(x) − x, at +∞ then −∞); **4.b** is one card question comparing the four limits (same a, different b: two parallel distinct asymptotes).
- **5** is two questions: f(x) = 0 on ]−∞, 0] (no solution, x² + 1 = 0) and on ]0, +∞[ (one solution −1 + √6, the negative root is refused).
- Pictures of the oblique asymptotes are difference curves (f(x) − (ax + b) with the asymptote marker at 0): FunctionPlot has no slanted-line marker.
- No «Bientôt» question.
- Help (stage 3): every ladder written for this exercise; examples use their own functions (x + 4 + 12/(x − 7), √(x² + 40), √(16x² + 7x), x² + 7…) so no value of the exercise or of a similar question appears.

## Tutor notes

For `TUTOR_NOTES['3s-asymptotes-ex5']` in `src/ai/packs/notes.ts` (stage 4). English, `hybridOnly: true`. f is piecewise: f(x) = x + 1 + 2/(x − 1) for x ≤ 0, f(x) = √(x² + 2x + 4) − 3 for x > 0. Every question names which expression it uses; the commonest slip of the exercise is using the other one.

- **as5Q1a1** (f(0)): 0 ≤ 0 so the first expression; the denominator is 0 − 1 = −1, f(0) = 1 − 2 = −1. Slip: reading 0 − 1 as 1 (gives 3). Picture: FunctionPlot of x + 1 + 2/(x − 1) on [−6, 0] with a point at 0.
- **as5Q1a2** (limit at 0⁻): first expression, rational with x − 1 ≠ 0 near 0, substitute: −1. Slip: calling it a forme indéterminée. Picture: same plot, point at 0; LimitExplorer from the left if he wants to slide.
- **as5Q1a3** (limit at 0⁺): second expression, √4 − 3 = −1. Slip: √4 − 3 read as −5 (root forgotten or sign). Picture: FunctionPlot of √(x² + 2x + 4) − 3 on [0, 4] with a point at 0.
- **as5Q1b** (continuity at 0): both sides −1 and f(0) = −1, so the limit exists and equals f(0). Slips: one side is enough; «two expressions, so no limit». Picture: none needed; the two plots above meet at (0, −1).
- **as5Q2a** (limit at −∞): x + 1 → −∞, 2/(x − 1) → 0: not a forme indéterminée, −∞. Slip: the fraction «goes to infinity» because its denominator does. Picture: FunctionPlot of the first expression on [−30, 0].
- **as5Q2b1** (Δ : y = x + 1 at −∞): f(x) − (x + 1) = 2/(x − 1) → 0. Slip: the numerator 2 taken as the limit. Picture: FunctionPlot of 2/(x − 1) on [−30, 0] with the asymptote marker at 0.
- **as5Q2b2** (position at −∞ side): on ]−∞, 0], x − 1 < 0 so 2/(x − 1) < 0: 𝒞 below Δ. Picture: FunctionPlot of 2/(x − 1) with colorBySign. Slip: «negative means above».
- **as5Q3a** (limit at +∞): everything under the root → +∞, √ → +∞, minus 3 changes nothing. Picture: FunctionPlot of the second expression on [0, 30].
- **as5Q3b** (conjugate): f(x) − (x − 2) = √(x² + 2x + 4) − (x + 1); multiply and divide by √(x² + 2x + 4) + x + 1 (> 0 for x > 0); numerator (x² + 2x + 4) − (x + 1)² = 3. Slips: squaring the difference; (x + 1)² = x² + 1 (gives (2x + 3)/…). No picture; show (√13 − 3)(√13 + 3) = 4.
- **as5Q3c1** (Δ′ : y = x − 2 at +∞): 3 over a sum → +∞, so → 0. Picture: FunctionPlot of 3/(√(x² + 2x + 4) + x + 1) on [0, 30] with the asymptote marker at 0.
- **as5Q3c2** (position at +∞ side): numerator and denominator positive, 𝒞 above Δ′. Picture: same difference with colorBySign.
- **as5Q4a1** (f(x)/x at +∞ → 1): forme indéterminée ∞/∞; for x > 0, √(x² + 2x + 4) = x√(1 + 2/x + 4/x²). Slip: «f → +∞ so f(x)/x → +∞». Picture: FunctionPlot of f(x)/x on [1, 60] with the asymptote marker at 1.
- **as5Q4a2** (f(x) − x at +∞ → −2): reuse 3.b: f(x) − x = 3/(√… + x + 1) − 2. Slips: dropping the −2 (answer 0); calling −2 a slope. Picture: FunctionPlot of f(x) − x on [1, 60], asymptote marker at −2.
- **as5Q4a3** (f(x)/x at −∞ → 1): divide each term by x: 1 + 1/x + 2/(x(x − 1)). Picture: FunctionPlot of f(x)/x on [−60, −1], asymptote marker at 1.
- **as5Q4a4** (f(x) − x at −∞ → 1): 1 + 2/(x − 1) → 1. Slip: answer 0 (constant lost). Picture: FunctionPlot of f(x) − x on [−60, −1], asymptote marker at 1.
- **as5Q4b** (compare): same a = 1 on both sides, b = 1 at −∞ and b = −2 at +∞: Δ and Δ′ are parallel and distinct, and they are the asymptotes found in 2 and 3. Slips: swapping the sides; a finite f(x)/x read as a horizontal asymptote.
- **as5Q5a** (f(x) = 0 on ]−∞, 0]): x − 1 ≠ 0, multiply: (x + 1)(x − 1) + 2 = 0 ⟺ x² + 1 = 0, no solution. Slips: x² = 1 (sign of the 1); taking −1 «because it is in the interval» without checking. Picture: FunctionPlot of the first expression on [−6, 0] with an hline at 0 (the curve stays below the axis).
- **as5Q5b** (f(x) = 0 on ]0, +∞[): isolate the root, both sides ≥ 0, square: x² + 2x − 5 = 0, roots −1 ± √6, keep −1 + √6 > 0. Slips: keeping both roots (−1 − √6 belongs to the other expression's side); squaring before isolating. Picture: FunctionPlot of the second expression on [0, 4] with an hline at 0 and a vline at about 1.449.

## Open questions

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
