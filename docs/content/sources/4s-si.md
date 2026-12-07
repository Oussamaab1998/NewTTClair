# A3 sources: 4ème année Sciences de l'informatique (`4s-si`, Bac year)

Read 2026-12-06. `reviewed: false`. Counts like «8/15» are from my reading notes (±1), not an exact tally: «/15» = the 15 devoirs of school years 2018-19 to 2025-26 (D3 to D17); «bac n/7» = the 7 SI bac papers 2022 to 2026 that I could read.

Chapter codes: SU suites-reelles, LI limites-de-fonctions, CO continuite, DP derivation-primitives, EF etude-de-fonctions, LN fonction-logarithme, EX fonction-exponentielle, IN integrales, AR arithmetique, CX nombres-complexes, SL systemes-lineaires, ST statistiques, PR probabilites, VA variables-aleatoires (all prefixed `4s-si.`).

## 1. Sources read

File names on these sites carry teacher names, so I give the listing page and the position instead (position = order of the file titles on the page).

Links:
- **L1** devoir.tn devoirs: `https://www.devoir.tn/secondaire/4-ème-années/Mathématiques/Sciences-de-l’informatique/Mathématiques/Devoirs/<devoir-de-contrôle-n°N | devoir-de-synthèse-n°N>.html`
- **L2** devoir.tn séries: `…/Mathématiques/Series.html`; **L3** sujets de révision: `…/Mathématiques/Sujets-de-révision.html`
- **L4** `https://www.devoirat.net/maths/devoirs-maths/4ème-année-informatique/`; **L5** `https://www.devoirat.net/maths/séries-maths/4ème-année-informatique/`
- **L6** bac, devoir.tn: `https://www.devoir.tn/secondaire/Doc/4-ème-مواضيع-البكالوريا/Informatique/Mathématiques/math-YYYY-principale.pdf` (or `-contrôle`, `-correction`); **L7** bac, sigmaths: `https://www.sigmaths.net/sujetsbac/info_p_YYYY.pdf` (`info_c_`)

| ID | Kind | Year | Where | Chapters |
|---|---|---|---|---|
| D1 | contrôle 1 | 2017-18 | L1, 3rd file (p. 1 is a scan, not read) | CO, SU, AR |
| D2 | synthèse 2 | 2017-18 | L1 (Ex 1-2 are images, not read) | PR, VA, EX, IN |
| D3 | synthèse 1 | 2018-19 | L1 (Ex 1 is an image) | LN, DP, ST, AR |
| D4 | contrôle 2 | 2019-20 | L4 | SL, EF, LI, DP |
| D5 | synthèse 2 | 2019-20 | L4, 2nd of two | EX, LN, SU, IN |
| D6 | contrôle 2 | 2020-21 | L1 (synthèse 2 page) | LN, LI, AR |
| D7 | synthèse 1 «avec correction» | 2020-21 | L4 | CX, SU, LI, CO |
| D8 | synthèse 1 | 2021-22 | L4 | CO, LI, AR, CX, SU |
| D9 | contrôle 2 | 2021-22 | L4 (formulas lost in text) | AR, EF, DP |
| D10 | contrôle 2 | 2022-23 | L4 | LI, LN, SL |
| D11 | synthèse 1 | 2022-23 | L4 | LI, DP, AR, CX, EF |
| D12 | synthèse 2 | 2023-24 | L4 (2 exercises are images) | LN, EX |
| D13, D14 | synthèse 1 | 2024-25 | L4, 1st and 2nd file | LI, CO, EF, SU, CX, AR |
| D15 | contrôle 1 | 2025-26 (file titled 2024-25) | L4 | LI, CO, SU, CX |
| D16 | contrôle 1 | 2025-26 | L4 | SU, CX, EF |
| D17 | synthèse 2 | 2024-25 | L4 | LN, EX, SL, ST |
| D18, D19, D20 | synthèse 2 / contrôle 4 / contrôle 1 | 2016-17 | L1 | SL, AR, SU, CX · ST, PR, IN, EX · CO, LI |
| D21 | synthèse 3 (bac blanc) | 2015-16 | L1 | VA, IN, EX, PR |
| D22 | contrôle 3 | 2015-16 | L1 | EX, IN, AR, PR, VA |
| D23, D24, D25 | synthèse 3 | 2014-15 | L1, files a, b, c | SL, AR, PR, VA, EX · AR, PR, ST, EX · ST, PR, VA, AR, LN |
| D26 | contrôle 3 | 2014-15 | L1 | AR, PR, DP, IN, LN |

