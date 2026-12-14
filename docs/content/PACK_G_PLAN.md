# Pack G, plane geometry: plan for the owner (D128)

Written 2026-12-10. This is a plan and nothing is built: no code under `src/` or `tools/`. Build order stays D2 → pack D → B2 → G. The mockups for the geometry screen are in `docs/content/mockups/geometry-canvas-mockups.html`.

Sources:
- the 14 maps in `docs/content/b1/` and `GAPS.json` (2026-12-08);
- the exercises in `docs/exercises/1s/`, `2sc/` and `3s/3s-geometrie-plan/`, and their `check_*.py` scripts;
- the board code (`src/engine/expression/`, `src/method/templates*.ts`, `src/engine/placement.ts`, `src/proof/`, `src/content/reasons/reasons.json`).

The counts treat packs A, B1, C, M and E as built, the same way `tools/content/packs.py` does.

**In short:**
- Pack G touches 127 exercises: 1ère 27, 2ème 35, 3ème 33, Bac 32.
- 40 of them become playable once G is done (1ère 18, 2ème 15, 3ème 6, Bac 1). Most of the others also need H (transformations), I (space) or J (complex). Those three packs reuse G's engine and canvas.
- G splits into four slices, G0 to G3. The first slice needs no new screen. The second slice (the figure) is the big one and holds the only new screen.

---

## (a) Every kind of step the geometry exercises ask for

These are the rows of the maps that need a pack G piece. The «Exercises» column is split as 1ère / 2ème / 3ème / Bac. Each example comes from our own exercises.

| # | Kind of step | Exercises (1è/2è/3è/Bac) | Questions | Example |
|---|---|---|---|---|
| 1 | **Construct** a figure or a point («Construire», «Faire une figure») | 27 (7/8/2/10) | 32 | 1s-somvec-1 Q2: construct E with BE→ = BA→ + BC→ |
| 2 | **Place** points in a repère or on a graduated line | 15 (2/2/6/5) | 15 | 1s-repere-3 Q1: place A(−2 ; 1), B(2 ; 3), C(4 ; −1) |
| 3 | **Compute a length** (Thalès, Pythagore, relations métriques, a ratio) | 27 (11/8/7/1) | 62 | 1s-thales-2 1b: BD² = 36 + 81 = 117, so BD = 3√13 ≈ 10,82 |
| 4 | **Compute an angle** in degrees (angle sum, inscribed angle, alternes-internes, bissectrice) | 13 (6/2/3/2) | 31 | 1s-ang-1 1.ii: angle BAC = 180 − 60 − 40 = 80° |
| 5 | **Prove a property or a nature, with its reason** (parallel, perpendicular, midpoint, aligned, on a circle, isosceles, losange…) | 52 (18/22/9/3) | 153 | 1s-thales-2 4a: (PQ) // (AD), d'après la réciproque de Thalès |
| 6 | **Vectors and Chasles** (a vector equality, simplify, decompose) | 17 (5/8/3/1) | 31 | 1s-somvec-3 2a: from 3MA→ − MB→ − MC→ = 0→ to AM→ = −(AB→ + AC→) |
| 7 | **Coordinates in a repère** (components, distance, midpoint, determinant, equation of a line or a circle, intersection) | 19 (4/8/5/2) | 75 | 1s-repere-3 6a: D with AD→ = BC→, so D(0 ; −3) |
| 8 | **Areas and perimeters** (and the scale k: lengths × k, areas × k²) | 18 (9/7/2/0) | 23 | 1s-thales-1 2b: the perimeter × k, the area × k² |
| 9 | **Barycentre** (place it, regroup, reduce Σ αᵢ MAᵢ→) | 4 (0/4/0/0) | 10 | 2s-t1-ch06-2 Q1: AJ→ = (1/4) AC→, then place I, J, K |
| 10 | **Sets of points (lieux)** | 16 (2/7/6/1) | 28 | 2s-t1-ch06-1 3b: 3MG = 6 gives the circle of centre G and radius 2 |

