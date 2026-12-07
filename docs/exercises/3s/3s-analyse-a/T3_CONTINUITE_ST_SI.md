# 3ème Sc. tech. et Sc. info — Continuité

- reviewed: false (à faire relire par un professeur de mathématiques)
- Fichier A4 (D128, unité `3s-analyse-a`, 2026-12-07). Cases : exercice 1 → `3s-st.continuite` et `3s-si.limites-continuite` ; exercice 2 → `3s-st.continuite`.
- Programme 2006 : Sc. tech p. 24 (continuité en un point, sur un intervalle, prolongement, image d'un intervalle ; théorèmes admis) ; Sc. info p. 29 (limites, continuité).
- En Sc. tech, la continuité vient après la notion de limite : les corrigés utilisent les limites à droite et à gauche. Les exercices de devoir de ces cases sont partagés avec Maths et Sc. exp : `docs/exercises/3se/T1_CH03_LIMITES_ET_CONTINUITE.md`, exercice 4.
- Sources suivies (`docs/content/sources/3s-st.md` CO, `3s-si.md` LC) : QCM d'ouverture sur la continuité (3s-st CO, « de base ») ; continuité au raccord d'une fonction définie par morceaux avec un paramètre, ensemble de continuité justifié (3s-st 10/12, 5/12, 6/12 ; 3s-si 8/15) ; « l'équation f(x) = k admet une solution dans [a, b] », unique d'après un tableau ou une monotonie (3s-st S21, S28/S29 ; A3 : demandé en Sc. tech). Énoncés et nombres propres.
- Sc. info : aucune question de valeurs intermédiaires n'a été vue (A3), d'où l'exercice 2 réservé à Sc. tech.
- Notation : lim(x→a⁺) et lim(x→a⁻) pour les limites à droite et à gauche.
- Toutes les valeurs sont vérifiées par `check_t3_continuite_st_si.py`.

---

## Exercice 1 — QCM avec justification

Pour chaque question, une seule des trois réponses est exacte. L'indiquer, en justifiant.

1. Soit f la fonction définie sur ℝ par f(x) = (x² − 1)/(x − 1) si x ≠ 1 et f(1) = 2. Alors :
   a) f est continue en 1   b) f n'est pas continue en 1   c) f n'a pas de limite en 1
2. Soit g la fonction définie sur ℝ par g(x) = x + |x|/x si x ≠ 0 et g(0) = 1. Alors :
   a) g est continue en 0   b) g est continue à droite en 0 seulement   c) g est continue à gauche en 0 seulement
3. Le plus grand ensemble sur lequel la fonction h : x ↦ √(x − 2)/(x − 5) est continue est :
   a) [2, +∞[   b) ]5, +∞[   c) [2, 5[ ∪ ]5, +∞[
4. Soit k la fonction définie sur ℝ par k(x) = x² + 1 si x ≤ 1 et k(x) = 3x − 1 si x > 1. Alors :
   a) k est continue sur ℝ   b) k est continue sur ℝ \ {1} seulement   c) k n'est pas continue à droite en 1

### Corrigé

**1. Réponse a).** Pour x ≠ 1 : (x² − 1)/(x − 1) = (x − 1)(x + 1)/(x − 1) = x + 1, donc lim(x→1) f(x) = 2 = f(1). f est continue en 1.

**2. Réponse b).** Pour x > 0 : |x|/x = 1, g(x) = x + 1, donc lim(x→0⁺) g(x) = 1 = g(0) : g est continue à droite en 0. Pour x < 0 : |x|/x = −1, g(x) = x − 1, donc lim(x→0⁻) g(x) = −1 ≠ g(0) : g n'est pas continue à gauche en 0.

**3. Réponse c).** h(x) existe ⟺ x − 2 ≥ 0 et x − 5 ≠ 0. Sur [2, 5[ et sur ]5, +∞[, x ↦ √(x − 2) est continue (racine carrée d'une fonction affine positive) et x ↦ x − 5 est continue et ne s'annule pas : h est continue sur [2, 5[ ∪ ]5, +∞[, qui est son ensemble de définition.

**4. Réponse a).** Sur ]−∞, 1[ et sur ]1, +∞[, k est un polynôme, donc continue. En 1 : k(1) = 2 ; lim(x→1⁻) k(x) = 1 + 1 = 2 ; lim(x→1⁺) k(x) = 3 − 1 = 2. Donc k est continue en 1, et sur ℝ.

---

## Exercice 2 — Paramètre, continuité et solution d'une équation

Soit m un réel et f la fonction définie sur ℝ par

    f(x) = x³ − 3x + m               si x ≤ 1
    f(x) = (√(x + 3) − 2) / (x − 1)    si x > 1

1. a) Montrer que pour tout x > 1 : f(x) = 1 / (√(x + 3) + 2). En déduire lim(x→1⁺) f(x).
   b) Déterminer m pour que f soit continue en 1.
2. Dans la suite, m = 9/4.
   a) Déterminer l'ensemble de continuité de f.
   b) Montrer que pour tout x > 1 : 0 < f(x) < 1/4.
