# 3s-complexes-ex3 · Exercice 3 : vrai ou faux, puis formes trigonométriques

Shared by `3s-se.nombres-complexes`, `3s-m.nombres-complexes` and `3s-st.nombres-complexes`. Exercise 3 uses `analysis` and version `3s-complexes-ex3-0.1.0`. No section is specified. Teacher review is pending (`reviewed: false`).

## Stage 0

The paper comes from [the chapter](3se/T2_CH04_NOMBRES_COMPLEXES.md). Its two long pairs in B.1 and B.2 are each split across two boards so that students can check one number at a time. Only the third-year common syllabus is needed. In particular, the square is a product of two identical factors.

### The exercise, as printed

Vrai ou faux, puis formes trigonométriques

### Partie A — Vrai ou faux

Répondre par « vrai » ou « faux », en justifiant.

1. Le conjugué de (2 − i)/(1 + i) est (1 + 3i)/2.
2. |(3 + 4i)(1 − i)| = 5√2.
3. −π/3 est un argument de −1 + i√3.
4. Pour tout nombre complexe z, z + z̄ est un réel.
5. i²⁰²⁷ = i.

### Partie B

On considère les nombres complexes a = √3 + i et b = 1 − i.

1. Déterminer le module et un argument de a et de b, puis écrire a et b sous forme trigonométrique.
2. En déduire le module et un argument de ab et de a/b.
3. a) Écrire a² sous forme algébrique.
   b) Retrouver ce résultat à l'aide du module et d'un argument de a².

### Steps on the board

Each row starts with a choice. The middle steps are written lines in order. The final choice explains the calculation. Every board ends with the recipe and two independent practice questions.

- A.1 (`cp3A1`, `cx_lines`) — Pick « Vrai » → `(2-i)/(1+i) = (1-3i)/2` → `conj((2-i)/(1+i)) = (1+3i)/2` → Pick « Le réel est conservé et le coefficient de i devient son opposé. »
- A.2 (`cp3A2`, `cx_lines`) — Pick « Vrai » → `|3+4i| = 5` → `|1-i| = sqrt(2)` → `|(3+4i)*(1-i)| = 5*sqrt(2)` → Pick « Le module obtenu est le produit des deux modules. »
- A.3 (`cp3A3`, `cx_lines`) — Pick « Faux » → `|-1+i*sqrt(3)| = 2` → `(-1+i*sqrt(3))/(2) = -1/2+i*sqrt(3)/2` → `arg(-1+i*sqrt(3)) ≡ 2π/3 [2π]` → Pick « Le sinus proposé est négatif alors que l’ordonnée est positive. »
- A.4 (`cp3A4`, `cx_lines`) — Pick « Vrai » → `conj(x+i*y) = x-i*y` → `(x+i*y)+conj(x+i*y) = 2*x` → Pick « Les termes en i s’annulent pour tous les réels x et y. »
- A.5 (`cp3A5`, `cx_lines`) — Pick « Faux » → `i^4 = 1` → `i^2027 = -i` → Pick « Le reste est trois, on multiplie i par son carré. »
- B.1 (a) (`cp3B1a`, `cx_lines`) — Pick « On calcule la longueur en prenant la racine carrée. » → `|a| = 2` → `arg(a) ≡ π/6 [2π]` → `a = 2*(cos(π/6)+i*sin(π/6))` → Pick « En multipliant les deux coordonnées par le module, on retrouve le nombre donné. »
- B.1 (b) (`cp3B1b`, `cx_lines`) — Pick « À droite et en bas. » → `|b| = sqrt(2)` → `arg(b) ≡ -π/4 [2π]` → `b = sqrt(2)*(cos(-π/4)+i*sin(-π/4))` → Pick « En multipliant les deux coordonnées par le module, on retrouve le nombre donné. »
- B.2 (ab) (`cp3B2p`, `cx_lines`) — Pick « On multiplie les deux modules. » → `|a*b| = 2*sqrt(2)` → `arg(a*b) ≡ -π/12 [2π]` → Pick « L’ajout de l’angle négatif donne ici une direction sous l’axe réel. » Uses `cp3B1a`, `cp3B1b`.
- B.2 (a/b) (`cp3B2q`, `cx_lines`) — Pick « On garde les modules dans l’ordre du quotient. » → `|a/b| = sqrt(2)` → `arg(a/b) ≡ 5π/12 [2π]` → Pick « Retirer l’angle négatif revient à ajouter son opposé. » Uses `cp3B1a`, `cp3B1b`.
- B.3 a) (`cp3B3a`, `cx_lines`) — Pick « On inclut aussi le produit qui apparaît deux fois. » → `a^2 = 2+2*sqrt(3)*i` → Pick « Le carré de i diminue l’abscisse d’une unité. »
- B.3 b) (`cp3B3b`, `cx_lines`) — Pick « On applique la règle du produit à deux facteurs identiques. » → `|a^2| = 4` → `arg(a^2) ≡ π/3 [2π]` → `a^2 = 2+2*sqrt(3)*i` → Pick « Les deux méthodes donnent la même abscisse et la même ordonnée. » Uses `cp3B1a`, `cp3B3a`.