Other kinds also use G pieces, but they belong to other packs:
- transformations: 25 exercises, 106 questions (pack H);
- oriented angles: 6 exercises, 24 questions (`line.angle`, pack F);
- the ratios of a right triangle: 4 exercises, 10 questions (`tpl.trig`, pack F);
- space: 33 exercises, 272 questions (pack I);
- algebra proofs that only need lower-level reason cards (order rules, «un carré est positif»): 18 exercises, 32 questions.

Kinds 3 to 5 make up most of 1ère. Kinds 5 to 7 make up most of 2ème.

---

## (b) How the app checks each kind

**The idea: a hidden repère behind every figure.**

Each exercise's JSON describes its figure as a short list of points:
- some come from numbers: A(0 ; 0), D(9 ; 0), the poles 6 m and 3 m;
- the others are built from them: the midpoint, the intersection of two lines, the point at 1/3 of [BD], the foot of a perpendicular, a point on a circle, the image of a point by a vector.

The engine computes every point's coordinates. This is exactly what our `check_chXX.py` scripts already do: each script places its figure in a repère. They are the blueprint for each exercise's figure.

**A fixed figure and a free figure.**
- A figure given by numbers (two poles of 6 m and 3 m, 9 m apart) has one model.
- A free figure («ABC est un triangle», «ABCD est un parallélogramme») is drawn by the engine in 6 random positions. It avoids flat shapes and very small angles, and runs the same list of points in each position.
- A value or a claim must hold in every position. This catches a claim that is only true «on the drawing».

**When the exercise loads** (as the analysis templates do today), the engine:
- computes every target value and checks every true claim;
- checks every claim card's truth and every reason's conditions.

If the content is wrong, the exercise does not load. The engine never trusts a value written in the content.

| Kind | What the student does | What the engine computes and checks | What cannot be checked, and what we do instead |
|---|---|---|---|
| 1 Construct | Puts the construction steps in order (plan cards, as today), then places the result point on the figure | The point's target position; each step is drawn on the canvas once the steps are in order | A drawing with a compass and a set square cannot be checked. The paper drawing stays on paper, like «Tracer (C)» (rule 17). No compass tool in the first version. |
| 2 Place | Taps the spot: a grid node in a repère, a mark on a graduated line, or a spot on a segment, a line or a circle of the figure | Right within half a snap step of the target, the same rule as `curve_draw` (you chose it for pack C). On the figure, a point snaps to 1/12 of a segment. The note names the error («mesuré depuis D») | — |
| 3 Length | Types lines with point names: «BD² = AB² + AD² = 36 + 81 = 117», «BD = √117 = 3√13», «DH/DA = DO/DB = 1/3» | AB, BD, DH… are numbers taken from the model. Each side is compared with the engine's value (the `line.exact_real` judge, 10⁻¹²), and the last line must reach one of the content's final forms. A wrong ratio (OD/OA in place of OD/OB) is false on the model. «À 0,01 près» uses `line.rounded` | — |
| 4 Angle | Types lines with angle names: «ABC^ = 180 − 60 − 40 = 80» | The angles of the model, in degrees, not oriented | — |
| 5 Property | (i) the claim: typed with the claim keys «(OH) // (AB)», or picked from 2 or 3 claim cards; (ii) the reason: «Pourquoi ?», reason cards | **The claim:** checked on the model (parallel, perpendicular, aligned, midpoint «I = A*C», on a circle, equal lengths, the nature of a triangle or a quadrilateral, médiatrice, bissectrice, centre de gravité, concyclic). The truth of a claim card is computed, not written. If a free figure is true in some positions only, he sees «pas toujours vrai» and the position where it fails. **The reason:** the accepted sets are written in the content, as in today's proof chain. What is new: each lower-level reason card lists its conditions (Thalès: O, D, B aligned; O, C, A aligned; (DC) // (AB)), and the loader checks them on the model. So the content cannot accept a reason that does not apply | We do not check that the conditions were written before the step. The order of the chain does that (`given:` and `step:`), as for the Bac proofs today. The written sentence of the copy is a card (D100) |
| 6 Vectors | Types vector lines: «AB→ + AC→ = AD→ = 2AI→» | Each named vector is computed in every position of the figure, and the two sides must be equal in all of them (like `line.expr_x`, which tests sample points). A wrong Chasles (AB→ + BC→ = CA→) fails in one position and is named | — |
| 7 Repère | Types coordinates (x ; y), components, distances, det(u→, v→), an equation «y = 2x − 1» or «2x − y − 1 = 0» | The model's numbers. An equation is right when two points of the model satisfy it and it is a line (or a circle). An intersection uses `line.system` (pack B2) | — |
| 8 Areas | Value lines, as in kind 3 | Areas computed from the model (triangle, trapezium, disc, sector). The scale rule (× k, × k²) is a claim card whose truth the engine computes | — |
| 9 Barycentre | Places G (kind 2) and types vector lines «AG→ = (1/3) AB→», «2MA→ + MB→ = 3MG→» | G from its weights. M is one more free point of the figure | — |
| 10 Sets of points | — | Not in pack G | They need pack H's LocusTracer. Until then the question shows «Bientôt». Most of these exercises are blocked by H anyway |

