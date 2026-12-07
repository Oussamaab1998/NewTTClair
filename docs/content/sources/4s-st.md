# A3 sources: 4ème année Sciences techniques (`4s-st`, Bac year)

Read 2026-12-06. `reviewed: false`. Counts like «6/16» come from my reading notes (±1 or 2), not an exact tally. «/16» = the 16 devoirs I read (11 of them from 2018-19 or later); «bac b/9» = the 9 ST bac papers of 2022 to 2026 that exist online (**2024 session de contrôle not found**).

Chapter codes (ids are `4s-st.<id>`): LIM continuite-et-limites · DER derivabilite · MON fonction-strictement-monotone · ETU etude-de-fonctions · PRI primitives · LN fonction-logarithme · EXP fonction-exponentielle · INT integrales · SUI suites-reelles · CPX nombres-complexes · EQC equations-a-coefficients-complexes · DPE droites-et-plans-dans-l-espace · PSM produit-scalaire-vectoriel-mixte · PRO probabilites-ensemble-fini · VA variables-aleatoires · STA statistiques.

## 1. Sources read

Text PDFs were read from their text; scans (ST-D01, D02, and the 2024 bac) were rendered and read as images. About ten more ST devoir scans (2015 to 2019, mostly DC1 and DC2) were not read. File names on devoir.tn carry teachers' names, so I give the listing page and the position (#N = the Nth PDF link on that page). Full URLs are in `/private/tmp/claude-501/s/588690039716/scratchpad/a3-4sest/sources_manifest.tsv` (scratch, not in the project).

Links: **B** = `https://www.devoir.tn/secondaire/4-ème-années/Techniques/Mathématiques/`. Pages: DC1 to DC3 = `B + Devoirs/devoir-de-contrôle-n°N.html`; DS1 to DS3 = `B + Devoirs/devoir-de-synthèse-n°N.html`; séries = `B + Séries/<page>.html` with `<page>` = `Liste-1`, `Liste-2` or `Divers`. Bac = `https://www.sigmaths.net/sujetsbac/<file>.pdf`.

| ID | Kind | Year | Where | Chapters |
|---|---|---|---|---|
| ST-D01 | DC1 (scan) | 2018-19 | DC1 #44 | LIM DER ETU |
| ST-D02 | DC1 (scan) | 2018-19 | DC1 #45 | CPX DER ETU |
| ST-D03 | DC1 | 2017-18 | DC1 #41 | CPX LIM |
| ST-D04 | DC1 | 2020-21 | DC1 #47 | LIM CPX |
| ST-D05 | DC2 | 2017-18 | DC2 #1 | EQC ETU |
| ST-D06 | DC2 | 2018-19 | DC2 #33 | PSM DPE ETU MON INT SUI |
| ST-D07 | DC2 | 2018-19 | DC2 #34 | PSM DPE LN ETU |
| ST-D08 | DC2 | 2019-20 | DC2 #35 | DPE PSM PRI ETU MON |
| ST-D09 | DC3 | 2016-17 | DC3 #15 | EXP INT PRO |
| ST-D10 | DS1 | 2019-20 | DS1 #42 | CPX EQC ETU LIM |
| ST-D11 | DS1 | 2019-20 | DS1 #43 | CPX EQC MON ETU LIM DER |
| ST-D12 | DS1 | 2020-21 | DS1 #44 | CPX ETU MON LIM DER |
| ST-D13 | DS1 | 2022-23 | DS1 #45 | LIM DER ETU CPX EQC |
| ST-D14 | DS2, bac blanc | 2016-17 | DS2 #20 | STA PRO EXP INT SUI |
| ST-D15 | DS3 (3 h) | 2015-16 | DS3 #25 | SUI PSM DPE PRO STA EXP |
| ST-D16 | DS3, bac blanc (3 h) | 2018-19 | DS3 #27 | EXP PRO VA STA LN ETU MON SUI |
| ST-B01 to B09 | **bac**, principale and contrôle | 2022 to 2026 | `t_p_2022`, `t_c_2022`, `t_p_2023`, `t_c_2023`, `t_principale_2024` (scan), `t_p_2025`, `t_c_2025`, `t_p_2026`, `t_c_2026` | all (see §5) |
| ST-S01 | série réciproque + primitive | 2015-16 | `Divers` | MON PRI |
| ST-S02 | série de révision ln-exp (exercises from old bac sessions) | n.d. | `Divers` | LN EXP INT |
| ST-S03 | Série n°07b | n.d. | `Liste-1` | CPX EQC |
| ST-S04 | Série n°09 (differential equations) | n.d. | `Liste-1` | none (see §3) |
| ST-S05 | Série n°09b | n.d. | `Liste-1` | PRO |
| ST-S06 | Série n°18 (and same text as `Liste-2` n°20) | n.d. | `Liste-1` | STA |
| ST-S07 | Série n°19 | n.d. | `Liste-1` | VA |
| ST-S08 | série n°8 suites | n.d. | `Liste-2` | SUI |
| ST-S09 | série n°11 | n.d. | `Liste-2` | SUI LN ETU |
| ST-S10 | série n°19 | n.d. | `Liste-2` | PRO VA |
| ST-S11 | série n°20 | n.d. | `Liste-2` | STA |
| ST-S12 | série n°21 | n.d. | `Liste-2` | STA PRO ETU |
| ST-S13 | série n°22 | n.d. | `Liste-2` | PRO STA |
| ST-S14 | série n°25 (révision probabilités) | n.d. | `Liste-2` | PRO |
| ST-S15 | sujet de révision n°1, bac-style | 2020-21 | `Sujets-de-révision` | CPX ETU MON |

