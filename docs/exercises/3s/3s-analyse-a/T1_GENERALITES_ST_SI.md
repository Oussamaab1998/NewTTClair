# 3ème Sc. tech. et Sc. info — Généralités sur les fonctions : exercice difficile

- reviewed: false (à faire relire par un professeur de mathématiques)
- Fichier A4 (D128, unité `3s-analyse-a`, 2026-12-07). Cases : `3s-st.generalites-sur-les-fonctions`, `3s-si.generalites-sur-les-fonctions` ; l'exercice convient aussi à `3s-m` et `3s-se` (tronc commun du thème T1 de `docs/content/SHARING.md`).
- Programme 2006 : Sc. tech p. 23 (généralités : ensemble de définition, parité, sens de variation, extremums, représentation graphique) ; Sc. info p. 28.
- Les exercices de base et de devoir de ces cases sont partagés avec Maths et Sc. exp : `docs/exercises/3se/T1_CH01_GENERALITES_FONCTIONS.md`, exercices 3 (lecture graphique) et 4 (QCM).
- Sources suivies (`docs/content/sources/3s-st.md` GF et `3s-si.md` GF) : fonction impaire avec |x| et variations par le taux (f(b) − f(a))/(b − a) écrit sous forme factorisée, puis déduction par symétrie (3s-st 6/10, « difficile ») ; identité sur le taux puis variations (3s-si « difficile ») ; nombre de solutions de f(x) = m sur le tracé (3s-st 6/10, 3s-si 7/12). Énoncé et nombres propres.
- Outils autorisés : chapitre « généralités » seulement (pas de limites, pas de dérivées).
- Notation : D_f, 𝒞_f, « majorée / minorée / bornée », « minimum absolu ».
- Toutes les valeurs sont vérifiées par `check_t1_generalites_st_si.py`.

---

## Exercice 1 — Une fonction impaire avec une valeur absolue

Soit f la fonction définie sur ℝ par f(x) = x|x| − 6x, et 𝒞_f sa courbe dans un repère orthonormé (O, i, j).

1. Montrer que f est impaire. Que peut-on en déduire pour 𝒞_f ?
2. a) Écrire f(x) sans valeur absolue pour x ≥ 0.
   b) Montrer que pour tous réels a et b distincts appartenant à [0, +∞[ : (f(b) − f(a)) / (b − a) = a + b − 6.
   c) En déduire que f est strictement décroissante sur [0, 3] et strictement croissante sur [3, +∞[.
3. a) En utilisant la parité, donner le sens de variation de f sur ]−∞, −3] et sur [−3, 0].
   b) Dresser le tableau de variation de f sur ℝ.
4. a) Montrer que pour tout x ≥ 0 : f(x) = (x − 3)² − 9. En déduire que −9 est le minimum de f sur [0, +∞[.
   b) Montrer que pour tout x ≥ 6 : f(x) ≥ x − 6. f est-elle majorée sur ℝ ? Est-elle minorée sur ℝ ?
5. Résoudre dans ℝ l'équation f(x) = 0.
6. Tracer 𝒞_f, puis discuter, suivant les valeurs du réel m, le nombre de solutions de l'équation f(x) = m.

### Corrigé

**1.** D_f = ℝ est symétrique par rapport à 0, et pour tout réel x : f(−x) = (−x)|−x| − 6(−x) = −x|x| + 6x = −f(x). f est impaire : 𝒞_f est symétrique par rapport à l'origine O.

**2. a)** Pour x ≥ 0, |x| = x, donc f(x) = x² − 6x.

**b)** Pour a, b ≥ 0 avec a ≠ b :

    (f(b) − f(a)) / (b − a) = (b² − a² − 6(b − a)) / (b − a) = ((b − a)(b + a) − 6(b − a)) / (b − a) = a + b − 6

**c)** Si 0 ≤ a < b ≤ 3 : a + b < 6, donc le taux est strictement négatif : f(b) < f(a). f est strictement décroissante sur [0, 3].
Si 3 ≤ a < b : a + b > 6, le taux est strictement positif : f(b) > f(a). f est strictement croissante sur [3, +∞[.

**3. a)** Une fonction impaire a le même sens de variation sur un intervalle et sur son symétrique par rapport à 0. [0, 3] a pour symétrique [−3, 0] et [3, +∞[ a pour symétrique ]−∞, −3]. Donc f est strictement décroissante sur [−3, 0] et strictement croissante sur ]−∞, −3].

**b)** f(3) = 9 − 18 = −9 et f(−3) = −f(3) = 9 ; f(0) = 0.

    x     | −∞          −3            0            3          +∞
    f(x)  |      ↗       9      ↘     0      ↘    −9     ↗

**4. a)** Pour x ≥ 0 : (x − 3)² − 9 = x² − 6x + 9 − 9 = x² − 6x = f(x). Comme (x − 3)² ≥ 0, f(x) ≥ −9, et f(3) = −9 : −9 est le minimum de f sur [0, +∞[ (minimum absolu sur cet intervalle).

**b)** Pour x ≥ 6 : f(x) = x(x − 6) et x ≥ 1, x − 6 ≥ 0, donc f(x) ≥ 1 × (x − 6) = x − 6.
Soit M un réel quelconque. Le réel x = |M| + 7 est ≥ 6, donc f(x) ≥ x − 6 = |M| + 1 > M. Aucun réel M n'est un majorant de f : f n'est pas majorée sur ℝ.
De même, soit M un réel et x′ = −(|M| + 7). Par imparité, f(x′) = −f(|M| + 7) ≤ −(|M| + 1) < M : aucun réel n'est un minorant de f, f n'est pas minorée sur ℝ.

**5.**

- Pour x ≥ 0 : x² − 6x = 0 ⟺ x(x − 6) = 0 ⟺ x = 0 ou x = 6.
- Par imparité, f(−6) = −f(6) = 0 ; pour x < 0, f(x) = −x² − 6x = −x(x + 6) = 0 ⟺ x = −6.

S = {−6 ; 0 ; 6}.

**6.** 𝒞_f : sur [0, +∞[, arc de parabole de sommet (3, −9) passant par O et (6, 0) ; sur ]−∞, 0], son symétrique par rapport à O (sommet (−3, 9), passant par (−6, 0)).
Les solutions de f(x) = m sont les abscisses des points communs à 𝒞_f et à la droite y = m. D'après le tableau :

- m > 9 ou m < −9 : une solution ;
- m = 9 : deux solutions (x = −3 et une solution dans ]6, +∞[, à savoir 3 + 3√2) ; m = −9 : deux solutions (x = 3 et x = −3 − 3√2) ;
- −9 < m < 9 : trois solutions (une dans chacun des intervalles ]−∞, −3[, ]−3, 3[ et ]3, +∞[).
