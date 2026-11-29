# 3s-se-fonctions-trigo-ex1

- Chapter: `3s-se.fonctions-trigonometriques` (Fonctions trigonométriques, year 3s, sciences-experimentales)
- Subject: analysis
- Source: our own exercise, `docs/exercises/3se/T1_CH08_FONCTIONS_TRIGONOMETRIQUES.md`, Exercice 1 (values checked by `check_t1_ch08.py`: 341,505 checks pass, 2026-11-29)
- Model in the app: bac2022c-ex4 (structure); words copied only from 4s-m-ln-ex1, 4s-m-exp-ex1, bac2022c-ex4
- Question id prefix: `tr1`
- Stage: 4 done (registered by the coordinator; play test green, TUTOR_NOTES added, 2026-11-29); waiting for its simulator slot (stage 5)

## Stage 0: the plan

### The exercise, as printed

**Partie A.** Soit f la fonction définie sur ℝ par f(x) = cos 2x + √3 sin 2x. On note 𝒞 sa courbe représentative dans un repère orthonormé (O, i, j).

1. Montrer que pour tout réel x : f(x) = 2 cos(2x − π/3).
2. a) Montrer que f est périodique de période π. b) Montrer que la droite d'équation x = π/6 est un axe de symétrie de 𝒞.
3. a) Montrer que f est dérivable sur ℝ et que f'(x) = −4 sin(2x − π/3). b) Étudier le signe de f'(x) pour x ∈ [0, π], puis dresser le tableau de variation de f sur [0, π].
4. a) Résoudre dans ℝ l'équation f(x) = 1, puis donner ses solutions dans [0, π]. b) Résoudre dans [0, π] l'inéquation f(x) ≥ 1.
5. a) Déterminer une équation de la tangente T à 𝒞 au point d'abscisse 0. b) En déduire la limite de (cos 2x + √3 sin 2x − 1) / x quand x tend vers 0.
6. Tracer la restriction de 𝒞 à [0, π], puis expliquer comment obtenir 𝒞 sur [−π, 2π].