The two lists are unlabelled (n°01 to n°25), so I cannot say which years they date from; 11 of the 74 séries PDFs are scans and were not read.

## 2. Per chapter

Each chapter: Types (n/16 devoirs, bac b/9), Shape, Words and formats, Level, A4 (basic, devoir, bac-style).

### LIM · continuite-et-limites
- **Types:** limits read on a graph (asymptote, branche parabolique, f(x)/x, composite g∘f, image of an interval) 6/16; piecewise f with continuity at two junctions or prolongement 4/16; squeeze 2/16; «unique solution α» by TVI and an encadrement 3/16 (bac 4/9); QCM or vrai/faux 4/16. Bac: limits at the ends of f with interpretation 9/9, f(x)/x about 7/9.
- **Shape:** DC1 (Oct–Nov, 2 h): a QCM table (3 points, with prolongement and a limit with sin) or a 3-branch piecewise f (8 points), then a 4-point graph exercise with composite limits.
- **Words, formats:** «branche parabolique de direction (O,i)», «point anguleux» with half-tangents, an oblique asymptote at −∞ for a √(x²+3) branch (ST-D04). QCM wording «Cocher la bonne réponse».
- **Level:** basic: QCM on limits and continuity. Classic: 3-branch f, oblique asymptote, TVI with encadrement. Hard: composite g∘f and f∘g on a graph.
- **A4:** B: QCM table of five limits and a prolongement. D: f in three branches, limit at −∞ with oblique asymptote, continuity at −1 and 1, α to 0.25. Bac: graph with oblique asymptote and angular point, limits of f(x)/x, g∘f.

### DER · derivabilite
- **Types:** derivability at a point with half-tangent (right derivative at 1 of √(x²−1), g(x)=x·f(1/x), f at 0 with (x+1)√x) 4/16, bac 1/9; |f′|≤k then |f(x)−α|≤k|x−α| 3/16; derivative of f∘trig (f(1/cos x), f(tan x), F(1/sin x)) 4/16; graph reading with tangents, f″, point anguleux 3/16; inflexion by f″ or by position against T 3/16, bac 1/9.
- **Shape:** inside the DS1 function exercise.
- **Level:** basic: right derivative at 1 with interpretation. Classic: h=f∘tan with h′ short. Hard: |f′|≤1/2 and the fixed point.
- **A4:** B: right derivability of f=1+√(x²−1) at 1. D: f=(x+1)√x for x≥0, 3x²+x³ else, derivability at 0, table, inflexion. Bac: f=x+x·ln²x right-continuity and derivability at 0 (2026 P shape).

