# 2s-fref-1

- Chapter: `2s-sc.fonctions-de-reference` (Fonctions de référence, year 2s, sciences)
- Subject: analysis
- Source: our own exercise, `docs/exercises/2sc/T2_CH04_FONCTIONS_DE_REFERENCE.md#exercice-1` (values checked by `docs/exercises/2sc/check_t2_ch04.py`)
- Pilot of pack B2.4 (`tpl.ref_curves`, `tpl.variation_no_derivative`, `docs/content/PACK_B2_PLAN.md` (b) 8-9), with B2.2 `poly_roots`
- Model in the app: `1s-aff-1` (the B2.4 pilot before it) for the shape and its builder scripts
- Question ids: prefix `fr1` (`fr1QA1a` … `fr1QB2b`)
- Builder scripts: `b24-fref1/` in the coordinator's notes folder (`./run.sh <stage>`); edit `q.py`, `mis.py`, `help_a.py`, `help_b.py`, never the JSON

## Stage 0: the plan

The owner said yes to pack B2 (2026-12-11, «yes start with defaults»). This pilot needs nothing new beyond B2.4's `ref_curve` and `fn_variation_def` (built in this wave, `src/method/templatesFunctions2.ts`), B2.2's `poly_roots`, and pack C's `curve_draw` and `fn_equiv`: **parallel batch: nothing new, defaults used.**

### The exercise, as printed

Le plan est muni d'un repère orthonormé (O, i, j).

### Partie A

Soit f la fonction définie sur ℝ par f(x) = −2x² + 8x − 6, et P sa courbe représentative.

1. a) Écrire f(x) sous la forme a(x − α)² + β. En déduire le sommet S et l'axe de la parabole P.
   b) On note P₀ la parabole d'équation y = x² et P₁ la parabole d'équation y = −2x². Montrer que P₁ est l'image de P₀ par l'homothétie h de centre O et de rapport −1/2.
   c) Montrer que P est l'image de P₁ par la translation de vecteur vec(OS).
2. a) Montrer que f est croissante sur ]−∞, 2] et décroissante sur [2, +∞[. Quel est le maximum de f sur ℝ ?
   b) Déterminer les points d'intersection de P avec les axes du repère, puis tracer P. En déduire le signe de f(x) suivant les valeurs de x.
   c) Soit P' la courbe de la fonction x ↦ −f(x). Montrer que P' est la symétrique de P par rapport à l'axe des abscisses. En déduire le sommet et l'axe de P'.

### Partie B

Soit g la fonction définie par g(x) = √(x + 4), et Γ sa courbe. On note Γ₀ la courbe de la fonction racine carrée x ↦ √x.

1. a) Déterminer l'ensemble de définition de g et montrer que g est croissante sur cet ensemble.
   b) Montrer que Γ est l'image de Γ₀ par la translation de vecteur −4 i. Tracer Γ₀ puis Γ.
2. Soit D la droite d'équation y = x + 2.
   a) Résoudre l'équation √(x + 4) = x + 2.
   b) Résoudre graphiquement, puis par le calcul, l'inéquation √(x + 4) > x + 2.

### The numbers (engine)

