# 3ème Maths et Sc. techniques — Produit vectoriel dans l'espace

- reviewed: false (à faire relire par un professeur de mathématiques)
- Créneaux (A4, unité `3s-espace`) : SHARING.md, T15 (produit vectoriel, Maths + Technique, SHARE ALL).
  - Exercice 1 (« basic ») et Exercice 2 (« devoir ») : `3s-st.produit-vectoriel-mixte` et `3s-m.produit-scalaire-et-vectoriel-espace`.
  - Exercice 3 (« hard ») : `3s-st.produit-vectoriel-mixte` et `3s-m.droites-plans-sphere` (il utilise une équation cartésienne de plan : en Maths, ce chapitre vient après le produit vectoriel ; en Technique, les droites et plans viennent avant).
- Programme 2006 : Maths p. 13–14 (produit vectoriel : propriétés, aire, ensembles de points) ; Sc. techniques p. 26–27 (produit vectoriel, et un produit de trois vecteurs que **ces exercices ne nomment pas** : SHARING.md, correction A3 de T15 — les Maths écrivent vec(AB) ∧ vec(AC) et personne ne dit « produit mixte » dans les devoirs).
- Sources suivies (`docs/content/sources/`) : 3s-m.md « psv » (vec(AB) ∧ vec(AC) pour une équation de plan 4/4 ; aire d'un triangle, volume et distance à un plan 1/4 ; sg:395, dv:29f3a47b, dv:c5078e72, dv:efb33f38) ; 3s-st.md « PV » (QCM « GE ∧ GH = ? » dans un cube et aire du triangle EFH, S27 ; manuel BK ch. 9 : orientation, bases directes, ‖u ∧ v‖ = aire, composantes, coplanarité et équation de plan, volume). **Chapitre très mince** : une seule copie Technique (2015-16) et 4 copies Maths de 2010 à 2019 ; la question des ensembles de points (Exercice 3, 4.) vient du manuel, pas d'un devoir.
- Outils autorisés : vecteurs de l'espace, produit scalaire dans un repère orthonormé, produit vectoriel (définition, composantes dans un repère orthonormé direct, u ∧ v = 0 ⟺ u et v colinéaires, u ∧ v orthogonal à u et à v, ‖u ∧ v‖ = aire du parallélogramme construit sur u et v, bilinéarité). Vecteur normal à un plan, projeté orthogonal d'un point sur un plan. Volume d'une pyramide : (1/3) × aire de la base × hauteur. Pour l'exercice 3 seulement : équation cartésienne d'un plan et représentation paramétrique d'une droite (chapitre « droites et plans », déjà vu en Technique, vu après en Maths : d'où son créneau Maths `droites-plans-sphere`).
- Notation : vec(AB) désigne le vecteur AB et vec(AB)(1, −1, 1) ses composantes ; u ∧ v est le produit vectoriel ; u·v est le produit scalaire ; ‖u‖ est la norme. Dans un repère orthonormé direct, si u(x, y, z) et v(x', y', z'), alors u ∧ v a pour composantes (yz' − zy', zx' − xz', xy' − yx').
- Toutes les valeurs sont vérifiées par `check_produit_vectoriel.py` (calcul exact en fractions ; les racines carrées sont vérifiées sur les carrés).

---

## Exercice 1 — QCM dans un cube

ABCDEFGH est un cube d'arête 1 : ABCD et EFGH sont deux faces opposées et [AE], [BF], [CG], [DH] sont des arêtes. On admet que (A, vec(AB), vec(AD), vec(AE)) est un repère orthonormé direct de l'espace.

1. Pour chaque question, une seule réponse est exacte. La donner **en justifiant**.
   a) vec(AB) ∧ vec(AD) est égal à : (α) vec(AE) ; (β) vec(EA) ; (γ) vec(AC).
   b) vec(AB) ∧ vec(AE) est égal à : (α) vec(AD) ; (β) vec(DA) ; (γ) vec(AH).
   c) ‖vec(AB) ∧ vec(AG)‖ est égal à : (α) 1 ; (β) √2 ; (γ) √3.
   d) vec(AC) ∧ vec(EG) est égal à : (α) le vecteur nul ; (β) vec(AE) ; (γ) 2·vec(AE).
2. a) Donner les coordonnées des points C, E, F et H.
   b) Calculer les composantes de vec(AF) ∧ vec(AH).
   c) En déduire l'aire du triangle AFH. Retrouver ce résultat en calculant AF, AH et FH.
   d) Montrer que la droite (CE) est perpendiculaire au plan (AFH).

