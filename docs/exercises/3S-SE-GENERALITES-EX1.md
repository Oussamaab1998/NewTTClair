# 3s-se-generalites-ex1

- Chapter: `3s-se.generalites-sur-les-fonctions` (Généralités sur les fonctions, year 3s, sciences-experimentales)
- Subject: analysis
- Source: our own exercise, «Exercice 1 — Parité, majorant, minorant, sens de variation» in `docs/exercises/3se/T1_CH01_GENERALITES_FONCTIONS.md` (values checked by `docs/exercises/3se/check_t1_ch1_ch2.py`: «all 8264 checks passed», 2026-11-29)
- Model in the app: bac2022c-ex4 (structure), words copied in style from 4s-m-ln-ex1 / 4s-m-exp-ex1 / bac2022c-ex4
- Question id prefix: `gn1`
- Stage: 4 «Ready» (registered by the coordinator, play test 18/18, tutor notes in `src/ai/packs/notes.ts`, 2026-11-29); stage 5 (full check, simulator) waits for its slot

## Stage 0: the plan

### The exercise, in French as printed

Le plan est muni d'un repère orthonormé (O, i, j). Soit f la fonction définie sur ℝ par f(x) = 2x / (x² + 1). On note 𝒞 sa courbe représentative.

1. Montrer que f est impaire. Que peut-on en déduire pour 𝒞 ?
2. a) Montrer que pour tout réel x : 1 − f(x) = (x − 1)² / (x² + 1).
   b) En déduire que f est majorée par 1 sur ℝ, puis que 1 est le maximum de f sur ℝ.
   c) En utilisant la parité de f, montrer que −1 est le minimum de f sur ℝ.
3. a) Montrer que pour tous réels a et b : f(a) − f(b) = 2(a − b)(1 − ab) / ((a² + 1)(b² + 1)).
   b) En déduire que f est strictement croissante sur [0, 1] et strictement décroissante sur [1, +∞[.
   c) Dresser le tableau de variation de f sur ℝ.
4. Soit h la fonction définie par h(x) = √(f(x)).
   a) Déterminer l'ensemble de définition D_h de h.
   b) Montrer que h est bornée sur D_h.
   c) Donner, en justifiant, le sens de variation de h sur [0, 1].

`statement`: the text before 1 (repère, f, 𝒞), with `f(x) = \frac{2x}{x^{2}+1}` as its math line. Question 4's `h` goes in the wording of 4.a (4.b, 4.c pin h too through the board's function line).

### Questions, steps, engine

Function in the engine: `2x/(x^2+1)` (h: `sqrt(2x/(x^2+1))`). Values (`values`, `fnAt`): f(1) = 1, f(−1) = −1, f(0) = 0, h(0) = 0, h(1) = 1. No value typed by hand.

