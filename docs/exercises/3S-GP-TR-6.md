# 3s-gp-tr-6

- Chapters: `3s-st.formules-trigonometriques` (Formules trigonométriques, year 3s), `3s-si.trigonometrie`. A shared exercise: no `section` line in its JSON.
- Subject: analysis
- Source: our own exercise, `docs/exercises/3s/3s-geometrie-plan/TRIGONOMETRIE.md#exercice-3--qcm-et-formules` (check script `check_trigonometrie.py`)
- Models: `1s-sys-1` (the generator scripts), `src/method/templatesTrig.ts` (pack F)
- Pack F pilot (D128 phase D), session pack-f-prep, 2026-12-12. Generator scripts in the side-session notes folder `pack-f-prep/tr6/`.
- Stage: 3 (stages 1 to 3 with `--fast`), then «ready to register»

## Stage 0: the plan

The owner answered pack F on 2026-12-12: «A, keep defaults» (docs/DECISIONS.md D128, `docs/content/PACK_F_PLAN.md` (e)). This exercise needs no screen. Parallel batch: nothing new for the shared code; the defaults are used.

### The exercise, as printed

Partie A — QCM. Pour chaque question, une seule des trois réponses est exacte. Indiquer laquelle, en justifiant.

1. Pour tout réel x, sin 2x cos 3x − cos 2x sin 3x est égal à : a) sin 5x, b) −sin x, c) sin x.
2. Pour tout réel x, cos(x + 7π/2) est égal à : a) sin x, b) −sin x, c) cos x.
3. cos²(π/8) − sin²(π/8) est égal à : a) √2/2, b) 1, c) 1/2.
4. Pour tout réel x, (sin x + cos x)² est égal à : a) 1, b) 1 + sin 2x, c) 1 + cos 2x.

Partie B. a est un réel de ]π/2, π[ tel que sin a = 3/5.

1. Calculer cos a et tan a.
2. Calculer sin 2a, cos 2a et tan 2a.
3. Calculer cos(a + π/3) et sin(a − π/4).

No `statement`. Each part's `intro` holds its object: Partie A has the math line x ∈ ℝ (the analysis check needs a math line in each opening), and Partie B has sin a = 3/5.

### The numbers (engine)

| Question | Engine call | Result |
|---|---|---|
| A1 | `fn_rewrite` sin(2x)cos(3x) − cos(2x)sin(3x), target −sin x, `given: false` | equal for every x; sin 5x and sin x are known wrong |
| A2 | `fn_rewrite` cos(x + 7π/2), target sin x | equal; −sin x is known wrong |
| A3 | `trig_exact` cos²(π/8) − sin²(π/8), target √2/2 | equal; 1 is known wrong |
| A4 | `fn_rewrite` (sin x + cos x)², target 1 + sin 2x | equal; 1 is known wrong |
| B1 | `trig_exact` angle a (sin 3/5, ]π/2, π[), cos a → −4/5, sign cos a < 0, `more` tan a → −3/4 | engine values |
| B2 | `trig_exact` sin 2a → −24/25, `more` cos 2a → 7/25, tan 2a → −24/7 | engine values |
| B3 | `trig_exact` cos(a + π/3) → −(4 + 3√3)/10, `more` sin(a − π/4) → 7√2/10 | engine values |

Every value is checked by the template at load (`exactSpec`: each goal equal to its ref, each known wrong really wrong).

### The steps (plan cards)

- A1, A2, A4 (`fn_rewrite`): idea (pick the formula), rewrite (a line), conclude (pick the letter).
- A3 (`trig_exact`): idea, compute (a line), conclude.
- B1: idea, sign (pick: cos a < 0), compute (cos a), compute2 (tan a), conclude.
- B2: idea, compute (sin 2a), compute2 (cos 2a), compute3 (tan 2a), conclude. Uses r_B1.
- B3: idea, compute (cos(a + π/3)), compute2 (sin(a − π/4)), conclude. Uses r_B1.

### What is new

- `trig_exact` gets a `more` argument (at most 2 more values, nodes `value2` / `value3` on cards `compute2` / `compute3`), so that one question can ask for two or three values. It is in pack F's own file `src/method/templatesTrig.ts`, with a test in `src/method/packF.test.ts`. No shared file changed for this exercise.
- 15 misconceptions in `3s-gp-tr-6.misconceptions.json` (11 slips `mut.tr6_*`, 4 named mistakes).

## Decisions

- QCM questions are rewritten with `given: false`, so the three choices are not chips (the answer would leak).
- The help examples never use the exercise's numbers or its similars' numbers: A1 sin 4x cos x − cos 4x sin x, A2 sin(x + 9π/2), A3 π/6, A4 (cos x + 1)²; Partie B an angle b of ]π/2, π[ with sin b = 8/17.

## Tutor notes

- **A1** (sin 2x cos 3x − cos 2x sin 3x): the student must see the shape «sin × cos minus cos × sin» as sin(p − q) with p = 2x, q = 3x, then use sin(−x) = −sin x. Picture: FunctionPlot of sin on [−π, π] drawn by sign, to show that sin is odd. Typical mistake: sin 5x (the sum formula).
- **A2** (cos(x + 7π/2)): remove one full turn (7π/2 = 3π/2 + 2π), then cos(a + b) with cos(3π/2) = 0 and sin(3π/2) = −1. Picture: FunctionPlot of cos over several turns, to show the 2π period. Typical mistakes: removing 3π (a half turn changes the sign), sin(3π/2) = 1.
- **A3** (cos²(π/8) − sin²(π/8)): the difference of squares is cos 2a, not 1. Picture: FunctionPlot of cos 2x. Typical mistake: answering 1 (confusing with the sum of squares).
- **A4** ((sin x + cos x)²): expand with the double product, then sin² + cos² = 1 and 2 sin x cos x = sin 2x. Picture: FunctionPlot of sin²x + cos²x (a flat line at 1). Typical mistake: forgetting the double product and answering 1.
- **B1** (cos a and tan a): cos² a = 1 − sin² a, then the sign from the interval (cos a < 0 on ]π/2, π[), then tan a = sin a / cos a. Pictures: FunctionPlot of cos on [0, π] drawn by sign (the sign card), tan on ]π/2, π[. Typical mistakes: cos a = 4/5 (sign forgotten), tan as cos/sin.
- **B2** (sin 2a, cos 2a, tan 2a): use cos a = −4/5 from B1. sin 2a = 2 sin a cos a; cos 2a = cos² a − sin² a; tan 2a = sin 2a / cos 2a. Picture: FunctionPlot of cos 2x. Typical mistakes: sin 2a = 2 sin a, the factor 2 forgotten, the order of cos² − sin² reversed.
- **B3** (cos(a + π/3), sin(a − π/4)): the addition formulas with the known values of π/3 and π/4. Pictures: FunctionPlot of cos and sin on [0, π]. Typical mistakes: cos(a + b) = cos a + cos b, the wrong sign between the products.

## Open questions

None (defaults used, as the owner asked).

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