### Numbers and verification

[The chapter check](3se/check_t2_ch04.py) and the worked solution agree. The chapter script checks the five claims and the polar and algebraic results below. The app checks each reference with `cx_lines`. A stated result in A.1 or A.2 and the earlier result in B.3(b) require an intermediate expression (`given`).

- `cp3A1` — Vrai. (2−i)/(1+i) = (2−i)(1−i)/2 = (1−3i)/2. Son conjugué vaut (1+3i)/2.
- `cp3A2` — Vrai. |3+4i| = √(9+16) = 5 et |1−i| = √2. Le module du produit vaut 5√2.
- `cp3A3` — Faux. Le module vaut √(1+3) = 2. Le cosinus vaut −1/2 et le sinus vaut √3/2. Un argument est 2π/3. L’écart avec −π/3 vaut π et non un tour complet.
- `cp3A4` — Vrai. Avec z = x + iy, son conjugué est x − iy. La somme vaut (x + iy) + (x − iy) = 2x, réel pour tous réels x et y.
- `cp3A5` — Faux. i^4 = (−1)^2 = 1. 2027 = 4 × 506 + 3, donc i^2027 = (i^4)^506 × i^3 = −i.
- `cp3B1a` — |a| = √(3+1) = 2. cos θ = √3/2 et sin θ = 1/2, donc arg(a) ≡ π/6 [2π]. a = 2(cos(π/6) + i sin(π/6)).
- `cp3B1b` — |b| = √(1+1) = √2. cos θ = √2/2 et sin θ = −√2/2, donc arg(b) ≡ −π/4 [2π]. b = √2(cos(−π/4) + i sin(−π/4)).
- `cp3B2p` — |ab| = 2 × √2 = 2√2. arg(ab) ≡ π/6 + (−π/4) ≡ −π/12 [2π].
- `cp3B2q` — Le dénominateur est non nul. |a/b| = 2/√2 = √2. arg(a/b) ≡ π/6 − (−π/4) ≡ 5π/12 [2π].
- `cp3B3a` — a² = (√3 + i)² = 3 + 2√3 i + i². Comme i² = −1, on obtient a² = 2 + 2√3 i.
- `cp3B3b` — |a²| = |a|² = 4 et arg(a²) ≡ 2 × π/6 ≡ π/3 [2π]. a² = 4(cos(π/3) + i sin(π/3)) = 4(1/2 + i√3/2) = 2 + 2√3 i.

Each `\val{id}` below comes from `countExpr`. The arguments represent printed constants and intermediate integers. The template computes the complex quantities using the references listed above. The warm-up checks the cube of i, the conjugate of −x + iy, the length OM and the two signs in the lower left quadrant.

