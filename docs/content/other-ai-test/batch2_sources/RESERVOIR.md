# 3ème année secondaire — Suites réelles et limites

Exercice original pour le programme commun T8 de Mathématiques, Sciences expérimentales, Sciences techniques et Sciences de l’informatique. En Maths et Sc. exp., le chapitre est « Limites de suites réelles ». En Tech et Info, c’est « Suites réelles ». On utilise une suite géométrique auxiliaire, sa limite et sa somme. Aucune récurrence ni aucun logarithme ne sont nécessaires. Relecture enseignante en attente (`reviewed: false`).

## Exercice 4 — Un réservoir alimenté chaque jour

Un réservoir contient initialement 39 litres d’eau. Chaque jour, on retire le tiers de l’eau présente, puis on ajoute 4 litres. On note uₙ le volume d’eau, en litres, après n jours. Ainsi, u₀ = 39.

1. Justifier que uₙ₊₁ = (2/3)uₙ + 4 pour tout n ∈ ℕ. Calculer u₁ et u₂.
2. On pose vₙ = uₙ − 12 pour tout n ∈ ℕ.
   a) Montrer que (vₙ) est géométrique. Préciser sa raison et son premier terme.
   b) Exprimer vₙ puis uₙ en fonction de n.
3. a) Déterminer les limites de (vₙ) et de (uₙ). Interpréter ce dernier résultat.
   b) Calculer uₙ₊₁ − uₙ en fonction de n et en déduire le sens de variation de (uₙ).
4. On pose Sₙ = v₀ + v₁ + … + vₙ. Exprimer Sₙ en fonction de n, puis calculer sa limite.
5. À partir de quel jour le volume d’eau reste-t-il strictement inférieur à 18 litres ? Justifier la réponse.

### Corrigé

**1.** Après le retrait, il reste (2/3)uₙ litres. L’ajout se fait ensuite, donc uₙ₊₁ = (2/3)uₙ + 4. On obtient u₁ = 26 + 4 = 30 et u₂ = 20 + 4 = 24.

**2.a)** vₙ₊₁ = (2/3)uₙ + 4 − 12 = (2/3)(uₙ − 12) = (2/3)vₙ. La raison est 2/3 et v₀ = 39 − 12 = 27.

**2.b)** vₙ = 27(2/3)ⁿ et uₙ = 12 + 27(2/3)ⁿ.

**3.a)** Comme 0 < 2/3 < 1, (2/3)ⁿ tend vers 0. Ainsi vₙ tend vers 0 et uₙ vers 12. Le volume se rapproche de 12 litres et reste supérieur à 12 litres à tout rang fini.

**3.b)** uₙ₊₁ − uₙ = 27(2/3)ⁿ(2/3 − 1) = −9(2/3)ⁿ < 0. La suite (uₙ) est strictement décroissante.

**4.** On additionne n + 1 termes. Sₙ = 27(1 − (2/3)ⁿ⁺¹)/(1 − 2/3) = 81(1 − (2/3)ⁿ⁺¹). Sa limite est 81.

**5.** u₃ = 20 et u₄ = 52/3. Comme 52/3 < 18 < 20 et que la suite est strictement décroissante, le quatrième jour est le premier qui convient et tous les jours suivants conviennent aussi.
