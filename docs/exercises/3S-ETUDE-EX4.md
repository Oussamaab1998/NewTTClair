# 3s-etude-ex4

- Chapters (D128, shared; linked by the coordinator at registration): `3s-se.etude-de-fonctions` (first), `3s-m.etude-de-fonctions`, `3s-st.etude-de-fonctions`, `3s-si.etude-fonctions-polynomes`, `3s-si.etude-fonctions-rationnelles`. Shared: the exercise JSON has no `section` line.
- Subject: analysis. Shared with SI: no sin/cos/tan (none in the exercise).
- Source: our own exercise, `3sab-etu-4` in `docs/exercises/3se/T1_CH07_ETUDE_DE_FONCTIONS.md` (Exercice 4, «Questions à choix multiples et étude d'une fonction homographique»), with its corrigé.
- Models in the app (structure only; the words follow `4s-ln-ex2`, `bac2022c-ex4` and the D1 exercises): `3s-se-etude-fonctions-ex1` (`ef1Q1a` domain, `ef1Q1b` rewrite, `ef1Q2a3/4` limits at the pole, `ef1Q3a` derivative, `ef1Q4` centre of symmetry, `ef1Q6` sketch), `3s-se-fonction-derivee-ex1` `fd1A2a` (variation table of a homographic function, no top), `3s-asymptotes-ex5` `as5Q1a1` (fn_value) and `as5Q5a` (fn_equiv f(x) = 0), `3s-derivee-ex3`.
- Question-id prefix: `et4` (batch D1, round 3).
- Stage: 4 (registered by the coordinator; `check:exercise` says «Ready», 2026-12-08).

## Stage 0: the plan

### The exercise, as printed

**Partie A.** Pour chaque question, une seule réponse est exacte. Indiquer laquelle, avec justification.
1. La courbe de la fonction x ↦ x² − 4x + 1 admet pour axe de symétrie la droite d'équation : a) x = −2, b) x = 2, c) y = 2.
2. La courbe de la fonction h : x ↦ x³ − 3x² + 2 admet pour centre de symétrie le point : a) (0, 2), b) (1, 0), c) (2, −2).
3. La fonction k : x ↦ −(x − 1)³ est : a) strictement croissante sur ℝ, b) strictement décroissante sur ℝ, c) ni croissante ni décroissante sur ℝ.

**Partie B.** Soit f la fonction définie par f(x) = (2x + 3)/(x + 1), et 𝒞 sa courbe dans un repère orthonormé.
1. a) Déterminer D_f. b) Vérifier que pour tout x de D_f : f(x) = 2 + 1/(x + 1).
2. a) Calculer les limites de f en −∞, en +∞, à gauche et à droite en −1. b) En déduire que 𝒞 admet deux asymptotes, dont on donnera des équations.
3. a) Calculer f′(x) et dresser le tableau de variation de f. b) Montrer que le point I(−1, 2) est un centre de symétrie de 𝒞.
4. a) Déterminer les points d'intersection de 𝒞 avec les axes du repère. b) Tracer les asymptotes et 𝒞.

In the JSON: no `statement`. Partie A is three paper parts («Partie A, question 1/2/3»), each with its own function as its `math` line, because the board pins one function per part (D113 rule 1) and Partie A has three functions. The QCM sentence opens each of them. Partie B is one part, f pinned.

### The questions: one app question per board step (15, none «Bientôt»)