| Id | Asked | Uses | Template (all existing) | Steps: line ✎ / pick ◉ |
|---|---|---|---|---|
| gn1Q1 | f impaire, 𝒞 symétrique par rapport à O | — | `fn_parity` odd, expr `2x/(x^2+1)` | ◉ domain (ℝ symmetric, x²+1 > 0) · ✎ f(−x) down to −f(x) · ◉ conclusion (impaire ⇒ symétrique par rapport à O) |
| gn1Q2a | 1 − f(x) = (x−1)²/(x²+1) | — | `fn_rewrite` ref `1-2x/(x^2+1)`, target `(x-1)^2/(x^2+1)` | ◉ idea (same denominator) · ✎ the line · ◉ conclusion |
| gn1Q2b | f ≤ 1, max 1 | 2a | `fn_relation` claim `1-f(x) ≥ 0` on ℝ (names f) | ◉ rewrite (use 2a) · ✎ 1 − f(x) = (x−1)²/(x²+1) ≥ 0 · ◉ conclusion f(x) ≤ 1 · ◉ extra pick «le maximum»: f(1) = \val{f1}, reached |
| gn1Q2c | f ≥ −1, min −1 | 1, 2b | `fn_relation` claim `f(x) ≥ -1` on ℝ | ◉ rewrite (2b at −x) · ✎ f(x) = −f(−x) ≥ −1 · ◉ conclusion · ◉ extra pick «le minimum»: f(−1) = \val{fm1} |
| gn1Q3a | f(a) − f(b) = … | — | `fn_variation` with no top (picks only) | ◉ same denominator · ◉ numerator factorised · ◉ conclusion |
| gn1Q3b | ↗ on [0,1], ↘ on [1,+∞[ | 3a | `fn_variation` with no top (picks only) | ◉ signs on [0,1] (a − b < 0, 1 − ab > 0) · ◉ signs on [1,+∞[ (1 − ab < 0) · ◉ conclusion |
| gn1Q3c | tableau de variation on ℝ | 1, 2, 3b | `fn_variation` at 1, top f(1) = 1 | ◉ sens on ℝ⁻ by parity · ✎ f(1) = 2/(1+1) = 1 · ◉ values f(0), f(−1) · ◉ table |
| gn1Q4a | D_h = [0, +∞[ | — | `fn_equiv` start `2x/(x^2+1) ≥ 0`, goal `x ≥ 0` | ◉ h(x) exists ⇔ f(x) ≥ 0 · ✎ the ⇔ chain · ◉ D_h |
| gn1Q4b | h bornée | 2b, 4a | `fn_relation` claim `h(x) ≤ 1` on [0,+∞[ | ◉ rewrite (0 ≤ f ≤ 1 on D_h) · ✎ h(x) = √f(x) ≤ 1 · ◉ conclusion (0 ≤ h ≤ 1) |
| gn1Q4c | h ↗ on [0,1] | 3b | `fn_variation` with no top (picks only) | ◉ f ↗ and ≥ 0 on [0,1] · ◉ √ ↗ on [0,+∞[ · ◉ conclusion |

Similar questions (`same`, `twist`) for every question with a line, on other functions (for example `3x/(x^2+1)`, `x/(x^2+4)`), checked by the same template. The picks-only questions have none (like `ln1B2b`).

### Clear for a medium student

- 1: the fact that decides: (−x)² = x², so only the numerator changes sign. Picture: 𝒞 with its symmetry about O (level 2 figure).
- 2a: the fact: 1 = (x²+1)/(x²+1), then (x−1)² = x² − 2x + 1.
- 2b: the fact: a square ≥ 0 over something > 0. Picture: 𝒞 under the line y = 1, touching it at x = 1.
- 2c: the fact: f(−x) ≤ 1 holds because −x is a real too. Picture: 𝒞 above y = −1, touching at x = −1.
- 3a: transform first (same denominator), then factorise (a − b) out of the numerator: two separate picks.
- 3b: the fact: for a, b in [0, 1], ab < 1; for a, b ≥ 1, ab > 1. Sign table of the factors, one interval per pick.
- 3c: the fact: an odd function has the same sens on [−1, 0] as on [0, 1]. Picture: 𝒞 with its table.
- 4a: the fact: x² + 1 > 0, so the sign of f is the sign of x.
- 4b/4c: the facts: 0 ≤ f(x) ≤ 1 on [0, +∞[, and √ is croissante.

### What is new for the app

Nothing (parallel batch: nothing new, defaults used). One question for the owner, with its default:

- **3.a with written lines.** The engine reads lines in x only. Writing «f(a) − f(b) = …» with two letters a and b needs the line judge to read two letters (new for the whole app). Default: 3.a (and 3.b, 4.c) are done by choosing the right line among cards, with no writing. Say if you want written lines with a and b later; then it is built once, for every exercise that needs it.

- The owner's answer: parallel batch: nothing new, defaults used (2026-11-29).

## Decisions

- 3.a, 3.b and 4.c are picks only, on `fn_variation` with no `top` (the template the ln and exp exercises already use for a picks-only table, `ln1B2b`): the lines of 3.a have two letters, which the line judge does not read. They have no similar questions, like `ln1B2b`.
- 2.c and 4.b (and the similar questions that print their claim) set `given: true`: «f(x) ≥ −1» or «h(x) ≤ 1» copied alone finishes nothing (D99). 2.b keeps it off: its claim `1 − f(x) ≥ 0` is not printed.
- Checked by hand with the line judge before stage 2 (scratch script): «1-f(x)=(x-1)^2/(x^2+1)≥0», «f(x)=-f(-x)≥-1», «2x/(x^2+1)≥0⇔2x≥0⇔x≥0», «h(x)=sqrt(2x/(x^2+1))≤sqrt(1)=1» are accepted and final.
- The variation arrows in card formulas are the characters ↗ ↘: the math renderer has no `\nearrow`.
- Values: f(1), f(−1), f(0), h(0), h(1) are `values` (`fnAt`); the cards that show f(1) = 2/(1+1) = 1 and f(−1) = −f(1) = −1 are checked in `src/content/help/3s-se-generalites-ex1.test.ts`, with the identities of 2.a and 3.a, the senses of 3.b and 4.c, and D_h.
- The builder scripts that wrote the JSON (Python, one source per file) are in the batch's shared notes folder, `generalites-ex1-builder/`: change the content there and re-run, instead of editing the JSON by hand.

## Open questions

## Tutor notes

For `TUTOR_NOTES['3s-se-generalites-ex1']` (English, `hybridOnly: true`), one per question:

- **gn1Q1** (f odd): the decisive fact is (−x)² = x², so only the numerator changes sign. Show a point and its mirror with `PointOnCurve` (`fn: expr:2x/(x^2+1)`, `showMirror: true`, domain [−4, 4]): (x, f(x)) and (−x, −f(x)) are symmetric about O. Typical slip: writing (−x)² = −x²; another example: u(x) = 5x/(x² + 7).
- **gn1Q2a** (1 − f(x) as a square over x² + 1): write 1 as (x² + 1)/(x² + 1), subtract, recognise (x − 1)². No picture needed; if asked, a worked number example (2 − 1/3 = 5/3) shows why 1 needs the same denominator. Slip: subtracting 1 from the numerator only.
- **gn1Q2b** (majorée par 1, maximum 1): a square over a positive number is ≥ 0, so 1 − f(x) ≥ 0; then f(1) = 1 makes 1 the maximum. Picture: `FunctionPlot` of f on [−5, 5] with an `hline` at 1 and a `point` at 1: the curve stays under y = 1 and touches it once. Slip: «majorée» taken for «maximum» without the point where it is reached.
- **gn1Q2c** (minimum −1 by parity): apply f(−x) ≤ 1 (−x is a real too), then f(x) = −f(−x) ≥ −1; multiplying by −1 flips the sign. Picture: `FunctionPlot` of f with an `hline` at −1 and `point`s at −1 and 1 (the minimum is the mirror of the maximum through O).
- **gn1Q3a** (f(a) − f(b) as a product, picks only): common denominator (a² + 1)(b² + 1), expand the numerator, factor out (a − b) by flipping (b − a) = −(a − b). No curve; a numeric check with two small numbers helps. Slip: subtracting numerators and denominators separately.
- **gn1Q3b** (increasing on [0, 1], decreasing on [1, +∞[, picks only): the denominator is positive; a − b < 0 for a < b; ab < 1 on [0, 1] and ab > 1 on [1, +∞[ decides the sign of 1 − ab. Picture: `FunctionPlot` of f on [0, 6] with a `point` and a `vline` at 1: up to 1, then down. Slip: thinking the product of two numbers in [0, 1] exceeds 1.
- **gn1Q3c** (variation table on ℝ): an odd function keeps the same sense on the symmetric interval (an even one reverses it); f(1) = 1 is the line he writes; f(0) = 0, f(−1) = −1. Picture: `FunctionPlot` of f on [−6, 6] with `point`s at −1, 0, 1. Table: ↘ −1 ↗ 0 ↗ 1 ↘ (no limits asked in this chapter).
- **gn1Q4a** (D_h = [0, +∞[): √ needs a number ≥ 0 (zero included); x² + 1 > 0 so the sign of f is the sign of 2x. Picture: `FunctionPlot` of f with `colorBySign: true` (solid where f > 0, dashed where f < 0) and a `point` at 0. Slip: excluding 0.
- **gn1Q4b** (h bounded): on D_h, 0 ≤ f(x) ≤ 1, and √ keeps the order, so 0 ≤ h(x) ≤ 1; «bornée» needs both bounds. Picture: `FunctionPlot` of `sqrt(2x/(x^2+1))` on [0, 6] with an `hline` at 1 and a `point` at 1.
- **gn1Q4c** (h increasing on [0, 1], picks only): f increases and is ≥ 0 on [0, 1], √ is strictly increasing on [0, +∞[, so h(a) < h(b); no derivative needed. Picture: `FunctionPlot` of h on [0, 4] with `point`s at 0 and 1. Slip: «√ reverses the order between 0 and 1» (it enlarges the numbers but keeps the order).

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
