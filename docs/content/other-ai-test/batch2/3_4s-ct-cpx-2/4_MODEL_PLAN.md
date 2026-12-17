# 4. The finished plan doc of 4s-ct-cpx-1, the model for yours

Several repo files merged into one upload. Each starts with a line
«===== FILE: <repo path> =====».

===== FILE: docs/exercises/4S-CT-CPX-1.md =====
# 4s-ct-cpx-1

- Chapters: `4s-si.nombres-complexes`, `4s-se.equations-a-coefficients-complexes`, `4s-st.equations-a-coefficients-complexes` (the three slots of `docs/exercises/index/4s-complexes-transformations.json`). A shared exercise: no `section` line in its JSON.
- Subject: analysis (the tool refuses `complex` while its phase is «waiting»; pack F and G pilots did the same)
- Source: our own exercise, `docs/exercises/4s/4s-complexes-transformations/COMPLEXES.md#exercice-1` (check script `check_complexes.py`; re-solved in `docs/content/a6/4s-complexes-transformations.md`: all values agree)
- Models: `3s-gp-tr-6` (the generator scripts), `src/method/templatesComplex.ts` and `templatesComplexGeo.ts` (pack J)
- Pack J pilot (D128), session pack-j-prep, 2026-12-12. Generator scripts in the side-session notes folder `pack-j-prep/cpx1/` (`graphs.py` holds every graph and the right lines; `run.sh <stage>` rebuilds and checks).
- Stage: 4 done on 2026-12-12 (registered by the coordinator; play test 28/28; tutor notes in `src/ai/packs/notes.ts`; `check:exercise` says «Ready»). Next: stage 5 (npm run check, the simulator), by the coordinator.

## Stage 0: the plan

The owner answered pack J on 2026-12-12: «A, keep defaults» (docs/DECISIONS.md D128, `docs/content/PACK_J_PLAN.md` (e)). The coordinator ordered this pilot. Nothing new for the shared code beyond pack J itself; the defaults are used.

### The exercise, as printed

1) a) Vérifier que (1 + 5i)² = −24 + 10i.
   b) Résoudre dans ℂ l'équation (E) : z² − (3 + i)z + 8 − i = 0.
2) Le plan est rapporté à un repère orthonormé direct (O, u⃗, v⃗). On considère les points A, B et C d'affixes respectives z_A = 2 + 3i, z_B = 1 − 2i et z_C = −4 − i.
   a) Placer les points A, B et C.
   b) Calculer BA et BC.
   c) Calculer (z_C − z_B)·conj(z_A − z_B). En déduire que le triangle ABC est rectangle et isocèle en B.
3) Déterminer l'affixe du point D tel que ABCD soit un carré. Calculer OD.
4) Soit Γ l'ensemble des points M d'affixe z tels que |z − 2 − 3i| = |z − 1 + 2i|.
   a) Montrer que Γ est la médiatrice du segment [AB].
   b) Montrer qu'une équation cartésienne de Γ est x + 5y − 4 = 0.
   c) Vérifier que le centre Ω du carré ABCD appartient à Γ.

No `statement`. Three paper parts: question 1 (intro: the equation (E)), questions 2 and 3 (intro: the three affixes), question 4 (intro: the condition of Γ).

### The numbers (engine)