| Paper | Id | Template | What he writes or picks | Uses |
|---|---|---|---|---|
| A.1 | `et4A1` | `fn_rewrite` ref (4 − x)² − 4(4 − x) + 1, target x² − 4x + 1 | the rule f(2a − x) = f(x) with a = 2 (pick); p(4 − x) computed down to x² − 4x + 1 (line); answer b) x = 2 (pick) | — |
| A.2 | `et4A2` | `fn_rewrite` ref h(2 − x), target −(x³ − 3x² + 2) | the rule h(2a − x) = 2b − h(x) with (1, 0) (pick); h(2 − x) down to −h(x) (line); answer b), the wrong answers refuted (feedback of their cards) (pick) | — |
| A.3 | `et4A3` | `fn_variation` −(x − 1)³ (no top) | k′(x) = −3(x − 1)² ≤ 0, zero only at 1 (sign pick); the ends (pick); answer b) strictly decreasing (table pick) | — |
| B.1.a | `et4B1a` | `fn_equiv` start x + 1 = 0, goal x = −1 | x + 1 = 0 (pick); x = −1 (line); D_f = ℝ ∖ {−1} (pick) | — |
| B.1.b | `et4B1b` | `fn_rewrite` (2x + 3)/(x + 1) → 2 + 1/(x + 1), exclude −1 | the idea (pick); the line; conclusion (pick) | B1a |
| B.2.a | `et4B2a1` | `fn_limit_lines` at −∞, value 2, goal 2 + 1/(x + 1) | the form of 1.b (line); 2 (lim line); y = 2 asymptote at −∞ (pick) | B1b |
| B.2.a–b | `et4B2a2` | `fn_limit_lines` at +∞, value 2 | same; y = 2 asymptote horizontale at −∞ and +∞ (pick: paper 2.b) | B1b, B2a1 |
| B.2.a | `et4B2a3` | `fn_limit_lines` at −1⁻, value −∞ | sign of x + 1 on the left (pick); −∞ (lim line); interpret (pick) | B1b |
| B.2.a–b | `et4B2a4` | `fn_limit_lines` at −1⁺, value +∞ | sign on the right (pick); +∞; x = −1 asymptote verticale (pick: paper 2.b) | B2a3 |
| B.3.a | `et4B3a1` | `fn_derivative` target −1/(x + 1)², inner 1 of x + 1 | quotient rule (pick); (x + 1)′ = 1; f′(x) = −1/(x + 1)² | — |
| B.3.a | `et4B3a2` | `fn_variation` f (no top) | f′ < 0 on D_f (pick); the ends 2, −∞, +∞, 2 (pick); the table, decreasing on each interval, not on D_f (pick) | B2a*, B3a1 |
| B.3.b | `et4B3b` | `fn_rewrite` ref f(−2 − x), target 4 − f(x) | the rule with I(−1, 2) and −2 − x ∈ D_f (pick); f(−2 − x) down to 4 − f(x) (line); I centre (pick) | B1b |
| B.4.a | `et4B4a1` | `fn_value` f(0) = 3 | replace x by 0 (pick); 3 (line); the point (0, 3) on (Oy) (pick) | — |
| B.4.a | `et4B4a2` | `fn_equiv` f(x) = 0 ⇔ 2x + 3 = 0 ⇔ x = −3/2, exclude −1 | a quotient is 0 when its top is 0 (pick); lines; the point (−3/2, 0) on (Ox) (pick) | B1a |
| B.4.b | `et4B4b` | `fn_sketch` f | asymptotes (pick); symmetry I (pick); the curve (pick) | all |

Paper 2.b has no question of its own: its two asymptotes are the interpret picks of `et4B2a2` (y = 2) and `et4B2a4` (x = −1), as `nd6Q4a3` carries its paper 4.b. Paper 3.a is two questions (derivative, then table: D113 rule 7).

### The numbers (engine)

All 15 graphs and their similar-question graphs built with the templates' own checks on 2026-12-08 (`et4/probe.ts` + `et4/cases.json` in the shared notes folder).

- p(4 − x) = x² − 4x + 1 (`fn_rewrite`, also (2 − x)² − 3): axis x = 2.
- h(2 − x) = −(x³ − 3x² + 2) (`fn_rewrite`): centre (1, 0), since h(1) = 0.
- k′(x) = −3(x − 1)² (`fn_variation` sign): strictly decreasing.
- D_f: x + 1 = 0 ⇔ x = −1; f(x) = 2 + 1/(x + 1) (x ≠ −1).
- lim(±∞) f = 2; lim(−1⁻) = −∞; lim(−1⁺) = +∞.
- f′(x) = −1/(x + 1)² (`fn_derivative`, inner 1 of x + 1).
- f(−2 − x) = 4 − f(x) (`fn_rewrite`, also (2x + 1)/(x + 1)): centre I(−1, 2).
- f(0) = 3 (`fn_value`); f(x) = 0 ⇔ x = −3/2 (`fn_equiv`, exclude −1).
- The corrigé agrees with the engine on every value.

