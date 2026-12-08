# 3s-generalites-ex4

- Chapters (shared, D128): `3s-se.generalites-sur-les-fonctions`, `3s-m.generalites-sur-les-fonctions`, `3s-st.generalites-sur-les-fonctions`, `3s-si.generalites-sur-les-fonctions` (index id `3s-aa-gen-4`, question prefix `gn4`). No `section` (shared).
- Subject: analysis
- Source: our own exercise, `docs/exercises/3se/T1_CH01_GENERALITES_FONCTIONS.md#exercice-4` (QCM avec justification)
- Models in the app: `3s-derivee-ex3` fd3Q1a (domain, `fn_equiv`), `bac2022c-ex4` A1 (parity, `fn_parity`), `3s-derivee-ex3` fd3Q4b2 (a square plus a constant, `fn_relation` `rewriteGoals`). Builder: the compact `method_q` spec of `3s-continuite-ex2` (ct2).
- Stage: 0 to 3 built in batch D1; not registered.

## Stage 0: the plan

### The exercise, as printed

Pour chaque question, une seule des trois réponses est exacte. Indiquer laquelle, en justifiant.

1. L'ensemble de définition de la fonction f : x ↦ √(4 − x) / (x + 1) est : a) ]−∞, 4] b) ]−∞, −1[ ∪ ]−1, 4] c) [4, +∞[
2. La fonction g définie sur ℝ* par g(x) = (x² − 1) / |x| est : a) paire b) impaire c) ni paire ni impaire
3. La fonction q définie sur ℝ par q(x) = x² − 4x + 7 admet pour minimum : a) 7 b) 3 c) −4
4. f est une fonction strictement décroissante sur ℝ telle que f(3) = 0. Alors : a) f(x) ≥ 0 pour tout x ≤ 3 b) f(x) ≥ 0 pour tout x ≥ 3 c) f(2) < f(4)

In the JSON: `statement` = the QCM instruction; the paper has four parts (one per QCM question), each `intro` pinning its own function as a `math` line (rule 1); each question's wording carries the three choices.

### The questions: one app question per QCM question (3 built, 1 «Bientôt»)

| App id | Paper | Template | What he does |
|---|---|---|---|
| `gn4Q1` | 1 | `fn_equiv` start `4-x>=0`, goals `x<=4` | pick the conditions (√: 4 − x ≥ 0, quotient: x + 1 ≠ 0), write the ⇔ line 4 − x ≥ 0 ⇔ x ≤ 4, pick Df (QCM answer b) |
| `gn4Q2` | 2 | `fn_parity` expr `(x^2-1)/abs(x)`, even | pick «ℝ* symétrique», write g(−x) = … = g(x), pick «paire» (QCM a) |
| `gn4Q3` | 3 | `fn_relation` lhs `x^2-4x+7` ≥ 3 on ℝ, `rewriteGoals` `(x-2)^2+3` | write x² − 4x + 7 = (x − 2)² + 3, write (x − 2)² + 3 ≥ 3, pick «minimum 3, atteint en 2» (QCM b) |
| `gn4Q4` | 4 | none | **«Bientôt»** (see «New for the app») |

Uses: none (the QCM questions are independent).

### The numbers (engine)

Checked with `buildGraphFor` (probe in the session scratchpad), each graph built with no error:
- `fn_equiv` {expr √(4−x)/(x+1), start 4−x≥0, goals [x≤4]}: equiv node ok (cards rewrite, solve, conclude).
- `fn_parity` {expr (x²−1)/|x|, even}: the engine confirms g(−x) ≡ (x²−1)/|x| (parity_line).
- `fn_relation` {lhs x²−4x+7, ≥ 3, on ℝ, rewriteGoals [(x−2)²+3]}: relation_rewrite and relation nodes ok. q(2) = 3, q(0) = 7: the values `q2`, `q0` are `fnAt` values of the exercise (not typed).
- The corrigé agrees with the engine (Df = ]−∞, −1[ ∪ ]−1, 4], g paire, min 3 at 2).

### Steps, facts, pictures (D113)

