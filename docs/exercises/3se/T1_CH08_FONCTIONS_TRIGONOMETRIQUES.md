# 3ème Sc. exp. — Tome 1, Chapitre 8 : Fonctions trigonométriques

- reviewed: false (à faire relire par un professeur de mathématiques)
- Niveaux (A5, décision D128) : exercice 1 = devoir (gardé ; c'est l'exercice de l'app `3s-se-fonctions-trigo-ex1`) ; exercice 2 = devoir (nouveau en A5, remplace le problème de la grande roue, une histoire absente des devoirs) ; exercice 3 = basic (nouveau : période, parité, x ↦ 3 sin 2x) ; exercice 4 = hard (nouveau : x ↦ sin² x + cos x, limites par un nombre dérivé, discussion, prolongement par continuité de (f(x) − 1)/sin x ajouté en A6).
- Chapitres (slots) : 3ème Maths et Sc. exp. `fonctions-trigonometriques` (exercices 1 à 4) ; les exercices 2 (sans sa question 3), 3 et 4 servent aussi en Sc. techniques `fonctions-circulaires` (le programme de Sc. techniques contient les mêmes fonctions et les équations cos(ax + b) = c).
- Sources suivies : `docs/content/sources/3s-se.md` et `3s-m.md`, chapitre trf (période, axe de symétrie, intersections avec l'axe, tangentes horizontales ; f = sin² x + cos x ; limite par un nombre dérivé) ; `3s-st.md` FC (période, domaine d'étude réduit, étude de a sin(bx + c)).
- Programme 2006, p. 17-18 : étude et représentation graphique des fonctions circulaires x ↦ sin(ax + b), x ↦ cos(ax + b) et x ↦ tan x. Partie géométrie, p. 20 : formules d'addition et de multiplication par 2, équations et inéquations cos(ax + b) = c, cos(ax + b) ≥ c, cos(ax + b) ≤ c, transformation de a cos x + b sin x en r cos(x − φ).
- Manuel CNP, tome 1 : fonction périodique ; sin et cos périodiques de période 2π, sin impaire, cos paire ; (sin)' = cos et (cos)' = −sin ; x ↦ sin(ωx + φ) et x ↦ cos(ωx + φ) sont périodiques de période 2π/|ω|, de dérivées ω cos(ωx + φ) et −ω sin(ωx + φ) ; tan impaire, périodique de période π, (tan)' = 1 + tan², limite +∞ à gauche en π/2 ; translation de vecteur kT i (i vecteur du repère) pour tracer une fonction de période T.
- Formules de trigonométrie utilisées (tome 2, chapitre 3, comme le fait le manuel du tome 1) : cos² x + sin² x = 1, angles associés (cos(x + π) = −cos x), cos(a − b) = cos a cos b + sin a sin b, cos a = cos b ⟺ a = b + 2kπ ou a = −b + 2kπ, inéquations cos u ≥ c et cos u ≤ c sur le cercle trigonométrique.
- Sens de variation (chapitre 6, manuel p. 106) : on utilise la conséquence du théorème admis : si f' ≥ 0 sur I et ne s'annule qu'en des points isolés, f est strictement croissante sur I (sinon f serait constante sur un intervalle [x₁, x₂] avec x₁ < x₂, et f' y serait nulle) ; de même pour f' ≤ 0 et « strictement décroissante ».
- Outils autorisés : chapitres 1 à 8 du tome 1 et chapitre 3 (Trigonométrie) du tome 2. Pas de suites (chapitres 9-10).
- Toutes les valeurs sont vérifiées par `check_t1_ch08.py` (fractions exactes pour les coefficients ; identités, dérivées, signes et limites contrôlés numériquement sur de nombreux points).

---

## Exercice 1 — Étude de x ↦ cos 2x + √3 sin 2x ; position de la courbe de tan par rapport à une tangente

### Partie A

Soit f la fonction définie sur ℝ par

    f(x) = cos 2x + √3 sin 2x

On note 𝒞 sa courbe représentative dans un repère orthonormé (O, i, j).

1. Montrer que pour tout réel x : f(x) = 2 cos(2x − π/3).
2. a) Montrer que f est périodique de période π.
   b) Montrer que la droite d'équation x = π/6 est un axe de symétrie de 𝒞.
3. a) Montrer que f est dérivable sur ℝ et que f'(x) = −4 sin(2x − π/3).
   b) Étudier le signe de f'(x) pour x ∈ [0, π], puis dresser le tableau de variation de f sur [0, π].