### Corrigé

Dans le repère, A(0, 0, 0), B(1, 0, 0), D(0, 1, 0), E(0, 0, 1) ; on note i = vec(AB), j = vec(AD), k = vec(AE).

**1. a) Réponse (α).** (i, j, k) est une base orthonormée directe, donc i ∧ j = k : vec(AB) ∧ vec(AD) = vec(AE).
Par les composantes : (1, 0, 0) ∧ (0, 1, 0) = (0 × 0 − 0 × 1, 0 × 0 − 1 × 0, 1 × 1 − 0 × 0) = (0, 0, 1).

**b) Réponse (β).** i ∧ k = −(k ∧ i) = −j : vec(AB) ∧ vec(AE) = −vec(AD) = vec(DA).
Par les composantes : (1, 0, 0) ∧ (0, 0, 1) = (0 × 1 − 0 × 0, 0 × 0 − 1 × 1, 1 × 0 − 0 × 0) = (0, −1, 0).

**c) Réponse (β).** vec(AG) = vec(AB) + vec(AD) + vec(AE) a pour composantes (1, 1, 1), donc

    vec(AB) ∧ vec(AG) = (0 × 1 − 0 × 1, 0 × 1 − 1 × 1, 1 × 1 − 0 × 1) = (0, −1, 1)

et ‖vec(AB) ∧ vec(AG)‖ = √(0 + 1 + 1) = √2.
(Autre lecture : vec(AG) = vec(AB) + vec(AH), donc vec(AB) ∧ vec(AG) = vec(AB) ∧ vec(AH), dont la norme est l'aire du rectangle ABGH, de côtés AB = 1 et AH = √2.)

**d) Réponse (α).** EFGH est la face opposée à ABCD, donc vec(EG) = vec(AC). Deux vecteurs colinéaires ont un produit vectoriel nul : vec(AC) ∧ vec(EG) = 0.

**2. a)** C(1, 1, 0), E(0, 0, 1), F(1, 0, 1) et H(0, 1, 1).

**b)** vec(AF)(1, 0, 1) et vec(AH)(0, 1, 1) :

    vec(AF) ∧ vec(AH) = (0 × 1 − 1 × 1, 1 × 0 − 1 × 1, 1 × 1 − 0 × 0) = (−1, −1, 1)

**c)** L'aire du triangle AFH est la moitié de l'aire du parallélogramme construit sur vec(AF) et vec(AH) :

    aire(AFH) = (1/2) ‖vec(AF) ∧ vec(AH)‖ = (1/2) √(1 + 1 + 1) = √3/2

Vérification : AF = √(1 + 0 + 1) = √2, AH = √(0 + 1 + 1) = √2 et vec(FH)(−1, 1, 0), FH = √2. Le triangle AFH est équilatéral de côté √2 ; sa hauteur mesure √2 × √3/2 = √6/2 et son aire est (1/2) × √2 × √6/2 = √12/4 = √3/2.

**d)** vec(CE)(0 − 1, 0 − 1, 1 − 0) = (−1, −1, 1) = vec(AF) ∧ vec(AH).
Le vecteur vec(AF) ∧ vec(AH) est non nul et orthogonal à vec(AF) et à vec(AH), deux vecteurs non colinéaires du plan (AFH) : il est normal à ce plan. La droite (CE), dirigée par ce vecteur, est donc perpendiculaire au plan (AFH).

---

## Exercice 2 — Aire, distance et volume

L'espace est muni d'un repère orthonormé direct (O, i, j, k). On considère les points

    A(1, 0, 2)      B(2, 1, 0)      C(0, 1, 3)      D(2, 3, 4)

1. a) Calculer les composantes du vecteur n = vec(AB) ∧ vec(AC).
   b) En déduire que les points A, B et C ne sont pas alignés, puis calculer l'aire du triangle ABC.
   c) En déduire la distance du point B à la droite (AC).
2. a) Vérifier que n est orthogonal à vec(AB) et à vec(AC). Que représente n pour le plan (ABC) ?
   b) Calculer n·vec(AD). En déduire que le point D n'appartient pas au plan (ABC).
3. Soit H le projeté orthogonal de D sur le plan (ABC).
   a) Justifier qu'il existe un réel λ tel que vec(DH) = λn.
   b) En utilisant vec(AH)·n = 0, déterminer λ, puis les coordonnées de H.
   c) Calculer la distance DH du point D au plan (ABC).
4. Calculer le volume du tétraèdre ABCD.

### Corrigé