Similar questions: g(x) = (x + 4)/(x + 2) = 1 + 2/(x + 2) (same structure) and h(x) = (x − 5)/(x − 1) = 1 − 4/(x − 1) (twist: increasing) for Partie B; their own small functions for Partie A.

### Steps, facts, pictures (D113)

- **A1** Fact: x = a is an axis when f(2a − x) = f(x); the vertex of the parabola is at x = 2. Picture: `FunctionPlot` of a model parabola with its axis. Slips: axis written y = …, the sign of a.
- **A2** Fact: (a, b) is a centre when h(2a − x) + h(x) = 2b. Picture: `FunctionPlot` of a model cubic and its centre. Slips: a point of the curve taken for a centre, the centre at the origin.
- **A3** Fact: k′ ≤ 0 and zero at one point only ⇒ strictly decreasing. Picture: `FunctionPlot` of a model cube curve with its flat point.
- **B1a/B1b** Fact: the denominator is not 0; 2(x + 1) + 1 = 2x + 3.
- **B2a1–4** Fact: 1/(x + 1) → 0 at ±∞; near −1 its sign decides. Picture: `FunctionPlot` of a model hyperbola with its asymptotes. Slips: the ratio of constants 3/1, the sign at the pole.
- **B3a1/B3a2** Fact: (u/v)′ = (u′v − uv′)/v²; f′ < 0 on each interval, but f is not decreasing on D_f (f(−2) = 1 < f(0) = 3). Slips: the quotient sign, the denominator not squared, «decreasing on D_f».
- **B3b** Fact: f(2a − x) + f(x) = 2b with (−1, 2). Slip: the centre taken at the origin (impaire).
- **B4a1/B4a2** Fact: on (Oy) x = 0; on (Ox) y = 0 and a quotient is 0 when its numerator is.
- **B4b** Fact: draw the asymptotes, place the points, two branches symmetric about I.

### New for the app

Nothing new. Every template and argument exists. New slips go in our own misconceptions file.

### Questions for the owner (with a default)

- **Q1. Partie A as three parts.** The board pins one function per part, so Partie A is printed as three short parts, each with the QCM sentence and its function. **Default: yes.**
- **Q2. Paper 2.b folded into the limit questions** (their interpret picks), as `nd6Q4a3` does. **Default: yes.**
- **Q3. The words.** Derja + simple-French twins, `reviewed: false`. **Default: yes.**

### Owner's answer

2026-12-08: parallel batch: nothing new, defaults used.

## Decisions

Deviations from the printed paper, all within the stage 0 plan (no new piece for the app):

- **Partie A is three paper parts** («Partie A, question 1/2/3»), each with the QCM sentence and its own function, because the board pins one function per part. The function of A.1 is named `g` on the board (the paper leaves it unnamed; templates take one letter among f, g, h, k, u, v).
- **A.3 is one `fn_variation` question** (no `fn_derivative` step): k′(x) = −3(x − 1)² is shown in the sign pick.
- **Paper 2.b has no question of its own**: y = 2 is the interpret pick of `et4B2a2`, x = −1 that of `et4B2a4`.
- **Paper 3.a is two questions**: `et4B3a1` (derivative) and `et4B3a2` (table). `et4B3a1` is worded «Montrer que f′(x) = −1/(x + 1)²» rather than «Calculer f′(x)», because `fn_derivative` shows its target as given.
- **Paper 4.a is two questions**: `et4B4a1` (Oy, `fn_value`) and `et4B4a2` (Ox, `fn_equiv`).
- 15 app questions, none «Bientôt». A3, B3a2 and B4b (led by picks only) have no similar question, like `fd1A2a` and `ef1Q6`: on a graph with no node, a similar question cannot be answered. Similar questions: g(x) = (x + 4)/(x + 2) and h(x) = (x − 5)/(x − 1) for Partie B (the second increasing); small functions of their own for Partie A.
- Help: every example uses its own functions, never f or a similar question's: p(x) = x² + 6x + 5 (axis x = −3), q(x) = x³ + 6x² + 9x + 1 (centre (−2, −1)), m(x) = −2(x + 3)³, r(x) = (5x − 19)/(x − 4) = 5 + 1/(x − 4) (asymptotes x = 4, y = 5, centre (4, 5)). Own help test `src/content/help/3s-etude-ex4.test.ts`.

