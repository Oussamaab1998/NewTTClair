# 3s-gp-ps-1

- Chapter: `3s-m.produit-scalaire-dans-le-plan` (Produit scalaire dans le plan, year 3s, mathematiques). The same
  exercise fills `3s-se.produit-scalaire-dans-le-plan`, `3s-st.produit-scalaire-dans-le-plan` and `3s-si.produit-scalaire`.
- Subject: analysis (the board of the method lessons).
- Source: our own exercise, «Exercice 1 — Al-Kashi, projection orthogonale, médiane, lignes de niveau» of
  `docs/exercises/3se/T2_CH01_PRODUIT_SCALAIRE_PLAN.md`. D128 phase A; its values are checked by `docs/exercises/3se/check_t2_ch01.py`.
- Pack: V, built on slice V4's pieces (`docs/content/PACK_V_PLAN.md` (c)). It is the second exercise of these chapters, after
  the pilot 3s-gp-ps-3. There was no stop for the owner's yes: the coordinator's brief and the D128 defaults apply.
- Stage: 3 passed (`npm run check:exercise -- 3s-gp-ps-1 --stage 3 --fast`); it waits to be registered.
- Generator (outside the repo): `pack-v/ps1/` in the shared notes folder.
  - `q.py` holds the questions, `mis.py` the misconceptions.
  - `gen_ex.py`, `gen_trips.py`, `gen_notes.py` and `gen_help.py` (with `help_a/b/c.py`) write the files.
  - `./run.sh <stage>` runs them and the check.
  - The stage 4 play test is drafted in `play.test.ts`.

## The exercise

AB = 4, AC = 6, angle BAC = π/3; I is the midpoint of [BC]. On the figure, H is the foot from C on (AB), K the foot
from A on (BC), and M is free.

| Q | Asked | Template | Lines he writes | Reason card |
|---|---|---|---|---|
| 1.a | AB·AC | `ps_values` | 4 × 6 × cos(π/3) = 12 | — |
| 1.b | BC | `ps_values` | BC² = 16 + 36 − 24 = 28; BC = 2√7 | `gl.al-kashi` |
| 2.a | BA·BC, CA·CB | `ps_values` | (16 + 28 − 36)/2 = 4; (36 + 28 − 16)/2 = 24 | `gl.al-kashi` (at B) |
| 2.b | the three angles acute | — | **«Bientôt»**: a claim on three products (tpl.geo_claims) | — |
| 2.c | cos ABC, cos ACB, the angles | `ps_values` (angles β, γ) | cos β = 4/(4 × 2√7) = √7/14; cos γ = 2√7/7; the angles ≈ 1,38 and 0,71 rad are a pick | — |
| 3.a | AH, the position of H | `ps_values` | AB·AH = AB·AC = 12; AH = 12/4 = 3; H on [AB] (a pick) | `gl.projete-produit-scalaire` |
| 3.b | CH, the area | `ps_values` | CH² = 36 − 9 = 27; CH = 3√3; 1/2 × AB × CH = 6√3 | — |
| 3.c | BK, AK | `ps_values` | BC·BK = BC·BA = 4; BK = 2√7/7; AK² = 16 − 4/7; AK = 6√21/7 | `gl.projete-produit-scalaire` |
| 4.a | AI | `ps_values` | AI² = (52 − 14)/2 = 19; AI = √19 | `gl.mediane` |
| 4.b | AI·BC, KI | `ps_values` | 1/2(AB + AC)·(AC − AB) = 1/2(AC² − AB²) = 10; KI = 10/(2√7) = 5√7/7 | — |
| 5.a | MB·MC = MI² − 7 | `ps_values` (M free) | (MI + IB)·(MI − IB) = MI² − IB² = MI² − 7 | — |
| 5.b | Γ = {M : MB·MC = 12}, A ∈ Γ | `set_cards` | MI² − 7 = 12 ⟺ MI = √19 (a pick); AB·AC = AI² − 7 = 19 − 7 = 12; the circle of centre I, radius √19 (a set card) | — |
| 5.c | Δ = {M : AM·AB = 12}, C ∈ Δ | `set_cards` (M free) | AB·AM = AB·(AH + HM) = 12 + AB·HM; the perpendicular to (AB) at H, i.e. (CH) (a set card) | — |

All values come from the engine: `src/engine/scalarProduct.ts`, on the figure's 6 positions. Every card of every pick
and every similar question is checked when the graph is built. The similar questions use two triangles of their own:
- RST with RS = 5, RT = 4, angle π/3;
- RST with RS = 4, RT = 3, angle 2π/3 (the twist: an obtuse angle, F outside [RS]).

## Decisions (defaults taken, listed for the owner)

- 2.b is «Bientôt». «The three angles are acute» is a claim on three signs, which needs tpl.geo_claims (not built).
- 5.b and 5.c are built with V4's `set_cards` on the figure, not with V2's repère (the paper has no coordinates). Each set card is checked by sampling. In 5.b, the step «MI = √19» is a pick (MI² − 7 = 12 has no line on the board). A line from 1.a alone (AB·AC = 12) is credited too.
- 2.c:
  - The angles are named β = ABC and γ = ACB on the board; the pad has β and γ keys.
  - The approximations (≈ 1,38 rad, ≈ 0,71 rad) are a picked card: the board has no «≈» line.
- 3.b: the area is the line «1/2 × AB × CH = …» («Aire» is not a word the board reads).
- 1.b and 4.a: a lone value line («AI = √19») is credited. The figure fixes the value, and the theorem is the idea card.

## Tutor notes

- 1.a: the cosine left out (24), the sine (12√3), AB·AC typed without arrows.
- 1.b: Pythagore in a triangle that is not right-angled (√52); BC = 28 (the square kept).
- 2.a: the product at A reused (12 and 12); the wrong side subtracted; the half forgotten (8 and 48).
- 2.c: the quotient upside down, degrees instead of radians, the two angles swapped.
- 3.a and 3.c: AH = AC (the hypotenuse), H outside [AB], the projection on the wrong line.
- 3.b: the wrong hypotenuse (3√5), the area without its half (12√3).
- 4.a: BC² not halved (√12), AI = BC/2 (√7).
- 5.b: the radius taken as 19, the − 7 dropped (MI² = 12), a line instead of a circle.
- 5.c: H taken as the midpoint of [AB] (the médiatrice), Chasles reversed, the line (AC).
- 4.b: →BC = →AB − →AC (the sign), the half forgotten (20).
- 5.a: IB² taken as BC² (MI² − 28), (a + b)(a − b) = a² + b² (MI² + 7). The line is checked for every M.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
