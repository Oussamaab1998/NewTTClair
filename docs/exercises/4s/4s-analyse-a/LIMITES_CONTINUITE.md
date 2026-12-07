# 4ème année (Bac) — Continuité et limites (toutes sections)

- reviewed: false (à faire relire par un professeur de mathématiques)
- Chapitres (slots) :
  - Exercice 1 (basic) : `4s-m.continuite-et-limites`, `4s-se.continuite-et-limites`, `4s-st.continuite-et-limites`, `4s-si.limites-de-fonctions`, `4s-si.continuite` ;
  - Exercice 2 (devoir) : les mêmes cinq slots ;
  - Exercice 3 (devoir, partie propre à Maths et Sc. exp : encadrement avec sinus, prolongement) : `4s-m.continuite-et-limites`, `4s-se.continuite-et-limites`.
- Programme 2006 (`docs/content/SHARING.md`, B1) : limites et opérations, limite d'une composée, limites et ordre, asymptotes (verticale, horizontale, oblique), branches infinies, continuité, image d'un intervalle par une fonction continue, théorème des valeurs intermédiaires (« f continue et strictement monotone sur [a, b], f(a)·f(b) < 0 ⇒ une unique solution »). Maths et Sc. exp : en plus, une fonction continue sur [a, b] est bornée et atteint ses bornes. **Pas de trigonométrie en Sc. de l'informatique** : les exercices 1 et 2 n'en ont pas.
- Sources suivies (`docs/content/sources/`) : `4s-m.md` § continuite-et-limites (graphe avec asymptotes, limites d'une composée, domaine de f∘f, équation f(x) = m) ; `4s-se.md` § LIM (fonction par morceaux, continuité au raccord, α à 0,25 près ; encadrement avec x·sin(1/x)) ; `4s-st.md` § LIM (fonction par morceaux, asymptote oblique, α à 0,25 près, lecture graphique) ; `4s-si.md` § limites-de-fonctions et § continuite (lecture graphique, f(x)/x, prolongement de 1/f).
- Outils autorisés : limites et dérivées de 3ème (dérivée d'un polynôme, d'une fraction rationnelle, de √u), chapitre en cours. En Sc. techniques et Sc. de l'informatique les théorèmes sont admis : aucune question ne demande de démonstration de cours.
- Notation : lim f(x) quand x → a⁺ ; 𝒞_f courbe de f dans un repère orthonormé (O, i⃗, j⃗) ; « encadrement d'amplitude 0,25 ».
- Toutes les valeurs sont vérifiées par `check_limites_continuite.py` (fractions exactes ; contrôles numériques pour √ et sin).

---

## Exercice 1 — Lecture graphique : limites, image d'un intervalle, nombre de solutions (niveau : basic)

Dans l'annexe, on a tracé la courbe 𝒞_f d'une fonction f définie et continue sur ℝ \ {1}, ainsi que les droites D : x = 1 et Δ : y = x − 1.

> Annexe (description) : 𝒞_f a deux branches.
> - À gauche de D : 𝒞_f monte depuis le bas en longeant Δ (au-dessous de Δ), atteint un maximum local au point A(0 ; −2), puis redescend vers −∞ en longeant D.
> - À droite de D : 𝒞_f descend depuis +∞ en longeant D, atteint un minimum local au point B(2 ; 2), puis remonte en longeant Δ (au-dessus de Δ). Elle passe par le point E(3 ; 5/2).
> - On admet que les droites D et Δ sont asymptotes à 𝒞_f et que les tangentes en A et B sont horizontales.

1) Par une lecture graphique :
   a) Déterminer lim f(x) quand x → −∞, quand x → +∞, quand x → 1⁻ et quand x → 1⁺.
   b) Déterminer lim f(x)/x et lim [f(x) − (x − 1)] quand x → +∞.
   c) Dresser le tableau de variation de f.