4. a) Résoudre dans ℝ l'équation f(x) = 1, puis donner ses solutions dans [0, π].
   b) Résoudre dans [0, π] l'inéquation f(x) ≥ 1.
5. a) Déterminer une équation de la tangente T à 𝒞 au point d'abscisse 0.
   b) En déduire la limite de (cos 2x + √3 sin 2x − 1) / x quand x tend vers 0.
6. Tracer la restriction de 𝒞 à [0, π], puis expliquer comment obtenir 𝒞 sur [−π, 2π].

### Partie B

Soit g la fonction définie sur [0, π/2[ par

    g(x) = tan x − x

1. Montrer que g est dérivable sur [0, π/2[ et que g'(x) = tan² x.
2. a) Dresser le tableau de variation de g (on précisera la limite de g à gauche en π/2).
   b) En déduire que pour tout x de [0, π/2[ : tan x ≥ x.
3. a) Donner une équation de la tangente à la courbe de la fonction tan au point O.
   b) Préciser la position de la courbe de tan par rapport à cette tangente sur ]−π/2, π/2[.

### Corrigé — Partie A

**1.** D'après la formule cos(a − b) = cos a cos b + sin a sin b :

    2 cos(2x − π/3) = 2[cos 2x cos(π/3) + sin 2x sin(π/3)] = 2[(1/2) cos 2x + (√3/2) sin 2x] = cos 2x + √3 sin 2x = f(x)

(C'est l'écriture a cos u + b sin u = r cos(u − φ) avec a = 1, b = √3, r = √(1 + 3) = 2, cos φ = 1/2, sin φ = √3/2, donc φ = π/3.)

**2. a)** Pour tout réel x, x + π est réel et f(x + π) = 2 cos(2x + 2π − π/3) = 2 cos(2x − π/3) = f(x), car cos est périodique de période 2π. Donc f est périodique de période π (c'est 2π/ω avec ω = 2).

**b)** Pour tout réel x, 2 × (π/6) − x = π/3 − x est réel et

    f(π/3 − x) = 2 cos(2π/3 − 2x − π/3) = 2 cos(π/3 − 2x) = 2 cos(2x − π/3) = f(x)

car cos est paire. La droite d'équation x = π/6 est donc un axe de symétrie de 𝒞.

**3. a)** La fonction x ↦ cos(2x − π/3) est dérivable sur ℝ, de dérivée x ↦ −2 sin(2x − π/3). Donc f est dérivable sur ℝ et f'(x) = 2 × (−2 sin(2x − π/3)) = −4 sin(2x − π/3).

**b)** Pour x ∈ [0, π], on pose u = 2x − π/3 : alors u ∈ [−π/3, 5π/3], et f'(x) a le signe contraire de sin u.

- sin u > 0 ⟺ u ∈ ]0, π[ ⟺ x ∈ ]π/6, 2π/3[ : f'(x) < 0 ;
- sin u = 0 ⟺ u = 0 ou u = π ⟺ x = π/6 ou x = 2π/3 : f'(x) = 0 ;
- sin u < 0 ⟺ u ∈ [−π/3, 0[ ou u ∈ ]π, 5π/3] ⟺ x ∈ [0, π/6[ ou x ∈ ]2π/3, π] : f'(x) > 0.

Valeurs : f(0) = 2 cos(−π/3) = 1 ; f(π/6) = 2 cos 0 = 2 ; f(2π/3) = 2 cos π = −2 ; f(π) = 2 cos(5π/3) = 2 × (1/2) = 1.

    x      | 0           π/6          2π/3          π
    f'(x)  |      +      0      −      0      +
    f(x)   | 1    ↗      2      ↘     −2      ↗     1

Comme −1 ≤ cos(2x − π/3) ≤ 1, on a −2 ≤ f(x) ≤ 2 pour tout réel x : 2 est le maximum de f sur ℝ et −2 son minimum.

**4. a)** f(x) = 1 ⟺ cos(2x − π/3) = 1/2 = cos(π/3)
⟺ 2x − π/3 = π/3 + 2kπ ou 2x − π/3 = −π/3 + 2kπ (k ∈ ℤ)
⟺ x = π/3 + kπ ou x = kπ (k ∈ ℤ).
Dans [0, π], les solutions sont 0, π/3 et π.

