# 3s-derivee-ex2

- Chapter: `3s-se.fonction-derivee` (Fonction dérivée, year 3s, sciences-experimentales)
- Also for (D128 sharing, linked by the coordinator at registration): `3s-m.fonction-derivee`. Shared exercise: no `"section"` in the JSON.
- Subject: analysis
- Source: our own exercise, `3sab-fd-2` in `docs/exercises/3se/T1_CH06_FONCTION_DERIVEE.md` (Exercice 2, «une porte sous une arche», basic level), with its corrigé.
- Model in the app: `3s-derivee-ex3` (same chapter, built and Ready) for the shape; questions built from `4s-ln-ex2` (`lxA1a` derivative, `lxB2b` table, `lxA2` value), `3s-asymptotes-ex5` (`as5Q3b` rewrite) and `3s-limites-ex4` (`lm4Q4b`, `fn_equiv` with `set: true`). Structure only; every sentence is ours.
- Question-id prefix: `fd2` (batch D1, round 3).
- Stage: 0.
- Generator: `fd2/` in the batch's side-session notes folder (edit the .py, never the JSON by hand).

## Stage 0: the plan

### The exercise, as printed (source)

Le plan est muni d'un repère orthonormé (O, i, j) (unité : 1 m). L'entrée d'un hangar a la forme d'une arche : c'est la partie de la parabole 𝒫 d'équation y = 12 − x² située au-dessus de l'axe des abscisses, qui représente le sol.
On veut placer dans cette entrée une porte rectangulaire KHMN : pour un réel x de ]0, 2√3[, on considère les points M(x, 12 − x²) et N(−x, 12 − x²) de 𝒫, et les points H(x, 0) et K(−x, 0) du sol.

1. a) Vérifier que 𝒫 coupe l'axe des abscisses aux points d'abscisses −2√3 et 2√3.
   b) Montrer que l'aire de la porte est S(x) = 24x − 2x³ et que son périmètre est p(x) = −2x² + 4x + 24.
2. a) Étudier les variations de la fonction S sur ]0, 2√3[.
   b) En déduire les dimensions de la porte d'aire maximale, et cette aire maximale.
