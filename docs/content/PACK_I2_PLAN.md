# Pack I2, reasons in space and volumes: plan for the owner (D128)

Written 2026-12-17 by the pack-I2 side session of the coordinator. It continues pack I (`docs/content/PACK_I_PLAN.md`, sections (h) to (j)). Mockup of the one viewer change: `docs/content/mockups/solid-viewer-round-mockups.html`.

**Status: the owner said «OK, A and defaults» on 2026-12-17: all the defaults of (g), and version A for the round solids. Being built (see (h)).**

Sources:
- The gap map (`docs/content/b1/GAPS.json`, refreshed 2026-12-17). It has 155 rows in 16 exercises: `1s-sect-*` in `1s-geometrie.json`; `2s-dpe-*`, `2s-par-*`, `2s-orth-*` in `2s-tome2.json`; `3s-esp-ps-*` and `3s-esp-pv-1/2` in `3s-espace.json`.
- Our exercise files: `docs/exercises/1s/CH08_SECTIONS_PLANES.md` and `docs/exercises/2sc/T2_CH07` to `T2_CH09`. The CNP manual's numbered properties are listed at the top of T2_CH08.
- The code of packs G1, H and I:
  - the plane cards in `src/content/reasons/lowerCards.json`;
  - their loader `lower.ts` and the witness test `lowerGeometry.test.ts`;
  - `checkReason` in `src/engine/geoClaims.ts` and `checkBoundReasons` in `src/method/templatesGeo.ts`;
  - `src/engine/space*.ts` and `src/method/templatesSpace.ts`.
- Courses and séries on devoir.tn and sigmaths (read 2026-12-17, nothing copied):
  - 2ème Sciences courses on parallélisme and orthogonalité, by two teachers;
  - a 3ème Maths série on space;
  - a summary and a devoir correction from 4ème Technique.
  - No readable Tunisian text was found for the 1ère «Sections planes» (the one guide was a scan). Those cards follow the programme and our own exercise file; the teacher should read them first.

## In short

- **8 empty slots open, each to 2 exercises or more:**
  - 1ère sections planes;
  - 2ème droites et plans, parallélisme, orthogonalité;
  - 3ème M produit scalaire et vectoriel, 3ème SE produit scalaire, 3ème ST produit scalaire, 3ème ST produit vectoriel.
- **16 exercises become playable.** Two questions stay «Bientôt», listed in (f).
- **Four pieces:**
  1. about **50 space reason cards** (`es.*`, 1ère to 3ème);
  2. **10 plane cards** we already have, accepted «inside a face» of a solid;
  3. **areas and volumes** of solids as value lines, with their formulas as cards;
  4. **SolidViewer draws a cone, a cylinder and a sphere**: the one screen change, which needs your yes on the mockup.
- **Size: about 8.5 points** in three slices. The pilot is **2s-par-1**: a cube, parallel lines and planes, the théorème du toit.

## (a) What the student does

The questions these cards serve are «Montrer que (IJK) // (BDE)», «En déduire l'intersection des plans (ABG) et (CDE)», «Montrer que le triangle ACG est rectangle en C», «Quelle est la nature de la section ?», and «Calculer le volume du cône».

On the board he does three things, as in the plane lessons of pack G1:
1. **He picks the reason** («car …») among cards: the theorem's short name, for example «Théorème du toit». A long press shows the full statement. «Pourquoi ?» shows the derja and its French twin.
2. **He writes the claim as a line**: «(IJK) // (BDE)», «(ABG) ∩ (CDE) = (UV)», «(MN) ⊥ (ABC)», «(AB) ∩ (CFH) = {X}». The engine checks it on the solid, in every position when the solid is free.
3. **For a value, he writes the value line**, for example «V = 1/3 × 27 × 4 = 36», «O'A' = 3.5 × 6/12 = 1.75» or «𝒜 = 1/2 ‖→AB ∧ →AC‖ = √3/2». The engine computes the number on the solid. The formula he starts from is a card he picks.

## (b) How each card is checked

The plane cards work this way already. Each card has a `figure`:
- **roles**: capital letters;
- **conditions**: what must be true before the card applies;
- **gives**: what the card concludes.

