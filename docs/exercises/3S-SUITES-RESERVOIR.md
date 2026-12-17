# 3ème · Suites réelles · Un réservoir alimenté chaque jour

## Stage 0

`3s-suites-reservoir` · `analysis` · paper 4 · version `3s-suites-reservoir-0.1.0` · `reviewed: false`

[Original exercise and correction](../content/other-ai-test/batch2_sources/RESERVOIR.md) · [Exact calculation](../content/other-ai-test/batch2_sources/check_reservoir.py) · [Board and practice checks](../../src/content/help/3s-suites-reservoir.test.ts)

Under [T8](../content/SHARING.md), the same paper fits four 3ème chapters. Leave the section field out. The intended destinations are `3s-m.limites-de-suites-reelles`, `3s-se.limites-de-suites-reelles`, `3s-st.suites-reelles` and `3s-si.suites-reelles`. Registration is deferred.

Use one board per printed question or subquestion. The seven boards separate the algebraic proof, explicit expressions, limits and sign argument so each has three or four steps. Students need only the geometric sequence formula, its finite sum and the limit of a power. Comparing adjacent days avoids logarithms. No induction or new engine feature is required. All questions are available.

The warm-up checks the fraction left after withdrawal, order of operations, a zeroth power and the number of summands when counting from zero.

## Exercice 4 — Un réservoir alimenté chaque jour

Un réservoir contient initialement 39 litres d’eau. Chaque jour, on retire le tiers de l’eau présente, puis on ajoute 4 litres. On note uₙ le volume d’eau, en litres, après n jours. Ainsi, u₀ = 39.

1. Justifier que uₙ₊₁ = (2/3)uₙ + 4 pour tout n ∈ ℕ. Calculer u₁ et u₂.
2. On pose vₙ = uₙ − 12 pour tout n ∈ ℕ.
   a) Montrer que (vₙ) est géométrique. Préciser sa raison et son premier terme.
   b) Exprimer vₙ puis uₙ en fonction de n.
3. a) Déterminer les limites de (vₙ) et de (uₙ). Interpréter ce dernier résultat.
   b) Calculer uₙ₊₁ − uₙ en fonction de n et en déduire le sens de variation de (uₙ).
4. On pose Sₙ = v₀ + v₁ + … + vₙ. Exprimer Sₙ en fonction de n, puis calculer sa limite.
5. À partir de quel jour le volume d’eau reste-t-il strictement inférieur à 18 litres ? Justifier la réponse.

## Board and exact results

| Board | Paper | Template | Student work and deciding fact |
|---|---|---|---|
| `sr4Q1` | 1 | `seq_terms` | Choose the withdrawal before the addition. Write u₁ = 30 and u₂ = 24. Each day retains two thirds of the previous volume. |
| `sr4Q2a` | 2.a | `seq_basic` | Choose the shift of both indices. Factor (2/3)uₙ − 8 to get vₙ₊₁ = (2/3)vₙ and calculate v₀ = 27. |
| `sr4Q2b` | 2.b | `seq_lines` | Choose n multiplications from rank zero. Write vₙ = 27(2/3)ⁿ then add back 12 to get uₙ. |
| `sr4Q3a` | 3.a | `seq_lines` | Choose 0 < 2/3 < 1. Give the two limits, 0 and 12. Choose the interpretation that the volume approaches 12 litres from above. |
| `sr4Q3b` | 3.b | `seq_lines` | From 2.b, uₙ − 12 = 27(2/3)ⁿ > 0. Write the change as −9(2/3)ⁿ and compare it with zero. Choose strict decrease. |
| `sr4Q4` | 4 | `seq_lines` | Choose n + 1 terms. Write Sₙ = 81(1 − (2/3)ⁿ⁺¹). Give the limits of the power and the sum, 0 and 81. |
| `sr4Q5` | 5 | `seq_terms` | Reuse u₂ and strict decrease. Write u₃ = 20 and u₄ = 52/3. Since 52/3 < 18 < 20, choose day four and justify all later days by monotonicity. |

## Values

Each key below calls `countExpr` with the given expression. The sequence graphs verify the recurrence, ratio, powers and sums separately. The independent fraction check verifies the identities for n from 0 through 100 and finds the first strict crossing at n = 4.

