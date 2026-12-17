# Packs E2 and F2: sequences and trigonometry, the cases packs E and F left (D128)

Written 2026-12-17 by the E2/F2 side session of the coordinator. **Status: the owner approved the plan with every default on 2026-12-17 («OK, all defaults»): building.** The mockup is `docs/content/mockups/pack-e2f2-mockups.html`.

Sources:
- the gap map refreshed today (`docs/content/b1/GAPS.json`) and the rows of `2s-tome2.json`, `1s-geometrie.json`, `3s-analyse-b.json`, `3s-geometrie-plan.json`, `3s-espace.json` (every row whose note names what is missing);
- the slots in `docs/exercises/index/*.json` and the registered list in `src/app/exercises.ts`;
- the exercise files (`docs/exercises/1s/CH03_TRIGONOMETRIE_TRIANGLE_RECTANGLE.md`, `2sc/T2_CH01`, `T2_CH05`, `3s/3s-geometrie-plan/`, `3se/T2_CH03`);
- the code of packs E and F (`src/engine/sequences.ts`, `src/method/sequenceTerms.ts`, `templatesSequence.ts`, `src/engine/trig.ts`, `templatesTrig.ts`, `trigLine.ts`, `src/components/trig/`), of G1 (`src/engine/geoClaims.ts`, `src/method/geoLine.ts`) and of V4 (`src/engine/scalarProduct.ts`, `src/method/psLine.ts`);
- two Tunisian sheets on devoir.tn, read for notation only (a 1ère course sheet on cosinus/sinus/tangente, a 2ème Sciences série on sequences). Nothing is copied.

## In short

- **Seven empty slots** wait on these two packs: 2ème suites arithmétiques, suites géométriques, trigonométrie; 1ère rapports trigonométriques; 3ème M and SE suites réelles; 3ème ST équations trigonométriques (it has one exercise, needs a second). The 3ème ST and SI suites réelles slots gain their second exercise too.
- **E2 and F2 can take all seven to 2 exercises**, with exercises already written in the bank (section (e)). 4ème SE intégrales is **not** filled by this pack: its exercise 4sab-int-3 also waits on the integral lines.
- **Size: about 5.5 points for E2, 5 for F2** (F2.6, the finer circle, is parked by default: it fills no empty slot).
- **One check is already done:** the scalar-product lines (pack V4) play 2s-trig-2 question 1 and 2s-trig-3 question 5a today (Al-Kashi with cos(2π/3), cos(π/3)), tested on 2026-12-17. Those two rows are re-tagged at the flip. Questions that name an angle of the figure (cos ABC^ by Al-Kashi, the law of sines) do not play yet: F2.4.
- **Pilots:** `2s-suar-2` (E2) and `1s-trigo-1` (F2), as the coordinator suggested.

## (a) What the student writes

How the sheets write it (devoir.tn, read 2026-12-17): the 1ère course writes the angle with a hat, «cos AFJ^ = AF/FJ = 6/7», a degree value with the sign, «cos 35° ≈ 0,82», and the angle found «à la calculatrice», «AFJ^ ≈ 31°», with no arccos written; complementary angles as «sin 60° = cos 30°»; the identities in a letter x, «cos²x + sin²x = 1», «tan x = sin x / cos x». The 2ème série names sequences with capitals (Uₙ, Vₙ, Wₙ, Xₙ, Yₙ) and small letters (aₙ, bₙ, ℓₙ), writes sums both as «U₀ + U₁ + … + Uₙ» and with Σ over k, and asks for «a, b et c, dans cet ordre, trois termes consécutifs».

