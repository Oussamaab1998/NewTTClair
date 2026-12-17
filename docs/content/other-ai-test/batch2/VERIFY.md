# Batch 2 — verification (2026-12-16/17)

Exercises: 3s-suites-reservoir, 4s-etude-ex1, 4s-ct-cpx-2, 4s-ct-cpx-3, 4s-ct-cpx-4. `reviewed: false` on all five.

## Verdict

**Ready for the app, waiting only for the simulator pass and the teacher reading.** One wording point for the teacher (the module) and one app-wide reading gap (below).

## Checks

| Check | Result |
|---|---|
| `npm run check:exercise -- <id>` | «Ready» for all 5 (stage 4 was missing; play tests written, see below) |
| Chapters against the plan slots | exact. cpx-2: 4s-se/4s-st équations à coefficients complexes + 4s-si nombres complexes; cpx-3 and cpx-4: 4s-m/se/st nombres complexes; etude-ex1 = index `4s-aa-etu-1` (se/st/si étude de fonctions) |
| 3s-suites-reservoir sharing (own exercise, no index entry) | 3s-m/se limites de suites, 3s-st/si suites réelles. Fits rule T8: geometric sequence, its sum, its limit and u(n+1)=a·u(n)+b are core in all four. No logarithm needed (Q5 compares adjacent days) |
| Source check scripts | `check_reservoir.py` (n = 0..100, exact fractions), `check_etude_fonctions.py` 8,826, `check_complexes.py` 392: all pass |
| Answers against the corrigé | all equal. Reservoir: u₁ = 30, u₂ = 24, v₀ = 27, q = 2/3, limits 0 and 12, uₙ₊₁ − uₙ = −9(2/3)ⁿ, Sₙ → 81, u₄ = 52/3 < 18. Étude: limits, a = 1, b = −1, c = 4, sign of 4/(x+1), f′, −6 and 2, symmetry sum −4, T: y = −3x + 3, solution counts 2/1/0/1/2. cpx-2: roots 1, 2 + i, 3i; −4i; D = −1 + 2i; area 4; Ω = (1 + 3i)/2, r = √10/2. cpx-3: 2e^(iπ/6), 2e^(iπ/2), π/3, c = 2√3e^(iπ/3), a⁶ = −64. cpx-4: 2e^(iπ/3), 2e^(−iπ/6), −i, c = 2√2e^(iπ/12), cos/sin π/12 and 7π/12, c⁶ = 512i |
| Answers computed (hard rule 1) | yes: function values by `fnAt`, sequences from u₀ and the recurrence, complex refs evaluated |
| French twins | every derja sentence has one (5,571; the 5 titles carry `fr`) |
| Play tests | **written 2026-12-16** (none existed): 125 tests, all pass. Every question in paper order, right cards, 3 levels of help, wrong cards, a wrong line, recipe, both practices; every known mistake named (cards with their own feedback; wrong lines and wrong limit values on their own step) |
| lint, tsc, full suite | lint 0 errors; tsc clean; 149 + 490 suites pass |

## For the teacher / owner

1. **«الطول» for the module.** The three complexes exercises say «الطول» 192 times (cpx-2 38, cpx-3 73, cpx-4 81), and «المسافة من الأصل» once, where the twin says «module». Our own 4s-ct-cpx-1 keeps «module» in French (34 times, D122). Same in batch 1's 3s-complexes-ex3. Also «المميّز» (22 times) for le discriminant in cpx-2.
2. **App-wide, not this batch:** on function steps the line reader does not read `f(…)`, `f'(…)` or `y = …`. «y=-3x+3», «f'(0)=-3», «f(-3)=-6», «f(x)-(x-1)=4/(x+1)» come back «unreadable»; only the written-out calculation is credited (`(-3)(x-0)+(3)=-3x+3`). Our own 3s-etude-ex3 does the same (`y=-3x-2`, `f'(-1)=-3`, `f(-1)=1` unreadable). The reservoir has the same gap with `v` inside a calculation (`S(n)=v(0)(1-(2/3)^(n+1))/(1-2/3)`). A student writing the natural form gets nothing. This is engine work for its own task.
3. 4s-etude-ex1 eu1Q3b (variation table) and eu1Q5 (tangent) give the template no `topForms` / `slopeForms` / `valueForms`, which our own exercises give. Not wrong; fewer accepted forms.

## Not done

Simulator pass; teacher reading.