### MON · fonction-strictement-monotone
- **Types:** bijection onto an interval 5/16, bac 3/9; explicit f⁻¹ 2/16; curve of f⁻¹ 3/16; derivability of f⁻¹ at a point or (f⁻¹)′ read on a graph 3/16, bac 1/9; f(x)=x unique α 4/16; a **trigonometric reciprocal** (g=2−2cos x on [0,π], G′=1/√(4x−x²), centre of symmetry) 1/16.
- **Level:** basic: «f réalise une bijection de ℝ sur J». Classic: f(x)=x unique α and the curve of f⁻¹. Hard: (f⁻¹)′(−2) read on a graph; G=f⁻¹ derivable on ]0,4[.
- **A4:** B: f=2+2x/(x²+4), bijection onto J. D: f=x/√(x²+1)−1, centre of symmetry, bijection, f⁻¹ explicit and its derivative. Bac: h restriction of f=(ln x−1)² to ]0,e], curve Γ of h⁻¹.

### ETU · etude-de-fonctions
- **Types:** one studied function in 8/16 devoirs, bac 9/9: limits and branches (asymptote, oblique at both ends for 2√(1+x²)−x), table, tangent and position, inflexion, centre of symmetry, plot (bac 9/9 with a figure or annexe), unique α, a sign function g given by table or graph (bac 6/9).
- **Shape (bac, 6 to 7 points):** g sign (table or graph), limits with interpretation, f′, table, position against y=x, plot, then an area or a bijection.
- **Level:** basic: table of 1+x/√(x²+1). Classic: plus oblique asymptote, tangent, inflexion, plot. Hard: g read on a graph then f′=g.
- **A4:** B: f=1+x/√(x²+1), f′, table, f(x)>0. D: f=2√(1+x²)−x with asymptotes y=x and y=−3x, tangent at (0,2), |f′|≤1. Bac: ST 2022 C shape (g table, f=(…)/x, α, tangent parallel to Δ).

### PRI · primitives
- Thin: seen as «F is a primitive of f» (bac 2023 P), «the primitive vanishing at 2, F decreasing, G(x)=F(1/sin x)» (ST-D08), a QCM on a primitive vanishing at −1 (ST-D08), and one série (ST-S01).
- **A4:** B: primitive of 2x(x²+1)³ vanishing at −1. D: f=−1/(x√(x²−1)), F vanishing at 2, sign of F. Bac: show F is a primitive and use it for S.

### LN · fonction-logarithme and EXP · fonction-exponentielle
- Bac main chapter: LN 7/9 (2022 P and C, 2023 P and C, 2024 P, 2025 P, 2026 P), EXP 2/9 (2025 C, 2026 C). Devoirs: EXP-type 4/16 (three of them older), LN-type 2/16 and a revision série.
- **Types:** limits of x·ln x or ln²x forms, f(x)/x=0 via (ln x/√x−1/√x)², g given by graph or table first, tangent parallel to Δ, area by parts of ln(1−x), x ln x, ln(x−1) (bac 5/9), aire (ln λ)². a^x: one QCM «3^x=2» (ST-D09), x^r: 0/16, 0/9.
- **Notation:** bac and devoirs write ln; some unlabelled lists (about 14 of the 74 séries PDFs) write «log x» for ln.
- **Level:** basic: limits and table of x²e^(−x). Classic: tangent, position against Δ, plot. Hard: area with a by-parts primitive and a parameter λ.
- **A4 (LN):** B: f=(x+ln x)/x², g=1−x−2ln x sign. D: f=x²+1+ln(1−x). Bac: 2024 P shape (ln x−1)². **(EXP):** B: f=2e^(−x)+ax+b from a graph. D: f=(2+x)e^(−x), F by parts. Bac: f=e^(2x)−e^x−x, area (e^λ−1)²/2.

