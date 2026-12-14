# 3s-gp-ps-3

- Chapter: `3s-m.produit-scalaire-dans-le-plan` (Produit scalaire dans le plan, year 3s, mathematiques); the same
  exercise fills `3s-se.produit-scalaire-dans-le-plan`, `3s-st.produit-scalaire-dans-le-plan` and `3s-si.produit-scalaire`.
- Subject: analysis (the board of the method lessons)
- Source: our own exercise, «Exercice 3 — QCM et orthocentre» of `docs/exercises/3se/T2_CH01_PRODUIT_SCALAIRE_PLAN.md`
  (D128 phase A, values checked by `docs/exercises/3se/check_t2_ch01.py`).
- Pack: V, slice V4 (`docs/content/PACK_V_PLAN.md` (c)); owner defaults of the D128 note 2026-12-14 (no stop for a yes:
  the coordinator's brief).
- Stage: 3 passed (`npm run check:exercise -- 3s-gp-ps-3 --stage 3 --fast`), waits to register.
- Generator (outside the repo): the shared notes folder, `pack-v/ps3/` (q.py questions, mis.py, gen_ex.py, gen_trips.py,
  gen_help.py with help_m/a/b/c.py, `./run.sh <stage>`).

## The exercise

**Partie A — QCM** (one right answer of three, justified). ‖u‖ = 2, ‖v‖ = 3, u·v = −3.

| Q | Asked | Template | Lines he writes | Answer |
|---|---|---|---|---|
| A.1 | the angle θ of u and v | `ps_values` (named u, v; angle θ) | cos θ = u·v/(‖u‖ × ‖v‖) = −1/2; θ = cos⁻¹(−1/2) = 2π/3 | b) |
| A.2 | ‖u + v‖ | `ps_values` | ‖u + v‖² = 4 − 6 + 9 = 7; ‖u + v‖ = √7 | b) |
| A.3 | the triangle A(1, 2), B(3, −1), C(4, 4) | `ps_values` (its own figure, fixed coordinates) | →AB(2 ; −3), →AC(3 ; 2); AB·AC = 2 × 3 + (−3) × 2 = 0 | a) |
| A.4 | u·v = u·w ⇒ ? | `ps_values` (u, v, w) | u·(v − w) = u·v − u·w = 0 | b) |

**Partie B — Orthocentre.** AB = 4, AC = 3, angle BAC = π/3. K the foot of the height from C, H the orthocentre, M free.

| Q | Asked | Template | Lines | Reason card |
|---|---|---|---|---|
| 1.a | AB·AC | `ps_values` | 4 × 3 × cos(π/3) = 6 | — |
| 1.b | BC | `ps_values` | BC² = 16 + 9 − 12 = 13; BC = √13 | `gl.al-kashi` |
| 2.a | C ∈ Δ₁ | `ps_values` | AB·AC = 6 | — |
| 2.b | Δ₁ = height from C | `set_cards` | AB·AM = AB·(AC + CM) = 6 + AB·CM (for every M); the set card | — |
| 2.c | AK | `ps_values` | AB·AK = AB·AC = 6; AK = 6/4 = 3/2 | `gl.projete-produit-scalaire` |
| 3 | Δ₂ = height from B | `set_cards` | AC·AM = 6 + AC·BM; the set card | — |
| 4.a | AB·AH = AC·AH = 6 | `ps_values` | two value lines | — |
| 4.b | AH·BC = 0, the heights | `ps_values` + claim | AH·(AC − AB) = 6 − 6 = 0; (AH) ⊥ (BC) | — |

All values come from the engine (`src/engine/scalarProduct.ts` on the figure's 6 positions); every card of every pick,
every set card (sampled) and every similar question is checked when the graph is built.

## Decisions (defaults taken, listed for the owner)

- cos⁻¹ is written `arccos(x)` and shown «cos⁻¹», as tan⁻¹ is shown (pack A).
- AB·AC typed without arrows is read as the product of the lengths, and named (`mut.ps_lengths_product`).
- The scalar-product row (·, ‖□‖, cos, cos⁻¹, √, the power, π, θ) replaces the ∠ row on a scalar-product step.
- 4.a: «AB·AH = 6» alone is credited (H is fixed on the figure); the reason «H ∈ Δ₁» is the idea card.
- The QCM answers are the conclude cards; the lines are the justification.

## Tutor notes

- A.1: the trap is the sign of the cosine (π/3 instead of 2π/3) and the sine instead of the cosine.
- A.2: the double product forgotten gives √13 (answer c); the difference of the norms gives 1 (answer a).
- A.4: «simplify by u» (answer a) is the classic error; the counterexample u = (1, 0), v = (0, 1), w = (0, 2) refutes a) and c).
- 1.b: Pythagore in a triangle that is not right-angled; the sign before 2 AB·AC; BC = 13 (the square kept).
- 2.b and 3: the identity is checked for every M (6 positions), so a line true for one M only is refused.
  The set cards: médiatrice of [AB] (2.b), the height from C for Δ₂ (3).
- 2.c: a negative length, or AK = AC.
- 4.b: the heights said parallel, or H taken for the centre of gravity.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