## Tutor notes

- **et4A1** (axis x = 2 of x² − 4x + 1): picture `FunctionPlot` of p(x) = x² + 6x + 5 with its axis drawn (`vline` at −3): two numbers at the same distance from the axis have the same image. Slips: the axis written y = …, the sign of a, g(−x) used as if the axis were (Oy).
- **et4A2** (centre (1, 0) of x³ − 3x² + 2): picture `FunctionPlot` of q(x) = x³ + 6x² + 9x + 1 with its centre (−2, −1) marked: a half-turn around the point. Slips: a point of the curve taken for a centre, the centre at the origin, centre mixed with axis.
- **et4A3** (k = −(x − 1)³ strictly decreasing): picture `FunctionPlot` of m(x) = −2(x + 3)³ with its flat point marked: the curve flattens at one point and keeps going down. Slips: «a square makes the derivative positive», the flat point read as a change of direction.
- **et4B1a** (D_f): picture `FunctionPlot` of r with its vertical asymptote x = 4: the curve is cut in two at the forbidden value. Slips: the numerator also excluded, x + 1 > 0 (the root rule), the sign of −1.
- **et4B1b** (f(x) = 2 + 1/(x + 1)): picture `FunctionPlot` of r with y = 5 drawn: the number that appears in the new writing is the horizontal line the curve approaches. Slips: the rest kept above x, the domain forgotten.
- **et4B2a1 / et4B2a2** (limits at −∞ and +∞, y = 2): picture `FunctionPlot` of r and its horizontal asymptote: far away the curve sticks to y = 5. Slips: ∞/∞ = 1, the ratio of the constants 3/1, the asymptote written x = ….
- **et4B2a3 / et4B2a4** (limits at −1 on each side, x = −1): picture `FunctionPlot` of r near x = 4: on one side the curve plunges, on the other it shoots up. Slips: the same sign on both sides, replacing x by −1, the curve crossing the vertical line.
- **et4B3a1** (f′(x) = −1/(x + 1)²): pictures `FunctionPlot` of r (descending on each side), of v(x) = x − 4 (slope 1) and of r′ = −1/(x − 4)² (entirely below the axis). Slips: the product rule, u′v and uv′ swapped, the denominator not squared.
- **et4B3a2** (variation table): pictures `FunctionPlot` of r′ (below the axis) and of r (two descending pieces, the right one higher: r(3) = 4 < r(5) = 6). Slips: «decreasing on D_f», the end limits swapped, a sign put at −1.
- **et4B3b** (centre I(−1, 2)): picture `FunctionPlot` of r with both asymptotes: their crossing point (4, 5) is the centre; r(3) + r(5) = 10. Slips: f(−x) (centre at the origin), I expected on the curve, 2 instead of 2b.
- **et4B4a1** (point (0, 3) on (Oy)): picture `FunctionPlot` of r with the point at x = 0 marked (r(0) = 19/4). Slips: y = 0 used for (Oy), the coordinates swapped, the value left as 2 + 1.
- **et4B4a2** (point (−3/2, 0) on (Ox)): picture `FunctionPlot` of r crossing the horizontal axis at 19/5. Slips: the denominator set to zero, the coordinates swapped.
- **et4B4b** (sketch): picture `FunctionPlot` of r with its asymptotes and the point on (Oy): two descending pieces symmetric about the centre. Slips: one asymptote only, the pieces joined across x = −1, the curve drawn going up.

## Open questions

Word choices I was unsure of (all `reviewed: false`):
- «نلمّو» for «on regroupe / on additionne» (the check refuses «نجمعو»).
- «تتسطّح» for «s'aplatit» (the flat point of a cube curve).
- «الأفقية / العمودية» for horizontal / vertical asymptote, next to the French «asymptote».
- «le sommet» and «morceau(x)» kept as French runs (the check refuses «قطعة»).
- «أختها» («its twin») for the symmetric point of a curve point.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
