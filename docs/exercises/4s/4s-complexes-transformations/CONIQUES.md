# 4ème année Mathématiques — Coniques (chapitre « faded » : 1 exercice)

- reviewed: false (à faire relire par un professeur de mathématiques)
- Chapitre (slot) : `4s-m.coniques`. Chapitre « faded » (décision du propriétaire, 2026-12-06) : 1 exercice, niveau « devoir ».
- Programme 2006 : 4ème M p. 44–51 (chapitre propre à M, `docs/content/SHARING.md`).
- Sources suivies : `docs/content/sources/4s-m.md` § coniques (parabole donnée par son équation : foyer, directrice, tangente et normale en un point, aire sous l'arc ; ellipse : équation réduite, foyers, directrices, tangente). Aucun exercice de bac n'a ce chapitre comme chapitre principal (0 sur 73 exercices de 2018 à 2026).
- Outils autorisés : cours de coniques (définition par foyer et directrice, équations réduites, tangente en un point), intégrales (aire).
- Notation : repère orthonormé (O, i⃗, j⃗), unité graphique 1 cm.
- Toutes les valeurs sont vérifiées par `check_coniques.py` (fractions exactes et √3).

---

## Exercice 1 — Une parabole et une ellipse (niveau : devoir)

Le plan est muni d'un repère orthonormé (O, i⃗, j⃗) (unité : 1 cm).

**Partie A.** Soit P la courbe d'équation y² = 4x.
1) Montrer que P est une parabole dont on précisera le foyer F, la directrice D et le sommet.
2) a) Vérifier que le point A(4 ; 4) appartient à P.
   b) Calculer AF et la distance de A à D. Conclure.
3) a) Montrer qu'une équation de la tangente T à P en A est x − 2y + 4 = 0.
   b) Donner une équation de la normale N à P en A (la perpendiculaire à T en A).
4) T coupe l'axe (O, i⃗) en K et N le coupe en L.
   a) Déterminer les coordonnées de K et de L.
   b) Montrer que F est le milieu de [KL] et que FK = FA = FL.
5) Calculer, en cm², l'aire de la partie du plan limitée par l'arc de P d'équation y = 2√x (0 ≤ x ≤ 4), l'axe (O, i⃗) et la droite d'équation x = 4.

**Partie B.** Soit E la courbe d'équation x² + 4y² − 2x − 3 = 0.
1) Montrer que E est une ellipse dont on donnera le centre Ω, l'équation réduite dans le repère (Ω, i⃗, j⃗), les sommets, les foyers, l'excentricité et les directrices.
2) a) Vérifier que le point B(2 ; √3/2) appartient à E.
   b) Donner une équation de la tangente à E en B.

### Corrigé

**A/ 1)** y² = 4x = 2px avec p = 2 : P est la parabole de sommet O, de foyer F(p/2 ; 0) = F(1 ; 0) et de directrice D : x = −1.

**2) a)** 4² = 16 = 4 × 4 : A ∈ P.

**b)** AF = √((4 − 1)² + (4 − 0)²) = √25 = 5 ; la distance de A à D est |4 − (−1)| = 5. AF = d(A, D) : on retrouve la définition de la parabole par foyer et directrice.

**3) a)** La tangente à la parabole y² = 2px au point (x₀ ; y₀) a pour équation y₀y = p(x + x₀). Ici : 4y = 2(x + 4), soit 2y = x + 4, ou x − 2y + 4 = 0.
(Autre méthode : sur l'arc y = 2√x, la dérivée en 4 vaut 1/√4 = 1/2 ; T : y = (1/2)(x − 4) + 4 = x/2 + 2.)

**b)** Un vecteur directeur de T est (2 ; 1) ; N est la droite passant par A de vecteur normal (2 ; 1) : 2(x − 4) + (y − 4) = 0, soit 2x + y − 12 = 0.

**4) a)** K : y = 0 dans x − 2y + 4 = 0, donc K(−4 ; 0). L : y = 0 dans 2x + y − 12 = 0, donc L(6 ; 0).

**b)** Le milieu de [KL] a pour abscisse (−4 + 6)/2 = 1 et pour ordonnée 0 : c'est F. FK = |−4 − 1| = 5, FL = |6 − 1| = 5 et FA = 5 : FK = FA = FL.
(Le triangle KAL est rectangle en A, inscrit dans le cercle de centre F et de rayon 5.)

**5)** 𝒜 = ∫₀⁴ 2√x dx = [ (4/3) x^(3/2) ]₀⁴ = (4/3) × 8 = 32/3 cm².

**B/ 1)** x² − 2x + 4y² − 3 = 0 ⟺ (x − 1)² + 4y² = 4 ⟺ (x − 1)²/4 + y²/1 = 1.
Dans le repère (Ω, i⃗, j⃗) avec Ω(1 ; 0), en posant X = x − 1 et Y = y : X²/4 + Y² = 1. E est une ellipse de centre Ω, avec a = 2, b = 1.
Sommets : (−1 ; 0), (3 ; 0), (1 ; 1), (1 ; −1).
c = √(a² − b²) = √3 : foyers F₁(1 − √3 ; 0) et F₂(1 + √3 ; 0).
Excentricité : e = c/a = √3/2.
Directrices : X = ±a²/c = ±4/√3, soit x = 1 − 4√3/3 et x = 1 + 4√3/3.

**2) a)** (2 − 1)²/4 + (√3/2)² = 1/4 + 3/4 = 1 : B ∈ E.

**b)** La tangente à X²/a² + Y²/b² = 1 en (X₀ ; Y₀) a pour équation X X₀/a² + Y Y₀/b² = 1. Ici X₀ = 1, Y₀ = √3/2 : (x − 1)/4 + (√3/2)y = 1, soit x + 2√3 y − 5 = 0.
