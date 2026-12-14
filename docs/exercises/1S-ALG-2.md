# 1s-alg-2

- Chapter: `1s.activites-algebriques` (Activités algébriques, year 1s)
- Subject: analysis (D_BATCH5: the `algebra` subject is not added yet)
- Source: our own exercise, `docs/exercises/1s/CH11_ACTIVITES_ALGEBRIQUES.md#exercice-2` (checked by `check_ch11.py`: 14475 checks pass)
- Model in the app: `2s-t1-ch02-1` (poly_rewrite), `1s-num2-1` (shape of a 1ère exercise)
- Prefix: `al2`. Generator: shared notes folder, `al2/` (`run.sh <stage>`).
- Stage: 3 passes (`--fast`), waits for registration.

## Stage 0: the plan

### The exercise, as printed

1. Développer et réduire : A = (x − 3)², B = (2x + 1)(2x − 1), C = (x + 2)³.
2. Factoriser : D = 9x² − 16, E = x² + 10x + 25, F = (x + 1)(x − 2) + 3(x + 1), G = x³ − 27.
3. On considère, pour tout réel x, H(x) = (x − 2)² − 9.
   a) Factoriser H(x). b) Développer et réduire H(x).
   c) En choisissant la forme la mieux adaptée, calculer H(0), H(−1) et H(√2).

No `statement` (the paper starts with «1.»). Each part's opening carries its expressions as a `math` line.

### The questions (one expression per question: the template takes one expression)

| Id | Label | Template, args | Engine result |
|---|---|---|---|
| al2Q1A | 1.A | `poly_rewrite` expr (x-3)^2, to expanded | x² − 6x + 9 |
| al2Q1B | 1.B | `poly_rewrite` (2x+1)(2x-1), expanded | 4x² − 1 |
| al2Q1C | 1.C | `poly_rewrite` (x+2)^3, expanded | x³ + 6x² + 12x + 8 |
| al2Q2D | 2.D | `poly_rewrite` 9x^2-16, factored, goals (3x−4)(3x+4), (3x+4)(3x−4) | engine's own form 9(x − 4/3)(x + 4/3) also accepted |
| al2Q2E | 2.E | `poly_rewrite` x^2+10x+25, factored | (x + 5)² |
| al2Q2F | 2.F | `poly_rewrite` (x+1)(x-2)+3(x+1), factored, goal (x+1)^2 | (x + 1)² |
| al2Q2G | 2.G | `poly_rewrite` x^3-27, factored, goal (x−3)(x²+3x+9) (degree 3 needs goals) | checked equal |
| al2Q3a | 3.a | `poly_rewrite` (x-2)^2-9, factored, name h | (x − 5)(x + 1) |
| al2Q3b | 3.b | `poly_rewrite` (x-2)^2-9, expanded, name h; uses 3.a (check) | x² − 4x − 5 |
| al2Q3c1 | 3.c (1) | `fn_value` expr x^2-4x-5, at 0, name h, target −5 | −5 |
| al2Q3c2 | 3.c (2) | `fn_value` expr (x-5)(x+1), at −1, target 0 | 0 |
| al2Q3c3 | 3.c (3) | `fn_value` expr x^2-4x-5, at √2, target −3 − 4√2 | −3 − 4√2 |

Values checked with the probe (`al2/p1.json`, `p2.json`): every final line above is `credit`, the steps (x² − 2·x·3 + 3², (3x)² − 4², (x + 1)(x − 2 + 3), x³ − 3³, (x − 2)² − 3², 2 − 4√2 − 5) are `support`. The official correction agrees with the engine on every value.

Cards: poly_rewrite = `idea` (pick: which identity / which factor), `rewrite` (line), `conclude` (pick: the final form, with its copy). fn_value = `replace` (pick: which form of H to use, the «forme la mieux adaptée»), `value` (line), `conclude` (pick).

Known wrong lines (slips, own file, `mut.<id>`): (x − 3)² = x² − 9 and x² + 9; (2x + 1)(2x − 1) = 2x² − 1; (x + 2)³ = x³ + 8; 9x² − 16 = (9x − 16)(9x + 16) has no expr slip (not equal, plain expr_wrong); x³ − 27 = (x − 3)³ and (x − 3)(x² − 3x + 9); H(x) = (x − 11)(x + 7) (−9 not seen as 3²); H(√2) = −7 − 4√2 ((√2)² read as 4… no: as −2).

