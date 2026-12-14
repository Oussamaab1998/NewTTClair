# 2s-fref-2

- Chapter: `2s-sc.fonctions-de-reference` (Fonctions de référence, year 2s, sciences)
- Subject: analysis
- Source: our own exercise, `docs/exercises/2sc/T2_CH04_FONCTIONS_DE_REFERENCE.md#exercice-2` (values checked by `docs/exercises/2sc/check_t2_ch04.py`: all 53778 checks passed, 2026-12-12)
- Batch D5 (D128), built by session d5-fr2; model `2s-fref-1` (same chapter) and its builder scripts
- Question ids: prefix `fr2` (`fr2Q1a` … `fr2Q4c2`)
- Builder scripts: `fr2/` in the coordinator's notes folder (`./run.sh <stage>`); edit `q.py`, `mis.py`, `help_a.py`, `help_b.py`, never the JSON

## Stage 0: the plan

Everything used exists: B2.4 `ref_curve` (hyperbola, first use in content) and `fn_variation_def`, B2.2 `poly_roots`, pack 0/A `fn_rewrite`, `fn_relation`, `fn_equiv`, `fn_value`, pack C `curve_draw`. **Owner's answer: parallel batch: nothing new, defaults used.**

### The exercise, as printed

Une lentille convergente a une distance focale de 10 cm. On place un petit objet à la distance x (en cm) de la lentille, avec x > 10. L'image nette se forme sur un écran à la distance y = 10x/(x − 10) de la lentille, et le rapport γ = (hauteur de l'image)/(hauteur de l'objet) vaut y/x.

On note φ la fonction définie sur ℝ \ {10} par φ(x) = 10x/(x − 10), et H sa courbe dans un repère orthogonal.

1. a) Montrer que φ(x) = 10 + 100/(x − 10). b) H est une hyperbole : centre Ω et asymptotes. c) Sens de variation de φ sur ]10, +∞[ ; interprétation.
2. a) Pour x > 10, y > 10. Tracer la branche x > 10. b) Position de H et de Δ : y = x ; où placer l'objet pour que l'image soit à la même distance.
3. a) γ = 10/(x − 10) ; centre et asymptotes de sa courbe. b) γ = 2 : position de l'objet, puis de l'écran.
4. d(x) = x + y. a) d(x) = x²/(x − 10), d(x) − 40 = (x − 20)²/(x − 10). b) La plus petite distance. c) Objet et écran à 45 cm ; puis à 35 cm.

### The numbers (engine)