| Key | Expression | Result |
|---|---|---:|
| `n0` | `2-2` | 0 |
| `n1` | `1` | 1 |
| `n2` | `2` | 2 |
| `n3` | `3` | 3 |
| `n4` | `4` | 4 |
| `n8` | `8` | 8 |
| `n9` | `27/3` | 9 |
| `n12` | `3*4` | 12 |
| `n14` | `14` | 14 |
| `n16` | `16` | 16 |
| `n18` | `18` | 18 |
| `n20` | `2*24/3+4` | 20 |
| `n21` | `21` | 21 |
| `n24` | `2*30/3+4` | 24 |
| `n26` | `2*39/3` | 26 |
| `n27` | `39-12` | 27 |
| `n30` | `2*39/3+4` | 30 |
| `n39` | `39` | 39 |
| `n48` | `48` | 48 |
| `n52` | `2*20+3*4` | 52 |
| `n64` | `64` | 64 |
| `n81` | `27*3` | 81 |

## Practice submissions

A starts at 64 and maps x to x/2 + 8. Its fixed point is 16. B starts at 3 and maps x to x/3 + 14. It approaches 21 from below, reversing the sign of the difference and giving a negative sum of offsets. For each set vₙ is the offset from that set’s fixed point. The last pair asks only for the two exact volumes.

| Board | A · decreasing | B · increasing |
|---|---|---|
| `sr4Q1` | `u(1)=64/2+8=40`<br>`u(2)=40/2+8=28` | `u(1)=3/3+14=15`<br>`u(2)=15/3+14=19` |
| `sr4Q2a` | `v(n+1)=u(n+1)-16=u(n)/2-8=(u(n)-16)/2=(1/2)v(n)`<br>`v(0)=64-16=48` | `v(n+1)=u(n+1)-21=u(n)/3-7=(u(n)-21)/3=(1/3)v(n)`<br>`v(0)=3-21=-18` |
| `sr4Q2b` | `v(n)=48(1/2)^n`<br>`u(n)=16+48(1/2)^n` | `v(n)=-18(1/3)^n`<br>`u(n)=21-18(1/3)^n` |
| `sr4Q3a` | `lim(n→+∞)v(n)=0`<br>`lim(n→+∞)u(n)=16` | `lim(n→+∞)v(n)=0`<br>`lim(n→+∞)u(n)=21` |
| `sr4Q3b` | `u(n+1)-u(n)=-24(1/2)^n`<br>`u(n+1)-u(n)<0` | `u(n+1)-u(n)=12(1/3)^n`<br>`u(n+1)-u(n)>0` |
| `sr4Q4` | `S(n)=96(1-(1/2)^(n+1))`<br>`lim(n→+∞)(1/2)^(n+1)=0`<br>`lim(n→+∞)S(n)=96` | `S(n)=-27(1-(1/3)^(n+1))`<br>`lim(n→+∞)(1/3)^(n+1)=0`<br>`lim(n→+∞)S(n)=-27` |
| `sr4Q5` | `u(3)=28/2+8=22`<br>`u(4)=22/2+8=19` | `u(3)=19/3+14=61/3`<br>`u(4)=61/9+14=187/9` |

## Checks and review

Run `python3 -I docs/content/other-ai-test/batch2_sources/check_reservoir.py`, `node --import tsx tools/exercise/check.ts 3s-suites-reservoir --stage 3` and the focused Jest file linked above. The checks cover 15 written lines, 8 choices, 14 practice submissions and 23 help ladders with three prepared questions each. The custom error diagnoses cover an inverted ratio, a shifted exponent, a reversed offset, two incorrect sequence limits, a reversed difference, an omitted summand and an incorrect sum limit.

The teacher still needs to review the Tunisian Arabic, including the language for offsets and the threshold. Integration, play tests and simulator checks remain separate.

## Tutor notes

- **sr4Q1.** Use `FunctionPlot` for the example line y = x/2 + 5. Read the next height at 16, then reuse 13 as the next input. The added amount stays intact.
- **sr4Q2a.** Show the offset from height 10 on `FunctionPlot` for 10 + 32(1/2)ˣ. Switch to the offset alone to see the factor of one half.
- **sr4Q2b.** Use the three marked points on `FunctionPlot` for 32(1/2)ˣ. Count the two gaps to explain why the initial term has exponent zero.
- **sr4Q3a.** Compare the two `FunctionPlot` curves for 32(1/2)ˣ and 10 + 32(1/2)ˣ. The offset tends to zero and the shifted volume stays above its limiting height.
- **sr4Q3b.** Point to consecutive heights on the shifted curve. On `FunctionPlot` for −16(1/2)ˣ, the changes stay below the horizontal axis even as their magnitude shrinks.
- **sr4Q4.** Show `FunctionPlot` for 64(1 − (1/2)ˣ⁺¹). The point at zero already includes the first summand. Use the vanishing power to explain the upper limit.
- **sr4Q5.** On `FunctionPlot` for 11 + 80(1/2)ˣ, the marked heights 21 and 16 straddle 17. Use the earlier monotonicity result to extend the comparison to every later day.