Pictures (help kinds): `FunctionPlot` of a model of the same shape with its own numbers (a square of a binomial: a parabola touching the axis; a difference of squares: a parabola cutting the axis at two opposite points; a cube: x³ shifted). One picture per idea, reused by the steps of that idea.

### Deviations from the paper, defaults (parallel batch)

- One question per expression (12 questions instead of 3 numbered ones): the template judges one expression. Labels 1.A … 3.c (3).
- A to G have no function letter: the line is the expression alone (the judge refuses «A = …»); the skeleton prints «A =» and the prompt says to write the expression only.
- H is judged under the name `h` (the judge reads «H(x) = …» too: probed `credit`).
- Square brackets are not read by the line judge: F's step is written (x + 1)(x − 2 + 3).

### New for the app

Nothing. Parallel batch: nothing new, defaults used.

### Owner's answer

Parallel batch: nothing new, defaults used (2026-12-12).

## Tutor notes (stage 4, for `TUTOR_NOTES['1s-alg-2']`, English, hybridOnly)

- **al2Q1A** (x − 3)² expanded: the square of a difference has three terms; the usual slip is x² − 9 (no double product) or +6x. Check with x = 1: (1 − 3)² = 4. Picture: `FunctionPlot` of g(x) = x² − 14x + 49 (same curve as (x − 7)², touching the axis at 7): developing does not change the curve.
- **al2Q1B** (2x + 1)(2x − 1): a sum times a difference of the same terms gives a² − b²; the coefficient is squared too ((2x)² = 4x², slip 2x² − 1). Picture: `FunctionPlot` of x² − 49 cutting the axis at ±7.
- **al2Q1C** (x + 2)³: four terms with coefficients 1, 3, 3, 1; slip x³ + 8. Check with x = 0 (gives b³) or x = 1 (gives 27). Picture: `FunctionPlot` of (x + 7)³ written expanded.
- **al2Q2D** 9x² − 16: write each term as a square first ((3x)² − 4²), then (a − b)(a + b); slip (9x − 16)(9x + 16). Picture: `FunctionPlot` of x² − 49 (roots ±7 are the factors).
- **al2Q2E** x² + 10x + 25: three terms, squares at the ends, middle = 2ab → (x + 5)²; slips (x + 10)², (x − 5)². Picture: `FunctionPlot` of x² − 14x + 49 touching the axis once (a perfect square).
- **al2Q2F** (x + 1)(x − 2) + 3(x + 1): look for a common factor before identities; what remains of each term is added (x − 2 + 3); slip (x + 1)(3x − 6). Brackets are not read by the line judge: write (x + 1)(x − 2 + 3). Picture: `FunctionPlot` of (x + 7)(x − 4), zero at the common factor's root.
- **al2Q2G** x³ − 27: a³ − b³ = (a − b)(a² + ab + b²), all plus signs in the second factor; slips (x − 3)³ and −3x. Check with x = 1 (−26). Picture: `FunctionPlot` of x³ − 343 crossing the axis once at 7.
- **al2Q3a** H(x) = (x − 2)² − 9 factored: a = the whole parenthesis, 9 = 3² → (x − 5)(x + 1); slip (x − 11)(x + 7) (9 kept instead of 3). Picture: `FunctionPlot` of g(x) = (x − 1)² − 49 = (x − 8)(x + 6), roots −6 and 8.
- **al2Q3b** H(x) expanded: develop the square, then 4 − 9 = −5 → x² − 4x − 5; check by expanding 3.a's (x − 5)(x + 1). Same picture as 3.a.
- **al2Q3c1** H(0): the developed form gives the constant term at once (−5); the other forms work but are longer. Picture: `FunctionPlot` of the model g, g(0) = −48 on the vertical axis.
- **al2Q3c2** H(−1): x = −1 cancels the factor x + 1, so the factored form gives 0 with no calculation; slip (−1)² = −1 with the developed form (−2). Picture: same `FunctionPlot`, the curve crossing the axis at a root.
- **al2Q3c3** H(√2): the developed form, since (√2)² = 2 → 2 − 4√2 − 5 = −3 − 4√2 (exact, no decimal); slip (√2)² = 4. Picture: same `FunctionPlot`; the model value g(√7) = −41 − 2√7.

## Decisions

## Open questions

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
