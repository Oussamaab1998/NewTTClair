# 1s-thales-2

- Chapter: `1s.theoreme-de-thales-et-sa-reciproque` (Théorème de Thalès et sa réciproque, year 1s)
- Subject: analysis (plane geometry: Pythagore, Thalès, the converse)
- Source: our own exercise, «Exercice 2 — Deux poteaux et deux câbles» of `docs/exercises/1s/CH02_THALES.md` (values checked by `check_ch02.py`: 645 checks passed on 2026-12-12)
- Model in the app: `1s-num2-3` (the pack G0 pilot: picks, lines, a 1ère exercise)
- Stage: registered by the coordinator (2026-12-12); stage 4 «Ready» (2026-12-12): play test 17 tests, tutor notes, all 9 questions built. Pack G1 pilot (`docs/content/PACK_G_PLAN.md`, mockup A «Figure épinglée»), built under the owner's pack G order.
- Generator (outside the repo): the shared notes folder, `g1-figure/thales2/` (`./run.sh <stage>`).

## Séries and devoirs

Not read again for this pilot: the exercise text was written earlier with the chapter's bank (`docs/exercises/1s/CH02_THALES.md`). Its shapes (two poles and crossing cables, Pythagore then Thalès then the converse) are the usual 1ère devoir shapes; no text is copied.

## Stage 0: the plan

The exercise, as printed (our own): see `CH02_THALES.md`, Exercice 2. Questions 1.a to 4.b.

Built: all nine questions, 1.a to 4.b (status `available`). The five that were `soon` (1.a, 2.b, 3.a, 3.c, 4.b) were built on the coordinator's request (2026-12-12): the owner plays pilots late, so a pilot with 4 of 9 questions would wait for nothing.

| Question | Plan cards | What he does | Engine |
|---|---|---|---|
| 1.b | idea, compute, approx, compute2, conclude | picks Pythagore in BAD; writes BD = √(AB² + AD²) = √117; writes 10,82; writes AC = √90; picks the conclusion (exact values and BD ≈) | `geo_values` BD → 3√13 (goal √117, rounded 10,82), AC → 3√10 (goal √90); slips AB + AD, √45, AD + DC, √72; `gl.pythagore` bound twice |
| 2.a | idea, compute, compute2, conclude | picks Thalès with O in the middle; writes OD/OB = DC/AB = 3/6 = 1/2; writes OC/OA the same; picks the conclusion | `geo_values` OD/OB and OC/OA → 1/2, both `given` (the goal alone finishes nothing); slips AB/DC, OD/BD, OC/AC; `gl.thales` bound (O, D, B, C, A) |
| 3.b | idea, compute, compute2, compute3, conclude | picks the ratios from D in DAB; writes DH = DA/3 = 3, OH = AB/3 = 2, AH = AD − DH = 6; picks the conclusion | `geo_values` DH → 3, OH → 2, AH → 6; slips 2·AD/3, AB/2, AD + DH; `gl.thales` bound (D, H, A, O, B) |
| 1.a | idea, claim, conclude | picks «both perpendicular to (AD)»; writes (AB) ∥ (DC); picks the conclusion | `geo_claims` (AB) // (DC); slip (AB) ⟂ (DC); `gl.deux-perpendiculaires` bound (A, B, D, C, A, D) |
| 2.b | idea, compute, compute2, compute3, conclude | picks BD = 3 OD; writes OD = BD/3 = √13, OB = 2 OD = 2√13, OC = AC/3 = √10; picks the conclusion (the four lengths, exact and ≈; OA = 2√10 there) | `geo_values` OD → √13, OB → 2√13, OC → √10; slips BD/2, BD/3 for OB, AC/2 |
| 3.a | idea, claim, conclude | picks «both perpendicular to (AD)»; writes (OH) ∥ (AB); picks the conclusion | `geo_claims` (OH) // (AB); slip (OH) ⟂ (AB); `gl.deux-perpendiculaires` bound (O, H, A, B, A, D) |
| 3.c | idea, compute, conclude | picks Thalès in ADC from A; writes OH = 2/3 × DC = 2; picks «the same OH as 3.b» | `geo_values` OH → 2; slip DC/3; `gl.thales` bound (A, H, D, O, C) |
| 4.a | idea, compute, claim, conclude | picks the converse in BAD; writes BQ/BA = (6 − 4)/6 = 1/3; writes (PQ) ∥ (AD); picks the conclusion | `geo_claims` value BQ/BA → 1/3, claim (PQ) // (AD); slips AQ/AB, (PQ) // (DC); `gl.thales-reciproque` bound (B, Q, A, P, D) |
| 4.b | idea, compute, compute2, conclude | picks «AQPK is a rectangle, PK = AQ»; writes PK = AQ = 4, PQ = AD/3 = 3; picks the conclusion (4 m above the ground, 3 m from the pole) | `geo_values` PK → 4, PQ → 3; slips BQ, 2·AD/3; `gl.thales` bound (B, Q, A, P, D) |