2) Déterminer f(]1, +∞[), f([2, 3]) et f(]−∞, 1[).
3) Discuter, suivant les valeurs du réel m, le nombre de solutions de l'équation f(x) = m.
4) a) Justifier que l'équation f(x) = 1 n'a pas de solution. En déduire l'ensemble de définition de f∘f.
   b) Calculer lim f(1/x) quand x → +∞, lim f(1 + x²) quand x → 0 et lim f(f(x)) quand x → 1⁺.
5) Soit h la fonction définie par h(x) = 1/f(x).
   a) Justifier que h est définie et continue sur ℝ \ {1}.
   b) Montrer que h est prolongeable par continuité en 1 et préciser ce prolongement.

### Corrigé

(Note pour l'auteur, hors énoncé : la courbe de l'annexe est celle de f(x) = x − 1 + 1/(x − 1) ; le corrigé n'utilise que la lecture graphique.)

**1) a)** lim f = −∞ en −∞ ; lim f = +∞ en +∞ ; lim f = −∞ quand x → 1⁻ ; lim f = +∞ quand x → 1⁺ (D est asymptote verticale).

**b)** Δ : y = x − 1 est asymptote à 𝒞_f en +∞, donc lim [f(x) − (x − 1)] = 0 quand x → +∞.
Pour x > 0 : f(x)/x = (x − 1)/x + [f(x) − (x − 1)]/x = 1 − 1/x + [f(x) − (x − 1)]/x. Quand x → +∞, 1/x → 0 et [f(x) − (x − 1)]/x → 0/(+∞) = 0, donc lim f(x)/x = 1 (le coefficient directeur de Δ).

**c)**

| x | −∞ | | 0 | | 1 | | 2 | | +∞ |
|---|---|---|---|---|---|---|---|---|---|
| f | −∞ | ↗ | −2 | ↘ | −∞ ‖ +∞ | ↘ | 2 | ↗ | +∞ |

**2)** f est continue et strictement décroissante sur ]1, 2], strictement croissante sur [2, +∞[ :
f(]1, 2]) = [2, +∞[ et f([2, +∞[) = [2, +∞[, donc f(]1, +∞[) = [2, +∞[.
f est continue et strictement croissante sur [2, 3] : f([2, 3]) = [f(2), f(3)] = [2, 5/2].
De même f(]−∞, 0]) = ]−∞, −2] et f([0, 1[) = ]−∞, −2], donc f(]−∞, 1[) = ]−∞, −2].

**3)** On compte les points d'intersection de 𝒞_f avec la droite horizontale y = m :
- m < −2 : deux solutions (une dans ]−∞, 0[, une dans ]0, 1[) ;
- m = −2 : une solution (x = 0) ;
- −2 < m < 2 : aucune solution ;
- m = 2 : une solution (x = 2) ;
- m > 2 : deux solutions (une dans ]1, 2[, une dans ]2, +∞[).

**4) a)** 1 ∈ ]−2, 2[ : d'après 3), l'équation f(x) = 1 n'a pas de solution.
f∘f(x) existe si x ≠ 1 et f(x) ≠ 1 ; la deuxième condition est toujours vraie, donc D_{f∘f} = ℝ \ {1}.

**b)**
- Quand x → +∞, 1/x → 0 et f est continue en 0, donc lim f(1/x) = f(0) = −2.
- Quand x → 0, 1 + x² → 1 avec 1 + x² > 1, et lim f(t) = +∞ quand t → 1⁺, donc lim f(1 + x²) = +∞.
- Quand x → 1⁺, f(x) → +∞, et lim f(t) = +∞ quand t → +∞, donc lim f(f(x)) = +∞.

**5) a)** 0 ∈ ]−2, 2[, donc l'équation f(x) = 0 n'a pas de solution : f ne s'annule pas sur ℝ \ {1}. h = 1/f est donc définie sur ℝ \ {1}, et continue comme inverse d'une fonction continue qui ne s'annule pas.

**b)** Quand x → 1⁻, f(x) → −∞ donc h(x) → 0 ; quand x → 1⁺, f(x) → +∞ donc h(x) → 0.
lim h(x) = 0 quand x → 1 : la limite est finie, donc h est prolongeable par continuité en 1 ; son prolongement H est défini par H(x) = h(x) si x ≠ 1 et H(1) = 0.