### INT · integrales
- **Types:** area 8/9 bac, 4/16 devoirs; by parts 5/9 bac, 4/16 devoirs; integral sequences (Iₙ=∫x^(2n+1)/(1+x²)) 2/16 devoirs, **0/9 bac**; x↦∫₀^(v(x)) f with v=√(sin x) or F(1/sin x) 2/16; K=∫x²/(x+2) by division and I,J with I+J and I−3J 1/16; mean value 1/16; **volume of revolution 0/16 devoirs, 0/9 bac**, but 2 exercises in a revision série built from old bac sessions (ST-S02).
- **Level:** basic: one by parts. Classic: K with division, I+J and I−3J. Hard: A(λ) with a parameter and a limit.
- **A4:** B: ∫₀² t·e^(−t)dt. D: I,J with e^x/(e^x+4). Bac: A between C and Δ for x from 0 to ln 2.

### SUI · suites-reelles
- **Bac:** in **9/9** papers: own exercise 6/9 (2022 P and C, 2023 P and C, 2024 P, 2026 P) and inside the analysis 3/9 (2025 P, 2025 C, 2026 C). «par récurrence» in 9/9.
- **Types:** u(n+1)=f(u(n)), bound by récurrence, monotony, limit: 9/9 bac, devoir ST-D16; auxiliary geometric or arithmetic and a closed form (bac 4/9); Sn by telescoping (u_k−u_(k+1), ln terms) 5/9; **construction of u₁, u₂, u₃ from the curve of h and y=x on an annexe, then a conjecture** 2/9 (2023 P and C); QCM e^(u(n)) 1/16; none is an adjacent pair.
- **Shape:** 3.5 to 5 points, 3 to 4 questions: bound, monotony, limit; v(n); Sn and its limit.
- **Level:** basic: bound, monotony, limit. Classic: v(n) and Sn. Hard: telescoping and lim(Sn/n).
- **A4:** B: u(n+1)=3u(n)/(6−u(n)), bounds, monotony, limit. D: u(n+1)=√(2u(n)), V=ln2−ln u geometric 1/2, Sn. Bac: 2023 C shape (cobweb on annexe, v=ln…, product).

### CPX · nombres-complexes and EQC · equations-a-coefficients-complexes
- Complex exercise in **9/9 bac** (4 to 5 points) and in 8/16 devoirs.
- **Types (CPX):** exponential forms 9/16; nature of a triangle or quadrilateral (carré, losange, isocèle) 9/16, bac 9/9; construction on a figure 6/16, bac 9/9; area of a parallelogram or triangle 5/9 bac; exact cos or sin of π/8, π/12, 7π/12 by writing z=a+b 3/16; locus (|z|, annulus 2<|z|<√6) 3/16; map z′=(√3/2+i/2)z (a rotation, not named) 1/16; (1+i√3)ⁿ real iff n=3k, a QCM 1/16; **no Euler formula**.
- **Types (EQC):** quadratic with complex coefficients 4/16 and 9/9 bac (hint «vérifier que (…)²=…» or a root); cubic with a given real root, factorised 2/16, bac 1/9; z⁴ via z² 2/16; parameter e^(iθ) in the coefficients, bac 2/9.
- **Shape:** quadratic; points with exponential forms; right isosceles, midpoint or perpendicular; construction; sometimes an area or θ maximising it.
- **Level:** basic: exponential forms, OABD rhombus. Classic: z²−(2+i)z+1+i=0, cubic with root 1. Hard: M=1+e^(−iθ), OMM′ right, area, θ.
- **A4 (CPX):** B: exponential forms and nature of OAB. D: z=a+b square, exact cos(7π/12). Bac: E_θ with (z−1)²=(e^(−iθ))², OMN right, area. **(EQC):** B: quadratic with hint. D: cubic with real root 1, factorise, solve. Bac: z²−4iz−2+2i√3=0, (2−2i√3)².

