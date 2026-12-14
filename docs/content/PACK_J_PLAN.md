# Pack J, complex numbers: plan for the owner (D128)

Written 2026-12-12 by session pack-j-prep (wave 4, `docs/content/D_BATCH4.md`). Build order stays B2 → F → G → H → **J** → K. The screen `comp.ComplexPlane` has three mockups in `docs/content/mockups/complex-plane-mockups.html` and waits for your choice. The two pieces with no screen, `engine.complex` and `line.complex`, are built (see the build log).

Sources:
- the maps in `docs/content/b1/*.json`, read live on 2026-12-12 (139 rows in 17 exercises need a J piece);
- the exercises in `docs/exercises/4s/4s-complexes-transformations/` (COMPLEXES.md, BAC_COMPLEXES.md, the `check_*.py` scripts) and `docs/exercises/3s/3s-geometrie-plan/` (3s-gp-cx-1 to 4);
- the board code: `src/engine/expression/` (the real parser, which keeps `i` out), `src/method/exprLine.ts`, `systemLine.ts`, `trigLine.ts` (pack F, built in parallel), `src/engine/geo2d.ts` (pack G0), `GridPlacer` (pack C);
- Tunisian séries and devoirs on nombres complexes read online for this plan (section (h)).

The counts treat packs A, B1, C, M, E, D and G0 as built, the same way `tools/content/packs.py` does.

**In short:**
- Pack J touches **17 exercises** (3ème Maths 4, Bac 13) and **139 map rows**. 108 of those rows need only J pieces.
- **On its own, J makes 5 exercises playable:** 3s-gp-cx-1 to 4 (3ème Maths) and the pilot 4s-ct-cpx-1. The 12 others also wait on F (`line.angle`, `tpl.trig`: 7 exercises), G1 (the canvas, areas, claims: 8), H (transformations, LocusTracer: 4) or B2 (`tpl.polynomial`: 1). Built in the planned order (after B2, F, G, H), J makes all 17 playable.
- Four slices, J1 to J4. **J1 (the engine, the complex line, its board wiring and the `cx_lines` template) is built.** J2 (equations) and J3 (geometry) need no new screen. J4 is the plane, the only new screen.
- One thing we learned while building J1: complex lines need their own reader, beside the real parser, so that `i`, `z̄`, `|z|` and `arg` never appear on a real step's pad.

---

## Build log