Conditions and gives are written as claims the reader knows. Two checks follow:
1. **A witness test.** For each card, a 3-D witness figure (a cube, a pavé, a free tetrahedron, a pyramid) where the card applies. The test reads every claim and checks that conditions and gives hold in every position. So a card never promises more than its conditions give. One wrong use per family is also tested (for example the toit with planes that do not contain the parallels): the conditions must catch it.
2. **At load.** The exercise binds the card to its points: `reasons: [{ card: 'es.toit', bind: { A: 'A', B: 'B', … } }]`. The loader checks every condition and every give on the exercise's own solid, in every position, and refuses the exercise if one fails. The loader also refuses a proof that accepts an `es.*` card the method block did not bind (`geoProofIssues`, extended to space nodes).

**What the space claim reader must learn** (`src/engine/spaceClaims.ts`, each new kind checked by `space.ts`):

| Claim | Example |
|---|---|
| two planes meet along a line | «(ABG) ∩ (CDE) = (UV)» |
| a line meets a plane at a point | «(AB) ∩ (CFH) = {X}», «(AB) perce (CFH) en X» |
| not parallel, not contained, distinct | «(AB) et (CD) non parallèles», «(MN) ⊄ (ABC)», «(ABG) et (CDE) distincts», «U ≠ V» |
| a point on a segment | «I ∈ [AB]» |
| plan médiateur | «(MNP) plan médiateur de [AB]» |
| centre of gravity, centre of a face | «G centre de gravité de BCD», «U centre de ADHE» |
| a pavé, a right prism | «ABCDEFGH pavé droit», «ABCDEF prisme droit» (used only in card conditions) |
| an equality or inequality of numbers | «MN = BC/2», «BC² = AB² + AC²», «→AB·→CD = 0», «𝒜(ABC) = 1/2 ‖→AB ∧ →AC‖», «vol(SABC) = 1/3 𝒜(ABC) × SH». Both sides are computed in every position |
| an equality of vectors | «→AB ∧ →AD = →AE» |
| a direct base | «(A, →AB, →AD, →AE) base directe» |

The reader already knows `//` and ∥, ⊥, ∈ ∉ ⊂, coplanaires, alignés, sécantes, non coplanaires, milieu, the nature of a face, and equal lengths.

**Plane cards inside a face.** A 2ème corrigé uses the droite des milieux in the face ABD, or Pythagore in the triangle ACG. We do not copy those cards. The loader accepts **10 existing plane cards** on a solid and adds one condition: «their points are coplanar». The cards: `gl.droite-milieux`, `gl.droite-milieux-reciproque`, `gl.thales`, `gl.thales-reciproque`, `gl.pythagore`, `gl.pythagore-reciproque`, `gl.parallelogramme-cotes-egaux`, `gl.rectangle`, `gl.centre-gravite`, `gl.mediatrice-equidistant`. The space reader learns the claim forms they use: «M = A*B», «dans le même ordre», «de part et d'autre de», within the face's plane. Their witness is the same card on a slanted face of a 3-D figure.

**Round solids** are named by their points, so the solid model and the 6 positions stay as they are:
- a cone (S, O, A): apex, centre of the base, a point of the base circle;
- a cylinder (O, O′, A);
- a sphere (O, A): centre and a point.

The engine checks that (SO) ⊥ (OA) and computes r, h, volume, areas and the development's angle. The volume formulas of the round solids are tested against a numeric sum of thin slices, so the engine's own formula is checked by another route.

## (c) The cards (about 50, `es.*`, subject `space`, French + derja `say` + French twin, `reviewed: false`)

Short names are the ones the courses use. Conditions → gives, in claims.