| Piece | What he writes | Rows |
|---|---|---|
| E2.1 letters | «a₂ = 800 + 12 = 812», «bₙ = 944 + 6n», «A₂₄ = 6 × 24² + 794 × 24 = 22 512»: the paper's letter, from a chip aₙ | 2s-suar-1 1b 1d (and the extends 1a 1c), 2s-suar-2 1a 1b 2a 3a 3b, 2s-suge-1 1c 1d, 3sab-stsi-s-1 A1 A2, 3sab-lsu-1 2b |
| E2.2 sums with k | «UₖUₖ₊₁ = ½(1/(2k+1) − 1/(2k+3))», a card «les termes s'éliminent», «Tₙ = ½(1 − 1/(2n+3))»; «Tₙ = Sₙ + 6(n+1)»; a sum stopping at n − 1 | 2s-suar-3 4b, 2s-suge-2 4b, 3sab-sui-2 4b (and 4s-aa-bac-se-2023c4 II2a II2b, checked at build) |
| E2.3 bounds in n | «0 < (2/3)ⁿ ≤ 1, donc 0 < Vₙ ≤ 1/2», «Sₙ = 3/2 − (1/2)(1/3)ⁿ < 3/2» | 2s-suge-3 2c 4, 2s-suar-3 4c, 3sab-sui-1 A2c, 3sab-stsi-s-2 4a 4b.ii |
| E2.4 three terms | «x − 1, 2x + 1, 5x − 3 en progression arithmétique ⇔ 2(2x + 1) = (x − 1) + (5x − 3)», then x; «b² = ac» for geometric | 2s-suar-1 2, 2s-suge-1 4b |
| E2.5 heredity with n | «uₙ₊₁ = uₙ + 2n + 3 = (n + 1)² + 2n + 3 = (n + 2)²»; «uₙ₊₁ = √(2 + 2cos(π/2ⁿ⁺¹)) = 2cos(π/2ⁿ⁺²)» | 3sab-sui-2 3b, 3sab-sui-3 3b 4a 4b (and 4sab-bac-si-sui 2b, checked at build) |
| E2.6 a parameter in a definition | «Vₙ₊₁ = Uₙ₊₁ + c = ½Uₙ + 3 + c = ½Vₙ + 3 + c/2» | 2s-suge-2 2a |
| F2.1 degrees on a figure | «cos ABC^ = AB/BC = 9/15 = 0,6», «ABC^ ≈ 53,13°», «AD = 9 × tan 30° = 3√3 ≈ 5,20», «ACB^ ≈ 90 − 53,13 = 36,87» | 1s-trigo-1/2/3 (16 rows), 2s-trig-2 2c, 3s-esp-ps-2 2b |
| F2.2 lower cards | picks a card «Dans un triangle rectangle, cos = adjacent / hypoténuse», «angles complémentaires», «sin² + cos² = 1» | 1s-trigo-1 3c, 1s-trigo-2 2a, 1s-trigo-3 A1 A2 6b |
| F2.3 identities and letters | «1 + tan²x = 1 + sin²x/cos²x = 1/cos²x» (x acute); «sin x = √(1 − 8/9) = 1/3» with cos x = 2√2/3; «2 + 2cos θ = 4cos²(θ/2)»; «8s⁴ − 8s² − s + 1 = 0» with s = sin(π/10) | 1s-trigo-3 A1 A2 A3 6a, 3sab-sui-3 3a, 3s-gp-tr-5 2c |
| F2.4 figure angles in Al-Kashi lines | «cos ABC^ = (AB² + BC² − AC²)/(2 × AB × BC) = 13/14», «BC / sin BAC^ = 140/√3», «𝒜 = ½ × AB × AC × sin BAC^ = 6√3» | 2s-trig-2 2a 3a 3c 5a, 2s-trig-3 5b |

## (b) How each piece is checked

**E2.1 Sequence letters.** The engine's list of names (`SEQUENCE_NAMES`, today u v w S I J K) gets a b c d A B T U V W. A sequence step declares the names it writes; only those letters are read as terms on that step, so «a(b + c)» stays a product everywhere else. The editor needs no change: a, b, c, d, A, B, T, U, V, W are already keys, and «a(n)» typed or inserted from the chip aₙ comes back as the same text «a(n)» (a test holds this). The chip shows the subscript (aₙ, Aₙ). Everything after is pack E: terms, natures, sums, far terms, all computed by the engine.

