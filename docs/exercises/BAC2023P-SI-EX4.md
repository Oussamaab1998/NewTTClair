# bac2023p-si-ex4

- Chapter: `4s-si.fonction-exponentielle` (Fonctions exponentielles, year 4s, sciences-informatique). A real bac paper: it keeps its section and is not shared (D128).
- Subject: analysis
- Source: Bac Sciences de l'informatique 2023, session principale, exercice 4 (6 points). Statement: `docs/bac/sciences-informatique/2023-principale-ex4.md`; our corrigé: `docs/exercises/4s/4s-analyse-b/BAC_SI.md` (Exercice B3), checked by `check_bac_si.py`. Index id `4sab-bac-si-exp`, batch D3 round 2 (`docs/content/D_BATCH3.md`).
- Models in the app: `4s-exp-ex3` (the same shape: an auxiliary g with exponentials, limits of f and f(x)/x, f′ = g, the table, `fn_encadrement`, the inflection with `analysis_small`, `fn_tangent`, `fn_sketch`), `3s-derivee-ex3` fd3Q4a (`fn_relation` «g(x) > 0» from a minimum), `bac2025p-si-ex4` (`fn_rewrite` «Vérifier que f(x) = …», then the limit through that form; an SI bac paper), `4sab-int-5` i53b (the area with `comp.AreaUnderCurve`, `int_value` `region`).
- Question-id prefix: `b23si4` (`b23si41a1`, `b23si46`).
- Stage: 0 (plan).

## Stage 0: the plan

### The exercise, as printed

1) Soit la fonction g définie sur ℝ par g(x) = e²ˣ − 2x.
   a) Etudier le sens de variation de la fonction g sur ℝ.
   b) Déduire que pour tout x ∈ ℝ, g(x) > 0.
2) Soit la fonction f définie sur ℝ par f(x) = ½e²ˣ − x² + ½ et (C) sa courbe représentative dans un repère orthonormé (O, i⃗, j⃗).
   a) Déterminer lim_{x→−∞} f(x) et lim_{x→−∞} f(x)/x. Interpréter graphiquement les résultats obtenus.
   b) Vérifier que pour tout x ∈ ℝ*, f(x) = x²[½(eˣ/x)² − 1] + ½.
   c) Calculer lim_{x→+∞} f(x) et montrer que lim_{x→+∞} f(x)/x = +∞. Interpréter graphiquement les résultats obtenus.
3) a) Justifier que f est dérivable sur ℝ et vérifier que pour tout x ∈ ℝ, f′(x) = g(x).
   b) Dresser le tableau de variation de la fonction f.
   c) Montrer que la courbe (C) coupe l'axe des abscisses en un unique point d'abscisse α et que −0,8 < α < −0,7.
4) a) Montrer que le point I(0, 1) est un point d'inflexion pour la courbe (C).
   b) Montrer qu'une équation de la tangente T à (C) au point I est y = x + 1.
5) Dans la figure 2 de l'annexe, tracer la tangente T et la courbe (C).
6) Soit 𝒜 l'aire, en unité d'aire, de la partie du plan limitée par la courbe (C), l'axe des abscisses et les droites d'équations x = 0 et x = 1. Calculer 𝒜.

In the JSON: no `statement` (the paper starts with «1)»). Part 1's intro pins g, part 2's intro pins f (D113 rule 1); questions 3 to 6 sit in part 2, so f stays pinned.

### The questions: one app question per board step (16)

