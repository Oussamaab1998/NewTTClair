# 4. The finished plan doc of 3s-esp-vec-1, the model for yours

Several repo files merged into one upload. Each starts with a line
«===== FILE: <repo path> =====».

===== FILE: docs/exercises/3S-ESP-VEC-1.md =====
# 3s-esp-vec-1

«Vrai ou faux dans un cube»: the pilot of pack I, slice I1 (docs/content/PACK_I_PLAN.md). Chapter slot `3s-se.vecteurs-de-l-espace` (it also fits the 3s-m and 3s-st «Vecteurs de l'espace» slots). Source: our own bank, `docs/exercises/3se/T2_CH05_VECTEURS_ESPACE.md`, «Exercice 3». Generator: side-session notes `pack-i/vec1/` (`./run.sh <stage>`).

- Chapter: 3s-se.vecteurs-de-l-espace

**Owner's answer:** the pilot and its pieces were approved with pack I's plan, 2026-12-17 («OK, A and defaults»).

## Stage 0: the plan

The paper. ABCDEFGH est un cube : ABCD et EFGH sont deux faces opposées et [AE], [BF], [CG], [DH] sont des arêtes. On admet que (→AB, →AD, →AE) est une base de l'ensemble des vecteurs de l'espace.

1. Vrai ou faux, en justifiant : a) →AB + →AD + →AE = →AG ; b) →DF = →AB − →AD + →AE ; c) A, C, G et E sont coplanaires ; d) A, B, C et F sont coplanaires ; e) le milieu O de [AG] est aussi le milieu de [DF].
2. Dans le repère (A, →AB, →AD, →AE), les coordonnées de B, C, D, E, F, G, H et O.
3. K milieu de [BC], J milieu de [FG]. a) Les coordonnées de K et de J. b) AEJK est un parallélogramme.
4. M(a ; 1 ; b). Déterminer a et b pour que A, O et M soient alignés ; quel est le point M obtenu ?

The solid: `solid: { kind: 'cube' }` (A(0;0;0), B(1;0;0), D(0;1;0), E(0;0;1)), O = mid(A, G), O′ = mid(D, F) (hidden), K = mid(B, C), J = mid(F, G), M = A + 2·→AO (hidden: the engine finds it; never typed). The repère `frame: { origin: A, axes: [AB, AD, AE] }`. Every value below is the engine's (src/method/packI.test.ts «the pilot 3s-esp-vec-1» plays each line through the board's judge).

| Part | Template, steps | His lines (checked) | Conclude |
|---|---|---|---|
| ev1Q1a (1.a) | `sp_values`, →AG given = →AB + →AD + →AE | `→AG = →AB + →BC + →CG = →AB + →AD + →AE` | Vrai |
| ev1Q1b (1.b) | `sp_values`, →DF given = →AB − →AD + →AE | `→DF = →DA + →AF = →DA + →AB + →AE`, `= →AB − →AD + →AE` | Vrai |
| ev1Q1c (1.c) | `sp_values` →AE = →CG; claims «ACGE parallélogramme», «A, C, G, E coplanaires» | `→AE = →CG` | Vrai |
| ev1Q1d (1.d) | `sp_values` →AF = →AB + →AE; claim «A, B, C, F non coplanaires» (cards checked) | `→AF = →AB + →BF = →AB + →AE` | Faux: →AE is not a combination of →AB and →AC (its third component) |
| ev1Q1e (1.e) | `sp_values` →AO and →AO′ = ½(→AB + →AD + →AE); claim «O = O′» | `→AO = ½→AG = ½(→AB + →AD + →AE)`, the same for O′ | Vrai |
| ev1Q2a (2) | `sp_values` C(1;1;0), F(1;0;1), G(1;1;1) | `→AC = →AB + →AD`, `C(1 ; 1 ; 0)` | B, D, E read on the base |
| ev1Q2b (2) | `sp_values` H(0;1;1), O(½;½;½) | `H(0 ; 1 ; 1)`, `O((0 + 1)/2 ; …) = O(1/2 ; 1/2 ; 1/2)` | — |
| ev1Q3a (3.a) | `sp_values` K(1;½;0), J(1;½;1); slip `sp_mid_half` | `K((1 + 1)/2 ; (0 + 1)/2 ; (0 + 0)/2) = K(1 ; 1/2 ; 0)` | — |
| ev1Q3b (3.b) | `sp_values` →AE(0;0;1), →KJ(0;0;1); claim «AEJK parallélogramme»; slip `sp_order` | `→KJ = (1 − 1 ; 1/2 − 1/2 ; 1 − 0) = (0 ; 0 ; 1)` | A, E, K not aligned |
| ev1Q4 (4) | `sp_values` M(1;1;1) with a = x_M, b = z_M, k = AM/AO known; claim «M = G» | `→AM = k→AO`, `(a ; 1 ; b) = (k/2 ; k/2 ; k/2)`, `1 = k/2`, `k = 2`, `a = 1`, `b = 1`, `M(1 ; 1 ; 1)`; `M = G` | M is the vertex G |

