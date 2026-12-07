# A6, Job 1: unit `3s-discret` (3ème dénombrement, statistiques, probabilités, arithmétique, logique, numération, systèmes linéaires)

Index: `docs/exercises/index/3s-discret.json` (22 exercises). Checked: the 18 with `source` = `own`. Skipped (`app:` entries): `3s-discret-den-1`, `3s-discret-den-2`, `3s-discret-pro-1`, `3s-discret-pro-2`.

Method: I read the statement only, solved it (by hand, then recomputed every value with exact fractions, `itertools` brute force or direct search in `python3 -I`), then compared with the corrigé. For TOOL I used the chapter order of `src/content/curriculumMap.json`, `docs/content/SHARING.md` and `docs/content/sources/3s-*.md`.

## Counts

| Kind | Count |
|---|---|
| WRONG | 0 |
| GAP | 3 |
| TOOL | 3 |
| STATEMENT | 1 |
| LEVEL | 0 |

Every number, set and conclusion of the 18 corrigés agrees with my own solution. The findings are about justification, about which section has met which notion, and one wording.

## 3s-discret-den-3 — Un code, des mots, une grille de réponses

Nothing found. (Recomputed: 10000, 5040, 2520, 3439; 120, 48, 60; 256, 56, 255, also by enumeration. 0 is counted as an even digit in 1c, which is right and is the usual trap.)

## 3s-discret-den-4 — Deux urnes, puis une égalité par double comptage

Nothing found. (Recomputed by enumeration: 315, 6, 135, 297, 120; 210, 24, 72; 1, 16, 36, 16, 1 → 70 = C(8, 4).)

## 3s-discret-sta-1 — La croissance d'une plante

Nothing found. (x̄ = 3.5, V = 35/12, σₓ ≈ 1.71, G(3.5, 24), b = 10, 42 cm at week 8, 50 cm at week 10.)

## 3s-discret-sta-2 — Sport et endurance : tableau à deux entrées, droite (G₁G₂)

- TOOL: Partie A, Q1 to Q3 (two-entry table, marginal distributions, marginal frequencies in %) — unsure, to check against the programme text. The file header quotes this vocabulary from the Sc. exp. programme only. The slots also tag `3s-st.statistiques` and `3s-m.statistiques`, and nothing read for ST (`3s-st.md`, section SS: «double series», G, Mayer line) or for M (`3s-m.md`, section sta: scatter plot, G, G₁G₂) mentions marginal distributions of a two-entry table. If ST or M does not teach them, Partie B (a list of pairs, G, G₁, G₂, line) is fine for all three sections and Partie A should be Sc. exp. only.

(Rest checked: marginals 9/15/16/10 and 9/15/15/11; 26 and 26; x̄ = 3.08, ȳ = 6.12; σ ≈ 2.01 and 2.05; 20 students = 40 %, 6 students = 12 %; G(4.25, 2295), G₁(2, 2025), G₂(6.5, 2565), line y = 120x + 1785 through G, 2325 m, 143/24 ≈ 5.96 h. The two students with x = 2 both fall in the first half, so the split is unambiguous.)

## 3s-discret-sta-3 — Consommation d'eau : droite de Mayer et seuil