---

## Exercice 2 — Fonction définie par morceaux : continuité, asymptotes, unique solution α (niveau : devoir)

Soit f la fonction définie sur ℝ par :

    f(x) = x + 1 + √(x² + 1)        si x ≤ 0
    f(x) = (x³ + 2) / (x² + 1)      si x > 0

On note 𝒞_f sa courbe dans un repère orthonormé (O, i⃗, j⃗).

1) a) Montrer que pour tout x ≤ 0, x + √(x² + 1) = 1 / (√(x² + 1) − x).
   b) En déduire lim f(x) quand x → −∞. Interpréter graphiquement le résultat.
2) a) Vérifier que pour tout x > 0, f(x) = x + (2 − x)/(x² + 1).
   b) En déduire que la droite Δ : y = x est une asymptote à 𝒞_f au voisinage de +∞.
   c) Étudier la position relative de 𝒞_f et Δ sur ]0, +∞[.
3) Montrer que f est continue en 0, puis que f est continue sur ℝ.
4) a) Montrer que f est strictement croissante sur ]−∞, 0].
   b) Vérifier que pour tout x > 0, f′(x) = x(x − 1)(x² + x + 4) / (x² + 1)².
   c) Dresser le tableau de variation de f.
5) a) Montrer que l'équation f(x) = 5/2 admet une unique solution α dans ℝ.
   b) Vérifier que 2,5 < α < 2,75.
6) a) Montrer que f(x) = 3/2 admet exactement deux solutions, que l'on calculera.
   b) Discuter, suivant les valeurs du réel m, le nombre de solutions de l'équation f(x) = m.

### Corrigé

**1) a)** Pour x ≤ 0, √(x² + 1) − x > 0 et
(x + √(x² + 1))(√(x² + 1) − x) = (x² + 1) − x² = 1, d'où x + √(x² + 1) = 1 / (√(x² + 1) − x).

**b)** Quand x → −∞, √(x² + 1) − x → +∞, donc x + √(x² + 1) → 0 et lim f(x) = 0 + 1 = 1.
La droite d'équation y = 1 est une asymptote horizontale à 𝒞_f au voisinage de −∞.

**2) a)** Pour x > 0 : x(x² + 1) + 2 − x = x³ + 2, donc x + (2 − x)/(x² + 1) = (x³ + 2)/(x² + 1) = f(x).

**b)** f(x) − x = (2 − x)/(x² + 1) et, quand x → +∞, (2 − x)/(x² + 1) → 0 (degré 1 au numérateur, 2 au dénominateur). Donc Δ : y = x est asymptote à 𝒞_f en +∞.

**c)** Sur ]0, +∞[, f(x) − x a le signe de 2 − x (car x² + 1 > 0) :
- sur ]0, 2[ : 𝒞_f est au-dessus de Δ ;
- en x = 2 : f(2) = 10/5 = 2, 𝒞_f coupe Δ au point (2 ; 2) ;
- sur ]2, +∞[ : 𝒞_f est au-dessous de Δ.

**3)** f(0) = 0 + 1 + √1 = 2 ; lim f(x) quand x → 0⁺ = (0 + 2)/(0 + 1) = 2 = f(0) ; et f est continue à gauche en 0 (formule x + 1 + √(x² + 1), continue sur ]−∞, 0]). Donc f est continue en 0.
Sur ]−∞, 0[, f est somme de fonctions continues ; sur ]0, +∞[, f est une fraction rationnelle dont le dénominateur ne s'annule pas. Donc f est continue sur ℝ.

**4) a)** Pour x < 0 : f′(x) = 1 + x/√(x² + 1) = (√(x² + 1) + x)/√(x² + 1). Or √(x² + 1) > √(x²) = |x| = −x, donc √(x² + 1) + x > 0 et f′(x) > 0. f est continue sur ]−∞, 0] et f′ > 0 sur ]−∞, 0[ : f est strictement croissante sur ]−∞, 0].