**b)** Pour x ∈ [0, π], u = 2x − π/3 ∈ [−π/3, 5π/3]. Sur le cercle trigonométrique, cos u ≥ 1/2 ⟺ u ∈ [−π/3 + 2kπ, π/3 + 2kπ] (k ∈ ℤ). Les réels de [−π/3, 5π/3] qui conviennent sont ceux de [−π/3, π/3] et le réel 5π/3. Donc

    f(x) ≥ 1 ⟺ x ∈ [0, π/3] ou x = π          S = [0, π/3] ∪ {π}

C'est cohérent avec le tableau : f monte de 1 à 2 sur [0, π/6], redescend de 2 à −2 sur [π/6, 2π/3] en repassant par 1 en π/3, puis remonte de −2 à 1 sur [2π/3, π] et n'atteint 1 qu'en π.

**5. a)** f(0) = 1 et f'(0) = −4 sin(−π/3) = 4 × (√3/2) = 2√3. Donc T : y = 2√3 x + 1.

**b)** f est dérivable en 0, donc (f(x) − f(0)) / (x − 0) tend vers f'(0) quand x tend vers 0. Or (f(x) − f(0)) / x = (cos 2x + √3 sin 2x − 1) / x. La limite cherchée est 2√3.

**6.** Points utiles sur [0, π] :

    x      | 0     π/6    π/3    5π/12    2π/3    11π/12    π
    f(x)   | 1     2      1      0        −2      0         1

Tangentes horizontales aux points (π/6, 2) et (2π/3, −2) ; tangente de pente 2√3 en (0, 1) et en (π, 1) (f'(π) = −4 sin(5π/3) = 2√3). Les zéros viennent de cos(2x − π/3) = 0 ⟺ x = 5π/12 + kπ/2.
f est périodique de période π : on obtient 𝒞 sur [−π, 0] et sur [π, 2π] en appliquant à l'arc tracé sur [0, π] les translations de vecteurs −π i et π i.

### Corrigé — Partie B

**1.** La fonction tan est dérivable sur ]−π/2, π/2[, qui contient [0, π/2[, et x ↦ x est dérivable sur ℝ. Donc g est dérivable sur [0, π/2[ et g'(x) = (1 + tan² x) − 1 = tan² x.

**2. a)** g'(x) = tan² x ≥ 0, et g'(x) = 0 seulement pour x = 0 (sur [0, π/2[, tan x = 0 ⟺ x = 0). Donc g est strictement croissante sur [0, π/2[. g(0) = tan 0 − 0 = 0.
Quand x tend vers π/2 à gauche, tan x tend vers +∞ et x tend vers π/2, donc g(x) tend vers +∞.

    x      | 0                    π/2
    g'(x)  | 0          +
    g(x)   | 0          ↗         +∞

**b)** g est croissante sur [0, π/2[ et g(0) = 0, donc pour tout x de [0, π/2[ : g(x) ≥ 0, c'est-à-dire tan x ≥ x (avec égalité seulement pour x = 0).

**3. a)** tan 0 = 0 et (tan)'(0) = 1 + tan² 0 = 1. La tangente en O a pour équation y = x.

**b)** Sur ]0, π/2[ : tan x − x > 0 (2. b), égalité seulement en 0), donc la courbe de tan est strictement au-dessus de la droite y = x.
Sur ]−π/2, 0[ : −x ∈ ]0, π/2[ et, comme tan est impaire, tan x − x = −(tan(−x) − (−x)) = −g(−x) < 0, donc elle est strictement au-dessous.
Le seul point commun est O : la courbe traverse sa tangente en O.

---

## Exercice 2 — Étude de x ↦ 2 cos(2x + π/3) + 1 : période, axe de symétrie, zéros

Soit f la fonction définie sur ℝ par

    f(x) = 2 cos(2x + π/3) + 1

On note 𝒞 sa courbe représentative dans un repère orthonormé (O, i, j).

1. a) Montrer que f est périodique de période π.
   b) Montrer que la droite d'équation x = π/3 est un axe de symétrie de 𝒞.
2. a) Montrer que f est dérivable sur ℝ et calculer f'(x).
   b) Étudier le signe de f'(x) pour x ∈ [0, π], puis dresser le tableau de variation de f sur [0, π].
   c) Préciser les points de 𝒞 d'abscisses dans [0, π] en lesquels la tangente est parallèle à l'axe des abscisses.
3. (Maths et Sc. exp. seulement ; en Sc. techniques, l'équation cos(ax + b) = c vient au chapitre « Équations trigonométriques », après celui-ci.)
   a) Résoudre dans ℝ l'équation f(x) = 0, puis donner ses solutions dans [0, π].
   b) En déduire le signe de f(x) pour x ∈ [0, π].
4. Tracer la restriction de 𝒞 à [0, π], puis 𝒞 sur [−π, π].

### Corrigé

**1. a)** Pour tout réel x, x + π ∈ ℝ et f(x + π) = 2 cos(2x + 2π + π/3) + 1 = 2 cos(2x + π/3) + 1 = f(x), car cos est périodique de période 2π. Donc f est périodique de période π (c'est la période 2π/2 de x ↦ cos(2x + π/3)).

**b)** Pour tout réel x, 2 × π/3 − x ∈ ℝ et

    f(2π/3 − x) = 2 cos(4π/3 − 2x + π/3) + 1 = 2 cos(5π/3 − 2x) + 1 = 2 cos(2x − 5π/3) + 1     (cos est paire)
                = 2 cos(2x + π/3 − 2π) + 1 = 2 cos(2x + π/3) + 1 = f(x)

Donc la droite d'équation x = π/3 est un axe de symétrie de 𝒞.

**2. a)** x ↦ cos(2x + π/3) est dérivable sur ℝ, de dérivée x ↦ −2 sin(2x + π/3). Donc f est dérivable sur ℝ et f'(x) = −4 sin(2x + π/3).

