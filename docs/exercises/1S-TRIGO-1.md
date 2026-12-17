# 1s-trigo-1

- Chapter: `1s.rapports-trigonometriques` (Rapports trigonométriques d'un angle aigu. Relations métriques dans un triangle rectangle, year 1s)
- Subject: analysis (plane geometry: the trigonometric ratios, the metric relations)
- Source: our own exercise, «Exercice 1» of `docs/exercises/1s/CH03_TRIGONOMETRIE_TRIANGLE_RECTANGLE.md`. Its corrigé here is our own; the values are the engine's.
- Model in the app: `2s-suar-2` (pack E2 pilot) for the play test; `1s-thales-2` (pack G1 pilot) for the figure, `geo_values` / `geo_claims` and the help.
- Stage: 4 «Ready» (2026-12-17): stages 1 to 3 green, registered, play test (34 tests), tutor notes. The pack F2 pilot (`docs/content/PACK_E2F2_PLAN.md`, sections (h), (i), (j)); stage 0 approved there.
- Generator (outside the repo): the shared notes folder, `trigo1/` (`./run.sh <stage>`; `gen_ex.py`, `mis.py`, `gen_trips.py`, `gen_help.py`, `q1.py` to `q3.py`, `help_a.py` to `help_c.py`).

## Stage 0: the plan

The exercise, as printed (our own): ABC right-angled at A, AB = 9 cm, H the foot of the height from A, BH = 5,4 cm. Questions 1.a to 5.c; in 5, D is the point of [AC] with ABD = 30° (the paper gives cos 30° = √3/2 and tan 30° = √3/3).

The figure, `PointDef` list (as `TRIGO1` in `src/method/packF2.test.ts`): A(0, 0), B(9, 0), C(0, 12), H = the foot of A on (BC); for 5, W hidden (polar from B at 150°) and D = (BW) ∩ (AC). One `GeometryCanvas` pinned above the board: the triangle, [AH] dashed, right-angle marks at A and H, «9 cm», «5,4 cm»; part 2 adds [BD] thick and the arc ABD labelled «30°».

| Question | Template | Plan cards | What he does | Engine (values, slips) |
|---|---|---|---|---|
| 1.a | `geo_claims` | idea, claim, claim2, conclude | picks adjacent/hypotenuse; writes cos(ang(ABC)) = BH/AB, then = AB/BC; picks the conclusion | claims checked on the figure; slips AH/AB (`t1_oppose_adjacent`), BC/AB (`t1_rapport_inverse`); `gl.trig-cos-rectangle` bound {A:H, B:B, C:A} and {A:A, B:B, C:C} |
| 1.b | `geo_values` | idea, compute, compute2, conclude | BC = AB²/BH = 81/5,4 = 15; AC = √(225 − 81) = 12 | BC → 15, AC → 12; slips AB·BH, BC − AB, √306; `gl.relations-metriques`, `gl.pythagore` |
| 2.a | `geo_values` | idea, compute, compute2, conclude | HC = 15 − 5,4 = 9,6; AH = 9 × 12/15 = 7,2 | HC → 48/5 (goal 9,6), AH → 36/5 (goal 7,2); slips BC + BH, AB·BC/AC |
| 2.b | `geo_values` | idea, compute, compute2, conclude | AH² = 7,2² = 51,84; HB × HC = 5,4 × 9,6 = 51,84 | both → 1296/25 (goal 51,84); slips 2·AH, HB + HC |
| 3.a | `geo_values` | idea, compute, compute2, compute3, conclude | cos B = 9/15 = 0,6; sin B = 12/15 = 0,8; tan B = 12/9 = 4/3; picks cos² + sin² = 1 and sin/cos = tan | → 3/5, 4/5, 4/3; slips BC/AB, AC/BC, AB/BC, AB/AC; the three trig cards, `gl.trig-cos2-sin2`, `gl.trig-tan-quotient` |
| 3.b | `geo_values` | idea, approx, approx2, conclude | picks 2ndF cos in degree mode; writes 53,13 then 36,87 | ang(ABC), ang(ACB), both `roundOnly`, 2 places |
| 3.c | `geo_values` | idea, compute, compute2, conclude | sin(ang(ACB)) = cos(ang(ABC)) = 0,6; cos(ang(ACB)) = sin(ang(ABC)) = 0,8 | → 3/5, 4/5; slip the same function of B (`t1_meme_fonction`); `gl.angles-complementaires` |
| 4 | `geo_values` | idea, compute, compute2, conclude | picks the construction (0,75 = 3/4: a leg of 4, the right angle, a leg of 3); writes tan(ang(ACB)) = 9/12 = 0,75 and tan(ang(BAH)) = 5,4/7,2 = 0,75 | both → 3/4; slips AC/AB, AH/BH (`t1_tan_inverse`); `gl.trig-tan-rectangle` bound twice |
| 5.a | `geo_values` | idea, compute, approx, compute2, conclude | AD = 9 tan 30° = 3√3, then 5,20; BD = 9/cos 30° = 18/√3 = 6√3 | AD → 3√3 (rounded 5,20), BD → 6√3 (goal 18/√3); slips 9√3/2 (`t1_cos_pour_tan`), AB cos 30° (`t1_cos_produit`) |
| 5.b | `areas` | idea, compute, approx, conclude | aire(BDC) = ½ × (12 − 3√3) × 9 = 54 − 27√3/2, then 30,62 | → 54 − 27√3/2 (rounded 30,62); slip 54, the whole of ABC (`t1_aire_abc`) |
| 5.c | `geo_values` | idea, approx, conclude | writes 23,13 (53,13 − 30) | ang(DBC), `roundOnly` |

Every value above is checked when the graph is built (`src/method/templatesGeo.ts`): same value in every position of the figure, each goal is that value, each slip wrong, each bound reason true on the figure. The play test measures every number again on the exercise's own figures.

Similar questions (same structure, then a twist), on our own figures: E(0, 0), F(20, 0), G(0, 15) with the foot K (1 to 2, 4 twist); E, F(15, 0), G(0, 8) (3, 4); F(24, 0), G(0, 7) (3.b, 3.c twists); 60° and 45° versions of the point D for 5 (F(6, 0), G(0, 12) and F(5, 0), G(0, 9)).

## Decisions

- 5.a: BD has no rounded card (a plan holds 5 cards at most: idea, AD, AD ≈, BD, conclusion). BD ≈ 10,39 is in the conclusion card.
- 3.b and 5.c: the pad has no cos⁻¹ key, so the angles are `roundOnly` cards: he writes the bare rounded value (53,13, 36,87, 23,13). A line like «ang(ACB) = 90 − 53,13 = 36,87» does not read on a `roundOnly` card; only the bare number is accepted. No key was added.
- 4: the construction itself is the idea pick (the board does not draw); the two lines find the angles of the figure with tangent 0,75.
- `section` is left out of the JSON (the tool wrote none).
- Math in the content uses `\angle ABC` and `\text{aire}(BDC)`: the renderer subset has no `\widehat`, `\overset` or `\mathcal`.
- Headers say «le carré», «le produit», «ce qu'on a trouvé avant» instead of AH², HB × HC, «1.a» (headers hold no digit and no math).
- 23 misconceptions in the exercise's own file: 15 line slips (named `mut.<id>`) and 8 card-only.
- Help (45 ladders) on our own numbers, never the paper's nor the similars': KLM with height KN (30, 40, 50; LN 18, NM 32, KN 24) for 1 and 2; KLM 5-12-13 for 3 and the lines of 4; a tangent 2/5 (IJK) for the construction of 4; a 60° triangle KL = 4, a triangle LPM inside KLM (KM = 10, KP = 2√3), a 45° split for 5. Glossary: hypoténuse, côté adjacent, pied de la hauteur, à 0,01 près, équerre, en déduire.

## Open questions

None for this build. Two shared-code notes are in the report to the coordinator (the renderer subset and the step-level slips in `checkBoards`).

## Tutor notes

Written in `src/ai/packs/notes.ts` (`TUTOR_NOTES['1s-trigo-1']`), one entry per question, all `hybridOnly`, each naming its read-only `GeometryCanvas` model with its own letters (K L M, I J K, never A B C H D).

## Tests

- `src/hybrid/conductor/1s-trigo-1.play.test.ts` (34 tests): the paper's numbers and every exact form (3√3, 6√3, 18/√3, 54 − 27√3/2, 36 − 18√3, 5√2) measured by `engine.geoClaims`; the conclusion cards' rounded values against the engine; `checkBoards(raw, SOLUTIONS, ['k_ok','k_w1','k_w2'], { namedSlips: true })` on all 11 questions; and a test per question with step slips that writes each step-level `knownWrong` (claim or value) on its step and expects it named under `mut.<id>`.
- `npm run check:exercise -- 1s-trigo-1`.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
