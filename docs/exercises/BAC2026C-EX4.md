# bac2026c-ex4

- Chapter: `4s-m.fonction-logarithme` (Fonction logarithme népérien, year 4s, mathematiques)
- Subject: analysis
- Source: Examen du baccalauréat, session de contrôle 2026, section Mathématiques, Exercice 4 (7 points). Notes: `docs/bac/maths/2026-controle.md`, never the scan.
- Model in the app: `bac2022c-ex4` (part A built, the rest «Bientôt»), `4s-m-ln-ex1` (logarithm lines).
- Question-id prefix: `b26c4`.
- Stage: 3 passes with `--fast`; waits for the coordinator («ready to register»).

## Stage 0: the plan

### The exercise, as printed

Soit f la fonction définie sur ]0, +∞[ par f(x) = ln(x + 1) − ln(x) − 1/x. On désigne par C_f la courbe représentative de f dans un repère orthonormé (O, i⃗, j⃗).

**Partie I**
1. a) Vérifier que pour tout x > 0, f(x) = ln(1 + 1/x) − 1/x. Calculer lim_{x→+∞} f(x). Interpréter graphiquement.
   b) Montrer que lim_{x→0⁺} f(x) = −∞. Interpréter graphiquement.
2. a) Montrer que pour tout x ∈ ]0, +∞[, f′(x) = 1/(x²(x + 1)).
   b) Dresser le tableau de variation de f.
3. Dans la figure 2 de l'annexe, on a tracé la courbe C_g de la fonction g définie sur ]0, +∞[ par g(x) = −1/x.
   a) Étudier la position de la courbe C_f par rapport à la courbe C_g.
   b) Tracer la courbe C_f dans la figure 2.
4. a) Montrer que pour tout x ∈ ]0, +∞[, ∫₁ˣ (ln(t + 1) − ln t) dt = (x + 1) ln(x + 1) − x ln x − 2 ln 2.
   b) Calculer l'aire de la partie du plan limitée par C_f, C_g et les droites x = 1 et x = 2.

**Partie II** (A_n, the area between n and n + 1; its bounds, its limits; S_n by Chasles.) Printed in full on the paper, status «soon».

### What is built («Partie A» of the brief = Partie I, questions 1 to 3)

The paper calls its parts I and II (not A, B, C). Built: Partie I questions 1.a to 3.b. Not built, on the paper with «Bientôt»: Partie I question 4 (integrals: wave 2, no integral line yet) and all of Partie II (integrals and sequences: wave 2). This follows `bac2022c-ex4`, where a part's questions are «available» and the rest «soon».

| App id | Paper | Template | Cards (L = lines, P = pick) | Uses |
|---|---|---|---|---|
| `b26c4_1a1` | 1.a (vérifier) | `fn_rewrite` | idea P, rewrite L, conclude P | — |
| `b26c4_1a2` | 1.a (limite + interpréter) | `fn_limit_lines` at +∞ | rewrite L (to ln(1 + 1/x) − 1/x), limit L, interpret P (y = 0) | 1a1 |
| `b26c4_1b` | 1.b | `fn_limit_lines` at 0⁺, `given` | rewrite L (to ln(x + 1) − (1 + x ln x)/x), limit L (lemma x ln x → 0), interpret P (x = 0) | — |
| `b26c4_2a` | 2.a | `fn_derivative` | rule P, inner L ((ln(x + 1))′), derive L (to the given form) | — |
| `b26c4_2b` | 2.b | `fn_variation` (no top) | sign P, ends P, table P | 1a2, 1b, 2a |
| `b26c4_3a` | 3.a | `fn_relation` lhs f(x) + 1/x > 0 | rewrite L (to ln(1 + 1/x)), compare L, conclude P (C_f above C_g) | 1a1 |
| `b26c4_3b` | 3.b | `fn_sketch` | asymptote P, position P, curve P, then the plot (extra) | 1a2, 1b, 2b, 3a |

### Numbers (engine)

