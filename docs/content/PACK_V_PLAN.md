# Pack V, vectors and repère: plan for the owner (D128)

Written 2026-12-12 by a side session of the coordinator. This is a plan only. No code was written. The mockups are in `docs/content/mockups/vector-line-mockups.html` (owner's choice needed before any screen is built).

Note on the name: `MISSING_PIECES.md` already uses «I» for space (and A to N for the others). This pack is called **V** (vecteurs), slices V1 to V4; letter V is used nowhere else.

Sources:
- the maps in `docs/content/b1/*.json`, read live on 2026-12-12;
- `src/content/curriculumMap.json` (the exercises registered in each slot);
- the exercise files in `docs/exercises/1s/CH05_*`, `CH06_*` and `2sc/T1_CH05`, `T1_CH06`, `T2_CH06`, and `3se/T2_CH01`;
- the séries and devoirs of `docs/content/sources/1s.md` (chapters 4 to 6) and `2s-sc.md` (chapters 5, 6 and 15), read on 2026-12-06. They were not read again online for this plan.

The scripts are in the session scratchpad (`vec.py`, `net.py`, `slices.py`). A piece counts as built when `B1_CAPABILITIES.md` lists it as `have:` or as «built». So packs G1, B2, F and J count as built, even where their map rows are not flipped yet.

## In short

- **68 exercises** have a row that needs `line.vector`, `tpl.analytic_geometry` or `tpl.barycentre`, in 416 rows:
  - 44 are plane exercises (247 rows);
  - 24 are space exercises (169 rows). Those also need `engine.space` and stay for the space pack.
- **Pack V makes 30 exercises fully playable:** 1ère 7, 2ème 10, 3ème 8, Bac 5.
- **9 chapter slots can only be filled by pack V.** They have 0 exercises today, and no other exercise buildable today can fill them:
  - 1ère: `somme-de-vecteurs`, `activites-dans-un-repere`;
  - 2ème: `calcul-vectoriel`, `geometrie-analytique`, `barycentre`;
  - 3ème: produit scalaire dans le plan in M, SE, ST and SI.

  Pack V takes all 9 from 0 to 2 exercises: 18 of the «2 per chapter» places.
- Measured from `curriculumMap.json` alone, without counting the other exercises that are buildable today, pack V touches 20 slots (18 at 0, 2 at 1) and adds 32 places. The other 11 slots (3ème angles orientés and trigonometry, complex numbers, 1ère angles) can already be filled by exercises that are buildable today but not built yet.
- **Later reuse:**
  - pack H (transformations) needs `line.vector` in about 20 more exercises;
  - the space pack needs it in 24 exercises. The reader is written for 2 or 3 components so both can reuse it.
- **Size: about 11 points.**

## (a) The questions, by what the student writes (plane exercises)

| What he writes | Rows (types) | Example |
|---|---|---|
| **Vector sums with Chasles**: simplify, decompose, prove an equality | ~45 (vector_equality, vector_simplify, vector_decompose, vector_relation, vector_identity) | 1s-somvec-1 3a: →ED = →EC + →CD = →AB + →AB = 2→AB |
| **Nature of a figure, midpoint, parallel lines, from a vector line** | ~40 (nature, midpoint, parallel/perpendicular, figure_nature) | 1s-somvec-1 2b: →CD + →CE = →0, so C is the midpoint of [DE] |
| **Colinearity and alignment**: k, det = 0, a base | ~15 (collinear, determinant, basis, proof.collinear) | 2s-t1-ch05-2 1a: det(→AB, →AC) = −20 ≠ 0 |
| **Coordinates of a point or a vector**: components, the 4th vertex, a point from a condition | ~25 (coordinates, vector_components, point_from_condition) | 1s-repere-3 6a: →AD = →BC, so D(0 ; −3) |
| **Milieu and distance** | ~15 (distance, length, on_circle, area) | 1s-repere-3 3: AB = √(4² + 2²) = 2√5 |
| **Equations of lines and circles**: intersection, distance from a point to a line, positions, a family Δm, tangent | ~30 (line_equation, circle_equation, intersection*, line_family, tangent_line, distance_point_line, *_position) | 2s-gan-1 2a: x − 2y + 4 = 0 |
| **Scalar product** (3ème): the value by cos, by projection or by components; Al-Kashi, the median, an identity for every M, an angle by arccos | ~35 (scalar_product_*, length_value, angle_value, projection) | 3s-gp-ps-1 1a: →AB·→AC = 4 × 6 × cos(π/3) = 12 |
| **Barycentre**: place G, regroup the points, reduce Σαᵢ→MAᵢ | 27 (barycentre_position, vector_reduction, proof.barycentre) | 2s-t1-ch06-1 2b: 2→MA + →MB = 3→MG |
| **Sets of points** (lieux) | 19 (locus) | 2s-t1-ch06-3 4a: 6MG = 12 gives the circle of centre G and radius 2 |

## (b) Engine, line kinds, templates, keys, how a line is judged

**Engine `src/engine/vectors.ts`** (pure TS, no eval, on top of `geo2d.ts`):
- A vector expression is a sum of k·→XY, k·u→ (the exercise's named vectors u, v, w, i, j) and →0.
- The coefficients are exact: fractions, √ and letter parameters (m, t, x, y), using pack B1.
- A vector is evaluated in each of the 6 positions of the figure. For «pour tout point M», a free point M is added.
- Components can be 2 or 3 numbers. The engine computes det, the scalar product, the norm, midpoints, distances, colinearity (k, or det = 0) and orthogonality.

**Line kinds:**
- **`vector`**: a chain «→a = →b = →c».
  - Every link must hold in all 6 positions.
  - A link that holds in some positions only is «pas toujours vrai», with `figureAt`, as in G1.
  - The last side must be in the form the step asks for: one vector, or a combination of the vectors in `basis`.
- **`coords`**: «→AB(4 ; 2)», «D(0 ; −3)», «K = A*C».
- **`eq_line` and `eq_circle`**: judged as a set of points, never as a string.
  - A line is right when its coefficients are proportional to the target's.
  - A circle is right when it has the same centre and radius, expanded or not.
  - An intersection uses `line.system` (pack B2).

**Templates:**
- `vec_lines`: Chasles and decomposition steps.
- `vec_claim`: the vector line, then a G1 claim card or claim line («donc (AB) ∥ (ED)»).
- `repere_values`: components, distance, midpoint, det, scalar product.
- `repere_equations`.
- `ps_values`: the scalar product, Al-Kashi, the median.
- `bary`: the weights, «barycentre partiel», a reduction.
- `set_cards`: the J3 set cards, reused for geometric conditions. They are tested by sampling: médiatrice, circle, line, arc without points.

**Keys:**
- an **→ key** that puts an arrow over the next group, like the conj bar of J2. After →, a tap on a point of the pinned figure writes that point's letter, as G1 already does.
- →0, and u→ / v→ chips when the exercise names its vectors;
- a **components key** with two boxes, drawn as a column;
- `dét( , )`, `·`, `‖ ‖`, and arccos on scalar-product steps only.

**Named slips:**
- Chasles reversed (→AB + →BC = →CA);
- →BA written for →AB;
- the midpoint without its 2 (→AB + →AC = →AI);
- the components in the wrong order (x_A − x_B);
- x and y swapped;
- a distance without its root;
- a midpoint without /2;
- det written xy′ + x′y;
- the sign of a weight.

**Never checked:** the paper drawing, and the words of a written justification. These stay sentence cards.

## (c) Slices, ranked by the places they fill

| Slice | Size | Slots 0 → 2 | Places | Pilot | Becomes playable |
|---|---|---|---|---|---|
| **V1 Vecteurs et Chasles** (engine, `vector` line, → key, arrows drawn on the figure after a right line) | 3.5 | 1 | 2 | **1s-somvec-1** (12 q) | 1s-somvec-1/2/3. Also 3s-gp-ao-4, 3s-gp-tr-2 and 4sab-bac-se-exp, but their slots are already fillable another way |
| **V4 Produit scalaire et ensembles de points** (`ps_values`, cards Al-Kashi, médiane, projection, arccos key, `set_cards`) | 3 | **4** | **8** | **3s-gp-ps-3** (12 q; A3 waits on V2) | 3s-gp-ps-1/2/3, 1s-ang-2, 3s-gp-ao-1/2, 4s-ct-cpx-4/5, 4s-aa-pri-3, 4s-aa-rec-3 |
| **V2 Dans un repère** (`coords`, `eq_line` and `eq_circle`, `repere_*`) | 3 | 3 | 6 | **1s-repere-3** (7 q) | 1s-repere-1/2/3, 2s-t1-ch05-1/2/3, 2s-gan-1/2/3, 2s-suge-1, 4s-ct-bac-si-2025p-1 |
| **V3 Barycentre** (`bary`, weighted points shown on the canvas) | 1.5 | 1 | 2 | **2s-t1-ch06-2** (11 q) | 2s-t1-ch06-1/2/3 (ch06-3 needs V4's set cards) |
| **Pack V** | **11** | **9** | **18** | | **30** |

**Order:**
1. V1 comes first: the others need its reader.
2. Then V4 and V2 can run at the same time, in two sessions with separate files. If only one session is free, V4 goes first because it fills more slots.
3. V3 comes last.

**Small dependency:** 2s-gan-2 3b, 2s-gan-3 and 2s-t1-ch05-3 4a need `tpl.polynomial` in the letters y, m and q. This is a B2 leftover of about 0.5 point. Without it, those questions show «Bientôt». The slots still reach 2 with 2s-gan-1 + 2s-gan-2 and 2s-t1-ch05-1 + ch05-2.

## (d) Mockup: `docs/content/mockups/vector-line-mockups.html`

Each option is shown on two screens:
- 1s-somvec-1 3a: «Montrer que →ED = 2→AB», with a wrong →EC = →BA;
- 1s-repere-3 Q2 and 6a: the components, then D.

The options:
- **A «Flèche sur le pad»** (recommended):
  - The student taps →, then two letters, on the pad or on the pinned figure.
  - The line reads like the paper.
  - After «Vérifier», the figure draws the arrows of his line head to tail.
  - A wrong line shows the two arrows pointing in opposite directions.
  - In a repère, the arrow is drawn on the grid as a staircase «+4 → , +2 ↑».
- **B «Deux taps sur la figure»:** on a vector step the figure opens. Tapping A, then B writes →AB and draws the arrow. The operations come from the pad.
- **C «Puces de vecteurs»:** chips →AB, →BA, →EC… above the pad, and the components as boxes to fill «( □ − □ ; □ − □ )». This is the most guided option, but the chips give hints.

## (e) Questions for the owner (each has a default)

**Answered 2026-12-14 (owner «A, keep defaults»):** option A «Flèche sur le pad», and every default below.

1. **How the student writes a vector:** A, B or C? *Default: A.*
2. **Components:** shown as a column, as in the textbook, while points stay A(−2 ; 1); both «;» and «,» accepted. *Default: yes.*
3. **Sets of points before LocusTracer:** the student picks the set among cards that the engine tests by sampling, instead of waiting for pack H. This opens 8 more exercises. *Default: yes.*
4. **Scalar product inside this pack (V4):** it is the slice that fills the most empty slots (4 in 3ème). *Default: yes.*
5. **An arccos key,** on scalar-product steps only. *Default: yes.*
6. **Order:** V1, then V4 and V2 at the same time, then V3. *Default: yes.*

All new reason cards and derja sentences stay `reviewed: false`.
