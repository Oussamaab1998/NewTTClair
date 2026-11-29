# C23 · Integer parameters inside lines (n, k, m, p, a)

Plan: [CAPABILITIES_PLAN.md](CAPABILITIES_PLAN.md) (C23). Gap G5 of the [audit](audit/REPORT.md). Engine only: no new screen. Status: design, nothing built, waiting for the owner's yes.

## The problem

Today a line is checked by `checkEquivalence` (`src/engine/expression/equivalence.ts`). It evaluates both sides at 12 fixed points and 24 random points of the declared variables (default `x`, in [−10, 10]), and calls them equal when every defined point agrees (relative tolerance 1e-9).

That works for a function of x. It does not work when a line also contains a whole number n, k, m, p or a that the exercise fixes as « pour tout n ≥ 2 », « p premier, p ≡ 2 [3] », « a ∈ ]0, 1[ ». Today such a letter is either refused by the parser or sampled as a real number in [−10, 10]. Then:
- n = −3.7 makes xⁿ undefined or meaningless;
- n! and C(n, k) don't exist;
- congruences need exact integers, not floats (5^(2n+1) overflows);
- « vrai pour m ≥ 2 » can't be told from « vrai pour tout m ».

The bac uses these letters in nearly every part B or C of an analysis exercise, and in arithmetic with a parameter. The audit found 34 sub-questions with no piece to check them, in 11 sessions. Examples:

| Session | Question | The line to check |
|---|---|---|
| 2024 C Ex4 | B2 | Fₙ₊₁(x) = −xⁿ⁺¹e^(1−x) + (n+1)Fₙ(x), n ≥ 1, x ≥ 0 |
| 2024 C Ex4 | B4 | Lₙ = e·n! (by induction) |
| 2020 C Ex4 | B3 | Fₙ′(x) = n f(xⁿ) |
| 2020 P Ex4 | II1b | 0 ≤ f(t)ᵏ ≤ e^(−kt) |
| 2019 P Ex4 | 3b | Sₙ(t) = (1 − t²ⁿ) g′(t) |
| 2026 C Ex2 | 4c | f′(x) = (n xⁿ⁺¹ − (n+1)xⁿ + 1)/(1 − x)², with f = 1 + x + … + xⁿ |
| 2026 C Ex2 | 2a, 4e | P(X = k) = C(n,k)(8/9)ᵏ(1/9)ⁿ⁻ᵏ; lim n·aⁿ = 0 for a ∈ ]0, 1[ |
| 2018 C Ex2 | 2, 3a | p(Fₙ) = ⅓((½)ⁿ⁻¹ + (⅔)ⁿ); a law whose values are n and 0 |
| 2018 P Ex4 | B2b, B5a | 2^(2m) ≡ 0 [8] for m ≥ 2; 3ⁿ ≡ −1 [16] for m ≥ 3 |
| 2020 P Ex3 | 2b | aₙ = 2·5ⁿ + 7 ≡ 257 [1000] for n ≥ 3 |
| 2022 C Ex3 | A2a, A2b | x^(p−1) ≡ 1 [p], p prime, p ≡ 2 [3] |
| 2023 C Ex4 | 3b, 3c | Pₙ(x) ≡ (x + (n+1)³)² [7]; x ≡ −(n+1)³ [7] when 7 ∤ n+1 |
| 2023 P Ex3 | 2b | x = 1 + (a+2)k, y = a − 1 + (a² + a − 1)k |

## The design

### 1. Parameters are declared by the question, with their domain

A question (or part) that uses a parameter lists it, next to its `variables`:

```json
"params": [
  { "name": "n", "kind": "int", "min": 1 },
  { "name": "k", "kind": "int", "min": 0, "max": "n" },
  { "name": "p", "kind": "prime", "min": 5, "where": "p ≡ 2 [3]" },
  { "name": "a", "kind": "real", "interval": "]0, 1[" }
]
```

- `int`: a whole number, with `min`, an optional `max` (a number or another parameter), and an optional `where` (a congruence or a parity: `n ≡ −1 [7]`, `n pair`).
- `prime`: a prime number, with the same options.
- `real`: a real parameter in an interval (a, λ, θ). Sampled like a variable, but only inside its interval.
- A `where` may use another parameter as its modulus: `{ "name": "a", "kind": "int", "min": 2, "where": "a ≡ −2 [d]" }` for « d divise a + 2 » (2023 P Ex3 1a). The engine samples d first, then values of a that satisfy it.
- `derived`: a letter defined from other parameters, `{ "name": "m", "kind": "derived", "value": "(p − 2)/3" }` for « p = 3m + 2 » (2022 C Ex3 A2b). It is never sampled on its own; the exercise's loader checks that it is a whole number on the whole domain.
- The domain is the exercise's own statement (« pour tout n ≥ 2 »), so it is written once, in the content, and every line of that part is checked on it.

### 2. New notations in the parser

| Written | Node | Evaluated as |
|---|---|---|
| uₙ, Fₙ(x), Iₙ, Lₙ (an index under a letter) | `indexed` (name, index, optional argument) | the exercise defines the family (below) |
| n! | `factorial` | exact for n ≤ 170, else undefined |
| C(n, k) or (n k) | `binomial` | exact |
| Σ from k = a to n of … | `sum` (index, from, to, body) | a loop, capped at 500 terms |
| ⁿ√t | `root` | t^(1/n) |
| a ≡ b [m] | a congruence relation (C12 owns the line; C23 gives it parameters) | exact integers (BigInt) |

Each is a parser node. Nothing is ever executed as code (hard rule 2), same as today.

### 3. Families are defined by the exercise, evaluated by the engine

An indexed family is declared once per exercise, in one of four forms the engine knows how to evaluate:
- explicit: `uₙ = (1/2)^n + 3`;
- recurrence: `u₀ = 1, uₙ₊₁ = f(uₙ)` (iterated);
- integral: `Fₙ(x) = ∫₀ˣ tⁿ e^(1−t) dt` (numeric integration, the C5 engine);
- implicit: `αₙ` the solution of `f(x) = n` in an interval (C6, the existing α root finder).

So Fₙ₊₁(x), Fₙ′(x) and Lₙ = lim Fₙ(x) are all computed by the engine; the student's line is compared to them.

### 4. Sampling the parameters with the variables

For each check, the engine picks parameter values first, then the usual points of the variables:
- `int`: the small values first, because that's where most wrong lines fail (min, min+1, min+2, then 5, 7, 10), then random values up to min + 30, all satisfying `max` and `where`;
- `prime`: the primes in the domain, smallest first (for `p ≡ 2 [3]`: 5, 11, 17, 23, 29…);
- `real`: nice points inside the interval, then random ones inside it.

It then tries about 12 parameter values × 12 variable points (≈ 150 evaluations, cheap). A counterexample names both, so the feedback can say « avec n = 2 et x = 1, ta ligne donne 3, mais il faut 4 ».

### 5. Exact integers for arithmetic lines

A line made only of integers and parameters (congruences, divisibility, 2·5ⁿ + 7) is evaluated with **BigInt**, never floats. A congruence `a ≡ b [m]` holds when m divides a − b exactly. This is the same exact evaluator C11 needs, so it is built once, in C11, and C23 only adds the parameter sampling.

### 6. A domain is part of the claim

When the student writes a condition (« pour m ≥ 2 », « si 7 ∤ n + 1 »), the line is checked on that condition. When the question's domain is wider than where the line holds, the line is refused with the smallest failing value: « faux pour m = 1 ». This is how 2018 P B2c (« m est différent de 1 ») becomes checkable.

### 7. Limits in n

A limit as n → +∞ uses the existing limit engine (`src/engine/limit.ts`, rules plus numbers). n is read as a real variable when the expression allows it (n·aⁿ, n ln(1 − c/√n)), and probed at whole numbers 10, 100, 1000… otherwise (n!, Fₙ). A parameter like a ∈ ]0, 1[ is sampled inside its interval, so lim n·aⁿ = 0 is checked for several a.

## What it does not do

- **It is not a proof.** « Vrai pour tout n » is checked on about 12 values of n, like « vrai pour tout x » is checked today on 36 points. A line that is wrong only for n = 40 would pass. That's the same known limit as today's lines (`src/engine/expression/README.md`), and the proof itself is C1's job (induction, D115).
- No symbolic algebra: Σ, n! and Fₙ are computed for given numbers, never simplified by rules.
- Very large values: n is capped (n ≤ 30 by default, exact integers up to any size with BigInt; floats are skipped when they overflow, as today).

## Tests

- Each row of the table above becomes an engine test: the right line passes, and a typical wrong line fails with the expected counterexample:
  - Fₙ₊₁ with n instead of n+1;
  - 2^(2m) ≡ 0 [8] claimed for m ≥ 1;
  - C(n,k) with the exponents swapped.
- Parameter sampling respects `min`, `max` and `where` (a property test).
- BigInt congruences agree with brute force on small values.

## Size and order

L. It goes in phase 1 with the analysis pieces, because the parts B and C of the 19 analysis exercises need it. The pilot is 2024 P Ex3 B (aₙ = ∫₀¹ fⁿ). The BigInt evaluator is shared with C11; if C11 is not built yet, C23 builds it.

## Questions for the owner (each with a default)

1. **Keypad:** add one key « □ₙ » (a letter with an index) and one « Σ », shown only on the steps that need them, like the lim keys today? Default: yes.
2. **A line that is true but only from a later n** (the question says n ≥ 1, the line holds from n ≥ 2): refuse it and say from which n it holds (default), or accept it with a warning?
