# Formules et règles à connaître : la liste des noms

Fichier généré par `tools/formulas/listMd.ts` à partir de `src/content/formulas/list.json` : ne pas le modifier à la main.

- **Ce que c’est.** Pour chaque année et chaque section, chapitre par chapitre (ordre du manuel), les formules et les règles qu’un élève doit connaître pour faire les exercices. Seulement les noms : les fiches complètes (formule, conditions, exemple, pièges) viendront après (étape F3 de `docs/FORMULAS_FEED_PLAN.md`). Rien n’est encore montré aux élèves.
- **reviewed: false.** Un professeur de mathématiques tunisien doit relire la liste : ajouter, enlever ou déplacer un nom coûte peu ici, beaucoup plus tard.
- **Portée de cette version :** 3ème et 4ème (Bac), sections Mathématiques, Sciences expérimentales, Sciences techniques et Sciences de l’informatique (programmes 2006, manuels CNP). La 1ère et la 2ème viendront ensuite.
- **Une règle appartient à l’année qui l’enseigne en premier.** Les années suivantes la revoient comme rappel. Quand des sections la voient pour la première fois à des années différentes, la règle garde un seul id et cite le chapitre de chaque section : chaque élève la voit dans son année, ou comme rappel de l’année d’avant.
- **Doute :** quand on n’est pas sûr que le programme ou le manuel de cette section l’enseigne là, la ligne dit quoi vérifier.
- **Pour regénérer :** `npx tsx tools/formulas/listMd.ts > docs/formulas/LIST.md`. Les tests : `npx jest src/formulas/list`.

## Thèmes (préfixe de l’id)

| Préfixe | Thème | Règles |
|---|---|---|
| `gen` | Généralités sur les fonctions | 4 |
| `cont` | Continuité | 8 |
| `lim` | Limites | 20 |
| `deriv` | Dérivées | 35 |
| `etude` | Étude de fonctions | 5 |
| `recip` | Fonctions réciproques | 7 |
| `prim` | Primitives | 12 |
| `integ` | Intégrales | 13 |
| `ln` | Logarithme népérien | 14 |
| `exp` | Exponentielle | 15 |
| `eqdiff` | Équations différentielles | 3 |
| `suite` | Suites réelles | 15 |
| `trig` | Trigonométrie | 16 |
| `geo` | Géométrie plane | 17 |
| `isom` | Isométries et similitudes | 18 |
| `conique` | Coniques | 7 |
| `cplx` | Nombres complexes | 31 |
| `espace` | Géométrie dans l’espace | 28 |
| `denomb` | Dénombrement | 8 |
| `proba` | Probabilités | 12 |
| `va` | Variables aléatoires | 9 |
| `stat` | Statistiques | 9 |
| `arith` | Arithmétique | 17 |
| `logique` | Logique | 5 |
| `syst` | Systèmes linéaires et matrices | 8 |
| `graphe` | Graphes | 7 |

## Types

- **dérivée** (`derivative`) : une règle de dérivée (ou de primitive, lue à l’envers), vérifiée sur des fonctions.
- **égalité** (`identity`) : une égalité que le moteur vérifie sur des nombres.
- **limite** (`limit`) : une limite connue (indice numérique, et relecture par un professeur).
- **théorème** (`theorem`) : un théorème, une propriété avec des conditions ou un critère (relecture seulement).

## Combien

| Parcours | Total | dérivée | égalité | limite | théorème | Doutes |
|---|---|---|---|---|---|---|
| 4s-m | 164 | 19 | 44 | 11 | 90 | 8 |
| 4s-se | 136 | 19 | 47 | 11 | 59 | 8 |
| 4s-st | 126 | 17 | 44 | 11 | 54 | 8 |
| 4s-si | 134 | 15 | 45 | 11 | 63 | 7 |
| 3s-m | 152 | 15 | 52 | 6 | 79 | 10 |
| 3s-se | 136 | 15 | 49 | 6 | 66 | 9 |
| 3s-st | 128 | 15 | 50 | 6 | 57 | 9 |
| 3s-si | 107 | 14 | 32 | 6 | 55 | 7 |
| **Toutes (sans doublon)** | **343** | **34** | **106** | **17** | **186** | **19** |

Une règle partagée par plusieurs sections compte dans chacune. La colonne « Sections » des tableaux dit qui la partage (m, se, st, si).

## 4s-m : 4ème année secondaire (Bac), Mathématiques (164 règles)

### Continuité et limites (`4s-m.continuite-et-limites`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Limite d’une fonction composée | théorème | `lim.compose` | m se st si |
| Théorème des gendarmes | théorème | `lim.gendarmes` | m se st si |
| Comparaison avec une fonction qui tend vers l’infini | théorème | `lim.comparaison_infini` | m se st si |
| Limite d’une fonction monotone aux bornes d’un intervalle | théorème | `lim.monotone` | m se st si |
| Continuité d’une fonction composée | théorème | `cont.compose` | m se st si |
| Théorème des valeurs intermédiaires | théorème | `cont.tvi` | m se st si |
| Fonction continue qui ne s’annule pas sur un intervalle : signe constant | théorème | `cont.signe_constant` | m se st si |
| Fonction continue sur [a, b] : bornée, elle atteint ses bornes | théorème | `cont.bornes` | m se |

### Suites réelles (`4s-m.suites-reelles`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Suite croissante majorée, ou décroissante minorée : convergente | théorème | `suite.monotone_bornee` | m se st si |
| Suite croissante non majorée : tend vers +∞ | théorème | `suite.croissante_non_majoree` | m se st si |
| Théorème des gendarmes pour les suites | théorème | `suite.gendarmes` | m se st si |
| Limite de f(uₙ) quand uₙ tend vers ℓ ou vers +∞ | théorème | `suite.f_un` | m se st |
| Suite uₙ₊₁ = f(uₙ) convergente : sa limite ℓ vérifie f(ℓ) = ℓ | théorème | `suite.point_fixe` | m se st si |
| Suites adjacentes | théorème | `suite.adjacentes` | m se |

- Doute, `suite.croissante_non_majoree` : Le programme 2006 donne ce résultat pour les fonctions ; vérifier que le manuel le donne aussi pour les suites.

### Dérivabilité (`4s-m.derivabilite`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Dérivée d’une fonction composée | dérivée | `deriv.compose` | m se st si |
| Dérivée de la racine de u | dérivée | `deriv.sqrt_u` | m se st si |
| Théorème des accroissements finis | théorème | `deriv.taf` | m se st si |
| Inégalité des accroissements finis | théorème | `deriv.iaf` | m se st si |
| Point d’inflexion : la dérivée seconde s’annule en changeant de signe | théorème | `etude.inflexion` | m se st si |

