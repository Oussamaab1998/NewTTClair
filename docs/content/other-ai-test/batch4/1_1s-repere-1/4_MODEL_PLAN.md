# 4. The finished plan doc of 1s-repere-3, the model for yours

Several repo files merged into one upload. Each starts with a line
«===== FILE: <repo path> =====».

===== FILE: docs/exercises/1S-REPERE-3.md =====
# 1s-repere-3

- Chapter: `1s.activites-dans-un-repere` (Activités dans un repère, year 1s)
- Subject: analysis (geometry in a repère on the board: `curve_draw`, `repere_values` with G1 claims)
- Source: our own exercise, `docs/exercises/1s/CH06_ACTIVITES_REPERE.md` «Exercice 3»
- Pilot of pack V, slice V2 «Dans un repère» (`docs/content/PACK_V_PLAN.md`; owner's answer 2026-12-14: mockup A, every default)
- Generator: `side-session-notes/<coordinator>/pack-v2/repere3/` (q.py, mis.py, gen_ex.py, gen_trips.py, gen_help.py, help_*.py; `./run.sh <stage>`)
- Stage: 3 passes (`--fast`); waiting for stage 4 (register, play test, tutor notes in `notes.ts`)

## Stage 0: the plan

Owner's answer: 2026-12-14, «A, keep defaults» for pack V (D128 note). Parallel batch: the pieces this plan needs are the V2 pieces built in this session; nothing else new.

The exercise, as printed:

> Le plan est muni d'un repère orthonormé (O, I, J). On considère les points A(−2 ; 1), B(2 ; 3) et C(4 ; −1).
> 1. Placer les points A, B et C.
> 2. Calculer les composantes des vecteurs →AB, →BC et →AC.
> 3. Calculer les distances AB, BC et AC.
> 4. Montrer que le triangle ABC est rectangle et isocèle en B.
> 5. Soit K le milieu de [AC]. Calculer les coordonnées de K.
> 6. a) Déterminer les coordonnées du point D tel que →AD = →BC.
>    b) Vérifier que K est le milieu de [BD]. En déduire que ABCD est un carré.

The figure (one position: a repère): O(0 ; 0), A(−2 ; 1), B(2 ; 3), C(4 ; −1), K = A*C, D = A + →BC.
Every value is the engine's (`repValue` in `src/engine/repere.ts`), checked when each graph is built:
→AB(4 ; 2), →BC(2 ; −4), →AC(6 ; −2); AB = BC = 2√5, AC = 2√10; AB² + BC² = AC² = 40; K(1 ; 0); D(0 ; −3);
the midpoint of [BD] is (1 ; 0). Claims checked by G1: «ABC rectangle isocèle en B», «ABCD parallélogramme», «ABCD carré».

| q | Template | Steps (plan cards) | He writes | Reason |
|---|---|---|---|---|
| 1 | curve_draw | look (pick), place1, conclude (pick) | taps A, B, C on the grid | — |
| 2 | repere_values | idea (pick: arrival minus start), coords, coords2, coords3, conclude | →AB = (2 − (−2) ; 3 − 1) = (4 ; 2) (column key), →BC, →AC | pick |
| 3 | repere_values | idea (pick: the formula), coords, coords2, coords3, conclude | AB = √(4² + 2²) = √20 = 2√5; BC; AC = 2√10 | pick |
| 4 | repere_values + claim | idea (pick: compare AC² with AB² + BC²), coords, coords2, claim, conclude | AB² + BC² = 20 + 20 = 40; AC² = 40; «ABC rectangle isocèle en B» | gl.pythagore-reciproque |
| 5 | repere_values | idea (pick: the mean), coords, conclude | K((−2 + 4)/2 ; (1 + (−1))/2) = (1 ; 0) | pick |
| 6a | repere_values (`unknown: D`) | idea (pick), coords, conclude | →AD = (x + 2 ; y − 1) = (2 ; −4), x + 2 = 2, …, D(0 ; −3) | pick |
| 6b | repere_values (`nameless`, `given`) + claims | idea (pick), coords, claim, claim2, conclude | ((2 + 0)/2 ; (3 + (−3))/2) = (1 ; 0); «ABCD parallélogramme»; «ABCD carré» | gl.parallelogramme-diagonales, gl.losange, gl.carre |

Own slips (`1s-repere-3.misconceptions.json`): rp3_signe_place, rp3_somme_coordonnees, rp3_sans_carres, rp3_pythagore_cote,
rp3_pythagore_longueurs, rp3_angle_droit_sommet, rp3_milieu_difference, rp3_point_vecteur, rp3_mauvaise_diagonale,
rp3_rectangle_carre, rp3_ordre_sommets; with the shared `mut.rep_*` slips of V2 (order, swap, midpoint without halving, distance without root).

## Decisions

- One figure per question (a part `figure`), not an exercise figure: question 1 has none (its own grid board), questions 2 to 4 draw A, B, C; 5 hides K, 6a hides D (the point he looks for), 6b draws the square. An arrow of his line to a point the figure hides is left out (`withArrows`).
- Question 4 is one claim, «ABC rectangle isocèle en B» (a plan has 5 cards at most); question 6b goes parallélogramme → carré, the losange step in the claim's hints and the reason cards (gl.losange, gl.carre).
- 6b's midpoint has no name he can write (`nameless`): any start counts, but a bare «(1 ; 0)» is not work (`given`).
- Every derja sentence and card is `reviewed: false`.

## Open questions

None for the owner. Unsure words are listed in the pack V2 report (`pack-v2/NOTE.md`).

## Tutor notes (for `TUTOR_NOTES['1s-repere-3']` at stage 4, English, hybridOnly)

- rp3Q1: Abscissa first, on the horizontal axis; a minus sign means left or down. Picture: the grid with one point placed by its two steps from O.
- rp3Q2: Components are arrival minus start, x with x and y with y; negative numbers in parentheses. The common mistake is start minus arrival (the opposite vector). Picture: GeometryCanvas `grid` with the vector and its staircase «+3 →, +2 ↑».
- rp3Q3: In an orthonormal repère the distance is the root of the sum of the squared components (Pythagoras on the staircase); simplify √20 = 2√5. Picture: the staircase as a right triangle.
- rp3Q4: Compare the square of the longest side with the sum of the two others (réciproque de Pythagore); AB = BC gives isosceles, the right angle is at B, opposite AC. Picture: a right isosceles triangle on the grid with its two equal staircases.
- rp3Q5: The midpoint is the mean of the coordinates; forgetting to divide by two is the classic slip. Picture: a segment on the grid with its midpoint.
- rp3Q6a: Name D(x ; y), write →AD in x and y, equal the components to →BC's, solve two small equations. Picture: →BC and the same arrow started at A.
- rp3Q6b: The diagonals have the same midpoint K: parallelogram; AB = BC (question 3): losange; the right angle at B (question 4): carré. Picture: the square on the grid with its diagonals.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.