Every value above is checked by the template when the graph is built (`src/method/templatesGeo.ts`: the value is the same in every position of the figure, each goal is that value, each slip is wrong, each bound reason's conditions hold on the figure). Nothing is typed as a fact outside the engine.

The figure: one `GeometryCanvas` (mockup A) pinned folded above the board, the points A(0, 0), D(9, 0), B(0, 6), C(9, 3), O = (BD) ∩ (CA), H = the foot of O on (AD); 4.a has its own figure with P (at 1/3 of [BD]) and Q (AQ = 4); 4.b adds K, the foot of P on (AD) (a figure point built from the others), with the rectangle AQPK and the dashed height PK. Right-angle marks at A, D, H; the lengths 6 m, 3 m, 9 m written by the segments. A tap on a point writes its letter on the line.

New for the app, all part of pack G1 (owner's order): `engine.geo2d` + `comp.GeometryCanvas` (this session), `tpl.geo_values` / `tpl.geo_claims` (g1-claims). One small shared edit: `src/lesson/math/latexSubset.ts` now draws `\parallel`, `\perp`, `\angle`, `\circ` (∥ ⊥ ∠ °), needed by every figure exercise.

- The owner's answer: the pack G order (pilot named in `docs/content/PACK_G_PLAN.md`).

## Decisions

- 1.b: AC has no rounded card (a plan has 5 cards at most: idea, BD, BD ≈, AC, conclusion). AC ≈ 9,49 is in the model copy; the conclusion card writes AC = 3√10.
- 2.a: both ratios are `given` (a «Montrer que»): «OD/OB = 1/2» alone is a copy of the question.
- 3.b uses OD = BD/3 from 2.b; the map carries it. 3.c's map carries OH = 2 from 3.b; 4.b's carries (PQ) ∥ (AD) from 4.a.
- 2.b: three value steps (OD, OB, OC), the template's maximum; OA = 2√10 is in the conclusion card only.
- New slips: `th2_parallele_perpendiculaire`, `th2_une_perpendiculaire`, `th2_hauteur_bq` (own misconceptions file).
- Help of the new questions (help_c in the generator): two perpendiculars to (EF); a crossing at I with FG = 21 cut 7 + 14; a triangle at the ratio 5/8 with a side 16; a rectangle EQNK of height 5.
- New skills in `src/content/skillMap.json`: `pythagore-theorem`, `parallel-lines`, `thales-theorem` (year 1s).
- Help pictures are read-only `GeometryCanvas` figures with their own letters and numbers (E, F, G, K, I; the ratio 3/7): a right triangle, the crossing, a triangle with a parallel, a triangle with a dashed (MN).
- The warm-up topics are «triangle rectangle», «droites parallèles», «rapports», «valeur approchée» («Pythagore» and «Thalès» are refused as topics by the check).

## Open questions (owner; defaults taken)

None left (the five `soon` questions are built).

## Tutor notes

For `src/ai/packs/notes.ts` (`TUTOR_NOTES['1s-thales-2']`), written in `src/ai/packs/notes.ts` at stage 4 (2026-12-12), all nine questions, each naming its read-only GeometryCanvas model:

- th2Q1b: Pythagore twice. The figure strip (GeometryCanvas, folded) shows the right-angle marks at A and D; open it and tap B and D to write BD. The help picture is the right triangle EFG (legs 7 and 5). Typical slips: adding the lengths (AB + AD = 15), the wrong hypotenuse (√45). Insist on the exact value before ≈.
- th2Q2a: Thalès with O between B and D (the crossing). The help picture is the crossing at I with the ratio 3/7. The ratio comes from the poles DC/AB; the slip AB/DC gives 2, and OD/BD gives 1/3.
- th2Q3b: Thalès in the triangle DAB from the vertex D, with DO/DB = 1/3 known from 2.b. The help picture is the triangle EFG with (MN) ∥ (FG). AH = AD − DH (H is on [AD]); the slip adds them.
- th2Q1a, th2Q3a: two perpendiculars to (AD) are parallel; the help picture stands two segments on (EF). Slip: «perpendicular to each other»; one perpendicular alone is not enough.
- th2Q2b: BD = OB + OD = 3 OD. The help picture is a crossing with FG = 21 cut 7 + 14. Slip: BD/2.
- th2Q3c: Thalès in ADC from A, AO/AC = 2/3, OH = 2 again. Slip: the ratio from C (DC/3).
- th2Q4b: K the foot of P; AQPK is a rectangle so PK = AQ = 4; PQ = AD/3 = 3. Slip: PK = BQ (measured from the top).
- th2Q4a: the converse in BAD from B. BQ = BA − AQ = 2, BQ/BA = 1/3 = BP/BD, same order, so (PQ) ∥ (AD). The figure of 4.a adds P, Q and a dashed (PQ). Using Thalès itself is the main mistake.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
