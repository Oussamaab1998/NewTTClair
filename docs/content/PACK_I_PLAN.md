# Pack I, space geometry: plan for the owner (D128)

Written 2026-12-17 by the pack-I side session of the coordinator. The mockup of the new screen is `docs/content/mockups/solid-viewer-mockups.html`. The owner approved the plan and version A on 2026-12-17; the build notes are at the end.

Sources:
- the maps `docs/content/b1/*.json`, read live on 2026-12-17 (every row that lists `engine.space`, `tpl.space` or `comp.SolidViewer`);
- `src/content/curriculumMap.json` (the slots) and `docs/exercises/index/*.json` (which exercise fills which slot);
- the exercise files `docs/exercises/1s/CH08_SECTIONS_PLANES.md`, `2sc/T2_CH07` to `T2_CH09`, `3se/T2_CH05` to `T2_CH07`, `3s/3s-espace/`, `4s/4s-espace-arithmetique/ESPACE.md` and `BAC_ESPACE_ARITHMETIQUE.md`, and their `check_*.py` scripts;
- the code of packs G1 and V (`src/engine/geo2d.ts`, `geoClaims.ts`, `vectors.ts`, `repere.ts`, `scalarProduct.ts`, `src/components/geometry/GeometryCanvas.tsx`).

The script is in the session scratchpad (`space.py`). A piece counts as built when `B1_CAPABILITIES.md` lists it as `have:`.

## In short

- **33 exercises** have a question that needs a space piece, in 316 questions: 1ère 2, 2ème 9, 3ème 14, Bac 8.
- **19 chapter slots are empty today and only pack I can fill them**: 1ère sections planes; 2ème droites et plans, parallélisme, orthogonalité; 3ème M, SE and ST vecteurs, produit scalaire (and vectoriel), droites et plans (and sphère); Bac M, SE and ST géométrie dans l'espace (5 slots). Every one of them has 2 or more space exercises in the bank, so **pack I can take all 19 slots from 0 to 2: 38 places**, the most of any pack left.
- **Pack I makes about 29 exercises fully playable** (1ère 2, 2ème 9, 3ème 11, Bac 7). Four keep one or two questions «Bientôt»; they are listed in (f).
- **Size: about 13.5 points** in three slices. The map's 12.5 (engine L, template M, viewer L) did not count the space reason cards and the 3-D side of the vector line; they are added here.
- **The new screen, SolidViewer, uses no 3-D library.** It draws the solid with react-native-svg, like GeometryCanvas, from a few precomputed views. Section (d) says what it costs.

## (a) What the student writes and chooses

Counts are questions (rows of the maps) and exercises.

| What he does | Questions | Exercises | Example |
|---|---|---|---|
| **Vector lines on a solid, coordinates, components**: Chasles through a cube, the coordinates of a vertex in (A, →AB, →AD, →AE), a midpoint, alignment, a base, coplanarity | 43 | 16 | 3s-esp-vec-1 1a: →AG = →AB + →BC + →CG = →AB + →AD + →AE |
| **Scalar product and produit vectoriel**: u·v, u ∧ v, orthogonality, an angle by cos⁻¹, a normal vector | 28 | 10 | 4s-ea-espace-1 1b: →AB ∧ →AC = (2 ; 3 ; 6) ≠ →0, so A, B, C are not aligned |
| **Lengths, distances, areas, volumes**: AG in a pavé, the area ½‖u ∧ v‖, the volume of a tetrahedron, d(M, P), the projected point | 69 | 22 | 4s-ea-espace-1 2c: V = ⅓ × 7/2 × 7 = 49/6 |
| **Equations**: a plane «x + 2y − 2z + 3 = 0», a parametric line «x = 1 + 2t, y = …, z = …», a point on a line or in a plane, a family P_m | 40 | 17 | 4s-ea-bac-se-2025p-2 1b: (ABC): x + 2y − 2z + 3 = 0 |
| **Relative positions and intersections**: a line and a plane, two lines, two planes; the point or the line where they meet | 35 | 16 | 3s-esp-dp-1 3: the line meets P at K(2 ; 1 ; 1) |
| **Spheres**: the centre and the radius, a tangent plane, the circle cut by a plane, two spheres | 36 | 8 | 4s-ea-bac-se-2025p-2 5: r = √((3t + 3)² − (3t − 3)²) = 6√t |
| **Proofs without a repère** (1ère, 2ème): two planes parallel, a line orthogonal to a plane, coplanar points, the nature of a face, with a reason | 51 | 14 | 2s-par-1 1b: (IJ) ∥ (BD) and (IK) ∥ (BE), so (IJK) ∥ (BDE) |
| **Sections of a solid** (1ère, 2ème): the polygon a plane cuts, its nature and its area | 10 | 3 | 1s-sect-1 2a: the section by (JKL) is a 9 × 8 rectangle, area 72 |

