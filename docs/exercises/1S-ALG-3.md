# 1s-alg-3

- Chapter: `1s.activites-algebriques` (Activités algébriques, year 1s)
- Subject: analysis
- Source: our own exercise, `docs/exercises/1s/CH11_ACTIVITES_ALGEBRIQUES.md#exercice-3` (check script `docs/exercises/1s/check_ch11.py`)
- Models: `2s-t1-ch02-1` (poly_rewrite, same builder scripts), `1s-num2-1` (num_radical), `1s-num2-3` (letter_lines)
- Batch D5 (D128 phase D), session d5-al3, 2026-12-12. Generator scripts in the side-session notes folder `al3/`.
- Stage: 3 (stages 1 to 3 with `--fast`), then «ready to register»

## Stage 0: the plan

### The exercise, as printed

1. On considère, pour tout réel x, P(x) = x⁴ − 10x² + 9.
   a) Montrer que P(x) = (x² − 5)² − 16.
   b) En déduire une factorisation de P(x) en un produit de quatre facteurs du premier degré.
   c) Sans calculatrice, montrer que le nombre N = 2027⁴ − 10 × 2027² + 9 est divisible par 2024, et écrire N comme un produit de quatre entiers.
2. a) Factoriser x³ − 8 et x² − 4.
   b) Pour tout réel x différent de 2 et de −2, on pose F(x) = (x³ − 8)/(x² − 4). Montrer que F(x) = (x² + 2x + 4)/(x + 2).
   c) Calculer F(√3) et l'écrire sans radical au dénominateur.
3. a et b sont deux réels tels que a + b = 5 et ab = 3.
   a) Calculer a² + b² et (a − b)².
   b) Développer (a + b)³ et en déduire a³ + b³.
   c) Retrouver a³ + b³ à l'aide de l'identité a³ + b³ = (a + b)(a² − ab + b²).

No `statement` (the paper starts with «1.»); each part's `intro` carries its object: P(x) for part 1, x³ − 8 and F for part 2, a + b = 5 and ab = 3 for part 3 (rule 1).

### The numbers (engine)

All checked by the graphs built in the probe (`al3/c1.json` to `c3.json`), and by `check_ch11.py`:

| Question | Engine call | Result |
|---|---|---|
| 1a | `poly_rewrite` x⁴ − 10x² + 9, `to: expanded`, goal (x² − 5)² − 16, `given` | equal for every x |
| 1b | `poly_rewrite` `to: factored`, goal (x − 3)(x − 1)(x + 1)(x + 3) | equal; (x² − 9)(x² − 1) is a step on the way |
| 1c | `num_exact` ref 2027⁴ − 10 × 2027² + 9, target 2024 × 2026 × 2028 × 2030 | equal (exact integers) |
| 2a (1) | `poly_rewrite` x³ − 8 `to: factored`, goal (x − 2)(x² + 2x + 4) | equal |
| 2a (2) | `poly_rewrite` x² − 4 `to: factored`, goal (x − 2)(x + 2) | equal |
| 2b | `fn_rewrite` (x³ − 8)/(x² − 4) to (x² + 2x + 4)/(x + 2) | equal wherever both are defined |
| 2c | `num_radical` `form: rationalised`, ref (√3² + 2√3 + 4)/(√3 + 2) | 8 − 3√3 (via (7 + 2√3)/(2 + √3)) |
| 3a (1) | `letter_lines`, constants in two cases a, b = (5 ± √13)/2 | a² + b² = 19 |
| 3a (2) | same | (a − b)² = 13 |
| 3b | same | a³ + b³ = 80 (from (a + b)³ − 3ab(a + b) = 125 − 45) |
| 3c | same, ref (a + b)(a² − ab + b²) | 80 (5 × 16) |

The corrigé of the source agrees with every value.

### Questions, cards and what he does (question ids `al3Q…`)

2.a and 3.a ask two things each: each is split in two questions with the same label (as `3s-etude-ex3` 3.c and 4.a).

