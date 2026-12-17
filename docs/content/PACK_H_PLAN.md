# Pack H, transformations: plan for the owner (D128)

Written 2026-12-17 by a side session of the coordinator.

**Answered 2026-12-17 (owner «A, keep defaults»):** LocusTracer version A «Je bouge, ça trace», and every default of section (f).

It was a plan only until that yes. The mockups are in `docs/content/mockups/locus-tracer-mockups.html` (your choice is needed before any screen is built).

Sources:
- the maps in `docs/content/b1/*.json`, read live on 2026-12-17 (32 exercises have a row that needs `tpl.transformations`, `comp.LocusTracer` or `tpl.conics`, 291 rows in those exercises);
- `src/content/curriculumMap.json` (the exercises registered in each slot);
- the exercise files `docs/exercises/1s/CH04_VECTEURS_TRANSLATIONS.md` and `CH07_QUART_DE_TOUR.md`, `2sc/T1_CH07` to `T1_CH09`, `3s/3s-geometrie-plan/ROTATIONS.md` and `ANGLES_ORIENTES.md`, `4s/4s-complexes-transformations/TRANSFORMATIONS.md`, `BAC_TRANSFORMATIONS.md` and `CONIQUES.md`;
- the séries and devoirs already noted in `docs/content/sources/1s.md`, `2s-sc.md`, `3s-m.md` and `4s-m.md` (read on 2026-12-06 for those exercises). They were not read again for this plan: pack H writes no new exercise, the other AI does, from those source files.
- what is built: `engine.geo2d` (it already builds a point by a vector or a rotation, `translate` / `rotate` with a scale), `tpl.geo_claims`, `tpl.geo_values`, `tpl.geo_place`, `line.vector`, `line.angle` (numbers and the exercise's vectors), `tpl.set_cards` (V4), the J3 set cards for M(z), `tpl.analytic_geometry` (V2), and the 38 Bac transformation reason cards `tr.*` in `src/content/reasons/reasons.json`.

## In short

- **9 chapter slots are empty today and only pack H can fill them:** 1ère `quart-de-tour`; 2ème `translations`, `homotheties`, `rotations`; 3ème Maths `rotations`; 4ème Maths `isometries-du-plan`, `deplacements`, `similitudes`, `coniques`. Pack H takes 8 of them to 2 exercises and `coniques` to 1 (we have one conic exercise): **17 of the «2 per chapter» places.** It also completes `1s.vecteurs-et-translations` (its two exercises have rows on «Bientôt» today) and gives the 3ème `angles-orientes` slots (M and SE) their two exercises.
- **27 exercises become fully playable** (1ère 5, 2ème 7, 3ème 5, Bac Maths 10), and 3 more have only 1 or 2 rows left on «Bientôt» (2 wait for the barycentre slice V3, 1 for a 2×2 complex system).
- **Size: about 9 points**, in 4 slices. One new screen (LocusTracer, mockup first), and two small new pictures on the existing figure (the image drawn after «Vérifier», the conic on the grid), shown in the same mockup file.
- Pack H also has to add what the maps kept as `need:` only because the claim is about a transformation: about 14 lower reason cards (translation, symétrie centrale, quart de tour, homothétie, rotation for 1ère to 3ème) and **the oriented angle of two vectors of a figure** («(→AB, →BC) ≡ π/2 [2π]»), which 30 rows of these exercises need and which pack F left out.

## (a) What the student writes and chooses

From the 291 rows of the 32 exercises (types in brackets):

| What he does | Rows | Example |
|---|---|---|
| **The image of a point**, or its antécédent (image, transform_image, rotation_image, point_identity, preimage) | ~65 | 2s-t1-ch07-3 1b: t(I) = J, t(B) = K; 2s-t1-ch07-1 2c: t(P) = I, so P = K |
| **The image of a figure**: a line, a segment, a circle, a triangle (image, rotation_image, transform_image) | ~30 | t⟨(AB)⟩ = (JK); r([AB]) = [BC]; h(𝒞) is the circle of centre O′ and radius R/2 |
| **What a map is**: its nature and its elements (transform_identify, transformation_identify, transform_elements, rotation_elements, transform_existence) | ~45 | 2s-t1-ch07-1 3a: g is the translation of vector →AC; 4s-ct-dep-1 2: f = R(O, π/2); 4s-ct-sim-1 1: ratio 1/2, angle −π/2 |
| **A composition** (transform_compose, transformation_composition) | ~25 | f ∘ f = S_O; S_(AC) ∘ S_(BD) = S_O; g ∘ g = t_{2→AD} |
| **A proof that uses what a map keeps**: midpoint, length, parallel, nature of a figure (G1 claims with a transformation reason) | ~50 | 2s-t1-ch07-1 1c: a translation keeps the midpoint, so C = B′*D′ |
| **An oriented angle of the figure** (oriented_angle, angle) | ~30 | 4s-ct-dep-1 2: (→AB, →BC) ≡ π/2 [2π]; 3s-gp-ao-2 1b: −π/6 by Chasles |
| **A set of points** traced by a moving point, or by a condition (locus) | ~15 | 3s-gp-rot-3 2b: when M describes 𝒞 minus A, N = r(M) describes 𝒞′ minus A′ |
| **A construction**: place A′ = t(A), Ω (drawing.construction) | ~12 | 2s-t1-ch07-3 1c: construct A′ = t(A) |
| **The complex writing of a similitude** (complex.map_writing) | 4 | 4s-ct-sim-1 5a: z′ = −(i/2)z + i |
| **Conics**: elements, a point on the curve, a tangent (conic_elements, on_set, conic_tangent) | 6 | y² = 4x: F(1 ; 0), directrice x = −1; tangent x − 2y + 4 = 0 |

What stays a picked sentence, as in G1: a «car …» that is not a reason card, «Faire une figure», and the paper's drawing.

## (b) How the engine checks it

**Engine `src/engine/transformations.ts`** (pure TS on top of `geo2d.ts`, no eval, no new parser for numbers):
- A map of the plane is stored, in each of the 6 positions of the figure, as **z ↦ a·z + b** (direct) or **z ↦ a·z̄ + b** (indirect), a and b computed from the figure's points. This covers every map of the programme: identity, translation, homothety, rotation, quart de tour, symétrie centrale, reflection, glide reflection, direct and indirect similitude.
- The content names its maps with a short text read by a small reader: `t(vec(IJ))`, `h(A, -1/2)`, `r(O, pi/2)`, `S(O)`, `S((AB))`, `s(O, sqrt(2)/2, pi/4)` (direct similitude), `id`, the composition `∘` and the inverse `^-1`. A map can also be given by two points and their images (4ème «l'unique déplacement tel que f(A) = B et f(B) = C»): the engine solves for a and b, and refuses at load when the lengths do not match.
- From a and b the engine knows the **nature** (a = 1: translation; a real: homothety or symétrie centrale; |a| = 1: rotation; indirect with a fixed line: reflection, else glide reflection; otherwise a similitude) and the **elements**: vector, centre (the fixed point), ratio |a|, angle arg a, axis.
- Two maps are equal when they agree in all 6 positions. An image of a point is checked in all 6 positions, so a claim true only «on the drawing» is caught, as in G1.
- **Oriented angles of the figure:** the angle of two vectors of the figure in each position. The content must say how the figure is turned («ABCD carré direct», «(→AB, →AD) ≡ π/2») and the 6 positions keep that sense, so the measure is the same in every position.

**Line kinds** (judge `src/method/transformLine.ts`, dispatched beside `vectorLine.ts`):
- **image line**: «t(I) = J», a chain «g(A) = t(t(A)) = C», an antécédent «t(P) = I». Each link is checked in all 6 positions, «pas toujours vrai» with the failing position as in G1.
- **image of a figure**: «t((AB)) = (JK)» (also written t⟨(AB)⟩, as in the 2ème book), «r([AB]) = [BC]», «h(𝒞) = 𝒞(O′, 3)», «r(OAB) = OBC». Judged as **sets**: a line is right when it is the image line (two image points on it, whatever two points he names); a segment, a triangle or a polygon when the vertices match (in order for a triangle «r(OAB) = OBC»); a circle when the centre and the radius match.
- **map line**: «g = t(vec(AC))», «f ∘ f = S(O)», «h = h(A, −2)». Judged as maps, in the 6 positions; the last side must be in the form the step asks for (a named map with its elements, not «f ∘ f»).
- **element values**: the ratio and the length are value lines (`tpl.geo_values`), the angle is a `line.angle` line «≡ π/2 [2π]», the centre and the axis are claim lines («Ω = A*D», «(Δ) = (BC)»).
- **the complex writing**: «z′ = −(i/2)z + i» is read by `line.complex` (pack J) and compared with the map's a and b.
- **nature and «QCM» cards** (4s-ct-iso-1): each card is a map or a sentence whose truth the engine computes, never a fixed answer key.

**Named slips** (in a new `methodMutations.transformations.misconceptions.json`): the vector reversed (t(vec(JI)) for t(vec(IJ))); the angle with the wrong sign (−π/2 for π/2, or the sense read on the drawing in an indirect figure); the ratio without its sign (h(A, 2) for h(A, −2)); the order of a composition (f ∘ g for g ∘ f); a homothety's image circle with the same radius; a translation's image line not parallel (he names a line through one image point only); a reflection taken for a glide reflection.

**Never checked:** the paper's drawing, the words of a written justification (sentence cards, as everywhere).

**Conics** (`src/engine/conics.ts`): from an equation of degree 2 in x and y without xy (the programme's case), the engine finds the kind and its reduced form, centre or vertex, a, b, c, p, the foci, the directrices, the eccentricity, and the tangent at a point of the curve. The lines reuse V2's repère lines: «F(1 ; 0)», «x = −1» (a line judged as a set of points), «e = √3/2», the tangent «x − 2y + 4 = 0» (judged as a set). «A ∈ P» is a value line «4² = 4 × 4».

## (c) The pieces and their size

| Slice | Pieces | Size | New screen? | Fills |
|---|---|---|---|---|
| **H1 «Images»** | engine `transformations.ts` (maps, images, equality, nature, elements); template `tr_images` (image lines of points and figures, then G1 claim steps with their reasons); point definitions `image: { of, by: 'map' }` and `reflect` for figures and `tpl.geo_place` constructions; **after «Vérifier», the figure draws the image** (the arrow M → M′ of a translation, the arc of a rotation, the ray through the centre of a homothety, the image figure dashed); about 14 lower reason cards (`gl.translation-*`, `gl.quart-de-tour-*`, `gl.homothetie-*`, `gl.rotation-*`, `gl.symetrie-*`) | 3.5 | small: a drawing on the existing figure (mockup, panel 4) | 1ère translations and quart de tour, 2ème translations, homothéties, rotations |
| **H2 «Applications»** | template `tr_maps` (map lines: nature, elements, composition; the map from two points and their images; nature cards computed); the oriented angle of the figure in `line.angle`; the complex writing z′ = az + b compared with the map; slips | 2.5 | no | 3ème rotations and angles orientés, 4ème isométries, déplacements, similitudes |
| **H3 «LocusTracer»** | component `src/components/geometry/LocusTracer.tsx` (drag M on its object, the moving point leaves its trace, then the set is named on the existing set cards); set cards that know arcs, half-lines and «privé de A» (tested by sampling, the missing points named) | 2 | **yes** (mockup, panels 1 to 3) | the locus rows of 2ème, 3ème and 4ème |
| **H4 «Coniques»** | engine `conics.ts`; template `conic_values` on V2's repère lines; the conic drawn on GeometryCanvas `grid` with its focus and directrix after «Vérifier» | 1 | small: a curve on the existing grid (mockup, panel 5) | 4ème Maths coniques |
| **Pack H** | | **9** | | **17 places in 9 empty slots** |

**Order:** H1 first (the pilot, and every other slice needs its engine), then H2, then H3, then H4. H3 can move before H2 if you want the screen sooner.

Each piece gets a zod props schema (the component), its events, a readonly and replay mode, and unit tests of the engine logic, as the house rules say.

## (d) The pilot: `2s-t1-ch07-3`, «Images d'un point, d'une droite et d'un cercle» (7 questions)

Soit ABC un triangle, I, J, K les milieux de [AB], [AC], [BC], et t la translation de vecteur →IJ.

| Q | What he does on the board | Pieces |
|---|---|---|
| 1a | →IJ = →IA + →AJ = (1/2)→BA + (1/2)→AC = (1/2)→BC | `line.vector` (built) |
| 1b | t(I) = J; →BK = (1/2)→BC = →IJ, so t(B) = K; t(K) = C | image lines, H1 |
| 1c | places A′ = t(A) on the figure, then picks «AIJA′ est un parallélogramme» (claim checked) | `tpl.geo_place` with `image`, G1 claim, H1 |
| 2a | t⟨(AB)⟩ = (JK), then (JK) ∥ (AB) with the card «une translation transforme une droite en une droite parallèle» | image of a line, lower card, H1 |
| 2b | t⟨[IB]⟩ = [JK] | image of a segment, H1 |
| 3 | 𝒞 has centre I and radius AB/2; t⟨𝒞⟩ = 𝒞(J, AB/2); B ∈ 𝒞, so K = t(B) ∈ t⟨𝒞⟩. The LocusTracer may show «M on 𝒞, t(M) on 𝒞′» as the level-2 picture once H3 is built | image of a circle, H1 (H3 picture later) |

Every question is buildable at the end of H1. It is built with `npm run new-exercise` up to «Ready», with a play test using `checkBoards(…, { namedSlips: true })`.

A Bac-level check of H2 is written as unit tests on `4s-ct-dep-1` (the déplacement of a square) and `4s-ct-sim-1` (a similitude in a right triangle), not as a second built exercise: the other AI builds those.

## (e) The exercises unlocked

**Fully playable after pack H (27):**

| Class | Exercises | Slot |
|---|---|---|
| 1ère | 1s-transl-1, 1s-transl-2, 1s-transl-3 | vecteurs-et-translations (2 already registered, their «Bientôt» rows open) |
| 1ère | 1s-qdt-1, 1s-qdt-2 | quart-de-tour (0 → 2) |
| 2ème | 2s-t1-ch07-1, 2s-t1-ch07-2, 2s-t1-ch07-3 (pilot) | translations (0 → 2+) |
| 2ème | 2s-t1-ch08-2 | homotheties (0 → 1, then 2 with ch08-1 below) |
| 2ème | 2s-t1-ch09-1, 2s-t1-ch09-2, 2s-t1-ch09-3 | rotations (0 → 2+) |
| 3ème | 3s-gp-rot-1, 3s-gp-rot-2, 3s-gp-rot-3 | 3s-m rotations (0 → 2+) |
| 3ème | 3s-gp-ao-1, 3s-gp-ao-2 | angles-orientes, M and SE (with the figure angles of H2) |
| Bac Maths | 4s-ct-iso-1, 4s-ct-iso-2, 4s-ct-bac-m-2019c-1 | isometries-du-plan (0 → 2+) |
| Bac Maths | 4s-ct-dep-1, 4s-ct-dep-2, 4s-ct-bac-m-2025c-3 | deplacements (0 → 2+) |
| Bac Maths | 4s-ct-sim-1, 4s-ct-bac-m-2025p-1 | similitudes (0 → 2) |
| Bac Maths | 4s-ct-con-1 | coniques (0 → 1) |

**Playable with rows on «Bientôt»:** 2s-t1-ch08-1 (2a waits on V3 barycentre), 2s-t1-ch08-3 (1a, 1b wait on V3), 4s-ct-sim-2 (4b, a 2×2 system in α and β). These fill `homotheties` to 2 and add a third similitude.

**Not opened by pack H:** 2s-t1-ch06-1 and 2s-t1-ch06-3 (barycentre: every row needs V3); 4s-ea-bac-m-2019p-2 (space, pack I).

The list for the other AI (index id, slots, source file) is added here at the end of the build, after the maps are updated.

## (f) Questions for you (each has a default; «OK» keeps them all)

1. **LocusTracer: which version?** (mockup panels 1 to 3)
   - A «Je bouge, ça trace»: he drags M along its circle or line; the moving point leaves dots; when he has gone round enough, the set cards open.
   - B «Je devine, puis je vérifie»: he picks the set card first, then drags M to see whether he was right.
   - C «Lecture automatique»: a play button moves M by itself; he watches, then picks.
   *Default: A.* B is a good second mode for a later «Défi».
2. **How he writes a map:** typed like the paper, with chips for the exercise's maps (t, r, h, f, g), a «∘» key and the brackets for (AB), [AB], 𝒞. *Default: yes.* (The other way is a form «Rotation de centre □ et d'angle □», more guided but not what he writes on the copy; it can come later as a level-2 help.)
3. **After a right image line, the figure draws the image:** an arrow for a translation, an arc for a rotation, a ray through the centre for a homothety, the image figure dashed. No animation on the first version (cheap phones). *Default: yes, still.*
4. **Both notations** t⟨(AB)⟩ (2ème book) and t((AB)) read the same. *Default: yes.*
5. **Oriented angles of a figure inside pack H** (30 rows here, and the two 3ème angles-orientés exercises): *default yes* (+0.5 point, in H2).
6. **Conics now, with only one exercise:** it fills the `coniques` slot from 0 to 1, and the other AI writes the second exercise from the séries. *Default: yes, last slice (H4).*
7. **About 14 new lower reason cards** (translation, symétrie, quart de tour, homothétie, rotation), French + derja, `reviewed: false`. *Default: yes.*

All new reason cards and derja sentences stay `reviewed: false`.

## (g) The shared files it touches

Only additive lines, each re-read just before the edit (other sessions work in this folder):
- `src/method/templates*.ts` registry: one import of `templatesTransform.ts` and of `templatesConics.ts`;
- `src/method/exprLine.ts` or the board judge dispatch: one branch for the transformation line (the function-step reader `fn_*` is not touched);
- `src/engine/geo2d.ts`: two point definitions (`image`, `reflect`);
- `src/content/reasons/lowerCards.json`: the new cards appended;
- `src/components/registry.ts`: LocusTracer;
- `src/components/geometry/GeometryCanvas.tsx`: the image drawing after «Vérifier» (a new optional prop, like V2's `grid`);
- `src/lesson/worksheet/keys.ts`: the «∘» key and the map chips, on transformation steps only;
- `docs/content/B1_CAPABILITIES.md`, the maps `docs/content/b1/*.json`, `MISSING_PIECES.md`: notes tagged «H (2026-12-…)».

## (h) Built (2026-12-17, not committed)

All four slices are built and tested; `npm run lint` is clean on the pack's files and `tsc` is clean.

| Slice | What | Files | Tests |
|---|---|---|---|
| H1 | engine of the maps; lines about images of points, lines, segments, half-lines, circles, polygons; map equalities; template `tr_claims`; 14 lower reason cards; the image arrows after «Vérifier»; the ∘, «;» and 𝒞 keys | `src/engine/transformations.ts`, `src/method/transformLine.ts`, `src/method/templatesTransform.ts`, `methodMutations.transformations.misconceptions.json`, `lowerCards.json` | `transformations.test.ts` (9), `packH1.test.ts` (9) |
| H2 | the nature of a map, oriented angles of the figure (Chasles, ≡ [2π] / [π]), the complex writing «f : z′ = az + b» (or az̄ + b), template `tr_maps`; slip `tr_angle_sign`; π and ≡ on an angle step | same files | `packH2.test.ts` (8, on 4s-ct-dep-1 and 4s-ct-sim-1) |
| H3 | LocusTracer (mockup A «Je bouge, ça trace»), locus lines and cards «Γ = 𝒞′ ∖ {A}» (`locus: { name, on, map, minus }`) | `src/components/geometry/LocusTracer.tsx`, `locusModel.ts`, `locusTracerSchema.ts`; demo in `AnalysisDemoScreen` | `LocusTracer.test.tsx` (12 + 2), `packH2.test.ts` (+2) |
| H4 | engine of the conics; template `conic_values` on V2's repère lines; the conic drawn on the GeometryCanvas grid (`conic`) | `src/engine/conics.ts`, `src/method/templatesConic.ts` | `conics.test.ts` (9), `packH4.test.ts` (5) |

**Pilot `2s-t1-ch07-3`:** stages 1 to 3 pass, registered, its play test passes (28 tests), tutor notes written. `check:exercise` says «Ready» (stage 4 was briefly blocked by pack I's SolidViewer style lines, since fixed by pack I).

**Changes from section (g):** `geo2d.ts` was not touched (the content builds images with `translate`, `rotate` or fixed coordinates); `exprLine.ts` and `frame.ts` were not touched (the map line is judged from `judgeGeoClaimLine` in `geoLine.ts`, one branch, `tr?: TrArg`); the image arrows reuse GeometryCanvas's `vectors` prop; GeometryCanvas got only the optional `conic` prop and exports `FigureDrawing` for LocusTracer. Also touched, additively: `graph.ts` and `keys.ts` (the pad), `editor.ts` (∘ and 𝒞 symbols), `latexSubset.ts` (⟨ ⟩, \mathcal), `geoClaims.ts` (a circle name may end in ′: 𝒞′), `vectorArrows.ts`, `named.ts`, `skillMap.json` (skill `transformations`), `i18n` (`analysis.locus.*`, the compose and circle key names), `notes.ts` (the pilot's tutor notes).

**Map (`gaps.py --write`, 2026-12-17):** 186 rows of 31 exercises edited, notes tagged «H (2026-12-17)»; 178 flipped to `ok`. Kept: `need:tpl.barycentre` (6 rows, pack V3), 3s-gp-ao-2 4a (an arc: `need:comp.LocusTracer`, status `extend`), 4s-ct-con-1 B1 (a, b, c, e as named numbers: `need:tpl.conics`, status `extend`), the space homothety 4s-ea-bac-m-2019p-2 3c (`need:tpl.transformations`: plane only). Rows of these exercises that name no pack H piece were left as they were (mostly `proof.reasons_lower` for parallelogram, losange and circle reasons, `tpl.geo_values` in radians or with tan). After: 2051 rows ok, 126 exercises buildable.

## (i) Exercises the other AI can now build

Every row of these exercises is `ok` (none is built yet):

| Index id | Chapter slot | Source |
|---|---|---|
| 2s-t1-ch07-1 | 2s-sc.translations | docs/exercises/2sc/T1_CH07_TRANSLATIONS.md#exercice-1 |
| 2s-t1-ch08-2 | 2s-sc.homotheties | docs/exercises/2sc/T1_CH08_HOMOTHETIES.md#exercice-2 |
| 2s-t1-ch09-3 | 2s-sc.rotations | docs/exercises/2sc/T1_CH09_ROTATIONS.md#exercice-3 |
| 3s-gp-rot-1 | 3s-m.rotations | docs/exercises/3s/3s-geometrie-plan/ROTATIONS.md#exercice-1 |
| 3s-gp-rot-3 | 3s-m.rotations | docs/exercises/3s/3s-geometrie-plan/ROTATIONS.md#exercice-3 (Q2b is the LocusTracer screen) |
| 4s-ct-iso-1 | 4s-m.isometries-du-plan | docs/exercises/4s/4s-complexes-transformations/TRANSFORMATIONS.md#exercice-1 |
| 4s-ct-iso-2 | 4s-m.isometries-du-plan | docs/exercises/4s/4s-complexes-transformations/TRANSFORMATIONS.md#exercice-2 |
| 4s-ct-bac-m-2019c-1 | 4s-m.isometries-du-plan | docs/exercises/4s/4s-complexes-transformations/BAC_TRANSFORMATIONS.md#exercice-b7 |
| 4s-ct-dep-1 | 4s-m.deplacements | docs/exercises/4s/4s-complexes-transformations/TRANSFORMATIONS.md#exercice-3 |
| 4s-ct-dep-2 | 4s-m.deplacements | docs/exercises/4s/4s-complexes-transformations/TRANSFORMATIONS.md#exercice-4 |
| 4s-ct-sim-2 | 4s-m.similitudes | docs/exercises/4s/4s-complexes-transformations/TRANSFORMATIONS.md#exercice-6 |

With the pilot, the slots reach 2 for `2s-sc.translations`, `3s-m.rotations`, `4s-m.isometries-du-plan` (3) and `4s-m.deplacements`; `2s-sc.homotheties`, `2s-sc.rotations` and `4s-m.similitudes` get 1.

**One row short** (build with that question on «Bientôt», or wait): 4s-ct-sim-1 (2a: HA/HB = tan(ABC), `tpl.geo_values`), 4s-ct-bac-m-2025c-3 and 4s-ct-bac-m-2025p-1 (`tpl.geo_values`), 2s-t1-ch08-1 (a barycentre row), 4s-ct-con-1 (B1 a, b, c, e; one `tpl.analytic_geometry` row): the only conic exercise, so `4s-m.coniques` stays at 0 until then. Still blocked by reason cards (`proof.reasons_lower` on parallelogram, losange, square, circle rows): 1s-qdt-1, 1s-qdt-2 (`1s.quart-de-tour` stays at 0), 1s-transl-1, 2s-t1-ch07-2. Oriented-angle exercises 3s-gp-ao-1/2 still need `tpl.geo_values` and `tpl.geo_claims` rows.

## (j) What the other AI must know about these pieces

- **One template for the board:** `tr_claims` (alias `tr_maps`) with `figure`, `circles` (name → `{ centre, through }` or `{ diameter }`; 𝒞, 𝒞′ allowed), `maps` (name → «t(vec(IJ))», «r(O; pi/2)», «h(A; -1/2)», «s(O; 1/2; -pi/2)», «S((AB))», «S(O)», «f ∘ g», «t^-1», or `{ from: [A, B], to: [B, C], direct: true }`), and 1 to 3 `claims: [{ claim, knownWrong: [{ claim, id }], label }]`. A claim is a line the engine proves; write the step's target as «subject = answer» (the left side names what is asked, the right side is plain: «t(B) = K», «f = r(O; pi/2)»).
- **What a line can say:** images (`t(B) = K`, `t((AB)) = (JK)`, `t([IB]) = [JK]`, `t(𝒞) = 𝒞(J; AB/2)`, `K ∈ t(𝒞)`, `r(OAB) = OBC`), map equalities and compositions (`f ∘ f = S(O)`), the nature (`f est une rotation`, «déplacement», «antidéplacement», «similitude directe», «symétrie glissante» …), oriented angles of the figure (`(vec(AB),vec(BC)) ≡ pi/2 [2pi]`), the complex writing (`f: z' = -(i/2)z + i`; the figure's coordinates are the affixes, so put the points `at` their affixes), a locus (`locus: { name: 'Γ', on: '𝒞', map: 'r', minus: ['A'] }`, then `Γ = 𝒞′ ∖ {A}`).
- **The figure must make the maps true:** build the images with `translate`, `rotate` (with `scale` for a similitude) or fixed coordinates. A figure with a free point is checked in 6 positions (a claim that is not always true is refused at load); oriented angles and the complex writing need the content's orientation, so give those figures fixed points or `rotate` definitions.
- **Slips:** the judge finds `tr_inverse` (the inverse map or the antécédent), `tr_line_segment`, `tr_angle_sign` by itself; own slips go in `knownWrong` (bare ids in the graph, `mut.<id>` in the misconceptions file). A known wrong line must read and be false, or the build fails.
- **Cards:** claim cards (`cards: [{ text, truth }]`) are proved by the engine; nature words and locus sets work as cards.
- **LocusTracer:** a question `figure` with `component: 'LocusTracer'` and props `points`, `objects`, `maps`, `mover: { id: 'M', on: { circle | segment | line }, minus? }`, `image: { id: 'N', map: 'r' }`. It never names the set: the step's cards or line do. No arcs.
- **Conics:** `conic_values` with `conic: 'y^2 = 4x'`, `elements: { F: 'focus', S: 'vertex' }` (the engine places them), `values` and `equations` as V2's repère steps; each equation step with `is: 'directrix' | 'asymptote' | 'tangent' (+ at) | 'curve'` is proved by the engine. a, b, c, e are not lines yet: ask them as lengths of points (ΩA, ΩF) or as picks.
- **Math in content:** `\mathcal{C}` (C, D, E, F only), `\langle … \rangle`, `\circ` are drawn; write 𝒞 in the line text.