Every value is checked by its template when the graph is built (a goal that is not the ref, solutions that are not the roots, δ² ≠ Δ, a false claim or set card, a plane chain whose goal is not the start's set: the exercise does not load).

| Question | Template, engine call | Result |
|---|---|---|
| 1a | `cx_lines` ref (1+5i)², goal −24+10i, `given` | equal |
| 1b | `cx_equation` formula road, coefficients 1, −(3+i), 8−i | Δ = −24 + 10i, δ = 1 + 5i, S = {2 + 3i ; 1 − 2i} (polyRoots) |
| 2a | `cx_geometry` `place` on [−5, 4] × [−3, 5] | A(2 ; 3), B(1 ; −2), C(−4 ; −1), each on a crossing |
| 2b | `cx_geometry` steps \|z_A − z_B\|, \|z_C − z_B\| | √26, √26 |
| 2c | step (z_C − z_B)·conj(z_A − z_B) (form imaginary); G1 claim «ABC rectangle isocèle en B» | 26i; the claim holds on the figure |
| 3 | steps z_A + z_C − z_B, \|−3 + 4i\| | −3 + 4i, 5 |
| 4a | set card médiatrice of [AB], sampled | true (circle of centre A through B and line (AB) false) |
| 4b | step with `plane` start \|z − 2 − 3i\| = \|z − 1 + 2i\|, goal x + 5y − 4 = 0 | the goal holds the start's points (proportional at 8 samples) |
| 4c | steps (z_A + z_C)/2, −1 + 5 × 1 − 4 | −1 + i, 0 |

Each question but 4a has two similar questions on the same template (own numbers; the twist of 4b is a circle, of 4c a point not on Γ). 4a is only picks, so a similar question would leave him nothing to write: it has none (4b's similars practise the same sets). All 27 graphs build and every right line is credited (dry run in `pack-j-prep/cpx1/graphs.py`).

### The steps (plan cards)

- 1a: idea (pick the identity), step1 (the line), conclude (pick).
- 1b: idea (pick the method: Δ, δ² = Δ, the formula), delta, sqrt, roots (lines), conclude (pick S). Uses r_Q1a.
- 2a: idea (pick: a + ib gives (a ; b)), place (the ComplexPlane in place of the pad; his line `A(2;3) B(1;-2) C(-4;-1)`), conclude (pick).
- 2b: idea (pick BA = |z_A − z_B|), step1 (BA), step2 (BC), conclude.
- 2c: idea (pick: Re of the product is the scalar product), step1 (26i), claim (line «ABC rectangle isocèle en B», judged by G1), conclude. Uses r_Q2b.
- 3: idea (pick AB⃗ = DC⃗), step1 (z_D), step2 (OD), conclude. Uses r_Q2c.
- 4a: idea (pick: the moduli are AM and BM), set (pick the set, tested by sampling), conclude (pick the ⟺ chain).
- 4b: idea (pick |x + iy|² = x² + y²), step1 (the ⟺ chain in x and y), conclude.
- 4c: idea (pick: Ω is the midpoint of [AC]), step1 (z_Ω), step2 (−1 + 5 × 1 − 4 = 0), conclude. Uses r_Q3, r_Q4b.

### What is new

- Built in pack J for this pilot (shared code, pack J's own files): the plane chain of `complexLine.ts` (`ComplexSpec.plane`, a ⟺ chain in x and y with z = x + iy; |A| = |B| and |A| = r stand for their squares), the `plane` step arg of `cx_geometry`, and `place` optional in `ComplexPlane` (a picture for the help levels). Tests in `src/method/packJ3.test.ts` and `ComplexPlane.test.tsx`.
- 15 misconceptions in `4s-ct-cpx-1.misconceptions.json` (`cpx1_*`, pick-card mistakes; the line slips are pack J's shared `mut.cx_*`).
- The help pictures are `ComplexPlane` drawn read-only (no point to place).

## Decisions

- δ, Γ and vectors are written as plain characters in math (δ, Γ, AB⃗): the app's math reader has no `\delta`, `\Gamma` or `\overrightarrow`.
- The set of 4a stays a pick (its cards are tested by sampling); drawing a set on the plane is not built. 4a has no similar questions (stage 4: the board cannot end a similar question with nothing to write).
- Stage 4: a similar question's placing line (2a) was not judged by the review (`reviewLine` in `src/method/frame.ts` had no case for placed points): a small case added, so the placing steps of packs C and J are credited on similar questions too. The play tests of the 8 other exercises with placing steps pass.
- 2c's justification is the scalar product (Re of z·conj(w)), as the a6 review asked; SI has no argument.

## Tutor notes

- **1a** ((1 + 5i)²): expand with (a + b)² = a² + 2ab + b², then i² = −1 and group the real and the coefficient of i. Picture: ComplexPlane with the points i and −1 (i² lands on −1). Typical mistakes: i² = 1 (26 + 10i), the double product forgotten.
- **1b** (z² − (3 + i)z + 8 − i = 0): Δ = b² − 4ac = −24 + 10i, then δ with δ² = Δ from 1a (never √Δ of a complex), then z = (−b ± δ)/2. Picture: ComplexPlane with the two roots as points. Typical mistakes: √ on a complex Δ, b² + 4ac, roots not divided by 2.
- **2a** (placing A, B, C): a + ib is the point (a ; b), the real on the horizontal axis. Component: ComplexPlane (the student places, the affix is written under the plane). Typical mistakes: coordinates swapped, the sign of −2i dropped.
- **2b** (BA and BC): BA = |z_A − z_B| = √(a² + b²) of the difference. Picture: ComplexPlane with the two segments from B. Typical mistakes: |z_A| − |z_B|, the root forgotten (26).
- **2c** (the product and ABC): conj changes the sign of i; (−5 + i)(1 − 5i) = 26i; Re(z·conj(w)) is the scalar product, so imaginary pure non-zero means (BA) ⊥ (BC); with BA = BC, rectangle isocèle en B. Picture: ComplexPlane with the triangle. Typical mistakes: «real means right angle», only «rectangle».
- **3** (D and OD): ABCD is a parallelogram (AB⃗ = DC⃗), so z_D = z_A + z_C − z_B = −3 + 4i, OD = |z_D| = 5. Picture: ComplexPlane with the square. Typical mistakes: z_A + z_B − z_C (wrong order), OD = 25.
- **4a** (Γ the médiatrice): |z − z_A| = AM, |z − z_B| = BM, AM = BM is the médiatrice, written as a ⟺ chain. Picture: ComplexPlane with [AB], its médiatrice and a circle for contrast. Typical mistakes: a circle, the line (AB).
- **4b** (x + 5y − 4 = 0): z = x + iy, square the moduli, expand, x² and y² cancel, divide by −2. The board judges each ⟺ link. Picture: ComplexPlane with the médiatrice as a line. Typical mistake: |x + iy| = x + y.
- **4c** (Ω on Γ): Ω is the midpoint of the diagonal [AC]: z_Ω = −1 + i, then −1 + 5 × 1 − 4 = 0. Picture: ComplexPlane with the square, its diagonals and the centre. Typical mistake: the midpoint of a side.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.