**Never checked anywhere:** the words of a written justification (they stay sentence cards on «Ma copie»), the figure the student draws on paper, open questions («Que peut-on dire ?»: cards), and the facts of the story (the poles are vertical: these are given).

---

## (c) The pieces to build, in order

Sizes: S = 1, M = 2.5, L = 5, as in `MISSING_PIECES.md`. The total stays 28.

Inside each slice the order is: the engine first, then the lines, then the templates, then the components.

### G0 «Sans figure»: size 2, no new screen

1. **`proof.reasons_lower`, part 1 (S):** about 15 order and algebra reason cards for 1ère and 2ème. Examples: «si 0 < a < b alors 1/a > 1/b», «un carré est positif», «la racine carrée conserve l'ordre», «on multiplie par un négatif : on change le sens». French and derja, `reviewed: false`.
2. **`comp.PointPlacer` (S):** this is pack C's `GridPlacer` used with points only and no curve. `curve_draw` already accepts no `expr`, so placing points in a repère may already work and only needs a test. The new part is a graduated line, which is GridPlacer with a single axis.

Pilot: 1s-num2-3 (reasons), with 2s-suar-1 4a to place the points (n ; Uₙ).

### G1 «La figure»: size 20, the only new screen

1. **`engine.geo2d` (L):**
   - the list of points, the model and the 6 positions;
   - lengths, angles in degrees, areas;
   - the claim tests, with a tolerance.

   Its tests run the checks of `check_ch01.py` and `check_ch02.py`.
2. **`proof.reasons_lower`, part 2 (S, counted as 1.5):** about 25 geometry cards in 1ère to 3ème words, each with its conditions:
   - alternes-internes and correspondants, and their converses;
   - two lines perpendicular to the same line;
   - Thalès and its converse in its three positions, the droite des milieux;
   - Pythagore and its converse, the relations métriques;
   - the inscribed angle (in degrees), the circle with a diameter;
   - the médiatrice, the bissectrice, the centre de gravité at 2/3;
   - the parallelogram, losange, rectangle and carré in non-oriented words.
3. **`tpl.geo_values` (M):** value lines with segment and angle names (a point-name reader, the ^ and ° keys).
4. **`tpl.geo_claims` (L):**
   - the claim reader: //, ⟂, ∈, =, «I = A*C», and the nature words;
   - claim cards whose truth is computed;
   - the loader's check of each reason's conditions;
   - «pas toujours vrai» with the position where the claim fails.
5. **`tpl.areas` (S).**
6. **`comp.GeometryCanvas`, first version (L): mockup first.** It draws:
   - the model, its labels and the marks: a right angle as a small square, equal lengths as ticks, the given parallels as arrows.

   The student can:
   - fold it into a strip at the top of the board;
   - tap a point or a segment to put its name on the line he is writing;
   - place a point on a segment, a line or a circle.

   It also shows the construction steps one by one.

   What it does not do yet: the animated transformations and LocusTracer (pack H), and weighted points (G3).