Séries and revision sheets read (21), all on L5 unless noted: matrices (2013-14), systèmes et matrices (2014-15), and undated sheets «Matrices et systèmes», «Probabilités», «Géométrie dans l'espace», «Intégration», «Exponentielle», «Dérivabilité et primitive», «Continuité», «Limites», «Nombres complexes»; statistics from bac papers (2015-16); suites + limites + continuité (2019-20); arithmetic n°6 (2022-23); complex n°2 (2023-24); on L2: «espace» n°2 (2018-19), «Systèmes linéaires», «Primitive», «Statistique»; on L3: révision principale 2017 and série n°1 2016-17.

Bac: 7 papers (section 5). Also skimmed for chapter content only: the corrigés 2009 to 2021 on L6 (16 files).

Not usable: devoinet.tn (recent SI devoirs 2023-25, but the content needs an account; I did not create one), tadris.tn (app, login), digischool page «Bac Tunisie 2024 SI» (no content in the page). 4 scans skipped (2018-19 contrôle 2, 2018-19 synthèse 2, 2019-20 synthèse 2 first file, 2024-25 synthèse 1 third file). No official 2020-22 allègement text for SI found.

## 2. Per chapter

**Shape of the year (affects every chapter).**
- Devoirs: contrôle 2 h; synthèse 1 2 h; synthèse 2 and 3 3 h; 4 exercises, 4 to 9 points each.
- Term 1 devoirs: graph reading + complex + arithmetic + sequence or function.
- Term 3 devoirs and bac: complex, arithmetic, matrices (or stats), analysis last, 6 to 7 points.

### suites-reelles
- **Types:** `u(n+1)=f(u(n))`: bounds by récurrence, monotone, convergent, limit (7/15, bac 2/7); auxiliary `v(n)` geometric or arithmetic (`1/(u+1)`, `u/(1-u)`, `ln`), closed form, limit (5); cobweb drawn on a graph (D16, D18); `|f′|≤k` ⇒ `|u(n+1)-α|≤k|u(n)-α|` (D13, D14, D8); smallest n for a threshold (bac 2023c).
- **Shape:** 4 to 6 pts. Start with u1, u2 (and «ni arithmétique ni géométrique»), then récurrence, monotone, v(n), limit.
- **Formats:** annex with the graph of f for the cobweb.
- **Notation:** «(Un)», «Un+1», «montrer par récurrence», «suite convergente».
- **Level:** basic = `u(n+1)=u(n)/(1+u(n))`, `v=1/u`; devoir = bounds + `v=u/(1-u)` + limit; bac-style = homographic recurrence with a threshold, or `v=ln(u)`.
- **A4:** basic: homographic, v given. Devoir: f drawn, cobweb, bounds, v geometric. Bac: u(n+1)=(2u(n)+1)/(u(n)+2)-type, monotone by a factorised difference, v(n), threshold n.