**b)** Pour x ∈ [0, π], on pose u = 2x + π/3 ∈ [π/3, 7π/3].

- sin u > 0 pour u ∈ [π/3, π[, c'est-à-dire x ∈ [0, π/3[ : f'(x) < 0 ;
- sin u < 0 pour u ∈ ]π, 2π[, c'est-à-dire x ∈ ]π/3, 5π/6[ : f'(x) > 0 ;
- sin u > 0 pour u ∈ ]2π, 7π/3], c'est-à-dire x ∈ ]5π/6, π] : f'(x) < 0 ;
- f'(π/3) = f'(5π/6) = 0.

f(0) = 2 cos(π/3) + 1 = 2 ; f(π/3) = 2 cos π + 1 = −1 ; f(5π/6) = 2 cos 2π + 1 = 3 ; f(π) = 2 cos(7π/3) + 1 = 2 cos(π/3) + 1 = 2.

    x      | 0           π/3          5π/6          π
    f'(x)  |       −      0      +      0      −
    f(x)   | 2     ↘     −1      ↗      3      ↘     2

**c)** La tangente est parallèle à l'axe des abscisses quand f'(x) = 0 : aux points (π/3, −1) et (5π/6, 3).

**3. a)** f(x) = 0 ⟺ cos(2x + π/3) = −1/2 = cos(2π/3)
⟺ 2x + π/3 = 2π/3 + 2kπ ou 2x + π/3 = −2π/3 + 2kπ (k ∈ ℤ)
⟺ x = π/6 + kπ ou x = −π/2 + kπ (k ∈ ℤ).
Dans [0, π] : x = π/6 et x = π/2.

**b)** D'après le tableau de variation, f est strictement décroissante sur [0, π/3] de 2 à −1 et s'annule en π/6 ; strictement croissante sur [π/3, 5π/6] de −1 à 3 et s'annule en π/2 ; puis décroissante de 3 à 2 sur [5π/6, π]. Donc :
f(x) > 0 sur [0, π/6[ ∪ ]π/2, π] ; f(x) < 0 sur ]π/6, π/2[ ; f(π/6) = f(π/2) = 0.

**4.** On place les points (0, 2), (π/3, −1), (5π/6, 3), (π, 2) (et, si la question 3 a été traitée, (π/6, 0) et (π/2, 0)) et les tangentes horizontales, puis on trace 𝒞 sur [0, π]. Comme f est périodique de période π, on obtient 𝒞 sur [−π, 0] par la translation de vecteur −π i. (On peut contrôler avec l'axe x = π/3 et avec l'axe x = −π/6 = π/3 − π/2, qui en est aussi un : f(−π/3 − x) = 2 cos(−2π/3 − 2x + π/3) + 1 = 2 cos(2x + π/3) + 1 = f(x).)

---

## Exercice 3 — Période, parité et étude de x ↦ 3 sin 2x

1. Donner la période de chacune des fonctions suivantes, définies sur ℝ :
   f₁(x) = sin 3x ;   f₂(x) = cos(−2x + π/3) ;   f₃(x) = cos(πx/2).
2. Soit g la fonction définie sur ℝ par g(x) = 3 sin 2x, et Γ sa courbe dans un repère orthonormé.
   a) Montrer que g est impaire et périodique de période π.
   b) Expliquer pourquoi il suffit d'étudier g sur [0, π/2] pour tracer Γ.
   c) Calculer g'(x), puis dresser le tableau de variation de g sur [0, π/2].
   d) Donner une équation de la tangente à Γ au point O.
   e) Tracer Γ sur [−π, π].