Pilot: **1s-thales-2** (two poles and two cables), as `MISSING_PIECES.md` suggests. All four of its questions need only G1. Then 1s-ang-3, which has a «Faire une figure» and a circle.

### G2 «Vecteurs et repère»: size 5

1. **`line.vector` (M):**
   - AB→ typed with an arrow key; sums, k·u→, 0→;
   - coordinates (x ; y), det(u→, v→), the scalar product (3ème).

   The reader is written for 2 or 3 components, so pack I (space) can reuse it.
2. **`tpl.analytic_geometry` (M):** distance, midpoint, the equation of a line or a circle, the distance from a point to a line, intersection.

Pilots:
- 1s-repere-3: all of its pieces are in G0 + G1 + G2;
- then 1s-somvec-1: a free triangle and vectors.

### G3 «Barycentre»: size 1

1. **`tpl.barycentre` (S):** weights, regrouping («barycentre partiel»), the reduction of Σ αᵢ MAᵢ→.

Pilot: 2s-t1-ch06-2.

### What 1ère and 2ème need first

- **G0 can be built at any time:** it needs no engine and no screen.
- **G1 alone takes 1ère from 2 to 7 playable exercises today:** angles and Thalès.
- **G2 is what 2ème needs most:** vectors and the repère.

The canvas is the one piece that needs your yes. It sits in G1, so its mockups come now.

**What later packs reuse:**
- H (transformations) adds the images of points to the same engine, and uses the canvas for the animation and LocusTracer.
- J (complex) checks its geometry claims with the same tests.
- I (space) uses the vector reader in 3D.

---

## (d) «J'écris seul» on a geometry question

The solo sheet stays as D87, D100 and D115 made it. Only the figure and the claim keys are new.

- **The figure:** a folded strip pinned above the copy. A tap opens it full size. A tap on a point or a segment writes its name into the line he is typing.
- **«Ma copie», in the exam's order:**
  - «Les données»: the given facts, as sentence cards;
  - «Le calcul»: the value lines, judged in any order (D87);
  - «La propriété»: the reason. Here he picks from the **chapter's whole list**, not the 3 cards of the board, so the list gives nothing away;
  - «La conclusion»: the claim, typed.
- **The copy reads as one sentence,** as on paper: «(OH) ⟂ (AD) et (AB) ⟂ (AD) ; or deux droites perpendiculaires à une même droite sont parallèles ; donc (OH) // (AB).»
- **A proof question:** he fills the chain in any order. «Vérifier ma preuve» marks only the first weak slot (D115 choice 5).
- **A placing or construction step:** the canvas opens in a sheet, he places the point, and he comes back to the copy. A construction is written as the ordered steps on the copy, and its result point is placed.
- **Sets of points:** the question shows «Bientôt» until pack H.

---

## (e) Questions for you

Each one has a default. «OK» keeps it.