| Value | Engine call | Result |
| --- | --- | ---: |
| `three` | `countExpr({"expr":"3"})` | 3 |
| `one` | `countExpr({"expr":"1"})` | 1 |
| `two` | `countExpr({"expr":"1+1"})` | 2 |
| `four` | `countExpr({"expr":"2^2"})` | 4 |
| `five` | `countExpr({"expr":"5"})` | 5 |
| `six` | `countExpr({"expr":"2*3"})` | 6 |
| `eight` | `countExpr({"expr":"2^3"})` | 8 |
| `nine` | `countExpr({"expr":"3^2"})` | 9 |
| `sixteen` | `countExpr({"expr":"4^2"})` | 16 |
| `n2027` | `countExpr({"expr":"4*506+3"})` | 2027 |
| `n506` | `countExpr({"expr":"506"})` | 506 |
| `n2025` | `countExpr({"expr":"2025"})` | 2025 |
| `n2030` | `countExpr({"expr":"2030"})` | 2030 |
| `zero` | `countExpr({"expr":"1-1"})` | 0 |
| `twelve` | `countExpr({"expr":"3*4"})` | 12 |

### Practice inputs and expected lines

The practice reviewer checks every line against the graph. For A.1, A.2 and A.5 the student gives the intermediate calculation and result in one chain. This avoids mistaking a later result for a slip on an earlier step.

- `cp3A1` — `\frac{4+i}{1-i}` → `(3-5i)/2` / `\frac{1+3i}{2+i}` → `1-i`
- `cp3A2` — `|(1+2i)(3-2i)|` → `sqrt(65)` / `|(-6+8i)(2+2i)|` → `20*sqrt(2)`
- `cp3A3` — `1+i\sqrt{3}` → `2`, `1/2+i*sqrt(3)/2`, `π/3 [2π]` / `-2-2i` → `2*sqrt(2)`, `-sqrt(2)/2-i*sqrt(2)/2`, `-3π/4 [2π]`
- `cp3A4` — `w=3x+iy` → `3*x-i*y`, `6*x` / `w=x-2iy` → `x+2*i*y`, `-4*i*y`
- `cp3A5` — `i^{2025}` → `i` / `i^{2030}` → `-1`
- `cp3B1a` — `a=3+3i` → `3*sqrt(2)`, `π/4 [2π]`, `3*sqrt(2)*(cos(π/4)+i*sin(π/4))` / `a=-3+i\sqrt{3}` → `2*sqrt(3)`, `5π/6 [2π]`, `2*sqrt(3)*(cos(5π/6)+i*sin(5π/6))`
- `cp3B1b` — `b=3\sqrt{3}-3i` → `6`, `-π/6 [2π]`, `6*(cos(-π/6)+i*sin(-π/6))` / `b=-2-2i` → `2*sqrt(2)`, `-3π/4 [2π]`, `2*sqrt(2)*(cos(-3π/4)+i*sin(-3π/4))`
- `cp3B2p` — `a=1+i,\quad b=1+i\sqrt{3}` → `2*sqrt(2)`, `7π/12 [2π]` / `a=3-3i,\quad b=-1+i` → `6`, `π/2 [2π]`
- `cp3B2q` — `a=1+i,\quad b=1+i\sqrt{3}` → `sqrt(2)/2`, `-π/12 [2π]` / `a=2+2i,\quad b=1-i\sqrt{3}` → `sqrt(2)`, `7π/12 [2π]`
- `cp3B3a` — `a=\sqrt{5}+i` → `4+2*sqrt(5)*i` / `a=2-i` → `3-4i`
- `cp3B3b` — `a=1+i` → `2`, `π/2 [2π]`, `2i` / `a=-\sqrt{3}+i` → `4`, `-π/3 [2π]`, `2-2*sqrt(3)*i`

### What is new

All eleven boards use existing templates, the complex line judge and read-only `ComplexPlane` diagrams. No new shared code or « Bientôt » entry is needed. There are sixteen local misconceptions and six glossary entries.