| Question | Engine | Result |
|---|---|---|
| A.1.a | `ref_curve` parabola −2x² + 8x − 6, canonical target | −2(x − 2)² + 2, S(2 ; 2), axis x = 2 |
| A.1.b | `ref_curve` image of x² by homothety ratio −1/2 | Y = −2X² |
| A.1.c | `ref_curve` image of −2x² by translation (2 ; 2) | Y = −2X² + 8X − 6 = f(X) |
| A.2.a | `fn_variation_def` pieces ]−∞ ; 2] increasing, [2 ; +∞[ decreasing, top at 2 | max f(2) = 2 |
| A.2.b.i | `poly_roots` −2x² + 8x − 6, f(0) | Δ = 16, roots 1 and 3; (0 ; −6), (1 ; 0), (3 ; 0) |
| A.2.b.ii | `curve_draw` points S(2 ; 2), A(1 ; 0), B(3 ; 0), C(0 ; −6) | f(x) ≥ 0 on [1 ; 3] |
| A.2.c | `ref_curve` image of f by symmetry about the x-axis, parabola 2x² − 8x + 6 | S′(2 ; −2), axis x = 2 |
| B.1.a.i | `fn_equiv` x + 4 ≥ 0 | D_g = [−4 ; +∞[ |
| B.1.a.ii | `fn_variation_def` √(x + 4) increasing on [−4 ; +∞[, top at −4 | g(−4) = 0 (minimum) |
| B.1.b.i | `ref_curve` image of √x (on [0 ; +∞[) by translation (−4 ; 0) | Y = √(X + 4) |
| B.1.b.ii | `curve_draw` points A(−4 ; 0), B(0 ; 2), C(5 ; 3) | Γ drawn |
| B.2.a | `fn_equiv` √(x + 4) = x + 2 on [−2 ; +∞[ | x = 0 (−3 rejected) |
| B.2.b | `fn_equiv` √(x + 4) > x + 2 on [−2 ; +∞[, then the case x + 2 < 0 by a pick | [−2 ; 0[, S = [−4 ; 0[ |

### The steps (plan cards)

- A.1.a: form (line), vertex (two value lines), axis (value line), conclusion (pick).
- A.1.b, A.1.c, B.1.b.i: formulas x, y in X, Y (pick), the image equation (line, chain of ⇔), conclusion (pick).
- A.2.a: before the vertex (relation line), after it (relation line), the maximum (value line), conclusion (pick).
- A.2.b.i: Δ (value line), the roots (line), the points (pick).
- A.2.b.ii, B.1.b.ii: the points to place (pick), the placement on the grid (comp CurveDraw), the reading (pick).
- A.2.c: formulas (pick), image equation (line), S′ (value lines), axis (value line), conclusion (pick).
- B.1.a.i: the condition (pick), the solving (line), D_g (pick).
- B.1.a.ii: the comparison (relation line), g(−4) (value line), conclusion (pick).
- B.2.a: the condition x + 2 ≥ 0 (pick), the squared chain (line), S with −3 rejected (pick).
- B.2.b: the graphical reading (pick), the case x ≥ −2 (line), S = [−4 ; 0[ (pick).

### Defaults chosen (parallel batch, no owner question)

- 2.b of Partie A split in two (points on the axes; drawing and sign) and B.1.a, B.1.b split in two each, as the b1 rows A2b.i-iii, B1a.i-ii, B1b.i-ii.
- B.1.a.ii carries one extra step: the minimum g(−4) = 0 (a plan needs three cards; the template has no other piece for one interval).
- B.2.b: the board solves the case x + 2 ≥ 0 (goal −2 ≤ x < 0); the case x + 2 < 0 (always true) is joined in the final pick. The graphical reading is a pick (no curve reader on the board for √).
- The vertex is not a blank in the write-up skeleton (the `\his{…}` blank only takes lowercase node ids, and the template's ids are vertexX / vertexY); it is written as text in the skeleton.
- The owner's answer: covered by the pack B2 yes (2026-12-11).

## Decisions

## Open questions

## Tutor notes

For TUTOR_NOTES['2s-fref-1'] at stage 4 (English, one per question):

- fr1QA1a: put −2 in factor, complete the square (x² − 4x = (x − 2)² − 4), read S(2 ; 2) and the axis x = 2. Picture: FunctionPlot of k(x) = 2x² + 4x − 1 = 2(x + 1)² − 3 with its vertex. Slip: mut.vertex_sign (α taken with the bracket's sign).
- fr1QA1b: x = −2X, y = −2Y (pick), y = x² ⇔ −2Y = 4X² ⇔ Y = −2X², h(P₀) = P₁. Picture: FunctionPlot of y = 4x² (ratio 1/4 model). Slips: mut.curve_ratio_inverted, fr1_image_reversed.
- fr1QA1c: x = X − 2, y = Y − 2 (pick), the chain to Y = f(X), O goes to S. Picture: FunctionPlot of x² − 2x + 4 (vector i + 3j model). Slips: mut.curve_opposite_vector, fr1_image_reversed.
- fr1QA2a: a ≤ b ≤ 2 then 2 ≤ a ≤ b with the canonical form (squares of negatives reverse the order, ×(−2) reverses again), f(2) = 2 the maximum. Picture: FunctionPlot of −3(x − 1)² + 4. Slips: mut.ineq_direction, fr1_max_min.
- fr1QA2b: Δ = 16, roots 1 and 3, points (0 ; −6), (1 ; 0), (3 ; 0). Picture: FunctionPlot of −x² + 6x − 8 with its roots. Slips: mut.poly_root_two_a, mut.poly_root_no_sqrt, fr1_axis_swap.
- fr1QA2b2: S and the three axis points placed (comp CurveDraw), f(x) ≥ 0 on [1 ; 3]. Picture: the same model parabola. Slips: fr1_sign_reversed, mut.vertex_sign. No similar questions (a drawing).
- fr1QA2c: x = X, y = −Y (pick), −Y = f(X) ⇔ Y = 2X² − 8X + 6, S′(2 ; −2), axis x = 2. Picture: FunctionPlot of −x² + 4x − 1. Slip: mut.curve_wrong_symmetry.
- fr1QB1a: x + 4 ≥ 0 (pick), x ≥ −4, D_g = [−4 ; +∞[. Picture: FunctionPlot of √(x − 5). Slips: fr1_sqrt_strict, fr1_domain_x.
- fr1QB1a2: −4 ≤ a ≤ b ⇒ 0 ≤ a + 4 ≤ b + 4 ⇒ g(a) ≤ g(b), g(−4) = 0. Picture: FunctionPlot of √(x + 1). Slip: fr1_domain_x.
- fr1QB1b: x = X + 4, y = Y (pick), y = √x ⇔ Y = √(X + 4), Γ starts at (−4 ; 0). Picture: FunctionPlot of √(x + 3) with three points. Slips: mut.curve_opposite_vector, fr1_image_reversed.
- fr1QB1b2: images of (0 ; 0), (4 ; 2), (9 ; 3) by −4i (pick), placed on the grid, Γ starts at (−4 ; 0) and rises. Same picture. No similar questions (a drawing).
- fr1QB2a: x + 2 ≥ 0 first (pick), x + 4 = (x + 2)² ⇔ x(x + 3) = 0, S = {0} with −3 rejected. Picture: FunctionPlot of √(x + 5) (model √(x + 5) = x − 1, x = 4). Slip: fr1_square_no_condition.
- fr1QB2b: Γ above D for −4 ≤ x < 0 (pick), the squared chain for x ≥ −2 to −2 ≤ x < 0, then S = [−4 ; −2[ ∪ [−2 ; 0[ = [−4 ; 0[ (pick). Same picture. Slips: fr1_read_below, fr1_case_forgotten, fr1_square_no_condition.

Builder scripts: `b24-fref1/` in the coordinator's notes folder (`./run.sh 3`). Stages 1 to 3 pass with `--fast` (2026-12-12).

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