**Incidence, 2ème (8)**
1. `es.droite-dans-plan` «Deux points dans un plan»: A ∈ (PQR), B ∈ (PQR) → (AB) ⊂ (PQR)
2. `es.point-de-droite-du-plan` «Un point d'une droite du plan»: M ∈ (AB), (AB) ⊂ (PQR) → M ∈ (PQR)
3. `es.deux-points-communs` «Deux points communs»: M and N in both planes, planes distinct, M ≠ N → (ABC) ∩ (DEF) = (MN)
4. `es.paralleles-coplanaires` «Deux parallèles déterminent un plan»: (AB) // (CD) → A, B, C, D coplanaires
5. `es.secantes-coplanaires` «Deux sécantes déterminent un plan»: (AB) et (CD) sécantes → coplanaires
6. `es.non-coplanaires` «Quatre points non coplanaires»: A, B, C, D non coplanaires → (AB) et (CD) non coplanaires. This replaces the reasoning by the absurd: see question 2 in (g).
7. `es.coplanaires-secantes` «Dans un plan, non parallèles donc sécantes»
8. `es.droite-perce-plan` «Une droite qui coupe une droite du plan»: K ∈ (MN), K ∈ (AB), M ∉ (ABC) → (MN) ∩ (ABC) = {K}

**Parallelism, 2ème (8)**

9. `es.paralleles-transitivite` «Parallèles à une même droite»
10. `es.droite-parallele-plan` «Parallèle à une droite du plan»: (MN) // (AB) → (MN) // (ABC)
11. `es.plans-paralleles-secantes` «Deux sécantes parallèles à deux sécantes»: (AB) // (DE), (AC) // (DF), the two triples not aligned → (ABC) // (DEF)
12. `es.plans-paralleles-droite` «Plans parallèles: toute droite de l'un»: (ABC) // (DEF), (MN) ⊂ (ABC) → (MN) // (DEF)
13. `es.toit` «Théorème du toit»: (AB) // (CD), (ABE) ∩ (CDF) = (MN) → (MN) // (AB)
14. `es.plan-coupe-paralleles` «Un plan coupe deux plans parallèles»: the two intersection lines are parallel
15. `es.plans-paralleles-transitivite` «Parallèles à un même plan»
16. `es.plan-contenant-parallele` «Plan contenant une parallèle»: (AB) // (CDE), (ABF) ∩ (CDE) = (MN) → (MN) // (AB)

**Orthogonality, 2ème and 1ère (9)**

17. `es.orthogonale-deux-secantes` «Orthogonale à deux sécantes du plan»: (MN) ⊥ (AB), (MN) ⊥ (AC), A, B, C non alignés → (MN) ⊥ (ABC)
18. `es.orthogonale-toute-droite` «Perpendiculaire au plan: orthogonale à toute droite du plan»: (MN) ⊥ (ABC), (PQ) ⊂ (ABC) → (MN) ⊥ (PQ)
19. `es.deux-perpendiculaires-plan` «Deux droites perpendiculaires à un même plan»: → parallèles
20. `es.parallele-perpendiculaire-plan` «Parallèle à une perpendiculaire au plan»: (AB) // (CD), (AB) ⊥ (PQR) → (CD) ⊥ (PQR)
21. `es.plans-perpendiculaires` «Plan contenant une perpendiculaire»: (MN) ⊥ (ABC), (MN) ⊂ (DEF) → (DEF) ⊥ (ABC)
22. `es.plan-mediateur` «Plan médiateur: trois points équidistants»: MA = MB, NA = NB, PA = PB, M, N, P non alignés → (MNP) plan médiateur de [AB]
23. `es.plan-mediateur-equidistant` «Un point du plan médiateur»: (MNP) plan médiateur de [AB], Q ∈ (MNP) → QA = QB
24. `es.axe-cercle` «Axe d'un cercle»: AB = AC = AD, G ∈ (BCD), GB = GC = GD → (AG) ⊥ (BCD)
25. `es.perpendiculaire-unique` «Une seule perpendiculaire par un point»: two feet on the plane → the same point (K = H)

**Sections and solids, 1ère and 2ème (5)**

