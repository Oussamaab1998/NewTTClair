# 3s-se-nombre-derive-ex2

- Chapter: `3s-se.nombre-derive` (Nombre dérivé, year 3s, sciences-experimentales)
- Subject: analysis
- Source: our own exercise bank, «Exercice 2 — Problème : le profil d'un toboggan» in `docs/exercises/3se/T1_CH05_NOMBRE_DERIVE.md` (values checked by `docs/exercises/3se/check_t1_ch05.py`: «all 11830 checks passed», 2026-11-29)
- Model in the app: `4s-m-ln-ex1` (fn_limit_lines with a body, fn_tangent, fn_equiv, fn_relation), `bac2022c-ex4` (fn_derivative)
- Question id prefix: `nd2`
- Stage: 3 passed (`--stage 3 --fast`, 2026-11-29); ready to register, waiting for its turn for stages 4 and 5

## Stage 0: the plan

### What the board can do today, and the one change it forces

Every line template of the app reads one letter, x (`templatesLimit.ts`, `templatesFunction.ts`, `templatesRelation.ts`: `variables: ['x']`). The bank's version of this exercise needs three other letters:
- the parameters m and k in questions 1 and 2 (« f continue en 2 ⟺ m = 2k − 2 », then « déterminer k et m »);
- h in question 5 (« f(3 + h) = 1/3 − (2/3)h + (1/3)h² » and the approximation affine f(3 + h) ≈ f(3) + f′(3)h).

So the default below (parallel batch: nothing new) gives k = 1/3 and m = −4/3 in the statement, writes every nombre dérivé as a limit in x (the second form of the manual, lim (f(x) − f(a))/(x − a)), and reads the approximation affine on the tangent at 3. All the mathematics of the bank's corrigé stays: continuity at 2, the two one-sided nombres dérivés at 2, dérivable at 2 and the tangent that is the straight part, the horizontal demi-tangente at 4, f′ on ]2, 4[, the point F, the approximation at 3.03 and its error. What is lost: finding m and k.

To keep the bank's version, the board would need line templates that read another letter (h, k, m). That is a new feature for the whole app (rule 3), not built here. The sibling `3s-se-nombre-derive-ex1` and the continuity exercises may need the same thing (h is the manual's first form of the nombre dérivé).

### The exercise, in French, as printed in the app

Le plan est muni d'un repère orthonormé (O, i⃗, j⃗) ; l'unité est le mètre. Le profil d'un toboggan est la courbe 𝒞 de la fonction f définie sur [0, 4] par

    f(x) = −(4/3)x + 4        si 0 ≤ x ≤ 2
    f(x) = (1/3)(x − 4)²      si 2 < x ≤ 4

L'enfant part du point D(0, 4) et arrive au sol au point B(4, 0).

1. Montrer que f est continue en 2.
2. a) Calculer le nombre dérivé à gauche de f en 2.
   b) Montrer que f est dérivable à droite en 2 et calculer f′_d(2). En déduire que f est dérivable en 2.
3. a) Donner une équation de la tangente à 𝒞 au point E d'abscisse 2. Que remarque-t-on ?
   b) Montrer que f est dérivable à gauche en 4 et calculer f′_g(4). Interpréter pour l'enfant.
4. a) Pour tout réel x de ]2, 4[, calculer f′(x).
   b) Déterminer le point F de 𝒞 en lequel la tangente est parallèle à la droite d'équation y = −x. Donner une équation de cette tangente.
5. a) Donner une équation de la tangente T à 𝒞 au point d'abscisse 3. En déduire l'approximation affine de f(x) pour x proche de 3.
   b) Montrer que pour tout x de ]2, 4], f(x) − (−(2/3)x + 7/3) = (1/3)(x − 3)². En déduire une valeur approchée de f(3,03) et l'erreur commise.

`statement` holds the text before question 1 with the function as its `math` line (`f(x) = \begin{cases}…\end{cases}`), so the board pins it on every step (rule 1). One paper part, no part intro.

### The questions (10 board questions), what each uses