| Question | Engine | Result |
|---|---|---|
| 1.a | `fn_rewrite` φ, ref 10x/(x − 10), target 10 + 100/(x − 10), exclude 10 | equal on ℝ \ {10} |
| 1.b | `ref_curve` hyperbola, centre [10, 10] (k = 100 checked) | Ω(10 ; 10), x = 10, y = 10 |
| 1.c | `fn_variation_def` difference φ(a) − φ(b) = 100(b − a)/((a − 10)(b − 10)), ]10 ; +∞[ strictly decreasing | φ(a) > φ(b) for 10 < a < b |
| 2.a.i | `fn_relation` φ(x) − 10 = 100/(x − 10) > 0 on ]10 ; +∞[ | y > 10 |
| 2.a.ii | `curve_draw` asymptotes x = 10, y = 10; points (15 ; 30), (20 ; 20), (30 ; 15) on a 5-step grid | the branch |
| 2.b.i | `fn_relation` φ(x) − x = x(20 − x)/(x − 10) > 0 on ]10 ; 20[ | H above Δ on ]10 ; 20[, below on ]20 ; +∞[ (pick) |
| 2.b.ii | `fn_equiv` φ(x) = x on ]10 ; +∞[, set | x = 20, S = {20} |
| 3.a | `ref_curve` g(x) = (10x/(x − 10))/x, canonical 10/(x − 10) (given), hyperbola centre [10, 0] | Ω′(10 ; 0), x = 10, y = 0 |
| 3.b.i | `fn_equiv` 10/(x − 10) = 2 on ]10 ; +∞[, set | x = 15 |
| 3.b.ii | `fn_value` φ(15) | 30 |
| 4.a | `fn_rewrite` h, ref x + 10x/(x − 10), target x²/(x − 10) | equal on ℝ \ {10} |
| 4.b | `fn_relation` h(x) − 40 = (x − 20)²/(x − 10) ≥ 0 on ]10 ; +∞[ | min 40 at x = 20 (pick) |
| 4.c.i | `poly_roots` x² − 45x + 450 (equation card) | Δ = 225, 15 and 30 |
| 4.c.ii | `poly_roots` x² − 35x + 350 (equation card) | Δ = −175 < 0, no root |

### The steps (plan cards)

- 1.a, 4.a: the idea (pick: same denominator), the rewrite (line), conclusion (pick).
- 1.b: the centre (two value lines), the asymptotes (lines x = …, y = …), conclusion (pick).
- 1.c: φ(a) − φ(b) (line in a and b), the comparison φ(a) > φ(b) (region claim), conclusion + interpretation (pick).
- 2.a.i, 2.b.i, 4.b: the difference rewritten (line), its sign as a claim (relation line), conclusion (pick).
- 2.a.ii: the asymptotes and points to place (pick), the placement (asymptote lines then points on the grid), the reading (pick).
- 2.b.ii, 3.b.i: the equation to solve (pick), the ⇔ chain (line), the answer in words (pick).
- 3.a: γ rewritten (line), the centre (value lines), the asymptotes (lines), conclusion (pick).
- 3.b.ii: the substitution (pick), φ(15) (value line), the screen position (pick).
- 4.c.i, 4.c.ii: the equation x² − 45x + 450 = 0 (pick), Δ (value line), the roots (line, 4.c.i only), the answer (pick; 4.c.ii joins 4.b: 35 < 40).

### Defaults chosen (parallel batch, no owner question)

- d(x) is named **h(x)** on the board (the templates take only f, g, h, k, u, v, φ, ψ as names); γ is the function **g** (g(x) = γ). The paper text says so in each part's opening.
- 2.a, 2.b, 3.b, 4.c split in two each (one template per question); 4.a's second identity (d(x) − 40 = …) is the first card of 4.b, where it is used.
- 2.b.i proves the claim on ]10 ; 20[; the other side (below on ]20 ; +∞[, sign of 20 − x) is joined in the final pick.
- The three parts on the board: «1–2. La fonction φ», «3. Le rapport γ», «4. La distance objet–écran», each pinning its function.
- No `section` line, as in `2s-fref-1` (the chapter serves both 2ème sections).

## Decisions

- d(x) is named h(x) and γ is named g(x) (the board takes f g h u v φ ψ; k is refused by fn_relation).
- Split as planned: 2a (position, 2a2 the drawing), 2b (position on ]10 ; 20[, 2b2 φ(x) = x), 3a, 3b (3b2 the image size φ(15)), 4a, 4b, 4c (4c2 no solution for 35 cm). 2b.i is proved on ]10 ; 20[ only; the other side is read in the conclusion pick.
- Three board parts with one pinned line each, no section line (as in 2s-fref-1).
- Hyperbola centre and asymptote cards: level 3 fills `({})` with a lead `x_Ω =` / `x =` (the bare value is what the card reads; a fill template needs at least 3 characters).
- Help models use the focal length 7 (k(x) = 7x/(x − 7) = 7 + 49/(x − 7)), so no exercise value appears in an example.

## Open questions

## Tutor notes

For TUTOR_NOTES['2s-fref-2'] at stage 4 (English, one per question):

- fr2Q1a: reduce to one fraction, 10x/(x − 10) = (10(x − 10) + 100)/(x − 10) = 10 + 100/(x − 10), x ≠ 10. Picture: FunctionPlot of k(x) = 7x/(x − 7) (focal 7 model). Slips: fr2_add_denominators, fr2_forbidden_value.
- fr2Q1b: β + k/(x − α) gives the centre Ω(10 ; 10), asymptotes x = 10 and y = 10. Picture: FunctionPlot of k with its centre. Slips: fr2_k_as_beta (100 taken as β), mut.asymptote_sign.
- fr2Q1c: φ(a) − φ(b) = 100(b − a)/((a − 10)(b − 10)) > 0 for 10 < a < b, so φ is strictly decreasing on ]10 ; +∞[. Picture: FunctionPlot of k with two points. Slips: mut.ineq_direction, fr2_position_reversed.
- fr2Q2a: φ(x) − 10 = 100/(x − 10) > 0, C above y = 10. Picture: FunctionPlot of k and its horizontal asymptote. Slips: fr2_position_reversed, mut.ineq_false_somewhere.
- fr2Q2a2: the two asymptotes, then A(15 ; 30), B(20 ; 20), C(30 ; 15) placed on the grid (comp CurveDraw). Same picture. No similar questions (a drawing). Slip: mut.curve_ratio_inverted.
- fr2Q2b: φ(x) − x = x(20 − x)/(x − 10) > 0 on ]10 ; 20[, C above Δ there (below beyond 20, in the pick). Picture: FunctionPlot of k and y = x. Slips: fr2_position_reversed, fr2_domain_forgotten.
- fr2Q2b2: φ(x) = x ⇔ x(20 − x) = 0, x = 0 rejected (x > 10), S = {20}. Same picture. Slips: fr2_root_dropped, fr2_domain_forgotten.
- fr2Q3a: dividing by x: γ = g(x) = 10/(x − 10) (given), centre (10 ; 0), asymptotes x = 10 and y = 0. Picture: FunctionPlot of 7/(x − 7). Slips: fr2_cancel_term, fr2_k_as_beta.
- fr2Q3b: g(x) = 2 ⇔ x − 10 = 5 ⇔ x = 15. Same picture (model: one third). Slip: fr2_domain_forgotten.
- fr2Q3b2: φ(15) = 150/5 = 30, the image is 30 cm from the lens. Picture: FunctionPlot of k. Slip: fr2_forbidden_value.
- fr2Q4a: h(x) = x + φ(x) = (x(x − 10) + 10x)/(x − 10) = x²/(x − 10). Picture: FunctionPlot of x²/(x − 7). Slip: fr2_add_denominators.
- fr2Q4b: h(x) − 40 = (x − 20)²/(x − 10) ≥ 0, equality at x = 20: the minimum distance is 40 cm. Picture: FunctionPlot of x²/(x − 7) with y = 28 and its point. Slips: mut.strict_needed, mut.ineq_direction.
- fr2Q4c: h(x) = 45 ⇔ x² − 45x + 450 = 0, Δ = 225, x = 15 or x = 30 (both > 10). Picture: FunctionPlot of x² − 21x + 98. Slips: fr2_root_dropped, fr2_domain_forgotten.
- fr2Q4c2: h(x) = 35 ⇔ x² − 35x + 350 = 0, Δ = −175 < 0, no position (35 < 40, the minimum). Picture: FunctionPlot of x² − 5x + 11. Slip: fr2_delta_negative.

Builder scripts: `fr2/` in the coordinator's notes folder (`bash run.sh 3`). Stages 1 to 3 pass with `--fast` (2026-12-12).

## Review