### DPE · droites-et-plans-dans-l-espace and PSM · produit-scalaire-vectoriel-mixte
- Space in **8/9 bac** (4.5 to 5.5 points; absent only from 2023 C, replaced by a probability exercise) and 4/16 devoirs. ST-D08 (DC2, Feb) already has two planes and two parametric lines.
- **Types (b/8 = the 8 bac papers with space):** cross product (AB∧AC or IA∧IB) to a plane and its equation 7/8; sphere equation, centre, radius 8/8; plane∩sphere = circle 7/8; **volume of a tetrahedron as a third of base area times the distance to the plane** (never as a determinant) 4/8; area of a triangle as ½‖AB∧AC‖ 2/8; sphere tangent to a plane 3/8; family with parameter 3/8; parametric line 4/8; P∩Q is a line 3/8; distance point-line 1/16 devoirs.
- **Words:** «projeté orthogonal», «cercle circonscrit», «sphère de diamètre».
- **Level:** basic: three points, plane, A∉P. Classic: sphere, circle, tetrahedron. Hard: spheres through a circle, centres on the perpendicular line.
- **A4 (both ids):** B: points, AB∧AC, plane x+y+z−3=0, d(D,P), volume. D: sphere centre A through E, P∩S circle, tangent plane. Bac: 2025 P (G equidistant, two spheres of radius √11 through the circle).

### PRO · probabilites-ensemble-fini and VA · variables-aleatoires
- Bac: PRO or VA in 4/9 (2023 C, 2025 P, 2025 C, 2026 C), principale 1/5 (2025 P only). Devoirs: 4/16.
- **Types (PRO):** weighted tree and Bayes 3/16 and bac 2/9; die decides simultaneous or successive draws 1/9; circuits in series and parallel with independence 1/9; basic urn counts (séries).
- **Types (VA):** law of X, E and σ 3/16, bac 1/9 (binomial, n with E(X)=20); binomial with «at least» 2/16; **uniform law** bac 2025 C, **exponential law** bac 2026 C and a série; cumulative distribution function (séries only).
- **Level:** basic: urn counts. Classic: tree and Bayes. Hard: n for a mean or a threshold.
- **A4 (PRO):** B: two-branch tree. D: ST-D09 motorists tree. Bac: 2023 C. **(VA):** B: uniform on [0,6], P(3<X<5). D: ST-D14 phone options, cost law and E. Bac: 2026 C shape (exponential lifetime, month rounding, lot of five).

### STA · statistiques
- Bac 1/9 (2025 C, a contrôle), devoirs 3/16 (D14, D15, D16), several séries (S06, S11, S12, S13).
- **Types:** scatter plot on an annexe or own axes (D14, D16, bac 2025 C); mean point G (D16); r and the regression line (D14, D15, bac 2025 C); a line through G with a given slope (D16); a change z=ln y or z=1/y and a second line (D14, D16); extrapolation to a new value (all four); variances and covariance by hand (D15).
- **Level:** basic: scatter and G. Classic: r and line. Hard: z=ln y, y=a·e^(0.2x).
- **A4:** B: 6-point scatter, G, r, line. D: ST-D14 (z=1/y second model). Bac: 2025 C shape (scatter, line, 17 V, then T uniform on [5,10]).

## 3. Answers to the «To check» items