**b)** f′(x) = [3x²(x² + 1) − 2x(x³ + 2)] / (x² + 1)² = (x⁴ + 3x² − 4x) / (x² + 1)² = x(x³ + 3x − 4)/(x² + 1)².
Or x³ + 3x − 4 = (x − 1)(x² + x + 4), d'où le résultat.

**c)** Pour x > 0, x² + x + 4 > 0 et x > 0 : f′(x) a le signe de x − 1. f(1) = 3/2.

| x | −∞ | | 0 | | 1 | | +∞ |
|---|---|---|---|---|---|---|---|
| f | 1 | ↗ | 2 | ↘ | 3/2 | ↗ | +∞ |

(lim f = +∞ en +∞ car f(x) = x + (2 − x)/(x² + 1).)

**5) a)**
- Sur ]−∞, 0], f est croissante et f(x) ≤ f(0) = 2 ; sur [0, 1], f est décroissante et f(x) ≤ f(0) = 2. Donc f(x) ≤ 2 < 5/2 pour tout x ≤ 1 : pas de solution dans ]−∞, 1].
- Sur [1, +∞[, f est continue et strictement croissante, donc f réalise une bijection de [1, +∞[ sur [3/2, +∞[. Comme 5/2 ∈ [3/2, +∞[, l'équation f(x) = 5/2 admet une unique solution α dans [1, +∞[.
Finalement l'équation admet une unique solution α dans ℝ.

**b)** f(2,5) = (15,625 + 2)/7,25 = 141/58 ≈ 2,431 < 5/2 et f(2,75) = (20,796875 + 2)/8,5625 = 1459/548 ≈ 2,662 > 5/2.
f est strictement croissante sur [2,5 ; 2,75] et f(2,5) < f(α) < f(2,75), donc 2,5 < α < 2,75.

**6) a)**
- Sur ]−∞, 0] : x + 1 + √(x² + 1) = 3/2 ⟺ √(x² + 1) = 1/2 − x. Comme 1/2 − x > 0 pour x ≤ 0, cela équivaut à x² + 1 = 1/4 − x + x², soit x = −3/4 (qui est bien ≤ 0).
- Sur ]0, +∞[ : 3/2 est le minimum de f, atteint seulement en x = 1 (f strictement décroissante sur [0, 1] et strictement croissante sur [1, +∞[).
Les solutions sont −3/4 et 1.

**b)** On lit le tableau de variation (f strictement monotone sur chacun des intervalles ]−∞, 0], [0, 1], [1, +∞[) :
- m ≤ 1 : aucune solution ;
- 1 < m < 3/2 : une solution (dans ]−∞, 0[) ;
- m = 3/2 : deux solutions (−3/4 et 1) ;
- 3/2 < m < 2 : trois solutions (une dans chacun des intervalles ]−∞, 0[, ]0, 1[ et ]1, +∞[) ;
- m = 2 : deux solutions (0 et 2) ;
- m > 2 : une solution (dans ]2, +∞[).

---

## Exercice 3 — Encadrement avec un sinus, prolongement, théorème des valeurs intermédiaires (niveau : devoir ; Maths et Sc. exp)

Soit f la fonction définie sur ℝ par :

    f(x) = x + x² sin(1/x)     si x < 0
    f(x) = √(x + 4) − 2        si x ≥ 0

1) a) Montrer que pour tout x < 0, x − x² ≤ f(x) ≤ x + x².
   b) En déduire que f est continue en 0.
2) a) Montrer que lim f(x)/x = 2 quand x → −∞. En déduire lim f(x) quand x → −∞.
   b) Calculer lim f(x) et lim f(x)/x quand x → +∞. Interpréter graphiquement.
3) Soit g la fonction définie sur ℝ* par g(x) = f(x)/x. La fonction g est-elle prolongeable par continuité en 0 ? Justifier.
4) On considère la fonction h définie sur [0, π/2] par h(x) = f(x) − cos x.
   a) Montrer que l'équation f(x) = cos x admet une unique solution α dans [0, π/2].
   b) Donner un encadrement de α d'amplitude 0,25.