### Corrigé

**1.** x ↦ sin(ax + b) et x ↦ cos(ax + b) (a ≠ 0) sont périodiques de période 2π/|a|.
f₁ : 2π/3 ; f₂ : 2π/|−2| = π ; f₃ : 2π/(π/2) = 4.

**2. a)** Pour tout réel x, −x ∈ ℝ et g(−x) = 3 sin(−2x) = −3 sin 2x = −g(x) : g est impaire.
g(x + π) = 3 sin(2x + 2π) = 3 sin 2x = g(x) : g est périodique de période π.

**b)** Par périodicité, il suffit d'étudier g sur un intervalle de longueur π, par exemple [−π/2, π/2]. Comme g est impaire, Γ est symétrique par rapport à O : il suffit d'étudier g sur [0, π/2], puis de compléter par la symétrie de centre O, et enfin par les translations de vecteurs kπ i.

**c)** g est dérivable sur ℝ et g'(x) = 3 × 2 cos 2x = 6 cos 2x.
Pour x ∈ [0, π/2], 2x ∈ [0, π] : cos 2x > 0 pour x ∈ [0, π/4[, cos 2x < 0 pour x ∈ ]π/4, π/2], et g'(π/4) = 0.
g(0) = 0, g(π/4) = 3 sin(π/2) = 3, g(π/2) = 3 sin π = 0.

    x      | 0           π/4          π/2
    g'(x)  |       +      0      −
    g(x)   | 0     ↗      3      ↘     0

**d)** g(0) = 0 et g'(0) = 6 : la tangente en O a pour équation y = 6x.

**e)** On trace Γ sur [0, π/2] (points (0, 0), (π/4, 3), (π/2, 0), tangente y = 6x en O), on complète sur [−π/2, 0] par la symétrie de centre O (minimum −3 en −π/4), puis sur [−π, −π/2] et [π/2, π] par les translations de vecteurs −π i et π i.

---

## Exercice 4 — Étude de x ↦ sin² x + cos x

Soit f la fonction définie sur ℝ par

    f(x) = sin² x + cos x

On note 𝒞 sa courbe représentative dans un repère orthonormé.

1. Montrer que f est paire et périodique de période 2π. En déduire qu'il suffit d'étudier f sur [0, π].
2. a) Montrer que pour tout réel x : f'(x) = sin x (2 cos x − 1).
   b) Dresser le tableau de variation de f sur [0, π].
3. a) Vérifier que pour tout réel x : f(x) − 1 = cos x (1 − cos x).
   b) Résoudre dans [0, π] l'équation f(x) = 1, puis étudier le signe de f(x) − 1 sur [0, π].
4. En utilisant un nombre dérivé, calculer les limites suivantes :

       lim_{x→0} (f(x) − 1)/x        et        lim_{x→π/2} (f(x) − 1)/(x − π/2)

   Interpréter graphiquement la deuxième.
5. a) Discuter, suivant les valeurs du réel m, le nombre de solutions dans [0, π] de l'équation f(x) = m.
   b) Tracer 𝒞 sur [−π, 3π].
6. Soit g la fonction définie sur ]0, π[ par g(x) = (f(x) − 1)/sin x.
   a) Montrer que pour tout x de ]0, π[ : g(x) = cos x × sin x/(1 + cos x).
   b) En déduire que g admet une limite finie à droite en 0, que l'on précisera, et une limite à gauche en π.
   c) Montrer que g est prolongeable par continuité en 0, et préciser ce prolongement.

### Corrigé

**1.** Pour tout réel x, −x ∈ ℝ et f(−x) = (−sin x)² + cos(−x) = sin² x + cos x = f(x) : f est paire.
f(x + 2π) = sin²(x + 2π) + cos(x + 2π) = f(x) : f est périodique de période 2π.
Par périodicité, on peut étudier f sur [−π, π] ; comme f est paire, 𝒞 est symétrique par rapport à l'axe des ordonnées, et il suffit d'étudier f sur [0, π].