### Fonctions réciproques (`4s-m.fonctions-reciproques`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Théorème de la bijection | théorème | `recip.bijection` | m se st si |
| Équation f(x) = k : une seule solution si f est continue et strictement monotone | théorème | `recip.solution_unique` | m se st si |
| Image d’un intervalle par une fonction continue strictement monotone | théorème | `recip.image_intervalle` | m se st si |
| Courbes de f et de f⁻¹ : symétriques par rapport à la droite y = x | théorème | `recip.courbe` | m se st si |
| Dérivée de la fonction réciproque | théorème | `recip.derivee` | m se st si |
| Fonction racine n-ième : la réciproque de x ↦ xⁿ sur [0, +∞[ | théorème | `recip.racine_n` | m se st si |
| Calculs avec la racine n-ième | égalité | `recip.racine_n_calcul` | m se st si |
| Dérivée de la racine n-ième | dérivée | `deriv.racine_n` | m se st si |

- Doute, `recip.bijection` : 4ème Sc. info : la carte n’a pas de chapitre «Fonctions réciproques» ; les règles recip.* y sont mises dans «Continuité» (et «Dérivation - primitives» pour les dérivées), à confirmer.

### Primitives (`4s-m.primitives`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Primitive d’une fonction continue sur un intervalle | théorème | `prim.definition` | m se st si |
| Deux primitives d’une même fonction diffèrent d’une constante | théorème | `prim.ensemble` | m se st si |
| Une seule primitive qui prend une valeur donnée en x₀ | théorème | `prim.condition` | m se st si |
| Primitive de x puissance n | dérivée | `prim.power_x` | m se st si |
| Primitive de u′ fois u puissance n | dérivée | `prim.power_u` | m se st si |
| Primitive de u′ sur u au carré | dérivée | `prim.inv_u2` | m se st si |
| Primitive de u′ sur la racine de u | dérivée | `prim.inv_sqrt_u` | m se st si |
| Primitive de f(ax + b) | dérivée | `prim.f_ax_b` | m se st si |
| Primitives de cos(ax + b) et de sin(ax + b) | dérivée | `prim.cos_sin` | m se st |
| Primitive de 1 + tan² x | dérivée | `prim.tan` | m se st |

### Intégrales (`4s-m.integrales`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Intégrale de a à b : F(b) − F(a) | égalité | `integ.definition` | m se st si |
| Relation de Chasles pour les intégrales | égalité | `integ.chasles` | m se st si |
| Linéarité de l’intégrale | égalité | `integ.linearite` | m se st si |
| Positivité de l’intégrale | théorème | `integ.positivite` | m se st si |
| Comparaison de deux intégrales | théorème | `integ.comparaison` | m se st si |
| Intégration par parties | égalité | `integ.ipp` | m se st si |
| Valeur moyenne et formule de la moyenne | théorème | `integ.moyenne` | m se st si |
| Inégalité de la moyenne | théorème | `integ.inegalite_moyenne` | m se st si |
| Aire entre une courbe et l’axe des abscisses | théorème | `integ.aire` | m se st si |
| Aire entre deux courbes | théorème | `integ.aire_deux_courbes` | m se st si |
| Volume d’un solide de révolution | théorème | `integ.volume` | m se st |
| x ↦ ∫ de a à x de f(t) dt : la primitive de f qui s’annule en a | théorème | `integ.fonction_integrale` | m se st si |
| Dérivée de x ↦ ∫ de a à v(x) de f(t) dt | dérivée | `integ.derivee_borne` | m se |

### Fonction logarithme népérien (`4s-m.fonction-logarithme`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Dérivée de ln x | dérivée | `deriv.ln_x` | m se st si |
| Dérivée de ln u | dérivée | `deriv.ln_u` | m se st si |
| ln 1 = 0 et ln e = 1 | égalité | `ln.valeurs` | m se st si |
| ln d’un produit | égalité | `ln.produit` | m se st si |
| ln d’un quotient | égalité | `ln.quotient` | m se st si |
| ln de l’inverse | égalité | `ln.inverse` | m se st si |
| ln d’une puissance | égalité | `ln.puissance` | m se st si |
| ln a = ln b équivaut à a = b | théorème | `ln.egalite` | m se st si |
| ln a < ln b équivaut à a < b | théorème | `ln.inegalite` | m se st si |
| Signe de ln x | théorème | `ln.signe` | m se st si |
| Limite de ln x en +∞ | limite | `ln.lim_infini` | m se st si |
| Limite de ln x en 0 à droite | limite | `ln.lim_zero` | m se st si |
| Limite de ln x / x en +∞ (et de ln x / xʳ, r > 0) | limite | `ln.lim_lnx_x` | m se st si |
| Limite de x ln x en 0 (et de xʳ ln x, r > 0) | limite | `ln.lim_x_lnx` | m se st si |
| Limite de ln(1 + x) / x en 0 | limite | `ln.lim_ln1x` | m se st si |
| Primitive de u′ sur u | dérivée | `prim.u_prime_u` | m se st si |
| Logarithme de base a : ln x / ln a | égalité | `ln.log_a` | m se st si |

- Doute, `ln.log_a` : Pas dans le contenu du programme 2006 ; le manuel de 4ème Sc. techniques s’intitule «Fonctions logarithmes» : vérifier dans quelles sections le logarithme décimal ou de base a est enseigné.

### Fonction exponentielle (`4s-m.fonction-exponentielle`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Exponentielle : la réciproque de ln, à valeurs dans ]0, +∞[ | théorème | `exp.definition` | m se st si |
| ln(eˣ) = x et e^(ln x) = x | égalité | `exp.ln_exp` | m se st si |
| Dérivée de e puissance x | dérivée | `deriv.exp_x` | m se st si |
| Dérivée de e puissance u | dérivée | `deriv.exp_u` | m se st si |
| Exponentielle d’une somme | égalité | `exp.somme` | m se st si |
| Exponentielle d’une différence | égalité | `exp.difference` | m se st si |
| Exponentielle de l’opposé | égalité | `exp.oppose` | m se st si |
| Puissance d’une exponentielle | égalité | `exp.puissance` | m se st si |
| Égalité et inégalité entre deux exponentielles | théorème | `exp.egalite` | m se st si |
| Limite de eˣ en +∞ | limite | `exp.lim_plus` | m se st si |
| Limite de eˣ en −∞ | limite | `exp.lim_moins` | m se st si |
| Limite de eˣ / x en +∞ (et de eˣ / xʳ) | limite | `exp.lim_ex_x` | m se st si |
| Limite de x eˣ en −∞ (et de xⁿ eˣ) | limite | `exp.lim_x_ex` | m se st si |
| Limite de (eˣ − 1) / x en 0 | limite | `exp.lim_ex1_x` | m se st si |
| Primitive de u′ fois e puissance u | dérivée | `prim.exp_u` | m se st si |
| Fonction a puissance x : aˣ = e^(x ln a) | égalité | `exp.a_x` | m se st si |
| Dérivée de a puissance x | dérivée | `deriv.a_x` | m se st si |
| Limites de aˣ à l’infini selon a | limite | `exp.lim_a_x` | m se st si |
| Fonction x puissance r : xʳ = e^(r ln x) | égalité | `exp.x_r` | m se |
| Dérivée de x puissance r (r rationnel) | dérivée | `deriv.x_r` | m se |

### Équations différentielles (`4s-m.equations-differentielles`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Équation y′ = ay | théorème | `eqdiff.y_ay` | m se |
| Équation y′ = ay + b | théorème | `eqdiff.y_ay_b` | m se |
| Équation y″ + ω²y = 0 | théorème | `eqdiff.y2_w2` | m se |

### Nombres complexes (`4s-m.nombres-complexes`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Forme exponentielle r e^(iθ) | égalité | `cplx.exponentielle` | m se st |
| Produit et quotient en forme exponentielle | égalité | `cplx.exp_produit` | m se st |
| Formule de Moivre | égalité | `cplx.moivre` | m se st |
| Formules d’Euler | égalité | `cplx.euler` | m se st |
| Linéarisation de cosⁿ x et sinⁿ x | égalité | `cplx.linearisation` | m se st |
| Angle (AB, AC) avec un argument | égalité | `cplx.angle` | m se st |
| Points A, B, C alignés : (z_C − z_A) / (z_B − z_A) réel | théorème | `cplx.alignement` | m se st |
| Droites (AB) et (AC) perpendiculaires : le quotient est imaginaire pur | théorème | `cplx.orthogonal` | m se st |
| Écriture complexe d’une homothétie | théorème | `cplx.ecriture_homothetie` | m |
| Écriture complexe d’une rotation | théorème | `cplx.ecriture_rotation` | m |
| Racines carrées d’un nombre complexe | théorème | `cplx.racine_carree` | m se st si |
| Équation du second degré dans ℂ | théorème | `cplx.second_degre` | m se st si |
| Somme et produit des racines d’une équation du second degré | égalité | `cplx.somme_produit` | m se st si |
| Racine a d’un polynôme : factoriser par (z − a) | théorème | `cplx.factorisation` | m se st si |
| Racines n-ièmes d’un nombre complexe | théorème | `cplx.racine_n` | m se st |
| Racines n-ièmes de l’unité | théorème | `cplx.racines_unite` | m se st |

### Isométries du plan (`4s-m.isometries-du-plan`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Ce qu’une isométrie conserve | théorème | `isom.conservation` | m |
| Isométrie qui fixe deux points A et B : l’identité ou la symétrie d’axe (AB) | théorème | `isom.points_fixes` | m |
| Composée de deux symétries d’axes parallèles : une translation | théorème | `isom.symetries_paralleles` | m |
| Composée de deux symétries d’axes sécants : une rotation | théorème | `isom.symetries_secantes` | m |
| Toute isométrie est la composée d’au plus trois symétries orthogonales | théorème | `isom.decomposition` | m |

### Déplacements - Antidéplacements (`4s-m.deplacements`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Déplacement : une translation ou une rotation | théorème | `isom.deplacement` | m |
| Antidéplacement : une symétrie orthogonale ou une symétrie glissante | théorème | `isom.antideplacement` | m |
| Un seul déplacement envoie A sur A′ et B sur B′ quand AB = A′B′ | théorème | `isom.deplacement_unique` | m |
| Composée de deux rotations | théorème | `isom.composee_rotations` | m |
| Écriture complexe d’un déplacement : z′ = az + b avec \|a\| = 1 | théorème | `isom.complexe_deplacement` | m |
| Écriture complexe d’un antidéplacement : z′ = a z̄ + b avec \|a\| = 1 | théorème | `isom.complexe_antideplacement` | m |

### Similitudes (`4s-m.similitudes`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Similitude de rapport k : ce qu’elle conserve | théorème | `isom.similitude` | m |
| Similitude directe : z′ = az + b | théorème | `isom.similitude_directe` | m |
| Rapport, angle et centre d’une similitude directe | théorème | `isom.similitude_elements` | m |
| Forme réduite d’une similitude directe | théorème | `isom.similitude_forme_reduite` | m |
| Une seule similitude directe envoie A sur A′ et B sur B′ | théorème | `isom.similitude_unique` | m |
| Composée de deux similitudes directes | théorème | `isom.composee_similitudes` | m |
| Similitude indirecte : z′ = a z̄ + b | théorème | `isom.similitude_indirecte` | m |

### Coniques (`4s-m.coniques`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Conique de foyer F, de directrice D et d’excentricité e | théorème | `conique.definition` | m |
| Parabole, ellipse ou hyperbole selon l’excentricité | théorème | `conique.nature` | m |
| Parabole y² = 2px : foyer et directrice | théorème | `conique.parabole` | m |
| Ellipse x²/a² + y²/b² = 1 : foyers, directrices, excentricité | théorème | `conique.ellipse` | m |
| Hyperbole x²/a² − y²/b² = 1 : foyers, directrices, excentricité | théorème | `conique.hyperbole` | m |
| Asymptotes d’une hyperbole | théorème | `conique.asymptotes` | m |
| Reconnaître une conique d’après son équation | théorème | `conique.reconnaitre` | m |

### Géométrie dans l'espace (`4s-m.geometrie-dans-l-espace`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Distance d’un point à un plan | égalité | `espace.distance_plan` | m se st |
| Distance d’un point à une droite de l’espace | égalité | `espace.distance_droite` | m se st |
| Volume d’un tétraèdre avec le produit mixte | égalité | `espace.volume_tetraedre` | m se st |
| Intersection de trois plans | théorème | `espace.trois_plans` | m se st si |
| Translation et homothétie de l’espace : expression analytique | théorème | `espace.homothetie` | m |
| Image d’une sphère par une homothétie | théorème | `espace.image_sphere` | m |

- Doute, `espace.distance_plan` : 3ème Maths étudie déjà l’intersection d’une sphère et d’un plan : la formule y est peut-être déjà vue.
- Doute, `espace.volume_tetraedre` : En 3ème Sc. techniques le produit mixte est déjà au programme : peut-être vu dès la 3ème ; en 4ème Maths, le programme ne cite pas les volumes.

### Divisibilité dans ℤ (`4s-m.divisibilite`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Division euclidienne dans ℤ | théorème | `arith.division_z` | m si |
| Congruence modulo n | théorème | `arith.congruence` | m si |
| Congruences : somme, produit, puissance | théorème | `arith.congruence_operations` | m si |

### Identité de Bézout (`4s-m.identite-de-bezout`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Théorème de Bézout | théorème | `arith.bezout` | m si |
| Identité de Bézout | théorème | `arith.identite_bezout` | m si |
| Équation ax + by = c dans ℤ | théorème | `arith.equation_ax_by_c` | m si |

### Probabilités (`4s-m.probabilites`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Probabilité conditionnelle | égalité | `proba.conditionnelle` | m se st si |
| Probabilité d’une intersection : p(A ∩ B) = p(B) × p_B(A) | égalité | `proba.intersection` | m se st si |
| Arbre pondéré : les règles de calcul | théorème | `proba.arbre_pondere` | m se st si |
| Formule des probabilités totales | égalité | `proba.totales` | m se st si |
| Formule de Bayes | égalité | `proba.bayes` | m se st si |
| Événements indépendants | théorème | `proba.independance` | m se st si |
| Espérance d’une variable aléatoire | égalité | `va.esperance` | m se st si |
| Variance et écart-type d’une variable aléatoire | égalité | `va.variance` | m se st si |
| Fonction de répartition | théorème | `va.repartition` | m se st si |
| Épreuve de Bernoulli | égalité | `va.bernoulli` | m se st si |
| Loi binomiale | égalité | `va.binomiale` | m se st si |
| Espérance et variance d’une loi binomiale | égalité | `va.binomiale_esperance` | m se st si |
| Loi uniforme sur [a, b] | égalité | `va.uniforme` | m se st si |
| Loi exponentielle de paramètre λ | égalité | `va.exponentielle` | m se st si |
| Loi exponentielle : durée de vie sans vieillissement | égalité | `va.sans_vieillissement` | m se st si |

- Doute, `va.sans_vieillissement` : Pas citée par le programme 2006 : vérifier que le manuel la donne.

### Statistiques (`4s-m.statistiques`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Covariance | égalité | `stat.covariance` | m se st si |
| Droite de régression de y en x | égalité | `stat.regression_yx` | m se st si |
| Droite de régression de x en y | égalité | `stat.regression_xy` | m se st si |
| Coefficient de corrélation linéaire | égalité | `stat.correlation` | m se st si |
| Lire le coefficient de corrélation : forte si \|r\| est proche de 1 | théorème | `stat.correlation_lecture` | m se st si |
| Ajustement affine par la méthode de Mayer | théorème | `stat.mayer` | m se st si |

- Doute, `stat.correlation_lecture` : Le seuil donné (par exemple 0,87) dépend du manuel : à vérifier.
- Doute, `stat.mayer` : Le manuel de 3ème Sc. exp. montre déjà la droite (G₁G₂) ; le programme la cite en 4ème. Année à confirmer.

## 4s-se : 4ème année secondaire (Bac), Sciences expérimentales (136 règles)

### Continuité et limites (`4s-se.continuite-et-limites`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Limite d’une fonction composée | théorème | `lim.compose` | m se st si |
| Théorème des gendarmes | théorème | `lim.gendarmes` | m se st si |
| Comparaison avec une fonction qui tend vers l’infini | théorème | `lim.comparaison_infini` | m se st si |
| Limite d’une fonction monotone aux bornes d’un intervalle | théorème | `lim.monotone` | m se st si |
| Continuité d’une fonction composée | théorème | `cont.compose` | m se st si |
| Théorème des valeurs intermédiaires | théorème | `cont.tvi` | m se st si |
| Fonction continue qui ne s’annule pas sur un intervalle : signe constant | théorème | `cont.signe_constant` | m se st si |
| Fonction continue sur [a, b] : bornée, elle atteint ses bornes | théorème | `cont.bornes` | m se |

### Suites réelles (`4s-se.suites-reelles`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Suite croissante majorée, ou décroissante minorée : convergente | théorème | `suite.monotone_bornee` | m se st si |
| Suite croissante non majorée : tend vers +∞ | théorème | `suite.croissante_non_majoree` | m se st si |
| Théorème des gendarmes pour les suites | théorème | `suite.gendarmes` | m se st si |
| Limite de f(uₙ) quand uₙ tend vers ℓ ou vers +∞ | théorème | `suite.f_un` | m se st |
| Suite uₙ₊₁ = f(uₙ) convergente : sa limite ℓ vérifie f(ℓ) = ℓ | théorème | `suite.point_fixe` | m se st si |
| Suites adjacentes | théorème | `suite.adjacentes` | m se |

- Doute, `suite.croissante_non_majoree` : Le programme 2006 donne ce résultat pour les fonctions ; vérifier que le manuel le donne aussi pour les suites.

### Dérivabilité (`4s-se.derivabilite`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Dérivée d’une fonction composée | dérivée | `deriv.compose` | m se st si |
| Dérivée de la racine de u | dérivée | `deriv.sqrt_u` | m se st si |
| Théorème des accroissements finis | théorème | `deriv.taf` | m se st si |
| Inégalité des accroissements finis | théorème | `deriv.iaf` | m se st si |

### Fonctions réciproques (`4s-se.fonctions-reciproques`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Théorème de la bijection | théorème | `recip.bijection` | m se st si |
| Équation f(x) = k : une seule solution si f est continue et strictement monotone | théorème | `recip.solution_unique` | m se st si |
| Image d’un intervalle par une fonction continue strictement monotone | théorème | `recip.image_intervalle` | m se st si |
| Courbes de f et de f⁻¹ : symétriques par rapport à la droite y = x | théorème | `recip.courbe` | m se st si |
| Dérivée de la fonction réciproque | théorème | `recip.derivee` | m se st si |
| Fonction racine n-ième : la réciproque de x ↦ xⁿ sur [0, +∞[ | théorème | `recip.racine_n` | m se st si |
| Calculs avec la racine n-ième | égalité | `recip.racine_n_calcul` | m se st si |
| Dérivée de la racine n-ième | dérivée | `deriv.racine_n` | m se st si |

- Doute, `recip.bijection` : 4ème Sc. info : la carte n’a pas de chapitre «Fonctions réciproques» ; les règles recip.* y sont mises dans «Continuité» (et «Dérivation - primitives» pour les dérivées), à confirmer.

### Études de fonctions (`4s-se.etude-de-fonctions`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Point d’inflexion : la dérivée seconde s’annule en changeant de signe | théorème | `etude.inflexion` | m se st si |

### Primitives (`4s-se.primitives`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Primitive d’une fonction continue sur un intervalle | théorème | `prim.definition` | m se st si |
| Deux primitives d’une même fonction diffèrent d’une constante | théorème | `prim.ensemble` | m se st si |
| Une seule primitive qui prend une valeur donnée en x₀ | théorème | `prim.condition` | m se st si |
| Primitive de x puissance n | dérivée | `prim.power_x` | m se st si |
| Primitive de u′ fois u puissance n | dérivée | `prim.power_u` | m se st si |
| Primitive de u′ sur u au carré | dérivée | `prim.inv_u2` | m se st si |
| Primitive de u′ sur la racine de u | dérivée | `prim.inv_sqrt_u` | m se st si |
| Primitive de f(ax + b) | dérivée | `prim.f_ax_b` | m se st si |
| Primitives de cos(ax + b) et de sin(ax + b) | dérivée | `prim.cos_sin` | m se st |
| Primitive de 1 + tan² x | dérivée | `prim.tan` | m se st |

### Intégrales (`4s-se.integrales`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Intégrale de a à b : F(b) − F(a) | égalité | `integ.definition` | m se st si |
| Relation de Chasles pour les intégrales | égalité | `integ.chasles` | m se st si |
| Linéarité de l’intégrale | égalité | `integ.linearite` | m se st si |
| Positivité de l’intégrale | théorème | `integ.positivite` | m se st si |
| Comparaison de deux intégrales | théorème | `integ.comparaison` | m se st si |
| Intégration par parties | égalité | `integ.ipp` | m se st si |
| Valeur moyenne et formule de la moyenne | théorème | `integ.moyenne` | m se st si |
| Inégalité de la moyenne | théorème | `integ.inegalite_moyenne` | m se st si |
| Aire entre une courbe et l’axe des abscisses | théorème | `integ.aire` | m se st si |
| Aire entre deux courbes | théorème | `integ.aire_deux_courbes` | m se st si |
| Volume d’un solide de révolution | théorème | `integ.volume` | m se st |
| x ↦ ∫ de a à x de f(t) dt : la primitive de f qui s’annule en a | théorème | `integ.fonction_integrale` | m se st si |
| Dérivée de x ↦ ∫ de a à v(x) de f(t) dt | dérivée | `integ.derivee_borne` | m se |

### Fonction logarithme népérien (`4s-se.fonction-logarithme`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Dérivée de ln x | dérivée | `deriv.ln_x` | m se st si |
| Dérivée de ln u | dérivée | `deriv.ln_u` | m se st si |
| ln 1 = 0 et ln e = 1 | égalité | `ln.valeurs` | m se st si |
| ln d’un produit | égalité | `ln.produit` | m se st si |
| ln d’un quotient | égalité | `ln.quotient` | m se st si |
| ln de l’inverse | égalité | `ln.inverse` | m se st si |
| ln d’une puissance | égalité | `ln.puissance` | m se st si |
| ln a = ln b équivaut à a = b | théorème | `ln.egalite` | m se st si |
| ln a < ln b équivaut à a < b | théorème | `ln.inegalite` | m se st si |
| Signe de ln x | théorème | `ln.signe` | m se st si |
| Limite de ln x en +∞ | limite | `ln.lim_infini` | m se st si |
| Limite de ln x en 0 à droite | limite | `ln.lim_zero` | m se st si |
| Limite de ln x / x en +∞ (et de ln x / xʳ, r > 0) | limite | `ln.lim_lnx_x` | m se st si |
| Limite de x ln x en 0 (et de xʳ ln x, r > 0) | limite | `ln.lim_x_lnx` | m se st si |
| Limite de ln(1 + x) / x en 0 | limite | `ln.lim_ln1x` | m se st si |
| Primitive de u′ sur u | dérivée | `prim.u_prime_u` | m se st si |
| Logarithme de base a : ln x / ln a | égalité | `ln.log_a` | m se st si |

- Doute, `ln.log_a` : Pas dans le contenu du programme 2006 ; le manuel de 4ème Sc. techniques s’intitule «Fonctions logarithmes» : vérifier dans quelles sections le logarithme décimal ou de base a est enseigné.

### Fonction exponentielle (`4s-se.fonction-exponentielle`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Exponentielle : la réciproque de ln, à valeurs dans ]0, +∞[ | théorème | `exp.definition` | m se st si |
| ln(eˣ) = x et e^(ln x) = x | égalité | `exp.ln_exp` | m se st si |
| Dérivée de e puissance x | dérivée | `deriv.exp_x` | m se st si |
| Dérivée de e puissance u | dérivée | `deriv.exp_u` | m se st si |
| Exponentielle d’une somme | égalité | `exp.somme` | m se st si |
| Exponentielle d’une différence | égalité | `exp.difference` | m se st si |
| Exponentielle de l’opposé | égalité | `exp.oppose` | m se st si |
| Puissance d’une exponentielle | égalité | `exp.puissance` | m se st si |
| Égalité et inégalité entre deux exponentielles | théorème | `exp.egalite` | m se st si |
| Limite de eˣ en +∞ | limite | `exp.lim_plus` | m se st si |
| Limite de eˣ en −∞ | limite | `exp.lim_moins` | m se st si |
| Limite de eˣ / x en +∞ (et de eˣ / xʳ) | limite | `exp.lim_ex_x` | m se st si |
| Limite de x eˣ en −∞ (et de xⁿ eˣ) | limite | `exp.lim_x_ex` | m se st si |
| Limite de (eˣ − 1) / x en 0 | limite | `exp.lim_ex1_x` | m se st si |
| Primitive de u′ fois e puissance u | dérivée | `prim.exp_u` | m se st si |
| Fonction a puissance x : aˣ = e^(x ln a) | égalité | `exp.a_x` | m se st si |
| Dérivée de a puissance x | dérivée | `deriv.a_x` | m se st si |
| Limites de aˣ à l’infini selon a | limite | `exp.lim_a_x` | m se st si |
| Fonction x puissance r : xʳ = e^(r ln x) | égalité | `exp.x_r` | m se |
| Dérivée de x puissance r (r rationnel) | dérivée | `deriv.x_r` | m se |

### Équations différentielles (`4s-se.equations-differentielles`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Équation y′ = ay | théorème | `eqdiff.y_ay` | m se |
| Équation y′ = ay + b | théorème | `eqdiff.y_ay_b` | m se |
| Équation y″ + ω²y = 0 | théorème | `eqdiff.y2_w2` | m se |

### Nombres complexes (`4s-se.nombres-complexes`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Forme exponentielle r e^(iθ) | égalité | `cplx.exponentielle` | m se st |
| Produit et quotient en forme exponentielle | égalité | `cplx.exp_produit` | m se st |
| Formule de Moivre | égalité | `cplx.moivre` | m se st |
| Formules d’Euler | égalité | `cplx.euler` | m se st |
| Linéarisation de cosⁿ x et sinⁿ x | égalité | `cplx.linearisation` | m se st |
| Angle (AB, AC) avec un argument | égalité | `cplx.angle` | m se st |
| Points A, B, C alignés : (z_C − z_A) / (z_B − z_A) réel | théorème | `cplx.alignement` | m se st |
| Droites (AB) et (AC) perpendiculaires : le quotient est imaginaire pur | théorème | `cplx.orthogonal` | m se st |

### Équations à coefficients complexes (`4s-se.equations-a-coefficients-complexes`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Racines carrées d’un nombre complexe | théorème | `cplx.racine_carree` | m se st si |
| Équation du second degré dans ℂ | théorème | `cplx.second_degre` | m se st si |
| Somme et produit des racines d’une équation du second degré | égalité | `cplx.somme_produit` | m se st si |
| Racine a d’un polynôme : factoriser par (z − a) | théorème | `cplx.factorisation` | m se st si |
| Racines n-ièmes d’un nombre complexe | théorème | `cplx.racine_n` | m se st |
| Racines n-ièmes de l’unité | théorème | `cplx.racines_unite` | m se st |

### Produit scalaire - Produit vectoriel dans l'espace (`4s-se.produit-scalaire-vectoriel-espace`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Distance d’un point à un plan | égalité | `espace.distance_plan` | m se st |
| Distance d’un point à une droite de l’espace | égalité | `espace.distance_droite` | m se st |
| Volume d’un tétraèdre avec le produit mixte | égalité | `espace.volume_tetraedre` | m se st |
| Distance de deux droites non coplanaires | égalité | `espace.distance_droites` | se st |
| Produit vectoriel en coordonnées | égalité | `espace.pv` | m st se |
| Produit vectoriel nul : vecteurs colinéaires | théorème | `espace.pv_colineaires` | m st se |
| Aire d’un triangle avec le produit vectoriel | égalité | `espace.pv_aire` | m st se |
| Vecteur normal au plan (ABC) : AB ∧ AC | théorème | `espace.normal_pv` | m st se |

- Doute, `espace.distance_plan` : 3ème Maths étudie déjà l’intersection d’une sphère et d’un plan : la formule y est peut-être déjà vue.
- Doute, `espace.volume_tetraedre` : En 3ème Sc. techniques le produit mixte est déjà au programme : peut-être vu dès la 3ème ; en 4ème Maths, le programme ne cite pas les volumes.

### Équations de droites, de plans et de sphères (`4s-se.droites-plans-spheres`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Intersection de trois plans | théorème | `espace.trois_plans` | m se st si |
| Équation d’une sphère | théorème | `espace.sphere` | m se st |
| Intersection d’une sphère et d’un plan | théorème | `espace.sphere_plan` | m se st |

### Probabilités sur un ensemble fini (`4s-se.probabilites-ensemble-fini`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Probabilité conditionnelle | égalité | `proba.conditionnelle` | m se st si |
| Probabilité d’une intersection : p(A ∩ B) = p(B) × p_B(A) | égalité | `proba.intersection` | m se st si |
| Arbre pondéré : les règles de calcul | théorème | `proba.arbre_pondere` | m se st si |
| Formule des probabilités totales | égalité | `proba.totales` | m se st si |
| Formule de Bayes | égalité | `proba.bayes` | m se st si |
| Événements indépendants | théorème | `proba.independance` | m se st si |

### Variables aléatoires (`4s-se.variables-aleatoires`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Espérance d’une variable aléatoire | égalité | `va.esperance` | m se st si |
| Variance et écart-type d’une variable aléatoire | égalité | `va.variance` | m se st si |
| Fonction de répartition | théorème | `va.repartition` | m se st si |
| Épreuve de Bernoulli | égalité | `va.bernoulli` | m se st si |
| Loi binomiale | égalité | `va.binomiale` | m se st si |
| Espérance et variance d’une loi binomiale | égalité | `va.binomiale_esperance` | m se st si |
| Loi uniforme sur [a, b] | égalité | `va.uniforme` | m se st si |
| Loi exponentielle de paramètre λ | égalité | `va.exponentielle` | m se st si |
| Loi exponentielle : durée de vie sans vieillissement | égalité | `va.sans_vieillissement` | m se st si |

- Doute, `va.sans_vieillissement` : Pas citée par le programme 2006 : vérifier que le manuel la donne.

### Statistiques (`4s-se.statistiques`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Covariance | égalité | `stat.covariance` | m se st si |
| Droite de régression de y en x | égalité | `stat.regression_yx` | m se st si |
| Droite de régression de x en y | égalité | `stat.regression_xy` | m se st si |
| Coefficient de corrélation linéaire | égalité | `stat.correlation` | m se st si |
| Lire le coefficient de corrélation : forte si \|r\| est proche de 1 | théorème | `stat.correlation_lecture` | m se st si |
| Ajustement affine par la méthode de Mayer | théorème | `stat.mayer` | m se st si |

- Doute, `stat.correlation_lecture` : Le seuil donné (par exemple 0,87) dépend du manuel : à vérifier.
- Doute, `stat.mayer` : Le manuel de 3ème Sc. exp. montre déjà la droite (G₁G₂) ; le programme la cite en 4ème. Année à confirmer.

## 4s-st : 4ème année secondaire (Bac), Sciences techniques (126 règles)

### Limite et continuité (`4s-st.continuite-et-limites`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Limite d’une fonction composée | théorème | `lim.compose` | m se st si |
| Théorème des gendarmes | théorème | `lim.gendarmes` | m se st si |
| Comparaison avec une fonction qui tend vers l’infini | théorème | `lim.comparaison_infini` | m se st si |
| Limite d’une fonction monotone aux bornes d’un intervalle | théorème | `lim.monotone` | m se st si |
| Continuité d’une fonction composée | théorème | `cont.compose` | m se st si |
| Théorème des valeurs intermédiaires | théorème | `cont.tvi` | m se st si |
| Fonction continue qui ne s’annule pas sur un intervalle : signe constant | théorème | `cont.signe_constant` | m se st si |
| Prolongement par continuité | théorème | `lim.prolongement` | m se st si |

### Dérivabilité (`4s-st.derivabilite`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Dérivée d’une fonction composée | dérivée | `deriv.compose` | m se st si |
| Dérivée de la racine de u | dérivée | `deriv.sqrt_u` | m se st si |
| Théorème des accroissements finis | théorème | `deriv.taf` | m se st si |
| Inégalité des accroissements finis | théorème | `deriv.iaf` | m se st si |

### Fonction continue et strictement monotone (`4s-st.fonction-strictement-monotone`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Théorème de la bijection | théorème | `recip.bijection` | m se st si |
| Équation f(x) = k : une seule solution si f est continue et strictement monotone | théorème | `recip.solution_unique` | m se st si |
| Image d’un intervalle par une fonction continue strictement monotone | théorème | `recip.image_intervalle` | m se st si |
| Courbes de f et de f⁻¹ : symétriques par rapport à la droite y = x | théorème | `recip.courbe` | m se st si |
| Dérivée de la fonction réciproque | théorème | `recip.derivee` | m se st si |
| Fonction racine n-ième : la réciproque de x ↦ xⁿ sur [0, +∞[ | théorème | `recip.racine_n` | m se st si |
| Calculs avec la racine n-ième | égalité | `recip.racine_n_calcul` | m se st si |
| Dérivée de la racine n-ième | dérivée | `deriv.racine_n` | m se st si |

- Doute, `recip.bijection` : 4ème Sc. info : la carte n’a pas de chapitre «Fonctions réciproques» ; les règles recip.* y sont mises dans «Continuité» (et «Dérivation - primitives» pour les dérivées), à confirmer.

### Étude de fonctions (`4s-st.etude-de-fonctions`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Point d’inflexion : la dérivée seconde s’annule en changeant de signe | théorème | `etude.inflexion` | m se st si |

### Fonctions primitives (`4s-st.primitives`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Primitive d’une fonction continue sur un intervalle | théorème | `prim.definition` | m se st si |
| Deux primitives d’une même fonction diffèrent d’une constante | théorème | `prim.ensemble` | m se st si |
| Une seule primitive qui prend une valeur donnée en x₀ | théorème | `prim.condition` | m se st si |
| Primitive de x puissance n | dérivée | `prim.power_x` | m se st si |
| Primitive de u′ fois u puissance n | dérivée | `prim.power_u` | m se st si |
| Primitive de u′ sur u au carré | dérivée | `prim.inv_u2` | m se st si |
| Primitive de u′ sur la racine de u | dérivée | `prim.inv_sqrt_u` | m se st si |
| Primitive de f(ax + b) | dérivée | `prim.f_ax_b` | m se st si |
| Primitives de cos(ax + b) et de sin(ax + b) | dérivée | `prim.cos_sin` | m se st |
| Primitive de 1 + tan² x | dérivée | `prim.tan` | m se st |

### Fonctions logarithmes (`4s-st.fonction-logarithme`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Dérivée de ln x | dérivée | `deriv.ln_x` | m se st si |
| Dérivée de ln u | dérivée | `deriv.ln_u` | m se st si |
| ln 1 = 0 et ln e = 1 | égalité | `ln.valeurs` | m se st si |
| ln d’un produit | égalité | `ln.produit` | m se st si |
| ln d’un quotient | égalité | `ln.quotient` | m se st si |
| ln de l’inverse | égalité | `ln.inverse` | m se st si |
| ln d’une puissance | égalité | `ln.puissance` | m se st si |
| ln a = ln b équivaut à a = b | théorème | `ln.egalite` | m se st si |
| ln a < ln b équivaut à a < b | théorème | `ln.inegalite` | m se st si |
| Signe de ln x | théorème | `ln.signe` | m se st si |
| Limite de ln x en +∞ | limite | `ln.lim_infini` | m se st si |
| Limite de ln x en 0 à droite | limite | `ln.lim_zero` | m se st si |
| Limite de ln x / x en +∞ (et de ln x / xʳ, r > 0) | limite | `ln.lim_lnx_x` | m se st si |
| Limite de x ln x en 0 (et de xʳ ln x, r > 0) | limite | `ln.lim_x_lnx` | m se st si |
| Limite de ln(1 + x) / x en 0 | limite | `ln.lim_ln1x` | m se st si |
| Primitive de u′ sur u | dérivée | `prim.u_prime_u` | m se st si |
| Logarithme de base a : ln x / ln a | égalité | `ln.log_a` | m se st si |

- Doute, `ln.log_a` : Pas dans le contenu du programme 2006 ; le manuel de 4ème Sc. techniques s’intitule «Fonctions logarithmes» : vérifier dans quelles sections le logarithme décimal ou de base a est enseigné.

### Fonctions exponentielles (`4s-st.fonction-exponentielle`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Exponentielle : la réciproque de ln, à valeurs dans ]0, +∞[ | théorème | `exp.definition` | m se st si |
| ln(eˣ) = x et e^(ln x) = x | égalité | `exp.ln_exp` | m se st si |
| Dérivée de e puissance x | dérivée | `deriv.exp_x` | m se st si |
| Dérivée de e puissance u | dérivée | `deriv.exp_u` | m se st si |
| Exponentielle d’une somme | égalité | `exp.somme` | m se st si |
| Exponentielle d’une différence | égalité | `exp.difference` | m se st si |
| Exponentielle de l’opposé | égalité | `exp.oppose` | m se st si |
| Puissance d’une exponentielle | égalité | `exp.puissance` | m se st si |
| Égalité et inégalité entre deux exponentielles | théorème | `exp.egalite` | m se st si |
| Limite de eˣ en +∞ | limite | `exp.lim_plus` | m se st si |
| Limite de eˣ en −∞ | limite | `exp.lim_moins` | m se st si |
| Limite de eˣ / x en +∞ (et de eˣ / xʳ) | limite | `exp.lim_ex_x` | m se st si |
| Limite de x eˣ en −∞ (et de xⁿ eˣ) | limite | `exp.lim_x_ex` | m se st si |
| Limite de (eˣ − 1) / x en 0 | limite | `exp.lim_ex1_x` | m se st si |
| Primitive de u′ fois e puissance u | dérivée | `prim.exp_u` | m se st si |
| Fonction a puissance x : aˣ = e^(x ln a) | égalité | `exp.a_x` | m se st si |
| Dérivée de a puissance x | dérivée | `deriv.a_x` | m se st si |
| Limites de aˣ à l’infini selon a | limite | `exp.lim_a_x` | m se st si |

### Calcul intégral (`4s-st.integrales`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Intégrale de a à b : F(b) − F(a) | égalité | `integ.definition` | m se st si |
| Relation de Chasles pour les intégrales | égalité | `integ.chasles` | m se st si |
| Linéarité de l’intégrale | égalité | `integ.linearite` | m se st si |
| Positivité de l’intégrale | théorème | `integ.positivite` | m se st si |
| Comparaison de deux intégrales | théorème | `integ.comparaison` | m se st si |
| Intégration par parties | égalité | `integ.ipp` | m se st si |
| Valeur moyenne et formule de la moyenne | théorème | `integ.moyenne` | m se st si |
| Inégalité de la moyenne | théorème | `integ.inegalite_moyenne` | m se st si |
| Aire entre une courbe et l’axe des abscisses | théorème | `integ.aire` | m se st si |
| Aire entre deux courbes | théorème | `integ.aire_deux_courbes` | m se st si |
| Volume d’un solide de révolution | théorème | `integ.volume` | m se st |
| x ↦ ∫ de a à x de f(t) dt : la primitive de f qui s’annule en a | théorème | `integ.fonction_integrale` | m se st si |

### Suites réelles (`4s-st.suites-reelles`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Suite croissante majorée, ou décroissante minorée : convergente | théorème | `suite.monotone_bornee` | m se st si |
| Suite croissante non majorée : tend vers +∞ | théorème | `suite.croissante_non_majoree` | m se st si |
| Théorème des gendarmes pour les suites | théorème | `suite.gendarmes` | m se st si |
| Limite de f(uₙ) quand uₙ tend vers ℓ ou vers +∞ | théorème | `suite.f_un` | m se st |
| Suite uₙ₊₁ = f(uₙ) convergente : sa limite ℓ vérifie f(ℓ) = ℓ | théorème | `suite.point_fixe` | m se st si |
| Comparaison avec une suite qui tend vers l’infini | théorème | `suite.comparaison_infini` | m se st si |

- Doute, `suite.croissante_non_majoree` : Le programme 2006 donne ce résultat pour les fonctions ; vérifier que le manuel le donne aussi pour les suites.

### Nombres complexes (`4s-st.nombres-complexes`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Forme exponentielle r e^(iθ) | égalité | `cplx.exponentielle` | m se st |
| Produit et quotient en forme exponentielle | égalité | `cplx.exp_produit` | m se st |
| Formule de Moivre | égalité | `cplx.moivre` | m se st |
| Formules d’Euler | égalité | `cplx.euler` | m se st |
| Linéarisation de cosⁿ x et sinⁿ x | égalité | `cplx.linearisation` | m se st |
| Angle (AB, AC) avec un argument | égalité | `cplx.angle` | m se st |
| Points A, B, C alignés : (z_C − z_A) / (z_B − z_A) réel | théorème | `cplx.alignement` | m se st |
| Droites (AB) et (AC) perpendiculaires : le quotient est imaginaire pur | théorème | `cplx.orthogonal` | m se st |

### Équations à coefficients complexes (`4s-st.equations-a-coefficients-complexes`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Racines carrées d’un nombre complexe | théorème | `cplx.racine_carree` | m se st si |
| Équation du second degré dans ℂ | théorème | `cplx.second_degre` | m se st si |
| Somme et produit des racines d’une équation du second degré | égalité | `cplx.somme_produit` | m se st si |
| Racine a d’un polynôme : factoriser par (z − a) | théorème | `cplx.factorisation` | m se st si |
| Racines n-ièmes d’un nombre complexe | théorème | `cplx.racine_n` | m se st |
| Racines n-ièmes de l’unité | théorème | `cplx.racines_unite` | m se st |

### Droites et plans dans l'espace (`4s-st.droites-et-plans-dans-l-espace`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Intersection de trois plans | théorème | `espace.trois_plans` | m se st si |
| Équation d’une sphère | théorème | `espace.sphere` | m se st |
| Intersection d’une sphère et d’un plan | théorème | `espace.sphere_plan` | m se st |

### Produit scalaire, produit vectoriel et produit mixte dans l'espace (`4s-st.produit-scalaire-vectoriel-mixte`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Distance d’un point à un plan | égalité | `espace.distance_plan` | m se st |
| Distance d’un point à une droite de l’espace | égalité | `espace.distance_droite` | m se st |
| Volume d’un tétraèdre avec le produit mixte | égalité | `espace.volume_tetraedre` | m se st |
| Distance de deux droites non coplanaires | égalité | `espace.distance_droites` | se st |

- Doute, `espace.distance_plan` : 3ème Maths étudie déjà l’intersection d’une sphère et d’un plan : la formule y est peut-être déjà vue.
- Doute, `espace.volume_tetraedre` : En 3ème Sc. techniques le produit mixte est déjà au programme : peut-être vu dès la 3ème ; en 4ème Maths, le programme ne cite pas les volumes.

### Probabilité sur un ensemble fini (`4s-st.probabilites-ensemble-fini`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Probabilité conditionnelle | égalité | `proba.conditionnelle` | m se st si |
| Probabilité d’une intersection : p(A ∩ B) = p(B) × p_B(A) | égalité | `proba.intersection` | m se st si |
| Arbre pondéré : les règles de calcul | théorème | `proba.arbre_pondere` | m se st si |
| Formule des probabilités totales | égalité | `proba.totales` | m se st si |
| Formule de Bayes | égalité | `proba.bayes` | m se st si |
| Événements indépendants | théorème | `proba.independance` | m se st si |

### Variables aléatoires réelles (`4s-st.variables-aleatoires`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Espérance d’une variable aléatoire | égalité | `va.esperance` | m se st si |
| Variance et écart-type d’une variable aléatoire | égalité | `va.variance` | m se st si |
| Fonction de répartition | théorème | `va.repartition` | m se st si |
| Épreuve de Bernoulli | égalité | `va.bernoulli` | m se st si |
| Loi binomiale | égalité | `va.binomiale` | m se st si |
| Espérance et variance d’une loi binomiale | égalité | `va.binomiale_esperance` | m se st si |
| Loi uniforme sur [a, b] | égalité | `va.uniforme` | m se st si |
| Loi exponentielle de paramètre λ | égalité | `va.exponentielle` | m se st si |
| Loi exponentielle : durée de vie sans vieillissement | égalité | `va.sans_vieillissement` | m se st si |

- Doute, `va.sans_vieillissement` : Pas citée par le programme 2006 : vérifier que le manuel la donne.

### Statistiques (`4s-st.statistiques`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Covariance | égalité | `stat.covariance` | m se st si |
| Droite de régression de y en x | égalité | `stat.regression_yx` | m se st si |
| Droite de régression de x en y | égalité | `stat.regression_xy` | m se st si |
| Coefficient de corrélation linéaire | égalité | `stat.correlation` | m se st si |
| Lire le coefficient de corrélation : forte si \|r\| est proche de 1 | théorème | `stat.correlation_lecture` | m se st si |
| Ajustement affine par la méthode de Mayer | théorème | `stat.mayer` | m se st si |

- Doute, `stat.correlation_lecture` : Le seuil donné (par exemple 0,87) dépend du manuel : à vérifier.
- Doute, `stat.mayer` : Le manuel de 3ème Sc. exp. montre déjà la droite (G₁G₂) ; le programme la cite en 4ème. Année à confirmer.

## 4s-si : 4ème année secondaire (Bac), Sciences de l'informatique (134 règles)

### Suites réelles (`4s-si.suites-reelles`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Suite croissante majorée, ou décroissante minorée : convergente | théorème | `suite.monotone_bornee` | m se st si |
| Suite croissante non majorée : tend vers +∞ | théorème | `suite.croissante_non_majoree` | m se st si |
| Théorème des gendarmes pour les suites | théorème | `suite.gendarmes` | m se st si |
| Suite uₙ₊₁ = f(uₙ) convergente : sa limite ℓ vérifie f(ℓ) = ℓ | théorème | `suite.point_fixe` | m se st si |
| Comparaison avec une suite qui tend vers l’infini | théorème | `suite.comparaison_infini` | m se st si |

- Doute, `suite.croissante_non_majoree` : Le programme 2006 donne ce résultat pour les fonctions ; vérifier que le manuel le donne aussi pour les suites.

### Limites de fonctions (`4s-si.limites-de-fonctions`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Limite d’une fonction composée | théorème | `lim.compose` | m se st si |
| Théorème des gendarmes | théorème | `lim.gendarmes` | m se st si |
| Comparaison avec une fonction qui tend vers l’infini | théorème | `lim.comparaison_infini` | m se st si |
| Limite d’une fonction monotone aux bornes d’un intervalle | théorème | `lim.monotone` | m se st si |

### Continuité (`4s-si.continuite`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Continuité d’une fonction composée | théorème | `cont.compose` | m se st si |
| Théorème des valeurs intermédiaires | théorème | `cont.tvi` | m se st si |
| Fonction continue qui ne s’annule pas sur un intervalle : signe constant | théorème | `cont.signe_constant` | m se st si |
| Théorème de la bijection | théorème | `recip.bijection` | m se st si |
| Équation f(x) = k : une seule solution si f est continue et strictement monotone | théorème | `recip.solution_unique` | m se st si |
| Image d’un intervalle par une fonction continue strictement monotone | théorème | `recip.image_intervalle` | m se st si |
| Courbes de f et de f⁻¹ : symétriques par rapport à la droite y = x | théorème | `recip.courbe` | m se st si |
| Fonction racine n-ième : la réciproque de x ↦ xⁿ sur [0, +∞[ | théorème | `recip.racine_n` | m se st si |
| Calculs avec la racine n-ième | égalité | `recip.racine_n_calcul` | m se st si |
| Prolongement par continuité | théorème | `lim.prolongement` | m se st si |

- Doute, `recip.bijection` : 4ème Sc. info : la carte n’a pas de chapitre «Fonctions réciproques» ; les règles recip.* y sont mises dans «Continuité» (et «Dérivation - primitives» pour les dérivées), à confirmer.

### Dérivation - primitives (`4s-si.derivation-primitives`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Dérivée d’une fonction composée | dérivée | `deriv.compose` | m se st si |
| Dérivée de la racine de u | dérivée | `deriv.sqrt_u` | m se st si |
| Théorème des accroissements finis | théorème | `deriv.taf` | m se st si |
| Inégalité des accroissements finis | théorème | `deriv.iaf` | m se st si |
| Dérivée de la fonction réciproque | théorème | `recip.derivee` | m se st si |
| Dérivée de la racine n-ième | dérivée | `deriv.racine_n` | m se st si |
| Primitive d’une fonction continue sur un intervalle | théorème | `prim.definition` | m se st si |
| Deux primitives d’une même fonction diffèrent d’une constante | théorème | `prim.ensemble` | m se st si |
| Une seule primitive qui prend une valeur donnée en x₀ | théorème | `prim.condition` | m se st si |
| Primitive de x puissance n | dérivée | `prim.power_x` | m se st si |
| Primitive de u′ fois u puissance n | dérivée | `prim.power_u` | m se st si |
| Primitive de u′ sur u au carré | dérivée | `prim.inv_u2` | m se st si |
| Primitive de u′ sur la racine de u | dérivée | `prim.inv_sqrt_u` | m se st si |
| Primitive de f(ax + b) | dérivée | `prim.f_ax_b` | m se st si |

### Étude de fonctions (`4s-si.etude-de-fonctions`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Point d’inflexion : la dérivée seconde s’annule en changeant de signe | théorème | `etude.inflexion` | m se st si |

### Logarithme népérien (`4s-si.fonction-logarithme`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Dérivée de ln x | dérivée | `deriv.ln_x` | m se st si |
| Dérivée de ln u | dérivée | `deriv.ln_u` | m se st si |
| ln 1 = 0 et ln e = 1 | égalité | `ln.valeurs` | m se st si |
| ln d’un produit | égalité | `ln.produit` | m se st si |
| ln d’un quotient | égalité | `ln.quotient` | m se st si |
| ln de l’inverse | égalité | `ln.inverse` | m se st si |
| ln d’une puissance | égalité | `ln.puissance` | m se st si |
| ln a = ln b équivaut à a = b | théorème | `ln.egalite` | m se st si |
| ln a < ln b équivaut à a < b | théorème | `ln.inegalite` | m se st si |
| Signe de ln x | théorème | `ln.signe` | m se st si |
| Limite de ln x en +∞ | limite | `ln.lim_infini` | m se st si |
| Limite de ln x en 0 à droite | limite | `ln.lim_zero` | m se st si |
| Limite de ln x / x en +∞ (et de ln x / xʳ, r > 0) | limite | `ln.lim_lnx_x` | m se st si |
| Limite de x ln x en 0 (et de xʳ ln x, r > 0) | limite | `ln.lim_x_lnx` | m se st si |
| Limite de ln(1 + x) / x en 0 | limite | `ln.lim_ln1x` | m se st si |
| Primitive de u′ sur u | dérivée | `prim.u_prime_u` | m se st si |
| Logarithme de base a : ln x / ln a | égalité | `ln.log_a` | m se st si |

- Doute, `ln.log_a` : Pas dans le contenu du programme 2006 ; le manuel de 4ème Sc. techniques s’intitule «Fonctions logarithmes» : vérifier dans quelles sections le logarithme décimal ou de base a est enseigné.

### Fonctions exponentielles (`4s-si.fonction-exponentielle`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Exponentielle : la réciproque de ln, à valeurs dans ]0, +∞[ | théorème | `exp.definition` | m se st si |
| ln(eˣ) = x et e^(ln x) = x | égalité | `exp.ln_exp` | m se st si |
| Dérivée de e puissance x | dérivée | `deriv.exp_x` | m se st si |
| Dérivée de e puissance u | dérivée | `deriv.exp_u` | m se st si |
| Exponentielle d’une somme | égalité | `exp.somme` | m se st si |
| Exponentielle d’une différence | égalité | `exp.difference` | m se st si |
| Exponentielle de l’opposé | égalité | `exp.oppose` | m se st si |
| Puissance d’une exponentielle | égalité | `exp.puissance` | m se st si |
| Égalité et inégalité entre deux exponentielles | théorème | `exp.egalite` | m se st si |
| Limite de eˣ en +∞ | limite | `exp.lim_plus` | m se st si |
| Limite de eˣ en −∞ | limite | `exp.lim_moins` | m se st si |
| Limite de eˣ / x en +∞ (et de eˣ / xʳ) | limite | `exp.lim_ex_x` | m se st si |
| Limite de x eˣ en −∞ (et de xⁿ eˣ) | limite | `exp.lim_x_ex` | m se st si |
| Limite de (eˣ − 1) / x en 0 | limite | `exp.lim_ex1_x` | m se st si |
| Primitive de u′ fois e puissance u | dérivée | `prim.exp_u` | m se st si |
| Fonction a puissance x : aˣ = e^(x ln a) | égalité | `exp.a_x` | m se st si |
| Dérivée de a puissance x | dérivée | `deriv.a_x` | m se st si |
| Limites de aˣ à l’infini selon a | limite | `exp.lim_a_x` | m se st si |

### Calcul intégral (`4s-si.integrales`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Intégrale de a à b : F(b) − F(a) | égalité | `integ.definition` | m se st si |
| Relation de Chasles pour les intégrales | égalité | `integ.chasles` | m se st si |
| Linéarité de l’intégrale | égalité | `integ.linearite` | m se st si |
| Positivité de l’intégrale | théorème | `integ.positivite` | m se st si |
| Comparaison de deux intégrales | théorème | `integ.comparaison` | m se st si |
| Intégration par parties | égalité | `integ.ipp` | m se st si |
| Valeur moyenne et formule de la moyenne | théorème | `integ.moyenne` | m se st si |
| Inégalité de la moyenne | théorème | `integ.inegalite_moyenne` | m se st si |
| Aire entre une courbe et l’axe des abscisses | théorème | `integ.aire` | m se st si |
| Aire entre deux courbes | théorème | `integ.aire_deux_courbes` | m se st si |
| x ↦ ∫ de a à x de f(t) dt : la primitive de f qui s’annule en a | théorème | `integ.fonction_integrale` | m se st si |

### Arithmétique (`4s-si.arithmetique`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Division euclidienne dans ℤ | théorème | `arith.division_z` | m si |
| Congruence modulo n | théorème | `arith.congruence` | m si |
| Congruences : somme, produit, puissance | théorème | `arith.congruence_operations` | m si |
| Théorème de Bézout | théorème | `arith.bezout` | m si |
| Identité de Bézout | théorème | `arith.identite_bezout` | m si |
| Équation ax + by = c dans ℤ | théorème | `arith.equation_ax_by_c` | m si |

### Nombres complexes (`4s-si.nombres-complexes`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Racines carrées d’un nombre complexe | théorème | `cplx.racine_carree` | m se st si |
| Équation du second degré dans ℂ | théorème | `cplx.second_degre` | m se st si |
| Somme et produit des racines d’une équation du second degré | égalité | `cplx.somme_produit` | m se st si |
| Racine a d’un polynôme : factoriser par (z − a) | théorème | `cplx.factorisation` | m se st si |
| Calcul dans ℂ : i² = −1 | égalité | `cplx.calcul_i` | si |
| Conjugué d’une somme, d’un produit, d’un quotient | égalité | `cplx.conjugue_operations` | m se st si |
| z réel ou imaginaire pur, avec le conjugué | théorème | `cplx.reel_imaginaire` | m se st si |
| Module : \|z\|² = z z̄ = a² + b² | égalité | `cplx.module` | m se st si |
| Inverse d’un nombre complexe : 1/z = z̄ / \|z\|² | égalité | `cplx.inverse` | m se st si |
| Module d’un produit et d’un quotient | égalité | `cplx.module_produit` | m se st si |

### Systèmes d'équations linéaires (`4s-si.systemes-lineaires`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Intersection de trois plans | théorème | `espace.trois_plans` | m se st si |
| Intersection d’une droite et d’un plan | théorème | `espace.droite_plan` | si |
| Produit de deux matrices | égalité | `syst.produit_matrices` | si |
| Déterminant d’une matrice 3 × 3 | égalité | `syst.det_3x3` | si |
| Inverse d’une matrice 2 × 2 | égalité | `syst.inverse_2x2` | si |
| Matrice inversible : déterminant non nul | théorème | `syst.inversible` | si |
| Système AX = B : X = A⁻¹B | théorème | `syst.ax_b` | si |
| Somme des degrés d’un graphe : deux fois le nombre d’arêtes | égalité | `graphe.degres` | si |
| Chaîne eulérienne : théorème d’Euler | théorème | `graphe.euler` | si |
| Nombre de chaînes de longueur n : la matrice puissance n | théorème | `graphe.chaines` | si |
| Nombre chromatique : au plus le degré maximal plus 1 | théorème | `graphe.chromatique` | si |
| Représentation paramétrique d’une droite | théorème | `espace.droite_param` | m se st si |
| Équation cartésienne d’un plan | théorème | `espace.plan_cartesien` | m se st si |

- Doute, `graphe.chromatique` : Le programme demande de déterminer le nombre chromatique ; vérifier que le manuel donne cette majoration.

### Séries statistiques à deux caractères (`4s-si.statistiques`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Covariance | égalité | `stat.covariance` | m se st si |
| Droite de régression de y en x | égalité | `stat.regression_yx` | m se st si |
| Droite de régression de x en y | égalité | `stat.regression_xy` | m se st si |
| Coefficient de corrélation linéaire | égalité | `stat.correlation` | m se st si |
| Lire le coefficient de corrélation : forte si \|r\| est proche de 1 | théorème | `stat.correlation_lecture` | m se st si |
| Ajustement affine par la méthode de Mayer | théorème | `stat.mayer` | m se st si |
| Point moyen d’un nuage de points | égalité | `stat.point_moyen` | m se st si |

- Doute, `stat.correlation_lecture` : Le seuil donné (par exemple 0,87) dépend du manuel : à vérifier.
- Doute, `stat.mayer` : Le manuel de 3ème Sc. exp. montre déjà la droite (G₁G₂) ; le programme la cite en 4ème. Année à confirmer.

### Probabilités (`4s-si.probabilites`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Probabilité conditionnelle | égalité | `proba.conditionnelle` | m se st si |
| Probabilité d’une intersection : p(A ∩ B) = p(B) × p_B(A) | égalité | `proba.intersection` | m se st si |
| Arbre pondéré : les règles de calcul | théorème | `proba.arbre_pondere` | m se st si |
| Formule des probabilités totales | égalité | `proba.totales` | m se st si |
| Formule de Bayes | égalité | `proba.bayes` | m se st si |
| Événements indépendants | théorème | `proba.independance` | m se st si |
| Graphe probabiliste : matrice de transition | théorème | `graphe.transition` | si |
| État à l’étape n + 1 : Pₙ₊₁ = Pₙ M | égalité | `graphe.etat_suivant` | si |
| État stable d’un graphe probabiliste à deux sommets | théorème | `graphe.etat_stable` | si |

### Variables aléatoires (`4s-si.variables-aleatoires`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Espérance d’une variable aléatoire | égalité | `va.esperance` | m se st si |
| Variance et écart-type d’une variable aléatoire | égalité | `va.variance` | m se st si |
| Fonction de répartition | théorème | `va.repartition` | m se st si |
| Épreuve de Bernoulli | égalité | `va.bernoulli` | m se st si |
| Loi binomiale | égalité | `va.binomiale` | m se st si |
| Espérance et variance d’une loi binomiale | égalité | `va.binomiale_esperance` | m se st si |
| Loi uniforme sur [a, b] | égalité | `va.uniforme` | m se st si |
| Loi exponentielle de paramètre λ | égalité | `va.exponentielle` | m se st si |
| Loi exponentielle : durée de vie sans vieillissement | égalité | `va.sans_vieillissement` | m se st si |

- Doute, `va.sans_vieillissement` : Pas citée par le programme 2006 : vérifier que le manuel la donne.

## 3s-m : 3ème année secondaire, Mathématiques (152 règles)

### Généralités sur les fonctions (`3s-m.generalites-sur-les-fonctions`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Fonction majorée, minorée, bornée | théorème | `gen.majoree` | m se st si |
| Sens de variation de la racine de f | théorème | `gen.racine_f` | m se |
| Partie entière : E(x) ≤ x < E(x) + 1 | théorème | `gen.partie_entiere` | m se st si |

- Doute, `gen.partie_entiere` : Vue dans le manuel de 3ème Sc. exp. (fonctions affines par intervalles) ; vérifier dans les autres manuels de 3ème.

### Continuité (`3s-m.continuite`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Fonction continue en un réel | théorème | `cont.definition` | m se st si |
| Continuité à droite et à gauche | théorème | `cont.droite_gauche` | m se st si |
| Continuité des fonctions usuelles et opérations | théorème | `cont.operations` | m se st si |
| Équation f(x) = k : au moins une solution si f est continue sur [a, b] | théorème | `cont.equation` | m se |

### Limites et continuité (`3s-m.limites-et-continuite`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Prolongement par continuité | théorème | `lim.prolongement` | m se st si |
| Limite en a d’une fonction égale à une fonction continue sauf en a | théorème | `lim.simplifier` | m se st si |
| Opérations sur les limites | théorème | `lim.operations` | m se st si |
| Limite à droite et limite à gauche | théorème | `lim.droite_gauche` | m se st si |

### Limites et comportements asymptotiques (`3s-m.limites-et-asymptotes`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Les formes indéterminées | théorème | `lim.formes_indeterminees` | m se st si |
| Limites de xⁿ et de √x à l’infini | limite | `lim.usuelles_infini` | m se st si |
| Limites de 1/x en 0 et à l’infini | limite | `lim.inverse_x` | m se st si |
| Limite d’un polynôme à l’infini : son terme de plus haut degré | théorème | `lim.polynome` | m se st si |
| Limite d’une fonction rationnelle à l’infini | théorème | `lim.rationnelle` | m se st si |
| Asymptote verticale | théorème | `lim.asymptote_verticale` | m se st si |
| Asymptote horizontale | théorème | `lim.asymptote_horizontale` | m se st si |
| Asymptote oblique : f(x) − (ax + b) tend vers 0 | théorème | `lim.asymptote_oblique` | m se st si |
| Position d’une courbe par rapport à une asymptote | théorème | `lim.position_asymptote` | m se st si |
| Branches paraboliques | théorème | `lim.branches_paraboliques` | m se st si |

### Nombre dérivé (`3s-m.nombre-derive`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Nombre dérivé : limite du taux d’accroissement | théorème | `deriv.nombre_derive` | m se st si |
| Équation de la tangente au point d’abscisse a | théorème | `deriv.tangente` | m se st si |
| Approximation affine | théorème | `deriv.approximation` | m se st si |
| Nombres dérivés à droite et à gauche, demi-tangentes | théorème | `deriv.demi_tangentes` | m se st si |
| Une fonction dérivable en a est continue en a | théorème | `deriv.continue` | m se st si |

### Fonction dérivée (`3s-m.fonction-derivee`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Dérivée de x puissance n | dérivée | `deriv.power_x` | m se st si |
| Dérivée de la racine carrée | dérivée | `deriv.sqrt_x` | m se st si |
| Dérivée de l’inverse de x | dérivée | `deriv.inv_x` | m se st si |
| Dérivée d’une somme | dérivée | `deriv.sum` | m se st si |
| Dérivée de k fois u | dérivée | `deriv.scalar` | m se st si |
| Dérivée d’un produit | dérivée | `deriv.product` | m se st si |
| Dérivée de l’inverse d’une fonction | dérivée | `deriv.inv_v` | m se st si |
| Dérivée d’un quotient | dérivée | `deriv.quotient` | m se st si |
| Dérivée de u puissance n | dérivée | `deriv.power_u` | m se st si |
| Dérivée de f(ax + b) | dérivée | `deriv.f_ax_b` | m se st si |
| Signe de la dérivée et sens de variation | théorème | `deriv.signe_variation` | m se st si |
| Dérivée positive qui s’annule en des points isolés : strictement croissante | théorème | `deriv.strict` | m se st si |
| Extremum local d’une fonction dérivable : f′(a) = 0 | théorème | `deriv.extremum_necessaire` | m se st si |
| Dérivée qui s’annule en changeant de signe : extremum local | théorème | `deriv.extremum_changement` | m se st si |

### Exemples d'étude de fonctions (`3s-m.etude-de-fonctions`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Axe de symétrie x = a : f(2a − x) = f(x) | théorème | `etude.axe` | m se st si |
| Centre de symétrie (a, b) : f(2a − x) = 2b − f(x) | théorème | `etude.centre` | m se st si |
| Courbe de x ↦ f(x − a) + b : image par une translation | théorème | `etude.translation` | m se st si |
| Fonction homographique : asymptotes et centre de symétrie | théorème | `etude.homographique` | m se st si |

### Fonctions trigonométriques (`3s-m.fonctions-trigonometriques`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Fonction périodique | théorème | `gen.periodique` | m se st si |
| Dérivée de sin x | dérivée | `deriv.sin` | m se st si |
| Dérivée de cos x | dérivée | `deriv.cos` | m se st si |
| Dérivée de tan x | dérivée | `deriv.tan` | m se st |
| Dérivée de sin(ax + b) | dérivée | `deriv.sin_ax_b` | m se st si |
| Dérivée de cos(ax + b) | dérivée | `deriv.cos_ax_b` | m se st si |
| Période de sin(ax + b) et de cos(ax + b) | égalité | `trig.periode` | m se st si |
| Limite de sin x / x en 0 | limite | `lim.sin_x` | m se st si |
| Limite de (1 − cos x) / x² en 0 | limite | `lim.cos_x` | m se st si |

- Doute, `lim.sin_x` : À vérifier : le manuel la donne-t-il comme limite à retenir, ou seulement comme nombre dérivé en 0 ; et dans quel chapitre.
- Doute, `lim.cos_x` : À vérifier : le manuel la donne-t-il comme limite à retenir, ou seulement comme nombre dérivé en 0 ; et dans quel chapitre.

### Suites réelles (`3s-m.suites-reelles`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Raisonnement par récurrence | théorème | `suite.recurrence` | m se st si |
| Sens de variation d’une suite : signe de uₙ₊₁ − uₙ | théorème | `suite.sens_variation` | m se st si |
| Suite uₙ = f(n) : même sens de variation que f | théorème | `suite.f_n` | m se |
| Suite uₙ₊₁ = a uₙ + b : la suite auxiliaire géométrique | égalité | `suite.auxiliaire` | m se st si |

- Doute, `suite.recurrence` : Chapitre à confirmer : le programme de 3ème Maths le met avec l’arithmétique, celui de 3ème Sc. info avec la logique ; ici dans «Suites réelles» (et «Logique» en Sc. info).

### Limites de suites réelles (`3s-m.limites-de-suites-reelles`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Comparaison avec une suite qui tend vers l’infini | théorème | `suite.comparaison_infini` | m se st si |
| Si f a pour limite L en +∞, la suite f(n) aussi | théorème | `suite.limite_f_n` | m se |
| Comparaison : \|uₙ − L\| ≤ vₙ et vₙ tend vers 0 | théorème | `suite.comparaison_zero` | m se |
| Limite de qⁿ selon q | limite | `suite.limite_qn` | m se st si |
| Limite de 1 + q + … + qⁿ quand \|q\| < 1 | limite | `suite.limite_somme_geom` | m se st si |

### Statistiques (`3s-m.statistiques`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Point moyen d’un nuage de points | égalité | `stat.point_moyen` | m se st si |
| Moyenne et écart-type de y = ax + b | égalité | `stat.changement_affine` | m se st |
| Distribution normale : environ 68 %, 95 % et 99 % des valeurs | théorème | `stat.normale` | m se st |

- Doute, `stat.changement_affine` : Vu dans le manuel de 3ème Sc. exp. ; pas cité par le programme : vérifier dans les autres manuels.
- Doute, `stat.normale` : Vue dans le manuel de 3ème Sc. exp. ; pas citée par le programme : vérifier dans les autres manuels.

### Probabilités (`3s-m.probabilites`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Loi de probabilité : la somme des probabilités vaut 1 | égalité | `proba.loi` | m se st si |
| Équiprobabilité : cas favorables sur cas possibles | égalité | `proba.equiprobabilite` | m se st si |
| Probabilité de l’événement contraire | égalité | `proba.contraire` | m se st si |
| Probabilité de la réunion de deux événements | égalité | `proba.reunion` | m se st si |
| Épreuves successives : produit des probabilités sur un chemin de l’arbre | théorème | `proba.successives` | m se |
| Arbre : somme des chemins qui mènent à l’événement | théorème | `proba.arbre_somme` | m se |

### Produit scalaire dans le plan (`3s-m.produit-scalaire-dans-le-plan`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Produit scalaire avec le cosinus | égalité | `geo.ps_definition` | m se st si |
| Produit scalaire et projection orthogonale | théorème | `geo.ps_projection` | m se st si |
| Produit scalaire dans une base orthonormée : xx′ + yy′ | égalité | `geo.ps_analytique` | m se st si |
| Vecteurs orthogonaux : produit scalaire nul | théorème | `geo.ps_orthogonaux` | m se st si |
| Théorème de la médiane | égalité | `geo.mediane` | m se st si |
| Ensemble des points M tels que MA·MB = 0 : le cercle de diamètre [AB] | théorème | `geo.cercle_diametre` | m se st si |
| Vecteur normal à la droite ax + by + c = 0 | théorème | `geo.vecteur_normal` | m se st si |
| Distance d’un point à une droite | égalité | `geo.distance_droite` | m se st si |

- Doute, `geo.cercle_diametre` : Le programme dit que les lignes de niveau se traitent sur des exemples : à garder comme règle à retenir ou non.
- Doute, `geo.distance_droite` : Formule usuelle, pas citée par le programme : vérifier qu’elle est dans les manuels de 3ème.

### Angles orientés (`3s-m.angles-orientes`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Mesure principale d’un angle orienté | théorème | `geo.mesure_principale` | m se st si |
| Relation de Chasles pour les angles orientés | égalité | `geo.chasles_angles` | m se st si |
| Angles orientés de (v, u), (−u, v) et (−u, −v) | égalité | `geo.angles_opposes` | m se st si |
| Vecteurs colinéaires ou orthogonaux avec les angles orientés | théorème | `geo.colineaires_orthogonaux` | m se st si |
| Théorème de l’angle inscrit | théorème | `geo.angle_inscrit` | m se |
| Ensemble des points M tels que (MA, MB) ≡ θ [2π] | théorème | `geo.arc_capable` | m se |
| Déterminant de deux vecteurs et sinus de leur angle | égalité | `geo.determinant_sinus` | m se |

### Trigonométrie (`3s-m.trigonometrie`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Angles associés : cos(−x) et sin(−x) | égalité | `trig.moins_x` | m se st si |
| Angles associés : cos(π + x) et sin(π + x) | égalité | `trig.pi_plus_x` | m se st si |
| Angles associés : cos(π/2 + x) et sin(π/2 + x) | égalité | `trig.pi2_plus_x` | m se st si |
| cos(a + b) | égalité | `trig.cos_somme` | m se st si |
| cos(a − b) | égalité | `trig.cos_difference` | m se st si |
| sin(a + b) | égalité | `trig.sin_somme` | m se st si |
| sin(a − b) | égalité | `trig.sin_difference` | m se st si |
| cos 2a, sous ses trois formes | égalité | `trig.cos_double` | m se st si |
| sin 2a = 2 sin a cos a | égalité | `trig.sin_double` | m se st si |
| cos² a et sin² a en fonction de cos 2a | égalité | `trig.carres` | m se st si |
| a cos x + b sin x = r cos(x − φ) | égalité | `trig.a_cos_b_sin` | m se |
| Coordonnées polaires | égalité | `trig.polaires` | m se st |
| Équation cos x = cos a | théorème | `trig.eq_cos` | m se st si |
| Équation sin x = sin a | théorème | `trig.eq_sin` | m se st si |
| Équation tan x = tan a | théorème | `trig.eq_tan` | m se st |

### Rotations (`3s-m.rotations`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Rotation de centre Ω et d’angle θ | théorème | `geo.rotation` | m |
| Rotation : A′B′ = AB et (AB, A′B′) ≡ θ [2π] | théorème | `geo.rotation_vecteurs` | m |

### Nombres complexes (`3s-m.nombres-complexes`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Conjugué d’une somme, d’un produit, d’un quotient | égalité | `cplx.conjugue_operations` | m se st si |
| z réel ou imaginaire pur, avec le conjugué | théorème | `cplx.reel_imaginaire` | m se st si |
| Module : \|z\|² = z z̄ = a² + b² | égalité | `cplx.module` | m se st si |
| Inverse d’un nombre complexe : 1/z = z̄ / \|z\|² | égalité | `cplx.inverse` | m se st si |
| Module d’un produit et d’un quotient | égalité | `cplx.module_produit` | m se st si |
| Puissances de i | égalité | `cplx.i` | m se st |
| z + z̄ et z − z̄ | égalité | `cplx.conjugue` | m se st |
| Affixe d’un vecteur et d’un milieu | égalité | `cplx.affixe` | m se st |
| Distance AB = \|z_B − z_A\| | égalité | `cplx.distance` | m se st |
| Argument : cos θ = a / \|z\| et sin θ = b / \|z\| | égalité | `cplx.argument` | m se st |
| Forme trigonométrique | égalité | `cplx.forme_trigo` | m se st |
| Argument d’un produit | égalité | `cplx.arg_produit` | m se st |
| Argument d’un quotient | égalité | `cplx.arg_quotient` | m se st |
| Équation z² = a avec a réel non nul | théorème | `cplx.z2_reel` | m se st |

### Dénombrement (`3s-m.denombrement`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Nombre de p-listes (ou d’applications) : nᵖ | égalité | `denomb.p_listes` | m se st si |
| Nombre de permutations : n! | égalité | `denomb.permutations` | m se st si |
| Nombre d’arrangements | égalité | `denomb.arrangements` | m se st si |
| Nombre de combinaisons | égalité | `denomb.combinaisons` | m se st si |
| Combinaisons complémentaires : Cₙᵖ = Cₙⁿ⁻ᵖ | égalité | `denomb.symetrie` | m se st si |
| Relation de Pascal | égalité | `denomb.pascal` | m se st si |
| Formule du binôme de Newton | égalité | `denomb.binome` | m se st si |
| Tirages simultanés, successifs avec ou sans remise | théorème | `denomb.tirages` | m se st si |

### Divisibilité dans ℕ (`3s-m.divisibilite`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Algorithme d’Euclide : PGCD(a, b) = PGCD(b, r) | égalité | `arith.euclide_algo` | m si |
| Lemme de Gauss | théorème | `arith.gauss` | m si |
| Divisible par a et par b premiers entre eux : divisible par ab | théorème | `arith.gauss_corollaire` | m si |

### Nombres premiers (`3s-m.nombres-premiers`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Il existe une infinité de nombres premiers | théorème | `arith.euclide_infini` | m si |
| Test de primalité : chercher un diviseur premier p avec p² ≤ n | théorème | `arith.test_premier` | m si |
| Un nombre premier qui divise un produit divise l’un des facteurs | théorème | `arith.premier_produit` | m si |
| Décomposition en facteurs premiers, unique | théorème | `arith.decomposition` | m |
| Petit théorème de Fermat | théorème | `arith.fermat` | m |

- Doute, `arith.test_premier` : Peut-être déjà vu en 1ère (nombres premiers) : vérifier.

### Vecteurs de l'espace (`3s-m.vecteurs-de-l-espace`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Déterminant de trois vecteurs | égalité | `espace.det3` | m se st |
| Trois vecteurs forment une base : déterminant non nul | théorème | `espace.base` | m se st |
| Quatre points coplanaires | théorème | `espace.coplanaires` | m se st |

- Doute, `espace.det3` : 3ème Sc. techniques : le programme cite le produit mixte, pas le déterminant de trois vecteurs ; vérifier dans le manuel.

### Produit scalaire et produit vectoriel dans l'espace (`3s-m.produit-scalaire-et-vectoriel-espace`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Produit vectoriel en coordonnées | égalité | `espace.pv` | m st se |
| Produit vectoriel nul : vecteurs colinéaires | théorème | `espace.pv_colineaires` | m st se |
| Aire d’un triangle avec le produit vectoriel | égalité | `espace.pv_aire` | m st se |
| Vecteur normal au plan (ABC) : AB ∧ AC | théorème | `espace.normal_pv` | m st se |
| Produit scalaire dans l’espace : xx′ + yy′ + zz′ | égalité | `espace.ps` | m se st |
| Norme d’un vecteur et distance dans l’espace | égalité | `espace.norme` | m se st |
| Droite orthogonale à un plan | théorème | `espace.droite_orthogonale_plan` | m se st |
| Vecteur normal à un plan | théorème | `espace.vecteur_normal` | m se st |

### Équations de droites et de plans. Équation d'une sphère (`3s-m.droites-plans-sphere`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Équation d’une sphère | théorème | `espace.sphere` | m se st |
| Intersection d’une sphère et d’un plan | théorème | `espace.sphere_plan` | m se st |
| Représentation paramétrique d’une droite | théorème | `espace.droite_param` | m se st si |
| Équation cartésienne d’un plan | théorème | `espace.plan_cartesien` | m se st si |
| Représentation paramétrique d’un plan | théorème | `espace.plan_param` | m se st |
| Position relative de deux plans | théorème | `espace.position_plans` | m se st |
| Position relative d’une droite et d’un plan | théorème | `espace.position_droite_plan` | m se st |
| Position relative de deux droites | théorème | `espace.position_droites` | m se st |

## 3s-se : 3ème année secondaire, Sciences expérimentales (136 règles)

### Généralités sur les fonctions (`3s-se.generalites-sur-les-fonctions`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Fonction majorée, minorée, bornée | théorème | `gen.majoree` | m se st si |
| Sens de variation de la racine de f | théorème | `gen.racine_f` | m se |
| Partie entière : E(x) ≤ x < E(x) + 1 | théorème | `gen.partie_entiere` | m se st si |

- Doute, `gen.partie_entiere` : Vue dans le manuel de 3ème Sc. exp. (fonctions affines par intervalles) ; vérifier dans les autres manuels de 3ème.

### Continuité (`3s-se.continuite`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Fonction continue en un réel | théorème | `cont.definition` | m se st si |
| Continuité à droite et à gauche | théorème | `cont.droite_gauche` | m se st si |
| Continuité des fonctions usuelles et opérations | théorème | `cont.operations` | m se st si |
| Équation f(x) = k : au moins une solution si f est continue sur [a, b] | théorème | `cont.equation` | m se |

### Limites et continuité (`3s-se.limites-et-continuite`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Prolongement par continuité | théorème | `lim.prolongement` | m se st si |
| Limite en a d’une fonction égale à une fonction continue sauf en a | théorème | `lim.simplifier` | m se st si |
| Opérations sur les limites | théorème | `lim.operations` | m se st si |
| Limite à droite et limite à gauche | théorème | `lim.droite_gauche` | m se st si |

### Limites et comportements asymptotiques (`3s-se.limites-et-asymptotes`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Les formes indéterminées | théorème | `lim.formes_indeterminees` | m se st si |
| Limites de xⁿ et de √x à l’infini | limite | `lim.usuelles_infini` | m se st si |
| Limites de 1/x en 0 et à l’infini | limite | `lim.inverse_x` | m se st si |
| Limite d’un polynôme à l’infini : son terme de plus haut degré | théorème | `lim.polynome` | m se st si |
| Limite d’une fonction rationnelle à l’infini | théorème | `lim.rationnelle` | m se st si |
| Asymptote verticale | théorème | `lim.asymptote_verticale` | m se st si |
| Asymptote horizontale | théorème | `lim.asymptote_horizontale` | m se st si |
| Asymptote oblique : f(x) − (ax + b) tend vers 0 | théorème | `lim.asymptote_oblique` | m se st si |
| Position d’une courbe par rapport à une asymptote | théorème | `lim.position_asymptote` | m se st si |
| Branches paraboliques | théorème | `lim.branches_paraboliques` | m se st si |

### Nombre dérivé (`3s-se.nombre-derive`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Nombre dérivé : limite du taux d’accroissement | théorème | `deriv.nombre_derive` | m se st si |
| Équation de la tangente au point d’abscisse a | théorème | `deriv.tangente` | m se st si |
| Approximation affine | théorème | `deriv.approximation` | m se st si |
| Nombres dérivés à droite et à gauche, demi-tangentes | théorème | `deriv.demi_tangentes` | m se st si |
| Une fonction dérivable en a est continue en a | théorème | `deriv.continue` | m se st si |

### Fonction dérivée (`3s-se.fonction-derivee`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Dérivée de x puissance n | dérivée | `deriv.power_x` | m se st si |
| Dérivée de la racine carrée | dérivée | `deriv.sqrt_x` | m se st si |
| Dérivée de l’inverse de x | dérivée | `deriv.inv_x` | m se st si |
| Dérivée d’une somme | dérivée | `deriv.sum` | m se st si |
| Dérivée de k fois u | dérivée | `deriv.scalar` | m se st si |
| Dérivée d’un produit | dérivée | `deriv.product` | m se st si |
| Dérivée de l’inverse d’une fonction | dérivée | `deriv.inv_v` | m se st si |
| Dérivée d’un quotient | dérivée | `deriv.quotient` | m se st si |
| Dérivée de u puissance n | dérivée | `deriv.power_u` | m se st si |
| Dérivée de f(ax + b) | dérivée | `deriv.f_ax_b` | m se st si |
| Signe de la dérivée et sens de variation | théorème | `deriv.signe_variation` | m se st si |
| Dérivée positive qui s’annule en des points isolés : strictement croissante | théorème | `deriv.strict` | m se st si |
| Extremum local d’une fonction dérivable : f′(a) = 0 | théorème | `deriv.extremum_necessaire` | m se st si |
| Dérivée qui s’annule en changeant de signe : extremum local | théorème | `deriv.extremum_changement` | m se st si |

### Exemples d'étude de fonctions (`3s-se.etude-de-fonctions`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Axe de symétrie x = a : f(2a − x) = f(x) | théorème | `etude.axe` | m se st si |
| Centre de symétrie (a, b) : f(2a − x) = 2b − f(x) | théorème | `etude.centre` | m se st si |
| Courbe de x ↦ f(x − a) + b : image par une translation | théorème | `etude.translation` | m se st si |
| Fonction homographique : asymptotes et centre de symétrie | théorème | `etude.homographique` | m se st si |

### Fonctions trigonométriques (`3s-se.fonctions-trigonometriques`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Fonction périodique | théorème | `gen.periodique` | m se st si |
| Dérivée de sin x | dérivée | `deriv.sin` | m se st si |
| Dérivée de cos x | dérivée | `deriv.cos` | m se st si |
| Dérivée de tan x | dérivée | `deriv.tan` | m se st |
| Dérivée de sin(ax + b) | dérivée | `deriv.sin_ax_b` | m se st si |
| Dérivée de cos(ax + b) | dérivée | `deriv.cos_ax_b` | m se st si |
| Période de sin(ax + b) et de cos(ax + b) | égalité | `trig.periode` | m se st si |
| Limite de sin x / x en 0 | limite | `lim.sin_x` | m se st si |
| Limite de (1 − cos x) / x² en 0 | limite | `lim.cos_x` | m se st si |

- Doute, `lim.sin_x` : À vérifier : le manuel la donne-t-il comme limite à retenir, ou seulement comme nombre dérivé en 0 ; et dans quel chapitre.
- Doute, `lim.cos_x` : À vérifier : le manuel la donne-t-il comme limite à retenir, ou seulement comme nombre dérivé en 0 ; et dans quel chapitre.

### Suites réelles (`3s-se.suites-reelles`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Raisonnement par récurrence | théorème | `suite.recurrence` | m se st si |
| Sens de variation d’une suite : signe de uₙ₊₁ − uₙ | théorème | `suite.sens_variation` | m se st si |
| Suite uₙ = f(n) : même sens de variation que f | théorème | `suite.f_n` | m se |
| Suite uₙ₊₁ = a uₙ + b : la suite auxiliaire géométrique | égalité | `suite.auxiliaire` | m se st si |

- Doute, `suite.recurrence` : Chapitre à confirmer : le programme de 3ème Maths le met avec l’arithmétique, celui de 3ème Sc. info avec la logique ; ici dans «Suites réelles» (et «Logique» en Sc. info).

### Limites de suites réelles (`3s-se.limites-de-suites-reelles`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Comparaison avec une suite qui tend vers l’infini | théorème | `suite.comparaison_infini` | m se st si |
| Si f a pour limite L en +∞, la suite f(n) aussi | théorème | `suite.limite_f_n` | m se |
| Comparaison : \|uₙ − L\| ≤ vₙ et vₙ tend vers 0 | théorème | `suite.comparaison_zero` | m se |
| Limite de qⁿ selon q | limite | `suite.limite_qn` | m se st si |
| Limite de 1 + q + … + qⁿ quand \|q\| < 1 | limite | `suite.limite_somme_geom` | m se st si |

### Produit scalaire dans le plan (`3s-se.produit-scalaire-dans-le-plan`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Produit scalaire avec le cosinus | égalité | `geo.ps_definition` | m se st si |
| Produit scalaire et projection orthogonale | théorème | `geo.ps_projection` | m se st si |
| Produit scalaire dans une base orthonormée : xx′ + yy′ | égalité | `geo.ps_analytique` | m se st si |
| Vecteurs orthogonaux : produit scalaire nul | théorème | `geo.ps_orthogonaux` | m se st si |
| Théorème de la médiane | égalité | `geo.mediane` | m se st si |
| Ensemble des points M tels que MA·MB = 0 : le cercle de diamètre [AB] | théorème | `geo.cercle_diametre` | m se st si |
| Vecteur normal à la droite ax + by + c = 0 | théorème | `geo.vecteur_normal` | m se st si |
| Distance d’un point à une droite | égalité | `geo.distance_droite` | m se st si |

- Doute, `geo.cercle_diametre` : Le programme dit que les lignes de niveau se traitent sur des exemples : à garder comme règle à retenir ou non.
- Doute, `geo.distance_droite` : Formule usuelle, pas citée par le programme : vérifier qu’elle est dans les manuels de 3ème.

### Angles orientés (`3s-se.angles-orientes`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Mesure principale d’un angle orienté | théorème | `geo.mesure_principale` | m se st si |
| Relation de Chasles pour les angles orientés | égalité | `geo.chasles_angles` | m se st si |
| Angles orientés de (v, u), (−u, v) et (−u, −v) | égalité | `geo.angles_opposes` | m se st si |
| Vecteurs colinéaires ou orthogonaux avec les angles orientés | théorème | `geo.colineaires_orthogonaux` | m se st si |
| Théorème de l’angle inscrit | théorème | `geo.angle_inscrit` | m se |
| Ensemble des points M tels que (MA, MB) ≡ θ [2π] | théorème | `geo.arc_capable` | m se |
| Déterminant de deux vecteurs et sinus de leur angle | égalité | `geo.determinant_sinus` | m se |

### Trigonométrie (`3s-se.trigonometrie`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Angles associés : cos(−x) et sin(−x) | égalité | `trig.moins_x` | m se st si |
| Angles associés : cos(π + x) et sin(π + x) | égalité | `trig.pi_plus_x` | m se st si |
| Angles associés : cos(π/2 + x) et sin(π/2 + x) | égalité | `trig.pi2_plus_x` | m se st si |
| cos(a + b) | égalité | `trig.cos_somme` | m se st si |
| cos(a − b) | égalité | `trig.cos_difference` | m se st si |
| sin(a + b) | égalité | `trig.sin_somme` | m se st si |
| sin(a − b) | égalité | `trig.sin_difference` | m se st si |
| cos 2a, sous ses trois formes | égalité | `trig.cos_double` | m se st si |
| sin 2a = 2 sin a cos a | égalité | `trig.sin_double` | m se st si |
| cos² a et sin² a en fonction de cos 2a | égalité | `trig.carres` | m se st si |
| a cos x + b sin x = r cos(x − φ) | égalité | `trig.a_cos_b_sin` | m se |
| Coordonnées polaires | égalité | `trig.polaires` | m se st |
| Équation cos x = cos a | théorème | `trig.eq_cos` | m se st si |
| Équation sin x = sin a | théorème | `trig.eq_sin` | m se st si |
| Équation tan x = tan a | théorème | `trig.eq_tan` | m se st |

### Nombres complexes (`3s-se.nombres-complexes`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Conjugué d’une somme, d’un produit, d’un quotient | égalité | `cplx.conjugue_operations` | m se st si |
| z réel ou imaginaire pur, avec le conjugué | théorème | `cplx.reel_imaginaire` | m se st si |
| Module : \|z\|² = z z̄ = a² + b² | égalité | `cplx.module` | m se st si |
| Inverse d’un nombre complexe : 1/z = z̄ / \|z\|² | égalité | `cplx.inverse` | m se st si |
| Module d’un produit et d’un quotient | égalité | `cplx.module_produit` | m se st si |
| Puissances de i | égalité | `cplx.i` | m se st |
| z + z̄ et z − z̄ | égalité | `cplx.conjugue` | m se st |
| Affixe d’un vecteur et d’un milieu | égalité | `cplx.affixe` | m se st |
| Distance AB = \|z_B − z_A\| | égalité | `cplx.distance` | m se st |
| Argument : cos θ = a / \|z\| et sin θ = b / \|z\| | égalité | `cplx.argument` | m se st |
| Forme trigonométrique | égalité | `cplx.forme_trigo` | m se st |
| Argument d’un produit | égalité | `cplx.arg_produit` | m se st |
| Argument d’un quotient | égalité | `cplx.arg_quotient` | m se st |
| Équation z² = a avec a réel non nul | théorème | `cplx.z2_reel` | m se st |

### Vecteurs de l'espace (`3s-se.vecteurs-de-l-espace`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Déterminant de trois vecteurs | égalité | `espace.det3` | m se st |
| Trois vecteurs forment une base : déterminant non nul | théorème | `espace.base` | m se st |
| Quatre points coplanaires | théorème | `espace.coplanaires` | m se st |

- Doute, `espace.det3` : 3ème Sc. techniques : le programme cite le produit mixte, pas le déterminant de trois vecteurs ; vérifier dans le manuel.

### Produit scalaire dans l'espace (`3s-se.produit-scalaire-dans-l-espace`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Produit scalaire dans l’espace : xx′ + yy′ + zz′ | égalité | `espace.ps` | m se st |
| Norme d’un vecteur et distance dans l’espace | égalité | `espace.norme` | m se st |
| Droite orthogonale à un plan | théorème | `espace.droite_orthogonale_plan` | m se st |
| Vecteur normal à un plan | théorème | `espace.vecteur_normal` | m se st |

### Équations de droites et de plans (`3s-se.droites-et-plans`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Représentation paramétrique d’une droite | théorème | `espace.droite_param` | m se st si |
| Équation cartésienne d’un plan | théorème | `espace.plan_cartesien` | m se st si |
| Représentation paramétrique d’un plan | théorème | `espace.plan_param` | m se st |
| Position relative de deux plans | théorème | `espace.position_plans` | m se st |
| Position relative d’une droite et d’un plan | théorème | `espace.position_droite_plan` | m se st |
| Position relative de deux droites | théorème | `espace.position_droites` | m se st |

### Dénombrement (`3s-se.denombrement`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Nombre de p-listes (ou d’applications) : nᵖ | égalité | `denomb.p_listes` | m se st si |
| Nombre de permutations : n! | égalité | `denomb.permutations` | m se st si |
| Nombre d’arrangements | égalité | `denomb.arrangements` | m se st si |
| Nombre de combinaisons | égalité | `denomb.combinaisons` | m se st si |
| Combinaisons complémentaires : Cₙᵖ = Cₙⁿ⁻ᵖ | égalité | `denomb.symetrie` | m se st si |
| Relation de Pascal | égalité | `denomb.pascal` | m se st si |
| Formule du binôme de Newton | égalité | `denomb.binome` | m se st si |
| Tirages simultanés, successifs avec ou sans remise | théorème | `denomb.tirages` | m se st si |

### Statistiques (`3s-se.statistiques`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Point moyen d’un nuage de points | égalité | `stat.point_moyen` | m se st si |
| Moyenne et écart-type de y = ax + b | égalité | `stat.changement_affine` | m se st |
| Distribution normale : environ 68 %, 95 % et 99 % des valeurs | théorème | `stat.normale` | m se st |

- Doute, `stat.changement_affine` : Vu dans le manuel de 3ème Sc. exp. ; pas cité par le programme : vérifier dans les autres manuels.
- Doute, `stat.normale` : Vue dans le manuel de 3ème Sc. exp. ; pas citée par le programme : vérifier dans les autres manuels.

### Probabilités (`3s-se.probabilites`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Loi de probabilité : la somme des probabilités vaut 1 | égalité | `proba.loi` | m se st si |
| Équiprobabilité : cas favorables sur cas possibles | égalité | `proba.equiprobabilite` | m se st si |
| Probabilité de l’événement contraire | égalité | `proba.contraire` | m se st si |
| Probabilité de la réunion de deux événements | égalité | `proba.reunion` | m se st si |
| Épreuves successives : produit des probabilités sur un chemin de l’arbre | théorème | `proba.successives` | m se |
| Arbre : somme des chemins qui mènent à l’événement | théorème | `proba.arbre_somme` | m se |

## 3s-st : 3ème année secondaire, Sciences techniques (128 règles)

### Généralités sur les fonctions (`3s-st.generalites-sur-les-fonctions`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Fonction majorée, minorée, bornée | théorème | `gen.majoree` | m se st si |
| Partie entière : E(x) ≤ x < E(x) + 1 | théorème | `gen.partie_entiere` | m se st si |
| Fonction périodique | théorème | `gen.periodique` | m se st si |

- Doute, `gen.partie_entiere` : Vue dans le manuel de 3ème Sc. exp. (fonctions affines par intervalles) ; vérifier dans les autres manuels de 3ème.

### Notion de limite (`3s-st.notion-de-limite`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Limite en a d’une fonction égale à une fonction continue sauf en a | théorème | `lim.simplifier` | m se st si |
| Opérations sur les limites | théorème | `lim.operations` | m se st si |
| Limite à droite et limite à gauche | théorème | `lim.droite_gauche` | m se st si |
| Les formes indéterminées | théorème | `lim.formes_indeterminees` | m se st si |
| Limites de xⁿ et de √x à l’infini | limite | `lim.usuelles_infini` | m se st si |
| Limites de 1/x en 0 et à l’infini | limite | `lim.inverse_x` | m se st si |
| Limite d’un polynôme à l’infini : son terme de plus haut degré | théorème | `lim.polynome` | m se st si |
| Limite d’une fonction rationnelle à l’infini | théorème | `lim.rationnelle` | m se st si |
| Asymptote verticale | théorème | `lim.asymptote_verticale` | m se st si |
| Asymptote horizontale | théorème | `lim.asymptote_horizontale` | m se st si |
| Asymptote oblique : f(x) − (ax + b) tend vers 0 | théorème | `lim.asymptote_oblique` | m se st si |
| Position d’une courbe par rapport à une asymptote | théorème | `lim.position_asymptote` | m se st si |
| Branches paraboliques | théorème | `lim.branches_paraboliques` | m se st si |

### Continuité (`3s-st.continuite`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Fonction continue en un réel | théorème | `cont.definition` | m se st si |
| Continuité à droite et à gauche | théorème | `cont.droite_gauche` | m se st si |
| Continuité des fonctions usuelles et opérations | théorème | `cont.operations` | m se st si |

### Dérivabilité (`3s-st.derivabilite`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Nombre dérivé : limite du taux d’accroissement | théorème | `deriv.nombre_derive` | m se st si |
| Équation de la tangente au point d’abscisse a | théorème | `deriv.tangente` | m se st si |
| Approximation affine | théorème | `deriv.approximation` | m se st si |
| Nombres dérivés à droite et à gauche, demi-tangentes | théorème | `deriv.demi_tangentes` | m se st si |
| Une fonction dérivable en a est continue en a | théorème | `deriv.continue` | m se st si |
| Dérivée de x puissance n | dérivée | `deriv.power_x` | m se st si |
| Dérivée de la racine carrée | dérivée | `deriv.sqrt_x` | m se st si |
| Dérivée de l’inverse de x | dérivée | `deriv.inv_x` | m se st si |
| Dérivée d’une somme | dérivée | `deriv.sum` | m se st si |
| Dérivée de k fois u | dérivée | `deriv.scalar` | m se st si |
| Dérivée d’un produit | dérivée | `deriv.product` | m se st si |
| Dérivée de l’inverse d’une fonction | dérivée | `deriv.inv_v` | m se st si |
| Dérivée d’un quotient | dérivée | `deriv.quotient` | m se st si |
| Dérivée de u puissance n | dérivée | `deriv.power_u` | m se st si |
| Dérivée de f(ax + b) | dérivée | `deriv.f_ax_b` | m se st si |
| Signe de la dérivée et sens de variation | théorème | `deriv.signe_variation` | m se st si |
| Dérivée positive qui s’annule en des points isolés : strictement croissante | théorème | `deriv.strict` | m se st si |
| Extremum local d’une fonction dérivable : f′(a) = 0 | théorème | `deriv.extremum_necessaire` | m se st si |
| Dérivée qui s’annule en changeant de signe : extremum local | théorème | `deriv.extremum_changement` | m se st si |

### Étude de fonctions (`3s-st.etude-de-fonctions`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Axe de symétrie x = a : f(2a − x) = f(x) | théorème | `etude.axe` | m se st si |
| Centre de symétrie (a, b) : f(2a − x) = 2b − f(x) | théorème | `etude.centre` | m se st si |
| Courbe de x ↦ f(x − a) + b : image par une translation | théorème | `etude.translation` | m se st si |
| Fonction homographique : asymptotes et centre de symétrie | théorème | `etude.homographique` | m se st si |

### Fonctions circulaires (`3s-st.fonctions-circulaires`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Dérivée de sin x | dérivée | `deriv.sin` | m se st si |
| Dérivée de cos x | dérivée | `deriv.cos` | m se st si |
| Dérivée de tan x | dérivée | `deriv.tan` | m se st |
| Dérivée de sin(ax + b) | dérivée | `deriv.sin_ax_b` | m se st si |
| Dérivée de cos(ax + b) | dérivée | `deriv.cos_ax_b` | m se st si |
| Période de sin(ax + b) et de cos(ax + b) | égalité | `trig.periode` | m se st si |
| Limite de sin x / x en 0 | limite | `lim.sin_x` | m se st si |
| Limite de (1 − cos x) / x² en 0 | limite | `lim.cos_x` | m se st si |

- Doute, `lim.sin_x` : À vérifier : le manuel la donne-t-il comme limite à retenir, ou seulement comme nombre dérivé en 0 ; et dans quel chapitre.
- Doute, `lim.cos_x` : À vérifier : le manuel la donne-t-il comme limite à retenir, ou seulement comme nombre dérivé en 0 ; et dans quel chapitre.

### Suites réelles (`3s-st.suites-reelles`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Raisonnement par récurrence | théorème | `suite.recurrence` | m se st si |
| Sens de variation d’une suite : signe de uₙ₊₁ − uₙ | théorème | `suite.sens_variation` | m se st si |
| Suite uₙ₊₁ = a uₙ + b : la suite auxiliaire géométrique | égalité | `suite.auxiliaire` | m se st si |
| Limite de qⁿ selon q | limite | `suite.limite_qn` | m se st si |
| Limite de 1 + q + … + qⁿ quand \|q\| < 1 | limite | `suite.limite_somme_geom` | m se st si |

- Doute, `suite.recurrence` : Chapitre à confirmer : le programme de 3ème Maths le met avec l’arithmétique, celui de 3ème Sc. info avec la logique ; ici dans «Suites réelles» (et «Logique» en Sc. info).

### Dénombrement (`3s-st.denombrement`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Nombre de p-listes (ou d’applications) : nᵖ | égalité | `denomb.p_listes` | m se st si |
| Nombre de permutations : n! | égalité | `denomb.permutations` | m se st si |
| Nombre d’arrangements | égalité | `denomb.arrangements` | m se st si |
| Nombre de combinaisons | égalité | `denomb.combinaisons` | m se st si |
| Combinaisons complémentaires : Cₙᵖ = Cₙⁿ⁻ᵖ | égalité | `denomb.symetrie` | m se st si |
| Relation de Pascal | égalité | `denomb.pascal` | m se st si |
| Formule du binôme de Newton | égalité | `denomb.binome` | m se st si |
| Tirages simultanés, successifs avec ou sans remise | théorème | `denomb.tirages` | m se st si |

### Probabilités (`3s-st.probabilites`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Loi de probabilité : la somme des probabilités vaut 1 | égalité | `proba.loi` | m se st si |
| Équiprobabilité : cas favorables sur cas possibles | égalité | `proba.equiprobabilite` | m se st si |
| Probabilité de l’événement contraire | égalité | `proba.contraire` | m se st si |
| Probabilité de la réunion de deux événements | égalité | `proba.reunion` | m se st si |

### Statistiques (`3s-st.statistiques`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Point moyen d’un nuage de points | égalité | `stat.point_moyen` | m se st si |
| Moyenne et écart-type de y = ax + b | égalité | `stat.changement_affine` | m se st |
| Distribution normale : environ 68 %, 95 % et 99 % des valeurs | théorème | `stat.normale` | m se st |

- Doute, `stat.changement_affine` : Vu dans le manuel de 3ème Sc. exp. ; pas cité par le programme : vérifier dans les autres manuels.
- Doute, `stat.normale` : Vue dans le manuel de 3ème Sc. exp. ; pas citée par le programme : vérifier dans les autres manuels.

### Angles orientés (`3s-st.angles-orientes`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Mesure principale d’un angle orienté | théorème | `geo.mesure_principale` | m se st si |
| Relation de Chasles pour les angles orientés | égalité | `geo.chasles_angles` | m se st si |
| Angles orientés de (v, u), (−u, v) et (−u, −v) | égalité | `geo.angles_opposes` | m se st si |
| Vecteurs colinéaires ou orthogonaux avec les angles orientés | théorème | `geo.colineaires_orthogonaux` | m se st si |

### Formules trigonométriques (`3s-st.formules-trigonometriques`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Angles associés : cos(−x) et sin(−x) | égalité | `trig.moins_x` | m se st si |
| Angles associés : cos(π + x) et sin(π + x) | égalité | `trig.pi_plus_x` | m se st si |
| Angles associés : cos(π/2 + x) et sin(π/2 + x) | égalité | `trig.pi2_plus_x` | m se st si |
| cos(a + b) | égalité | `trig.cos_somme` | m se st si |
| cos(a − b) | égalité | `trig.cos_difference` | m se st si |
| sin(a + b) | égalité | `trig.sin_somme` | m se st si |
| sin(a − b) | égalité | `trig.sin_difference` | m se st si |
| cos 2a, sous ses trois formes | égalité | `trig.cos_double` | m se st si |
| sin 2a = 2 sin a cos a | égalité | `trig.sin_double` | m se st si |
| cos² a et sin² a en fonction de cos 2a | égalité | `trig.carres` | m se st si |

### Équations et inéquations trigonométriques (`3s-st.equations-trigonometriques`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Équation cos x = cos a | théorème | `trig.eq_cos` | m se st si |
| Équation sin x = sin a | théorème | `trig.eq_sin` | m se st si |
| Équation tan x = tan a | théorème | `trig.eq_tan` | m se st |

### Produit scalaire dans le plan (`3s-st.produit-scalaire-dans-le-plan`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Produit scalaire avec le cosinus | égalité | `geo.ps_definition` | m se st si |
| Produit scalaire et projection orthogonale | théorème | `geo.ps_projection` | m se st si |
| Produit scalaire dans une base orthonormée : xx′ + yy′ | égalité | `geo.ps_analytique` | m se st si |
| Vecteurs orthogonaux : produit scalaire nul | théorème | `geo.ps_orthogonaux` | m se st si |
| Théorème de la médiane | égalité | `geo.mediane` | m se st si |
| Ensemble des points M tels que MA·MB = 0 : le cercle de diamètre [AB] | théorème | `geo.cercle_diametre` | m se st si |
| Vecteur normal à la droite ax + by + c = 0 | théorème | `geo.vecteur_normal` | m se st si |
| Distance d’un point à une droite | égalité | `geo.distance_droite` | m se st si |

- Doute, `geo.cercle_diametre` : Le programme dit que les lignes de niveau se traitent sur des exemples : à garder comme règle à retenir ou non.
- Doute, `geo.distance_droite` : Formule usuelle, pas citée par le programme : vérifier qu’elle est dans les manuels de 3ème.

### Nombres complexes (`3s-st.nombres-complexes`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Conjugué d’une somme, d’un produit, d’un quotient | égalité | `cplx.conjugue_operations` | m se st si |
| z réel ou imaginaire pur, avec le conjugué | théorème | `cplx.reel_imaginaire` | m se st si |
| Module : \|z\|² = z z̄ = a² + b² | égalité | `cplx.module` | m se st si |
| Inverse d’un nombre complexe : 1/z = z̄ / \|z\|² | égalité | `cplx.inverse` | m se st si |
| Module d’un produit et d’un quotient | égalité | `cplx.module_produit` | m se st si |
| Coordonnées polaires | égalité | `trig.polaires` | m se st |
| Puissances de i | égalité | `cplx.i` | m se st |
| z + z̄ et z − z̄ | égalité | `cplx.conjugue` | m se st |
| Affixe d’un vecteur et d’un milieu | égalité | `cplx.affixe` | m se st |
| Distance AB = \|z_B − z_A\| | égalité | `cplx.distance` | m se st |
| Argument : cos θ = a / \|z\| et sin θ = b / \|z\| | égalité | `cplx.argument` | m se st |
| Forme trigonométrique | égalité | `cplx.forme_trigo` | m se st |
| Argument d’un produit | égalité | `cplx.arg_produit` | m se st |
| Argument d’un quotient | égalité | `cplx.arg_quotient` | m se st |
| Équation z² = a avec a réel non nul | théorème | `cplx.z2_reel` | m se st |

### Vecteurs de l'espace, repère cartésien de l'espace (`3s-st.vecteurs-de-l-espace`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Déterminant de trois vecteurs | égalité | `espace.det3` | m se st |
| Trois vecteurs forment une base : déterminant non nul | théorème | `espace.base` | m se st |
| Quatre points coplanaires | théorème | `espace.coplanaires` | m se st |

- Doute, `espace.det3` : 3ème Sc. techniques : le programme cite le produit mixte, pas le déterminant de trois vecteurs ; vérifier dans le manuel.

### Droites et plans de l'espace (`3s-st.droites-et-plans-de-l-espace`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Représentation paramétrique d’une droite | théorème | `espace.droite_param` | m se st si |
| Équation cartésienne d’un plan | théorème | `espace.plan_cartesien` | m se st si |
| Représentation paramétrique d’un plan | théorème | `espace.plan_param` | m se st |
| Position relative de deux plans | théorème | `espace.position_plans` | m se st |
| Position relative d’une droite et d’un plan | théorème | `espace.position_droite_plan` | m se st |
| Position relative de deux droites | théorème | `espace.position_droites` | m se st |

### Produit scalaire dans un repère orthonormé de l'espace (`3s-st.produit-scalaire-espace`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Produit scalaire dans l’espace : xx′ + yy′ + zz′ | égalité | `espace.ps` | m se st |
| Norme d’un vecteur et distance dans l’espace | égalité | `espace.norme` | m se st |
| Droite orthogonale à un plan | théorème | `espace.droite_orthogonale_plan` | m se st |
| Vecteur normal à un plan | théorème | `espace.vecteur_normal` | m se st |

### Produit vectoriel. Produit mixte (`3s-st.produit-vectoriel-mixte`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Produit vectoriel en coordonnées | égalité | `espace.pv` | m st se |
| Produit vectoriel nul : vecteurs colinéaires | théorème | `espace.pv_colineaires` | m st se |
| Aire d’un triangle avec le produit vectoriel | égalité | `espace.pv_aire` | m st se |
| Vecteur normal au plan (ABC) : AB ∧ AC | théorème | `espace.normal_pv` | m st se |
| Produit mixte et déterminant | égalité | `espace.produit_mixte` | st |

## 3s-si : 3ème année secondaire, Sciences de l'informatique (107 règles)

### Les suites réelles (`3s-si.suites-reelles`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Sens de variation d’une suite : signe de uₙ₊₁ − uₙ | théorème | `suite.sens_variation` | m se st si |
| Suite uₙ₊₁ = a uₙ + b : la suite auxiliaire géométrique | égalité | `suite.auxiliaire` | m se st si |
| Limite de qⁿ selon q | limite | `suite.limite_qn` | m se st si |
| Limite de 1 + q + … + qⁿ quand \|q\| < 1 | limite | `suite.limite_somme_geom` | m se st si |

### Généralités sur les fonctions numériques à variable réelle (`3s-si.generalites-sur-les-fonctions`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Fonction majorée, minorée, bornée | théorème | `gen.majoree` | m se st si |
| Partie entière : E(x) ≤ x < E(x) + 1 | théorème | `gen.partie_entiere` | m se st si |
| Fonction périodique | théorème | `gen.periodique` | m se st si |

- Doute, `gen.partie_entiere` : Vue dans le manuel de 3ème Sc. exp. (fonctions affines par intervalles) ; vérifier dans les autres manuels de 3ème.

### Limites, continuité, branches infinies (`3s-si.limites-continuite`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Fonction continue en un réel | théorème | `cont.definition` | m se st si |
| Continuité à droite et à gauche | théorème | `cont.droite_gauche` | m se st si |
| Continuité des fonctions usuelles et opérations | théorème | `cont.operations` | m se st si |
| Limite en a d’une fonction égale à une fonction continue sauf en a | théorème | `lim.simplifier` | m se st si |
| Opérations sur les limites | théorème | `lim.operations` | m se st si |
| Limite à droite et limite à gauche | théorème | `lim.droite_gauche` | m se st si |
| Les formes indéterminées | théorème | `lim.formes_indeterminees` | m se st si |
| Limites de xⁿ et de √x à l’infini | limite | `lim.usuelles_infini` | m se st si |
| Limites de 1/x en 0 et à l’infini | limite | `lim.inverse_x` | m se st si |
| Limite d’un polynôme à l’infini : son terme de plus haut degré | théorème | `lim.polynome` | m se st si |
| Limite d’une fonction rationnelle à l’infini | théorème | `lim.rationnelle` | m se st si |
| Asymptote verticale | théorème | `lim.asymptote_verticale` | m se st si |
| Asymptote horizontale | théorème | `lim.asymptote_horizontale` | m se st si |
| Asymptote oblique : f(x) − (ax + b) tend vers 0 | théorème | `lim.asymptote_oblique` | m se st si |
| Position d’une courbe par rapport à une asymptote | théorème | `lim.position_asymptote` | m se st si |
| Branches paraboliques | théorème | `lim.branches_paraboliques` | m se st si |

### Dérivabilité d'une fonction (`3s-si.derivabilite`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Nombre dérivé : limite du taux d’accroissement | théorème | `deriv.nombre_derive` | m se st si |
| Équation de la tangente au point d’abscisse a | théorème | `deriv.tangente` | m se st si |
| Approximation affine | théorème | `deriv.approximation` | m se st si |
| Nombres dérivés à droite et à gauche, demi-tangentes | théorème | `deriv.demi_tangentes` | m se st si |
| Une fonction dérivable en a est continue en a | théorème | `deriv.continue` | m se st si |

### Fonctions dérivées - Applications (`3s-si.fonctions-derivees`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Dérivée de x puissance n | dérivée | `deriv.power_x` | m se st si |
| Dérivée de la racine carrée | dérivée | `deriv.sqrt_x` | m se st si |
| Dérivée de l’inverse de x | dérivée | `deriv.inv_x` | m se st si |
| Dérivée d’une somme | dérivée | `deriv.sum` | m se st si |
| Dérivée de k fois u | dérivée | `deriv.scalar` | m se st si |
| Dérivée d’un produit | dérivée | `deriv.product` | m se st si |
| Dérivée de l’inverse d’une fonction | dérivée | `deriv.inv_v` | m se st si |
| Dérivée d’un quotient | dérivée | `deriv.quotient` | m se st si |
| Dérivée de u puissance n | dérivée | `deriv.power_u` | m se st si |
| Dérivée de f(ax + b) | dérivée | `deriv.f_ax_b` | m se st si |
| Signe de la dérivée et sens de variation | théorème | `deriv.signe_variation` | m se st si |
| Dérivée positive qui s’annule en des points isolés : strictement croissante | théorème | `deriv.strict` | m se st si |
| Extremum local d’une fonction dérivable : f′(a) = 0 | théorème | `deriv.extremum_necessaire` | m se st si |
| Dérivée qui s’annule en changeant de signe : extremum local | théorème | `deriv.extremum_changement` | m se st si |

### Étude de fonctions 1 : exemples de fonctions polynômes (`3s-si.etude-fonctions-polynomes`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Axe de symétrie x = a : f(2a − x) = f(x) | théorème | `etude.axe` | m se st si |
| Centre de symétrie (a, b) : f(2a − x) = 2b − f(x) | théorème | `etude.centre` | m se st si |
| Courbe de x ↦ f(x − a) + b : image par une translation | théorème | `etude.translation` | m se st si |

### Étude de fonctions 2 : fonctions rationnelles, irrationnelles et trigonométriques (`3s-si.etude-fonctions-rationnelles`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Fonction homographique : asymptotes et centre de symétrie | théorème | `etude.homographique` | m se st si |
| Dérivée de sin x | dérivée | `deriv.sin` | m se st si |
| Dérivée de cos x | dérivée | `deriv.cos` | m se st si |
| Dérivée de sin(ax + b) | dérivée | `deriv.sin_ax_b` | m se st si |
| Dérivée de cos(ax + b) | dérivée | `deriv.cos_ax_b` | m se st si |
| Période de sin(ax + b) et de cos(ax + b) | égalité | `trig.periode` | m se st si |
| Limite de sin x / x en 0 | limite | `lim.sin_x` | m se st si |
| Limite de (1 − cos x) / x² en 0 | limite | `lim.cos_x` | m se st si |

- Doute, `lim.sin_x` : À vérifier : le manuel la donne-t-il comme limite à retenir, ou seulement comme nombre dérivé en 0 ; et dans quel chapitre.
- Doute, `lim.cos_x` : À vérifier : le manuel la donne-t-il comme limite à retenir, ou seulement comme nombre dérivé en 0 ; et dans quel chapitre.

### Trigonométrie (`3s-si.trigonometrie`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Mesure principale d’un angle orienté | théorème | `geo.mesure_principale` | m se st si |
| Relation de Chasles pour les angles orientés | égalité | `geo.chasles_angles` | m se st si |
| Angles orientés de (v, u), (−u, v) et (−u, −v) | égalité | `geo.angles_opposes` | m se st si |
| Vecteurs colinéaires ou orthogonaux avec les angles orientés | théorème | `geo.colineaires_orthogonaux` | m se st si |
| Angles associés : cos(−x) et sin(−x) | égalité | `trig.moins_x` | m se st si |
| Angles associés : cos(π + x) et sin(π + x) | égalité | `trig.pi_plus_x` | m se st si |
| Angles associés : cos(π/2 + x) et sin(π/2 + x) | égalité | `trig.pi2_plus_x` | m se st si |
| cos(a + b) | égalité | `trig.cos_somme` | m se st si |
| cos(a − b) | égalité | `trig.cos_difference` | m se st si |
| sin(a + b) | égalité | `trig.sin_somme` | m se st si |
| sin(a − b) | égalité | `trig.sin_difference` | m se st si |
| cos 2a, sous ses trois formes | égalité | `trig.cos_double` | m se st si |
| sin 2a = 2 sin a cos a | égalité | `trig.sin_double` | m se st si |
| cos² a et sin² a en fonction de cos 2a | égalité | `trig.carres` | m se st si |
| Équation cos x = cos a | théorème | `trig.eq_cos` | m se st si |
| Équation sin x = sin a | théorème | `trig.eq_sin` | m se st si |

### Produit scalaire (`3s-si.produit-scalaire`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Produit scalaire avec le cosinus | égalité | `geo.ps_definition` | m se st si |
| Produit scalaire et projection orthogonale | théorème | `geo.ps_projection` | m se st si |
| Produit scalaire dans une base orthonormée : xx′ + yy′ | égalité | `geo.ps_analytique` | m se st si |
| Vecteurs orthogonaux : produit scalaire nul | théorème | `geo.ps_orthogonaux` | m se st si |
| Théorème de la médiane | égalité | `geo.mediane` | m se st si |
| Ensemble des points M tels que MA·MB = 0 : le cercle de diamètre [AB] | théorème | `geo.cercle_diametre` | m se st si |
| Vecteur normal à la droite ax + by + c = 0 | théorème | `geo.vecteur_normal` | m se st si |
| Distance d’un point à une droite | égalité | `geo.distance_droite` | m se st si |

- Doute, `geo.cercle_diametre` : Le programme dit que les lignes de niveau se traitent sur des exemples : à garder comme règle à retenir ou non.
- Doute, `geo.distance_droite` : Formule usuelle, pas citée par le programme : vérifier qu’elle est dans les manuels de 3ème.

### Systèmes d'équations linéaires (`3s-si.systemes-lineaires`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Système 2 × 2 : méthode du déterminant | égalité | `syst.cramer` | si |
| Système 2 × 2 : une seule solution si le déterminant n’est pas nul | théorème | `syst.unique` | si |
| Méthode du pivot de Gauss | théorème | `syst.pivot` | si |

### La logique mathématique (`3s-si.logique`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Raisonnement par récurrence | théorème | `suite.recurrence` | m se st si |
| Lois de Morgan | théorème | `logique.morgan` | si |
| P ⟹ Q équivaut à (non P) ou Q | théorème | `logique.implication` | si |
| Négation d’une implication : P et (non Q) | théorème | `logique.negation_implication` | si |
| Contraposée d’une implication | théorème | `logique.contraposee` | si |
| Équivalence : deux implications | théorème | `logique.equivalence` | si |

- Doute, `suite.recurrence` : Chapitre à confirmer : le programme de 3ème Maths le met avec l’arithmétique, celui de 3ème Sc. info avec la logique ; ici dans «Suites réelles» (et «Logique» en Sc. info).

### Arithmétique (`3s-si.arithmetique`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Algorithme d’Euclide : PGCD(a, b) = PGCD(b, r) | égalité | `arith.euclide_algo` | m si |
| Lemme de Gauss | théorème | `arith.gauss` | m si |
| Divisible par a et par b premiers entre eux : divisible par ab | théorème | `arith.gauss_corollaire` | m si |
| Il existe une infinité de nombres premiers | théorème | `arith.euclide_infini` | m si |
| Test de primalité : chercher un diviseur premier p avec p² ≤ n | théorème | `arith.test_premier` | m si |
| Un nombre premier qui divise un produit divise l’un des facteurs | théorème | `arith.premier_produit` | m si |

- Doute, `arith.test_premier` : Peut-être déjà vu en 1ère (nombres premiers) : vérifier.

### Systèmes de numération (`3s-si.systemes-de-numeration`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Écriture d’un entier en base b | égalité | `arith.base` | si |
| De la base 10 à la base b : divisions successives | théorème | `arith.base_conversion` | si |
| De la base 2 à la base 8 ou 16 : paquets de 3 ou 4 chiffres | théorème | `arith.base_2_8_16` | si |

### Dénombrement (`3s-si.denombrement`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Nombre de p-listes (ou d’applications) : nᵖ | égalité | `denomb.p_listes` | m se st si |
| Nombre de permutations : n! | égalité | `denomb.permutations` | m se st si |
| Nombre d’arrangements | égalité | `denomb.arrangements` | m se st si |
| Nombre de combinaisons | égalité | `denomb.combinaisons` | m se st si |
| Combinaisons complémentaires : Cₙᵖ = Cₙⁿ⁻ᵖ | égalité | `denomb.symetrie` | m se st si |
| Relation de Pascal | égalité | `denomb.pascal` | m se st si |
| Formule du binôme de Newton | égalité | `denomb.binome` | m se st si |
| Tirages simultanés, successifs avec ou sans remise | théorème | `denomb.tirages` | m se st si |

### Probabilité (`3s-si.probabilites`)

| Règle | Type | Id | Sections |
|---|---|---|---|
| Loi de probabilité : la somme des probabilités vaut 1 | égalité | `proba.loi` | m se st si |
| Équiprobabilité : cas favorables sur cas possibles | égalité | `proba.equiprobabilite` | m se st si |
| Probabilité de l’événement contraire | égalité | `proba.contraire` | m se st si |
| Probabilité de la réunion de deux événements | égalité | `proba.reunion` | m se st si |
