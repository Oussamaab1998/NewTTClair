# 4. The finished plan doc of 1s-ang-3, the model for yours

Several repo files merged into one upload. Each starts with a line
«===== FILE: <repo path> =====».

===== FILE: docs/exercises/1S-ANG-3.md =====
# 1s-ang-3

- Chapter: `1s.angles` (Angles, year 1s)
- Subject: analysis (plane geometry: a circle, inscribed angles, parallels)
- Source: our own exercise, «Exercice 3 — Cercle, angles inscrits et losange» of `docs/exercises/1s/CH01_ANGLES.md` (values checked by `check_ch01.py`: 2608 checks passed on 2026-12-12)
- Model in the app: `1s-thales-2` (pack G1 pilot, same generator)
- Stage: registered (2026-12-12); stage 4 «Ready»: play test `src/hybrid/conductor/1s-ang-3.play.test.ts` (29 tests), `TUTOR_NOTES['1s-ang-3']` for all 17 parts. Every question built. Pack G1, second exercise («Faire une figure» and a circle, `docs/content/PACK_G_PLAN.md`).
- Generator (outside the repo): the shared notes folder, `g1-figure/ang3/` (`./run.sh <stage>`).

## Séries and devoirs

Not read again: the exercise text was written earlier with the chapter's bank (`CH01_ANGLES.md`). No text is copied.

## Stage 0: the plan

The exercise, as printed (our own): see `CH01_ANGLES.md`, Exercice 3 (a «Faire une figure», then 1.a to 5.d).

Built: every question (status `available`), 17 board parts. The «Bientôt» ones were built on the coordinator's request (2026-12-12).

A paper question that asks a claim and then values («Montrer… Calculer…») is two board parts with the same paper label and the paper's wording cut in two, because `geo_claims` puts its value cards before its claim cards: 1.a = `an3Q1a` (ABC rectangle en C) + `an3Q1a2` (BAC); 1.b = `an3Q1b` (OBC équilatéral) + `an3Q1b2` (BC, AOC); 5.d = `an3Q5d` (ACE équilatéral) + `an3Q5d2` (AE = AC = 4√3 by Pythagore, with `geo_values`, so `tpl.numbers` is not needed). 5.b keeps one part (two claims).