1. **x^r in ST.** Not seen: 0/16 devoirs, 0/9 bac, no série. a^x: one QCM («3^x=2», ST-D09). Unsure whether it is taught.
2. **«Produit mixte».** Not used anywhere in my sources, devoirs, séries or bac. ST volumes of tetrahedra go through base area times distance to the plane; areas go through ‖AB∧AC‖.
3. **Depth in integrals.** Areas and by parts as in SE; integral sequences only in 2 devoirs and never in the bac; x↦∫ with a variable bound in 2 devoirs; **volumes of revolution** only in one revision série of old bac exercises, 0/9 bac. Unsure for years before 2018.
4. **Récurrence.** Inside suites, asked by name in 9/9 bac.
5. **ST-S04 (differential equations).** A série on differential equations is filed under ST; the ST bac and devoirs never ask one and the ST programme lists none: the lists are probably shared with other sections.
6. **Sharing checks.** Space in SE and ST: same question kit; ST never skips it except 2023 C (SE skipped it in 2021 to 2023). Adjacent sequences, integral sequences, ∫ with a variable bound (B6, B9): 0 adjacent in ST, the other two in devoirs only. Trig functions occur in ST analysis through compositions: f(tan x), f(1/cos x), x·tan(…), a cos reciprocal.
7. **Programme age.** No sign in the ST sources of any difference between years.

## 4. Mixed chapters

- DC1 (Oct–Nov, 2 h): CPX + LIM, sometimes DER.
- DC2 (Feb, 2 h): space (PSM + DPE) + analysis (ETU, MON, LN or PRI), sometimes an integral sequence.
- DS1 (Dec, 2 h): CPX + EQC + ETU + MON + LIM, with QCM first.
- DC3 (Apr): EXP or LN + INT + PRO.
- DS2 and DS3, bac blanc (May): STA + PRO + EXP or LN + INT/SUI.
- Inside one exercise: ETU + MON (fixed point α, f⁻¹) + SUI; LN + INT (area, by parts) + SUI; CPX + trig exact values; space + a family with a parameter.

## 5. Bac papers 2022 to 2026

Links: `https://www.sigmaths.net/sujetsbac/` + file. 2024 principale is a scan read as images. Chapter names are ids without the track. **2024 contrôle: not found.**

