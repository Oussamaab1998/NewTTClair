# Pack F, trigonometry: plan for the owner (D128)

Written 2026-12-12 by session pack-f-prep (wave 4, `docs/content/D_BATCH4.md`). The two pieces with no screen are **built and tested, not committed**. The screen (`comp.TrigCircle`) is **not built**: you choose a mockup first, in `docs/content/mockups/trig-circle-mockups.html`.

Sources:
- the maps in `docs/content/b1/` (read live 2026-12-12) and `tools/content/packs.py`;
- our own exercises in `docs/exercises/2sc/`, `3se/T2_CH03_TRIGONOMETRIE.md`, `3s/3s-geometrie-plan/`, `4s/`;
- the board code (`src/engine/expression/`, `src/method/templates*.ts`, `frame.ts`, `graph.ts`, `keys.ts`);
- the Tunisian séries and devoirs found online, listed in (h) (never copied; most are scanned PDFs, seen by title and excerpt only).

**In short:**
- Pack F has three pieces: `tpl.trig` (exact values, formulas, equations), `line.angle` (a measure with π, the principal measure) and `comp.TrigCircle` (the circle as a board step).
- **Built now** (slice F1): `tpl.trig` in radians and `line.angle` for numbers and the exercise's vectors. 50 rows of the maps are flipped to `ok`, and **6 exercises become fully ready**: 3s-gp-tr-6, 3s-gp-tr-7, 3s-gp-tr-8, 3sab-trf-2, 3sab-trf-3, 3sab-trf-4.
- **Left:** the circle (F2, needs your mockup choice), inequations and the paper's own letters (F3), and degrees for 1ère and 2ème (F4, with G1's ° key).
- No simulator pass and no pilot yet, as the brief says: the pilot waits for your mockup choice.

---

## (a) Every kind of step the trigonometry exercises ask for

The rows of the maps that need a pack F piece (172 rows in 46 exercises; 1ère 19 rows, 2ème 28, 3ème 91, Bac 34). Each example comes from our own exercises.