### limites-de-fonctions
- **Types:** read limits, `f(x)/x`, `f(x)-x`, branches on a drawn graph (8/15; branche parabolique de direction (O,j)); limits of g∘f from a graph and a table (D13, D15); algebraic limits with √, rational (6); ln/exp limits at the ends (`x-ln x`, `(ln x)²/x`, `x ln x`) (6, bac 7/7); oblique asymptote proof + position (5); encadrement with `|sin|≤1` (D15, D20).
- **Shape:** the 4 to 5.5 pt «lecture graphique» exercise opens most term-1 devoirs; elsewhere inside a study.
- **Formats:** annex graph, with asymptote hints given in words.
- **Level:** basic = 4 limits read off a graph; devoir = composition with a table; bac-style = `lim f(x)/x=+∞` on a ln/exp function, interpreted.
- **Sharing (B1):** sources confirm a core without trig; sin appears only as `x+sin x`-type bounds (D15, D20, older séries).
- **A4:** basic: read 4 limits. Devoir: g∘f and f∘f limits. Bac: limits and interpretation of `f(x)=(ln x)²-1`-type.

### continuite
- **Types:** continuity at a point of a 2-3 piece function (D8, séries); prolongement par continuité of `1/f` or g∘f (D7, D13, D15); «unique solution α in [a,b]» + encadrement 0,1 or 10⁻² (D4, D14, D15; bac 2023p, 2025p); image f(I) from graph (D13, D15); parameters a,b for continuity (séries only).
- **Shape:** one or two questions inside the study; the TVI is never named.
- **Notation:** «admet une unique solution α … vérifier que 1,3<α<1,4».
- **Level:** basic = continuity of a piecewise f; devoir = prolongement + f(I); bac-style = the α question inside a study.
- **A4:** basic: piecewise, find a for continuity. Devoir: prolongement of h=1/f. Bac: unique α with encadrement.

### derivation-primitives
- **Types:** f′ then sign through an auxiliary g (every analysis exercise); f′(a) and tangent from a graph (9/15); right/left derivative and half-tangent at a point (5; bac 2022c); inflexion by the sign of f″ (bac 4/7); tangent parallel to a line (D4, D5); primitives: verify F, find the one with F(a)=b, find a,b,c (D26, séries, bac 2023c).
- **Notation:** «dérivable à droite en 0», «point d'inflexion», «tangente T», «primitive qui s'annule en a».
- **Level:** basic = derivative of `(x+1)eˣ`; devoir = derivability at an endpoint with half-tangent; bac-style = `f′=eˣg(x)`, inflexion, tangent.
- **A4:** basic: usual primitives. Devoir: derivability at 0 of `x²ln x`. Bac: f″, inflexion, tangent.