1. **The screen.** *Answered 2026-12-11 (owner «Yes, A for both»): A.* Which mockup: A «Figure épinglée», B «Figure vivante» or C «La copie d'abord»? *Default: A.* It reuses the proof chain and the grid placing you chose for pack C, and nothing is computed while a finger moves, which matters on cheap Android phones.
2. **The order.** G0 needs no new screen and costs 2. Should it wait for its turn after B2, or be built earlier, when a builder is free? *Default: keep the order (D → B2 → G); G0 is the first thing done when G starts.*
3. **Free figures** («ABC est un triangle»). On screen, the figure always looks like the paper's, and the 6 positions only check behind it. When his claim is true on the drawing but not always, should we show him a figure where it fails? *Default: yes.*
4. **«Construire» and «Faire une figure».** He puts the construction steps in order, then places the point; there is no compass tool. *Default: yes. We add a compass only if students ask for it.*
5. **Reasons.** On the board, «Pourquoi ?» shows 3 or 4 cards. On «J'écris seul», it shows the chapter's whole list. *Default: yes.*
6. **Notation.** The ^ key shows the angle as ABC with a hat. «I = A*C» is accepted for a midpoint in 1ère and 2ème (the devoirs' habit). Vectors get an arrow key. *Default: yes.*
7. **Sets of points before pack H.** These questions show «Bientôt». *Default: yes.* The other way is to pick among a few sets that the engine tests by sampling: about 1 more point of work.

The roughly 40 new reason cards and every derja sentence are `reviewed: false` until the teacher reads them.

---

## (f) The count

**If G is built in the planned order** (after D, B2 and F): exercises that become fully playable, by class.

| Slice | Size | Size so far | 1ère | 2ème | 3ème | Bac | New | Pilot |
|---|---|---|---|---|---|---|---|---|
| G0 sans figure | 2 | 2 | 3 | 4 | 2 | 0 | 9 | 1s-num2-3, 2s-suar-1 |
| G1 la figure | 20 | 22 | 9 | 3 | 2 | 0 | 14 | **1s-thales-2** |
| G2 vecteurs et repère | 5 | 27 | 6 | 7 | 2 | 1 | 16 | 1s-repere-3 |
| G3 barycentre | 1 | 28 | 0 | 1 | 0 | 0 | 1 | 2s-t1-ch06-2 |
| **Pack G** | **28** | | **18** | **15** | **6** | **1** | **40** | |
| then H (transformations) | 7.5 | | +6 | +11 | +8 | +8 | +33 | |

The exercises in each slice:

**G0**
- 1ère: 1s-num2-1, 1s-num2-2, 1s-num2-3
- 2ème: 2s-gen-1, 2s-suar-1, 2s-t1-ch01-1, 2s-t1-ch01-3
- 3ème: 3sab-etu-2, 3sab-sui-1

**G1**
- 1ère: 1s-aff-3, 1s-ang-1, 1s-ang-3, 1s-thales-1, 1s-thales-2, 1s-thales-3, 1s-trigo-1, 1s-trigo-2, 1s-trigo-3
- 2ème: 2s-gen-2, 2s-trig-2, 2s-trig-3
- 3ème: 3s-gp-ao-3, 3s-gp-ao-5

**G2**
- 1ère: 1s-repere-1, 1s-repere-2, 1s-repere-3, 1s-somvec-1, 1s-somvec-2, 1s-somvec-3
- 2ème: 2s-gan-1, 2s-gan-2, 2s-gan-3, 2s-suge-1, 2s-t1-ch05-1, 2s-t1-ch05-2, 2s-t1-ch05-3
- 3ème: 3s-gp-ao-4, 3s-gp-tr-2
- Bac: 4sab-bac-se-exp

**G3**
- 2ème: 2s-t1-ch06-2

**Chapter slots with ≥ 1 and ≥ 3 playable exercises:**

| | Before G | After G | After H |
|---|---|---|---|
| 1ère (16 slots) | 5 and 3 | 11 and 9 | 13 and 11 |
| 2ème (19 slots) | 8 and 2 | 11 and 9 | 14 and 13 |

**If G were built now** (before D, B2 and F), it would make 16 exercises playable:

| Slice | New | Which |
|---|---|---|
| G0 | 3 | 1s-num2-3, 2s-suar-1, 3sab-sui-1 |
| G1 | 5 | 1s-ang-1, 1s-ang-3, 1s-thales-1, 1s-thales-2, 1s-thales-3 |
| G2 | 7 | 1s-repere-2, 1s-repere-3, 1s-somvec-1, 1s-somvec-2, 1s-somvec-3, 2s-t1-ch05-1, 2s-t1-ch05-2 |
| G3 | 1 | 2s-t1-ch06-2 |

In total that is 1ère 11, 2ème 4, 3ème 1. 1ère would go from 2 to 13 playable exercises. The rest wait on B2 (algebra) and F (trigonometry).

**Still blocked after G:** 87 exercises that use G pieces also need another pack:
- H transformations: 37;
- I space: 33;
- J complex: 13;
- L statistics: 7;
- K arithmetic: 1.

These come from the maps of 2026-12-08. Pack A left a few parts of `tpl.numbers` open (very large exponents, scientific notation), and 1s-num2-3 Q1b touches one of them. It is counted as playable here, the same way `packs.py` counts it.