| id | label | asks | template | uses |
|---|---|---|---|---|
| nd2q1 | 1 | f continue en 2 | `fn_limit_lines` expr `(1/3)*(x-4)^2`, at 2, side right, value 4/3 (no forme indéterminée: the rewrite card is a pick) | f(2) from the first line |
| nd2q2a | 2.a | f′_g(2) | `fn_limit_lines` expr `-4/3*x+4`, body `(f(x)-f(2))/(x-2)`, at 2 left, value −4/3, goals `-4/3` | q1 (f(2)) |
| nd2q2b | 2.b | f′_d(2), then dérivable en 2 | `fn_limit_lines` expr `(1/3)*(x-4)^2`, same body, at 2 right, value −4/3, goals `(x-6)/3` | q1, q2a |
| nd2q3a | 3.a | tangent at E, remark | `fn_tangent` expr `-4/3*x+4`, at 2, deriv `-4/3`, target `-4/3*x+4`; cards slope, value, line, conclude | q2b (f′(2)) |
| nd2q3b | 3.b | f′_g(4), the child | `fn_limit_lines` expr `(1/3)*(x-4)^2`, body `(f(x)-f(4))/(x-4)`, at 4 left, value 0, goals `(x-4)/3` | — |
| nd2q4a | 4.a | f′(x) on ]2, 4[ | `fn_derivative` expr `(1/3)*(x-4)^2`, target `(2/3)*(x-4)`, inner `2*(x-4)`, innerOf `(x-4)^2` | — |
| nd2q4b1 | 4.b | f′(x) = −1 ⟺ x = 5/2 | `fn_equiv` start `(2/3)*(x-4)=-1` on ]2, 4[, goals `x=5/2`; conclude pick names F and that on [0, 2] the slope is −4/3 ≠ −1 | q4a, q2b |
| nd2q4b2 | 4.b | tangent at F | `fn_tangent` expr `(1/3)*(x-4)^2`, at 2.5, deriv `(2/3)*(x-4)`, target `-x+13/4` | q4a, q4b1 |
| nd2q5a | 5.a | tangent T at 3, approximation affine | `fn_tangent` at 3, target `-2/3*x+7/3`; conclude pick: f(x) ≈ −(2/3)x + 7/3 near 3 | q4a |
| nd2q5b | 5.b | f(x) − T(x) = (1/3)(x − 3)², value at 3.03, error | `fn_relation` lhs `f(x)-(-2/3*x+7/3)`, rel ≥ 0 on ]2, 4], rewriteGoals `(1/3)*(x-3)^2`; conclude pick: courbe au-dessus de T, f(3,03) ≈ T(3,03), error (1/3)(0,03)² | q5a |

All ten graphs were built by the engine (`buildGraphFor`) on 2026-11-29 without error.

### The numbers (engine `values`, `fnAt`)

| id | call | result |
|---|---|---|
| f2 | fnAt `-4/3*x+4` at 2 | 4/3 |
| f2r | fnAt `(1/3)*(x-4)^2` at 2 | 4/3 |
| fp2 | fnAt `-4/3+0*x` at 2 | −4/3 |
| fpg4 | fnAt `(x-4)/3` at 4 | 0 |
| xF | fnAt `x` at 2.5 | 5/2 |
| f4 | fnAt `(1/3)*(x-4)^2` at 4 | 0 |
| fF | fnAt `(1/3)*(x-4)^2` at 2.5 | 3/4 |
| f3 | fnAt `(1/3)*(x-4)^2` at 3 | 1/3 |
| fp3 | fnAt `(2/3)*(x-4)` at 3 | −2/3 |
| t303 | fnAt `-2/3*x+7/3` at 3.03 | 47/150 |
| e303mm | fnAt `1000*(1/3)*(x-3)^2` at 3.03 | 3/10 (mm) |

Limits are the engine's (`fn_limit_lines` refuses a wrong value): 4/3 (q1), −4/3 (q2a, q2b), 0 (q3b). Tangents: y = −(4/3)x + 4 (E), y = −x + 13/4 (F), y = −(2/3)x + 7/3 (T). All agree with the bank's corrigé (3.25 = 13/4, 0.75 = 3/4, 0.3133 ≈ 47/150, 0.0003).

### Steps, cards and pictures (the fact that decides first)