| Paper | Id | Template | Cards | What he writes or picks |
|---|---|---|---|---|
| 1.a | `b23si41a1` | `fn_derivative` | rule, inner, derive | a sum, (e^{u})′ = u′e^{u} (pick); (e²ˣ)′ = 2e²ˣ (line); g′(x) = 2e²ˣ − 2 (line) |
| 1.a | `b23si41a2` | `fn_equiv` | rewrite, solve, conclude | the sign of g′ is the sign of e²ˣ − 1 (pick); 2e²ˣ − 2 > 0 ⇔ e²ˣ > 1 ⇔ 2x > 0 ⇔ x > 0 (⇔ line); g′ < 0 before 0, > 0 after, 0 at 0 (pick) |
| 1.a | `b23si41a3` | `fn_variation`, `at: 0`, top 1 | sign, top, ends, table | g′ changes sign at 0, from 1.a (pick); g(0) = e⁰ − 0 = 1 (line); no limits asked (pick); décroissante then croissante, minimum 1 (pick) |
| 1.b | `b23si41b` | `fn_relation` g(x) > 0 on ℝ, `given` | rewrite, compare, conclude | the minimum 1 in the table (pick); g(x) ≥ g(0) = 1 > 0 (line); conclusion (pick) |
| 2.a | `b23si42a1` | `fn_limit_lines` at −∞ | rewrite, limit, interpret | no forme indéterminée: e²ˣ → 0, −x² → −∞ (pick); −∞ (lim line); look at f(x)/x (pick) |
| 2.a | `b23si42a2` | `fn_limit_lines`, body f(x)/x at −∞ | rewrite, limit, interpret | lim f(x)/x = lim (e²ˣ/(2x) − x + 1/(2x)) (line); +∞ (lim line); branche parabolique de direction (O, j⃗) (pick) |
| 2.b | `b23si42b` | `fn_rewrite`, ref the printed form, target f | idea, rewrite, conclude | develop the bracket, (eˣ/x)² = e²ˣ/x² (pick); x²·e²ˣ/(2x²) − x² + ½ = ½e²ˣ − x² + ½ (line); conclusion (pick) |
| 2.c | `b23si42c1` | `fn_limit_lines` at +∞, goals the 2.b form | rewrite, limit, interpret | lim f = lim x²[½(eˣ/x)² − 1] + ½ (line; (+∞) + (−∞) written as math in the pick before); +∞ (lim line); look at f(x)/x (pick) |
| 2.c | `b23si42c2` | `fn_limit_lines`, body f(x)/x at +∞ | rewrite, limit, interpret | lim f(x)/x = lim (x[½(eˣ/x)² − 1] + 1/(2x)) (line); +∞ (lim line); branche parabolique de direction (O, j⃗) (pick) |
| 3.a | `b23si43a` | `fn_derivative`, `given`, target e²ˣ − 2x | rule, inner, derive | a sum of dérivables (pick); (e²ˣ)′ = 2e²ˣ (line); f′(x) = ½ · 2e²ˣ − 2x = e²ˣ − 2x (line) |
| 3.b | `b23si43b` | `fn_variation` (no extremum) | sign, ends, table | f′ = g > 0 from 1.b (pick); ends −∞ and +∞ from 2.a, 2.c (pick); the table (pick) |
| 3.c | `b23si43c` | `fn_encadrement` on f, [−0,8 ; −0,7] | tvi, signs, frame, conclude | f continue, strictement croissante, f(ℝ) = ℝ ∋ 0 (pick); f(−0,8) < 0 < f(−0,7) (line); −0,8 < α < −0,7 (line); conclusion (pick) |
| 4.a | `b23si44a` | `analysis_small` `inflection`, at 0, value 1 | sign, point, conclude | f″ = g′ changes sign at 0, from 1.a (pick); f(0) = ½ − 0 + ½ = 1 (line); I(0 ; 1) is a point d'inflexion (pick) |
| 4.b | `b23si44b` | `fn_tangent` at 0 (printed goal, `given` built in) | slope, value, line | f′(0) = g(0) = 1 (line); f(0) = 1 (line); y = 1(x − 0) + 1 = x + 1 (line) |
| 5 | `b23si45` | `fn_sketch` | asymptote, top, symmetry | the two branches paraboliques (O, j⃗) (pick); I with T crossing the curve, α ≈ −0,78 (pick); the curve with T (pick) |
| 6 | `b23si46` | `int_value` with `region` (`comp.AreaUnderCurve`) | region, form, primitive, value, (conclude off the plan) | the four borders: (C) on top, the axis below, x = 0 and x = 1 (board); the rule: f > 0 on [0 ; 1] so 𝒜 = ∫₀¹ f (pick); F(x) = ¼e²ˣ − x³/3 + x/2 (line); F(1) − F(0) = e²/4 − 1/12 (line); 𝒜 = e²/4 − 1/12 ≈ 1,76 u.a. (pick, after the value card) |