### etude-de-fonctions
- **Types:** rational functions (`(x²-3x+3)/(x-1)`: table, bijection on [2,+∞[, `x-2+1/(x-1)`, centre of symmetry of two asymptotes, curve of f⁻¹, D4, 9 pts); √ functions with asymptote, position, root α (D11, D13, D16); function with unknown a,b read from graph (D12, D17).
- **Level:** basic = rational f, table; devoir = √ function + bijection; bac-style = the ln/exp chapters (the bac study is always ln or exp).
- **Sharing (B4):** no trig function study in SI; confirmed.
- **A4:** basic: rational f. Devoir: √(x²+4)-x-type. Bac: see LN/EX.

### fonction-logarithme
- **Types:** auxiliary g with its sign, f′ sign, table (6/15, bac 3/7); limits at 0⁺/+∞; f(0) set by continuity, right-derivative; tangent, inflexion; plot; area by parts; unknown a,b of `(ax+b)ln(x+3)` from tangent data (D17, bac 2026c); QCM on ln rules (D6, D10); `v=ln(u)` (D5, bac 2022p).
- **Shape:** 5,5 to 7 pts; part I auxiliary function (3-4 q), part II f, plot, area.
- **Notation:** «Ln» (capital) in older devoirs; trick `(ln x)²/x=4(ln√x/√x)²`.
- **Level:** basic = `x-2-ln x` table; devoir = aux g + f(x)=x-ln(1+x)/(1+x); bac-style = `(ln x)²-1` with inflexion, primitive check, area.
- **A4:** basic: limits+table of x-2-ln x. Devoir: g aux, then f, tangent ∥ line. Bac: f(0)=0 case, tangent, area by parts.

### fonction-exponentielle
- **Types:** aux g (`e²ˣ-2x`, `(x+1)eˣ+1`, `2eˣ-1` from graph); asymptote y=x at −∞, branche parabolique; position; f′=…g, table; inflexion, tangent; plot; area A(n) by parts then lim n→∞; f=a+(x+b)e⁻ˣ from graph (D12); bijection + f⁻¹ (D5, D17).
- **Counts:** bac principale 4/4 papers (2025p mixed with ln); devoirs 4/15.
- **Level:** basic = `xe⁻ˣ+x` table; devoir = aux g + asymptote; bac-style = 2026p-type with A(n).
- **Sharing (B8):** `aˣ` never seen; confirmed core.
- **A4:** basic: limits/table of `2e⁻ˣ+x-2`. Devoir: g aux + position. Bac: parts, area limit.

### integrales
- **Types:** area under a curve (bac 6/7); integration by parts (D5, D19, bac 2022c, 2026); `I(n)=∫x(ln x)ⁿ` relation (D5, D19, D21); area from graph of f′ = f(b)−f(a) (D26); encadrement of ∫ from graph (D21).
- **Notation:** «unité d'aire»; «aire 𝒜 de la partie du plan limitée par (C), l'axe … et les droites x=…».
- **Level:** basic = area with a primitive; devoir = one parts; bac-style = `∫₋ₙ⁰ xeˣ dx` then A(n) limit. No volumes seen.
- **A4:** basic: area. Devoir: parts on `x ln x`. Bac: I(n) recurrence.

### arithmetique
- **Types:** `ax+by=c`: check a solution, all solutions (bac 7/7); `PGCD(aₙ,bₙ)∈{1,d}` then `=d ⇔ n≡r[m]` (bac 2022p, 2022c, 2023p; D9, D13); remainder table of powers or squares (bac 3/7); system of two congruences by Bézout (D3, D14, bac 2023c); divisibility of `4ⁿ⁺²+3ⁿ⁺³` (D8, D11); remainder of a huge power (D11); money word problem (bac 2023c, 2026); primality used in a proof (bac 2025p).
- **Notation:** `≡ … [7]` (bac) vs `(mod 7)`; `a ∧ b` in 2022c; «Z×Z».
- **Level:** basic = divisors of 6, remainders; devoir = Bézout + congruence table; bac-style = `2025x-314y=1` with `141x≡1[314]`.
- **Sharing (B16):** only Bézout, congruences, PGCD; no Fermat, no inverse theorem (2025p reaches the inverse by hand). Confirmed.
- **A4:** basic: remainders of n^k. Devoir: ax+by=c + PGCD ∈{1,d}. Bac: CRT with word problem.

### nombres-complexes
- **Types:** quadratic with `(a+bi)²` given (bac 5/7; 2026p gives a root instead); right/isosceles by `(zA-zB)·conj(zA-zC)∈iℝ*` and moduli (6/7); parallelogram, rhombus, trapezoid, area (D7, D8, bac 2022c, 2025p); cubic with a root and `(z-z₀)(z²+bz+c)` (D11, D15, D16; bac 2026c with unknown a,b,c); loci `|z-a|=|z-b|` (D7, D13, D16).
- **Shape:** 4 to 5 pts, opens the bac; 4 to 6 sub-questions on a figure.
- **Notation:** «Aff(AB)», «affixe», «placer», «(O,u,v)».
- **Level:** basic = equation + isosceles; devoir = cubic factorisation + locus; bac-style = orthocentre, area, point on a segment.
- **Sharing (B11):** argument/exponential form never in any SI bac or devoir (one older undated série once). Confirmed: modulus, conjugate, equations only.
- **A4:** basic: Δ=(a+bi)². Devoir: cubic. Bac: orthocentre proof.

### systemes-lineaires
- **Types:** det of 3×3 and invertibility (bac 5/7, D4, D18); `A²+αA=βI₃` ⇒ `A⁻¹` (bac 3/7; D10 with `A²⁰¹⁵`); `A×B=kI₃` ⇒ `A⁻¹` (2025p, 2026c); `AX=B` ⇒ `X=A⁻¹B` (all); parameter, e.g. `det=3α-4` (2022c, D23); word problem → system (2025p prices); a,b,c of f from graph → system (D17, bac 2026c P(z)); Cramer (one série only); `Aⁿ` (D10, séries).
- **Shape:** 3 to 4 pts, 2nd or 3rd bac exercise; steps 1 det, 2 square/product, 3 inverse, 4 matrix form, 5 solve.
- **Level:** basic = 2×2 inverse; devoir = parameter + inverse; bac-style = price word problem. «Matrice associée à un graphe» not seen.
- **A4:** basic: `A²+A=2I₃`. Devoir: parameter α. Bac: AB=kI₃ + price problem.

### statistiques
- **Types:** scatter, r by calculator (10⁻² or 10⁻⁴), least-squares line y on x, estimate; ln-transform `z=ln y` and `y=a·eᵇˣ` (D17, D19, bac 2026c); Mayer line (D3); line of x on y (bac 2022c).
- **Counts:** recent devoirs 2/15 (D3, D17), older 3 more (D19, D24, D25); bac 2/7, both contrôle sessions (2022c, 2026c), never a principale 2022-26.
- **Notation:** «coefficient de corrélation linéaire r», «point moyen G», «ajustement affine», «moindres carrés».
- **Level:** basic = r and line for 5 points; devoir = Mayer vs least squares; bac-style = exponential fit with interpretation of r.
- **Sharing (B15):** confirmed.
- **A4:** basic: line by least squares. Devoir: Mayer and least squares compared. Bac: ln-transform, estimate.

### probabilites
- **Types:** tree + total probability + Bayes (D19, D22–D26, S-série); urn, with and without replacement (D2, série); independence (V/F).
- **Counts:** 8 devoirs, all 2014-15 to 2017-18; none 2018-19 to 2025-26. Bac: 2009p, 2012c, 2013p, 2014c, 2017c; none in the 2018-2026 papers I read (2020 and 2024 unread).
- **Level:** basic = 2-urn; devoir = tree + conditional; bac-style = two-stage game with a gain.
- **A4:** basic: urn, total probability. Devoir: tree + reverse conditional. Bac: two-wheel game.

### variables-aleatoires
- **Types:** law table, E, V, σ, F plot (D2); binomial of 3-5 trials (D24, D23); exponential law of lifetime (D21, D25); gain X of a game (D22).
- **Counts:** same period as probabilités; no recent source.
- **Level:** basic = law + E; devoir = binomial + «au moins un»; bac-style = exponential law + conditional.
- **Sharing (B14):** the text is the same as other sections; confirmed by content (the exponential law appears).
- **A4:** basic: law and E of a gain. Devoir: binomial + P(X≥1). Bac: exponential law, ≥1 year.

## 3. Answers to «To check» items

1. **Programme age.**
   - **Graph theory dropped.** The bac 2009 principale corrigé (L6) says the «Graphe» part left the SI programme from 2009/2010. Graph exercises found: bac 2009 principale Ex1 and a 2008-09 contrôle 3 (graphe probabiliste, stable state); nothing later. Leave out of the map.
   - **Space geometry:** the bac 2009 contrôle (L6) has it (alignment, intersecting planes). No SI bac paper 2010-2026 that I could read, and none of the 15 recent devoirs, has it. A 2018-19 teacher série (L2 «espace», «toutes sections») and an undated SI séries still have lines and planes. Probably dropped from exams, unsure if still taught; keep it out of the map.
2. **Récurrence:** inside suites (bac 2022p, devoirs D7, D8, D16); no separate chapter.
3. **Trig in SI analysis:** no trig function study. Sin and cos appear only in encadrement limits (D15, D20, 2025-26 and 2016-17) and in older séries (integrals of `sin(πt)`, `tan`, limits with `cos`). Not in any bac 2009-2026 I read.
4. **SI complex numbers:** argument, trig or exponential form never asked (see CX).
5. **Also found:** reciprocal functions (bijection, f⁻¹ curve, `(f⁻¹)′`) in 9/15 devoirs and in the SI bac 2018-2021 (each paper), but in none of the 2022-2026 papers.
6. **Map topics:** `systemes-lineaires` lists «Matrice associée à un graphe» and `probabilites` lists «Graphe probabiliste»; both belong to the dropped graph part (see 1). Suggest removing these two topics.

## 4. Mixed chapters

- LN + SU (`v=ln u`); EX + IN (area, A(n) limit); LN + EX (2025p); SL + EF (a,b,c from a graph, D17, 2025p); SL + CX (2026c); AR + SU (D1); LI + SU (limit of a sequence via f); ST + LN (`z=ln y`); EF + réciproque + SU (D5, D13, D14).

## 5. Bac papers 2022-2026 (SI, Mathématiques, 3 h, coef. 3; 4 exercises, 5 in 2022c)

| Paper | Link | Exercises: points, main chapter, others, line |
|---|---|---|
| 2022 principale | L7 `info_p_2022` | Ex1 5 CX: quadratic, circle of diameter [BC], right-angle test, M on the circle, area. Ex2 5 AR: `3x-4y=7`, PGCD of two polynomials in n, table mod 7. Ex3 4 SU (+LN): recurrence, `v=ln u`, closed form (definition unreadable). Ex4 6 EX (+IN, DP, EF): g from graph, `f=2eˣ(eˣ-1)`, area with parameter. |
| 2022 contrôle | L6 `math-2022-contrôle` | Ex1 4 CX: trapezoid area. Ex2 3.5 SL: det `3α-4`, `M²+2M=-I₃`. Ex3 4 AR: `2x-y=7`, `5ⁿ`. Ex4 3 ST: r, line, estimate. Ex5 5,5 LN (+IN, DP): `g=-4x ln x` table, `x²(1-2ln x)`, area by parts. |
| 2023 principale | L7 `info_p_2023` | Ex1 5 CX. Ex2 4 SL: det, `A²+A=2I₃`. Ex3 5 AR: `7x-6y=3`, PGCD ∈{1,3}. Ex4 6 EX (+IN, CO): `g=e²ˣ-2x`, α∈]-0,8;-0,7[, inflexion, area. |
| 2023 contrôle | L6 `math-2023-contrôle` | Ex1 5 CX. Ex2 5 AR: system of congruences, money problem. Ex3 4 SU: homographic, threshold. Ex4 6 LN (+IN): `(ln x)²-1`, inflexion, primitive check. |
| 2024 principale, contrôle | not found | |
| 2025 principale | L7 `info_p_2025` | Ex1 5 CX: orthocentre, area. Ex2 4,5 AR: `2025x-314y=1`. Ex3 4,5 SL: AB, price problem. Ex4 6 LN+EX: `(x+ln x)e⁻ˣ`, α, β. |
| 2025 contrôle | not found | |
| 2026 principale | L7 `info_p_2026` | Ex1 5 CX. Ex2 4 AR: `23x+3y=64`, purchase. Ex3 4 SL: `A²+4A=5I₃`. Ex4 7 EX (+IN): `(x+1)eˣ+1`, `xeˣ+x`, parts, A(n). |
| 2026 contrôle | L7 `info_c_2026` | Ex1 5 (OCR «S») SL + CX: `AB=-56I₃`, then cubic with unknown a,b,c. Ex2 4 AR: `x²-7y=11` impossible. Ex3 4 ST: `z=ln N`. Ex4 7 LN (+IN, DP): `(ax+b)ln(x+3)`, graph of f′. |

Trend 2022-26: Ex1 complex, 2 or 3 of arithmetic / matrices / stats / sequence, analysis last (6 to 7). Probability and reciprocal functions: none.