- **nd2q1**: fact: « à droite de 2, f est la deuxième expression; continue ⟺ la limite à droite égale f(2) ». Pick «pas de forme indéterminée» (substitute 2 in (1/3)(x − 4)²), line lim_{x→2⁺} f(x) = 4/3, pick interpret « = f(2), donc continue en 2 ». Picture: `FunctionPlot` of the whole slide (`expr:-4/3*x+4+(1/3)*((x-2+abs(x-2))/2)^2`, the two pieces in one formula, on [0, 4]) with the point E.
- **nd2q2a**: fact: « le taux de variation d'une fonction affine est son coefficient ». Line rewrite: (f(x) − f(2))/(x − 2) = −4/3 (forme 0/0 written as math), line limit, pick interpret « dérivable à gauche ».
- **nd2q2b**: fact: « 0/0, on factorise le haut par (x − 2) ». Line rewrite (x − 6)/3, line limit −4/3, pick interpret « f′_g(2) = f′_d(2): dérivable en 2, pas de cassure ». Picture: `SecantToTangent` at x0 = 2 on the slide (h > 0, the right side).
- **nd2q3a**: fact: « f′(2) = −4/3, f(2) = 4/3 ». Lines slope, value, equation; pick conclude « la tangente est la droite de la partie droite: le raccord est lisse ».
- **nd2q3b**: fact: « f(4) = 0, 0/0, on simplifie par (x − 4) ». Lines, pick interpret « demi-tangente horizontale: l'enfant arrive en glissant parallèlement au sol ». Picture: `FunctionPlot` near B.
- **nd2q4a**: pick rule « une constante fois (x − 4)² », line inner (x − 4)² ′ = 2(x − 4), line f′(x).
- **nd2q4b1**: pick rewrite « parallèle ⟺ même coefficient directeur −1 », line chain ⟺ to x = 5/2, pick conclude « 5/2 ∈ ]2, 4[, F(5/2 ; 3/4); sur [0, 2] le coefficient est −4/3 ».
- **nd2q4b2**: lines slope −1, value 3/4, equation y = −x + 13/4.
- **nd2q5a**: lines slope −2/3, value 1/3, equation; pick conclude « près de 3, f(x) ≈ −(2/3)x + 7/3 (approximation affine) ». Picture: `SecantToTangent` at x0 = 3.
- **nd2q5b**: line rewrite (1/3)(x − 3)², line compare ≥ 0, pick conclude « 𝒞 au-dessus de T; f(3,03) ≈ 47/150 par défaut, erreur (1/3)(0,03)² = 3/10000 ».

Each question: 3 to 5 plan cards, recipe, method card, two similar questions (`same_structure`, `twist`) built by the same template, «Ma copie» copies on every pick card, French `title` on every pick. Help: 3 levels + 3 prepared questions per line or pick step, glossary (nombre dérivé, taux de variation, dérivable à gauche / à droite, demi-tangente, approximation affine).

### New for the app

Nothing (parallel batch: nothing new, defaults used). The adapted wording (k, m given; x instead of h) is the default, and a question for the owner below.

### The owner's answer

- 2026-11-29: parallel batch: nothing new, defaults used. Not shown to the owner yet; his question is under «Open questions».

## Decisions

- k = 1/3 and m = −4/3 are given in the statement; « déterminer k et m » is dropped (no template reads k or m).
- Every nombre dérivé is lim_{x→a} (f(x) − f(a))/(x − a), never the h form (no template reads h).
- 2.c of the bank (dérivable en 2) is the interpretation pick of 2.b (« En déduire que f est dérivable en 2 » added to 2.b's wording). 3.c (dérivable sur [0, 4]) is dropped: no template fits a pure reasoning question.
- The statement's function is one short math line, « f(x) = −(4/3)x + 4 (x ≤ 2), (1/3)(x − 4)² (x > 2) » (no `cases` in the renderer; the longer « si 0 ≤ x ≤ 2 » form was cut off on the simulator, 2026-11-29); the full conditions are in the statement's French text.
- The error at 3,03 is shown in millimetres, 3/10 mm (`e303mm`): 3/10000 m is too large a denominator for `fnAt`.
- 5.b's wording adds « la position de 𝒞 par rapport à T » (the template's claim is f(x) − T(x) ≥ 0).
- The slide is drawn as one formula, `-4/3*x+4+(1/3)*((x-2+abs(x-2))/2)^2` (equal to both pieces), for `FunctionPlot` and `SecantToTangent`.
- The approximation affine is read on the tangent at 3 (5.a), and its error from f(x) − T(x) = (1/3)(x − 3)² (5.b), the same numbers as the bank's h form with x = 3 + h.

## Tutor notes (stage 4, for `TUTOR_NOTES['3s-se-nombre-derive-ex2']`, hybridOnly)

- **nd2q1** (continuity at 2): the student must take the second expression on the right (x > 2) and compare lim_{x→2⁺} f(x) with f(2) from the first expression. Common slips: using −(4/3)x + 4 on the right, or concluding from « f(2) exists ». Picture: the whole slide with `FunctionPlot` (`fn: expr:-4/3*x+4+(1/3)*((x-2+abs(x-2))/2)^2`, domain [0, 4], a point marker at 2) shows the segment and the arc meeting with no jump.
- **nd2q2a** (left nombre dérivé at 2): on the left f is a straight line, so (f(x) − f(2))/(x − 2) simplifies to its slope −4/3 (0/0 first, written as math). Stress that the nombre dérivé is the limit of the taux de variation, not f(2), and that one side alone does not give « dérivable ». Picture: `FunctionPlot` of the slide on [0, 2.5] with the segment; or `SecantToTangent` on `expr:-4/3*x+4` (every secant is the line itself).
- **nd2q2b** (right nombre dérivé at 2, then dérivable at 2): factor (1/3)(x² − 8x + 12) = (1/3)(x − 2)(x − 6), simplify, limit (x − 6)/3 → −4/3; equal to the left one, so f is dérivable at 2 (no cassure, no shock). Slips: dropping the 1/3 (gives −4), « continue ⇒ dérivable ». Picture: `SecantToTangent` (`fn` the slide, x0 = 2, hSteps [1.5, 1, 0.5, 0.2, 0.05]) shows the secants from the right turning into the segment's line.
- **nd2q3a** (tangent at E, remark): slope f′(2) = −4/3 (from 2.b; also the slope of [DE]), f(2) = 4/3, y = −(4/3)x + 4, which is the segment's own line: the arc continues the straight part smoothly. Slip: y = f′(a)(x − a) − f(a). Picture: `FunctionPlot` of the slide with a point at 2; `TangentSlope` on the slide at x0 = 2 shows the tangent lying on the segment.
- **nd2q3b** (left nombre dérivé at 4, the child): f(4) = 0, (1/3)(x − 4)²/(x − 4) = (x − 4)/3 → 0: horizontal demi-tangente, the child reaches the ground gliding parallel to it, no shock. Slip: reading slope 0 as vertical. Picture: `FunctionPlot` of the slide on [2, 4] with a point at 4 (the curve flattens at B).
- **nd2q4a** (f′(x) on ]2, 4[): constant times (x − 4)²; ((x − 4)²)′ = 2(x − 4); f′(x) = (2/3)(x − 4). Slips: dropping 1/3, writing 2x for the square's derivative. Picture: `TangentSlope` on `expr:(1/3)*(x-4)^2`, domain [2, 4], with the slope going from −4/3 to 0.
- **nd2q4b1** (point F): parallel ⇔ same coefficient directeur −1, so (2/3)(x − 4) = −1 ⇔ x = 5/2, which lies in ]2, 4[; on [0, 2] the slope is always −4/3. F(5/2 ; 3/4). Slips: product of slopes = −1 (perpendicular), solving f(x) = −x. Picture: `TangentSlope` on the arc (`expr:(1/3)*(x-4)^2`, domain [2, 4]) with the student sliding to where the tangent's slope is −1.
- **nd2q4b2** (tangent at F): f′(5/2) = −1, f(5/2) = 3/4, y = −x + 13/4. Picture: `FunctionPlot` of the arc with a point at 2.5, or `TangentSlope` at x0 = 2.5.
- **nd2q5a** (tangent T at 3, approximation affine): f′(3) = −2/3, f(3) = 1/3, T : y = −(2/3)x + 7/3; near 3, f(x) ≈ −(2/3)x + 7/3, only near 3. Slip: taking the approximation as exact or using it far from 3. Picture: `SecantToTangent` (`fn` the slide, x0 = 3, hSteps [0.9, 0.6, 0.3, 0.1, 0.03], domain [2, 4]) shows curve and tangent indistinguishable near 3.
- **nd2q5b** (position and error): f(x) − T(x) = (1/3)(x − 3)² ≥ 0, so 𝒞 is above T; f(3,03) ≈ T(3,03) = 47/150 (by default), error (1/3)(0,03)² m = 3/10 mm. Slips: positive difference read as « below », approximation taken as exact. Picture: `FunctionPlot` of `expr:(1/3)*(x-3)^2` on [2, 4] (the difference, a parabola touching 0 at 3), or the slide near 3.

## Open questions

1. **Keep the version with m, k and h?** It needs line templates that accept another letter than x (one new feature for every exercise, built once by one session). Default: no, the exercise is built with k = 1/3, m = −4/3 given and x instead of h.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