None is «Bientôt». No `extend` row (the 12 gap-map rows are `ok`; question 6 flipped by pack D area on 2026-12-11).

### The numbers (engine, probe of 2026-12-11, notes folder `b23si4/c1.json`)

All 16 graphs build (`buildGraphFor`), and the right lines are credited:
- `fn_derivative`: g′(x) = 2e²ˣ − 2 (inner 2e²ˣ; slip «e²ˣ − 2», the forgotten 2 of the inner derivative, is named); f′(x) = e²ˣ − 2x from «½·2e²ˣ − 2x».
- `fn_equiv`: 2e²ˣ − 2 > 0 ⇔ e²ˣ > 1 ⇔ 2x > 0 ⇔ x > 0.
- `fn_variation`: g(0) = 1 (`top: [1, 1]`, «e⁰ − 2·0 = 1» credited); f has no extremum.
- `fn_relation`: «g(x) ≥ g(0) = 1 > 0» credited; «g(x) ≥ 1» alone is support.
- `fn_limit_lines`: f → −∞ at −∞; f(x)/x = e²ˣ/(2x) − x + 1/(2x) → +∞ at −∞; f → +∞ at +∞ through x²[½(eˣ/x)² − 1] + ½; f(x)/x = x[½(eˣ/x)² − 1] + 1/(2x) → +∞ at +∞.
- `fn_rewrite`: the developed line ends on ½e²ˣ − x² + ½ (credited).
- `fn_encadrement`: f(−0,8) ≈ −0,039 < 0 < f(−0,7) ≈ 0,133; α ≈ −0,778 (bisection, matches «α ≈ −0,78» in the corrigé).
- `analysis_small` inflection: f(0) = 1, f″ = 2e²ˣ − 2.
- `fn_tangent` at 0: f′(0) = 1, f(0) = 1, T: y = x + 1 («(1)(x − 0) + 1 = x + 1» credited).
- `int_value`: F(x) = e²ˣ/4 − x³/3 + x/2; F(1) − F(0) = e²/4 − 1/3 + 1/2 − 1/4 = e²/4 − 1/12 ≈ 1,764 (region: (C) above the axis on [0 ; 1], checked by `regionOf`).
- The corrigé in BAC_SI.md agrees on every value.

### Facts and pictures (D113)

- 1.a: (e^{u})′ = u′e^{u}, so (e²ˣ)′ = 2e²ˣ; e²ˣ > 1 ⇔ 2x > 0 because exp is croissante and e⁰ = 1. Picture: the curve of eˣ with the line y = 1, cut at 0.
- 1.b: a minimum that is positive makes the whole function positive. Picture: g with its lowest point (0 ; 1) above the axis.
- 2.a: e²ˣ → 0 at −∞; f(x)/x → +∞ means a vertical direction. Picture: a model with a vertical branche parabolique.
- 2.b/2.c: the forme indéterminée (+∞) + (−∞) is written as math; eˣ/x → +∞ (croissance comparée) breaks it. Picture: eˣ above x for large x.
- 3.a: (e²ˣ)′ = 2e²ˣ, the constant ½ vanishes.
- 3.b: f′ = g > 0 (1.b).
- 3.c: a continuous strictly monotone function takes 0 once when 0 is in its image; the signs at −0,8 and −0,7 frame α.
- 4.a: an inflection point is where f″ changes sign; here f″ = g′ (1.a).
- 4.b: y = f′(a)(x − a) + f(a).
- 6: on [0 ; 1], f ≥ f(0) = 1 > 0, so the area is the integral; the board shows the region (`comp.AreaUnderCurve`).