**Partie B.** Soit g la fonction définie sur [0, π/2[ par g(x) = tan x − x.

1. Montrer que g est dérivable sur [0, π/2[ et que g'(x) = tan² x.
2. a) Dresser le tableau de variation de g (on précisera la limite de g à gauche en π/2). b) En déduire que pour tout x de [0, π/2[ : tan x ≥ x.
3. a) Donner une équation de la tangente à la courbe de la fonction tan au point O. b) Préciser la position de la courbe de tan par rapport à cette tangente sur ]−π/2, π/2[.

No `statement` (the paper starts with «Partie A»); each part's opening is its `paper.intro` with the function as a `math` line (rule 1).

### The questions, their template, and what the engine already confirms

Probed on 2026-11-29 with `buildGraphFor` (a scratch script, nothing saved in the app). «OK» = the template builds with these args today.

| id | Asked | Uses | Template (args) | Engine today |
|---|---|---|---|---|
| tr1a1 | f(x) = 2cos(2x − π/3) | — | `fn_rewrite` expr `2cos(2x-pi/3)` → target `cos(2x)+sqrt(3)*sin(2x)`; picks before: the formula cos(a − b), the values cos π/3 = 1/2, sin π/3 = √3/2 | OK |
| tr1a2a | period π | tr1a1 | `fn_rewrite` expr `2cos(2(x+pi)-pi/3)` → `2cos(2x-pi/3)`; pick «cos est périodique de période 2π» | OK |
| tr1a2b | axe x = π/6 | tr1a1 | `fn_rewrite` expr `2cos(2(pi/3-x)-pi/3)` → `2cos(2x-pi/3)`; pick «2 × π/6 − x», pick «cos est paire» | OK |
| tr1a3a | f'(x) = −4 sin(2x − π/3) | tr1a1 | `fn_derivative` expr `cos(2x)+sqrt(3)*sin(2x)`, target `-4*sin(2x-pi/3)`, inner `2`, innerOf `2x-pi/3` | OK |
| tr1a3b | sign of f' on [0, π], table | tr1a3a | `fn_variation` (picks sign / ends / table), top line f(π/6) = 2 | OK only with `at: 0.5235987755982988` (N2) |
| tr1a4a | f(x) = 1 in ℝ, then in [0, π] | tr1a1 | `fn_equiv` start `2cos(2x-pi/3)=1` → `cos(2x-pi/3)=1/2` (on [0, π]), then picks: the two families, the solutions in [0, π] | the line OK; «x = π/3 + kπ ou x = kπ» and «0, π/3, π» cannot be lines (N4) |
| tr1a4b | f(x) ≥ 1 in [0, π] | tr1a4a, tr1a3b | `fn_equiv` start `2cos(2x-pi/3)>=1` → `cos(2x-pi/3)>=1/2` on [0, π], then a pick of the set [0, π/3] ∪ {π} | the line OK; the union cannot be a line (N4) |
| tr1a5a | T : y = 2√3 x + 1 | tr1a3a | `fn_tangent` at 0 | **refused**: «f' at 0 is not a rational the engine can confirm» (slope 2√3, N3) |
| tr1a5b | lim (f(x) − 1)/x = 2√3 in 0 | tr1a5a | `fn_limit_lines` expr `(cos(2x)+sqrt(3)*sin(2x)-1)/x`, at 0, value `2sqrt(3)`; first card a pick «c'est le nombre dérivé f'(0)» | OK |
| tr1a6 | sketch on [0, π], translations ±π i | tr1a2a, tr1a3b | `fn_sketch` (picks: points, tangents, translation) | OK (picks) |
| tr1b1 | g'(x) = tan² x | — | `fn_derivative` expr `tan(x)-x`, target `tan(x)^2`, inner `1+tan(x)^2`, innerOf `tan(x)` | OK |
| tr1b2a | table of g, lim in π/2⁻ = +∞ | tr1b1 | `fn_variation` (picks) + `fn_limit_lines` expr `tan(x)-x`, side left, value `+inf` | OK only with `at: 1.5707963267948966`, which would print as a decimal (N2) |
| tr1b2b | tan x ≥ x on [0, π/2[ | tr1b2a | `fn_relation` lhs `tan(x)`, rel ≥, rhs `x`, on {0, π/2[} | OK (same π/2 printing, N2) |
| tr1b3a | tangent to tan at O: y = x | tr1b1 | `fn_tangent` expr `tan(x)`, deriv `1+tan(x)^2`, at 0, target `x` | OK |
| tr1b3b | position on ]−π/2, π/2[ | tr1b2b, tan impaire | picks (above on ]0, π/2[, below on ]−π/2, 0[ by oddness, crosses at O) | OK (picks) |

Values (`values`, engine `fnAt`): f(0) = 1, g(0) = 0. f(π/6) = 2, f(2π/3) = −2, f(π) = 1 need x written as `pi/6` (N2). f'(0) = 2√3 is not a fraction: `fnAt` refuses it (N3). The official correction agrees with the Python check everywhere; no typo found.

### The fact that decides, and its picture (D113)

- tr1a1: cos(a − b) = cos a cos b + sin a sin b, with cos π/3 = 1/2, sin π/3 = √3/2. Picture: `FunctionPlot` of f and of 2cos(2x − π/3), one curve on the other.
- tr1a2a: cos repeats every 2π, so 2(x + π) adds 2π. Picture: `FunctionPlot` on [−π, 2π], same arc every π.
- tr1a2b: f(π/3 − x) = f(x) (the point symmetric to x about π/6). Picture: `FunctionPlot` with the line x = π/6 as a marker.
- tr1a3a: (cos u)' = −u' sin u with u = 2x − π/3, u' = 2.
- tr1a3b: f'(x) has the sign opposite to sin u, u ∈ [−π/3, 5π/3]. Picture: `FunctionPlot` of f' with `colorBySign`.
- tr1a4: cos u = 1/2 = cos π/3; cos u ≥ 1/2 on the circle. Picture: `FunctionPlot` of f with the line y = 1 (no circle component exists; see open question 2).
- tr1a5: the tangent in 0, slope f'(0). Picture: `TangentSlope`. tr1a5b: `SecantToTangent` (the rate (f(x) − f(0))/x → f'(0)).
- tr1b2a: tan x → +∞ near π/2 from the left. Picture: `LimitExplorer` of tan x − x.
- tr1b3b: the curve of tan above y = x on the right, below on the left. Picture: `FunctionPlot` of tan x − x with `colorBySign`.

### New for the app (each needs the owner's yes)

- **N1. A π key on the keypad.** The «Fonctions» layer has sin, cos, tan, √ but no π (`src/lesson/worksheet/keys.ts`). Every line of this exercise has π in it (2x − π/3). **Default: add π to the «Fonctions» layer.** Needed by every trigonometry exercise.
- **N2. A point written with π.** `at`, `on` and `fnAt`'s `x` take only numbers, so π/2 would be a decimal (1,5707…) on the board and in the limit's label. **Default: accept text like `"pi/2"` there, read by the safe parser, printed π/2.**
- **N3. A tangent whose slope is a square root.** `fn_tangent` accepts only a fraction for f'(a); here f'(0) = 2√3. **Default: let `fn_tangent` (and `fnAt`) accept an exact value a√b, checked numerically.** Without it: tr1a5a becomes a plain line `y = 2√3 x + 1` (`fn_rewrite`), losing the slope / value steps.
- **N4. Solution sets with «ou» and with k ∈ ℤ.** A line cannot say «x = π/3 + kπ ou x = kπ» nor «S = [0, π/3] ∪ {π}». **Default: nothing new. The lines go up to cos(2x − π/3) = 1/2 and cos(2x − π/3) ≥ 1/2 (engine-checked); the families and the final set are picks (cards with math), as the table of variation is in bac2022c-ex4.**
- **N5 (small, maybe none).** The curves' x-axis is graduated in decimals; π/6, π/3… would show as markers only. **Default: markers with their π label if `MarkerSchema` allows a label, else decimals.**

With N4 and N5 at their default, the exercise needs N1, N2 and N3. N1 and N2 are needed by every trigonometry exercise (the batch has no other one today).

### Owner's answer

2026-11-29: «Yes, use defaults». Built the same day by this session:
- N1: π on the «Fonctions» layer (`src/lesson/worksheet/keys.ts`, `src/lesson/lines/editor.ts` SYMBOLS and `fromAst`, i18n `worksheet.key.pi`).
- N2: `src/engine/constantPoint.ts`; `at` in `fn_limit_lines` and `fn_variation`, `on` ends in the relation templates, `fnAt`'s `x` accept `"pi/2"`; the limit head and the top label print π/2; analysis value lines read π (`lineChain.ts`).
- N3: `fn_tangent` `slopeExact` (the slope step becomes a line read by samples); f(a) and f′(a) fall back to a small fraction read as a real.
- N4, N5: defaults (picks; markers).
- Tests: `src/method/trigPoints.test.ts` (10), `editor.test.ts` and `keys.test.ts` updated.

## As built (2026-11-29)

- 16 questions (2.a of Partie B is split in two: the limit `tr1b2a1`, then the table `tr1b2a2`), 50 steps, 52 «Mes erreurs» entries, 150 prepared questions, 6 glossary entries.
- Templates: `fn_rewrite` (1, 2.a, 2.b), `fn_derivative` (3.a, B1), `fn_variation` (3.b with the top line f(π/6) = 2, B2.a table with g(0) = 0), `fn_equiv` (4.a on ℝ, 4.b on [0, π]), `fn_tangent` (5.a with `slopeExact: "2sqrt(3)"`, B3.a with h = tan), `fn_limit_lines` (5.b: body `(f(x)-f(0))/(x-0)` at 0, value 2√3; B2.a: tan x − x at `"pi/2"` on the left, +∞), `fn_sketch` (6, picks only), `fn_relation` (B2.b tan x ≥ x on [0, π/2[; B3.b tan x − x ≤ 0 on ]−π/2, 0]).
- 5.b: the forme indéterminée 0/0 is not lifted by algebra; the «rewrite» card is a pick («c'est le taux de variation de f en 0») and the limit line reads `lim(x→0)((f(x)−f(0))/(x−0)) = 2√3`. The engine confirms the limit numerically.
- The families «x = π/3 + kπ ou x = kπ», the solutions in [0, π] and S = [0, π/3] ∪ {π} are pick cards (N4 default).
- Partie B calls the function tan «{tan}» (an `fr` run) so it never mixes with «la tangente» (the line). In B3.a the function is named h (templates take one letter).
- Pictures today: `FunctionPlot` extras on 6 (the curve on [−π, 2π], the sommet marked) and on B3.b (tan x − x with `colorBySign`, O marked).
- Content written by a generator kept outside the repo (shared notes folder, `trigo-ex1-generator/`); edit the JSON directly once registered.

- Stage 4 fixes: 2.b twist is now 3cos(x − π/4), axis x = π/4; 5.b's similar questions rewrite into known limits (2 sin x / x, 5 tan(5x)/(5x)); 6's similar questions carry a top line (g(π/4) = 2, h(π/2) = 3) so the board closes them alone; 3.b's slip is «the 2 in front forgotten» (cos 0 = 1), since a slip through cos(π/3) is not exact for the engine.

## Tutor notes (stage 4, for `TUTOR_NOTES['3s-se-fonctions-trigo-ex1']`, hybridOnly)

- tr1a1: The student rewrites 2cos(2x − π/3) with cos(a − b) = cos a cos b + sin a sin b and cos(π/3) = 1/2, sin(π/3) = √3/2. Typical slips: cutting cos(a − b) into cos a − cos b, the minus sign of cos(a + b), swapping cos and sin of π/3. Picture: FunctionPlot of f and of 2cos(2x − π/3) on the same axes (one curve on the other); a unit circle with the angle π/3 if a circle component exists.
- tr1a2a: f(x + π) = 2cos(2x + 2π − π/3) = f(x); the 2 in front of x multiplies π. Slips: shifting by π only once, thinking cos has period π. Picture: FunctionPlot of f on [−π, 2π] with markers every π, the same arc repeating.
- tr1a2b: The symmetric point of x about x = π/6 is π/3 − x; then cos is even. Slips: x + π/6 (a translation), believing an axis needs f even. Picture: FunctionPlot of f with a point marker at π/6 (the sommet), fold the curve mentally about the vertical line.
- tr1a3a: (cos u)' = −u' sin u with u = 2x − π/3, u' = 2, so f'(x) = −4 sin(2x − π/3). Slips: forgetting u' (−2 sin), losing the minus sign, keeping −π/3 in u'. Picture: TangentSlope on f near π/6 (slope 0 at the sommet).
- tr1a3b: For x ∈ [0, π], u ∈ [−π/3, 5π/3]; f' has the sign opposite to sin u: + on [0, π/6[, − on ]π/6, 2π/3[, + on ]2π/3, π]. Values f(0) = 1, f(π/6) = 2, f(2π/3) = −2, f(π) = 1. Slips: sign of sin instead of −sin, using u ∈ [0, π]. Picture: FunctionPlot of f' (expr:-4*sin(2x-pi/3)) on [0, 3.15] with colorBySign, then VariationTableBuilder on f.
- tr1a4a: 2cos u = 1 ⇔ cos u = 1/2 = cos(π/3) ⇔ u = ±π/3 + 2kπ ⇒ x = π/3 + kπ or x = kπ; in [0, π]: 0, π/3, π. Slips: one family only, keeping 2kπ after dividing by 2, missing the ends. Picture: FunctionPlot of f on [0, 3.15] with the line y = 1 (markers at 0, π/3, π).
- tr1a4b: f(x) ≥ 1 on [0, π] ⇔ cos u ≥ 1/2 with u ∈ [−π/3, 5π/3]: u ∈ [−π/3, π/3] or u = 5π/3, so S = [0, π/3] ∪ {π}. Slips: wrong arc, forgetting the isolated solution π, wrong interval for u. Picture: FunctionPlot of f on [0, 3.15], shade where f ≥ 1.
- tr1a5a: f'(0) = −4 sin(−π/3) = 2√3 (sin is odd), f(0) = 1, T: y = 2√3 x + 1. Slips: swapping slope and value, sign of sin(−π/3). Picture: TangentSlope or SecantToTangent on expr:cos(2x)+sqrt(3)*sin(2x) at 0.
- tr1a5b: (cos 2x + √3 sin 2x − 1)/x = (f(x) − f(0))/(x − 0) → f'(0) = 2√3. Slips: plugging x = 0 (0/0), giving f(0) = 1. Picture: SecantToTangent at 0 (secant slopes approaching 2√3).
- tr1a6: Points (0;1), (π/6;2), (π/3;1), (5π/12;0), (2π/3;−2), (11π/12;0), (π;1); horizontal tangents at the sommets; translations ±π i. Slips: translating by 2π, symmetry about the y-axis, plotting a plain cosine. Picture: FunctionPlot of f on [−π, 2π] (the extras frame already shows it).
- tr1b1: g'(x) = (1 + tan² x) − 1 = tan² x on [0, π/2[. Slips: forgetting −1, (tan)' = tan², (tan)' = cos. Picture: FunctionPlot of tan² x on [0, 1.5] (a square, never negative).
- tr1b2a1: tan x → +∞ when x → π/2⁻, x → π/2, so g → +∞; vertical asymptote x = π/2. Slips: a finite value for tan, calling +∞ − π/2 a forme indéterminée, a horizontal asymptote. Picture: LimitExplorer on expr:tan(x)-x approaching 1.5707 from the left.
- tr1b2a2: g' = tan² x ≥ 0, zero only at 0: g strictly increasing from g(0) = 0 to +∞. Slips: thinking a square can be negative, tan 0 = 1, a value at π/2. Picture: VariationTableBuilder / FunctionPlot of tan x − x on [0, 1.5].
- tr1b2b: g increasing and g(0) = 0 ⇒ g(x) ≥ 0 ⇔ tan x ≥ x, equality only at 0. Slips: checking one value, strict inequality at 0. Picture: FunctionPlot of tan x and of x on [0, 1.4] (curve above the line).
- tr1b3a: (tan)'(0) = 1, tan 0 = 0: tangent y = x at O. Slip: slope taken as tan 0 = 0. Picture: TangentSlope on expr:tan(x) at 0.
- tr1b3b: tan is odd: for x ∈ ]−π/2, 0[, tan x − x = −g(−x) < 0, so the curve is below y = x on the left, above on the right, crossing at O. Slips: «above everywhere», redoing the study on the left. Picture: FunctionPlot of tan x − x on [−1.3, 1.3] with colorBySign (the extras frame already shows it).

## Decisions

## Open questions

1. N1 to N3: build them (default), or build this exercise without π lines (not possible: no line can be typed)?
2. A trigonometric circle component (to read cos u ≥ 1/2) does not exist; default: no circle, the curve with y = 1 instead.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