26. `es.section-pave-face` «Section parallèle à une face»: a pavé droit, I ∈ [AB], J ∈ [DC], …, (IJK) // (ADH) → IJKL rectangle, IJ = AD, IL = AE
27. `es.section-pave-arete` «Section parallèle à une arête» → a rectangle
28. `es.section-pyramide-base` «Section parallèle à la base»: (MNP) // (ABC), M ∈ [SA], … → (MN) // (AB), MN/AB = SM/SA
29. `es.reduction` «Réduction de rapport k»: the same conditions → 𝒜(MNP) = k² 𝒜(ABC), vol(SMNP) = k³ vol(SABC), with k = SM/SA
30. `es.section-sphere` «Section d'une sphère»: (OH) ⊥ (HPQ), M ∈ (HPQ) → HM² = OM² − OH² (the circle's centre H and its radius)
31. `es.section-cone-base` «Section d'un cône parallèle à la base»: the disc of centre O′ and radius OA × SO′/SO

**Formulas: areas and volumes (9).** Each is a card whose give is an equality of numbers, checked on the witness by the engine's own computation (polyhedra cut into tetrahedra, round solids by slices).

32. `es.volume-pave` V = L × l × h
33. `es.volume-prisme` V = 𝒜(base) × h
34. `es.volume-pyramide` V = 1/3 𝒜(base) × h, with (SH) ⊥ base
35. `es.volume-cone` V = 1/3 π r² h
36. `es.volume-cylindre` V = π r² h
37. `es.volume-boule` V = 4/3 π R³, and the area 4 π R²
38. `es.aire-laterale-cone` 𝒜 = π r g; the development: a sector of radius g and angle 360 r/g
39. `es.hauteur-volume` «Une hauteur par le volume» h = 3V/𝒜 (2s-orth-1 5c, 3s-esp-ps-2 4b)
40. `es.aire-hauteur` 𝒜 = base × hauteur / 2 in a face, so d = 2𝒜/base (3s-esp-pv-2 1c)

**Vectors, 3ème (10)**

41. `es.ps-orthogonaux` «Produit scalaire nul»: →AB·→CD = 0 ⟺ (AB) ⊥ (CD)
42. `es.ps-cosinus` «Produit scalaire et cosinus»: →AB·→AC = AB × AC × cos BAC
43. `es.vecteur-normal` «Orthogonal à deux vecteurs non colinéaires du plan» → normal
44. `es.normaux-colineaires` «Deux vecteurs normaux sont colinéaires»
45. `es.point-hors-plan` «n·→AD ≠ 0 donc D ∉ (ABC)»
46. `es.pv-base-directe` «Base orthonormée directe»: i ∧ j = k, j ∧ k = i, k ∧ i = j, on a cube
47. `es.pv-nul-colineaires` «Produit vectoriel nul ⟺ colinéaires»
48. `es.pv-non-nul-plan` «→AB ∧ →AC ≠ →0 donc A, B, C déterminent un plan»
49. `es.pv-normal` «→AB ∧ →AC est normal à (ABC)»
50. `es.pv-aire` «Aire et produit vectoriel»: 𝒜(ABC) = 1/2 ‖→AB ∧ →AC‖

**Plane cards accepted inside a face: 10**, listed in (b).

## (d) The other pieces

**Templates (`src/method/templatesSpace.ts`).**
- `sp_values`, `sp_equations` and `sp_claims` take `reasons: [{ card, bind }]`, checked as in (b).
- The reasons land on the step's nodes, so the loader's proof check covers space. One additive line goes in `boundReasonsOf` (`templatesGeo.ts`) for `expr.space` nodes.
- A **section step** in `sp_claims`: «vrai ou faux» cards «La section par (IJK) est IJKL», whose truth the engine computes by cutting the solid. Then the nature (a claim) and the area (a value line). The polygon is shaded by SolidViewer's `polygons`, which pack I already draws.

**Value lines (`src/engine/spaceRead.ts`).**
- New in the reader: π; 𝒜(ABC…) or aire(ABC…), for a flat polygon in the given order, checked flat and not crossed.
- vol(ABCD) for a tetrahedron, vol(SABCD) for a pyramid on a polygon, vol(ABCDEFGH) for a pavé, vol(ABCDEF) for a prism.
- The round solids: `rounds: [{ id, kind: 'cone' | 'cylindre' | 'boule', … }]` in the method block, read as vol(C1), 𝒜lat(C1) and r, h, g of C1.
- Values he computes with a label (V, 𝒜, O′A′) are `nameless` + `label` lines, as pack I does.
- New named slips (`mut.sp_*`, derja + French twin):
  - the 1/3 forgotten in a pyramid or a cone;
  - r and the diameter swapped;
  - k² written where k³ is needed (and the reverse);
  - the slant height g used as the height h.