### Decisions

The registered pick evaluator reads stored truth flags. The exercise generator computed these flags with `complexRefValues` and `near`, using `sameAngle` for A.3. The play test recomputes each verdict from the final graph node against the printed claim. The written proof is checked during play. For A.4 the algebraic cancellation for arbitrary real x and y is the proof. Engine samples are a regression check.

Each help diagram uses its own points and no placement task. Point ids provide the displayed names. The help file uses plain numbers, since the help renderer does not expand value references.

### Deciding facts and pictures

- `cp3A1` — **Quotient and reflection**. Reduce the quotient with the conjugate of the denominator. Reflection preserves the horizontal coordinate and reverses the vertical one.
- `cp3A2` — **Product lengths**. Find the two lengths separately. Multiply them to get the length of the product.
- `cp3A3` — **Opposite rays**. Divide by the positive module, then compare both signs. A half-turn changes both signs.
- `cp3A4` — **Conjugate sum**. Use arbitrary real coordinates. The vertical components cancel.
- `cp3A5` — **Four positions**. Group the factors in fours and count the remaining factors.
- `cp3B1a` — **Radius and direction**. Compute the radius before normalizing both coordinates. Identify the angle and put the radius back.
- `cp3B1b` — **Negative ordinate**. Keep the negative ordinate in the sine even though its square is positive.
- `cp3B2p` — **Adding directions**. Multiply lengths and add signed angles over a common denominator.
- `cp3B2q` — **Subtracting directions**. Divide in the given order. Put parentheses around the negative denominator angle before subtracting.
- `cp3B3a` — **Cross term**. Expand both copies of the binomial. Keep the two mixed terms and replace the square of i by minus one.
- `cp3B3b` — **Recovering the square**. Square the length and double the angle. Multiply both unit coordinates by the new length and compare with B.3(a).

## Tutor notes

- `cp3A1` — **Quotient and reflection** (`ComplexPlane`). On the P–Q mirror diagram, trace the vertical segment between conjugates. Have the student read the sign only after simplifying the fraction.

- `cp3A2` — **Product lengths** (`ComplexPlane`). On the OP, OQ and OR product diagram, distinguish each length from its square. Compare OR with the product of the two factor lengths.

- `cp3A3` — **Opposite rays** (`ComplexPlane`). Use the opposite rays OP and OQ. Check the sign of the sine before comparing angles modulo a full turn.

- `cp3A4` — **Conjugate sum** (`ComplexPlane`). The P–Q–S parallelogram ends on the real axis. Move from this picture to opposite coefficients of i for arbitrary real x and y.

- `cp3A5` — **Four positions** (`ComplexPlane`). Use the P–Q–R–S cycle. Trace one multiplication by i per edge and explain why parity misses two possibilities.

- `cp3B1a` — **Radius and direction** (`ComplexPlane`). Use the ray OPU through the unit circle. Read the cosine at U horizontally and the sine vertically, then restore the scale.

- `cp3B1b` — **Negative ordinate** (`ComplexPlane`). Use the right triangle OHP below the horizontal axis. Separate the positive length HP from the signed ordinate of P.

- `cp3B2p` — **Adding directions** (`ComplexPlane`). Use rays OP, OQ and OR in the product picture. Show how adding the negative direction of Q changes the direction of P.

- `cp3B2q` — **Subtracting directions** (`ComplexPlane`). Use OP, OQ and OR in the quotient diagram. Add the angle of Q back to the result to check the direction of P.

- `cp3B3a` — **Cross term** (`ComplexPlane`). Use the P and R square diagram. The nonzero height of R is a cue to locate the mixed term before simplifying the real coordinate.

- `cp3B3b` — **Recovering the square** (`ComplexPlane`). On the OP and OR square diagram, distinguish squaring the radius from doubling the direction. Compare the two coordinates separately with the earlier expansion.
