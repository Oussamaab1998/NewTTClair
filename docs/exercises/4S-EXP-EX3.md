# 4s-exp-ex3

- Chapter: `4s-se.fonction-exponentielle` (Fonction exponentielle, year 4s)
- Also for: `4s-m.fonction-exponentielle`, `4s-st.fonction-exponentielle`, `4s-si.fonction-exponentielle` (D128 sharing: no `section` line, no sin/cos/tan)
- Subject: analysis
- Source: our own exercise, `4sab-exp-2` in `docs/exercises/4s/4s-analyse-b/EXPONENTIELLE.md` (Exercice 2), batch D2 round 3 (`docs/content/D_BATCH2.md`).
- Model in the app: `4s-ln-ex2` (the same shape: an auxiliary g, then f with limits, derivative e⁻ˣ g(x), table, tangent, plot), `4s-exp-ex2` (exp limits at ±∞, f(x)/x), `4s-derivabilite-ex1` (f″ with `fn_derivative` `derivative: "f''"`, the inflection point with pack C `analysis_small`), `3s-continuite-ex2` and `bac2023c-ex3` (`fn_encadrement`, with `constant: "β"`), `4s-ln-ex3` (`curve_read` count), `4s-derivabilite-ex2` (a proof chain of picks).
- Question-id prefix: `xp2` (`xp2A1a`, `xp2B4b2`).
- Stage: 0 (plan).

## Stage 0: the plan

### The exercise, as printed

**Partie A.** Soit g la fonction définie sur ℝ par g(x) = eˣ + x − 1.
1. Étudier le sens de variation de g.
2. Calculer g(0) et en déduire le signe de g(x) suivant les valeurs de x.

**Partie B.** Soit f la fonction définie sur ℝ par f(x) = x(1 − e⁻ˣ), et (C) sa courbe dans un repère orthonormé (O, i⃗, j⃗).
1. a) Calculer lim_{x→+∞} f(x) et montrer que la droite Δ : y = x est une asymptote à (C) au voisinage de +∞.
   b) Étudier la position relative de (C) et Δ.
   c) Calculer lim_{x→−∞} f(x) et lim_{x→−∞} f(x)/x. Interpréter graphiquement.
2. a) Montrer que pour tout réel x, f′(x) = e⁻ˣ g(x).
   b) Dresser le tableau de variation de f.
3. a) Calculer f″(x) et montrer que (C) admet un point d'inflexion I dont on précisera les coordonnées.
   b) Écrire une équation de la tangente T à (C) en I.
4. a) Montrer que l'équation f(x) = 1 admet exactement deux solutions α et β dans ℝ, avec β < 0 < α.
   b) Vérifier que 1,3 < α < 1,4 et −0,9 < β < −0,8.
5. Tracer Δ, T et (C).

In the JSON: no `statement`; each part's intro pins its function as a `math` line (D113 rule 1).

### The questions: one app question per board step (17)