- Every template above was built by the engine (`buildGraphFor`, 2026-12-04): the limits (0 at +∞, −∞ at 0⁺; the forme indéterminée is found at both points), the rewrite (f(x) = ln(1 + 1/x) − 1/x on ]0, +∞[), the derivative (1/(x²(x + 1)), inner 1/(x + 1)), the relation f(x) + 1/x = ln(1 + 1/x) > 0 on ]0, +∞[, and each similar question.
- Values: `f1` = `fnAt(f, 1)` = ln 2 − 1 ≈ −0,307 (a point of the plot in 3.b).
- Official correction: «non vérifié» values only; the engine agrees on all of part I that is built (lim +∞ = 0, f increasing from −∞ to 0 so f < 0, C_f above C_g). Not built, checked in Python only: I.4b area = 3 ln 3 − 4 ln 2 ≈ 0,5232 u.a. (agrees). No correction error found in this exercise.

### The fact that decides, the picture, the split (D113)

- 1a1: ln a − ln b = ln(a/b) and (x + 1)/x = 1 + 1/x. Picture: none needed beyond the number lines (Dessin kind: ln curve read at a quotient).
- 1a2: in the rewritten form, 1/x → 0 so ln(1 + 1/x) → ln 1 = 0. Picture: a model g with a horizontal asymptote at y = 2 (never y = 0). Split: rewrite first (lim lines), then read term by term.
- 1b: (+∞) + (−∞) is a forme indéterminée; factor by 1/x, x ln x → 0. Picture: the curve of x ln x near 0 (named h). Split: rewrite, then read.
- 2a: (ln u)′ = u′/u and (1/x)′ = −1/x². Picture: tangent slope on a model ln curve.
- 2b: x²(x + 1) > 0 on ]0, +∞[ so f′ > 0. Picture: the sign of a model derivative.
- 3a: f(x) − g(x) = ln(1 + 1/x), and 1 + 1/x > 1 so ln(1 + 1/x) > 0. Picture: ln curve above 0 after 1.
- 3b: asymptotes x = 0 and y = 0, f increasing and below the axis, above C_g. The plot of f itself is shown only after the last pick (extra), as in `4s-m-ln-ex1` 5.

### Owner's answer

Parallel batch: nothing new, defaults used (2026-12-04).

## Decisions

- One paper question 1.a becomes two board questions (vérifier, then the limit with its interpretation), as `4s-m-ln-ex1` splits its 1.a.
- 1.b keeps the bac method of the class (factor by 1/x, x ln x → 0) instead of the paper's change of variable t = 1/x: the lim lines read x only.
- In 3.a the difference f(x) − g(x) is written f(x) + 1/x in the lines (a template reads only the one name f); the words say «f(x) − g(x)».

## Tutor notes

For `TUTOR_NOTES['bac2026c-ex4']` (stage 4, coordinator). English, for the model, `hybridOnly: true`.

- `b26c4_1a1` (vérifier f(x) = ln(1 + 1/x) − 1/x): the decisive fact is ln a − ln b = ln(a/b), then (x + 1)/x = 1 + 1/x; the last −1/x is untouched. Typical slips: ln(a − b) (gives f = −1/x), (x + 1)/x read as 1 + x, the equality said for every real x. Picture: the ln curve with points at 2, 3 and 6 (`FunctionPlot`, fn `expr:ln(x)`, name h), heights ln 6 − ln 2 = ln 3. Never plot f.
- `b26c4_1a2` (lim f at +∞ = 0, asymptote y = 0): the first form is (+∞) − (+∞); use the verified form, 1/x → 0 so ln(1 + 1/x) → ln 1 = 0. Slips: ln 1 = 1, a zero limit taken as «no asymptote», y = 0 mixed with x = 0. Picture: a model h(x) = ln(1 + 7/x) + 4 with its horizontal asymptote y = 4 (`FunctionPlot` with an `asymptote` marker), never y = 0.
- `b26c4_1b` (lim f at 0⁺ = −∞, given; asymptote x = 0): −ln x → +∞ and −1/x → −∞ is a forme indéterminée; write −ln x − 1/x = −(1 + x ln x)/x and use x ln x → 0 (cours). Slips: x ln x → −∞, sign of the infinity lost, Cf said to cut the y-axis. Picture: the curve of h(x) = x ln x near 0 (`FunctionPlot`, domain [0,01 ; 1,5]); for the asymptote a model 1/(x − 2)² near 2.
- `b26c4_2a` (f′(x) = 1/(x²(x + 1)), given): f is a sum; (ln u)′ = u′/u, (ln x)′ = 1/x, (1/x)′ = −1/x²; then one denominator x²(x + 1) and expand every product (the board credits the fully expanded line x² − x² − x + x + 1 best). Slips: (1/x)′ = 1/x², (ln(x + 1))′ = 1/x. Picture: `TangentSlope` on the model h(x) = ln(x + 3) at x0 = 0 (slope 1/3).
- `b26c4_2b` (variation table): x² > 0 and x + 1 > 0 on ]0, +∞[, so f′ > 0; ends −∞ (0⁺) and 0 (+∞) from 1.a/1.b; f strictly increasing, so f(x) < 0 (0 is a limit, not a maximum). Slips: a sign change at −1 (outside the domain), ends swapped, 0 taken as a maximum. Picture: a positive model derivative 5/(x(x + 4)) and an increasing model 2 − 1/x under its asymptote y = 2 (`FunctionPlot`).
- `b26c4_3a` (position of Cf and Cg, g(x) = −1/x): f(x) − g(x) = f(x) + 1/x = ln(x + 1) − ln x = ln(1 + 1/x); 1 + 1/x > 1 so the difference is strictly positive: Cf above Cg on ]0, +∞[, no crossing. Slips: −g written −1/x, positive difference read as «below». Picture: the ln curve crossing the x-axis at 1 (`FunctionPlot` ln with a point at 1), and a model difference ln(1 + 4/x) above the axis.
- `b26c4_3b` (draw Cf with Cg): asymptotes x = 0 and y = 0 (+∞); Cf below the x-axis and above Cg; increasing from −∞ to 0; a point (1 ; ln 2 − 1 ≈ −0,31). Slips: x = 0 forgotten, Cf cutting the x-axis, Cf below Cg. Picture: the model h(x) = 2 − 1/(x − 1) with asymptote y = 2 while he picks; after the last pick the board shows f itself (`FunctionPlot` of f with the `asymptote` marker y = 0 and the point at 1).

## Open questions

None.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
