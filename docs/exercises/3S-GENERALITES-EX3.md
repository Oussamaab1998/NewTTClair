# 3s-generalites-ex3

- Chapters (shared, D128): `3s-se.generalites-sur-les-fonctions`, `3s-m.generalites-sur-les-fonctions`, `3s-st.generalites-sur-les-fonctions`, `3s-si.generalites-sur-les-fonctions` (index id `3s-aa-gen-3`, question prefix `gn3`). No `section` (shared).
- Subject: analysis
- Source: our own exercise, `docs/exercises/3se/T1_CH01_GENERALITES_FONCTIONS.md#exercice-3` (Lecture graphique)
- Template: pack C `curve_read` (`src/method/templatesCurve.ts`), the first exercise in the app to use it. Builder: the compact `method_q` spec of gn4/ct2 (generators in the shared notes folder, `gn3/`).
- Stage: 0 to 3 built in batch D2, round 1; not registered.

## Stage 0: the plan

### The exercise, as printed (ours)

La courbe 𝒞_f ci-dessous est celle d'une fonction f ; la droite Δ est celle d'équation y = x. Répondre aux questions par lecture graphique.

1. a) Donner l'ensemble de définition de f. b) Donner f(−1), f(1) et f(2). Quels sont les antécédents de 2 par f ?
2. La courbe 𝒞_f semble symétrique par rapport à l'origine O. Que peut-on conjecturer pour f ?
3. Dresser le tableau de variation de f. Donner le maximum et le minimum de f et les réels en lesquels ils sont atteints.
4. a) Déterminer f([−2, 0]). b) Déterminer f([0, 1]). c) Déterminer f([1, 2]).
5. Discuter, suivant les valeurs du réel m, le nombre de solutions de l'équation f(x) = m.
6. a) Résoudre l'équation f(x) = x. b) Résoudre l'inéquation f(x) ≤ x.
7. Soit h la fonction définie par h(x) = 1 / √(2 − f(x)). Déterminer son ensemble de définition.
8. a) Expliquer comment obtenir la courbe de la fonction |f| à partir de 𝒞_f. b) En déduire le nombre de solutions de l'équation |f(x)| = 1.

Two changes from the source file: the statement no longer says «définie sur [−2, 2]» (1.a asks it), and question 4 is split into a), b), c) because one `curve_read` step holds at most three reads (5 plan cards: look + 3 reads + conclude), and each f(I) is two reads (its two ends).