The other 4 questions belong to other packs: a homothety of space (pack H), and three algebra lines inside a sphere question (covered by the parameter letters, see (b)).

## (b) How the engine checks it

**The idea is pack G1's, in three dimensions: a hidden frame behind every solid.**

Each exercise describes its solid as a short list of points, in its method block:
- either a preset solid with its numbers: `cube` (edge a), `pave` (a × b × c), `tetraedre` (four points, or regular), `pyramide` (a base and an apex), `prisme`, `cone`, `boule`. The letters are the paper's (ABCDEFGH for a cube: ABCD at the bottom, E above A);
- or points with coordinates «A(1 ; 1 ; 1)» in a repère;
- then the points built from them, as in G1: a midpoint, the centre of a face, the point at k of a segment, the image by a vector, the foot on a line or a plane, where a line meets a plane, the centre of a sphere.

The engine computes every point. The `check_*.py` scripts already do this for our exercises, and they are the blueprint of each figure.

**Free solids.** «ABCD est un tétraèdre» (2ème, 3ème vecteurs) is drawn like the paper, but checked in 6 random positions, as G1 does for a free triangle. A claim true only on the drawing shows «pas toujours vrai». A cube or a figure in a repère has one position.

**When the exercise loads**, the engine computes every target and checks every claim card, every position card and every reason's conditions. If the content is wrong, the exercise does not load. A value written in the content is never trusted.

| What he does | How it is checked | What stays a card |
|---|---|---|
| A vector line «→AG = →AB + →BC + →CG» | Each vector is computed on the solid; each link must hold in every position (V1's judge, with 3 components). A Chasles slip is named | — |
| Coordinates and components «G(1 ; 1 ; 1)», «→KJ(0 ; 0 ; 1)», the column with 3 rows | The numbers of the model, in the exercise's repère (also a non-orthonormal one such as (A, →AB, →AC, →AD): coordinates and alignment are read in that base) | — |
| u·v, u ∧ v, ‖u‖, an angle | Computed from the components. Named slips: the middle component of u ∧ v without its minus, the order of u ∧ v reversed, the root forgotten in a norm | — |
| A distance, an area, a volume | The engine's number, exact (√, fractions, π). Volume formulas (⅓ B h, a b c, ⁴⁄₃ π r³, ⅓ π r² h) are cards he picks, then the value line | Which formula: a card |
| A plane «x + 2y − 2z + 3 = 0» | Judged as a set of points, never as a string: right when his four numbers are proportional to the target's. A plane through A, B, C also checks that A, B, C are in it, so a slip names the point that fails | — |
| A parametric line | Judged as a set: his direction is proportional to the target's and his point (t = 0) is on the line. Any letter t, k, α, λ | — |
| A sphere | The same centre and radius, expanded or not | — |
| A point where things meet: «On note K(x ; y ; z)» | As in V2: his equations in x, y, z must hold at the true point; the last line gives K | — |
| A relative position (sécantes, parallèles, strictement parallèles, incluse, non coplanaires, sécants suivant une droite) | Position cards: their truth is computed. The line before it (a scalar product = 0, a determinant ≠ 0, a vector not proportional) is a value line | The position word: a card |
| A claim without a repère «(IJK) ∥ (BDE)», «(AE) ⊥ (ABC)», «A, C, G, E coplanaires» | G1's claim reader, with planes: (d) ∥ (P), (P) ∥ (Q), (d) ⊥ (P), (d) ⊂ (P), M ∈ (P), coplanaires, (P) ∩ (Q) = (d). Checked on the model in every position | The reason: a space reason card (about 25 new cards, `reviewed: false`), its conditions checked on the model at load |
| A section | He picks the polygon among 2 or 3 drawn on the solid (the engine computes which one the plane cuts), then its nature (claim) and its area (value lines) | The polygon: a pick |
| A parameter m or t (S_m, P_m, the sphere S_t) | Lines in m are checked at several values of m, as `tpl.complex_geometry` does with θ. An equation in m («|m − 3| = 9», «3 − 3α = 0») is solved by the engine; his set must be its set | — |

**Never checked:** the paper drawing of the solid (it stays on paper), the words of a written justification (sentence cards on «Ma copie», D100), open questions.

## (c) The pieces and their size

Sizes as in `MISSING_PIECES.md`: S = 1, M = 2.5, L = 5. Inside each slice: the engine, then the lines, then the templates, then the screen.

### I1 «Vecteurs et repère de l'espace»: 5.5

1. **`engine.space`, core (2.5):** `src/engine/space.ts`. Points in 3-D, the preset solids, built points, the 6 positions of a free solid; vectors, ·, ∧, norms, det of three vectors (coplanarity), alignment; coordinates in any base; distance from a point to a line or a plane (by projection); areas and volumes.
2. **The 3-D line reader (1):** `src/method/spaceLine.ts`. V2's reader (`repere.ts`) with z, triples «(1 ; 2 ; 3)», the column with 3 rows, `∧`, and point names of the solid. V1's vector judge reused with 3 components. No change to V1 or V2 files beyond one dispatch line in `exprLine.ts`, as V2 did.
3. **Template `sp_values` (1):** up to 3 value steps (a vector chain, coordinates, components, u·v, u ∧ v, a length, an area, a volume, an angle with cos⁻¹, a normal vector as a value), then up to 3 claim steps (aligned, coplanar, a nature of a face). Named slips `mut.sp_*`.
4. **SolidViewer, first version (1):** the solid or the repère, its letters, hidden edges dashed; the paper view and turning by steps (d); a tap on a vertex writes its letter; after «Vérifier» his vectors drawn head to tail in 3-D, and a point's coordinates as a staircase along the three axes (like V2's «+4 →, +2 ↑»).