5) a) Déterminer f([0, +∞[).
   b) Soit φ la fonction définie sur ℝ par φ(x) = f(x²). Calculer lim φ(x)/x et lim [φ(x) − x] quand x → +∞. Interpréter graphiquement.

### Corrigé

**1) a)** Pour tout x < 0, −1 ≤ sin(1/x) ≤ 1 et x² > 0, donc −x² ≤ x² sin(1/x) ≤ x². En ajoutant x : x − x² ≤ f(x) ≤ x + x².

**b)** Quand x → 0⁻, x − x² → 0 et x + x² → 0 : d'après le théorème des gendarmes, lim f(x) = 0 quand x → 0⁻.
lim f(x) quand x → 0⁺ = √4 − 2 = 0 et f(0) = 0. Donc lim f(x) = f(0) quand x → 0 : f est continue en 0.

**2) a)** Pour x < 0 : f(x)/x = 1 + x sin(1/x) = 1 + sin(u)/u avec u = 1/x.
Quand x → −∞, u → 0 et sin(u)/u → 1, donc lim f(x)/x = 2.
Alors f(x) = x · (f(x)/x) avec x → −∞ et f(x)/x → 2 > 0 : lim f(x) = −∞ quand x → −∞.

**b)** Quand x → +∞, √(x + 4) → +∞, donc lim f(x) = +∞.
f(x)/x = √(x + 4)/x − 2/x = √(1/x + 4/x²) − 2/x → 0.
𝒞_f admet au voisinage de +∞ une branche parabolique de direction (O, i⃗).

**3)**
- Quand x → 0⁺ : g(x) = (√(x + 4) − 2)/x = (x + 4 − 4)/(x(√(x + 4) + 2)) = 1/(√(x + 4) + 2) → 1/4.
- Quand x → 0⁻ : g(x) = 1 + x sin(1/x), et |x sin(1/x)| ≤ |x| → 0, donc g(x) → 1.
Les limites à gauche et à droite en 0 sont différentes (1 ≠ 1/4) : g n'a pas de limite en 0, elle n'est pas prolongeable par continuité en 0.

**4) a)** Sur [0, π/2] : x ↦ √(x + 4) − 2 est strictement croissante et x ↦ −cos x est strictement croissante (cos est strictement décroissante sur [0, π/2]). Donc h est continue et strictement croissante sur [0, π/2].
h(0) = 0 − 1 = −1 < 0 et h(π/2) = √(4 + π/2) − 2 − 0 > 0 (car 4 + π/2 > 4).
h réalise une bijection de [0, π/2] sur [h(0), h(π/2)], intervalle qui contient 0 : l'équation h(x) = 0, c'est-à-dire f(x) = cos x, admet une unique solution α dans [0, π/2] (et même dans ]0, π/2[).

**b)** À la calculatrice : h(1,25) = √5,25 − 2 − cos 1,25 ≈ 0,2913 − 0,3153 ≈ −0,024 < 0 et h(1,5) = √5,5 − 2 − cos 1,5 ≈ 0,3452 − 0,0707 ≈ 0,274 > 0.
Donc 1,25 < α < 1,5.

**5) a)** f est continue et strictement croissante sur [0, +∞[, f(0) = 0 et lim f = +∞ en +∞ (question 2b) : f([0, +∞[) = [0, +∞[.

**b)** Pour tout réel x, x² ≥ 0, donc φ(x) = √(x² + 4) − 2.
Pour x > 0 : φ(x)/x = √(1 + 4/x²) − 2/x → 1 quand x → +∞.
φ(x) − x = √(x² + 4) − x − 2 = 4/(√(x² + 4) + x) − 2 → 0 − 2 = −2 quand x → +∞.
Donc lim [φ(x) − (x − 2)] = 0 : la droite d'équation y = x − 2 est une asymptote à la courbe de φ au voisinage de +∞.