Nothing found. (G(5.5, 64.3), G₁(3, 57.4), G₂(8, 71.2), y = 2.76x + 49.12, the ten residuals, largest 1.20 in 2022, 82.24 in 2026, threshold crossed at x = 15, that is 2029. The «hard» tag matches the ST source's «Mayer line from two clouds and a date when a target is reached».)

## 3s-discret-pro-3 — Une boîte de bonbons, trois façons de tirer

- TOOL: Q1a, Q1b, Q2a to Q2d, Q3a to Q3c count with C(9, 3), A(9, 3) = 9 × 8 × 7 and 9³. In the app's chapter order, `3s-m.probabilites` is chapter 12 of 23 (manual `man-3m-t1`) and `3s-m.denombrement` is chapter 18 of 23 (`man-3m-t2`). A Maths student reaching this exercise through the probability slot has not been taught arrangements, combinations or nᵖ yet. For SE, ST and SI the order is fine (dénombrement comes first). Either remove `3s-m.probabilites` from the slots, or accept the counting as «known from earlier years». Note: the Maths sources (`3s-m.md`, pro) say the real devoirs put pro after counting questions on the same urn, so the real teaching order may be dénombrement first; the map and the real order disagree, and the owner should say which one the slots follow.

(Recomputed by enumeration: 84; p(A) = 5/84, p(B) = 2/7, p(C) = 37/42, p(D) = 5/14; 504; p(E) = 1/21, p(F) = 5/14 = p(D), p(G) = 2/9; 729; p(H) = 64/729, p(I) = 386/729.)

## 3s-discret-pro-4 — Même couleur, même numéro ; puis une urne à composer

- TOOL: same point as pro-3. Partie A Q1 uses C(7, 2) and Partie B Q1 uses C(n + 3, 2) and C(n, 2), under the slot `3s-m.probabilites` (chapter 12) before `3s-m.denombrement` (chapter 18).
- GAP: Partie B, Q3. The corrigé goes from pₙ ≥ 1/2 to (n − 1)(n − 6) ≥ 0 and straight to «n ≤ 1 ou n ≥ 6». A teacher asks for the sign table of the trinomial (or the rule «the sign of a is outside the roots»); the 2nd-degree inequality is the step the question is really about.

(Recomputed: 21; p(A) = 3/7, p(B) = 3/7, A ∩ B = 4 draws (R1R1 and the three pairs of white 2s), p(A ∩ B) = 4/21, p(A ∪ B) = 2/3; C = B̄ (sums 2, 3, 4 → 3 only for different numbers), p(C) = 4/7; p(D) = 5/7; pₙ = (n² − n + 6)/((n + 2)(n + 3)), p₄ = 3/7; pₙ = 1/2 for n = 1 and n = 6; pₙ ≥ 1/2 for n = 1 and n ≥ 6.)

## 3s-discret-ari-1 — Division euclidienne, PGCD et PPCM

Nothing found. (2024 = 17 × 119 + 1; 1386 ∧ 588 = 42; 1386 ∨ 588 = 19404; 14/33; divisors of 42; remainder 1 for n².)

## 3s-discret-ari-2 — Récurrence et restes ; somme et PGCD

- GAP: Q2. After a′ + b′ = 16, the corrigé writes «comme a′ + b′ est pair, a′ et b′ sont tous les deux impairs». A step is missing: a′ + b′ even means a′ and b′ have the same parity, and both even is excluded because 2 would divide a′ ∧ b′. Also, the converse (each pair really gives a ∧ b = 66) rests on (66a′) ∧ (66b′) = 66 (a′ ∧ b′), which is used but never stated.

(Recomputed: 0 mod 7 for all three forms; remainders 1, 2, 4; 2²⁰²⁶ leaves 2; 2ⁿ + 5 divisible by 7 iff n ≡ 1 (mod 3); pairs (66, 990), (198, 858), (330, 726), (462, 594).)

## 3s-discret-ari-3 — Une équation par Gauss ; le PGCD de deux combinaisons

Nothing found. (Solutions (7 + 8k, 11 + 13k); N = 92, 196, 300, 404; the case n = 0 of Q2c is handled in the corrigé, which the statement «a, b non nuls» needs; 600 ∧ 372 = 12 = 84 ∧ 60.)

## 3s-discret-prm-4 — Reconnaître un nombre premier, décomposer

Nothing found. (221 = 13 × 17, 211 prime; 360 = 2³ · 3² · 5, 756 = 2² · 3³ · 7; 36 and 7560; 24 divisors; k = 10.)

## 3s-discret-prm-5 — Pour quels n ? Diviseurs communs

- GAP: Q2c. The corrigé states «a ∧ b = 3 ⟺ 3 divise a et 3 divise b» without the reverse direction. If 3 divides both, then 3 divides a ∧ b, and since a ∧ b ∈ {1, 3} (Q2b), a ∧ b = 3. One line is missing.
- STATEMENT: Q1b. «Déterminer l'entier naturel n pour lequel A est un nombre premier» announces that exactly one n exists. «Pour quelles valeurs de n» would not give the uniqueness away (minor).

(Recomputed: A = (n − 3)(n + 7), prime only for n = 4 (A = 11); a ∧ b ∈ {1, 3}, equal to 3 iff n ≡ 1 (mod 3); p² − 1 divisible by 8.)

## 3s-discret-prm-6 — Nombres premiers : 24, Mersenne et n⁴ + 4

Nothing found. (p² − 1 divisible by 24 for primes p ≥ 5; 2¹¹ − 1 = 2047 = 23 × 89; n⁴ + 4 prime only for n = 1. The case s = 1 of Q2b, n = 0 and n = 1 of Q3b are all handled.)

## 3s-discret-log-1 — Négations, implications, contraposée

Nothing found. (¬P₁ true, ¬P₂ true; a) ⇐, b) ⇔, c) ⇒ with counter-example x = −4, d) ⇔; the three truth-table columns are identical; contraposée of «n² pair ⇒ n pair».)

## 3s-discret-num-2 — Bases 2, 8 et 16

Nothing found. (2026 = (11111101010)₂ = (3752)₈ = (7EA)₁₆; (2B7)₁₆ = 695 = (1010110111)₂; 45 + 27 = 72 = (1001000)₂; 5 × 3 = (1111)₂; a = 7.)

## 3s-discret-sys-3 — Nombre de solutions ; un problème de billets

Nothing found. (S₁ none, S₂ one: (2, 1), S₃ infinitely many; 24 adult and 21 child tickets.)

## 3s-discret-sys-4 — Déterminants, pivot de Gauss, système déduit

Nothing found. (S = {(3, −1)}; (T): (1, 2, 3), pivot steps checked line by line; (u, v, w) = (±1, 2, 1/3).)

## 3s-discret-sys-5 — Un système à paramètre ; un atelier de couture

Nothing found. (D = m² − 1; x = y = 2/(m + 1) for m ≠ ±1; S₁ infinite, S₋₁ empty; (c, p, v) = (20, 15, 10) by pivot, recette 1800 dinars. The «hard» tag matches the SI source: «parameter, then the factory».)

## Remarks (not counted)

- `3s-discret-prm-5` Q3 and `3s-discret-prm-6` Q1b prove the same thing in the same way (p² − 1 divisible by 8, with p = 2k + 1 and 4k(k + 1)). They sit in the same slot, `3s-m.nombres-premiers`.
- `3s-discret-sta-2` Partie B and `3s-discret-sta-3` use the same method (split in two halves, G₁, G₂, line, estimate); sta-3 adds only Q3 (residuals) and the threshold.
- The A4 header of the dénombrement and probability files chooses the notation C(n, p) and A(n, p) where the textbooks write Cₙᵖ and Aₙᵖ. It is stated as a choice, so I did not count it; a Maths, ST or SI student will meet the textbook notation in class.
- The M ordering issue (pro before den) probably also touches the skipped `app:` exercises `3s-discret-pro-1` and `3s-discret-pro-2`, which carry the slot `3s-m.probabilites` and are in the same file (not checked, as the brief says to skip `app:` entries).
