# 1s-lin-2

- Chapter: `1s.fonctions-lineaires` (Fonctions linéaires, year 1s)
- Subject: analysis
- Source: our own exercise, `docs/exercises/1s/CH12_FONCTIONS_LINEAIRES.md#exercice-2` (values checked by `docs/exercises/1s/check_ch12.py`, all 3447 checks pass)
- Models in the app: `1s-aff-1` (fn_value, fn_equiv), `1s-alg-3` (fn_rewrite, num_exact)
- Batch D5, session d5-li2, prefix `li2`. Generator: shared notes folder `li2/` (`run.sh <stage>`).
- Stage: 3 passes (`--fast`); waits for stage 4.

## Stage 0: the plan

Parallel batch: nothing new, defaults used.

### The exercise, as printed

Un magasin augmente tous ses prix de 8 % en janvier. En juillet, il accorde une remise de 25 % sur les prix de janvier.
Pour un article, on note x son prix (en dinars) avant la hausse, f(x) son prix en janvier et h(x) son prix en juillet.

1. a) Montrer que f(x) = 1.08x. Quelle est la nature de la fonction f ?
   b) Un réfrigérateur coûtait 850 D avant la hausse. Calculer son prix en janvier.
   c) En janvier, un four coûte 432 D. Quel était son prix avant la hausse ?
2. a) Montrer que h(x) = 0.81x.
   b) Un vendeur affirme : « Avec +8 % puis −25 %, le prix de juillet est inférieur de 17 % au prix d'avant la hausse. » A-t-il raison ? Quel pourcentage de baisse faut-il annoncer ?

Two paper parts (each pins its function): Question 1 (story + f(x) = 1.08x), Question 2 (h(x) = 0.81x). No `statement`.

### Questions, templates, numbers (engine)

| Id | Template | Cards (pick / line / pick) | Engine |
|---|---|---|---|
| `li2Q1a` | `fn_rewrite` expr `x+8/100*x`, target `1.08x`, name f | idea (x + 8/100 x), rewrite line, nature (linéaire de coefficient 1.08) | x + 0.08x = 1.08x; slips 8/100 x, x + 8x |
| `li2Q1b` | `fn_value` expr `1.08*x`, at 850 | replace (1.08 × 850), value line, conclusion | f(850) = 918 |
| `li2Q1c` | `fn_equiv` start `1.08x=432`, goal `x=400` | equation, solve line, conclusion | x = 400; slip 432 × 1.08 |
| `li2Q2a` | `fn_rewrite` expr `(1-25/100)*1.08x`, target `0.81x`, name h | idea (0.75 f(x)), rewrite line, conclusion | 0.75 × 1.08 = 0.81; slips 0.83x, 0.75x, 0.27x |
| `li2Q2b` | `num_exact` ref `1-0.81`, target `0.19` | idea (h(x) = x − (1 − 0.81)x), compute line, answer (il a tort, 19 %) | 1 − 0.81 = 0.19; slip 0.25 − 0.08 = 0.17 |

The official correction agrees with the engine (918, 400, 0.81, 19 %).

Warm-up: 6 % de 50, coefficient of +12 %, 1.5x = 6, +10 % then +10 %.
10 misconceptions (5 line slips as `mut.li2_*`). 15 ladders, 45 prepared questions, glossary 6.
Pictures: PartWholeBar (40 % of 60), FunctionPlot of k(x) = 1.06x (image, antecedent) and g(x) = 0.99x (two percentages).

## Decisions

- 2b is built with `num_exact` (the line 1 − 0.81 = 0.19), not `num_percent`: the question compares h(x) to x, and `num_percent` only computes one rise or one fall of a given base. The «100 D → 108 D → 81 D» check is in the recipe's check card and the help.
- Percent signs are never in `math` (KaTeX here refuses `\%`): % stays in the text runs; math uses decimals or «pour cent» in `\text`.

## Open questions

None.

## Tutor notes

One line per question for the AI tutor (English, for `TUTOR_NOTES['1s-lin-2']`, `hybridOnly: true`).

- **1a (f(x) = 1.08x, nature).** A rise of 8 % keeps the old price and adds 8/100 of it: x + 0.08x = 1.08x. Students write 0.08x (the rise alone), x + 8 (8 D instead of 8 %), or x + 8x (no division by 100); some say f is not linear because of the «+». Show PartWholeBar (whole 60, fraction 2/5) for «a part of the price», then FunctionPlot of k(x) = 1.06x through O for «linear».
- **1b (f(850) = 918).** The old price is known: multiply by the coefficient (image). Confusions: dividing by 1.08, writing only the rise 0.08 × 850, swapping f(918) = 850. FunctionPlot of k(x) = 1.06x with the point at 150 (k(150) = 159): the new price is the height above the old one.
- **1c (antecedent of 432 = 400).** Solve 1.08x = 432 by dividing by 1.08; never remove 8 % of 432 (the 8 % were taken on the old price) and never multiply (that is a second rise). Check: 1.08 × 400 = 432 and 400 < 432. FunctionPlot of k(x) = 1.06x with the hline at 212 and the point at 200.
- **2a (h(x) = 0.81x).** The July discount applies to the January price f(x), not to x: h(x) = 0.75 × 1.08x. Wrong: 0.75x (discount on x), 0.83x (adding +8 and −25), 0.27x (the discount alone). PartWholeBar for «what stays after a discount», FunctionPlot of g(x) = 0.99x (+10 % then −10 %) below y = x: 100 → 110 → 99.
- **2b (19 %, the seller is wrong).** Write h(x) = x − (1 − 0.81)x = x − 0.19x: the fall is 19 % of the old price, not 17 %. Wrong: 25 − 8 = 17 (percentages on different prices subtracted), «81 %» (what stays read as the fall). Check with 100 D: 108 D in January, 81 D in July. FunctionPlot of g(x) = 0.99x with the point (100 ; 99).

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