Pilot: **3s-esp-vec-1** «Vrai ou faux dans un cube» (9 questions: Chasles in the cube, coplanar or not, the midpoint O, the coordinates in (A, →AB, →AD, →AE), AEJK a parallelogram, M(a ; 1 ; b) on (AO)). It is the pilot `MISSING_PIECES.md` named.

### I3 «Droites, plans et sphères»: 4

1. **`engine.space`, equations (1):** planes (by a point and a normal, by three points), parametric lines, spheres; intersections (line and plane, two planes, a sphere and a plane: the circle's centre and radius, two spheres); tangency; the parameter letters sampled, and an equation in one letter solved.
2. **Template `sp_equations` (1.5):** a plane, a line or a sphere judged as a set of points; «On note K(x ; y ; z)» for an intersection; position cards with their computed truth; d(M, P) by the formula |ax + by + cz + d|/√(a² + b² + c²).
3. **SolidViewer, planes and spheres (1.5):** a plane drawn as a shaded patch with its name, a line through it, a sphere as an outline with its equator, the section circle as an ellipse; after a right line, the point where they meet is drawn.

Pilot: **4s-ea-espace-2** «Droite et plans, sphère et cercle de section» (10 questions; Bac M, SE and ST slots).

### I2 «Sans repère : positions, sections, volumes»: 4

1. **The claim reader in space (1):** G1's reader with planes and the new claim kinds of (b); «pas toujours vrai» on a free tetrahedron.
2. **Space reason cards (1.5):** about 25 cards in 2ème words, each with its conditions: a line parallel to a line of a plane; two secant lines of a plane parallel to another plane; the théorème du toit; two parallel planes cut by a third plane; a line orthogonal to two secant lines of a plane; two lines orthogonal to the same plane; the plan médiateur; the droite des milieux in a face; the volume formulas. French card + derja + French twin, `reviewed: false`.
3. **Template `sp_claims` and sections (1):** claim and position steps with their reasons; the section step (pick the polygon, then its nature and area); volumes and «un solide coupé en deux».
4. **SolidViewer, sections (0.5):** the section polygon shaded on the solid after a right pick.

Pilot: **2s-par-1** «Droites et plans parallèles dans un cube» (11 questions; 2ème parallélisme).

### Order

1. **I1 first:** the others need its engine, reader and screen.
2. **Then I3:** Bac and 3ème droites et plans, 8 slots, the classes people pay for.
3. **Then I2:** 1ère and 2ème, 4 slots. Its reason cards need the teacher's reading more than the others.

If two sessions are free after I1, I2 and I3 can run at the same time: they touch different files.

| Slice | Size | Slots 0 → 2 | Places | Pilot | Exercises it makes playable |
|---|---|---|---|---|---|
| **I1 Vecteurs et repère** | 5.5 | 7 | 14 | 3s-esp-vec-1 | 8 |
| **I3 Droites, plans, sphères** | 4 | 8 | 16 | 4s-ea-espace-2 | 10 |
| **I2 Sans repère** | 4 | 4 | 8 | 2s-par-1 | 11 |
| **Pack I** | **13.5** | **19** | **38** | | **29** |

## (d) SolidViewer, and what it costs

Mockup: `docs/content/mockups/solid-viewer-mockups.html` (open it in a browser; the cubes turn with the mouse).

**What the student sees.** The same pinned strip as G1's figure (your choice A of pack G): the solid drawn as in the textbook, in perspective cavalière, with its letters. Hidden edges are dashed, never shown by colour alone. A tap opens it full size.

**How it turns: version A «Papier, puis tourner par crans»** (recommended).
- It opens in the paper's view.
- A finger dragged sideways turns the solid by steps of 15° around its vertical axis; dragged up or down, it tilts between three heights (low, medium, from above).
- A button «Comme sur la feuille» puts the paper's view back.
- Only a whole step redraws the picture: there are at most 24 × 3 = 72 views, computed once when the exercise opens.

**Version B «Trois vues fixes»:** no dragging; three buttons «Feuille», «De face», «De dessus». It is simpler, but a student cannot see for himself that (IJK) and (BDE) never meet.

**What it never does:** it never shows a value the question asks. The coordinates of a vertex appear only once the content gives them or the student has found them.

**After «Vérifier»** (as in V1 and V2):
- his vectors are drawn head to tail on the solid; a wrong link is drawn dashed, the other way, with a legend in words;
- a point's coordinates are drawn as a staircase along the three edges of the repère («+1 along →AB, +1 along →AD, +1 along →AE»);
- a right plane is shaded and named, a right section polygon is shaded, the point where a line meets a plane is drawn.

**What it costs.**
- No new dependency: react-native-svg, already used by GeometryCanvas. About 600 lines of code; a few kB in the bundle.
- Each view projects at most about 40 points (9 multiplications each) and draws at most about 80 SVG elements: the same size as a G1 figure. A turn step redraws only the strip, never the feed; the step changes only when the finger crosses a 15° mark (rule 10 of `COMPONENTS_CONTRACT.md`), and the turn is logged once, on release.
- **Why not a 3-D library** (three.js in a WebView, or expo-gl): it adds several hundred kB of JavaScript and a GL context, it starts slower, and on cheap Android phones WebGL is the first thing that stutters or fails. Its gains (smooth free rotation, shading of curved surfaces) do not help here: our solids have straight edges, and a sphere reads well as an outline with its equator. We would only reconsider it if students ask to turn a sphere freely.
- To measure on the cheap Android phone once built: the time of one turn step (target under 16 ms) and that dragging stays smooth.

## (e) The pilots

| Slice | Pilot | Why |
|---|---|---|
| I1 | **3s-esp-vec-1** (9 q) | a cube, Chasles, coplanarity, coordinates in a repère made of the cube's edges, a parameter pair (a ; b); fills the three 3ème «vecteurs de l'espace» slots |
| I3 | **4s-ea-espace-2** (10 q) | a parametric line, a plane, their intersection, parallelism, d(M, P), perpendicular planes, a sphere and its section circle; fills Bac M, SE and ST |
| I2 | **2s-par-1** (11 q) | a cube with midpoints, two pairs of parallel planes, a section line, the théorème du toit; fills 2ème parallélisme |

Each pilot goes through `npm run new-exercise` and `npm run check:exercise` to «Ready», play test included (`checkBoards(…, { namedSlips: true })`).

## (f) The exercises unlocked

**I1 (8):** 3s-esp-vec-1, 3s-esp-vec-2, 3s-esp-ps-1, 3s-esp-ps-2, 3s-esp-ps-3, 3s-esp-pv-1, 3s-esp-pv-2, 4s-ea-espace-1.

**I3 (10):** 3s-esp-dp-1, 3s-esp-dp-3, 3s-esp-dp-4, 3s-esp-pv-3, 4s-ea-espace-2, 4s-ea-espace-3, 4s-ea-bac-se-2024p-4, 4s-ea-bac-se-2025p-2, 4s-ea-bac-st-2022p-1, 4s-ea-bac-st-2026p-2.

**I2 (11):** 1s-sect-1, 1s-sect-2, 2s-dpe-1, 2s-dpe-2, 2s-dpe-3, 2s-par-1, 2s-par-2, 2s-par-3, 2s-orth-1, 2s-orth-2, 2s-orth-3.

**Playable except one or two questions «Bientôt» (4):**
- 3s-esp-vec-3 6b, 6c: a system in a and b with a parameter t (a `line.system` leftover);
- 3s-esp-dp-2 2b, 4b: eliminating two parameters α and β (the same leftover);
- 3s-esp-sph-1 1b, 3b: the sign of a trinôme in m (a `tpl.polynomial` leftover);
- 4s-ea-bac-m-2019p-2 3c: the homotheties of space (pack H, being built now; added after it).

**The 19 slots** (each reaches 2 or more): 1s sections planes (1s-sect-1, 1s-sect-2); 2s-sc droites et plans (2s-dpe-1/2/3), parallélisme (2s-par-1/2/3), orthogonalité (2s-orth-1/2/3); 3s-m, 3s-se, 3s-st vecteurs (3s-esp-vec-1/2/3); 3s-m produit scalaire et vectoriel (ps-1, ps-3, pv-1, pv-2), 3s-se produit scalaire (ps-1/2/3), 3s-st produit scalaire (ps-1/2/3, dp-4), 3s-st produit vectoriel (pv-1/2/3); 3s-m droites, plans, sphère (dp-1, dp-3, dp-4, pv-3), 3s-se droites et plans (dp-1, dp-3, dp-4), 3s-st droites et plans (dp-1, dp-3); 4s-m géométrie dans l'espace (espace-1/2/3), 4s-se produit scalaire et vectoriel (espace-1, espace-3, bac-se-2024p-4, bac-se-2025p-2), 4s-se droites, plans, sphères (espace-2, espace-3, the two bac-se), 4s-st both slots (espace-1/2/3, bac-st-2022p-1, bac-st-2026p-2).

After each slice the other AI can write more exercises for these slots; the list for its batch prompt is added here when the slice is built.

## (g) Questions for you

**Answered 2026-12-17 (owner «OK, A and defaults»):** version A «Papier, puis tourner par crans», and every default below.

Each one has a default. «OK» keeps them all.

1. **How the solid turns.** Version A (the paper's view, and a finger turns it by steps of 15°) or version B (three fixed views, no dragging)? *Default: A.*
2. **No 3-D library.** The viewer is drawn with the same tool as the plane figures; a sphere is an outline with its equator. *Default: yes.*
3. **Order of the slices:** I1, then I3 (Bac and 3ème droites et plans), then I2 (1ère and 2ème). *Default: yes.*
4. **Notation.** Points «A(1 ; 2 ; 3)», with «;» or «,»; components as a column of 3 numbers, as in V2; a ∧ key for the produit vectoriel, shown only in M and ST and in the Bac; a parametric line typed as three lines «x = 1 + 2t», with t, k, α or λ. *Default: yes.*
5. **Positions and volume formulas as cards.** The position word (sécantes, parallèles, non coplanaires…) and the volume formula are picked among cards whose truth the engine computes; the calculation before them is typed. *Default: yes.*
6. **Sections (1ère, 2ème).** He picks the section among 2 or 3 polygons drawn on the solid, then types its nature and area. There is no drawing tool. *Default: yes.*
7. **Parameters m and t** (a family of spheres or planes): the lines in m are checked at several values of m, and an equation in m is solved by the engine. Without this, those questions show «Bientôt». *Default: yes.*

The new reason cards and every derja sentence are `reviewed: false` until the teacher reads them.

## (h) Build notes (2026-12-17)

**Built (slice I1 whole, I3 engine and templates, I2 claims):**

- `engine.space`: `src/engine/space.ts` (solids, built points, positions of a free tetrahedron, claims always / never / sometimes, planes, lines, spheres, sections, distances, areas, volumes), `src/engine/spaceRead.ts` (the 3-D line reader: triples «(1 ; 1 ; 1)», x_A, →AB, named vectors u, n, n′, ·, ∧, ‖ ‖, det, √, letters to solve for and parameters, equations of planes and spheres, the six slips), `src/engine/spaceClaims.ts` (the claim reader: ∥ //, ⊥, ∈ ∉, ⊂, coplanaires / non coplanaires, alignés, milieu, sécantes, the nature of a face or a triangle). Tests `src/engine/space.test.ts` (12).
- `tpl.space`: `sp_values`, `sp_equations`, `sp_claims` (`src/method/templatesSpace.ts`), judged by `src/method/spaceLine.ts` through one dispatch line in `exprLine.ts` and one in `geoLine.ts`. Slips `mut.sp_order`, `mut.sp_cross_sign`, `mut.sp_cross_order`, `mut.sp_mid_half`, `mut.sp_no_root`, `mut.sp_plane_d` (`src/content/methodMutations.space.misconceptions.json`, derja + French twins, `reviewed: false`). Pad: a space row «; · ∧ ‖‖ det √ xⁿ» and x, y, z with the step's letters; ∧ only where the content sets `cross`. Tests `src/method/packI.test.ts` (22: the pilot's every line, slips, pad, arrows) and `packI3.test.ts` (every line of 4s-ea-espace-2 and the 15 claims of 2s-par-1).
- `comp.SolidViewer` (mockup A): `src/components/space/`, registered, pinned as the board's strip, his vectors head to tail and the coordinate staircase after «Vérifier» (`src/hybrid/vectorArrows.ts`), a demo in AnalysisDemoScreen, events in `docs/DATA.md`. Tests `SolidViewer.test.tsx` (9).
- The pilot **3s-esp-vec-1** (10 parts, 42 help ladders, registered in `3s-se.vecteurs-de-l-espace`): `check:exercise` «Ready», play test 24/24 (`checkBoards` with `namedSlips`), tutor notes written; not yet on the simulator. Generator in the side-session notes `pack-i/vec1/` (`run.sh`, `gen_help.py`, `tutor_notes.py`).

**Deviations from the plan:** a triple is typed as a row «(1 ; 1 ; 1)», not as a 3-row column (the editor's column has 2 slots); no keys yet for ⊂, ∉ and «non» (typed as words or picked); SolidViewer does not draw planes, spheres, section circles or section polygons yet (I3.3, I2.4); a named vector may carry primes (n′), which the plan did not say.

**Not built:** the space reason cards for 1ère to 3ème (I2.2: about 25 cards, each needs a 3-D witness so the loader can check its conditions, like the plane cards' `WITNESS`). The gap map shows they are the one piece most 2ème and 3ème space exercises still wait on (`need:proof.reasons_lower` in 2s-dpe, 2s-par, 2s-orth, 3s-esp-*). Then the SolidViewer planes and sections.

## (i) What the other AI can build now

Fully «ok» in the gap map (every question):

| Index id | Chapter slots | Source |
|---|---|---|
| 4s-ea-espace-1 | 4s-m.geometrie-dans-l-espace, 4s-se.produit-scalaire-vectoriel-espace, 4s-st.produit-scalaire-vectoriel-mixte | docs/exercises/4s/4s-espace-arithmetique/ESPACE.md#exercice-1 |
| 4s-ea-espace-2 | 4s-m.geometrie-dans-l-espace, 4s-se.droites-plans-spheres, 4s-st.droites-et-plans-dans-l-espace | docs/exercises/4s/4s-espace-arithmetique/ESPACE.md#exercice-2 (every line checked in `src/method/packI3.test.ts`: copy them) |
| 4s-ea-bac-st-2022p-1 | 4s-st.produit-scalaire-vectoriel-mixte, 4s-st.droites-et-plans-dans-l-espace | docs/exercises/4s/4s-espace-arithmetique/BAC_ESPACE_ARITHMETIQUE.md#exercice-b6 |
| 4s-ea-bac-st-2026p-2 | 4s-st.droites-et-plans-dans-l-espace, 4s-st.produit-scalaire-vectoriel-mixte | docs/exercises/4s/4s-espace-arithmetique/BAC_ESPACE_ARITHMETIQUE.md#exercice-b7 |

Second wave, **approved by the owner on 2026-12-17** («Claim lines, like pilot»): their «car …» steps are written as claim lines (`sp_claims` / the `claim` cards of `sp_values`) and «vrai ou faux» picks, as the pilot does, never as reason cards. Their 29 map rows in `docs/content/b1/3s-espace.json` are now «ok» (the reasons need dropped, with a note), so the gap map counts them buildable. The six: 3s-esp-vec-2, 3s-esp-vec-3 (3s-m / 3s-se / 3s-st vecteurs de l'espace), 3s-esp-dp-1, 3s-esp-dp-3, 3s-esp-dp-4 (droites et plans), 3s-esp-pv-3 (3s-st produit vectoriel, 3s-m droites, plans, sphère). Sources: `docs/exercises/3se/T2_CH05_VECTEURS_ESPACE.md`, `T2_CH07_DROITES_ET_PLANS.md`, `docs/exercises/3s/3s-espace/PRODUIT_VECTORIEL.md`.

## (j) What the other AI must know about these pieces (for its batch prompt)

- **Templates.** `sp_values` (values, then claims), `sp_equations` (planes, spheres, a parametric line, then values and claims), `sp_claims` (claims only, no repère). Read the header of `src/method/templatesSpace.ts`. At most 5 plan cards: `idea` and `conclude` are picks, then one line card per value (`coords`, `coords2`, `coords3`), equation (`equation`, `equation2`), `line`, claim (`claim`, `claim2`, `claim3`).
- **The figure.** In a repère: `points: [{id, at: [x, y, z]}]`, `named: {u: [1, 1, 2], n: [2, -1, 1], "n'": [1, 1, -1]}` (small letters, primes allowed). On a solid: `solid: {kind: 'cube'}` (A(0;0;0) … G(1;1;1)), `pave` (a, b, c), `tetra`, `pyramid`, `names` for other letters; built points `mid`, `along` + `k`, `centre`, `combo`, `foot`, `meet`; `hidden: true` for a point the engine needs and the student must find; `frame` for (A, →AB, →AD, →AE); `show` = the letters the figure and the pad show.
- **His lines.** Vectors `vec(AB)`, points `G(1 ; 1 ; 1)`, components `(0 ; 0 ; 1)` (never a column), `x_A`, `n.u` or `n·u`, `u^^v` or `u ∧ v` (needs `cross: true`), `norm(u)`, `sqrt(…)`, `abs(…)`. A letter he solves for is `known: {t: '-1'}` (value or engine expression, e.g. `k: 'AM/AO'`); a parameter on every line is `free: ['s']`. A plane or a sphere is judged as a set, in any multiple; a parametric line in any letter. A `nameless` value needs a `label`; `given` stops a bare copy of a «Montrer que» goal from finishing the step.
- **Slips.** Use the pack's `mut.sp_*` as they are; the content's own `knownWrong` slips go in the exercise's misconceptions file as `mut.<id>`.
- **Pick card ids.** Name the three cards of every pick `k_ok`, `k_w1`, `k_w2`, so the play test can run `checkBoards(raw, solutions, ['k_ok', 'k_w1', 'k_w2'], { namedSlips: true })`.
- **The figure component.** `{"component": "SolidViewer", "props": {"solid": …, "points": […], "segments": [{"segment": ["A","G"], "style": "dashed"}], "polygons": [{"polygon": ["A","C","G","E"]}], "frame": …, "pick": true}}`; in a repère with no solid, `points` with `at` only (a plane or a sphere is not drawn yet: say it in words).
- **«Car …» steps (owner, 2026-12-17):** a reason is written as a claim line («A, C, G, E coplanaires», «(IJ) // (BD)») or a «vrai ou faux» pick whose cards the engine checks (`cards: [{text, truth}]`), as in the pilot 3s-esp-vec-1; never as a reason card.
- **Not available:** reason cards in space for 1ère to 3ème, ⊂ / ∉ keys, a 3-row column, cones and cylinders, homotheties in space, drawn planes, spheres and sections. A question that needs one stays a pick or waits.
