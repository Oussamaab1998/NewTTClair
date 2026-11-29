# C24 · Lines true only through a relation (α, constraints)

Plan: [CAPABILITIES_PLAN.md](CAPABILITIES_PLAN.md) (C24). Gap G6 of the [audit](audit/REPORT.md). Engine only: no new screen. Status: design, nothing built, waiting for the owner's yes.

## The problem

Some right lines are not identities in x. They are true only because of a relation given earlier in the exercise. Sampling x in [−10, 10], as `checkEquivalence` does today, then rejects a right line, or can't read it at all.

Two kinds:

**A. A constant defined by its relation.** The exercise defines α (or β, x₀) by an equation on an interval, then uses that relation to simplify:

| Session | Question | Relation | The line |
|---|---|---|---|
| 2021 C Ex4 | A5b | α e^α = 1 | A = 1/4 − 1/(2α) + 1/(4α²), using e^(2α) = 1/α² |
| 2020 P Ex4 | I5b | f(α) = α, f = 1/√(1 + e^(2x)) | √(1 + e^(2α)) = 1/α |
| 2019 P Ex4 | 2d | g(α) = α | ∫₀^α f = φ(α) |
| 2022 P Ex4 | (fixed point) | f(α) = α, f = 1/ln x, α ≈ 1.763 | lines using ln α = 1/α |

Today α is not a parser constant, so these lines can't even be typed.

**B. Variables tied by a constraint.** The point M(a, b) is on a circle, so a² + b² = 1 + 2b, and the line holds only for such (a, b):

| Session | Question | Constraint | The line |
|---|---|---|---|
| 2026 P Ex2 | 3b | a² + b² = 1 + 2b | aff(EM)/aff(AM) = (1 + b − ax)/2 + i(a + x(b − 1))/2 |
| 2026 P Ex2 | 3d | same | 1/m = a/(1 + 2b) − i b/(1 + 2b) |

Sampling a and b freely makes these false almost everywhere.

The audit marked 6 sub-questions in 4 exercises. More are probably among the 166 « unsure » rows, because an exercise that defines an « α ≈ … » usually simplifies with its relation in a later part.

## The design

### 1. Named constants with their relation (kind A)

An exercise declares its constant once, as it is defined in the paper:

```json
"constants": [
  { "name": "α", "relation": "x e^x = 1", "interval": [0.5, 0.6] }
]
```

- The engine finds α by the root finder that already serves `E.alpha` (`rootIn` in `src/engine/relation.ts`), to 1e-12. It checks there is exactly one root in the interval (the paper always proves it first).
- α becomes a constant of the parser for that exercise, like `e` and `pi`; the keypad shows an « α » key on its steps.
- A line with α only (e^(2α) = 1/α²) is compared at α's value, with the usual tolerance.
- A line with α and x (f(x) − α, ∫₀^α …) samples x as usual, with α fixed.
- Feedback shows the value when it helps: « avec α ≈ 0,567, ta ligne donne 0,31 au lieu de 0,25 ».
- If α is used in an expression the engine can't evaluate (an integral up to α), C5 computes it numerically, as for any other bound.

### 2. Constraints sampled on their curve (kind B)

A part that ties its variables declares the constraint and, when the author can write one, a parametrisation:

```json
"constraint": { "relation": "a^2 + b^2 = 1 + 2b",
                "param": { "t": "[0, 2π]", "a": "√2 cos t", "b": "1 + √2 sin t" } }
```

- With a parametrisation, the engine samples t and computes (a, b) from it: every sample is exactly on the curve. This is the default, because the author knows the curve (here the circle of centre (0, 1) and radius √2).
- Without one, the engine samples a and solves the constraint for b numerically (both roots when there are two), keeping only real points.
- The same mechanism covers complex points on a curve for C13: z = i + e^(it) on the circle |z − i| = 1.
- At least 12 points on the curve must be defined, as today's `minPoints` rule.

### 3. How it fits the current checker

`checkEquivalence` already takes the variables and a `skip` function. C24 adds two options:
- `constants` (name → value), merged into the evaluation scope;
- `sampler`, which replaces the default sampler and yields the points on the curve.

No change for the lines of the exercises already in the app.

## What it does not do

- It does not prove the relation; the paper's earlier question does (and C1 checks that proof).
- A line that is true at α by coincidence but is not the intended step is accepted, because it *is* true. The step's expected form (C1, the plan cards) decides whether it moves the proof forward.
- No symbolic use of the relation (« replace e^α by 1/α »): the engine compares numbers, and the help explains the substitution.

## Tests

- 2021 C A5b: the right area line passes; the same line with e^(2α) replaced by 1/α fails, with α's value in the counterexample.
- 2020 P I5b: √(1 + e^(2α)) = 1/α passes; √(1 + e^(2α)) = α fails.
- 2026 P 3d: the right line passes on the circle; the version that drops the constraint (1/m = a − ib) fails.
- A relation with no root, or two roots, in its interval is refused when the exercise loads (`loadChecked`), not when the student types.

## Size and order

M. Phase 1, with the analysis pieces (most uses are α in analysis). The complex use (kind B) is tested again in phase 3 with C13.

## Question for the owner (with a default)

1. **The α key:** show « α » (and β when the paper has one) on the keypad only in the parts after α is defined (default), or in the whole exercise?