**SolidViewer: only the round solids.** See the mockup.
- **Version A (recommended):** the cone, the cylinder and the sphere are drawn as in the textbook: outlines, the back half of each circle dashed, the axis dashed. They turn by the same steps. A right section is shaded as an ellipse. A «Patron» button shows the cone's sector. About 250 lines, no new library.
- **Version B:** no round solid in the viewer; the cut through the axis is drawn by GeometryCanvas, and the solid is described in words.

Sections of polyhedra need no change: they are shaded polygons, which the viewer already draws.

## (e) Slices, sizes and the pilot

S = 1, M = 2.5, L = 5, as in `MISSING_PIECES.md`.

| Slice | What | Size | Unlocks |
|---|---|---|---|
| **I2a: incidence and parallelism** | the reader's new claim kinds; `checkSpaceReason` and the witness test; `reasons` in the 3 templates; plane cards inside a face; cards 1 to 16; the section step; **pilot 2s-par-1** | 3.5 | 2s-par-1, 2s-par-3, 2s-dpe-1, 2s-dpe-3 (2s-dpe-2 needs I2c for one area) |
| **I2b: orthogonality and vectors** | cards 17 to 25 and 41 to 50; number and vector claims; the direct base | 2 | 2s-orth-3; with I2c: 2s-orth-1, 2s-orth-2, 3s-esp-ps-1/2/3, 3s-esp-pv-1, 3s-esp-pv-2 |
| **I2c: areas and volumes** | π, 𝒜, vol, round solids by points, cards 26 to 40, the four slips; the viewer's round solids (only after your yes on the mockup) | 3 | 1s-sect-1, 1s-sect-2, 2s-par-2, 2s-dpe-2, and the volume questions of I2b's exercises |
| **Pack I2** | | **8.5** | **16 exercises, 8 slots** |

Order: I2a → I2b → I2c, one session, each slice with its tests before the next. The viewer part of I2c waits for your answer on the mockup; the rest of I2c does not.

**Pilot: 2s-par-1** «Droites et plans parallèles dans un cube», 11 questions. Pack I planned it, and it is a good pilot:
- it uses 12 of the new cards (milieux in a face, the two-secants rule, transitivity of lines and of planes, a line of a parallel plane, a plane cutting two parallel planes, two parallel lines are coplanar, two common points, the toit, a line piercing a plane) and two plane cards inside a face;
- its cube has one position, so each line has one target;
- it fills the 2ème parallélisme slot with the exercise most séries resemble.

The pilot goes through `npm run new-exercise` to stage 4 «Ready». Its play test is `checkBoards(raw, solutions, ['k_ok','k_w1','k_w2'], { namedSlips: true })`. The area and volume lines are checked as pack I checked 4s-ea-espace-2: every line of **1s-sect-1** in a test (`packI2c.test.ts`), without building that exercise.

## (f) What stays «Bientôt», and what is not in this pack

- **2s-par-2 2b:** MR = 6 − x, lengths on a section that moves with x. A point cannot depend on a letter in the solid model yet.
- **3s-esp-ps-2 2b:** the angle ASB ≈ 61.9° in degrees with the calculator (`tpl.trig`, another pack).
- **Not in this pack:**
  - the six 3ème exercises pack I opened with claim lines stay as they are (your choice on 2026-12-17);
  - the ⊂, ∉ and «non» keys (still typed as words or picked);
  - homotheties in space;
  - a sphere drawn in a repère (I3).

## (g) Questions for you

Each has a default. «OK» keeps them all.