- Q1. Fact: a square root needs a positive or zero radicand, a quotient a nonzero denominator. Picture: `FunctionPlot` of a model h(x) = √(2 − x) (stops at 2, never the exercise's 4). Hard step split: conditions (pick) → solve one inequation (line) → read the union (pick).
- Q2. Fact: (−x)² = x² and |−x| = |x|. Picture: `FoldSymmetry` / `FunctionPlot` of an even model (the curve folds on the y-axis). Split: domain (pick) → g(−x) (line) → conclusion (pick).
- Q3. Fact: a square is ≥ 0, so (x − 2)² + 3 ≥ 3, with equality at x = 2. Picture: `FunctionPlot` of a model parabola h(x) = (x − 1)² + 5 with its lowest point. Split: rewrite (line) → compare (line) → minimum (pick, which also names q(2) = 3 and refutes 7 = q(0)).
- Q4. Fact: a decreasing function reverses the order (x ≤ 3 ⇒ f(x) ≥ f(3)).

### New for the app

**Q4 needs a method question made only of picks** (no engine graph). Every method step needs a `graph` from a template today (`MethodStepSchema.graph`), and every template needs a formula; Q4's f is abstract (decreasing, f(3) = 0), so no template fits honestly. The gap map row marks Q4 `ok` with `have:generic.cards` + `have:proof.reasons` only, which assumed a picks-only step. Default used: Q4 is «Bientôt» (`status: "soon"`), nothing new built. If the owner wants it: a picks-only method step (or a `cards_only` template with no nodes), built once for all such questions, then Q4 = a pick of the true statement with the reason `an.monotone-ordre`, plus a pick refuting c) (2 < 4 ⇒ f(2) > f(4)).

Shared rules: no sin/cos/tan; only notions every section has (domain, parity, minimum by a square); letters kept (f, g, q): `fn_relation` gets no `name` because the templates refuse the letter q (lines are written with x² − 4x + 7).

### Questions for the owner (with a default)

1. Q4 is «Bientôt» until a picks-only question exists. Default: keep it «Bientôt».

### Owner's answer

Parallel batch: nothing new, defaults used (Q4 «Bientôt», nothing built for it).

## Decisions

- 2026-12-08: stages 1 to 3 built and green (`npm run check:exercise -- 3s-generalites-ex4 --stage 3 --fast`). Generators in the shared notes folder `gn4/` (regenerate: `python3 gen_ex.py && python3 gen_trips.py && python3 help_body.py`).
- Q1 is one app question: the two conditions are one pick (√ and quotient), only the root condition is a ⇔ line (x + 1 ≠ 0 ⇔ x ≠ −1 is read in the conclusion pick, as in fd3Q1a).
- Q3 keeps the letter q in the paper and the pinned function; its graph has no `name` (the templates refuse q), so the lines are written on x² − 4x + 7. q(2) = 3 is shown in the conclusion pick and in the result (`\val{q2}`, engine `fnAt`).
- Each QCM answer is the conclusion pick of its question; its `copy` says «la réponse est b)» etc.
- 2026-12-08, stage 4: registered by the coordinator. The read steps of gn4Q1 and gn4Q3 no longer name «définition» / «minimum» in `header.why` (readSteps.test.ts). Play test `src/hybrid/conductor/3s-generalites-ex4.play.test.ts` (15 tests), `TUTOR_NOTES['3s-generalites-ex4']` written; `check:exercise` says «Ready».
- Help examples use their own numbers: h(x) = √(9 − x)/(x − 8), k(x) = (x² + 7)/|x|, h(x) = (x − 8)² + 9 (none of the question's or similar questions' values).

## Tutor notes

For `TUTOR_NOTES['3s-generalites-ex4']` (stage 4, English, `hybridOnly: true`).

- `gn4Q1` (domain of √(4 − x)/(x + 1), QCM answer b): two conditions, radicand ≥ 0 and denominator ≠ 0; solve 4 − x ≥ 0 ⇔ x ≤ 4, then remove −1 from ]−∞, 4]. Typical slips: forgetting the denominator (answer a), 4 − x > 0 (excludes 4), reversing the inequality (answer c). Picture: `FunctionPlot` of a model h(x) = √(9 − x) that stops at its bound (never the exercise's 4), and say the quotient adds a hole where the denominator is zero.
- `gn4Q2` (parity of (x² − 1)/|x| on ℝ*, QCM answer a): ℝ* is symmetric (0 is its own opposite); (−x)² = x² and |−x| = |x|, so g(−x) = g(x). Typical slips: |−x| = −|x| (answer b), (−x)² = −x², «ℝ* is not symmetric». Picture: `FunctionPlot` of an even model k(x) = |x| − 2 (the curve folds on the y-axis); `FoldSymmetry` also fits.
- `gn4Q3` (minimum of x² − 4x + 7, QCM answer b): complete the square, x² − 4x + 7 = (x − 2)² + 3 ≥ 3, equality at x = 2. Typical slips: taking q(0) = 7 (answer a), taking the coefficient −4 (answer c), (x + 2)² + 3, forgetting to remove 4. Picture: `FunctionPlot` of a model parabola h(x) = (x − 8)² + 9 with its lowest point; a minimum needs both a lower bound and a point where it is reached.
- `gn4Q4`: «Bientôt» (abstract decreasing f); no note until it is built.

## Open questions

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