| Paper | Id | Template | Cards | What he writes or picks |
|---|---|---|---|---|
| A.1 | `xp2A1a` | `fn_derivative` | rule, inner, derive | a sum (pick); (eˣ)′ = eˣ (line); g′(x) = eˣ + 1 (line) |
| A.1 | `xp2A1b` | `fn_variation` (no extremum) | sign, ends, table | g′(x) = eˣ + 1 > 0 (pick); ends −∞ and +∞ (pick); g strictly croissante (pick) |
| A.2 | `xp2A2` | `fn_value` at 0 | replace, value, conclude | replace x by 0 (pick); g(0) = e⁰ + 0 − 1 = 0 (line); the sign: g < 0 on ]−∞, 0[, g > 0 on ]0, +∞[ (pick) |
| B.1.a | `xp2B1a1` | `fn_limit_lines` at +∞ | rewrite, limit, interpret | no forme indéterminée: x → +∞, 1 − e⁻ˣ → 1 (pick); +∞ (lim line); no horizontal asymptote, look at f(x) − x (pick) |
| B.1.a | `xp2B1a2` | `fn_limit_lines`, body f(x) − x, `given` | rewrite, limit, interpret | lim (f(x) − x) = lim (−xe⁻ˣ) (line); 0, by −xe⁻ˣ = −x/eˣ and eˣ/x → +∞ (lim line); Δ asymptote oblique at +∞ (pick) |
| B.1.b | `xp2B1b` | `fn_equiv` | rewrite, solve, conclude | f(x) − x = −xe⁻ˣ has the sign of −x (pick); −xe⁻ˣ > 0 ⇔ −x > 0 ⇔ x < 0 (⇔ line); above on ]−∞, 0[, below on ]0, +∞[, they meet at O (pick) |
| B.1.c | `xp2B1c1` | `fn_limit_lines` at −∞ | rewrite, limit, interpret | no forme indéterminée: x → −∞, 1 − e⁻ˣ → −∞, (−∞) × (−∞) (pick); +∞ (lim line); look at f(x)/x (pick) |
| B.1.c | `xp2B1c2` | `fn_limit_lines`, body f(x)/x at −∞ | rewrite, limit, interpret | lim f(x)/x = lim (1 − e⁻ˣ) (line); −∞ (lim line); branche parabolique de direction (O, j⃗) (pick) |
| B.2.a | `xp2B2a` | `fn_derivative`, `given`, target e⁻ˣ(eˣ + x − 1) | rule, inner, derive | a product x · (1 − e⁻ˣ) (pick); (e⁻ˣ)′ = −e⁻ˣ (line); f′(x) = 1 − (e⁻ˣ + x(−e⁻ˣ)) = e⁻ˣ(eˣ + x − 1) (line) |
| B.2.b | `xp2B2b` | `fn_variation`, `at: 0`, top 0 | sign, top, ends, table | f′ has the sign of g, A.2 (pick); f(0) = 0 (line); ends +∞, +∞ from 1.a, 1.c (pick); the table (pick) |
| B.3.a | `xp2B3a1` | `fn_derivative` on f′ = 1 + (x − 1)e⁻ˣ, `derivative: "f''"` | rule, inner, derive | a product (x − 1)e⁻ˣ (pick); (e⁻ˣ)′ = −e⁻ˣ (line); f″(x) = (2 − x)e⁻ˣ (line) |
| B.3.a | `xp2B3a2` | `analysis_small` `inflection`, at 2, value 2 − 2e⁻² | sign, point, conclude | f″ changes sign at 2 (pick); f(2) = 2 − 2e⁻² (line); I(2 ; 2 − 2e⁻²) (pick) |
| B.3.b | `xp2B3b` | `fn_tangent` at 2, `valueExact`, `slopeExact` | slope, parallel, value, line, conclude | f′(2) = 1 + e⁻² (line); f(2) = 2 − 2e⁻² (line); T: y = (1 + e⁻²)x − 4e⁻² (line); picks |
| B.4.a | `xp2B4a` | `curve_read` count m = 1, plus a proof chain of picks | look, read1, conclude | the method: the line y = 1 against the table (pick); 2 solutions (count line); the bijection on ]−∞, 0[ and on ]0, +∞[, f(0) = 0 ≠ 1, so β < 0 < α (pick). Proof chain (solo sheet): f continue et strictement croissante sur ]0, +∞[, f(]0, +∞[) = ]0, +∞[ ∋ 1; the same, décroissante, on ]−∞, 0[; f(0) ≠ 1. |
| B.4.b | `xp2B4b1` | `fn_encadrement`, φ(x) = f(x) − 1 on [1,3 ; 1,4] | tvi, signs, frame, conclude | φ continue, croissante (pick); φ(1,3) < 0 < φ(1,4) (line); 1,3 < α < 1,4 (line); conclusion (pick) |
| B.4.b | `xp2B4b2` | `fn_encadrement` `constant: "β"` on [−0,9 ; −0,8] | tvi, signs, frame, conclude | φ continue, décroissante (pick); φ(−0,9) > 0 > φ(−0,8) (line); −0,9 < β < −0,8 (line); conclusion (pick) |
| B.5 | `xp2B5` | `fn_sketch` | symmetry, asymptote, top | the asymptote Δ and the branche (pick); the minimum O with its horizontal tangent (pick); the curve with T and I (pick) |

None is «Bientôt». No `extend` row (all 12 map rows are `ok`). 4.b is two questions, one per root (`fn_encadrement` takes one root); the gap map note says the same. 4.a's proof chain is on the « J'écris seul » sheet; on the board the question is the count line and the picks.

### The numbers (engine, probe of 2026-12-10, notes folder `xp2/cases.json`)

All 17 graphs build (`buildGraphFor`):
- `fn_derivative`: g′(x) = eˣ + 1 (the line «eˣ + 1 − 0 = eˣ + 1» credited); f′(x) = e⁻ˣ(eˣ + x − 1) from «1 − (e⁻ˣ + x(−e⁻ˣ))»; f″(x) = (2 − x)e⁻ˣ from «e⁻ˣ + (x − 1)(−e⁻ˣ)».
- `fn_value`: g(0) = 0 (slip «g(0) = 1» named).
- `fn_variation`: g has no extremum; f(0) = 0 (`top: [0, 1]`).
- `fn_limit_lines`: f → +∞ at +∞; f(x) − x → 0 at +∞ (rewrite −xe⁻ˣ); f → +∞ at −∞; f(x)/x = 1 − e⁻ˣ → −∞ at −∞.
- `fn_equiv`: −xe⁻ˣ > 0 ⇔ −x > 0 ⇔ x < 0.
- `analysis_small` inflection: f(2) = 2 − 2e⁻² ≈ 1,729.
- `fn_tangent` at 2: f′(2) = 1 + e⁻², f(2) = 2 − 2e⁻², T: y = (1 + e⁻²)x − 4e⁻² (the line «(1 + e⁻²)(x − 2) + 2 − 2e⁻² = (1 + e⁻²)x − 4e⁻²» credited; a line starting «y =» with this slope is unreadable, so the fill writes it without «y =», as `4s-ln-ex2`).
- `curve_read` count: f(x) = 1 has 2 solutions on ℝ.
- `fn_encadrement`: α ∈ ]1,3 ; 1,4[ (φ(1,3) < 0 < φ(1,4)); β ∈ ]−0,9 ; −0,8[ (`constant: "β"`).
- The corrigé in EXPONENTIELLE.md agrees on every value.

### Facts and pictures (D113)

- A.1: (eˣ)′ = eˣ > 0, so g′ > 0 everywhere. Picture: eˣ above the axis.
- A.2: g is croissante and g(0) = 0: before 0 it is below, after 0 above. Picture: a croissante model crossing the axis once.
- B.1.a: e⁻ˣ → 0 at +∞; x e⁻ˣ = x/eˣ → 0 (eˣ/x → +∞, croissance comparée). Picture: a model and its oblique line.
- B.1.b: e⁻ˣ > 0, so f(x) − x has the sign of −x. Picture: the difference coloured by sign.
- B.1.c: at −∞, e⁻ˣ → +∞; (−∞) × (−∞) = +∞ written as math; f(x)/x → −∞ means vertical direction. Picture: a model with a vertical branche parabolique.
- B.2.a: (uv)′ = u′v + uv′; (e⁻ˣ)′ = −e⁻ˣ; e⁻ˣ · eˣ = 1.
- B.2.b: e⁻ˣ > 0, so f′ has the sign of g (A.2).
- B.3.a: an inflection point is where f″ changes sign.
- B.3.b: y = f′(a)(x − a) + f(a).
- B.4: a continuous strictly monotone function takes each value of its image once; f(0) = 0 ≠ 1.

### New for the app

Nothing new: every template exists (packs 0, A, B1, C). New slips go in our own misconceptions file.

### Owner's answer

Parallel batch: nothing new, defaults used (shared in the four exp chapters, derja + simple-French twins, `reviewed: false`).

## Decisions

- **Built by adapting close models** (generator in the notes folder `xp2/`): A.1–A.2 from `4s-ln-ex2` (lxA1a, lxA1b, lxA2); B.1 from `4s-exp-ex2` (xp12a1, xp12c) and `4s-ln-ex2` (lxB1c, lxB1d); B.2.a from lxB2a with the product rule in place of the quotient rule; B.2.b from lxB2b; B.3.a (f″) from `4s-derivabilite-ex1` dv1Q5a1; the inflection from lxA2's pick / line / pick shape on `analysis_small`; B.3.b from dv1Q4; B.4.a from `4s-ln-ex3` lg12g; B.4.b from `3s-continuite-ex2` ct2Q5b2; B.5 from xp12g. Every text was rewritten for this function.
- **B.4.a proof chain**: `proofs[0]` on xp2B4a has its own id `c_proof`, after `c_conclude` (a proof may not share an id with a pick). Four steps: f continue et strictement croissante sur ]0 ; +∞[ (q:B.2.b), one solution α there (step:s1 + an.bijection), one solution β on ]−∞ ; 0[ (q:B.2.b + an.bijection), f(0) ≠ 1 so exactly two (step:s2, step:s3, calc).
- **B.4.b**: φ(x) = f(x) − 1, one question per root; β uses `constant: "β"`. The «signs» line is one side (φ(1,3) < 0, φ(−0,9) > 0), as in the model.
- **xp2B3b tangent**: `slopeForms` / `valueForms` list 1 + (2 − 1)e⁻² and 2(1 − e⁻²); the probe still marks them «support» (the exact forms credit).
- **Values** in the JSON: `g0` and `f0` only (f(2) = 2 − 2e⁻² is not a small exact fraction, so it is not a `values` entry).
- **Similar questions** use functions of their own (x(2 − e⁻ˣ), x eˣ, (x + 1)eˣ, eˣ + x − 2, −x − eˣ, x(1 − e⁻ˣ) − 2 named ψ).
- **Help**: 55 ladders (54 plan cards + the proof). Most start from the matching model ladder with our own level 3 and fill; new ladders for the product rule (k(x) = x e³ˣ, m(x) = (x + 2)e⁻ˣ), the inflection (h(x) = x³ − 3x²) and the two-roots proof (h(x) = x², h(x) = 9). `help_fix.py` replaces the model pieces that spoke of ln.
- Skills: no `product-rule` skill exists; the product steps use `exp-rules` + `derivative-meaning`.

## Tutor notes

- **xp2A1a** (g′): picture the curve of eˣ next to the line y = x − 1; `FunctionPlot` (name u). Stress that eˣ is its own derivative and the constant vanishes.
- **xp2A1b** (g increasing): `FunctionPlot` of g on [−3 ; 2]; both terms of g′ are positive. Limits −∞ / +∞ come from eˣ → 0 and x → ±∞.
- **xp2A2** (g(0) = 0, sign of g): `FunctionPlot` of g with a `point` marker at 0, `colorBySign`; an increasing function that vanishes once is negative before, positive after.
- **xp2B1a1** (lim +∞): `FunctionPlot` of e^(−x) (name u) to show 1 − e^(−x) → 1; the product (+∞) × 1 is not indeterminate.
- **xp2B1a2** (Δ asymptote): `FunctionPlot` of f and the line y = x (marker type line if available) on [0 ; 6]; −x e^(−x) = −x / eˣ, eˣ grows faster than x.
- **xp2B1b** (position): sign picture of −x (or 3 − x as a model) with `colorBySign`; e^(−x) > 0, so the sign is the sign of −x: above Δ for x < 0, below for x > 0, meeting at O.
- **xp2B1c1** (lim −∞): `FunctionPlot` of e^(−x) on [−3 ; 1] to show it explodes at −∞; (−∞) × (−∞) = +∞.
- **xp2B1c2** (branch): `FunctionPlot` of f on [−3 ; 1]; f(x)/x = 1 − e^(−x) → −∞ gives a branche parabolique of direction (O, j⃗) (vertical), not the x-axis.
- **xp2B2a** (f′ = e^(−x) g): model k(x) = x e³ˣ with `FunctionPlot`; product rule u′v + uv′, then e^(−x) in factor using 1 = e^(−x) eˣ. Common slip: (e^(−x))′ = e^(−x).
- **xp2B2b** (table): `FunctionPlot` of f on [−1,5 ; 4] with a `point` marker at 0; e^(−x) > 0, so f′ has the sign of g (A.2); minimum f(0) = 0; ends +∞ / +∞ from B.1.
- **xp2B3a1** (f″): model m(x) = (x + 2)e^(−x) with `FunctionPlot`; derive 1 + (x − 1)e^(−x), the 1 vanishes, watch the minus of e^(−x).
- **xp2B3a2** (inflection I): model h(x) = x³ − 3x² (`FunctionPlot`, point at 1) and h″ = 6x − 6 with `colorBySign`; on our f, `FunctionPlot` of f with a marker at 2. f″ changes sign at 2; the ordinate is f(2) = 2 − 2e⁻², not f″(2).
- **xp2B3b** (tangent at I): `TangentSlope` on f at 2 (name f), or `FunctionPlot` with the tangent; slope 1 + e⁻², point (2 ; 2 − 2e⁻²); keep e⁻² exact until the end. The tangent crosses the curve at I.
- **xp2B4a** (two solutions): `FunctionPlot` of f with the horizontal line y = 1 (or a model curve y = x² cut by y = 9); one solution on each side of 0 because f is a bijection of each half onto ]0 ; +∞[, and f(0) = 0 ≠ 1. The proof chain is on « J'écris seul ».
- **xp2B4b1** (1,3 < α < 1,4): `FunctionPlot` of φ = f − 1 on [1 ; 1,6] (name φ) with markers at 1,3 and 1,4; compute φ with the calculator, the sign changes.
- **xp2B4b2** (−0,9 < β < −0,8): same picture on [−1,1 ; −0,6]; φ is decreasing there, so φ(−0,9) > 0 > φ(−0,8).
- **xp2B5** (sketch): `FunctionPlot` of f on [−1,5 ; 5] with points O and I; Δ: y = x, T at I, branch at −∞; the curve is above Δ before 0, below after, and approaches Δ from below at +∞.

## Open questions

- None for the owner. Words to have read by the teacher: «نحطّو l'exponentielle en facteur», «تبدّل الانحناء» (change de courbure), «محصور» (encadré).

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