1. **The card list (c).** About 50 new space cards, French names as in the Tunisian courses («Théorème du toit», «Deux points communs», «Orthogonale à deux sécantes du plan»…). *Default: yes, all `reviewed: false` until the teacher reads them.*
2. **Proof by the absurd** («(AE) et (BC) ne sont pas coplanaires: sinon …»). The student picks the card «Quatre points non coplanaires» (A, B, C, D non coplanaires, so (AB) and (CD) are not coplanar) instead of writing the reasoning by the absurd. *Default: yes. The full reasoning stays on paper, in «Ma copie».*
3. **Plane theorems inside a face.** The 10 plane cards we have are accepted on a solid when their points are coplanar; there are no space copies. *Default: yes.*
4. **Round solids in the viewer: version A or B** (mockup `docs/content/mockups/solid-viewer-round-mockups.html`). *Default: A.* Until you answer, I build everything else. 1s-sect-2 then waits, so the 1ère slot has one exercise until A or B is built.
5. **Volume formulas are cards** («V = 1/3 𝒜(base) × h»): he picks the formula, then types the value line. *Default: yes, as pack I's plan said.*
6. **Notation.** `//` is shown on the keys, as in the courses; ∥ is still read. Intersections are written «(P) ∩ (Q) = (Δ)» and «= {K}». *Default: yes.*

## (h) Build notes

Built 2026-12-17 after the owner's «OK, A and defaults», in this order; nothing committed.

