# Batch D5: the exercises buildable after packs B2 and G1 (D128, phase D)

The owner said on 2026-12-12: «continue the next if those current sessions are done». After wave 4 (`docs/content/D_BATCH4.md`), `gaps.py --write` gives 82 exercises with nothing left to build; these 13 are not built or started yet (`1s-num2-2` is built by b2-line itself). Mostly 1ère and 2ème, which had almost nothing before.

Each exercise is built by its own session (Opus, medium effort) in this shared folder, **at most 4 sessions at once** with the wave's other sessions: a builder starts when another session ends.

## For every builder

- **The rules of `docs/content/D_BATCH3.md` «For every builder» hold**, and so does the **«Memory rule»** of `docs/content/D_BATCH4.md`: Jest always with `--maxWorkers=2`, one test command at a time, never in the background, `NODE_OPTIONS=--max-old-space-size=8192 npx tsc --noEmit` only once at the end.
- **The new pieces** (args in `docs/content/B1_CAPABILITIES.md`, notes in the shared notes folder `/Users/oussama/Library/Application Support/Claude/side-session-notes/local_4afab80b-d00f-4728-b799-285844bf3e86/`):
  - B2: capitals and systems (`sys1/`, b2-capitals' rows), polynomials and `comp.TableBuilder` (`b2-tables/NOTE.md`), `tpl.numbers`, `tpl.absolute_value`, `comp.IntervalBuilder` (`b2-line/`), affine functions, variations without a derivative, reference curves (`B24_PACK_RESULT.md`);
  - G1: geometry values, claims, areas, the `gl.*` reason cards, `comp.GeometryCanvas` and `tpl.geo_place` (`G1_INTERFACE.md`, `g1-figure/NOTE.md`, `g1-claims/`);
  - pack F (if a row needs it): `line.angle`, `tpl.trig` (`docs/content/PACK_F_PLAN.md`). The circle screen is not built.
- **Copy structure** from the pilots of the same kind: `1s-aff-1`, `1s-num2-1`, `1s-num2-3`, `1s-sys-1`, `1s-thales-2`, `1s-ang-3`, `2s-t1-ch02-1`, `2s-fref-1`; for 3ème/Bac: `3s-etude-ex3`, `4s-primitives-ex1`.
- **Subject:** `analysis` for all (the `algebra` subject is not added yet; the pilots use `analysis` too). Shared exercises (several chapters) have no `section` line.
- **Done for you:** `npm run check:exercise -- <app id> --stage 3 --fast` passes and the «Tutor notes» are written; report «ready to register <app id> <chapters>» to the coordinator (session `local_4afab80b-d00f-4728-b799-285844bf3e86`) with the check lines, deviations, «Bientôt» questions and unsure words, then stop and wait for stage 4.

## The exercises

| App id = index id unless said | Prefix | Chapters (first one for `--chapter`) | Source | Check |
|---|---|---|---|---|
| `1s-alg-2` | `al2` | `1s.activites-algebriques` | `docs/exercises/1s/CH11_ACTIVITES_ALGEBRIQUES.md#exercice-2` | `check_ch11.py` |
| `1s-alg-3` | `al3` | `1s.activites-algebriques` | `…/CH11_ACTIVITES_ALGEBRIQUES.md#exercice-3` | `check_ch11.py` |
| `1s-lin-1` | `li1` | `1s.fonctions-lineaires` | `docs/exercises/1s/CH12_FONCTIONS_LINEAIRES.md#exercice-1` | `check_ch12.py` |
| `1s-lin-2` | `li2` | `1s.fonctions-lineaires` | `…/CH12_FONCTIONS_LINEAIRES.md#exercice-2` | `check_ch12.py` |
| `1s-eq-3` | `e13` | `1s.equations-premier-degre` | `docs/exercises/1s/CH13_EQUATIONS_INEQUATIONS.md#exercice-3` | `check_ch13.py` |
| `1s-aff-2` | `af2` | `1s.fonctions-affines` | `docs/exercises/1s/CH14_FONCTIONS_AFFINES.md#exercice-2` | `check_ch14.py` |
| `1s-thales-3` | `th3` | `1s.theoreme-de-thales-et-sa-reciproque` | `docs/exercises/1s/CH02_THALES.md` (exercise 3) | `check_ch02.py` |
| `2s-t1-ch01-1` | `c21` | `2s-sc.calcul-dans-r` | `docs/exercises/2sc/T1_CH01_CALCUL_DANS_R.md#exercice-1` | `check_t1_ch01.py` |
| `2s-gen-1` | `ge1` | `2s-sc.generalites-sur-les-fonctions` | `docs/exercises/2sc/T2_CH03_GENERALITES_FONCTIONS.md#exercice-1` | `check_t2_ch03.py` |
| `2s-fref-2` | `fr2` | `2s-sc.fonctions-de-reference` | `docs/exercises/2sc/T2_CH04_FONCTIONS_DE_REFERENCE.md#exercice-2` | `check_t2_ch04.py` |
| `2s-fref-3` | `fr3` | `2s-sc.fonctions-de-reference` | `…/T2_CH04_FONCTIONS_DE_REFERENCE.md#exercice-3` | `check_t2_ch04.py` |
| `3s-etude-ex2` (index `3sab-etu-2`) | `et2` | `3s-m.etude-de-fonctions`, `3s-se.etude-de-fonctions` | `docs/exercises/3se/T1_CH07_ETUDE_DE_FONCTIONS.md#exercice-2` | `check_t1_ch07.py` |
| `4s-primitives-ex2` (index `4s-aa-pri-2`) | `pr2` | `4s-m.primitives`, `4s-se.primitives`, `4s-st.primitives`, `4s-si.derivation-primitives` | `docs/exercises/4s/4s-analyse-a/PRIMITIVES.md#exercice-2` | `check_primitives.py` |

Check scripts sit beside their source file. Check that the prefix is not used by another exercise (`grep -r '"<prefix>Q' src/content/exercises`) and pick another if it is.

## Queue order

1. Pack F's pilot `3s-gp-tr-6` (needs no circle screen; plan question 2 default), built by pack-f-prep itself, as soon as a place is free.
2. The 13 exercises above, in the table's order.
2b. Pack J, as soon as a place is free (owner «A, keep defaults» for the complex plane): pack-j-prep builds `tpl.complex_equation`, `tpl.complex_geometry`, `comp.ComplexPlane` (mockup A) and its pilot `4s-ct-cpx-1`.
3. After the pilot is Ready: the 5 other trig exercises that pack F made buildable: `3sab-trf-2`, `3sab-trf-3`, `3sab-trf-4`, `3s-gp-tr-7`, `3s-gp-tr-8` (rows added here when they start).

## Progress log

- 2026-12-12: batch written. Builders start as the wave 4 sessions end (b2-capitals, b2-functions, b2-line, pack-j-prep running).
- 2026-12-12: d5-al2 (1s-alg-2) and d5-al3 (1s-alg-3) started, beside pack-f-prep and b2-line.
- 2026-12-12: `1s-num2-2` «Ready» (play test 16, TUTOR_NOTES 8); b2-line done. pack-j-prep started on J2-J4 + pilot 4s-ct-cpx-1 (owner «A, keep defaults»).
- 2026-12-12: pack-j-prep «piece done» J2 `tpl.complex_equation` (template cx_equation: Δ → δ → roots cards or ⟺ chains, real parameter θ; conj key; √(−9) slip; 12 tests, J 74): 54 rows tagged, 45 ok (3ème cx and several Bac complex questions). Next: tpl.complex_geometry.
- 2026-12-12: pack-j-prep «piece done» J3 `tpl.complex_geometry` (template cx_geometry: points by affixes, complex lines, claims through G1's geo_claims, sets of points |z−a| = |z−b|, arg ≡ θ [2π], Re/Im = 0; 8 tests): 80 rows tagged, 56 ok. Next: comp.ComplexPlane.
- 2026-12-12: d5-al2 «ready to register» `1s-alg-2` (12 q, check_ch11 14475 checks); registered in 1s.activites-algebriques; stage 4 sent. Board limits it met: «A = …» refused when A is not a function letter (the line is the expression alone), square brackets not read.
- 2026-12-12: d5-al3 «ready to register» `1s-alg-3` (11 q, 34 slips); registered; stage 4 sent. Limits met: fn_value/fn_rewrite take only f g h k u v as names (not P, F); «N = …» not read on a num_exact line; \frac{√7−2}{3} ≈ … refused in help. Candidate small fix later: allow capital names P, F, N on these lines.
- 2026-12-12: `1s-alg-2` «Ready» (play test 39, TUTOR_NOTES 12). The app refuses to start sessions from another session's message: next builders (d5-li1 first) are proposed as cards for the owner to start.
- 2026-12-12: `1s-alg-3` «Ready» (play test 35, TUTOR_NOTES 11). Proposed cards: d5-li1, d5-li2. Note for the full check: notes.ts may have prettier differences from several inserts.
- 2026-12-12: pack-j-prep «piece done» J4 `comp.ComplexPlane` (mockup A: Re/Im repère, tap-to-place on crossings writes z_A = 2 + 3i, task mode, readonly/replay; z_A chips; 5 tests; 320 tests green in its suites). 4 placing rows ok. Not built: drawing a half-line by two taps, dragging M and M′. Next: pilot 4s-ct-cpx-1.
- 2026-12-12: d5-li2 «ready to register» `1s-lin-2` (5 q, check_ch12 3447 checks); registered; stage 4 sent. Limits met: \% refused by KaTeX in math (% stays in text); «x − 0.81x = 0.19x» unreadable on num_exact.
- 2026-12-12: `1s-lin-2` «Ready» (play test 22, TUTOR_NOTES 5).
- 2026-12-12: d5-li1 «ready to register» `1s-lin-1` (15 q; first use of aff_function linear mode); registered; stage 4 sent. Limits met: fn_value target 1/2 gives only support for «= 0.5» (use target 0.5 + goals 1/2); KaTeX refuses \implies and \varnothing; no skill linear-functions yet (affine-functions used).
- 2026-12-12: `1s-lin-1` «Ready» (play test 23, TUTOR_NOTES 15).
- 2026-12-12: pack-j-prep «ready to register» pilot `4s-ct-cpx-1` (9 q on cx_lines, cx_equation, cx_geometry; read-only ComplexPlane in help; complexLine ⟺ chain in x and y): registered in 4s-si.nombres-complexes, 4s-se/4s-st.equations-a-coefficients-complexes; stage 4 sent.
- 2026-12-12: d5-af2 «ready to register» `1s-aff-2` (10 q, check_ch14 4996 checks; first «reads solutions» after a place step); registered; stage 4 sent. Limit met: «-inf» not read (only ∞).
- 2026-12-12: `4s-ct-cpx-1` «Ready» (play test 28). Shared fix in frame.ts reviewLine: a placing line on a similar question is now judged (it was never credited); the 8 other exercises with placing steps still pass. 4.a lost its similar questions (picks only). Pack J done except two-tap sets and dragged points.
- 2026-12-12: d5-e13 «ready to register» `1s-eq-3` (9 q, check_ch13 14534 checks; first uses of abs_solve and interval_draw with a ⇔ chain); registered; stage 4 sent. Limits met: interval_draw sets need ∞ and ∪ (not inf/U); poly_sign's start must be «… ≤ 0»; KaTeX refuses \mathcal, \ell, \|; FunctionPlot asymptote marker horizontal only.
- 2026-12-12: `1s-aff-2` «Ready» on its parts (play test 20); its only ✗ is readSteps on 1s-eq-3 (in stage 4 now).
- 2026-12-12: `1s-eq-3` «Ready» (play test 19, TUTOR_NOTES 9); its two read headers reworded, so 1s-aff-2 is fully «Ready» too.
- 2026-12-12: d5-th3 «ready to register» `1s-thales-3` (10 q, none «Bientôt»); registered; stage 4 sent. Missing reason cards: parallelogram from two opposite sides parallel and equal; converse of centre de gravité; no claim reader for «G1 = G2».
- 2026-12-12: `1s-thales-3` «Ready» (play test 18). Gap found: the geometry claim pad has no word keys, so «NMLK parallélogramme», «G centre de gravité de ABC», «(MN) médiatrice de [AB]» can only be written by the help chip (1s-thales-3 3.c/4.d, 1s-ang-3). Fix: a chip row from the step's claim words in keys.ts.
- 2026-12-12: d5-c21 «ready to register» `2s-t1-ch01-1` (14 q, check 4763 checks); registered; stage 4 sent. Limits met: abs_solve rational coefficients only (|x − √5| via fn_equiv set); IntervalBuilder ends must be graduations; num_bounds refuses a looser encadrement as the end; constants u, v refused in similar questions.
- 2026-12-12: `2s-t1-ch01-1` «Ready» (play test 27, TUTOR_NOTES 14). Board behaviour to watch: on a claim card the first proving line takes the credit and a later «S = …» gets not_now.
- 2026-12-12: g1-claims «piece done»: claim word keys (src/engine/geoWords.ts; a step shows its words with their whole family so the answer is not given away), claim kind same_point («G1 = G2»), card gl.parallelogramme-cotes-egaux (fails on a crossed ABCD); 1s-thales-3 3.c/4.d rebound. 1s-thales-2, 1s-thales-3, 1s-ang-3 «Ready» again (play tests 18, 30 type the words now); tsc 0 errors repo-wide. Left: a half-line [BD) cannot be typed (no lone «)» key).
- 2026-12-12: d5-ge1 «ready to register» `2s-gen-1` (15 q; first content use of the proof shape `contradiction` in 5.b); registered; stage 4 sent with a play test of that step and check_t2_ch03.py.
- 2026-12-12: `2s-gen-1` «Ready» (play test 26; check_t2_ch03 18277 checks). The contradiction proof (5.b «pas de maximum») plays to its end on the board, no AI. Backlog: fn_parity odd similar credits −(x/(x²+1)) but reads −x/(x²+1) as «other».
- 2026-12-12: d5-fr2 «ready to register» `2s-fref-2` (14 q, check 53778 checks; first ref_curve hyperbola); registered; stage 4 sent. Paper names d, γ renamed h, g (board takes f g h u v φ ψ only).
- 2026-12-12: `2s-fref-2` «Ready» (play test 22, TUTOR_NOTES 14). Backlog: poly_roots reads «x1=15etx2=30» (no spaces) as unreadable.
- 2026-12-12: pack-f-prep «ready to register» pilot `3s-gp-tr-6` (7 q; trig_exact gets a `more` arg for 2-3 values); registered in 3s-st.formules-trigonometriques and 3s-si.trigonometrie; stage 4 sent, then TrigCircle A.
- 2026-12-12: `3s-gp-tr-6` «Ready» (play test 17; tsc 0). A slip is named only when the wrong value is written alone; inside a chain it is refused unnamed. pack-f-prep now on comp.TrigCircle. The 5 other trig exercises wait for a free place (4 running).
- 2026-12-12: d5-fr3 «ready to register» `2s-fref-3` (10 q, check 53778 checks); registered; stage 4 sent. Limits: grid refuses «(D')»; placement lines take decimals, not fractions. To fix later: 2s-fref-2's 1a twist similar (2x+1)/(x−1) is 2s-fref-3's main function (change it when a place is free).
- 2026-12-12: `2s-fref-3` stage 4 done (play test 18, TUTOR_NOTES 10); its only ✗ is themeHygiene on pack F's TrigCircle.tsx (work in progress, pack-f-prep told to fix first).
- 2026-12-12: d5-pr2 «ready to register» `4s-primitives-ex2` (5 q, check_primitives 1393 checks; 1.b identification by sys_solve with a, b, c); registered in 4s-m/se/st.primitives + 4s-si.derivation-primitives; stage 4 sent. Limits: a typed √ is unreadable (sqrt only); «a=…, b=…, c=…» on one line unreadable.
- 2026-12-12: pack-f-prep «piece done» comp.TrigCircle (mockup A; template trig_circle, judge circleLine.ts; keys ≡ ℤ, pair chips); 11 rows flipped; coordinator ran gaps.py --write: 0 map errors, 1588 ok, 100 buildable. themeHygiene still flags TrigCircle.tsx:28 margin 38 (my heads-up is queued in pack-f-prep).
- 2026-12-12: `4s-primitives-ex2` «Ready on its parts» (play test 22; only ✗ TrigCircle themeHygiene). Backlog: (a) on a similar question a support line on the way makes the review «similar_other»; (b) 3: «K(x) = … + k» unreadable since k is the paper's function and no constant letter exists; only a number credits: give the step another constant letter (C) later.
- 2026-12-12: d5-et2 «ready to register» `3s-etude-ex2` (18 q, check_t1_ch07 28084 checks); registered in 3s-m/3s-se.etude-de-fonctions; stage 4 sent. Limits: FunctionPlot names one letter only; a card step's help cannot have method.fill; fn_limit_lines refuses a goal written as a forme indéterminée. tsc error seen in src/method/tr3probe.test.ts (pack F work in progress).
- 2026-12-12: pack-f-prep fixed themeHygiene (TrigCircle SVG size key renamed «rim»). Coordinator check: `2s-fref-3` «Ready»; so 4s-primitives-ex2 is fully «Ready» too.
- 2026-12-12: `3s-etude-ex2` «Ready» (play test 40, TUTOR_NOTES 18). **Batch D5 done: 13/13 «Ready», plus pilots 4s-ct-cpx-1 and 3s-gp-tr-6.** catalog:index rebuilt. Left: stage 5 (full npm run check, simulator) for D3-D5.
- 2026-12-12: d5-trf3 «ready to register» `3s-fonctions-trigo-ex3` (index 3sab-trf-3, prefix tf3; 8 q, check_t1_ch08 280206 checks); registered in 3s-m/3s-se.fonctions-trigonometriques + 3s-st.fonctions-circulaires; stage 4 sent. Limits: fn_variation topForms refuses «3sin(pi/2)»; KaTeX refuses \mapsto, \vec, \mathcal.
- 2026-12-12: d5-trf2 «ready to register» `3s-fonctions-trigo-ex2` (index 3sab-trf-2, prefix tf2; 8 q; first content use of trig_solve); registered in 3s-m/3s-se.fonctions-trigonometriques only: the source marks question 3 «Maths et Sc. exp. seulement», and a shared exercise must stay inside every tagged section's programme, so no 3s-st link (ST still needs a second exercise there). Limits: √ in a help fill unreadable (sqrt); fn_variation topForms refuse pi; values/fnAt refuse irrational values.
- 2026-12-14: `3s-fonctions-trigo-ex2`: coordinator applied the builder's 3.b header fix to the JSON (the session hit its usage limit); `check:exercise` «Ready» (play test 23). So `3s-fonctions-trigo-ex3` is «Ready» too (play test 17; its only ✗ was that header).
- 2026-12-14: pack-f-prep «ready to register» `3s-gp-tr-3` (10 q; first use of the trig_circle template); registered in 3s-m/3s-se/3s-si.trigonometrie + 3s-st.equations-trigonometriques; stage 4 sent.
- 2026-12-14: map-refresh done (109 rows judged, 31 → ok; MISSING_PIECES «Map refresh after packs G1, B2, J and F»); coordinator ran `gaps.py --write`: 0 map errors, 1619 ok, 102 buildable. Its «buildable, not built» list mixed index ids with built app ids: 3s-aa-cont-2 = 3s-continuite-ex2, 3sab-lsu-3 = 3s-limites-suites-ex3, 4s-aa-ed-1 = 4s-diffeq-ex1, 4s-aa-etu-2 = 4s-etude-ex2, 4s-ps-proba-2 = 4s-probabilites-ex2, 4s-ps-va-2 = 4s-variables-ex2 are already built. 3s-gp-cx-2/3, 3s-discret-sys-3, 2s-t1-ch01-2, 2s-t1-ch02-2 are reserved for the other AI.

## Batch D6 (2026-12-14): what the map allows for «2 per chapter» today

Same rules as D5 above. Only 4 not-built, not-reserved exercises move a chapter below 2 up:

| Index id | App id | Prefix | Fills (below 2 now) |
|---|---|---|---|
| `1s-ang-1` | `1s-ang-1` | `an1` | 1s.angles 1 → 2 |
| `4s-ct-bac-st-2023p-1` | `bac2023p-st-ex1` | `b3s1` | 4s-st.equations-a-coefficients-complexes 1 → 2 |
| `3s-gp-tr-7` | `3s-gp-tr-7` | `tr7` | 3s-st.formules-trigonometriques, 3s-m/3s-se.trigonometrie 1 → 2 (after tr-3 is «Ready») |
| `3sab-trf-4` | `3s-fonctions-trigo-ex4` | `tf4` | 3s-st.fonctions-circulaires 1 → 2 (check question by question that it stays in the ST programme) |

Fallback if the other AI's `2s-t1-ch01-2` fails: `2s-t1-ch01-3`. Everything else below 2 waits on a pack (ranking in MISSING_PIECES «Map refresh …»): vectors (pack I plan), polynomial letters m/y/a + identification, matrices, absolute value extension, trig in degrees, angles on a figure, LocusTracer, transformations, space, arithmetic, stats, sequences.
- 2026-12-14: `3s-gp-tr-3` «Ready» (play test 21; the circle step judged by the real checker); probe file removed, tsc 0. Pack F done; still-blocked trig list in pack-f-prep/DONE.md (degrees/arccos F4, π/15 and π/24 graduations, inequations and trinômes in cos/sin F3, other letters, angles of a figure). Pack I prep renamed pack **V** (vecteurs): plan docs/content/PACK_V_PLAN.md, mockups docs/content/mockups/vector-line-mockups.html, 6 owner questions.
- 2026-12-14: owner «A, keep defaults» for pack V (DECISIONS D128 note, PACK_V_PLAN (e) answered). Pack V build started: V1 + pilot 1s-somvec-1 (session pack-v).
- 2026-12-14: d6-tr7 «ready to register» `3s-gp-tr-7` (9 q, none «Bientôt»); registered in 3s-st.formules-trigonometriques, 3s-si/3s-m/3s-se.trigonometrie; stage 4 sent (watch 4.a: two value nodes with the same label and equal values).
- 2026-12-14: d6-tf4 «ready to register» `3s-fonctions-trigo-ex4` (17 q, none «Bientôt»; all inside the ST programme); registered in 3s-m/3s-se.fonctions-trigonometriques + 3s-st.fonctions-circulaires; stage 4 sent. Board gaps to settle in stage 4: Q2a 2sin(x)cos(x)−sin(x) only a note; Q3b2 «f(x)−1 = …» unreadable on fn_relation; Q4a/b the rate written with f(0) or f(π/2) read but not credited.
- 2026-12-14: `3s-gp-tr-7` «Ready» (play test 23; 4.a: a line of one f(π/12) form on the other card is only support, two tests); tsc 0.
- 2026-12-14: `3s-fonctions-trigo-ex4` «Ready» (play test 30). Fixed on the exercise side: Q2a (expanded form removed from goals), Q4a/b (graph body = printed limit, so the f(0)/f(π/2) rate credits); similars of 4 moved to 0. Backlog (shared): src/method/templatesRelation.ts buildRelation passes `names` to the reader only when the step's letter is not x, so «f(x)−1 = …» is unreadable on x steps (Q3b2 pinned); a limit line with «f'(0)» is not read.
- 2026-12-14: pack-v «ready to register» pilot `1s-somvec-1` (V1: engine vectors.ts, vectorLine.ts, templates vec_lines/vec_claim, → key, arrows after «Vérifier»; 31 rows → ok; Q2 «Construire E» is «Bientôt»); registered in 1s.somme-de-vecteurs (0 → 1); gaps.py --write; stage 4 sent with the regression set for shared edits.
- 2026-12-14: `1s-somvec-1` «Ready» (play test 22, tsc 0); regression play tests after V1's shared edits: 9 exercises, 228 tests pass. Next: V4 (scalar product, pilot 3s-gp-ps-3) in pack-v, V2 (repère, pilot 1s-repere-3) in a second session.
- 2026-12-14: pack-v «ready to register» V4 pilot `3s-gp-ps-3` (scalar product: scalarProduct.ts, psLine.ts, templates ps_values + set_cards, keys · ‖□‖ arccos; A3 «Bientôt» until V2; regression 250/250); registered in 3s-m/se/st.produit-scalaire-dans-le-plan + 3s-si.produit-scalaire (all 0 → 1); gaps.py --write; stage 4 sent.
- 2026-12-14: `3s-gp-ps-3` «Ready» (play test 21; AB·AC without arrows now named by psArrowsForgotten). pack-v goes on with `3s-gp-ps-1` (second exercise of the 4 produit-scalaire slots; 5b/5c «Bientôt» until V2).
- 2026-12-14: pack-v2 «ready to register» V2 pilot `1s-repere-3` (repère: repere.ts, repLine.ts, templatesRepere.ts, grid + staircase on GeometryCanvas, column key; 46 rows → ok; none «Bientôt»); registered in 1s.activites-dans-un-repere (0 → 1); gaps.py --write; stage 4 sent. packV4.test re-run by coordinator: 18/18 (the \arccos failure V2 saw is gone).
- 2026-12-14: `1s-repere-3` «Ready» (play test 19). Shared fix frame.ts reviewLine: a right working line in a repère counts on similar questions (V2 nodes only); 6 regression play tests 193/193.
- 2026-12-14: owner «complete the currents first»: withdrew the 4 waiting cards (1s-repere-1, 1s-somvec-2, 1s-ang-1, bac2023p-st-ex1), to start later. Running: pack-v (3s-gp-ps-1), pack-v2 (2s-t1-ch05-1, then 2s-gan-1).
- 2026-12-14: pack-v «ready to register» `3s-gp-ps-1` (12/13; 2b «Bientôt», needs geo_claims on signs); registered in the 4 produit-scalaire slots (1 → 2 each). `3s-gp-ps-3` A3 built (ps_values on fixed coordinates), catalog:index re-run. Regression 307/307.
- 2026-12-14: `3s-gp-ps-1` «Ready» (play test 22). pack-v stopped (owner: finish current work first). Left: full npm run check, simulator pass.
- 2026-12-14: pack-v2 «ready to register» `2s-t1-ch05-1` (12/12 parts, V1 + V2, 5a/5b on repère (A, →AB, →AC) by affine invariance); registered in 2s-sc.calcul-vectoriel (0 → 1); stage 4 sent. Backlog: V1 judge should accept k·(sum) as an end (3.a).
- 2026-12-14: `2s-t1-ch05-1` «Ready» (play test 22). V1 judge now accepts k·(sum) as an end (factoredForm, vectors.ts); packV1 + packV2 + plays 61/61.
- 2026-12-14: pack-v2 «ready to register» `2s-gan-1` (15/15 parts; V2 meet + nameless values; 5 rows → ok); registered in 2s-sc.geometrie-analytique (0 → 1); stage 4 sent.
- 2026-12-14: `2s-gan-1` «Ready» (play test 26). frame.ts reviewLine repWork: a claim the step asks for settles its own step first; 89/89. Both pack sessions stopped: current work finished.
- 2026-12-14: full check by coordinator. lint: 9 jsx-no-literals errors (IntervalBuilder, TableBuilder, GeometryCanvas) → named constants, 0 errors. tsc 0. jest in 3 parts: play tests 129/129 (3164); screens: 3 tests assumed 2ème empty → new src/app/screens/chapters/emptyClass.testHelper.ts empties 2s-sc for the test only; ExamPaper tests jest.setTimeout(60s) (first render ~22 s); rest: fixed noEval («Function (» in notes.ts → «The function (»), sourceHygiene (repere.ts literal isolates →   escapes), colorRoles (TableBuilder borders → inkEdge). Sent to pack-v: V1 → key breaks lim(x→a) LaTeX (limitLine, templatesLimit, lineSides tests) + MathEditor physical sides (readingSides).
- 2026-12-14: pack-v fixed the lim(x→a) arrow (isVectorLine drops lim heads) + MathEditor vec head via theme.mathSide.endPointer. Full check green: lint 0 errors, tsc 0, jest 414/414 + screens 57/57 + play 129/129.
- 2026-12-14: committed 07555f0 on owner's word (565 files, .claude excluded); not pushed.