### The board and the solo sheet

- Question 6 opens on `comp.AreaUnderCurve` (mode borders): he picks (C) on top, the axis below, and the lines x = 0 and x = 1, as in the pilot `4sab-int-5` i53b. The conclusion pick is off the plan (after the value card), like the pilot.
- Question 5 (the sketch) is a set of picks with a `FunctionPlot` extra, as in `4s-exp-ex3` xp2B5; the annexe figure is not drawn by him (no curve drawing on the board, `curve_draw` places points only).

### Deviations from the paper

- 2.b: the paper says «pour tout x ∈ ℝ*»; `fn_rewrite` takes «R» or one interval, so the engine checks the identity on ]0 ; +∞[. The wording keeps ℝ*.
- 1.a is three board steps (g′, its sign, the table), as the gap-map note says.

### New for the app

Nothing new: every template and `comp.AreaUnderCurve` exist. New slips go in our own misconceptions file.

### Owner's answer

Parallel batch: nothing new, defaults used (section sciences-informatique, derja + simple-French twins, `reviewed: false`).

## Decisions

- Built from the stage 0 plan with the batch defaults (owner's yes to batch D3 covers it). Three deviations, all kept: 1.a is three app questions (g′, the equivalences, the table); 2.b's rewriting is checked by the engine on ]0 ; +∞[ (fn_rewrite takes ℝ or one interval, not ℝ*), the text still says «x ≠ 0»; question 5 (the sketch) is three picks plus a read-only FunctionPlot of f, not a drawing.
- Question 6 uses `comp.AreaUnderCurve` the way pilot 4sab-int-5 does: int_value with a `region` (top (C), bottom the axis, x = 0..1, unit 1), the region line first, the conclusion pick off the plan after `c_value` (id `p_conclude`).
- 3.b and 5 have no similar questions (stage 4): their steps are picks only, so a similar graph has no node a line could earn; as 4s-exp-ex3 A1b and B5.
- Help (stage 3): 52 ladders, each on its own model function (e^{3x} + 5x, x² − 4x + 1, x² − 2x + 3, e^{x−1} − 1, e^x + x, e^x/x, e^x − x, x³ + x − 1, x³ − 3x², x² + 3x, x³/3 + x, e^x on [0 ; 2]); level 3 fills our own accepted line with one slot. Glossary: 7 entries.

## Tutor notes

English, one per question (for `TUTOR_NOTES['bac2023p-si-ex4']`, the coordinator adds them):

- **1.a.1 (b23si41a1)** g′(x) = 2e²ˣ − 2: rule card, then the inner derivative (2e²ˣ), then the line. Named slips: chain forgotten (e²ˣ copied as its own derivative), e²ˣ derived as a power, sign of −2x lost. Never first: the answer line. Picture: FunctionPlot of a model e^{3x} + 5x (help); on the board nothing extra.
- **1.a.2 (b23si41a2)** sign of g′ by equivalences: 2 > 0 so read e²ˣ − 1; e²ˣ > 1 ⇔ 2x > 0 ⇔ x > 0. Confusions: sign reversed, e⁰ taken as 0. Picture: FunctionPlot of the model e^{x−1} − 1 crossing the axis once.
- **1.a.3 (b23si41a3)** the table of g: sign of g′, value g(0) = 1, ends −∞ / +∞ (no limits asked), minimum. Confusions: minimum read as maximum, table started at 0. Picture: FunctionPlot of the model parabola x² − 4x + 1 with its lowest point marked.
- **1.b (b23si41b)** g(x) ≥ g(0) = 1 > 0 for every x (fn_relation, given). Confusion: one value tested instead of all x. Picture: FunctionPlot of x² − 2x + 3, lowest point above the axis.
- **2.a.1 (b23si42a1)** lim f at −∞ = −∞, no indeterminate form; then «no horizontal asymptote, look at f(x)/x». Confusions: e²ˣ → 0 taken as the limit, the kind of asymptote. Picture: FunctionPlot of e^x + x going down on the left.
- **2.a.2 (b23si42a2)** f(x)/x = e²ˣ/(2x) − x + 1/(2x) → +∞: parabolic branch along the y-axis. Confusions: axis swapped, oblique asymptote. Picture: FunctionPlot of e^x/x and of e^x − x.
- **2.b (b23si42b)** x²[½(eˣ/x)² − 1] + ½ = f(x) for x ≠ 0: develop the bracket, (eˣ)² = e²ˣ, x² cancels. Confusions: square of the fraction (denominator not squared), x = 0 forgotten. Picture: FunctionPlot of e^x − x (same curve, other writing).
- **2.c.1 (b23si42c1)** lim f at +∞ = +∞ via the form of 2.b and eˣ/x → +∞. Confusions: ∞ − ∞ added directly, the ½ kept as the limit. Picture: FunctionPlot of e^x − x.
- **2.c.2 (b23si42c2)** f(x)/x → +∞: parabolic branch along the y-axis at +∞. Same confusions as 2.a.2. Picture: FunctionPlot of e^x − x.
- **3.a (b23si43a)** f′(x) = e²ˣ − 2x = g(x): rule, inner derivative, line. Confusions: the ½ kept after the chain, constant ½ kept in f′. Picture: FunctionPlot of e^{3x} + 5x.
- **3.b (b23si43b)** f′ = g > 0, one rising arrow from −∞ to +∞ (limits of question 2). Confusions: g mixed with g′, ends swapped. Picture: FunctionPlot of x³/3 + x (always rising).
- **3.c (b23si43c)** unique α by continuity + strict monotony; f(−0,8) < 0 < f(−0,7), so −0,8 < α < −0,7. Confusions: uniqueness without monotony, α «computed». Picture: FunctionPlot of the model x³ + x − 1 crossing the axis between 0,6 and 0,7.
- **4.a (b23si44a)** f″ = g′ changes sign at 0 and f(0) = 1: I(0 ; 1) is an inflection point. Confusions: f″(0) = 0 alone, f′ used instead of f″, the point's value forgotten. Picture: FunctionPlot of x³ − 3x² with its inflection point; board extra FunctionPlot of f with the point at 0.
- **4.b (b23si44b)** T: y = f′(0)(x − 0) + f(0) = x + 1, three lines (slope, value, line). Confusion: slope taken as f(0). Picture: FunctionPlot of x² + 3x with the point at x = 1.
- **5 (b23si45)** the sketch as three picks (branches, points I and α with T, the curve's shape and its side of T), then the board's read-only FunctionPlot of f. Picture: FunctionPlot of x³/3 + x.
- **6 (b23si46)** 𝒜 = ∫₀¹ f(x) dx = e²/4 − 1/12 u.a.: region line on the **AreaUnderCurve** screen (top (C), bottom the axis, x = 0..1), f ≥ 0 on [0 ; 1] (α < 0), primitive F(x) = e²ˣ/4 − x³/3 + x/2, F(1) − F(0), then the off-plan conclusion pick. Confusions: area of g instead of f, sign of f on [0 ; 1], bounds swapped, chain forgotten in the primitive, deriving instead of integrating. Picture: AreaUnderCurve read-only of a model e^x on [0 ; 2] (help).

## Open questions

- None blocking. Words to have the teacher read: «branche parabolique» explanations, «تتلوّى / الانحناء» for courbure, «écriture» kept in French for the rewriting.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