**1. a)** vec(AB)(1, 1, −2) et vec(AC)(−1, 1, 1).

    n = vec(AB) ∧ vec(AC) = (1 × 1 − (−2) × 1, (−2) × (−1) − 1 × 1, 1 × 1 − 1 × (−1)) = (3, 1, 2)

**b)** n ≠ 0, donc vec(AB) et vec(AC) ne sont pas colinéaires : A, B et C ne sont pas alignés.

    aire(ABC) = (1/2) ‖n‖ = (1/2) √(9 + 1 + 4) = √14 / 2

**c)** Soit d la distance de B à la droite (AC) : c'est la hauteur du triangle ABC issue de B, donc aire(ABC) = (1/2) × AC × d.
AC = √(1 + 1 + 1) = √3, donc d = 2 aire(ABC) / AC = √14 / √3 = √42 / 3.

**2. a)** n·vec(AB) = 3 + 1 − 4 = 0 et n·vec(AC) = −3 + 1 + 2 = 0 (c'est une propriété du produit vectoriel).
n est non nul et orthogonal à deux vecteurs non colinéaires du plan (ABC) : n est un vecteur normal au plan (ABC).

**b)** vec(AD)(1, 3, 2), donc n·vec(AD) = 3 + 3 + 4 = 10.
Si D appartenait au plan (ABC), vec(AD) serait une combinaison α·vec(AB) + β·vec(AC), et n·vec(AD) = α × 0 + β × 0 = 0. Comme n·vec(AD) = 10 ≠ 0, D n'appartient pas au plan (ABC).

**3. a)** La droite (DH) est perpendiculaire au plan (ABC) : vec(DH) est nul ou normal à ce plan, donc colinéaire à n. Il existe un réel λ tel que vec(DH) = λn.

**b)** H et A sont dans le plan (ABC) et n est normal à ce plan, donc vec(AH)·n = 0. Or vec(AH) = vec(AD) + vec(DH) = vec(AD) + λn, donc

    vec(AH)·n = vec(AD)·n + λ ‖n‖² = 10 + 14λ

10 + 14λ = 0 donne λ = −5/7. Alors vec(DH) = (−15/7, −5/7, −10/7) et H(2 − 15/7, 3 − 5/7, 4 − 10/7), soit H(−1/7, 16/7, 18/7).

**c)** DH = |λ| × ‖n‖ = (5/7) √14 = 5√14 / 7.
(On a aussi DH = |n·vec(AD)| / ‖n‖ = 10 / √14 = 5√14 / 7.)

**4.** La hauteur du tétraèdre issue de D est DH, et la base ABC a pour aire √14/2 :

    V = (1/3) × aire(ABC) × DH = (1/3) × (√14 / 2) × (5√14 / 7) = (1/3) × (5 × 14) / 14 = 5/3

---

## Exercice 3 — Équation d'un plan, distance et ensemble de points

L'espace est muni d'un repère orthonormé direct (O, i, j, k). On considère les points

    A(1, 1, 0)      B(2, 0, 1)      C(0, 3, 1)

1. a) Calculer vec(AB) ∧ vec(AC). En déduire que A, B et C définissent un plan.
   b) Calculer l'aire du triangle ABC.
2. On pose n = vec(AB) ∧ vec(AC).
   a) Montrer qu'un point M appartient au plan (ABC) si et seulement si n·vec(AM) = 0.
   b) En déduire qu'une équation cartésienne du plan (ABC) est 3x + 2y − z − 5 = 0.
3. Soit E(2, 3, −1).
   a) Vérifier que E n'appartient pas au plan (ABC).
   b) Déterminer les coordonnées du projeté orthogonal K de E sur le plan (ABC), puis la distance EK.
   c) Calculer le volume du tétraèdre ABCE.
4. Soit w le vecteur w(1, 2, 1) et Γ l'ensemble des points M de l'espace tels que vec(AB) ∧ vec(AM) = w.
   a) Vérifier que vec(AB)·w = 0.
   b) Montrer que le point M₀(1, 2, −2) appartient à Γ.
   c) Montrer que M ∈ Γ ⟺ vec(AB) ∧ vec(M₀M) = 0. En déduire la nature de Γ et en donner une représentation paramétrique.
   d) Montrer que Γ est strictement parallèle au plan (ABC).

### Corrigé

**1. a)** vec(AB)(1, −1, 1) et vec(AC)(−1, 2, 1).

    vec(AB) ∧ vec(AC) = ((−1) × 1 − 1 × 2, 1 × (−1) − 1 × 1, 1 × 2 − (−1) × (−1)) = (−3, −2, 1)