| # | Kind of step | Where | Example |
|---|---|---|---|
| 1 | **Principal measure** of an angle written with π | 3ème (ao-1, ao-3, ao-5, tr-3) | 29π/3 → −π/3; 2026π/3 → −2π/3 |
| 2 | **Oriented angles of vectors** by Chasles, opposite and scaled vectors | 3ème, Bac (complexes, rotations) | (−u, v) = π + (u, v); (2v, −5w) ≡ (v, w) + π |
| 3 | **Oriented angles in a figure** (equilateral, isosceles, square; the sign from the figure) | 3ème (ao-1 to ao-5), Bac (isométries, similitudes) | (EA, EO) ≡ π/6 [π] in an isosceles triangle |
| 4 | **Exact values**: remarkable angles, associated angles, addition and duplication formulas | 2ème, 3ème, Bac | cos(π/12) = (√6 + √2)/4; cos(7π/12) = −sin(π/12) |
| 5 | **From one ratio and the interval** to the others (Pythagore on the circle, the sign from the quadrant) | 2ème, 3ème | a ∈ ]π/2, π[, sin a = 3/5 ⇒ cos a = −4/5, sin 2a = −24/25 |
| 6 | **Equations** cos u = c, sin u = c, tan u = c, cos u = cos v, a produit nul: the families in ℝ | 3ème, Bac | cos 4x = cos(π/2 − x) ⇔ x = π/10 + 2kπ/5 ou x = −π/6 + 2kπ/3 |
| 7 | **The solutions in an interval** | 2ème, 3ème | cos(2x + π/3) = −1/2 on [0, π] |
| 8 | **Placing points on the circle** and reading cos, sin on it | 2ème, 3ème | the points of ordinate 1/2; 47π/6 placed |
| 9 | **Inequations** (an arc, a union of arcs, a sign table in sin x) | 3ème | f(x) ≤ −1 ⇔ π/2 ≤ x ≤ 7π/6 on [0, 2π[ |
| 10 | **a cos x + b sin x** = r cos(x − φ) | 3ème | √3 cos x − sin x = 2cos(x + π/6) |
| 11 | **Identities and polynomial roots** in cos x (cos 3x, the trinôme in cos x, the paper's letter s or θ) | 3ème, Bac | 4cos²(π/5) − 2cos(π/5) − 1 = 0 |
| 12 | **Degrees**: ratios in a right triangle, the angle from a ratio with the calculator, degrees ↔ radians | 1ère, 2ème | arccos 0,6 ≈ 53,13°; 15° = π/12 |
| 13 | **Periods** of cos(ax + b) | 3ème | the period of cos(3x) is 2π/3 |

Kinds 1, 4 to 7 and 13 are built (F1). Kind 2 is built for the engine and the judge, but the pad still has no pair chips (F2). Kind 8 is the circle (F2). Kinds 9 to 11 are F3. Kind 12 is F4. Kind 3 needs G1's figure values (F4 or G).

---

## (b) How the app checks each kind

**The rule stays: the engine computes, the AI never says what is right.** Everything is in `src/engine/trig.ts` (new) and the judge `src/method/trigLine.ts` (new).

- **An angle is a fraction of π.** 29π/3 is stored as 29/3. The principal measure, a congruence modulo 2π or π, and the turns are exact fraction arithmetic. No decimal, no rounding.
- **Exact values.** The engine knows cos, sin and tan of every multiple of π/12 exactly, plus π/5, π/8, π/10. A value line («cos(π/12) = (√6 + √2)/4») is checked like any exact line: each side equals the engine's value at a relative 10⁻¹². A line is final only when it reaches a form with no cos, sin or tan.
- **The paper's angle a.** «a ∈ ]π/2, π[ et sin a = 3/5» makes a a constant of the lines; the engine finds the one angle in the interval with that ratio and refuses the exercise if there are two or none. The sign claim («cos a < 0») is a pick card whose truth the engine checks when the exercise loads.
- **Equations: families as sets.** The answer «x = π/6 + 2kπ ou x = 5π/6 + 2kπ» is read as a set of families. Two answers are the same when they give the same residues modulo the common period, so «x = π/6 + kπ» against «x = π/6 + 2kπ ou x = 7π/6 + 2kπ» is judged right. Each ⇔ line must keep the same solutions (compared on the interval or on [−2π, 2π]).
- **The solutions in an interval:** a final `S = {…}` is compared with the engine's points. A point outside the interval makes the set wrong.
- **Named slips** (each has its own «Mes erreurs» page, `reviewed: false`):
  - a family forgotten;
  - kπ written for 2kπ;
  - 2kπ not divided by the coefficient of x;
  - π − θ forgotten for sin;
  - a point outside the interval;
  - a measure that is not the principal one;
  - the opposite vector forgotten (+ π);
  - «=» written where only «≡ … [2π]» holds.
- **«Montre-moi»** gives the finishing line (`x = π/6 + 2kπ ∨ x = 5π/6 + 2kπ`, `S = {π/6 ; 5π/6}`, `29π/3 ≡ −π/3 [2π]`), only at the end of the hint ladder.
- **The circle (F2, not built):** a tap lands on a graduation of the exercise's step (π/6, π/4, π/12…), so a point is exact and the engine says right or wrong; nothing is computed while the finger moves.

---

## (c) The slices

| Slice | What | Size | State | Ready exercises it adds |
|---|---|---|---|---|
| **F1 «Valeurs et équations»** | `tpl.trig` in radians (`trig_exact`, `trig_solve`), `line.angle` (`angle_measure`), sin cos tan keys, 8 slips | 4 | **built 2026-12-12, not committed** | 6: 3s-gp-tr-6, tr-7, tr-8, 3sab-trf-2, trf-3, trf-4 |
| **F2 «Le cercle»** | `comp.TrigCircle` (your mockup), points and arcs as a board step; the ≡ and ℤ keys and chips for the pairs (u, v) on the pad | 2.5 | waits for your mockup choice | +1: 3s-gp-tr-3; 2s-trig-1, 2s-trig-3, 3s-gp-tr-4 and 3s-gp-ao-3 come down to 1 or 2 rows each |
| **F3 «Inéquations et lettres»** | inequations as an arc or a union (TrigCircle arc mode, or a set line); a cos x + b sin x; the trinôme in cos x (B2's `tpl.polynomial` with the letter cos x); sign tables with sin x factors (B2's TableBuilder); the paper's letters s and θ | 2 | not started | +2: 3s-gp-tr-1, 3s-gp-tr-5; 2s-trig-1 when 4d is done |
| **F4 «Degrés»** | 1ère and 2ème in degrees: ratios in a right triangle on G1's figure, the angle from a ratio (arccos with the calculator, rounded), degrees ↔ radians, Al-Kashi; G1's ∠ and ° keys | 1.5 | not started | the 1s-trigo and 2s-trig exercises, with G1's `tpl.geo_values` |

`packs.py` counts 13 new exercises for the whole pack; the maps have moved since (other packs flipped rows), so the live count is 6 now, 9 after F2 and F3, and the 1ère and 2ème ones after F4.

**The pilot:** `3s-gp-tr-6` (sin a = 3/5), as MISSING_PIECES planned. Every row of it is ready now, so it needs no screen. It is not built yet: the brief says no pilot until you choose the mockup. If you choose quickly, the pilot can be `3s-gp-tr-3` instead, which uses all three pieces (principal measures, the circle, equations on an interval).

**The classes it fills:** 3ème Maths and Sc. exp. «Trigonométrie» and «Angles orientés» first (F1, F2), then 3ème analysis (periods, trig equations in a function study), Bac complexes (exact values of π/12), then 2ème «Trigonométrie» (F2, F4) and 1ère «Trigonométrie» (F4).

---

## (d) «J'écris seul» on a trigonometry question

Nothing new in the solo sheet. The lines are judged as on the board:
- an exact value is a value line;
- an equation is a ⇔ chain ending on the families, then `S = {…}`;
- a measure is one line `… ≡ … [2π]`.

On the circle (F2), «J'écris seul» opens the circle in a sheet, as G1 does with the figure.

---

## (e) Questions for you

Each one has a default. «OK» keeps it. The session used every default (D_BATCH4: no questions mid-way).

**Answered 2026-12-12 (owner «A, keep defaults»): mockup A, and every default below.**

1. **The circle screen.** A «Toucher les graduations», B «La droite du cosinus» or C «Faire tourner le rayon»? *Default: A.* Taps land on graduations, so every point is exact, and nothing is computed while a finger moves (cheap Android phones). B is good only for cos x ≥ c. C is nice for one measure but hard to stop on 29π/3.
2. **The pilot.** 3s-gp-tr-6 now (needs no screen), or 3s-gp-tr-3 after the circle? *Default: 3s-gp-tr-6, then 3s-gp-tr-3 as the circle's own test.*
3. **Keys.** Add ≡, ℤ and the chips (u, v), (−u, v)… on the pad in F2, with a simulator pass. *Default: yes.* Until then the pair rows (3s-gp-ao-1 1b, 1c; ao-3 2) stay `need:`.
4. **The sign of cos a from the interval** is a pick card checked by the engine, not a typed line. *Default: yes* (the typed claim would be the copied one, D99).
5. **Equations with a value that is not remarkable** (cos x = 1/3) stay «Bientôt»; the board solves remarkable values only. *Default: yes.* Our exercises and the séries read use remarkable values only.
6. **Inequations:** read on the circle (A's arc mode), then written as a set. *Default: yes.* B2's IntervalBuilder cannot put π/5 on a line yet.
7. **Degrees (1ère, 2ème)** wait for F4 with G1's ° key. *Default: yes.*

Every derja sentence and the 8 «Mes erreurs» pages are `reviewed: false` until the teacher reads them.

---

## (f) The shared files touched (small edits only)

New files:
- `src/engine/trig.ts`, `src/engine/trig.test.ts`;
- `src/method/trigLine.ts`, `src/method/templatesTrig.ts`;
- `src/method/packF.test.ts`, `src/method/packFWords.test.ts`;
- `src/content/methodMutations.trig.misconceptions.json`;
- `docs/content/mockups/trig-circle-mockups.html`, this file.

Small edits in shared files:
- `src/method/frame.ts`: the trig judge next to the system and poly judges.
- `src/method/graph.ts`: the `trig` field, `isLineNode`, the notation (`trig: true` turns on the sin cos tan keys; a solve node writes x and k).
- `src/lesson/worksheet/keys.ts`: the `TRIG_ROW` sin, cos, tan.
- `src/method/route.ts`: «Montre-moi» for a trig node.
- `src/mistakes/named.ts`: the trig slips.
- `src/ai/packs/build.ts`: the tutor's line for a trig node (never the answer).
- `src/method/library.ts`: the import and the slips library.
- `src/i18n/fr.json`, `ar-TN.json`: `method.trigNode`.
- `src/content/skillMap.json`: the skill `trigonometry`.
- the maps: 50 rows flipped; `B1_CAPABILITIES.md`: `have:tpl.trig`, `have:line.angle`.

---

## (g) What pack F reuses

- **B2:** `tpl.polynomial` for the trinôme in cos x (3s-gp-tr-2 3a, 2s-trig-1 4d: needs the letter cos x, F3); TableBuilder for the sign of 1 − 2 sin x on [0, 2π[ (3s-gp-tr-4 4a: needs sin x factors, F3); the set lines of B1 for `S = {…}`; IntervalBuilder only when it can put π/5 on its line.
- **G1:** the ∠ and ° keys and `tpl.geo_values` for the 1ère and 2ème ratios, Al-Kashi and the angle from a ratio (F4); GeometryCanvas and `tpl.geo_claims` for oriented angles in a figure (3s-gp-ao-1 to ao-5); `tpl.geo_place` as the model for placing on the circle (F2).
- **Pack A:** `line.exact_real` and the rounded line for arccos values.

---

## (h) The séries and devoirs read

Read online on 2026-12-12 (sigmaths.net, devoir.tn, tadris.tn). Listed only: no text copied, no PDF saved or opened. Almost all devoir.tn and tadris.tn files are scanned PDFs, so for them only the title and the search engine's short excerpt were seen. The only pages read in full are 7 sigmaths exercise pages for 2ème Sciences. Treat the rest as signals of which kinds of step appear, not as full lists.

**1ère** (degrees, right triangle):
- devoir.tn, teacher sheets «trigonométrie 3», «trigonométrie 4», «trigonométrie 6», «d4trigo» (`…/1-ère-année/Mathématiques/Cours/Pour-les-professeurs/`): excerpts only;
- devoir.tn, Devoir de contrôle n°3 2015-2016: title only;
- sigmaths, «Rapports trigonométriques», 67 exercises (`exercices.php?classe=1s&type=10`): image only.
- Steps seen: pick the ratio (opposite, adjacent, hypotenuse); a side from 30°, 45°, 60°; sin and tan from cos with cos² + sin² = 1, positive because acute; complementary angles; the table of remarkable values built from a square and an equilateral triangle. → F4 with G1.

**2ème Sciences** (sigmaths «Trigonométrie», `exercices.php?classe=2sc&type=11`, 24 exercises; pages 1, 2, 4, 6, 9, 12, 21 read; devoir.tn séries 9 (2018-2019) and 13 (2008-2009), excerpts):
- exact values with no calculator, π/12 and 5π/12 found from a figure, then 7π/12 and 11π/12 by associated angles;
- identities (tan² − sin² = tan² sin², cos⁴ − sin⁴ = 1 − 2 sin²);
- f(x) = k on ]0, π[ or [0, π], the sign of sin x deciding which root to keep;
- the sine rule, Al-Kashi, an area.
- **2ème Sciences works in radians** (π/3, ]0, π[), so 2ème is mostly F1 and F2. Degrees stay for the triangle angles read with the calculator.

**3ème Maths, Sc. exp., Techniques** (devoir.tn, excerpts only):
- série n°6, Khnis Monastir 2010-2011 (3M): inequations cos x < a, sin x > a on an interval, then on [0, 2π[;
- angles orientés, 2012-2013 (3M): principal measures, a rectangle and a médiatrice;
- Série N°3 angle orienté, 2016-2017 (3M): principal measure, cos and sin of π/8;
- Devoir de contrôle n°1, 2019-2020 (3M): principal measures;
- séries n°3 and n°5 «Formules trigonométriques», 2002-2003 (3SE): linearising cos⁴ x, sums of cosines at multiples of π/8, identities with cos 2x and sin 2x;
- angles orientés 2002-2003 (3SE): an isosceles triangle, a principal measure;
- série 15 «fonction trig», 2006-2007 (3SE): study of cos 2x − x on [0, 2π];
- trigonométrie, Bembla Monastir 2010-2011 (3ST): solve on [−π, π] and **place the solutions on the circle**;
- série n°7 «équ trig», Sidi Bouzid 2003-2004 (3ST): an equation in cos 2x and sin 2x on ℝ then on [−π, π]; 2cos x + √3 = 0;
- sigmaths «Angles orientés», 67 exercises (`classe=3eme&type=3`): image only; sigmaths 3°M série angles orientés (`up_docs/details.php?doc_id=432`) and tadris «préparation DS n°1 A.orienté/trig 3ème sc»: PDF, not read.

**4ème** (devoir.tn, 4ème Sc. exp. séries on complexes 2014-2015 and 2019-2020, excerpts): trigonometric and exponential forms, modulus and argument, the argument brought back to a principal measure. → pack J with `line.angle`.

**What this changes in the plan:**
- Every kind in (a) shows up in the séries.
- The steps that are not a plain computation are: placing solutions on the circle; picking the values of k inside an interval; inequations read as arcs; the orientation sign in a figure. These confirm F2 (the circle, arc mode) and F3.
- Two kinds were missing from (a), and both go to F3:
  - linearising (cos⁴ x from cos 2x);
  - identities in x (2ème). They are lines in x, which `line.expr_x` already checks by sampling. Only the sin, cos, tan keys are needed on those nodes, and F1 adds them.
- All equations seen use remarkable values (question 5's default holds).

---

## Build log

- 2026-12-12, F1 built (session pack-f-prep):
  - `src/engine/trig.ts`, judge `src/method/trigLine.ts`, templates `src/method/templatesTrig.ts` (`trig_exact`, `trig_solve`, `angle_measure`), 8 slips.
  - Tests: `trig.test.ts` 23, `packF.test.ts` 22, plus `packFWords.test.ts` and the app-wide word rules (lexicon, derjaWords, words: 108 passed). `tsc --noEmit` clean.
  - Rows flipped (status `ok`):
    - 2s-t1-ch09-1 1a;
    - 2s-trig-1 2a, 2b, 3a, 3b, 3c, 5c; 2s-trig-2 2b, 5b; 2s-trig-3 1, 2a, 2b;
    - 3sab-trf-2 3a; 3sab-trf-3 1; 3sab-trf-4 3b; 3sab-sui-3 3c;
    - 3s-gp-ao-1 1a; 3s-gp-ao-3 1;
    - 3s-gp-tr-1 1a, 1b, 1c, 2b, 3c, 4b.i; tr-2 2a, 2b, 2d; tr-3 3a, 3b, 3c, 4a, 4b, 4c, 4d; tr-4 2a, 3b; tr-5 1a, 1b, 2a, 3c; tr-6 A3, B1, B2, B3; tr-7 4b, 4c; tr-8 2a, 2b, 2c;
    - 4s-ct-cpx-4 3d.
  - Not flipped: rows that also need the circle, another pack, degrees, the letters s or θ, inequations, or the pair chips. `gaps.py --write` is the coordinator's.