The figure: SolidViewer (mockup A), pinned as the board's strip; each part shows the points it needs (O, K, J only once defined; O′ and M never).

The facts that decide, and their pictures: Chasles through the cube's edges (the arrows head to tail on the solid after «Vérifier»); equal vectors on parallel edges (→AE = →CG); a point's coordinates as a staircase along →AB, →AD, →AE; the midpoint as the mean.

## What is new for the app

Pack I's pieces, approved with its plan: `engine.space` (src/engine/space.ts, spaceRead.ts, spaceClaims.ts), the space line and claim judge (src/method/spaceLine.ts), the templates `sp_values`, `sp_equations`, `sp_claims` (src/method/templatesSpace.ts), the slips `mut.sp_*` (src/content/methodMutations.space.misconceptions.json), SolidViewer (src/components/space/). Deviation: a triple is typed as a row «(1 ; 1 ; 1)», not as a column of 3 rows (the editor's column has 2 slots).

## Decisions

- Paper parts: Q2 is split in two steps (2a: B to G; 2b: H and O); Q3 and Q4 have their own intro (K, J; M(a ; 1 ; b)). The statement's base (→AB, →AD, →AE) is a math line.
- Every pick's cards are `k_ok`, `k_w1`, `k_w2` (the play test runs `checkBoards` with `namedSlips`).
- Similar questions: a cube MNPQRSTU and a pavé 2 × 1 × 1 IJKLMNPQ. In the pavé twist of 4, k is known as 2 (a length ratio is not a number of a non-unit base).
- Help examples and pictures use their own pavé 3 × 2 × 4 RSTUVWXY, never the cube.
- 17 own mistakes `ev1_*`, plus the pack's `mut.sp_mid_half` and `mut.sp_order`.
- Built 2026-12-17: stages 1 to 4, «Ready»; play test 24/24; tutor notes in `src/ai/packs/notes.ts`. Not yet on the simulator (stage 5).

## Open questions

## Review

`reviewed: false`. Derja for the teacher to read first: «نحكمو على» (judge a vrai/faux), «نبرهنو», «ما تتزادوش», «يخرج من le plan», «الضعف», «كيما», «وحدة بعد وحدة», «المتوازيين», «الملوّن» (a shaded polygon), «تحبس», «لورا / لقدّام», «في النصّ», «هوما» as a copula, «عكس بعضهم», «نلوّجو على», «مضروب في عدد», «يمشي مع القاعدتين», «نكبّرو / نصغّرو», «نخسرو», «خاطر», «هوني», «كيف كيف», «تزيد بالطلوع»; the title «تمرين: vrai ou faux في un cube». The help's pavé repère is named (R, →i, →j, →k): J and K are also points of question 3, the teacher may prefer other letters.