| Question | Template | Cards (line = he writes; pick = he chooses) |
|---|---|---|
| 1a | `poly_rewrite` `to: expanded`, `given` | idea (pick: develop (x² − 5)² with (a − b)²), rewrite (lines (x² − 5)² − 16 = x⁴ − 10x² + 25 − 16 = x⁴ − 10x² + 9), conclude (pick with copy) |
| 1b | `poly_rewrite` `to: factored` | idea (pick: 16 = 4², so a² − b²), rewrite (lines to four factors), conclude (pick) |
| 1c | `num_exact` label N | idea (pick: N = P(2027), use the factored form), compute (line: (2027 − 3)(2027 − 1)(2027 + 1)(2027 + 3) = 2024 × 2026 × 2028 × 2030), conclude (pick: divisible by 2024 because N = 2024 × an integer) |
| 2a (1) | `poly_rewrite` `to: factored` | idea (pick: a³ − b³ with b = 2), rewrite (line), conclude (pick) |
| 2a (2) | `poly_rewrite` `to: factored` | idea (pick: a² − b²), rewrite (line), conclude (pick) |
| 2b | `fn_rewrite` | idea (pick: replace by the factored forms, x − 2 ≠ 0), rewrite (lines), conclude (pick: simplify by x − 2 since x ≠ 2) |
| 2c | `num_radical` `rationalised` | idea (pick: multiply by the conjugate 2 − √3), compute (lines), conclude (pick) |
| 3a (1) | `letter_lines` cases | idea (pick: (a + b)² = a² + b² + 2ab), compute (line), conclude (pick) |
| 3a (2) | `letter_lines` cases | idea (pick: (a − b)² = a² + b² − 2ab), compute, conclude |
| 3b | `letter_lines` cases | idea (pick: the development (a + b)³ = a³ + 3a²b + 3ab² + b³), compute (a³ + b³ = (a + b)³ − 3ab(a + b) = 125 − 45 = 80), conclude |
| 3c | `letter_lines` cases, ref (a + b)(a² − ab + b²) | idea (pick: a² − ab + b² = 19 − 3), compute, conclude (pick: same 80) |

Components on the board: the pad (x, powers, sqrt). Pictures in the help: NumericTwin and FunctionPlot (see «Decisions»).

### Clear for a medium student

- The object is on screen in every part's intro (rule 1).
- The fact that decides comes first: «16 = 4², so a² − b²» (1b), «N = P(2027)» (1c), «8 = 2³» (2a), «x ≠ 2 so x − 2 ≠ 0» (2b), «(2 + √3)(2 − √3) = 1» (2c), «a² + b² is (a + b)² minus 2ab» (3a).
- One hard thing per step: identify the identity (pick), then write the line.

### Skills and slips

Skills: `polynomials`, `distributivity`, `radicals`, `fractions-operations`. Card slips: our own `al3_*` in the misconceptions file (square of a difference without the double product, a² − b² with b² = 16 kept, a³ − b³ with the wrong middle sign, simplifying a sum, conjugate with the same sign, (a + b)² = a² + b²). Board slips (`knownWrong`): `mut.al3_*` for x⁴ − 25 − 16, (x − 2)(x² − 2x + 4), 25 for a² + b², 125 for a³ + b³.

### What is new for the app

Nothing. Parallel batch: nothing new, defaults used.

### The owner's answer

Parallel batch: nothing new, defaults used (D_BATCH5, 2026-12-12).

## Séries and devoirs read before writing

This chapter's devoirs were read online for the A5 statement (`docs/content/sources/1s.md`, chapter 11: DC2-20a, DC4-17b, DS1-19a, SG 384); the statement is ours. They ask: develop and factor with the identities, a³ ± b³, value of an expression with the best form, a rational fraction simplified with its forbidden values, a + b and ab given.

## Decisions

- 2.a and 3.a are split in two questions each (one template, one result per question).
- 1c uses `num_exact` (label N): `fn_value` names only f, g, h…, and N = P(2027) is the idea card.
- 1a uses `poly_rewrite` (it takes the name P; `fn_rewrite` does not), `given: true`, so copying the printed form finishes nothing.
- 2b uses `fn_rewrite` with no name (F is not a `fn_rewrite` name); lines «F(x) = …» still read.
- Lines with √ are typed `sqrt(3)` on the pad (the raw √ character does not read in a line).

