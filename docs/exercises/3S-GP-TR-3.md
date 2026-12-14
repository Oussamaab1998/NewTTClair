# 3s-gp-tr-3

- Chapters: `3s-m.trigonometrie` (Trigonométrie, year 3s), and per the index also `3s-se.trigonometrie`, `3s-st.equations-trigonometriques`, `3s-si.trigonometrie`. A shared exercise: no `section` line in its JSON. The coordinator registers it.
- Subject: analysis
- Source: our own exercise, `docs/exercises/3se/T2_CH03_TRIGONOMETRIE.md#exercice-3` (check script `check_t2_ch03.py`)
- Models: `3s-gp-tr-6` (the pack F pilot, same generator), `src/method/templatesTrig.ts`
- Pack F2 (D128 phase D), session pack-f-prep, 2026-12-12: the circle's own test (`comp.TrigCircle`, mockup A). Generator scripts in the side-session notes folder `pack-f-prep/tr3/`.
- Stage: 3 (stages 1 to 3 with `--fast`), then «ready to register»

## Stage 0: the plan

The owner answered pack F on 2026-12-12: «A, keep defaults» (docs/DECISIONS.md D128, `docs/content/PACK_F_PLAN.md` (e)). The coordinator asked for this exercise as the circle's own test. No owner question: the defaults are used.

### The exercise, as printed

Le plan est muni d'un repère orthonormé direct (O, i, j) ; 𝒞 est le cercle trigonométrique.

1. Déterminer la mesure principale de chacun des réels suivants, puis placer sur 𝒞 les points qui leur sont associés : 47π/6, −22π/3, 1001π/4.
2. Simplifier, pour tout réel x (et, pour B, pour tout x tel que cos x ≠ 0) :
   - A(x) = cos(π − x) + sin(π/2 + x) + cos(3π + x) − sin(5π/2 − x)
   - B(x) = sin(−x) + sin(π − x) + tan(π + x) × cos x
3. a) Montrer que cos(7π/12) = −cos(5π/12) et cos(11π/12) = −cos(π/12).
   b) Montrer que cos(5π/12) = sin(π/12).
   c) En déduire la valeur de S = cos²(π/12) + cos²(5π/12) + cos²(7π/12) + cos²(11π/12).
4. Résoudre :
   a) 2cos x + 1 = 0, dans [0, 2π[ ;
   b) 2 sin x − √3 = 0, dans ]−π, π] ;
   c) tan x = −1, dans ]−π, π] ;
   d) 2cos 2x = √2, dans ℝ, puis dans [0, π].

The single part's intro has the math line x ∈ ℝ, because the analysis check needs a math line in each opening. Question 2 is played as two board questions, `2 (A)` and `2 (B)`, because `fn_rewrite` rewrites one expression.

### The numbers (engine)

| Question | Engine call | Result |
|---|---|---|
| 1 | `trig_circle` A 47π/6, B −22π/3, C 1001π/4, `measures: true`, `idea: false` | principal measures −π/6, 2π/3, π/4; each on a graduation of π/12 |
| 2 (A) | `fn_rewrite` cos(π − x) + sin(π/2 + x) + cos(3π + x) − sin(5π/2 − x), target −2cos x, `given: false` | equal for every x; 0 is known wrong |
| 2 (B) | `fn_rewrite` sin(−x) + sin(π − x) + tan(π + x)·cos x, target sin x | equal where cos x ≠ 0; −sin x and 3 sin x are known wrong |
| 3.a | `trig_exact` cos(7π/12) → −cos(5π/12), `more` cos(11π/12) → −cos(π/12), `keepTrig`, `given` | equal; cos(5π/12) and cos(π/12) known wrong |
| 3.b | `trig_exact` cos(5π/12) → sin(π/12), `keepTrig`, `given` | equal; cos(π/12) known wrong |
| 3.c | `trig_exact` S → 2 | 2; 0 and 1 known wrong |
| 4.a | `trig_solve` cos(x) = −1/2 on [0, 2π[, `inR: false` | {2π/3 ; 4π/3} |
| 4.b | `trig_solve` sin(x) = √3/2 on ]−π, π], `inR: false` | {π/3 ; 2π/3} |
| 4.c | `trig_solve` tan(x) = −1 on ]−π, π], `inR: false` | {−π/4 ; 3π/4} |
| 4.d | `trig_solve` cos(2x) = √2/2, in ℝ then on [0, π] | x = ±π/8 + kπ; {π/8 ; 7π/8} |

All values agree with the corrigé of the source file.

### Steps (plan cards)

- 1: measure, measure2, measure3 (lines «47π/6 ≡ −π/6 [2π]», with the ≡ [ ] keys), place (the TrigCircle replaces the pad: A, B, C on the graduations), conclude (pick).
- 2 (A), 2 (B): idea (pick), rewrite (line in x), conclude (pick).
- 3.a: idea (pick), compute, compute2 (lines), conclude (pick). 3.b and 3.c: idea, compute, conclude.
- 4.a to 4.c: reduce (pick), interval (S = {…}), conclude (pick). 4.d: reduce, solve (families, ℤ key), interval, conclude.

### What is new for the app

- `trig_circle` gets `idea: false`. A plan has at most 5 cards, so with three measures the first measure line leads. Three measures without it throw an engine error.
- Nothing else: the circle, the keys and the pair chips are pack F2 (docs/content/B1_CAPABILITIES.md).

## Decisions

- Question 2 is split into 2 (A) and 2 (B).
- Question 1 has no idea pick (the 5-card limit); its first measure card's hints say what to remove.
- Similar questions of 1 use `angle_measure` (measures only, no circle).

## Open questions

None (owner defaults).

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