3. Étudier les variations de la fonction p sur ]0, 2√3[. Quelles sont les dimensions de la porte de périmètre maximal ? Est-ce la même porte qu'au 2. b) ?

**In the app the area is f(x) and the perimeter g(x)** (deviation, see Q1 below): the templates take a function letter among f, g, h, k, u, v, φ, ψ; S is also the letter of a solution set (S = {…}) on the ⇔ lines, and p is not in the list. The statement in the app says «On note f(x) l'aire de la porte et g(x) son périmètre».

In the JSON: a `statement` (the arch, the door, the points: what all questions share), then one paper part whose `intro` pins the parabola y = 12 − x² (D113 rule 1: the function on screen). Questions 2 and 3 pin f and g in their own intro lines.

### The questions: one app question per board step (10, none «Bientôt»)

| Paper | Id | Template | Cards (plan) | What he writes or picks | Uses |
|---|---|---|---|---|---|
| 1.a | `fd2Q1a` | `fn_equiv` `set: true`, start 12 − x² = 0, goals x² = 12, S = {−2√3 ; 2√3} | rewrite, solve, conclude | 𝒫 cuts the axis ⇔ y = 0 (pick); 12 − x² = 0 ⇔ x² = 12 ⇔ S (lines); the two points (−2√3, 0), (2√3, 0) (pick) | — |
| 1.b | `fd2Q1b1` | `fn_rewrite` ref 2x(12 − x²), target 24x − 2x³ | idea, rewrite, conclude | width KH = 2x, height HM = 12 − x², area = width × height (pick); f(x) = 2x(12 − x²) = 24x − 2x³ (line); conclusion (pick) | fd2Q1a |
| 1.b | `fd2Q1b2` | `fn_rewrite` ref 2(2x + 12 − x²), target −2x² + 4x + 24 | idea, rewrite, conclude | perimeter = 2(width + height) (pick); the line; conclusion (pick) | fd2Q1b1 |
| 2.a | `fd2Q2a1` | `fn_derivative` 24x − 2x³ → 6(2 − x)(2 + x), goals 24 − 6x², 6(4 − x²) | rule, inner, derive | a polynomial: derive term by term (pick); (x³)′ = 3x² (line); f′(x) down to the factorised form (lines) | fd2Q1b1 |
| 2.a | `fd2Q2a2` | `fn_variation` top f(2) = 32 | sign, top, ends, table | on ]0, 2√3[, 2 + x > 0 so f′ has the sign of 2 − x (pick); f(2) = 32 (line); f → 0 at both ends (pick); the table, max 32 at 2 (pick) | fd2Q2a1 |
| 2.b | `fd2Q2b` | `fn_value` f(2) = 32 | replace, value, conclude | replace x by 2 in every term (pick); f(2) = 48 − 16 = 32 (line); the door 4 m × 8 m, area 32 m² (pick) | fd2Q2a2 |
| 3 | `fd2Q3a1` | `fn_derivative` −2x² + 4x + 24 → 4(1 − x), goal −4x + 4, `derivative: g'` | rule, inner, derive | term by term (pick); (x²)′ = 2x (line); g′(x) = −4x + 4 = 4(1 − x) (lines) | fd2Q1b2 |
| 3 | `fd2Q3a2` | `fn_variation` top g(1) = 26 | sign, top, ends, table | g′ has the sign of 1 − x (pick); g(1) = 26 (line); ends 24 and 8√3 (pick); the table, max 26 at 1 (pick) | fd2Q3a1 |
| 3 | `fd2Q3b` | `fn_value` g(1) = 26 | replace, value, conclude | replace (pick); g(1) = −2 + 4 + 24 = 26 (line); the door 2 m × 11 m, perimeter 26 m (pick) | fd2Q3a2 |
| 3 | `fd2Q3c` | `fn_value` g(2) = 24 | replace, value, conclude | replace (pick); g(2) = −8 + 8 + 24 = 24 (line); not the same door: the door of 2.b (x = 2) has perimeter 24 < 26 (pick) | fd2Q2b, fd2Q3b |

### The numbers (engine)

All 10 graphs and their 20 similar-question graphs built on 2026-12-08 with the templates' own checks (probe `fd2/probe.ts` + `fd2/cases.json` in the notes folder: 30 OK, 0 refused).

- `fn_equiv` set: 12 − x² = 0 ⇔ x² = 12 ⇔ S = {−2√3 ; 2√3}.
- `fn_rewrite`: 2x(12 − x²) = 24x − 2x³; 2(2x + 12 − x²) = −2x² + 4x + 24.
- `fn_derivative`: f′(x) = 24 − 6x² = 6(4 − x²) = 6(2 − x)(2 + x); g′(x) = −4x + 4 = 4(1 − x).
- `fn_variation`: f(2) = 32 (forms 48 − 16, 24·2 − 2·8); g(1) = 26 (forms −2 + 4 + 24).
- `fn_value`: f(2) = 32, g(1) = 26, g(2) = 24.
- Ends (pick cards, from the corrigé, values the template does not compute): f(0) = 0, f(2√3) = 0; g(0) = 24, g(2√3) = 8√3 ≈ 13,86. The corrigé agrees with the engine on every value (no typo found).

### Steps, facts, pictures (D113)

- **fd2Q1a** Fact: a curve cuts the x-axis where y = 0. Picture: `FunctionPlot` of a model arch h(x) = 8 − 2x² (never 𝒫) with its two crossing points. Slips: only the positive root (`fd2_one_root`), √12 = 6 (`fd2_sqrt_half`).
- **fd2Q1b1/b2** Fact: the width is the distance from K to H, 2x; the height is the ordinate of M, 12 − x². Picture: `FunctionPlot` of a model arch with its rectangle drawn by markers (points ±a on the axis and on the curve). Slips: width x instead of 2x (`fd2_half_width`), perimeter as width + height (`fd2_half_perimeter`).
- **fd2Q2a1/Q3a1** Fact: the derivative of a polynomial, term by term: (axⁿ)′ = n·a·xⁿ⁻¹, the constant disappears. Picture: `TangentSlope` on a model cubic. Slips: `power_keeps_exponent`, `constant_derivative_kept`.
- **fd2Q2a2/Q3a2** Fact: on ]0, 2√3[, 2 + x > 0 so the sign of f′ is the sign of 2 − x; the ends are values (polynomials are continuous). Picture: `FunctionPlot` of a model with `colorBySign` or its top marked. Slips: the sign of −x² read without the interval, ends read at ±∞ instead of 0 and 2√3 (`fd2_ends_infinity`).
- **fd2Q2b/Q3b/Q3c** Fact: replace x in every term; then translate x into the door (width 2x, height 12 − x²). Picture: the model arch with the door. Slips: width x (`fd2_half_width` again), «the same door».

Similar questions (one same, one twist each, all probed): arches y = 9 − x² and y = 8 − 2x² for 1.b; h(x) = 54x − 2x³ and k(x) = x³ − 27x for 2; h(x) = −2x² + 8x + 10 and k(x) = 3x² − 6x + 1 for 3; 18 − x² = 0 and 2x² − 16 = 0 for 1.a.

### New for the app

Nothing new. Every template, argument (`set: true` from B1, `derivative: "g'"`, `fn_value` from pack A) and component exists. New slips go in our own misconceptions file.

### Questions for the owner (with a default)

- **Q1. The letters f and g instead of S and p.** The templates read only f, g, h, k, u, v, φ, ψ as function letters (S is a solution set on the board). **Default: f(x) for the area, g(x) for the perimeter, said once in the statement.** Using S and p would need a change of the letter list in the engine, for every exercise.
- **Q2. Two sections.** Shared by SE and M (D128). **Default: in both chapters.**
- **Q3. The words.** Derja + simple-French twins, `reviewed: false`. **Default: yes.**

### Owner's answer

2026-12-08: parallel batch: nothing new, defaults used.

## Decisions

- **Names f and g instead of S and p** (owner question Q1, default kept): the engine takes only f, g, h, k, u, v, φ, ψ as function names. The area is f, the perimeter is g; the part openings say so once, and each question's text step shows the function as math.
- **Paper 2.a split** into fd2Q2a1 (f′, fn_derivative) and fd2Q2a2 (the table, fn_variation). **Paper 3 split** into four: fd2Q3a1 (g′), fd2Q3a2 (the table), fd2Q3b (the door 2 m × 11 m), fd2Q3c (the comparison: g(2) = 24 < 26, so not the same door). 10 board questions in all, none «Bientôt».
- **The arch is pinned** in the part openings as y = 12 − x², the half-width x lives on [0 ; 2√3].
- **Table ends are picks, not lines**: f → 0 at both ends; g → 24 at 0 and 8√3 at 2√3.
- **Help models** (never the exercise's own functions): ARCH/DOOR h(x) = 7 − x², CUBIC h(x) = 48x − x³ with u = h′ in colorBySign, PARA k(x) = −x² + 6x + 5 with v = k′, BIG h(x) = 150x − 2x³, PER k(x) = −x²/2 + 4x + 42. Example numbers avoid every similar question's values ((5√2)² = 50, not 18).
- **Bientôt: none.** Nothing new for the app; templates fn_equiv (set: true, pack B1), fn_rewrite, fn_derivative, fn_variation, fn_value (pack A) as they are.
- Generators (not in the repo): `fd2/` in the batch notes folder; `python3 fd2/gen_trips.py` (reruns gen_ex) then `python3 fd2/gen_help.py`.

## Tutor notes

For `TUTOR_NOTES['3s-derivee-ex2']` in `src/ai/packs/notes.ts` (stage 4, written when it is this exercise's turn; all `hybridOnly: true`). Arch y = 12 − x², rectangle of half-width x ∈ [0 ; 2√3], area f(x) = 2x(12 − x²), perimeter g(x) = 2(2x + 12 − x²).

- **fd2Q1a** (fn_equiv, set): the arch cuts the x-axis where 12 − x² = 0 ⇔ x² = 12 ⇔ S = {−2√3 ; 2√3}. Confusions: x and y swapped (fd2_axis_swap), the top point taken as a cut (fd2_above_not_cut), only 2√3 (fd2_one_root), √12 read as 6 (fd2_sqrt_half). Picture: FunctionPlot of the model arch h = 7 − x² with its two cut points (ARCH), never 12 − x².
- **fd2Q1b1** (fn_rewrite, area): width 2x, height 12 − x², f(x) = 2x(12 − x²) = 24x − 2x³. Confusions: width x (fd2_half_width, mut.fd2_width_once), width + height (fd2_area_sum), the domain forgotten (fd2_domain_forgotten). Picture: DOOR (model arch with a rectangle drawn by vlines and an hline).
- **fd2Q1b2** (fn_rewrite, perimeter): g(x) = 2(2x + 12 − x²) = −2x² + 4x + 24. Confusions: half the perimeter (fd2_half_perimeter, mut.fd2_half_perimeter), area and perimeter mixed (fd2_area_perimeter_mixed). Picture: DOOR with the four sides.
- **fd2Q2a1** (fn_derivative): f′(x) = 24 − 6x² = 6(4 − x²) = 6(2 − x)(2 + x). Confusions: the power kept or lost (mut.fd2_power_keeps, mut.fd2_power_lost), the constant or linear term kept (mut.fd2_constant_kept, mut.fd2_linear_kept), the cube derived as a square (mut.fd2_cube_as_square), a quotient rule where there is none (fd2_rule_quotient). Picture: FunctionPlot CUBIC h = 48x − x³ and its derivative u in colorBySign.
- **fd2Q2a2** (fn_variation, top f(2) = 32): on [0 ; 2√3], 2 + x > 0 so the sign is the sign of 2 − x; ends f(0) = 0 and f(2√3) = 0; up then down, maximum 32 at 2. Confusions: the whole of ℝ studied (fd2_interval_ignored), ends at ±∞ (fd2_ends_infinity), arrows swapped (fd2_arrow_swap), maximum at an end (fd2_max_at_end), sign of only one factor (fd2_factor_sign_only). Picture: CUBIC_D (colorBySign) then CUBIC with its top point.
- **fd2Q2b** (fn_value): the biggest area is f(2) = 32 m², the door is 4 m wide and 12 − 4 = 8 m high. Confusions: width 2 (fd2_half_width), the square door (fd2_square_door), m instead of m² (fd2_area_unit), f′(2) given (fd2_value_of_derivative). Picture: DOOR with its best rectangle; BIG for «Explique autrement».
- **fd2Q3a1** (fn_derivative): g′(x) = −4x + 4 = 4(1 − x). Confusions: mut.fd2_square_derivative, mut.fd2_constant_kept, mut.fd2_square_of_negative. Picture: PARA k = −x² + 6x + 5 with v = k′ in colorBySign.
- **fd2Q3a2** (fn_variation, top g(1) = 26): sign of 1 − x; ends g(0) = 24, g(2√3) = 8√3; maximum 26 at 1. Confusions: affine sign swapped (fd2_affine_sign_swap), ends copied from f (fd2_ends_copied), one term only at an end (fd2_end_one_term), (2√3)² slips (fd2_square_of_negative). Picture: PARA_D then PARA / PER.
- **fd2Q3b** (fn_value): g(1) = 26 m, the door 2 m wide and 11 m high. Confusions: height constant (fd2_height_constant), the half width (fd2_half_width). Picture: DOOR.
- **fd2Q3c** (fn_value, comparison): the door of 2.b has x = 2, its perimeter is g(2) = 24 < 26, so the two answers are not the same door. Confusions: same door assumed (fd2_same_door), 24 > 26 or comparing areas with perimeters (fd2_compare_wrong, fd2_area_perimeter_mixed). Picture: FunctionPlot of the model h and k extras side by side, never f and g.

## Open questions

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