| Paper | Ex, pts | Main | Others | One line |
|---|---|---|---|---|
| 2022 principale `t_p_2022` | 1, 4.5 | produit-scalaire-vectoriel-mixte | droites-et-plans-dans-l-espace | AB∧AC=−2N, plane, H projection of E, volume, two circles through A and B |
| | 2, 4 | suites-reelles | fonction-logarithme | (u−1)²/u step, v arithmetic, Sn=ln(n+2), n with Sn>10 |
| | 3, 4.5 | nombres-complexes | equations-a-coefficients-complexes | F,G on a circle, IFG right, K,L, inscribed circle |
| | 4, 7 | fonction-logarithme | fonction-exponentielle, etude-de-fonctions, integrales | g=1/(eˣ−1) from a graph, f=ln(eˣ−1), by parts |
| 2022 contrôle `t_c_2022` | 1, 5.5 | produit-scalaire-vectoriel-mixte | droites-et-plans-dans-l-espace | right triangle, circumscribed circle, line ⟂P, volume V_a |
| | 2, 4 | nombres-complexes | equations-a-coefficients-complexes | quadratic, EFG right isosceles, H, circles |
| | 3, 4 | suites-reelles | | bound, decreasing, v geometric, Sn/n |
| | 4, 6.5 | fonction-logarithme | etude-de-fonctions, integrales | g table, f, T∥Δ, area (ln λ)² |
| 2023 principale `t_p_2023` | 1, 5 | nombres-complexes | equations-a-coefficients-complexes | (E) as a square, cubic with root 2i, rhombus area 4√3 |
| | 2, 5 | produit-scalaire-vectoriel-mixte | droites-et-plans-dans-l-espace | area 2√2, d(D,P), volume, family E_m |
| | 3, 4 | suites-reelles | | cobweb on annexe, récurrence, ratio, Sn |
| | 4, 6 | fonction-logarithme | etude-de-fonctions, fonction-strictement-monotone, primitives, integrales | g sign, f bijection, f⁻¹, F primitive given, S |
| 2023 contrôle `t_c_2023` | 1, 5 | nombres-complexes | equations-a-coefficients-complexes | root 2i, OACB rhombus, exp form, area |
| | 2, 5 | suites-reelles | fonction-logarithme | cobweb, 1≤u≤4, v=ln geometric, w product |
| | 3, 4 | probabilites-ensemble-fini | | die and urn, P(B)=0.49, Bayes |
| | 4, 6 | fonction-logarithme | etude-de-fonctions, fonction-strictement-monotone, derivabilite, integrales | x²+1+ln(1−x), f⁻¹, (f⁻¹)′(1), g, by parts |
| 2024 principale `t_principale_2024` | 1, 4 | nombres-complexes | equations-a-coefficients-complexes | root 1, (AC)∥(OB), tangent is mediator |
| | 2, 5 | produit-scalaire-vectoriel-mixte | droites-et-plans-dans-l-espace | plane, H, sphere R=2, Q: z=1, IME right isosceles |
| | 3, 4.5 | suites-reelles | fonction-logarithme | √(2u), V=ln2−ln u, Sn, lim e^(ln2−Sn/n)=2 |
| | 4, 6.5 | fonction-logarithme | etude-de-fonctions, fonction-strictement-monotone, integrales | (ln x−1)², g table, h⁻¹, by parts |
| 2025 principale `t_p_2025` | 1, 4.5 | produit-scalaire-vectoriel-mixte | droites-et-plans-dans-l-espace | circumcentre G, two spheres radius √11 |
| | 2, 4.5 | nombres-complexes | equations-a-coefficients-complexes | E_θ root 2e^(iθ), OABC area 2sin2θ, max |
| | 3, 4.5 | probabilites-ensemble-fini | variables-aleatoires | circuits, P(C)=0.876, Bayes, binomial n, E=20 |
| | 4, 6.5 | fonction-logarithme | etude-de-fonctions, integrales, suites-reelles | g=1−x²+ln x graph, f, area ½α²(1−α²), uₙ increasing |
| 2025 contrôle `t_c_2025` | 1, 4 | statistiques | variables-aleatoires | scatter, line, 17 V, uniform on [5,10] |
| | 2, 5 | nombres-complexes | equations-a-coefficients-complexes | (z−1)²=(e^(−iθ))², OMN right, M′, area |
| | 3, 5 | produit-scalaire-vectoriel-mixte | droites-et-plans-dans-l-espace | IA∧IB=u, planes P,Q, sphere tangent, line Δ |
| | 4, 6 | fonction-exponentielle | etude-de-fonctions, integrales, suites-reelles | e^(2x)−eˣ−x, area (eᵏ−1)²/2, uₙ→+∞ |
| 2026 principale `t_p_2026` | 1, 5 | nombres-complexes | equations-a-coefficients-complexes | C on y=3, H midpoint, (AB)⟂(HC), area OAB=2 |
| | 2, 5 | produit-scalaire-vectoriel-mixte | droites-et-plans-dans-l-espace | sphere from centre and point, tangent plane, S′, S∩S′ |
| | 3, 3.5 | suites-reelles | | u−1 formula, >1, decreasing, Sn telescoping |
| | 4, 6.5 | fonction-logarithme | etude-de-fonctions, derivabilite, integrales | x+x·ln²x at 0, inflexion, tangent, A(λ) |
| 2026 contrôle `t_c_2026` | 1, 5 | nombres-complexes | equations-a-coefficients-complexes | 2z²−…=0, E on y=3, H orthocentre |
| | 2, 5 | produit-scalaire-vectoriel-mixte | droites-et-plans-dans-l-espace | parallel plane, volume 2, Δ⟂P, spheres S_a |
| | 3, 3 | variables-aleatoires | probabilites-ensemble-fini | exponential law λ=0.15, month, lot of five |
| | 4, 7 | fonction-exponentielle | etude-de-fonctions, integrales, suites-reelles | x−xeˣ−1/e, T∥d, by parts, Sn telescoping |