**2026-12-12, J1: `engine.complex` and `line.complex` built (uncommitted, no simulator run).**
- `src/engine/complex.ts`: floats `C`, and exact numbers `CEx` whose real and imaginary parts are sums q₁ + q₂√2 + q₃√3 + q₆√6 + … over the rationals (`Rad`). Sums, products, quotients, conjugates and whole powers are exact (i²⁰²⁶ = −1). A modulus is exact when |z|² is rational (√26, 2√2). An argument is exact when it is a multiple of π/12 (an exact table of cos(kπ/12) and sin(kπ/12)). Other arguments, such as π/5, are floats. Also: δ with δ² = Δ, az² + bz + c = 0, polynomial roots (degree up to 6, floats), nth roots, and the geometry tests (the triangle's nature from (c − a)/(b − a), alignment, perpendicular lines, parallelogram, midpoint).
- `src/engine/complexExpr.ts`: the reader of complex lines, a sibling of the real parser, not a change to it. It reads `i`, `π`, `e^(iθ)`, `√`, `|…|`, `z̄` (a combining bar), `conj Re Im arg`, the step's letters (z complex; x, y, θ, r real) and names (z_A, z₁, z′, Δ). It evaluates over floats and exactly.
- `src/method/complexLine.ts`: the judge, with the rules of section (b).
- Tests: `src/engine/complex.test.ts` (26) and `src/method/complexLine.test.ts` (27), on lines of 4s-ct-cpx-1 to 5, 3s-gp-cx-1 to 3 and the Bac papers.

**2026-12-12 (after the restart), the board wiring and the first template.**
- The wiring is built, with small edits: a `complex` step on the graph (`graph.ts`: `complex?: ComplexSpec`, `isLineNode`, `notationOf`, `StepNotation.complex`), its judge in `frame.ts`, its reveal in `route.ts`, its slips in `named.ts`, the AI pack's note in `build.ts`, and the pad's row `COMPLEX_ROW` in `keys.ts` (i, |□|, √, π, e, power), shown only on a step that declares `complex`. `i` is typed as a letter key; `editor.ts` is not changed.
- `src/method/templatesComplex.ts`: template `cx_lines`, up to 6 steps of complex lines (cards idea, step1 … step6, conclude). Each step declares its ref, form, goals, angle, `given`, solutions (with the `equation` each one must satisfy), known wrong lines. Everything is checked at build; a wrong goal or root throws.
- 9 named slips in `src/content/methodMutations.complex.misconceptions.json` (`reviewed: false`): i² = +1, a modulus without its root, a modulus with i inside, the sign of an argument, an argument off by π, the opposite, the conjugate, a negative modulus, a missing root.
- Tests: `src/method/packJ.test.ts` (9): the pilot's steps through the board's `evaluateLine`, slips named, build errors, the pad's row only on a complex step.
- Checks: 62 J tests, the 7 app-wide rule suites, keys/graph/methodLoader/packF, and `tsc --noEmit`, all green.

**2026-12-12, J2 `tpl.complex_equation` built (owner: «A, keep defaults»).**
- `cx_equation` in `src/method/templatesComplex.ts`: road `formula` (cards delta, sqrt, roots) and road `chain` (card solve: a ⟺ chain, root lines or S), a real parameter θ sampled (`params`). The solutions are checked against the engine's roots at load.
- The judge (`complexLine.ts`) reads labels (« δ = », « z₁ = »), δ by « δ = 1 + 5i » or « Δ = (1 + 5i)² », one root per line (the step ends when every root is written), and ⟺ chains by the solution set of each statement (polynomials up to degree 7, roots by the engine).
- Default 2: the conj key (z̄, a bar over its group) on the complex row (`editor.ts` FN_KEYS, `MathEditor.tsx`, `keys.ts`, i18n `conj`). Default 3: √(−9) is refused with its own slip `cx_sqrt_negative`.
- Tests: `src/method/packJ2.test.ts` (12). 54 rows flipped, 45 now ok.

**2026-12-12, J3 `tpl.complex_geometry` built.**
- `src/method/templatesComplexGeo.ts`, template `cx_geometry`: points by their affixes (names z_A), up to 4 complex line steps, up to 3 claims judged by G1's `geo_claims` on the figure the affixes draw (O added, hidden), and set cards for a condition on M(z) tested by sampling (line, médiatrice, half-line, segment, circle, circle of diameter).
- Tests: `src/method/packJ3.test.ts` (8), on the pilot's questions 2 to 4. 80 rows flipped, 56 now ok.

**2026-12-12, J4 `comp.ComplexPlane` built (mockup A, the owner's choice).**
- `src/components/complex/ComplexPlane.tsx` + `complexPlaneSchema.ts` (zod): a repère with Re and Im axes, the paper's points and objects, points placed on the crossings with their affixes written under the plane; task mode with `targets`; readonly and replay; events in `docs/DATA.md`. Registered (contract, registry, host, catalog, lesson-only for the AI), demo in `AnalysisDemoScreen`.
- On the board: `placeLine.ts` `PlaceBoard.complex` puts the plane in place of the pad; `cx_geometry` arg `place` builds that step; his line `A(2;3)` is judged by the G0 judge.
- z_A chips: a complex step's names z_A, z_B are pad chips (`src/lesson/worksheet/complexTiles.ts`, `LineEntry.tsx`); they type zA, which the complex reader reads as z_A.
- Tests: `src/components/complex/ComplexPlane.test.tsx` (5), `packJ3.test.ts` (+4). 4 placing rows flipped and ok.

**2026-12-12, pilot `4s-ct-cpx-1` registered by the coordinator, stage 4 «Ready»** (play test 28/28, tutor notes; `reviewLine` now credits a placing line on a similar question; 4a has no similar questions).
- 9 questions on `cx_lines`, `cx_equation`, `cx_geometry` (place, steps, a G1 claim, a set card, the plane chain), 18 similar questions, 15 misconceptions, 9 maps, 33 help steps with ComplexPlane pictures. Plan and tutor notes: `docs/exercises/4S-CT-CPX-1.md`.
- Built for it: `ComplexSpec.plane` (a ⟺ chain in x and y with z = x + iy: each statement is L − R, or |A|² − |B|² when both sides are moduli or a modulus and r ≥ 0; a link holds when the two are proportional at 8 samples; the goal written after a statement of his own finishes the step), the `plane` step arg of `cx_geometry` (checked at load), and `place` optional in `ComplexPlane` (read-only pictures).

**Not built:** the z/z̄ systems and rational equations of J2, θ-dependent claims of J3, the plane's two-tap sets (half-line, circle) and dragged point, the arg/Re/Im keys (typed text reads them; the pad has no key yet), chips for names of more than one letter (z_A; v1 uses one-letter names), and the notebook's LaTeX of an accepted line with i (it shows the typed text). No simulator run.

---

## (a) Every kind of step the complex exercises ask for

The map's row types, grouped. «Ex.» counts exercises (3ème / Bac); one row can need several pieces.

| # | Kind of step | Rows | Ex. (3è/Bac) | Example |
|---|---|---|---|---|
| 1 | **Algebraic form**: a + ib of a product, a quotient (multiply by the conjugate), a power of i, z′ written with x and y | 11 | 3/3 | 3s-gp-cx-1 1a: i²⁰²⁶ = −1; 4s-ct-cpx-5 2a: z′ = (z − i)/(z + 1) in x and y |
| 2 | **Verify a value or an identity**: (1 + 5i)² = −24 + 10i, P(1) = 0, (z − 2i)(…) expanded | 12 | 0/9 | 4s-ct-cpx-1 1a; Bac st 2023p 2b |
| 3 | **Modulus and argument**, lengths |z_B − z_A| | 9 | 2/5 | 4s-ct-cpx-1 2b: BA = \|1 + 5i\| = √26 |
| 4 | **Trigonometric form** r(cos θ + i sin θ) | 6 | 2/0 | 3s-gp-cx-1 3a: a = 2(cos π/3 + i sin π/3) |
| 5 | **Exponential form** re^{iθ}, Moivre, a⁶, cⁿ | 11 | 0/7 | 4s-ct-cpx-3 1: a = √3 + i = 2e^{iπ/6}; 4a: a⁶ = −64 |
| 6 | **Exact cos and sin by two writings** (cos π/12 = (√2 + √6)/4) | 3 | 1/2 | 4s-ct-cpx-4 3c |
| 7 | **Equations**: z² = −9, degree 2 with complex coefficients (Δ, δ² = Δ, the roots), the canonical form, degree 3 with a given root, the other root by the product, a family (E_θ) | 17 | 2/9 | 4s-ct-cpx-1 1b: Δ = (1 + 5i)², z₁, z₂; Bac st 2025c I.2: S = {1 + e^{−iθ} ; 1 − e^{−iθ}} |
| 8 | **True or false** on a computation (a conjugate, a modulus, a power of i) | 5 | 1/0 | 3s-gp-cx-3 A1 to A5 |
| 9 | **Points and vectors**: an affix z_D, z_Ω, the midpoint, aff(AB→) | 13 | 2/5 | 4s-ct-cpx-1 3: z_D = z_A + z_C − z_B = −3 + 4i |
| 10 | **The nature of a figure**: right angle (a quotient that is imaginary pure), isosceles, equilateral, square, rhombus, rectangle, alignment, (AD) ⟂ (BC), orthocentre | 17 | 2/8 | 4s-ct-cpx-1 2c: (z_C − z_B)·conj(z_A − z_B) = 26i, so rectangle isocèle en B |
| 11 | **Sets of points**: \|z − a\| = \|z − b\| (médiatrice), \|z − a\| = r (cercle), arg z ≡ θ (demi-droite), Re z′ = 0 or Im z′ = 0 with z = x + iy | 25 | 4/5 | 3s-gp-cx-4 3: Im z′ = 0 ⟺ y = 2x + 2, the line (AB) minus A |
| 12 | **Areas** of a triangle or rhombus from moduli | 4 | 0/4 | Bac st 2023p 4.ii: aire = AD × BC/2 = 4√3 |
| 13 | **Maps** z′ = az + b or az̄ + b: write it, its fixed point, an image | 8 | 0/3 | 4s-ct-sim-1 5b: z = −(i/2)z + i ⟺ z = (2 + 4i)/5 |
| 14 | **Place or draw** in the plane: points from their affixes, a half-line, a moving point M on a circle | 3 | 2/1 | 3s-gp-cx-1 4a: arg z ≡ π/3, the half-line [OA) without O |
| 15 | **A parameter θ** in a family (e^{iθ} − 1 = 2i sin(θ/2)e^{iθ/2}, «imaginary pure ⟺ θ = −2π/3») | 4 | 0/3 | Bac m 2024p 3a, 3c |

**nth roots** (zⁿ = a, racines de l'unité): no mapped row asks for them, but the séries for 4ème Maths do (section (h)). The engine already has them (`nthRoots`). The template adds them as one more kind of equation when an exercise needs them.

**What other packs serve inside these exercises:** oriented angles (u→, OM→) ≡ θ [2π] are `line.angle` (pack F); cos(π/12) as a trig value is `tpl.trig` (F); the figure with its marks is `comp.GeometryCanvas` (G1); the similitudes are `tpl.transformations` (H).

---

## (b) How the app checks each kind

**The idea.** Every complex value of a step comes from the engine, exactly. The content writes texts (`1+5i`, `sqrt(3)+i`, `2e^(iπ/6)`) and the template reads them with the exact reader when the exercise loads. A wrong goal, a wrong root or a wrong claim throws, so the exercise does not load (as in packs D and B2).

**The line, `line.complex` (built).** He writes chains as on paper:

    (1 + 5i)² = 1 + 10i + 25i² = −24 + 10i
    |z_A − z_B| = |1 + 5i| = √26
    a = √3 + i = 2(√3/2 + i/2) = 2e^(iπ/6)
    arg(ab) ≡ arg a + arg b ≡ π/6 + π/2 ≡ 2π/3 [2π]

- **Each side must equal the one before it.** The first side must equal his last line on the step, or the quantity the step asks.
- **How sides are compared:**
  - a line with no letter is compared at 10⁻¹², like pack A's exact lines;
  - a line in z is compared at 8 complex sample points, and a line in x, y or θ at real samples on the letter's interval (θ ∈ ]0, π[ for Bac st 2025c).
  - An argument line (`angle`, or a line written with ≡ … [2π]) is compared modulo 2π.
- **The form finishes the step.** The last side must be written in the step's form:
  - algebraic: one real term and one i term, so 1 + 10i − 25 is not finished;
  - exponential: re^{iθ} with r > 0 at every sample, so −2e^{iπ/6} is not finished;
  - trigonometric: r(cos θ + i sin θ), the same θ twice;
  - real or imaginary pure;
  - or one of the content's written goals (√26, 2√2).
- **«Montrer que»:** the printed result written with no work is `skipped` (D99).
- **Named slips** (`mut.cx_*`):
  - i² read as +1 (the previous side computed with i² = 1);
  - a modulus with no root;
  - |a + ib| = √(a² − b²);
  - an argument with the wrong sign, or off by π (arctan without the quadrant);
  - the opposite, or the conjugate in place of the number;
  - a missing root in S;
  - and the content's own `knownWrong`.

**The kinds, one by one:**

| Kind | What the student does | What the engine computes and checks | What cannot be checked, and what we do |
|---|---|---|---|
| 1, 2, 3, 5 values and identities | Complex lines | The exact value of the asked quantity; the form of the last side | — |
| 4, 5 forms | Lines down to r(cos θ + i sin θ) or re^{iθ}; the step can ask r and θ first («\|a\| = 2», «arg a ≡ π/6 [2π]») | \|a\| exact; arg a exact on the π/12 grid, else a float at 10⁻⁹ | — |
| 6 cos π/12 | Two writings of the same number, then identification | Pack F's `tpl.trig` for the trig value; the complex lines for the two writings | — |
| 7 equations | Δ (a line), δ with δ² = Δ (a line, «δ = 1 + 5i»), z₁ and z₂ (lines from the formula), then S = {…} or «z = … ou z = …» | Δ, the two δ, the roots, exactly; S compared as a set; a missing root is named. A ⇔ chain (canonical form, «a² = b² ⟺ a = b ou a = −b») is judged by the solution set of each statement | A δ found by the system x² − y² = a, 2xy = b can be written as lines in x and y (`line.system`, pack B2), or picked from cards; default: lines |
| 8 true or false | The pick, then the justification as a complex line | The truth is computed | — |
| 9 points | Lines with the names z_A, z_B («z_D = z_A + z_C − z_B = −3 + 4i») | The affixes from the content, checked | — |
| 10 nature | (i) the computation (a quotient or (z_C − z_B)·conj(z_A − z_B)) as lines; (ii) the claim, picked or typed («imaginaire pur»); (iii) the reason card («(AB) ⟂ (AC)», «AB = AC») | The engine decides the nature exactly (`triangleAt`, `aligned`, `perpendicular`, `parallelogram`). The truth of a claim card is computed | The written sentence stays a card (D100) |
| 11 sets of points | (i) the ⇔ chain in x and y (`line.letters`, pack B1); (ii) the set, picked from cards (médiatrice of [AB], cercle de centre Ω et de rayon r, demi-droite, droite privée d'un point) | Each card is tested by sampling: points of the set satisfy the condition, points off it do not. «Privé de A» is checked at A | Drawing the set: J4's plane, or the paper (rule 17) |
| 12 areas | Value lines from moduli | Exact, from the affixes | — |
| 13 maps | Lines for a and b («a = (z_C − i)/(z_A − i)»), the fixed point as an equation | The map from two images; its fixed point | The classification (rotation, similitude) is pack H |
| 14 place or draw | Places points on the plane, or the half-line | Half a grid step, as `curve_draw` | Until J4: the plane of pack C (GridPlacer) for points; a half-line is a pick card |
| 15 parameter θ | Lines in θ, sampled on its interval | The writing holds at every sample; «r > 0» is checked on the interval (the 2cos(θ/2) factor) | «θ = −2π/3 in ]−π, π[» is a pack F angle line |

**Never checked anywhere:** a drawing on paper, the words of a justification (sentence cards, D100), and the student's own choice of method (by the conjugate or by the exponential form: both pass, since only values are compared).

---

## (c) The pieces to build, in order

Sizes: S = 1, M = 2.5, L = 5, as in `MISSING_PIECES.md`. The total stays 15.

### J1 «Calculs»: size 7.5, no new screen. **Built 2026-12-12.**
1. `engine.complex` (L).
2. `line.complex` (M), and its board wiring. The wiring is small edits:
   - a `complex` step on the graph;
   - its judge in `frame.ts`, its reveal in `route.ts`, its slips in `named.ts`;
   - the AI pack;
   - the pad's complex row, shown only on a step that declares it: i, |□|, √, π, e^□ (built); z̄ and arg (not yet, question 2).
3. `cx_lines` (built): the first part of J2's template, usable now for steps of computations.

### J2 «Équations»: size 2.5, no new screen
1. **`tpl.complex_equation` (M).**
   - `cx_lines` (built in J1): steps of complex lines, each declared with its ref, names, letters, form, goals and «Montrer que».
   - B2's pieces serve here: δ by the system x² − y² = a, 2xy = b is `line.system`; the factor of a degree-3 P(z) by identification is `tpl.polynomial` with complex coefficients only after J (B2 reads real coefficients).
   - `cx_equation`: degree 2 as cards Δ → δ → z₁, z₂ → S, with the canonical form as another road; degree 3 with a given root (P(z₀) = 0, the factor by identification, then degree 2); the other root by the product or the sum; zⁿ = a; families in θ.

   Every value is checked at build.

**Pilot of J2: 3s-gp-cx-3** (true or false, forms, a²), which needs nothing else. Then 4s-ct-cpx-1 Q1.

### J3 «Géométrie»: size 2.5, no new screen
1. **`tpl.complex_geometry` (M):**
   - affixes of points and vectors;
   - lengths;
   - the nature of a triangle or a quadrilateral, with claim cards whose truth is computed;
   - (AB) ⟂ (CD) and alignment;
   - sets of points as ⇔ chains in x and y with set cards tested by sampling;
   - z′ = az + b, its fixed point and an image.
   It reuses G1's claim reader where it fits (`readGeoClaim` in `src/engine/geoClaims.ts`: «A, B, C alignés», «(AB) ⊥ (CD)», «ABC isocèle en A», «I milieu de [AC]») and its reason cards: the claim's truth comes from the affixes (complex.ts `triangleAt`, `aligned`, `perpendicular`) instead of G1's six positions, since a complex figure is fixed. Oriented angles (u→, AB→) ≡ θ [2π] are pack F's `line.angle`, with the same «≡ … [2π]» writing that the complex judge already reads for arguments.

**Pilot: 4s-ct-cpx-1** (second-degree equation, then the square ABCD and the médiatrice), as `MISSING_PIECES.md` says. All of its rows are J1 + J2 + J3, plus `comp.PointPlacer` (G0, built) for placing A, B, C.

### J4 «Le plan complexe»: size 2.5, the only new screen
1. **`comp.ComplexPlane` (M): mockup first.** Three versions are in `docs/content/mockups/complex-plane-mockups.html`:
   - **A «Repère + affixes» (recommended):** G1's `GeometryCanvas` in repère mode, with axes Re and Im. Its figure is a G1 `PointDef` list whose points are fixed affixes; its objects and marks (`FigObject`: segment, line, ray, circle; `Mark`: right angle, ticks, arc) are G1's, and a tap on a point writes its letter as G1's canvas does. Placing a point uses G1's `snapOn`/`judgeOn` on the grid's crossings (the G0 placing): its affix is written in the line as he would write it (2 + 3i). A half-line or a circle is two taps (its origin or centre, then one of its points). Nothing is computed while a finger moves.
   - **B «Vecteur vivant»:** z is an arrow from O that he drags. Its modulus and argument show live, and a slider turns θ. It is good for exponential forms, but heavier on cheap phones.
   - **C «Carte de lecture»:** a fixed figure drawn by the engine; he taps answers on it (which point has this affix, which set is drawn). Nothing to place.

**What J4 unlocks:** 3 rows (3s-gp-cx-1 4a, 4s-ct-cpx-5 4a, Bac m 2024p 3c). It also serves the complex geometry rows that the maps sent to `comp.GeometryCanvas` (8 Bac exercises) if you choose A, because A is the same canvas in repère mode.

---

## (d) «J'écris seul» on a complex question

As the other packs: the solo sheet stays as D87, D100 and D115 made it.
- Complex lines are judged in any order.
- The final form finishes a part. For «Montrer que a = 2e^{iπ/6}», the printed result alone is skipped.
- Equations: «Ma copie» reads Δ, δ, z₁, z₂, then S, in the exam's order.
- Geometry: the computation lines, then the claim card, then the reason card, read as one sentence: «(z_C − z_B)·conj(z_A − z_B) = 26i est imaginaire pur, donc (BA) ⟂ (BC) ; et BA = BC ; donc ABC est rectangle isocèle en B.»
- Sets of points: the ⇔ chain, then the set card.

---

## (e) Questions for you

**Answered 2026-12-12 (owner «A, keep defaults»): mockup A, and every default below.**

Each one has a default. «OK» keeps them all.

1. **The screen.** A «Repère + affixes», B «Vecteur vivant» or C «Carte de lecture»? *Default: A.* It is G1's `GeometryCanvas` in repère mode, with the grid placing you chose for pack C and G0. Being the same canvas, so the 8 Bac exercises mapped to GeometryCanvas need no second figure. Nothing is computed while a finger moves.
2. **The conjugate on the pad.** z̄ as a bar key over the last atom, or as conj(□) shown with a bar? *Default: the bar key; it writes conj(□) underneath, and shows z̄.*
3. **√ of a negative number.** Tunisian copies never write √(−9). Should √(−9) = 3i be refused with a named note («√ n'existe que pour un réel positif»)? *Default: yes.*
4. **δ with δ² = Δ.** Should the student be able to find δ by the system x² − y² = Re Δ, 2xy = Im Δ written as lines, or should δ be given when the exercise gives it? *Default: lines when the exercise asks for δ; when the paper gives Δ = (1 + 5i)², the check is one line.*
5. **Arguments.** Accept any measure (π/6 + 2π) on an «argument» line, and the principal one only when the paper says «la mesure principale». *Default: yes.*
6. **Exact arguments.** The engine is exact on multiples of π/12 (every mapped exercise). Others (π/5 in the nth roots of 4ème Maths) are compared at 10⁻⁹. *Default: yes, no change.*
7. **The 3ème Maths chapter.** Its exercises stop at the trigonometric form (no e^{iθ}). Should the exponential key be hidden on 3ème steps? *Default: yes: a step's keys come from its form, and a 3ème step never declares e^{iθ}.*

---

## (f) The shared files it touches

**New files** (nobody else edits them):
- engine: `src/engine/complex.ts` (it was a 7-line stub), `complexExpr.ts`;
- lines and templates: `src/method/complexLine.ts`, `templatesComplex.ts` (J2, J3);
- slips: `src/content/methodMutations.complex.misconceptions.json`;
- the screen: `src/components/complex/ComplexPlane.tsx` (J4);
- tests: `src/engine/complex.test.ts`, `src/method/complexLine.test.ts`, `src/method/packJ.test.ts`.

**Shared files, small edits** (the same ones packs B2 and F touch):
- `src/method/graph.ts`: `complex?: ComplexSpec` on a node, `isLineNode`, `notationOf`, `StepNotation.complex`;
- `src/method/frame.ts`: the judge, in the `system || trig || poly` branches;
- `route.ts`: the reveal;
- `src/mistakes/named.ts`: `COMPLEX_SLIPS`;
- `src/method/library.ts`: the slips file and the template;
- `src/ai/packs/build.ts`: the step's note;
- `src/lesson/lines/editor.ts`: conj, arg, Re, Im in FN_KEYS (not done yet; `i` already types as a letter key, so J1 needed no edit there);
- `src/lesson/worksheet/keys.ts`: COMPLEX_ROW (done);
- `MathEditor.tsx` and `latexSubset.ts`: the labels z̄, arg, Re, Im;
- i18n: the key names and the step names;
- `docs/content/B1_CAPABILITIES.md`: `have:engine.complex`, `have:line.complex`.

**Never touched:** `src/engine/expression/parse.ts`. The real parser keeps refusing `i` (its README says so), so no real step can read a complex value by mistake.

**Timing:** pack F (`trigLine.ts`) and B2 (`polyLine`, tables) are editing the same branches of `frame.ts`, `graph.ts` and `keys.ts` today. J's wiring adds one more name to the same conditions, with the Edit tool only.

---

## (g) The count

| Slice | Size | Size so far | 3ème | Bac | New | Pilot |
|---|---|---|---|---|---|---|
| J1 calculs | 7.5 | 7.5 | 0 | 0 | 0 | — (built; 1 row alone: 3s-gp-cx-3 A4) |
| J2 équations | 2.5 | 10 | 1 | 0 | 1 | 3s-gp-cx-3 |
| J3 géométrie | 2.5 | 12.5 | 2 | 1 | 3 | **4s-ct-cpx-1** |
| J4 le plan | 2.5 | 15 | 1 | 0 | 1 | 3s-gp-cx-1 (4a draws the half-line) |
| **J alone** | **15** | | **4** | **1** | **5** | |
| after F, G1, H, B2 | | | | +12 | +12 | |

- **J alone:** 3s-gp-cx-3 (J2); 3s-gp-cx-2, 3s-gp-cx-4, 4s-ct-cpx-1 (J3); 3s-gp-cx-1 (J4).
- **They also wait on another pack:**
  - F (`line.angle`, `tpl.trig`): 4s-ct-cpx-3, 4s-ct-cpx-4, 4s-ct-bac-se-2026p-3, 4s-ct-bac-st-2025c-2, 4s-ct-bac-m-2024p-1;
  - G1 (canvas, areas, claims): 4s-ct-bac-se-2023p-2, 4s-ct-bac-si-2025p-1, 4s-ct-bac-st-2023p-1, 4s-ct-cpx-2 (with B2's `tpl.polynomial`);
  - H: 4s-ct-cpx-5 (LocusTracer), 4s-ct-sim-1 and 4s-ct-sim-2 (transformations).
- **With J4 version A,** the 8 rows mapped to `comp.GeometryCanvas` in complex exercises can move to `comp.ComplexPlane`. 4s-ct-bac-se-2023p-2 would then need only J.

**Chapter slots:** J fills «Nombres complexes» in 3ème Maths (4 exercises) and in 4ème Maths, Sc. exp., Techniques and Info, which share the 4s-complexes-transformations unit. These are the Bac Maths core.

---

## (h) The Tunisian séries and devoirs read for this plan

Read online on 2026-12-12 (listings and the search engine's snippets; the documents are PDFs, which were not opened, not copied and not saved). Teachers are not named.

**What happened with each site:**
- **devoir.tn** answered.
- **sigmaths.net** timed out.
- **tadris.tn** redirects to a host that does not resolve.

**4ème Mathématiques** (devoir.tn, `4-ème-années/Mathématiques/Mathématiques/Séries/Séries-liste-1.html`, 10 complex items out of about 97; «Séries corrigées / complexe»):
- «Série n°03 cours complex»: a degree-2 equation with complex coefficients, and the nth roots of unity.
- «Complexes et isométrie», «Complexes et similitudes», «QCM nombres complexes» (2017): maps z ↦ az + b, and a multiple-choice sheet.
- Devoir de contrôle n°1 (2016-2017): an equation with the parameter θ, and δ² = Δ.
- sigmaths, «DevContr1_4M 2011-2012» (seen only in the search engine): a rotation as z ↦ az + b, the exponential form of an image, and a degree-2 equation.

**4ème Sciences expérimentales** (devoir.tn, Séries 2014-2015 to 2019-2020, devoirs de contrôle n°1):
- trigonometric and exponential forms of affixes, then alignment;
- a rhombus with a parameter for its area;
- a set of points with a collinearity condition;
- a degree-2 equation whose coefficients contain e^{iθ}, then the triangle's nature;
- a compilation of Bac exercises from 2008 to 2019;
- devoirs: exponential form then tan(7π/12); exponential form then a rectangle; degree 2 then concyclic points; degree 2 then an isosceles triangle.

**4ème Sciences techniques** (thin):
- devoir de contrôle n°1 2015-2016: exponential form of powers and quotients;
- a 2016-2017 summary sheet: conjugate, argument, exponential form, square roots.
- The Techniques séries listing did not load.

**4ème Sciences de l'informatique** (devoirs de synthèse only):
- factorising a degree-3 polynomial with complex coefficients and a given root, solving in ℂ, the modulus;
- a cubic in ℂ and a right isosceles triangle;
- checking that a value is a root, then finding the coefficients;
- Bac 2012 Info exercise 1: complex numbers and geometry.

**3ème Mathématiques** (devoir.tn, Séries 2009-2010 and 2010-2011; devoirs de contrôle n°2 and n°3):
- real and imaginary parts of products and quotients;
- the modulus and argument of three affixes;
- the trigonometric form, then geometry with several points.
- No exponential form, no nth roots, and no equations with complex coefficients were seen. devoir.tn also files complexes under 3ème Sciences techniques: true or false on the modulus and argument, and u/v in algebraic and trigonometric form.

**What the séries ask most** (about 22 items with visible content):

| What is asked | Items |
|---|---|
| exponential or trigonometric form | about 11 |
| the nature of a figure | about 9 |
| degree 2 in ℂ (about 3 of them with θ) | about 7 |
| modulus and argument | about 6 |
| algebraic form, conjugate, quotient | about 5 |
| degree 3 with a root | about 3 |
| transformations (4ème Maths) | about 3 |
| sets of points | about 2 |
| nth roots | about 1 |

This matches the maps (section (a)) and gives three answers:
- J2 must handle the θ families (question 4's default);
- nth roots are a 4ème Maths item that J2 must cover even though no mapped row asks for one;
- 3ème Maths stays without e^{iθ} (question 7).