**2. a)** sin² = (sin)² est dérivable, de dérivée 2 sin x cos x ; cos est dérivable de dérivée −sin. Donc f est dérivable sur ℝ et
f'(x) = 2 sin x cos x − sin x = sin x (2 cos x − 1).

**b)** Sur [0, π], sin x ≥ 0 et sin x = 0 seulement en 0 et en π. Sur [0, π], cos est strictement décroissante et cos(π/3) = 1/2 : 2 cos x − 1 > 0 pour x < π/3 et < 0 pour x > π/3.
Donc f'(x) > 0 sur ]0, π/3[, f'(x) < 0 sur ]π/3, π[, et f'(0) = f'(π/3) = f'(π) = 0.
f(0) = 0 + 1 = 1 ; f(π/3) = 3/4 + 1/2 = 5/4 ; f(π) = 0 − 1 = −1.

    x      | 0            π/3            π
    f'(x)  | 0      +      0      −      0
    f(x)   | 1      ↗     5/4     ↘     −1

**3. a)** sin² x = 1 − cos² x, donc f(x) − 1 = −cos² x + cos x = cos x (1 − cos x).

**b)** f(x) = 1 ⟺ cos x = 0 ou cos x = 1. Dans [0, π] : x = π/2 ou x = 0.
Sur [0, π], 1 − cos x ≥ 0 (nul seulement en 0), et cos x > 0 sur [0, π/2[, cos x < 0 sur ]π/2, π]. Donc f(x) − 1 > 0 sur ]0, π/2[, f(x) − 1 < 0 sur ]π/2, π], et f(x) − 1 = 0 pour x = 0 ou x = π/2.

**4.** f est dérivable en 0 et en π/2, et f(0) = f(π/2) = 1. Donc :

    lim_{x→0} (f(x) − 1)/x = lim_{x→0} (f(x) − f(0))/(x − 0) = f'(0) = 0
    lim_{x→π/2} (f(x) − 1)/(x − π/2) = f'(π/2) = sin(π/2)(2 cos(π/2) − 1) = −1

Interprétation : la tangente à 𝒞 au point (π/2, 1) a pour coefficient directeur −1 ; son équation est y = −(x − π/2) + 1 = −x + π/2 + 1.

**5. a)** f est continue sur [0, π], strictement croissante de 1 à 5/4 sur [0, π/3], strictement décroissante de 5/4 à −1 sur [π/3, π]. Donc, dans [0, π] :

- m < −1 ou m > 5/4 : aucune solution ;
- −1 ≤ m < 1 : une seule solution (dans ]π/2, π]) ;
- 1 ≤ m < 5/4 : deux solutions, une dans [0, π/3[ et une dans ]π/3, π/2] (pour m = 1 : 0 et π/2) ;
- m = 5/4 : une seule solution, π/3.

**b)** On trace 𝒞 sur [0, π] (points (0, 1), (π/3, 5/4), (π/2, 1), (π, −1), tangentes horizontales en 0, π/3 et π) ; on complète sur [−π, 0] par la symétrie par rapport à l'axe des ordonnées, puis sur [π, 3π] par la translation de vecteur 2π i.

**6. a)** Pour x ∈ ]0, π[, sin x > 0 et 1 + cos x > 0. D'après 3. a), f(x) − 1 = cos x (1 − cos x), et
(1 − cos x)/sin x = (1 − cos x)(1 + cos x)/[sin x (1 + cos x)] = sin² x/[sin x (1 + cos x)] = sin x/(1 + cos x).
Donc g(x) = cos x × sin x/(1 + cos x).

**b)** Quand x tend vers 0⁺ : cos x tend vers 1, sin x vers 0 et 1 + cos x vers 2, donc g(x) tend vers 1 × 0/2 = 0.
Quand x tend vers π⁻ : sin x tend vers 0⁺ et 1 + cos x tend vers 0⁺. On écrit sin x/(1 + cos x) = (1 − cos x)/sin x (même calcul qu'au a), lu dans l'autre sens) : le numérateur tend vers 2 et le dénominateur vers 0⁺, donc ce quotient tend vers +∞ ; comme cos x tend vers −1, g(x) tend vers −∞.

**c)** g a une limite finie (0) à droite en 0 : on prolonge g par continuité en 0 en posant g(0) = 0. La fonction prolongée, définie sur [0, π[, est continue en 0.