- Help pictures: NumericTwin (both sides of an identity, tried on numbers the student picks) and FunctionPlot (a polynomial's curve cutting the axis where each factor vanishes; √x for 2c). Help examples use our own numbers ((x − 6)² − 49, x⁴ − 17x² + 16, 101² − 1, x³ − 64, x² − 49, (x² − 9)/(x − 3), 1/(√7 + 2), u + v = 9 and uv = 14), never the exercise's or its similar questions'.

## Tutor notes

One line per question for the AI tutor (English, for `TUTOR_NOTES['1s-alg-3']`, `hybridOnly: true`).

- **1a (P(x) = (x² − 5)² − 16).** Students square each term and forget the double product, or give 5² a minus sign. Start from the given form and expand it down to P(x); one value tried is not a proof. Show NumericTwin with template `(x-6)^2` against `x^2-12*x+36` (equal) and against `x^2-36` (not equal).
- **1b (four first-degree factors).** 16 must be read as 4² (b = 4, not 16); then x² − 9 and x² − 1 are each a² − b² again. Students stop at (x² − 9)(x² − 1) or write (x − 9)(x + 9). FunctionPlot of (x² − 1)(x² − 16) with its four roots marked: one factor per crossing.
- **1c (N divisible by 2024).** N = P(2027): replace x by 2027 in the factored form, do not compute 2027⁴. The line is typed after «N =» (the board's label). Divisible means N = 2024 × an integer; «N is even» is not enough. NumericTwin `x^2-1` against `(x-1)*(x+1)` at 11, 21, 101 shows the trick on small numbers.
- **2a (1) (x³ − 8).** 8 = 2³; a³ − b³ = (a − b)(a² + ab + b²) with all plus signs in the second factor; b² = 4, not 2. Confusions: (x − 2)³, the sum-of-cubes signs. NumericTwin `x^3-64` against `(x-4)*(x^2+4*x+16)`; FunctionPlot of x³ − 64 crossing the axis once.
- **2a (2) (x² − 4).** b = 2 (the root of 4), not 4; a² − b² is not (a − b)². NumericTwin `x^2-49` against `(x-7)*(x+7)`; FunctionPlot of x² − 49 with ±7 marked.
- **2b (simplify F).** Replace numerator and denominator by their factored forms first, then simplify by x − 2 because x ≠ 2; never cancel x³ with x² or split the fraction term by term. NumericTwin `(x^2-9)/(x-3)` against `x+3` (equal except at 3) and FunctionPlot of the same fraction (a line with a hole) for the forbidden value.
- **2c (F(√3) without radical below).** Use the simple form of F; (7 + 2√3)/(2 + √3), then multiply top and bottom by the conjugate 2 − √3 (product 1); four products in the numerator. Slips: same sign instead of conjugate, only the denominator multiplied, the middle products forgotten (giving 8). Typed with `sqrt(3)`. NumericTwin `(x+1)*(x-1)` against `x^2-1`; FunctionPlot of √x.
- **3a (1) (a² + b²).** a and b are not to be found: a² + b² = (a + b)² − 2ab = 25 − 6. Slips: 25 (2ab forgotten), 31 (2ab added), guessed values. NumericTwin with letter a: `(a+2)^2` against `a^2+4` (gap 4a), then `(a+2)^2-4*a` against `a^2+4`.
- **3a (2) ((a − b)²).** (a − b)² = a² + b² − 2ab = 19 − 6, using 3a (1); not a² − b², and the answer is (a − b)², not a − b. NumericTwin `(a-2)^2` against `a^2+4-4*a`.
- **3b ((a + b)³ then a³ + b³).** Coefficients 1, 3, 3, 1; a³ + b³ = (a + b)³ − 3ab(a + b) = 125 − 45. Slips: 125 (middle terms kept), 110 (3ab not multiplied by a + b). NumericTwin `(a+1)^3` against `a^3+3*a^2+3*a+1` (equal) and against `a^3+1` (not).
- **3c (a³ + b³ by the identity).** a² − ab + b² = 19 − 3 = 16 from 3a (1), then 5 × 16; the same 80 as 3b is the check. Slips: 19 + 3 (sign of ab), 5 × 19 (ab forgotten), 25 − 3 ((a + b)² used). NumericTwin `a^3+8` against `(a+2)*(a^2-2*a+4)`.

## Open questions

None.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