The curve (hidden formula, as in the source's annex): f(x) = x³ − 3x on [−2, 2]. JSON: `statement` = the text above with `math` `\Delta : y = x` (the shared math line the board pins, rule 1; the formula of f is never printed in the content); the exercise `figure` = FunctionPlot `expr:x^3-3x`, domain [−2, 2], range [−3, 3], point markers A(−2), B(−1), O(0), C(1), D(2), no values shown.

### The questions (13 app questions, all on `curve_read`)

Every question: `look` (a pick: what to look at on the curve), one to three reads (lines, judged by the engine on the hidden formula), `conclude` (a pick with its «Ma copie» sentence).

| App id | Paper | Reads (engine) | Picks |
|---|---|---|---|
| `gn3Q1a` | 1.a | `domain` on [−2, 2]: a = −2, b = 2 | look: the abscissas where the curve starts and ends; conclude: D_f = [−2, 2] (closed: the end points are drawn) |
| `gn3Q1b` | 1.b | `value` f(−1) = 2, f(1) = −2, f(2) = 2 | look: f(a) is the ordinate of the point of abscissa a; conclude: the antecedents of 2 are −1 and 2 (S = {−1 ; 2}) |
| `gn3Q2` | 2 | `value` f(−2) = −2, f(0) = 0 | look: D_f symmetric about 0; conclude: «on conjecture que f est impaire» |
| `gn3Q3` | 3 | `image` on [−2, 2]: m = −2, M = 2; facts: variations ↗ [−2, −1], ↘ [−1, 1], ↗ [1, 2] confirmed | look: the table (three senses); conclude: max 2 at −1 and 2, min −2 at −2 and 1 |
| `gn3Q4a` | 4.a | `image` on [−2, 0]: −2 and 2 | look: f is not monotone on [−2, 0] (the top B is inside); conclude: [−2, 2] |
| `gn3Q4b` | 4.b | `image` on [0, 1]: −2 and 0 | look: f decreasing on [0, 1]; conclude: [−2, 0] (order of the ends) |
| `gn3Q4c` | 4.c | `image` on [1, 2]: −2 and 2 | look: f increasing on [1, 2]; conclude: [−2, 2] |
| `gn3Q5` | 5 | `count` cases: −2 < m < 2: 3; m = 2: 2; m = −2: 2 | look: the solutions are the abscissas of the meeting points with y = m; conclude: the whole discussion (m < −2 or m > 2: none, because f stays between −2 and 2, read in 3) |
| `gn3Q6a` | 6.a | `solutions` f(x) = x: S = {−2 ; 0 ; 2} | look: the meeting points of 𝒞_f and Δ; conclude: the copy sentence |
| `gn3Q6b` | 6.b | `solutions` f(x) ≤ x: S = {−2} ∪ [0 ; 2] | look: where 𝒞_f is on or under Δ; conclude: the copy sentence |
| `gn3Q7` | 7 | `count` f(x) = 2: 2; `value` f(−1) = 2, f(2) = 2 | look: h(x) exists ⟺ 2 − f(x) > 0 ⟺ f(x) < 2; conclude: D_h = [−2, −1[ ∪ ]−1, 2[ |
| `gn3Q8a` | 8.a | `value` on g = \|f\| (`expr` abs(x^3-3x), name g): g(1) = 2, g(−2) = 2 | look: \|f(x)\| = f(x) if f(x) ≥ 0, −f(x) else; conclude: keep the parts above the x-axis, reflect the parts below |
| `gn3Q8b` | 8.b | `count` f(x) = 1: 3; f(x) = −1: 3; \|f(x)\| = 1 (own expr): 6 | look: \|f(x)\| = 1 ⟺ f(x) = 1 ou f(x) = −1; conclude: no common solution, so 6 |

Uses: 1.b → 7 (f(−1) = f(2) = 2); 3 → 4 and 5 (the variations, the range [−2, 2]); 5 → 8.b (the counts).

### The numbers (engine)

Every graph above, main and similar, was built with `buildGraphFor` and played with `evaluateLine` (probe in `gn3/lines.ts` of the notes folder): each right line is credited, each wrong one refused (S = {0 ; 2} → `ineq_false_somewhere`; 2 on f(−2)'s card → other step). The corrigé agrees with the engine everywhere.

Engine limit met: a solution set read at a tangency point is refused at build time. `solutions` with start `f(x)<2`, `2-f(x)>0` or `f(x)=2` (x³ − 3x − 2 = (x + 1)²(x − 2), double root at −1) fails with «(boundary)» for the right set. So 7 reads the count of f(x) = 2 (2, `countForCase` handles it) and the two values f(−1) = f(2) = 2, and D_h is the conclude pick (rule 16: a domain may stay a pick), and the antecedents of 2 in 1.b are a pick backed by its value reads. Reported to the coordinator.

### Similar questions (each with its own FunctionPlot figure and `curve_read` graph)

Curves: g(x) = x² − 2x on [−1, 3]; h(x) = 3x − x³ on [−2, 2]; u(x) = x³ − 3x + 1 on [−2, 2]; v(x) = 4 − x² on [−2, 2].
1.a: g ([−1, 3]), h on [−1, 2]. 1.b: g(0), g(1), g(3); u(−1), u(1), u(2). 2: h (odd), v (even: the twist). 3: g (min −1, max 3), v (min 0, max 4). 4.a: g([−1, 2]), u([−2, 0]). 4.b: g([1, 3]), h([0, 1]). 4.c: u([1, 2]), v([0, 2]). 5: u (3 / 2 / 2), g (2 / 2 / 1: the twist). 6.a: g(x) = x → {0 ; 3}; v(x) = 3 → {−1 ; 1}. 6.b: g(x) ≤ x → [0 ; 3]; v(x) < 3 → [−2 ; −1[ ∪ ]1 ; 2]. 7: k(x) = 1/√(3 − u(x)) (count 2, u(−1) = u(2) = 3); 1/√(g(x)) (count of g(x) = 0: 2, g(0) = g(2) = 0). 8.a: \|h\|, \|g\|. 8.b: \|h(x)\| = 1 → 6; \|u(x)\| = 2 → 3.

### Pictures

- The exercise figure (FunctionPlot, above) is drawn on every step card.
- Help: a model curve of its own letter for each idea (FunctionPlot `expr:`, named k, p, w…), never the exercise's: a point read on a curve, a horizontal line y = m sweeping, a curve on or under a line, the reflection for |·|.

### «J'écris seul»

No `curve_draw` step here: every line is a number or a set, so the sheet's keypad is right for every step.

### New for the app

Nothing new: `curve_read`, FunctionPlot, picks.

Two things the coordinator should know (not built by me, defaults used):
1. **The figure shows the formula.** FunctionPlot (and every curve component) prints «f(x) = x³ − 3x» as its title (`fnTitle`), so the «hidden» annex formula is visible on the board. Default: keep FunctionPlot; reading questions still work, but a student could compute instead of read. A title-less mode would be new (shared component).
2. **Δ : y = x is not drawn.** FunctionPlot draws one curve, with horizontal and vertical guides only. Default: Δ is named in the statement and in the look picks of 6.a and 6.b; the points A, O, D on it are marked.

### Owner's answer

parallel batch: nothing new, defaults used

## Tutor notes

For `TUTOR_NOTES['3s-generalites-ex3']` (stage 4). Every question is read on 𝒞_f, the exercise `figure` (a read-only `FunctionPlot` of x³ − 3x on [−2, 2] with the points A, B, O, C, D marked), which is on every step card. Its title prints the formula (FunctionPlot always does): the tutor never uses it to compute in front of the student, and never states a value, a count or a set as a fact; the engine reads everything. The line Δ : y = x is not drawn (no line marker of slope 1): the tutor says where it passes (O, A, D). The student writes bare numbers on the read steps (e.g. 2, not «f(−1) = 2»), and sets as S = {…} or S = {…} ∪ [… ; …].

- **gn3Q1a (1.a, Df).** Read the abscissas of the two ends A and D; both are drawn, so the brackets are closed. Picture: model k(x) = x² − 4x + 1 on [0, 5], `FunctionPlot` with `point` markers at the ends. Watch for Df read on the y-axis, the grid taken as Df, open brackets.
- **gn3Q1b (1.b, images and antecedents).** Images: from x on the x-axis up to 𝒞_f, then across to the y-axis (f(−1), f(1), f(2)). Antecedents of 2: imagine the line y = 2 and take every abscissa (−1 and 2). Picture: k with `point` markers at 1 and 4, then k with an `hline` marker at 1. Watch for image/antecedent swapped and one antecedent missed.
- **gn3Q2 (2, parity).** Df is symmetric; f(−2) = −f(2), f(0) = 0: conjecture odd. Picture: w(x) = x³ − 4x on [−2, 2] (`FunctionPlot`, points at −1, 0, 1). Watch for axis symmetry (even) confused with centre O, and «démontré» instead of «conjecture».
- **gn3Q3 (3, table, min and max).** Read left to right: up on [−2, −1], down on [−1, 1], up on [1, 2]; max 2 at −1 and 2, min −2 at −2 and 1. Picture: k on [0, 5] (sommet lower than the ends), then k with an `hline` at 1. Watch for each extremum given once, and the abscissa given instead of the value.
- **gn3Q4a / gn3Q4b / gn3Q4c (4, f(I)).** One interval per question: [−2, 0] contains the sommet B, so f([−2, 0]) = [−2, 2], not [−2, 0]; [0, 1] is decreasing, written smallest first [−2, 0]; [1, 2] gives [−2, 2]. Picture: k on [1, 4] with its sommet inside. Watch for the bounds f(a), f(b) only, and [0, −2] written backwards.
- **gn3Q5 (5, discussion of f(x) = m).** Slide y = m: 3 solutions for −2 < m < 2, 2 at m = ±2 (touching counts), 0 outside [−2, 2]. Picture: k with an `hline` at −1. Watch for vertical lines, the tangent point not counted, and the «no solution» cases forgotten.
- **gn3Q6a (6.a, f(x) = x).** The solutions are the abscissas of the points common to 𝒞_f and Δ: A, O, D, so S = {−2 ; 0 ; 2}. Picture: model p(x) = x² − 3x + 3 with its two points on y = x. Watch for the x-axis used instead of Δ and points written in S.
- **gn3Q6b (6.b, f(x) ≤ x).** 𝒞_f under Δ or on it: [0, 2] plus the lone point −2, so S = {−2} ∪ [0, 2]. Same picture p. Watch for the side swapped and −2 forgotten.
- **gn3Q7 (7, D_h of 1/√(2 − f(x))).** Needs 2 − f(x) > 0, i.e. f(x) < 2; f(x) = 2 only at −1 and 2 (count 2, then f(−1) and f(2) read), so Dh = [−2, −1[ ∪ ]−1, 2[. Picture: k with an `hline` at 1. Watch for ≥ instead of > and one of the two values not removed.
- **gn3Q8a (8.a, |f|).** Keep the parts above the x-axis, reflect those below. Read |f(−2)| and |f(1)| (both 2). Picture: w(x) = 4 − x² and r = |4 − x²| on [−3, 3]. Watch for the whole curve reflected (−f) and x changed.
- **gn3Q8b (8.b, |f(x)| = 1).** |f(x)| = 1 ⟺ f(x) = 1 or f(x) = −1: 3 + 3 = 6 solutions, none in common. Picture: r with an `hline` at 3. Watch for only f(x) = 1 solved (3 instead of 6).

## Decisions

## Open questions

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