3. a) Vérifier que pour tous réels a et b : f(b) − f(a) = (b − a)(a² + ab + b² − 3) lorsque a ≤ 1 et b ≤ 1.
   b) En déduire que f est strictement croissante sur ]−∞, −1] et strictement décroissante sur [−1, 1].
   c) Calculer f(−3), f(−1) et f(1). En déduire que f(x) > 0 pour tout x de [−1, 1].
4. a) Montrer que l'équation f(x) = 0 admet une unique solution α dans ℝ, et que α ∈ ]−3, −1[.
   b) Calculer f(−2) et f(−2.1). En déduire un encadrement de α d'amplitude 0.1.

### Corrigé

**1. a)** Pour x > 1, avec la quantité conjuguée (√(x + 3) + 2 > 0) :

    f(x) = (x + 3 − 4) / ((x − 1)(√(x + 3) + 2)) = 1 / (√(x + 3) + 2)

La fonction x ↦ 1/(√(x + 3) + 2) est continue en 1 : lim(x→1⁺) f(x) = 1/(√4 + 2) = 1/4.

**b)** Sur ]−∞, 1], f coïncide avec le polynôme x ↦ x³ − 3x + m : lim(x→1⁻) f(x) = f(1) = 1 − 3 + m = m − 2.
f est continue en 1 ⟺ m − 2 = 1/4 ⟺ m = 9/4.

**2. a)** Sur ]−∞, 1[, f est un polynôme, continu. Sur ]1, +∞[, x ↦ √(x + 3) est continue et √(x + 3) + 2 ne s'annule pas : f est continue. En 1, f est continue (1. b). L'ensemble de continuité de f est ℝ.

**b)** Pour x > 1 : x + 3 > 4, donc √(x + 3) > 2 et √(x + 3) + 2 > 4 > 0. Donc 0 < 1/(√(x + 3) + 2) < 1/4.

**3. a)** f(b) − f(a) = b³ − a³ − 3(b − a) = (b − a)(a² + ab + b²) − 3(b − a) = (b − a)(a² + ab + b² − 3).

**b)** Si a < b ≤ −1 : a² ≥ 1, b² ≥ 1 et ab ≥ 1 (produit de deux réels ≤ −1), avec a² > 1 car a < −1. Donc a² + ab + b² > 3 et f(b) − f(a) > 0 : f est strictement croissante sur ]−∞, −1].
Si −1 ≤ a < b ≤ 1 : a² ≤ 1, b² ≤ 1 et ab ≤ 1 ; de plus ab = 1 seulement si a = b = 1 ou a = b = −1, ce qui est exclu. Donc a² + ab + b² < 3 et f(b) − f(a) < 0 : f est strictement décroissante sur [−1, 1].

**c)** f(−3) = −27 + 9 + 9/4 = −63/4 ; f(−1) = −1 + 3 + 9/4 = 17/4 ; f(1) = 1 − 3 + 9/4 = 1/4.
Sur [−1, 1], f décroît de 17/4 à 1/4, donc f(x) ≥ 1/4 > 0.

**4. a)** Sur [−1, 1] et sur ]1, +∞[, f(x) > 0 (3. c et 2. b) : pas de solution.
Sur ]−∞, −1], f est continue et strictement croissante ; f(−3) = −63/4 < 0 < 17/4 = f(−1). L'équation f(x) = 0 admet donc une solution α dans [−3, −1], et α ≠ −3, α ≠ −1. Elle est unique sur ]−∞, −1] car f y est strictement croissante.
Conclusion : f(x) = 0 a une unique solution α dans ℝ, et −3 < α < −1.

**b)** f(−2) = −8 + 6 + 9/4 = 1/4 > 0 et f(−2.1) = −9.261 + 6.3 + 2.25 = −0.711 < 0. f est continue et strictement croissante sur [−2.1, −2] et change de signe : −2.1 < α < −2. (Pour information, α ≈ −2.027.)