- **Cards:** 51 space cards `es.*` in `src/content/reasons/lowerCards.json` (generator `pack-i2/cards.py` in the side-session notes), French + derja + French twin, `reviewed: false`. Each card's figure holds on a 3-D witness in every position, and the wrong uses are refused: `src/content/reasons/lowerSpace.test.ts`. Two more than the list of (c): `es.volume-tetraedre` and `es.pv-aire` split from their neighbours; `es.point-de-droite-du-plan` is named `es.point-droite-plan`.
- **Plane cards inside a face:** 15, not 10 (`FACE_CARDS` in `src/method/templatesSpace.ts`): `gl.parallelogramme-proprietes` was added for the pilot's 2.a («BFHD parallélogramme, donc (BD) // (FH)»).
- **Reader:** new claim kinds in `src/engine/space.ts` / `spaceClaims.ts` (`checkSpaceReason`), measures, π, cos and sin in `spaceRead.ts`. **A fix in pack I's reader:** «∉», «≠», «⊄», «∦» lost their slash when the accents were stripped (U+0338), so «M ∉ (ABC)» read as «M ∈ (ABC)»; now kept. Pack I's tests still pass.
- **Round solids in the reader** are named by their points (vcone(S;O;A), vcyl(O;O';A), vboule(O;A)) instead of the `rounds: [{ id, … }]` block of (d): no new solid model is needed, and the viewer takes the same points.
- **Slips:** `mut.sp_vol_tiers`, `mut.sp_rayon_diametre`, `mut.sp_g_hauteur` are found by the engine (also on a `nameless` line); `mut.sp_k_puissance` is a step's known wrong form (`knownWrong: [{expr, id: 'sp_k_puissance'}]`): the engine cannot know k.
- **Viewer:** version A (`src/components/space/rounds.ts`, `rounds` in SolidViewer, «Patron» with the event `patron_toggled`), tested in `rounds.test.tsx`. Not yet looked at on the simulator.
- **Not built:** the «section step» of (d) (a «vrai ou faux» card «La section par (IJK) est IJKL» whose truth comes from cutting the solid). A section is written as claims instead: «(IJK) // (ADH)», «L ∈ (IJK)», «IJKL rectangle», with `es.section-pave-face` bound.
- **Pilot 2s-par-1: «Ready»** (stages 1 to 4, registered; slot 2s-sc.parallelisme-dans-l-espace): 12 questions on the cube (4.b split into 4.b and «4.b (suite)»), 24 similar questions (a cube MNPQRSTU, a pavé IJKLMNPQ), 22 misconceptions `p1_*`, 50 help ladders, tutor notes; play test `src/hybrid/conductor/2s-par-1.play.test.ts` (28 tests, every known mistake named). Generator in the side-session notes `pack-i2/par1/`. The scaffold's `section: sciences` was dropped (2ème has no section value; no other 2s-* exercise has one). Not tried on the simulator.
- **Tests:** `lowerSpace.test.ts` (cards), `src/method/packI2.test.ts` (the pilot's 12 parts with their bound cards, refusals), `src/method/packI2c.test.ts` (every line of 1s-sect-1, a cone, the slips), `rounds.test.tsx` (viewer).
- **Maps:** 122 rows flipped (`need:proof.reasons_lower`, `need:tpl.areas` → `have:`), and 1s-sect-2 3c from «extend» to «ok». 14 of the 16 exercises are «ok» in every question; 2s-par-2 (2b: x on a moving section, 3b extend) and 3s-esp-ps-2 (2b: degrees with the calculator) keep one question «Bientôt». The 8 slots each have at least one buildable exercise.

## (i) What the other AI can build now

Fully «ok» in the gap map (every question):

| Index id | Chapter slot | Source |
|---|---|---|
| 1s-sect-1 | 1s.sections-planes-d-un-solide | docs/exercises/1s/CH08_SECTIONS_PLANES.md, Exercice 1 (every value line checked in `src/method/packI2c.test.ts`: copy them) |
| 1s-sect-2 | 1s.sections-planes-d-un-solide | docs/exercises/1s/CH08_SECTIONS_PLANES.md, Exercice 2 (cone, sphere: `rounds` in the viewer) |
| 2s-dpe-1 | 2s-sc.droites-et-plans-de-l-espace | docs/exercises/2sc/T2_CH07_DROITES_PLANS_ESPACE.md#exercice-1 |
| 2s-dpe-2 | 2s-sc.droites-et-plans-de-l-espace | docs/exercises/2sc/T2_CH07_DROITES_PLANS_ESPACE.md#exercice-2 |
| 2s-dpe-3 | 2s-sc.droites-et-plans-de-l-espace | docs/exercises/2sc/T2_CH07_DROITES_PLANS_ESPACE.md#exercice-3 |
| 2s-par-3 | 2s-sc.parallelisme-dans-l-espace | docs/exercises/2sc/T2_CH08_PARALLELISME_ESPACE.md#exercice-3 |
| 2s-orth-1 | 2s-sc.orthogonalite-dans-l-espace | docs/exercises/2sc/T2_CH09_ORTHOGONALITE_ESPACE.md#exercice-1 |
| 2s-orth-2 | 2s-sc.orthogonalite-dans-l-espace | docs/exercises/2sc/T2_CH09_ORTHOGONALITE_ESPACE.md#exercice-2 |
| 2s-orth-3 | 2s-sc.orthogonalite-dans-l-espace | docs/exercises/2sc/T2_CH09_ORTHOGONALITE_ESPACE.md#exercice-3 |
| 3s-esp-ps-1 | 3s-m.produit-scalaire-et-vectoriel-espace, 3s-se.produit-scalaire-dans-l-espace, 3s-st.produit-scalaire-espace | docs/exercises/3se/T2_CH06_PRODUIT_SCALAIRE_ESPACE.md#exercice-3 |
| 3s-esp-ps-3 | the same three | docs/exercises/3se/T2_CH06_PRODUIT_SCALAIRE_ESPACE.md#exercice-1 |
| 3s-esp-pv-1 | 3s-st.produit-vectoriel-mixte, 3s-m.produit-scalaire-et-vectoriel-espace | docs/exercises/3s/3s-espace/PRODUIT_VECTORIEL.md#exercice-1 |
| 3s-esp-pv-2 | the same two | docs/exercises/3s/3s-espace/PRODUIT_VECTORIEL.md#exercice-2 |

2s-par-1 is the pilot (built here). With one question «Bientôt» each (build the rest, leave that question for later): 2s-par-2 (2b, 3b), 3s-esp-ps-2 (2b).

## (j) What the other AI must know about these pieces (for its batch prompt)

Everything in pack I's (j) still holds (`docs/content/PACK_I_PLAN.md`), except its last two points: space reason cards and cones now exist.

- **Reasons.** A step that uses a theorem binds it on the solid: `"reasons": [{"card": "es.toit", "bind": {"A": "A", "B": "B", "C": "C", "D": "D", "E": "G", "F": "E", "M": "U", "N": "V"}}]` in the args of `sp_values`, `sp_equations` or `sp_claims`. Each role (a capital of the card's figure) names a point of the solid; the build refuses the card if one of its conditions or conclusions is false in some position. The idea pick names the theorem (the card's `short`). Read the cards' roles, conditions and gives with a short print of `src/content/reasons/lowerCards.json` (`[c for c in d['cards'] if c['id'].startswith('es.')]`); `src/method/packI2.test.ts` binds 14 of them on the cube of 2s-par-1: copy its style.
- **Plane cards inside a face** (`FACE_CARDS`): `gl.droite-milieux`, `-reciproque`, `gl.thales`, `-reciproque`, `gl.pythagore`, `-reciproque`, `gl.parallelogramme-cotes-egaux`, `gl.parallelogramme-cotes`, `gl.parallelogramme-diagonales`, `gl.parallelogramme-proprietes`, `gl.rectangle`, `gl.losange`, `gl.carre`, `gl.centre-gravite`, `gl.mediatrice-equidistant`, bound to coplanar points only. No other `gl.*` card is accepted on a solid.
- **Claims he types** (besides pack I's): «(ABC) ∩ (BDE) = (BD)», «(AB) ∩ (CFH) = {X}», «(AB) ∦ (CD)», «(MN) ⊄ (ABC)», «(ABG) et (CDE) distincts», «(AB) et (CD) non parallèles», «I ∈ [AB]», «(MNP) plan médiateur de [AB]», «B milieu de [AX]», «M = A*B», «G centre de gravité de ABC», «ABCDEFGH pavé droit», «A et C de part et d'autre de (BD)», «MN = BC/2». `//` and `∥` both read.
- **Areas and volumes.** In `sp_values`: `ref` `aire(ABCD)` (a flat polygon, vertices in order), `vol(SABCD)` (apex first), `vol(ABCD)` (tetrahedron), `volpave(ABCDEFGH)`, `volprisme(ABCDEF)`, `ang(BAC)` (radians), and the round solids by points `vcone(S;O;A)` / `acone(S;O;A)` / `secteur(S;O;A)` (degrees) / `vcyl(O;O';A)` / `vboule(O;A)` / `aboule(O;A)` (the axis must be perpendicular to the radius). Goals with π: `12pi`. A value he writes without a name is `"nameless": true` with a `label` («V», «𝒜»); his line is then «1/3 × 12 × 9 × 8 = 288». A reduction: `aire(A1B1C1D1)/aire(ABCD)` = `1/4`, with `knownWrong: [{"expr": "…", "id": "sp_k_puissance"}]` for the wrong power.
- **Slips** to name in the exercise (no need to write them in its misconceptions file): `mut.sp_vol_tiers`, `mut.sp_rayon_diametre`, `mut.sp_g_hauteur`, `mut.sp_k_puissance`, with pack I's six.
- **Round solids in the figure.** `{"component": "SolidViewer", "props": {"points": [{"id": "S", "at": [0, 0, 4]}, {"id": "O", "at": [0, 0, 0]}, {"id": "A", "at": [3, 0, 0]}, {"id": "P", "mid": ["S", "O"]}, {"id": "Q", "mid": ["S", "A"]}], "rounds": [{"kind": "cone", "apex": "S", "centre": "O", "rim": "A", "cut": {"centre": "P", "rim": "Q"}, "patron": true}]}}`; `{"kind": "cylindre", "centre": "O", "top": "T", "rim": "A"}`; `{"kind": "boule", "centre": "O", "rim": "A", "cut": {…}}`. At most 2 per figure.
- **Sections of polyhedra:** claims and a shaded `polygons` entry (no «section» card yet): «(IJK) // (ADH)», «L ∈ (IJK)», «IJKL rectangle», with `es.section-pave-face` bound; its area is a value line.
- **Pick card ids** `k_ok`, `k_w1`, `k_w2`, as in pack I.
- **Not available:** a point that depends on a letter (a moving section, MR = 6 − x), an angle in degrees from a cosine (`tpl.trig`), ⊂ / ∉ / «non» keys, homotheties in space, drawn planes.
