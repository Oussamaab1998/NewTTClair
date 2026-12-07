# Bac Sciences de l'informatique 2025 · session principale · Exercice 3 (4,5 points)

- Source : https://www.sigmaths.net/sujetsbac/info_p_2025.pdf (4 pages ; la page 4/4 est à rendre avec la copie, elle ne concerne pas cet exercice). Exercice 3 : page 2/4.
- Durée 3h, coefficient 3.
- Correction officielle : aucune lue. Notre corrigé : `docs/exercises/4s/4s-espace-arithmetique/BAC_ESPACE_ARITHMETIQUE.md` (exercice B9), vérifié par `check_bac.py`.
- Transcription : agent, lue sur l'image de la page (rendue aussi à 200 dpi pour les matrices), à relire contre le PDF (reviewed: false).
- Chapitre principal : `4s-si.systemes-lineaires`.

## Énoncé

On considère la matrice $A=\begin{pmatrix}4&7&-6\\1&3&-2\\-3&-6&5\end{pmatrix}$.

1) Calculer le déterminant de la matrice A et en déduire que A est inversible.
2) Soit la matrice $B=\begin{pmatrix}3&1&4\\1&2&2\\3&3&5\end{pmatrix}$.
   a) Calculer $A\times B$.
   b) Déterminer alors $A^{-1}$ la matrice inverse de A.
3) On considère le système $(S) : \begin{cases}3x+y+4z=40{,}6\\ x+2y+2z=29{,}2\\ 3x+3y+5z=60{,}2\end{cases}$ où x, y et z sont des réels.
   a) En utilisant l'écriture matricielle du système (S), montrer que $\begin{pmatrix}x\\y\\z\end{pmatrix}=A\begin{pmatrix}40{,}6\\29{,}2\\60{,}2\end{pmatrix}$.
   b) Résoudre alors le système (S).
4) Trois élèves $E_1$, $E_2$ et $E_3$ se rendent à une librairie pour acheter des cahiers de trois types : $C_1$, $C_2$ et $C_3$. Le tableau suivant résume leurs achats et les montants, en dinars tunisiens (DT), à payer par chacun d'eux.

| Élèves \ Types | $C_1$ | $C_2$ | $C_3$ | Montant à payer |
|---|---|---|---|---|
| $E_1$ | 3 | 1 | 4 | 40,6 |
| $E_2$ | 2 | 4 | 4 | 58,4 |
| $E_3$ | 3 | 3 | 5 | 60,2 |

   On se propose de déterminer le prix de chaque type de cahiers.
   a) Montrer que la situation se traduit par le système (S).
   b) Trouver le prix de chaque type de cahiers.

## Questions

| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1 | $\det(A)$, A inversible | valeur + déduction | développement d'un déterminant 3×3 | $\det(A)=1$ | nouvelle ligne : matrices |
| 2a | $A\times B$ | valeur (matrice) | produit de matrices | $I_3$ | nouvelle ligne : matrices |
| 2b | $A^{-1}$ | valeur (matrice) | $A\times B=I_3$ | $A^{-1}=B$ | valeur |
| 3a | $X=AY$ | montrer-que | (S) s'écrit $BX=Y$, et $B^{-1}=A$ | — | preuve rédigée |
| 3b | résoudre (S) | triplet | produit $A\times Y$ | $(5{,}6\ ;\ 7{,}8\ ;\ 4)$ | valeur |
| 4a | mise en système | montrer-que | une équation par élève ; ligne de $E_2$ divisée par 2 | — | preuve rédigée |
| 4b | prix des cahiers | valeurs | 3b | $C_1$ : 5,6 DT ; $C_2$ : 7,8 DT ; $C_3$ : 4 DT | valeur |

Relu contre le PDF le 2026-12-07 : aucune différence.