| Question | Plan cards | What he does | Engine |
|---|---|---|---|
| Figure | look, place1, conclude | picks «C on the circle»; taps the circle where the angle ABC is 60° (C above (AB)); picks the conclusion (the vertex of the angle is B) | `geo_place`: C is `polar(O, 4, 60°)`, hidden; judged within 7.5° on (C) (`C[CO]60°`) |
| 2.b | idea, claim, conclude | picks «two perpendiculars to (AC)»; writes (OI) ∥ (BC); picks the conclusion | `geo_claims` (OI) // (BC); slip (OI) ⟂ (BC); `gl.deux-perpendiculaires` bound (O, I, B, C, A, C) |
| 2.c | idea, compute, conclude | picks «corresponding angles»; writes ∠AOI = ∠ABC = 60; picks the conclusion | `geo_values` ang(AOI) → 60; slips 120, 30; `gl.correspondants` bound (A, O, I, B, C) |
| 4.a | idea, compute, claim, conclude | picks «inscribed = half the central angle»; writes ∠ABD = ∠AOD/2 = 30; writes [BD) bissectrice de ABC^; picks the conclusion | `geo_claims` value ang(ABD) → 30 (slip 60), claim «[BD) bissectrice de ABC^»; `gl.angle-inscrit` (A, D, B, O) and `gl.bissectrice-reciproque` (A, B, C, D) bound |
| 1.a | idea, claim, conclude | picks «a side is a diameter»; writes ABC rectangle en C | `geo_claims`; slip «rectangle en B»; `gl.cercle-diametre` (A, B, C, O) |
| 1.a (BAC) | idea, compute, conclude | picks the angle sum; writes ∠BAC = 180 − 90 − 60 = 30 | `geo_values` ang(BAC) → 30; slip 120; `gl.somme-angles` |
| 1.b | idea, claim, conclude | picks «isosceles with 60°»; writes OBC équilatéral | `geo_claims`; slip «OBC rectangle en O» |
| 1.b (BC, AOC) | idea, compute, compute2, conclude | writes BC = OB = 4; ∠AOC = 180 − 60 = 120 | `geo_values` BC → 4 (slip 8), ang(AOC) → 120 (slip 60); `gl.angles-supplementaires` |
| 2.a | idea, claim, conclude | picks «two points at equal distance»; writes (OI) médiatrice de [AC] | `geo_claims`; slip «médiatrice de [AB]»; `gl.mediatrice-deux-points` (A, C, O, I) |
| 3.a | idea, claim, claim2, conclude | writes OAD équilatéral, OCD équilatéral | `geo_claims`; slip «OAD rectangle en O» |
| 3.b | idea, claim, conclude | writes OADC losange | `geo_claims`; slip «OADC carré» |
| 4.b | idea, compute, compute2, conclude | writes ∠ACD = ∠ABD = 30; ∠OCA = (180 − 120)/2 = 30; picks «60 − 30 = 30, the same» | `geo_values` ang(ACD) → 30 (slip 60), ang(OCA) → 30 (slip 60); `gl.inscrits-meme-arc` (A, D, B, C) |
| 5.a | idea, claim, claim2, conclude | writes DA = DO, DC = DO | `geo_claims` (equal lengths; «A ∈ (C')» cannot be typed: the claim reader takes circle names of letters only); slip DA = DB |
| 5.b | idea, claim, claim2, conclude | writes OAE rectangle en A, (AE) ⟂ (AB) | `geo_claims`; slip «rectangle en E»; `gl.cercle-diametre` (O, E, A, D) |
| 5.c | idea, compute, conclude | writes ∠AEC = 120/2 = 60 | `geo_values` ang(AEC) → 60; slip 120 |
| 5.d | idea, claim, conclude | writes ACE équilatéral | `geo_claims`; slip «ACE rectangle en A» |
| 5.d (Pythagore) | idea, compute, compute2, conclude | writes AE = √(64 − 16) = √48, AC the same | `geo_values` AE, AC → 4√3 (goal √48); slip √80; `gl.pythagore` twice |

The figure: O(0, 0), A(−4, 0), B(4, 0), C = polar(O, 4, 60°), I = A*C, D = polar(O, 4, 120°) (on [OI), checked by the engine). One `GeometryCanvas` pinned above the board with the circle (C), the right angle at C, the four equal radii (ticks) and the 60° arc at B. The «Faire une figure» question has its own figure (circle and diameter only), so the pinned strip does not show C before he places it. The question 5 parts have their own figure with E = polar(O, 8, 120°) (so DE = DO) and the circle (C') of centre D.

## Decisions

- New skills in `src/content/skillMap.json`: `geometric-construction`, `angles-and-parallels`, `inscribed-angles` (year 1s).
- The placement accepts C above (AB) only (the paper's figure); the mirror point is judged «off». The hint says «C est au-dessus de (AB)».
- Help pictures are read-only `GeometryCanvas` figures with their own letters and numbers: the circle of centre K with EFG = 25°, two perpendiculars to (EF), corresponding angles (no label), the central angle 100° and the inscribed angle 50°.

- New slips (own misconceptions file, all line slips `mut.`): an3_angle_droit_sommet, an3_somme_oubli, an3_equilateral_rectangle, an3_supplementaire_oubli, an3_diametre_rayon, an3_mediatrice_segment, an3_losange_carre, an3_isocele_base, an3_centre_cercle, an3_hypotenuse_somme.
- Help of the new parts (help_b in the generator): a circle of centre K with the diameter [EF]; a right triangle with 40°; an isosceles triangle with 60° at K; supplementary angles 50° and 130°; a médiatrice by M and N; a rhombus EFGH of side 5; inscribed angles of 50° on one arc; an isosceles triangle with 100° at K; a point at a radius from K; a right triangle 5, 12, 13.

## Open questions (owner; defaults taken)

1. A paper question split in two board parts (1.a, 1.b, 5.d) because `geo_claims` cannot put a claim before a value. Default: keep the split; a claim-then-value order in `geo_claims` (g1-claims) would join them later.

## Tutor notes

Written in `src/ai/packs/notes.ts` (`TUTOR_NOTES['1s-ang-3']`) at stage 4, all 17 parts:

- an3Q0: «Faire une figure» on the GeometryCanvas: he taps the circle; the point snaps every 15°. ABC = 60° means OBC is equilateral, so BC = the radius and C sits above (AB), nearer B. The help picture is the circle of centre K with EFG = 25°. Main slip: reading the angle at O instead of B.
- an3Q2b: two lines perpendicular to (AC) (the médiatrice from 2.a, the right angle at C from 1.a). The help picture shows two perpendiculars to (EF) with arrows. Slip: «(OI) ⟂ (BC)».
- an3Q2c: the corresponding angles AOI and ABC on the parallels (OI) and (BC) with the secant (AB). The help picture has two equal arcs. Slips: 120° (the neighbouring angle AOC), 30° (halving with no inscribed angle).
- an3Q1a: ABC inscribed in (C) with the diameter [AB], so right-angled at C. The help picture is the circle of centre K with the diameter [EF] and G on it. Slip: the right angle at B.
- an3Q1a2: the angle sum, BAC = 180 − 90 − 60 = 30. The help picture is a right triangle with 40°. Slip: 120 (the right angle left out).
- an3Q1b: OB = OC (radii) and OBC = 60°, so equilateral. The help picture is an isosceles triangle with 60° at K. Slip: «rectangle en O».
- an3Q1b2: BC = OB = 4; AOC = 180 − 60 = 120 (A, O, B aligned). The help picture shows 50° and 130° on a line. Slips: BC = 8, AOC = 60.
- an3Q2a: O and I both at equal distance from A and C, so (OI) is the médiatrice of [AC]. The help picture is M and N on the médiatrice of [EF]. Slip: [AB].
- an3Q3a: OA = OD, AOD = 60°; OC = OD, DOC = 120 − 60 = 60°: both equilateral. The help picture is the isosceles triangle with 60°.
- an3Q3b: OA = AD = DC = CO, so a rhombus, not a square. The help picture is the rhombus EFGH. Slip: «carré».
- an3Q4b: ACD = ABD = 30 (same arc); OCA = (180 − 120)/2 = 30 and OCD − OCA = 30. The help pictures are two inscribed angles of 50° on one arc, and an isosceles triangle with 100° at K. Slips: 60 for either.
- an3Q5a: DA = DO and DC = DO (from 3.a), so A and C are on (C'). The help picture is a point at a radius from K. Slip: the distance from O.
- an3Q5b: [OE] is a diameter of (C'), so OAE is right-angled at A, and (AO) = (AB). The help picture is the circle with the diameter [EF]. Slip: the right angle at E.
- an3Q5c: AEC = ADC/2 = 60 (ADC = AOC = 120 in the rhombus). The help picture shows 100° at the centre and 50° inscribed. Slip: 120.
- an3Q5d: EA = EC (E on the médiatrice) and AEC = 60°, so ACE is equilateral. Slip: «rectangle en A».
- an3Q5d2: AE = √(64 − 16) = √48 = 4√3, and AC the same. The help picture is a right triangle 5, 12, 13. Slip: √80 (adding the squares).
- an3Q4a: the inscribed angle ABD is half the central angle AOD (60°), so 30°; the same for DBC, so [BD) is the bisector. The help picture shows 100° at the centre and 50° inscribed. Slip: ABD = 60°.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.