**E2.2 Sums with an index k.** The engine gets a sum of an expression of terms, `{"sum": "U(k)*U(k+1)", "from": 0, "to": "n"}` (or `"to": "n-1"`), its terms computed by adding. A step may declare `index: "k"`: his k is read as n, the chips are Uₖ, Uₖ₊₁. A telescoping question is three cards: the general term as an identity in k (a «free» or «terms» line), the cancellation as a pick card checked by the engine (the sum of the differences equals first minus last, at n = 0 … 12), and the closed form as a «terms» line checked against the engine's sum at n = 0 … 8. «Tₙ = Sₙ + 6(n + 1)» is a «terms» line between two sum sequences. No Σ key and no «+ … +» line (question 3).

**E2.3 Bounds on a sequence given in n.** Today a claim «pour tout n» reads uₙ as x on an interval, which only works for a recurrence. For a sequence given in n (and for a sum with a closed form that content gives, confirmed by the engine on n = 0 … 60), n is read as a real ≥ the start and the claim goes to the existing relation judge (fn_relation, as pack E's claims do). The build refuses a claim that fails for real n ≥ start or along whole n (the content then writes it another way). His lines in n («0 < (2/3)ⁿ ≤ 1») are judged the same way.

**E2.4 Three consecutive terms.** A new template `seq_three` (in `templatesSequence.ts`): three expressions in x (or numbers); the rule picked as a card (2b = a + c, or b² = ac), checked by the engine; the equation in x solved by the existing `fn_equiv`; the terms then written as value lines. Two new sequence cards (arithmetic, geometric), French + derja, `reviewed: false`.

**E2.5 A heredity with a recurrence in n, or an equality.** `seq_induction` accepts a recurrence that uses n and a claim «uₙ = expression in n». The init is a number line; the heredity is a «terms» line from uₙ₊₁ to the claim at n + 1, with `given` so that writing only «uₙ₊₁ = (n + 2)²» is «skipped» (his work must show the hypothesis used). The whole proof is checked at build: the claim holds along n = start … 60. Trig closed forms (3sab-sui-3) are the same lines with cos and sin of π/2ⁿ, compared as floats at n = 0 … 8.

**E2.6 A parameter in a definition.** `{"of": "x + c", "params": ["c"]}`: c is a real letter of the lines, sampled like pack B1's parameters; «Vₙ₊₁ = ½Vₙ + 3 + c/2» is an identity in x and c. Then «géométrique ⇔ 3 + c/2 = 0» is the existing row 2b.

**F2.1 Degrees in figure value lines.** On a figure step (G1 `geo_values`, angles already in degrees there), cos, sin and tan read their argument in degrees. **Reading rule:** an argument that contains π is in radians, any other number or angle name is in degrees; «°» may be typed or not (question 1). The angle from a ratio: «ABC^ ≈ 53,13» (the calculator) or «ABC^ = cos⁻¹(0,6) ≈ 53,13», checked as a rounded value to the precision the content asks (pack A's `line.rounded`), so «53,1» on a 0,01 question is named. Exact values (cos 30° = √3/2, tan 15° = 2 − √3) are checked by the trig engine (multiples of π/12 are known exactly). Named slips: the calculator in radians (cos 30 ≈ 0,154), the ratio upside down (BC/AB), opposite for adjacent (sin for cos), the rounding. The pad on a degree step shows sin, cos, tan, cos⁻¹, sin⁻¹, tan⁻¹ and °. To read cos⁻¹ the safe parser gets three functions, arccos, arcsin and arctan exists already (a disclosed shared change: additive, no other line changes).

**F2.2 Lower reason cards.** New rows in `src/content/reasons/lowerCards.json` (my rows only): cos, sin and tan in a right triangle (the right angle checked on the figure), complementary angles, sin² + cos² = 1, tan = sin/cos, the values of 30°, 45° and 60°, the law of sines, the area ½ab sin C. Each French + derja, `reviewed: false`. Al-Kashi already exists (`gl.al-kashi`).

**F2.3 Identities in a letter, the angle x, a constant s.** A new template `trig_identity` (in `templatesTrig.ts`, not in `fn_rewrite`): an identity in x or θ on an interval (]0°, 90°[ for 1ère, read in radians inside: an identity does not care), lines checked by sampling as `fn_rewrite` does, an optional reason card. `trig_exact` accepts the angle letter x (today refused because x is its variable) and an acute interval in degrees, and a named constant `constants: {"s": "sin(pi/10)"}` for 3s-gp-tr-5 2c.

**F2.4 Figure angles in scalar-product lines.** The V4 reader learns ang(ABC), ABC^ and ∠ABC (the geometric angle, in radians there, as cos(π/3) is) and an area token 𝒜(ABC). Then Al-Kashi for a cosine, the law of sines and the area with the sine are ordinary ps lines checked on the figure's positions.

**F2.5 Re-tags.** 2s-trig-2 1 and 2s-trig-3 5a play today (checked). 2s-trig-1 4d (2cos²x − cos x − 1 = (cos x − 1)(2cos x + 1), then cos x = 1 or cos x = −1/2) should play on `fn_rewrite` + `trig_solve` with «ou»: checked by a test at the start of F2, re-tagged if it plays.

**F2.6 Finer graduations on TrigCircle (parked by default).** Divisions 15 and 24 (30 and 48 graduations). 48 graduations are 18 px apart on a phone, too close for a finger, so a tap snaps to the nearest graduation and two arrows move the point one graduation each way, its measure written under the circle (mockup, part D). It fills no empty slot alone: 3s-gp-ao-5 also waits on lower reason cards and 3s-gp-tr-1 on two arc rows.

## (c) Slices and size

| Slice | Pieces | Size |
|---|---|---|
| E2-a | E2.1 letters, E2.4 three terms; pilot 2s-suar-2 to «Ready» | 1.5 |
| E2-b | E2.2 sums with k, E2.3 bounds in n, E2.6 parameter | 3 |
| E2-c | E2.5 heredity with n (3sab-sui-3 also needs F2.3) | 1 |
| F2-a | F2.1 degrees, F2.2 cards; pilot 1s-trigo-1 to «Ready» | 3 |
| F2-b | F2.3 identities and letters, F2.4 figure angles, F2.5 re-tags | 2 |
| F2-c | F2.6 finer circle | 1, parked |

Each slice: tests on the engine and the judges, the pilot played through `evaluateLine` and `checkBoards(raw, solutions, ['k_ok','k_w1','k_w2'], { namedSlips: true })`, lint, tsc, the app-wide content tests, `sourceHygiene` and `themeHygiene`. At the end: the rows flipped, `python3 -I tools/content/gaps.py --write`, `B1_CAPABILITIES.md` updated, sections (i) and (j) below written.

## (d) What stays out

- Sign tables with factors in sin x (3s-gp-tr-4 4a): a TableBuilder extension of its own.
- 2s-trig-2 4a (areas with an unknown length AD) and 5c (the two reals of [0, π] with a sine that is not a remarkable value): 2s-trig-2 stays partly «Bientôt».
- The Bac sequence rows that need more than these pieces: a constant α in a bound (4s-aa-bac-se-2026p4 B2, 4sab-bac-se-sui 2c), factorials (4sab-sui-3), the integral sequences (4sab-int-3, 4sab-int-4: pack D's bounds), SequenceExplorer (3sab-sui-1 B1c). So 3sab-sui-1 stays blocked by its cobweb question.
- 2s-suge-1 keeps two rows of other packs (2a.ii a factorisation in q, 5b a slope in a repère).

## (e) The exercises and the slots

| Slot | Today | After | Exercises (pieces) |
|---|---|---|---|
| 2ème suites arithmétiques | 0 | 2, 3rd ready | 2s-suar-2 (E2.1, pilot), 2s-suar-1 (E2.1, E2.4), 2s-suar-3 (E2.1, E2.2, E2.3) |
| 2ème suites géométriques | 0 | 2 | 2s-suge-2 (E2.2, E2.6), 2s-suge-3 (E2.3) |
| 3ème M and SE suites réelles | 0 | 2 each | 3sab-sui-2 (E2.2, E2.5), 3sab-sui-3 (E2.5, F2.3) |
| 3ème ST and SI suites réelles | 1 | 2, 3rd ready | 3sab-stsi-s-1 (E2.1), 3sab-stsi-s-2 (E2.3) |
| 1ère rapports trigonométriques | 0 | 2, 3rd ready | 1s-trigo-1 (F2.1, F2.2, pilot), 1s-trigo-2 (F2.1, F2.2), 1s-trigo-3 (F2.1, F2.2, F2.3) |
| 2ème trigonométrie | 0 | 2 | 2s-trig-3 (re-tag 5a, F2.4), 2s-trig-1 (F2.5 if 4d plays, else F2.3) |
| 3ème ST équations trigonométriques | 1 | 2 | 3s-gp-tr-5 (F2.3) |
| 4ème SE intégrales | n/a | unchanged | 4sab-int-3 also needs the integral lines |

«After» assumes the other AI writes the content and the coordinator verifies it, as for packs H and I.

## (f) The pilots

- **2s-suar-2** «Deux offres d'emploi»: two arithmetic sequences aₙ and bₙ from n = 1 (a₁ = 800, b₁ = 950), their terms, the general terms, a₂₆ = b₂₆ = 1100, the sums Aₙ and Bₙ. Only E2.1 is new; every other step is pack E's `seq_basic`. Built through `npm run new-exercise -- 2s-suar-2 --chapter … --subject analysis`, stages 1 to 4.
- **1s-trigo-1** «Cosinus, sinus, tangente et relations métriques»: questions 1b, 2a, 2b, 5b already play (G1); 1a, 3a, 3b, 3c, 4, 5a, 5c need F2.1 and F2.2. Question 4 (build an angle of tangent 0,75) is a plan card and a tan line, no drawing.

## (g) Questions for you

**Answered 2026-12-17 (owner «OK, all defaults»): every default below.**

Each has a default. «OK» keeps them all.

1. **Degrees.** Inside cos, sin, tan: an argument with π is radians, anything else is degrees, and «°» may be typed or left out (the readback shows it). *Default: yes.*
2. **The angle from the calculator.** «ABC^ ≈ 53,13» alone is accepted, as the books write it; «= cos⁻¹(0,6)» before it is accepted too; the rounding must be the one the question asks (a wrong rounding is named, not accepted). The pad shows cos⁻¹ (labelled «cos⁻¹», the books' «2ndF cos») on degree steps only. *Default: yes.*
3. **Sums.** No Σ key and no «+ … +» typed: he writes the term in k, picks the card «les termes s'éliminent deux à deux», then writes the result. *Default: yes.*
4. **Letters.** The sequence is written with the paper's letter (aₙ, Aₙ, Tₙ, capital Uₙ in 2ème), from a chip. *Default: yes.*
5. **Order.** E2 first, then F2, as the coordinator asked; 3sab-sui-3 waits for F2.3. *Default: yes.*
6. **Finer circle (π/15, π/24).** Parked: it fills no empty slot. The mockup (part D) is ready for later. *Default: park.*
7. **Two shared changes, disclosed:** the safe parser learns arccos and arcsin (additive), and the list of sequence names grows. *Default: yes.*

The new cards and every derja sentence are `reviewed: false` until the teacher reads them.

## (h) Build notes (2026-12-17)

Built, each piece with its tests (`src/method/packE2.test.ts`, `src/method/packF2.test.ts`):

- **E2.1 letters.** `SEQUENCE_NAMES` in `src/engine/sequences.ts` has a b c d A B T U V W too; the term readers of `templatesSequence.ts` use it. A step may list `names` (Uₙ on Vₙ's step). `sumGoals` and `generalGoals` are now given goals: a copied goal is «skipped», the step ends on the goal (before: on any formula in n).
- **E2.2 sums over k.** The engine reads `{"sum": "U(k)*U(k+1)", "from": 0, "to": "n"}` (and `"to": "n-1"`, also for a plain `{"sum": "u"}`). A «terms» line may be written in k (`index: "k"`, chips Uₖ Uₖ₊₁; `termTiles` in `src/lesson/worksheet/pieces.ts` learned ₖ). New template `seq_telescope` (cards `term`, `cancel` a pick, `closed`), the engine checks that the summand is g(k) − g(k + 1) and that the sum is g(first) − g(n + 1).
- **E2.3 bounds in n.** A claim on a sequence given in n reads n as a real ≥ the start («real» reading in `sequenceTerms.ts`), through `fn_relation`; a sum needs `closed`, confirmed on n ≤ 60; `card2` for a double claim. A claim false for some n is refused at build, a false line of his is named `ineq_false_somewhere`.
- **E2.4 three terms.** `seq_three` (cards `rule` a pick, `equation` by `fn_equiv`), the engine checks every solution gives three terms of the nature. Cards `sq.trois-termes-arithmetique`, `sq.trois-termes-geometrique`.
- **E2.5 heredity with n.** `seq_induction` takes `u(n)=E(n)` (the recurrence may use n), checked on n ≤ 60; heredity is a «terms» line to `goals` (the claim at n + 1), given. Trig closed forms play (3sab-sui-3).
- **E2.6 a parameter.** `{"of": "x+c", "base": "U", "params": ["c"]}` (letters c, m, p, k): the line reads c as a real letter; such a sequence has no numbers.
- **F2.1 degrees.** On a figure (`geo_values`, `areas`, `geo_claims`), cos, sin and tan read degrees unless the argument has π; tan⁻¹ and cos⁻¹ / sin⁻¹ (written arccos, cos⁻¹, cos^(-1)) give degrees. `roundOnly: true` on a value step: the rounded card alone («ABC^ ≈ 53,13»).
- **F2.2 cards.** `gl.trig-cos-rectangle`, `gl.trig-sin-rectangle`, `gl.trig-tan-rectangle`, `gl.angles-complementaires`, `gl.trig-cos2-sin2`, `gl.trig-tan-quotient`, `gl.loi-des-sinus`, `gl.aire-sinus` (with figures, checked on witness figures in `lowerGeometry.test.ts`), `al.trig-valeurs-remarquables` (no figure: a claim with no point name does not read).
- **F2.3.** `trig_identity` (x or θ, on an interval in radians or degrees, `reason: true`, `more`); `trig_exact` takes the letter x, bounds in degrees and `constants: {"s": "sin(pi/10)"}`.
- **F2.4.** The scalar-product reader takes ang(ABC), ABC^, ∠ABC (radians there) and aire(ABC), 𝒜(ABC).
- **F2.5.** 2s-trig-2 1 and 2s-trig-3 5a re-tagged. **2s-trig-1 4d does not play:** `trig_solve` reads one equation (no «ou», no product), so it stays missing.

Changed from the plan:
- **No new parser function.** cos⁻¹ and sin⁻¹ are read inside figure lines only, rewritten with tan⁻¹ (cos⁻¹ t = 2 tan⁻¹ √((1 − t)/(1 + t))), so the safe parser, the editor and the other judges are untouched. The pad has **no cos⁻¹ / sin⁻¹ key** yet (it would touch the shared editor and keys files that other sessions are editing); the calculator's angle is written as a rounded value, as the devoir.tn sheets do.
- **Named slips of the degree lines:** the content names them with `knownWrong` (the ratio upside down, the opposite side for the adjacent one, as in the tests). The «calculator in radians» slip is not named by the engine.
- **Degrees outside a figure** are not read: `trig_exact` stays in radians. So 1s-trigo-3 6a, 6b, 6c (tan 15°, sin 75° with no figure) stay missing; 3s-esp-ps-2 2b (an angle in a solid) too.

Shared files touched (additive, each a branch for these specs): `src/engine/sequences.ts`, `src/method/sequenceTerms.ts`, `src/method/templatesSequence.ts`, `src/engine/geoClaims.ts` (`inDegrees`, `inverseTrig` in `readGeoSide`), `src/method/geoLine.ts` (final forms read degrees), `src/method/templatesGeo.ts` (`roundOnly`), `src/engine/scalarProduct.ts`, `src/method/templatesPs.ts` (area name key), `src/method/templatesTrig.ts`, `src/lesson/worksheet/pieces.ts` (ₖ), `src/content/reasons/lowerCards.json` and `lowerGeometry.test.ts` (my rows).

Pilots, both «Ready» (`npm run check:exercise`, stages 1 to 4) on 2026-12-17, not yet tried on the simulator:
- **2s-suar-2** «Deux offres d'emploi»: letters a, b, A, B; `seq_lines` for the terms, the formulas, a₂₆ = b₂₆, the sums Aₙ and A₂₄; `int_lines` for n > 26 (with `max: 60`). Doc `docs/exercises/2S-SUAR-2.md`, play test `src/hybrid/conductor/2s-suar-2.play.test.ts`.
- **1s-trigo-1** «Cosinus, sinus, tangente et relations métriques»: 11 questions on `geo_claims`, `geo_values`, `areas`; the calculator angles (3b, 5c) are `roundOnly` cards; the construction in 4 is a pick. Doc `docs/exercises/1S-TRIGO-1.md`, play test `src/hybrid/conductor/1s-trigo-1.play.test.ts`.
- Found by the builders, not fixed (shared code): `checkBoards` with `namedSlips` reads only the top-level `knownWrong` (each pilot tests its step slips itself); an `int_lines` letter with no `max` checks n only up to min + 10; `new-exercise --section sciences` writes a value the schema rejects; on a rounded card «5,2» is credited for 5,20; the card renderer may not draw `\widehat` (17 older cards use it too: check on a device).

## (i) What the other AI can build now

Fully «ok» in the gap map (every question), not counting the two pilots:

| Index id | Chapter slots | Source |
|---|---|---|
| 2s-suar-1 | 2s-sc.suites-arithmetiques | docs/exercises/2sc/T2_CH01_SUITES_ARITHMETIQUES.md#exercice-1 |
| 2s-suar-3 | 2s-sc.suites-arithmetiques | docs/exercises/2sc/T2_CH01_SUITES_ARITHMETIQUES.md#exercice-3 (4b: `seq_telescope`, as in `packE2.test.ts`) |
| 2s-suge-2 | 2s-sc.suites-geometriques | docs/exercises/2sc/T2_CH02_SUITES_GEOMETRIQUES.md#exercice-2 (2a: the parameter c) |
| 2s-suge-3 | 2s-sc.suites-geometriques | docs/exercises/2sc/T2_CH02_SUITES_GEOMETRIQUES.md#exercice-3 (2c, 4: claims in n) |
| 3sab-sui-2 | 3s-m.suites-reelles, 3s-se.suites-reelles, 3s-st.suites-reelles | docs/exercises/3se/T1_CH09_SUITES_REELLES.md#exercice-2 |
| 3sab-sui-3 | 3s-m.suites-reelles, 3s-se.suites-reelles | docs/exercises/3se/T1_CH09_SUITES_REELLES.md#exercice-3 (question 4: define u by its proven closed form) |
| 3sab-stsi-s-1 | 3s-si.suites-reelles, 3s-st.suites-reelles | docs/exercises/3s/3s-analyse-b/ST_SI_SUITES.md#exercice-1 |
| 3sab-stsi-s-2 | 3s-si.suites-reelles, 3s-st.suites-reelles | docs/exercises/3s/3s-analyse-b/ST_SI_SUITES.md#exercice-2 |
| 1s-trigo-2 | 1s.rapports-trigonometriques | docs/exercises/1s/CH03_TRIGONOMETRIE_TRIANGLE_RECTANGLE.md (exercice 2) |
| 2s-trig-3 | 2s-sc.trigonometrie | docs/exercises/2sc/T2_CH05_TRIGONOMETRIE.md#exercice-3 |
| 3s-gp-tr-5 | 3s-si.trigonometrie, 3s-st.equations-trigonometriques, 3s-m.trigonometrie, 3s-se.trigonometrie | docs/exercises/3s/3s-geometrie-plan/TRIGONOMETRIE.md#exercice-2 |

Not fully «ok», each for a piece outside E2/F2: 2s-suge-1 (2a.ii a polynomial in q, 5b a slope in a repère), 3sab-sui-1 (B1c the cobweb), 1s-trigo-3 (6a to 6c, degrees with no figure), 2s-trig-1 (4d, «ou» in `trig_solve`), 2s-trig-2 (4a an unknown length in an area, 5c a non-remarkable sine on the circle), 3s-esp-ps-2 (2b, degrees in a solid).

## (j) What the other AI must know about these pieces (for its batch prompt)

- **Sequence letters.** Any of u v w S I J K a b c d A B T U V W. Write terms as `a(n)`, `a(n+1)`, `A(24)`; a sum is a named sequence (`{"A": {"sum": "a"}}`), never Σ or «+ … +». Pass `start` for a sequence that starts at 1. A step that writes a sequence its texts do not name lists it in `names`.
- **Sums over k.** `{"T": {"sum": "U(k)*U(k+1)", "from": 0, "to": "n"}}` (`"to": "n-1"` for a sum stopping at n − 1). Telescoping: `seq_telescope` with `sum`, `cancel` (g(k) such that the summand is g(k) − g(k + 1)), `term` (`ref` in k, `goals`), `closed` (`goals`). The `cancel` card is a pick («les termes s'éliminent deux à deux»).
- **Claims «pour tout n».** On a sequence given in n, `seq_lines` steps `{"kind": "claim", "claim": "0<V(n)<=1/2", "card2": "step2"}`; a sum needs `"closed": {"S": "…"}` (checked). Lines are written in n. On a recurrence the claim stays «free» (uₙ is x), as in pack E.
- **Induction on an equality.** `seq_induction` with `claim: "u(n)=(n+1)^2"` and `goals: ["(n+2)^2"]` (the claim at n + 1 as printed). Cards `init`, `heredity`.
- **Three terms.** `seq_three` with `terms` (three expressions in x), `nature`, `goals` (`["x=3"]` or `["S={6;-2}"]`). Its `rule` card is a pick: bind `sq.trois-termes-arithmetique` / `-geometrique`.
- **A parameter.** `{"V": {"of": "x+c", "base": "U", "params": ["c"]}}`; the step lists `"names": ["V", "U"]`.
- **Given goals.** `sumGoals`, `generalGoals`, induction `goals`, `trig_identity` `goals` are «Montrer que» goals: his copy alone is «skipped».
- **Degrees on a figure.** `geo_values` lines read cos 30 and cos(ang(ABC)) in degrees, cos(π/3) in radians; ° may be typed or not. `ref: "cos(ang(ABC))", target: "3/5"`, then the angle as `{"ref": "ang(ABC)", "roundOnly": true, "round": {"places": 2}}`. Name the slips with `knownWrong` (`BC/AB` the ratio upside down, `AC/BC` opposite for adjacent).
- **Al-Kashi, law of sines, area** in 2ème: `ps_values` with `ref: "cos(ang(ABC))"`, `"BC/sin(ang(BAC))"`, `"aire(ABC)"`; figure angles there are in radians (the 2ème papers give 2π/3).
- **Identities and the letter x.** `trig_identity` (`ref`, `goals`, `on: {"from": "0°", "to": "90°"}` or radians, `letter` x or θ, `reason: true` for a card before the lines). `trig_exact` with `angle: {"letter": "x", "fn": "cos", "value": "2sqrt(2)/3", "from": "0°", "to": "90°"}`, or `constants: {"s": "sin(pi/10)"}`.
- **Reason cards** (lower, `reviewed: false`): `gl.trig-cos-rectangle`, `gl.trig-sin-rectangle`, `gl.trig-tan-rectangle`, `gl.angles-complementaires`, `gl.trig-cos2-sin2`, `gl.trig-tan-quotient`, `gl.loi-des-sinus`, `gl.aire-sinus`, `al.trig-valeurs-remarquables`, `sq.trois-termes-arithmetique`, `sq.trois-termes-geometrique`.
- **Pick card ids.** Name the three cards of every pick `k_ok`, `k_w1`, `k_w2`, so the play test can run `checkBoards(raw, solutions, ['k_ok', 'k_w1', 'k_w2'], { namedSlips: true })`.
- **Not available:** a cos⁻¹ key on the pad (write the rounded angle), degrees outside a figure, «ou» or a product in `trig_solve`, Σ typed, a finer trig circle. A question that needs one stays a pick or waits.