Ce vecteur n'est pas nul, donc vec(AB) et vec(AC) ne sont pas colinéaires : A, B et C ne sont pas alignés et définissent un plan.

**b)** aire(ABC) = (1/2) ‖vec(AB) ∧ vec(AC)‖ = (1/2) √(9 + 4 + 1) = √14 / 2.

**2. a)** n(−3, −2, 1) est non nul et orthogonal à vec(AB) et à vec(AC).

- Si M ∈ (ABC), il existe α et β tels que vec(AM) = α·vec(AB) + β·vec(AC), donc n·vec(AM) = α × 0 + β × 0 = 0.
- Réciproquement, supposons n·vec(AM) = 0 et M ∉ (ABC). Alors vec(AB), vec(AC), vec(AM) ne sont pas coplanaires : ils forment une base, et tout vecteur, en particulier n, s'écrit a·vec(AB) + b·vec(AC) + c·vec(AM). En faisant le produit scalaire par n : ‖n‖² = a × 0 + b × 0 + c × 0 = 0, donc n = 0, ce qui est faux. Donc M ∈ (ABC).

**b)** Pour M(x, y, z), vec(AM)(x − 1, y − 1, z), et

    n·vec(AM) = −3(x − 1) − 2(y − 1) + z = −3x − 2y + z + 5

M ∈ (ABC) ⟺ −3x − 2y + z + 5 = 0 ⟺ 3x + 2y − z − 5 = 0.
Contrôle : A : 3 + 2 − 0 − 5 = 0 ; B : 6 + 0 − 1 − 5 = 0 ; C : 0 + 6 − 1 − 5 = 0.

**3. a)** 3 × 2 + 2 × 3 − (−1) − 5 = 8 ≠ 0 : E n'appartient pas au plan (ABC).

**b)** Le vecteur n'(3, 2, −1) = −n est normal au plan. La droite (EK) est perpendiculaire au plan, donc il existe un réel λ tel que vec(EK) = λn', soit K(2 + 3λ, 3 + 2λ, −1 − λ). K appartient au plan :

    3(2 + 3λ) + 2(3 + 2λ) − (−1 − λ) − 5 = 0 ⟺ 8 + 14λ = 0 ⟺ λ = −4/7

K(2 − 12/7, 3 − 8/7, −1 + 4/7), soit K(2/7, 13/7, −3/7). Contrôle : 6/7 + 26/7 + 3/7 − 35/7 = 0.
EK = |λ| × ‖n'‖ = (4/7) √14 = 4√14 / 7.

**c)** La hauteur issue de E est EK :

    V = (1/3) × aire(ABC) × EK = (1/3) × (√14 / 2) × (4√14 / 7) = (1/3) × (4 × 14) / 14 = 4/3

**4. a)** vec(AB)·w = 1 × 1 + (−1) × 2 + 1 × 1 = 0.

**b)** vec(AM₀)(0, 1, −2), et

    vec(AB) ∧ vec(AM₀) = ((−1) × (−2) − 1 × 1, 1 × 0 − 1 × (−2), 1 × 1 − (−1) × 0) = (1, 2, 1) = w

Donc M₀ ∈ Γ.

**c)** Par bilinéarité, vec(AB) ∧ vec(AM) − vec(AB) ∧ vec(AM₀) = vec(AB) ∧ (vec(AM) − vec(AM₀)) = vec(AB) ∧ vec(M₀M). Comme vec(AB) ∧ vec(AM₀) = w :

    M ∈ Γ ⟺ vec(AB) ∧ vec(AM) = w ⟺ vec(AB) ∧ vec(M₀M) = 0 ⟺ vec(M₀M) est colinéaire à vec(AB)

Γ est la droite passant par M₀ et de vecteur directeur vec(AB)(1, −1, 1) :

    x = 1 + t
    y = 2 − t          (t ∈ ℝ)
    z = −2 + t

(La question a) était nécessaire : un vecteur de la forme vec(AB) ∧ vec(AM) est toujours orthogonal à vec(AB) ; si w ne l'était pas, Γ serait vide.)

**d)** Le point de Γ de paramètre t est dans le plan (ABC) si et seulement si 3(1 + t) + 2(2 − t) − (−2 + t) − 5 = 0, soit 4 = 0 : impossible. Γ et le plan (ABC) n'ont aucun point commun : Γ est strictement parallèle au plan (ABC). (Γ est d'ailleurs parallèle à la droite (AB), contenue dans ce plan.)
