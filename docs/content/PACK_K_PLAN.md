# Pack K, arithmetic: plan for the owner (D128)

Written 2026-12-17 by the pack-K side session of the coordinator. The mockup of the new screen is `docs/content/mockups/arith-boards-mockups.html`. The owner approved the plan, version A and every default on 2026-12-17 («OK, A and defaults»); the build notes are in (h).

Sources:
- the maps `docs/content/b1/*.json`, read live on 2026-12-17 (every row that lists `engine.arith`, `line.congruence`, `tpl.integers_basic`, `tpl.residues`, `tpl.euclid_bezout`, `comp.ArithBoards` or `num.long_division`), and `docs/content/b1/GAPS.json`;
- `src/content/curriculumMap.json` (the slots) and `docs/exercises/index/*.json` (which exercise fills which slot);
- the exercise files `docs/exercises/1s/CH09_ACTIVITES_NUMERIQUES_I.md`, `2sc/T1_CH03_POLYNOMES.md` (ex. 3), `2sc/T1_CH04_ARITHMETIQUE.md`, `3s/3s-discret/ARITHMETIQUE.md` and `INFO_LOGIQUE_NUMERATION_SYSTEMES.md`, `4s/4s-espace-arithmetique/ARITHMETIQUE.md` and `BAC_ESPACE_ARITHMETIQUE.md`, and their `check_*.py` scripts;
- the Bac Maths papers `docs/bac/maths/2018-principale.md` to `2026-principale.md` (arithmetic is in 16 of the 18 papers);
- the notes on the devoirs and séries already read for each class (`docs/content/sources/1s.md`, `2s-sc.md`, `3s-m.md`, `3s-si.md`, `4s-m.md`, `4s-si.md`), and on 2026-12-17 four more séries online (sigmaths.net: a Bézout série, a 4ème Maths série on Euclid, a lycée devoir de synthèse 2021; bac.mourajaa.com: a 4ème Maths série on congruences modulo 26). Only their notation was noted; nothing was copied.

What the séries say about how students write (used in (b) and (g)):
- **Congruences:** «a ≡ b [n]» in the Bac papers and most séries; some teachers write «a ≡ b (mod n)». Both appear in the same year.
- **PGCD:** «a ∧ b» and «a ∨ b» in 3ème Maths, 3ème Info and many 4ème Maths devoirs; «PGCD(a, b)» and «PPCM(a, b)» in 1ère, 2ème, the Bac Info and the Bac papers.
- **3ème (Maths and Info):** no congruence at all. Remainders are said in words and the cases are written «n = 3k + 1».
- **Euclid's algorithm** is written as a ladder of lines «1386 = 2 × 588 + 210», one per division, then «le dernier reste non nul». Bézout is found by «remonter» the ladder.
- **Tables:** «Recopier et compléter le tableau»: a row «reste de x modulo 5» and a row «reste de x² modulo 5». Cycles of powers are given as a table «n modulo 4 / reste de 3ⁿ modulo 5».
- **Solution sets:** «S = {(7 + 8k ; 11 + 13k), k ∈ ℤ}» or «x = 7 + 8k et y = 11 + 13k, k ∈ ℤ», then «Réciproquement…».

## In short

- **24 exercises** have a question that needs a pack-K piece: 150 questions out of 191. By class: 1ère 4, 2ème 4, 3ème 8, Bac 8.
- **8 chapter slots are empty today, and only pack K can fill them:** 1ère activités numériques I; 2ème arithmétique; 3ème Maths divisibilité and nombres premiers; 3ème Info arithmétique; Bac Maths divisibilité and identité de Bézout; Bac Info arithmétique. **Pack K takes all 8 from 0 to 2 or more: 16 places.** A 9th slot, 3ème Info systèmes de numération, goes from 0 to 1 (the bank has one exercise there).
- **Pack K makes 21 exercises fully playable** (1ère 3, 2ème 4, 3ème 6, Bac 8). One more is playable with a single question «Bientôt» (3s-discret-prm-6, 2a). Two need other packs (logic, a letter left in a system); they are listed in (f).
- **The Bac Maths papers have 14 more arithmetic exercises** that are not in the bank yet. Once K2 and K3 are built the other AI can write them (f).
- **Size: about 17 points** in three slices. The map's 16 did not count «poser la division» (`num.long_division`, S), which pack B2 handed to pack K.
- **The new screen, ArithBoards, uses no new library.** It is a grid of cells and a ladder of lines, drawn with plain views and react-native-svg. Section (d) says what it costs.

## (a) What the student writes and chooses

Counts are questions (rows of the maps) and exercises.

| What he does | Questions | Exercises | Example |
|---|---|---|---|
| **Division, divisors, criteria**: a = bq + r with 0 ≤ r < b, a set of divisors, the criteria by 2, 3, 4, 5, 8, 9, 11, 25, an unknown digit, «n + 2 divise 14» | 20 | 9 | 2s-t1-ch04-1 2a: 12 + c a pour reste 3 par 9, donc c = 0 ou c = 9 |
| **Primes, factorisation, PGCD, PPCM**: a prime test up to √n, 360 = 2³ × 3² × 5, the PGCD and PPCM from the exponents, the number of divisors, the smallest k for a square, an irreducible fraction | 31 | 11 | 3s-discret-prm-4 3a: (3 + 1)(2 + 1)(1 + 1) = 24 |
| **Euclid's ladder and Bézout**: the ladder down to the last remainder, then back up to u and v | 6 | 5 | 4s-ea-arith-3 1a: 1 = 5 × 17 − 7 × 12 |
| **The PGCD of two expressions in n**: «tout diviseur commun divise 5», PGCD ∈ {1, 5}, «PGCD = 5 ⟺ n ≡ 1 [5]» | 13 | 7 | 4s-ea-arith-2 1c |
| **Cases by remainder and proofs for every n**: n = 3k + r, n² = 6(6q² + 10q + 4) + 1, «7 divise 2³ⁿ⁺² + 3», a proof by récurrence, a contraposée | 23 | 10 | 3s-discret-ari-1 4: n = 6q + 5, donc n² = 6(6q² + 10q + 4) + 1 |
| **Congruence lines**: 2³ ≡ 1 [7], 2²⁰²⁶ = (2³)⁶⁷⁵ × 2 ≡ 2 [7], Fermat, an inverse modulo 11 | 14 | 7 | 4s-ea-arith-5 1b: 2²⁰²⁶ = (2¹⁰)²⁰² × 2⁶ ≡ 64 ≡ 9 [11] |
| **Tables of residues and cycles**: «reste de x modulo 5 / reste de x² modulo 5», the cycle of 3ⁿ modulo 5 | 6 | 4 | 4s-ea-bac-m-2023c-4 1: carrés modulo 7 : 0, 1, 4, 2, 2, 4, 1 |
| **Equations**: ax ≡ b [n], x³ ≡ 5 [11], a system of two congruences, ax + by = c in ℤ × ℤ, its solutions in a window | 28 | 8 | 4s-ea-arith-4 1b: S = {(4 + 8k ; 5 + 11k), k ∈ ℤ} |
| **Bases (3ème Info) and «poser la division» (1ère)**: successive divisions by 2, (2B7)₁₆ = 695, the digits and remainders of 9 ÷ 14 | 9 | 3 | 1s-num1-1 4b: le bloc 428571 revient, le 100ème chiffre est 8 |

## (b) How the engine checks it

**All arithmetic is exact, in whole numbers of any size** (JavaScript BigInt). The engine computes every value of a question from its data: remainders, PGCD, PPCM, divisors, factorisations, Euclid's lines, u and v, inverses, residue tables, cycles, solution sets. The `check_*.py` scripts already do this for our exercises; they are the blueprint.

**When the exercise loads**, the engine computes every target, every table and every card's truth. If the content is wrong, the exercise does not load. A value written in the content is never trusted.

**«Pour tout n»** cannot be checked on all n by computing, so the engine checks a line in n on n = 0 to 60 (and the line in k, q, m on −30 to 30). A line in a letter x modulo n is checked on every residue 0 to n − 1, the only cases that matter. The proof's words (récurrence, Gauss, Fermat) stay cards.

| What he does | How it is checked | What stays a card |
|---|---|---|
| A division line «2024 = 17 × 119 + 1» | The equality, and 0 ≤ r < b. A line true as an equality but with r ≥ b is named («le reste doit être plus petit que 17») | — |
| A value: a remainder, a PGCD, a PPCM, a number of divisors, k for a square | The engine's integer. «PGCD(a, b)», «a ∧ b», «PPCM(a, b)», «a ∨ b» are read in the line | — |
| A factorisation «360 = 2³ × 3² × 5» | The product, and each factor prime. «2² × 90» is true but not finished: named | — |
| A set of divisors or of whole numbers «{0, 5, 12}» | **Judged as a set:** the same elements, in any order. A missing or extra element is named by how many, never which | — |
| Euclid's ladder | Each line is a division line (above); line k + 1 must start from the divisor and the remainder of line k; the PGCD is the last non-zero remainder | — |
| Bézout «1 = 5 × 17 − 7 × 12» | The equality. The back-substitution lines in between are equalities of numbers | — |
| A line in n, k or q «n² = 6(6q² + 10q + 4) + 1» | An identity in whole numbers on the grid (the board's `int_lines` judge) | — |
| A claim «7 divise 2³ⁿ⁺² + 3», «PGCD(n + 4, 2n + 3) ∈ {1, 5}», «a ∧ b = 3 ⟺ n = 3k + 1» | **The claim reader:** divise, ne divise pas, est premier, premiers entre eux, pair, impair, ∈ { }, ⟺ between two conditions on n. Each side is computed on n = 0 to 60; a ⟺ compares the two sets of n | Which reason: a reason card |
| A congruence line «2²⁰²⁶ = (2³)⁶⁷⁵ × 2 ≡ 2 [7]» | **Judged by its residue:** each «=» link is an equality of integers, each «≡» link holds modulo n. With a letter (x, n) the link holds for every residue, or for every n on the grid | — |
| A remainder «le reste est 2» | The residue in 0 … n − 1. «≡ −1 [7]» is a true congruence but not a remainder: named | — |
| A residue table | Cell by cell, by the engine; a wrong cell is marked, its value never shown | — |
| A cycle «3⁴ ≡ 1 [5], donc 3ⁿ ≡ 3ʳ [5] pour n = 4k + r» | The congruence lines as above; the cycle length is the engine's | — |
| An equation ax ≡ b [n], x³ ≡ 5 [11], a system | **Judged as a set of residues:** «x ≡ 7 [11]», «x = 7 + 11k, k ∈ ℤ» and «S = {7 + 11k, k ∈ ℤ}» are the same set. «k ≡ 0 [3] ou k ≡ 2 [3]» is a union. Checked on a window of 3 periods | — |
| ax + by = c in ℤ × ℤ | **Judged as a set of couples:** his family must give exactly the target couples in a box (|x|, |y| ≤ 200): any letter, any base point (15 + 12m or 3 + 12k), k or −k. A family that only gives part of the solutions is named | The step «8 divise x − 7 car … (Gauss)»: a reason card |
| «Réciproquement…» | A value line: his family put back into (E) | — |
| A base «(101101)₂ = 45», the divisions by 2 | The value of the digits in that base; each division is a division line | — |
| «Poser la division» 9 ÷ 14 | Each line «60 = 14 × 4 + 4» is a division line; the digit of rank 100 is the engine's | — |

**Named slips** (`mut.ar_*`, derja + French twin, `reviewed: false`):
- `mut.ar_rest_too_big`: a = bq + r with r ≥ b, or r < 0;
- `mut.ar_rest_negative`: «≡ −1 [7]» given as the remainder;
- `mut.ar_exponent_mod_n`: the exponent reduced modulo n instead of the cycle (2026 mod 7 for 2²⁰²⁶ mod 7);
- `mut.ar_fermat_p`: aᵖ ≡ 1 [p] instead of aᵖ⁻¹;
- `mut.ar_divide_congruence`: both sides divided by a number not prime to n (2x ≡ 4 [6] ⇒ x ≡ 2 [6]);
- `mut.ar_gcd_lcm_swap`: the PGCD with the biggest exponents (or the PPCM with the smallest);
- `mut.ar_lcm_product`: PPCM = a × b;
- `mut.ar_divisors_count`: the number of divisors as the product of the exponents, without the + 1;
- `mut.ar_dioph_sign`: (x₀ + bk, y₀ + ak) for ax − by = c, or a and b swapped;
- `mut.ar_dioph_not_divided`: the step not divided by the PGCD, so half the solutions are missing;
- `mut.ar_euclid_chain`: a ladder line that does not start from the previous divisor and remainder.

**Never checked:** the words of a written proof (sentence cards on «Ma copie», D100), «Supposons P(n) vraie» (a card), open questions.

## (c) The pieces and their size

Sizes as in `MISSING_PIECES.md`: S = 1, M = 2.5, L = 5. Inside each slice: the engine, then the lines, then the templates, then the screen.

### K1 «Entiers, diviseurs, PGCD» (1ère, 2ème, 3ème, and the base for K2, K3): 7.5

1. **`engine.arith`, core (2):** `src/engine/arith.ts`. BigInt division, PGCD, PPCM, primes and factorisation, divisors and their number, Euclid's steps, Bézout coefficients, bases 2 to 16, the digits and remainders of a division a ÷ b (period of a decimal), «decimal or not»; a claim in n checked on the grid; a set of whole numbers. Unit tests against our `check_*.py` values.
2. **The arithmetic line reader (1.5):** `src/method/arithLine.ts`. Division lines, «PGCD(a, b)», a ∧ b, a ∨ b, products of powers of primes, sets «{…}», «a | b», «a ∤ b», bases «(101)₂», and the claim reader of (b). One dispatch line in `exprLine.ts`, as packs I and V did; the int_lines judge is reused for lines in n, k, q.
3. **Template `ar_values` (1):** up to 3 value steps (a division, a remainder, a PGCD, a PPCM, a factorisation, a set of divisors, a number of divisors, k for a square or a cube, an irreducible fraction, a base), then up to 3 claim steps (divise, premier, premiers entre eux, ∈ {…}). **Template `ar_cases` (in the same 1):** the cases n = kq + r, each a line in q, then the conclusion as a claim; the récurrence as three steps (the start as a value line, the heredity identity as a line in n, the conclusion as a claim). Named slips.
4. **`num.long_division` and bases (1):** the division ladder ×10 for 9 ÷ 14 (digits, the remainder that comes back, the digit of rank 100); the successive divisions by 2 and the grouping by 3 and 4 bits.
5. **ArithBoards, the ladder (2):** the board's lines shown as a ladder: each division on its own row, the divisor and the remainder moving down to the next row, the last non-zero remainder ringed after «Vérifier». The same ladder serves Euclid, the divisions by 2 and «poser la division».

Pilot: **3s-discret-ari-1** «Division euclidienne, PGCD et PPCM» (6 questions; the pilot `MISSING_PIECES.md` named; fills 3ème Maths divisibilité and 3ème Info arithmétique).

### K2 «Congruences et restes» (Bac Maths, Bac Info, 2ème tables): 6

1. **`line.congruence` (2):** «≡», «[n]», «(mod n)», ℤ, «k ∈ ℤ»; chains of = and ≡; a residue with a letter checked on every residue; powers of any size by fast modular powers. Keys ≡ and [ ].
2. **Template `ar_residues` (2.5):** a residue table (one row or two, one letter or two), a cycle of powers and the remainder of a huge power, divisibility for every n by congruences, Fermat (a card) and its lines, an inverse modulo n, ax ≡ b [n] and x³ ≡ 5 [11] judged as sets, a system of two congruences, the last digits (modulo 10 or 100). Named slips.
3. **ArithBoards, the table (1.5):** the grid «reste de x / reste de x²» the student fills cell by cell (the pad shows only 0 … n − 1); after «Vérifier», a right table frames the column the next question needs (for «x² ≡ 3 [5] n'a pas de solution»: the row with no 3).

Pilot: **4s-ea-arith-1** «Restes des puissances, divisibilité» (8 questions; a cycle modulo 7, a huge power, two «pour tout n», the table of squares modulo 5; fills Bac Maths divisibilité and Bac Info arithmétique).

### K3 «Bézout et équations» (Bac Maths, Bac Info, 3ème Gauss): 3.5

1. **Template `ar_bezout` (2.5):** the ladder and the way back up to u and v; a particular solution; the step «13(x − 7) = 8(y − 11)»; the Gauss step (a reason card) and the solution set judged as a set; «Réciproquement»; the solutions in a window (0 < x < 50); the PGCD of the solutions and the condition on k. Named slips.
2. **Systems through (E) (0.5):** N ≡ 3 [11] and N ≡ 7 [8] ⟹ 11x − 8y = 4 ⟹ N ≡ 47 [88], and the converse.
3. **ArithBoards, «Remonter» (0.5):** the ladder read upward: the row being used for the back-substitution is lit.

Pilot: **4s-ea-arith-3** «Équation 17x − 12y = 3» (6 questions; Euclid, Bézout, Gauss, the solution set, a window, coprime solutions; fills Bac Maths identité de Bézout and Bac Info arithmétique).

### Order

1. **K1 first:** K2 and K3 need its engine, reader and ladder.
2. **Then K2:** the Bac Maths divisibilité slot and most of the Bac Info slot.
3. **Then K3:** Bézout. It is small, and it needs K2's congruence lines for the systems.

K2 and K3 touch different files; after K1 they can run at the same time if two sessions are free.

| Slice | Size | Slots 0 → 2 | Places | Pilot | Exercises it makes playable |
|---|---|---|---|---|---|
| **K1 Entiers, diviseurs, PGCD** | 7.5 | 5 (1ère num. I; 2ème arith.; 3ème M divisibilité, nombres premiers; 3ème Info arith.) + numération 0 → 1 | 11 | 3s-discret-ari-1 | 11 |
| **K2 Congruences et restes** | 6 | 2 (Bac M divisibilité, Bac Info arith.) | 4 | 4s-ea-arith-1 | 5 |
| **K3 Bézout et équations** | 3.5 | 1 (Bac M Bézout; Bac Info gets 3 more) | 2 | 4s-ea-arith-3 | 5 |
| **Pack K** | **17** | **8** (+ 1 to one) | **17** | | **21** |

## (d) ArithBoards, and what it costs

Mockup: `docs/content/mockups/arith-boards-mockups.html` (open it in a browser; the cells can be tapped).

The paper asks for two things a phone keyboard does badly: a table to complete and a ladder of divisions. ArithBoards is those two, pinned above the board like the other figures (choice A of pack G).

**Version A «Tableau et échelle»** (recommended):
- **The table:** the grid as on the paper, with the header row given. A tap on a cell opens a small pad with only the residues 0 … n − 1; a tap on a digit fills the cell and moves to the next one. «Vérifier» marks a wrong cell with ✗ and a dashed border, and says in words which cell it is, never its value.
- **The ladder:** the student types his division lines on the board as usual; the ladder above shows each one on its own row, in columns «dividende = diviseur × quotient + reste». The divisor and the remainder slide down to the next row, so he sees where the next line starts. After «Vérifier», the last non-zero remainder is ringed: «PGCD = 1». In K3 a button «Remonter» lights the rows from the bottom for Bézout.

**Version B «Horloge des restes»:** the residues 0 … n − 1 on a circle; he taps where 3¹, 3², 3³ … land and the arrows close the cycle. It shows a cycle beautifully, but the paper never draws it, so he still has to copy a table onto his sheet.

**Version C «Réseau de points»:** the integer points of the plane and the line 17x − 12y = 3; after a right solution set, its points light up and a stepped slider moves k. It is a good picture of «les solutions vont de 12 en 12», but it only helps the Bézout questions, and it is the most code.

**What it never does:** it never shows a residue, a remainder or a PGCD the question asks. A cell is filled only by the student or by the content (the header row).

**What it costs.**
- No new dependency: plain views for the grid and the ladder, react-native-svg for the slide arrows (as GeometryCanvas). About 450 lines; a few kB.
- A table has at most 2 × 17 cells (modulo 17); a ladder at most 10 rows. A tap redraws one cell, never the lesson feed (rule 10 of `COMPONENTS_CONTRACT.md`).
- Events: `arith.cell` (cell, value), `arith.check` (right, wrong cells), `arith.ladder_back` (Remonter), added to `docs/DATA.md`. Replay: the readonly board shows the filled cells and the ringed remainder.

## (e) The pilots

| Slice | Pilot | Why |
|---|---|---|
| K1 | **3s-discret-ari-1** (6 q) | a division line, Euclid's ladder, PPCM from the PGCD, an irreducible fraction, a set of divisors, a remainder by cases n = 6q + 5; fills two 3ème slots |
| K2 | **4s-ea-arith-1** (8 q) | 2³ ≡ 1 [7], the cycle of 2ⁿ, 2²⁰²⁶, two «pour tout n», the table of squares modulo 5 and «no solution»; fills Bac M divisibilité and Bac Info |
| K3 | **4s-ea-arith-3** (6 q) | Euclid and the way back up, a particular solution, Gauss, the set, a window, coprime solutions with k ≡ 0 or 2 [3]; fills Bac M Bézout and Bac Info |

Each pilot goes through `npm run new-exercise -- <id> --subject arithmetic` and `npm run check:exercise` to «Ready», play test included (`checkBoards(raw, solutions, ['k_ok', 'k_w1', 'k_w2'], { namedSlips: true })`).

## (f) The exercises unlocked

**K1 (11):** 1s-num1-1, 1s-num1-2, 1s-num1-3, 2s-t1-ch03-3, 2s-t1-ch04-2, 2s-t1-ch04-3, 3s-discret-ari-1, 3s-discret-ari-2, 3s-discret-prm-4, 3s-discret-prm-5, 3s-discret-num-2.

**K2 (5):** 2s-t1-ch04-1 (its «arbre de choix» on the remainders of a² and b² is a two-letter table), 4s-ea-arith-1, 4s-ea-arith-2, 4s-ea-arith-5, 4s-ea-bac-m-2023c-4.

**K3 (5):** 3s-discret-ari-3, 4s-ea-arith-3, 4s-ea-arith-4, 4s-ea-bac-m-2024p-4, 4s-ea-bac-si-2025p-2.

Map edits the build will make (with a note «Pack K» on each row):
- 1s-num1-2 1d «7/40 est décimal» is judged by `engine.arith` (a denominator of only 2s and 5s), so its `need:tpl.numbers` goes;
- 3s-discret-num-2 5 «trouver la base»: the equation 4(2a + 3) = a² + 2a + 5 with a ≥ 6 is an `int_lines` ⟺ chain in the letter a, so its `need:tpl.polynomial` goes;
- 4s-ea-arith-4 3 (the parcel story, `extend`): N ≡ 3 [11] and N ≡ 7 [8] read from the story is a pick, the rest is K3.

**Playable except one question «Bientôt» (1):** 3s-discret-prm-6 2a, «xˢ − 1 = (x − 1)(xˢ⁻¹ + … + x + 1)»: a sum of s terms written with «…» is not a line the board reads. It can be a «vrai ou faux» pick.

**Not by pack K (2):** 3s-discret-log-1 (logic: pack N); 1s-sys-2 (its 3a is K1, but 6b, two letters under x + y = 9, and 3b stay open).

**The slots** (each reaches 2 or more except numération): 1s activités numériques I (num1-1, -2, -3); 2s-sc arithmétique (ch04-1, -2, -3); 2s-sc notion de polynômes (already 2; ch03-3 makes 3); 3s-m divisibilité and 3s-si arithmétique (ari-1, -2, -3); 3s-m nombres premiers (prm-4, -5, and prm-6 with one «Bientôt»); 3s-si systèmes de numération (num-2: **the other AI should write a second**); 4s-m divisibilité (arith-1, -2, -5, bac-m-2023c-4); 4s-m identité de Bézout (arith-3, -4, bac-m-2024p-4); 4s-si arithmétique (arith-1, -2, -3, -4, bac-si-2025p-2). Still empty after K: 3s-si logique (pack N).

**The Bac Maths papers' arithmetic exercises** not in the bank yet (notes in `docs/bac/maths/`), for the other AI after K2 and K3:

| Paper | What it asks | Needs beyond pack K |
|---|---|---|
| 2018 principale ex. 4 | 2²ᵐ + 3²ⁿ = q²: parity, modulo 8 and 16, PGCD | — |
| 2019 principale ex. 3 | 29x − 13y = 6, Fermat, x¹⁹ ≡ −2 [29], a system modulo 29 and 13 | — |
| 2019 contrôle ex. 4 | the integer points of a line of space through 7x − 13y = 1 | pack I lines (built) |
| 2020 principale ex. 3 | aₙ = 2 × 5ⁿ + 7 modulo 8 and 1000, the last three digits, a PGCD | — |
| 2020 contrôle ex. 3 | cubes modulo 7, x³ + y³ modulo 7, the set E₉₉₉₀ | — |
| 2021 principale ex. 2 | x² ≡ 2x − 1 [100], the last two digits of 2021²⁰²¹, the set E | — |
| 2021 contrôle ex. 1 | squares and cubes modulo 6, a³ ≡ a, a system in ℤ² | the paper's correction has a slip (noted there) |
| 2022 principale ex. 3 | 19u + 11v = 1, x² ≡ x [209] | — |
| 2022 contrôle ex. 3 | x³ ≡ 1 [p] with p ≡ 2 [3], then p = 43 | a letter p: lines checked on several primes |
| 2023 principale ex. 3 | (a² + a − 1)x − (a + 2)y = 1 with a parameter a | a letter a: lines checked on several a |
| 2025 principale ex. 3 | 5u − 29v = 16, a system, cubes modulo 5 and 29, x³ ≡ 3 [145] | — |
| 2025 contrôle ex. 4 | 5u − 3v = 1, squares modulo 3, a parabola with no integer point | — |
| 2026 principale ex. 3 | Uₙ₊₁ = 3Uₙ² − 1 modulo 10, sums and products, 2ⁿ modulo 5, 2x − 5y = 1 | `line.sequence` (built) with ≡ |
| 2026 contrôle ex. 3 | 13x − 9y = 4, the PGCD of the solutions by k modulo 4 | — |

## (g) Questions for you

**Answered 2026-12-17 (owner «OK, A and defaults»):** version A «Tableau et échelle», and every default below.

Each one has a default. «OK» keeps them all.

1. **The screen.** Version A «Tableau et échelle», B «Horloge des restes» or C «Réseau de points»? *Default: A.* (C's picture of the solutions could come later, after a right solution set.)
2. **How a congruence is typed.** «a ≡ b [n]» with two keys, ≡ and [ ]; a student who types «(mod n)» is read the same way. *Default: yes.*
3. **No ≡ before the Bac.** In 1ère, 2ème and 3ème (Maths and Info), remainders are said in words and the cases are «n = 3k + r», as in the programme and the devoirs; the ≡ key is not on the pad. *Default: yes.*
4. **PGCD and PPCM.** The pad shows the class's notation: «a ∧ b» and «a ∨ b» in 3ème; «PGCD(a, b)» and «PPCM(a, b)» in 1ère, 2ème and the Bac. Both are read everywhere. *Default: yes.*
5. **Keys.** Only where a step needs them: ≡, [ ], | and ∤ (divise), ∧, ∨, PGCD( ), PPCM( ), ℤ, a «k ∈ ℤ» chip, { } for sets, the subscript of a base and A to F (3ème Info). *Default: yes.*
6. **«Pour tout n».** A line in n is right when it holds for n = 0 to 60; a line in x modulo n when it holds for every residue. The reason (récurrence, Gauss, Fermat) is a card. *Default: yes.*
7. **Proofs by récurrence** (3ème divisibility, one Bac alternative): three steps (the start as a value line, the heredity identity as a line in n, the conclusion as a claim checked by the engine); «Supposons P(n) vraie» is a card. *Default: in scope.* The other choice is «Bientôt» for these 2 questions.
8. **Solution sets.** «{(7 + 8k ; 11 + 13k), k ∈ ℤ}» is judged as a set: any letter, any base point, k or −k. «Réciproquement» stays a step of its own. *Default: yes.*
9. **Reason cards.** The 24 arithmetic cards exist (Bac level). In 2ème and 3ème we use those whose words fit (Gauss, parité, test de primalité, diviseur d'une combinaison), and write no new card. *Default: yes.*
10. **«Poser la division» (1ère) and bases (3ème Info)** use the same ladder as Euclid, not a drawn division. *Default: yes.*
11. **Order of the slices:** K1, then K2, then K3. *Default: yes.*

The new slips and every derja sentence are `reviewed: false` until the teacher reads them.

## (h) Build notes (2026-12-17)

Built, not committed. Every piece is `reviewed: false`.

- **Engine** `src/engine/arith.ts` (BigInt): division, Euclid's ladder, PGCD/PPCM, Bézout, primes, factorisation, divisors, powers mod n and their cycle, inverse mod n, linear congruences, CRT, ax + by = c, bases and long division (engine only), and a reader of whole-number expressions (letters, PGCD( ; ), PPCM( ; ), a ∧ b, a ∨ b). Huge powers are compared modulo three primes. Tests `src/engine/arith.test.ts`.
- **One template, not three.** `ar_lines` (`src/method/templatesArith.ts`) carries the three map ids `tpl.integers_basic`, `tpl.residues`, `tpl.euclid_bezout`: each step names its operation (division, euclid, gcd, lcm, factor, divisors, common_divisors, fraction, value, bezout, identity, residue, residues, divides, solutions, couples, table) and the engine computes the target; a wrong claim in the content throws when the graph is built. Judge `src/method/arithLine.ts` (`ExprSpec.arith`, one branch in `exprLine.ts`), drawing `src/method/arithLatex.ts` (one branch in `lineChain.ts` `lineLatex`). Tests `arithLine.test.ts`, `packK.test.ts`.
- **Slips:** 11 in `src/content/methodMutations.arith.misconceptions.json` (`mut.ar_*`), 6 named by the judge itself, the others by the template.
- **Pad:** `keys.ts` `arithRows`: ≡ [ ] only where a step is a congruence (so never in the 3ème pilot), ∣, PGCD/PPCM, { } ;, ∈ ℤ, «ou». New editor keys `pgcd`, `ppcm` and the symbol ∣.
- **ArithBoards** (`src/components/arith/`), version A: `residues` (a board step: he fills the table from a pad of residues, «Vérifier» marks the wrong cells, then the table is sent as his line `residues(x^(2);5)=0;1;4;4;1`), `ladder` (Euclid row by row, the PGCD ringed, «Remonter»), `cycle` (the residues of a^k mod n, the period bracketed). Events named `cell_set`, `checked`, `submitted`, `row_revealed`, `ladder_back` (DATA.md). Demo entries in the analysis demo screen. Test `ArithBoards.test.tsx`.
- **Shared files touched (one branch each):** `exprLine.ts`, `lineChain.ts`, `frame.ts` (a right row on the way counts in a similar question), `graph.ts` (`StepNotation.arith`, `arithBoard`), `keys.ts`, `editor.ts`, `MathEditor.tsx`, `StepCard.tsx` (the ArithBoards board step), `latexSubset.ts` (∧ ∨ ∣ ∤ symbols), `library.ts`, `named.ts`, the registry files, i18n keys `arith.*` and `worksheet.key.divides/pgcd/ppcm`, `skillMap.json` (4 skills), `tools/exercise/new.ts` (subject `arithmetic` now buildable).
- **Changed from the defaults:**
  - (4) «a ∨ b» is read everywhere, but the pad has no ∨ key: on the pad ∨ is «ou». 3ème types PPCM( ; ) for the PPCM; the 3ème PGCD key is ∧.
  - (5) no ∤ key, no base subscript and no A to F keys (bases are not built).
  - (7) **récurrence not built**: its questions stay «need».
  - (10) bases and «poser la division» not built as lines (the engine has `toBase`, `fromBase`, `longDivision`).
  - The residue-table line is drawn on one line («x = 0 ; 1 ; … → x² ≡ 0 ; 1 ; … [5]»), because the app's math renderer has no table.
  - Reason cards: no new card; a reason (Gauss, Fermat, «d divise 3») is a pick card.
- **Pilot** `3s-discret-ari-1` (3ème Maths, divisibilité): 6 questions on the board (division, Euclid, PPCM, fraction, divisors, n² mod 6), stage 4 «Ready» (see the notes `pack-k/ari1/` for the generator).
- **Maps:** 6 `have:` ids in `B1_CAPABILITIES.md`; 118 arithmetic rows flipped to ok in `docs/content/b1/*.json` (note «Pack K»; 36 of them by judgement: the reasoning is a pick, the value a line), 32 rows keep their `need:` with the reason in the note (primality, bases, criteria and digits, récurrence, parity and Gauss arguments). `gaps.py --write`: ok 2270 → 2306, buildable 146 → 155 (with the other packs' work in progress at the same time).

## (i) What the other AI can build now

Fully «ok» in the gap map (every question):

| Index id | Chapter slots | Source |
|---|---|---|
| 4s-ea-arith-1 | 4s-si.arithmetique, 4s-m.divisibilite | docs/exercises/4s/4s-espace-arithmetique/ARITHMETIQUE.md#exercice-1 |
| 4s-ea-arith-2 | 4s-si.arithmetique, 4s-m.divisibilite | docs/exercises/4s/4s-espace-arithmetique/ARITHMETIQUE.md#exercice-2 |
| 4s-ea-arith-3 | 4s-si.arithmetique, 4s-m.identite-de-bezout | docs/exercises/4s/4s-espace-arithmetique/ARITHMETIQUE.md#exercice-3 |
| 4s-ea-arith-5 | 4s-m.divisibilite | docs/exercises/4s/4s-espace-arithmetique/ARITHMETIQUE.md#exercice-5 |
| 4s-ea-bac-m-2023c-4 | 4s-m.divisibilite | docs/exercises/4s/4s-espace-arithmetique/BAC_ESPACE_ARITHMETIQUE.md#exercice-b2 |
| 4s-ea-bac-m-2024p-4 | 4s-m.identite-de-bezout | docs/exercises/4s/4s-espace-arithmetique/BAC_ESPACE_ARITHMETIQUE.md#exercice-b3 |
| 4s-ea-bac-si-2025p-2 | 4s-si.arithmetique | docs/exercises/4s/4s-espace-arithmetique/BAC_ESPACE_ARITHMETIQUE.md#exercice-b8 |
| 2s-t1-ch03-3 | 2s-sc.notion-de-polynomes (its one arithmetic question: n + 1 divides 4) | docs/exercises/2sc/T1_CH03_POLYNOMES.md#exercice-3 |

Not yet (a question still waits): 4s-ea-arith-4 (a word problem «extend»), 3s-discret-ari-2 (récurrence), 3s-discret-ari-3 (d ∣ d′ and d′ ∣ d), 3s-discret-prm-4/5/6 (primality, parity, Gauss), 3s-discret-num-2 (bases), 2s-t1-ch04-1/2/3 and 1s-num1-1/2/3 (criteria, unknown digits, decimal expansion, parity). The 3ème and 2ème slots stay thin until primality and criteria are built.

## (j) What the other AI must know about these pieces (for its batch prompt)

- **The template.** `ar_lines`, args `{cards, steps}`. `cards` in route order among `idea`, `step1` … `step6`, `conclude`; `idea` and `conclude` are picks; each step names its card and its kind. Read the header of `src/method/templatesArith.ts`: every kind and its arguments. The node of card `stepN` is `ar_stepN` (for `\his{ar_step1}` in a skeleton). The engine computes every answer; the content gives only the operation (`{kind: 'division', a: 2024, b: 17}`), never the result, except `identity.goal` (the form the line ends on, checked).
- **Letters.** `letters: [{name: 'q'}, {name: 'n', is: '6q+5'}]` (n computed from q); a case is `{name: 'n', residue: 2, modulus: 5}`; `integers: true` for k ∈ ℤ. A line in a letter is checked on n = 0 to 60 (or every residue class).
- **His lines.** `2024 = 17*119 + 1`; Euclid one row a line `1386 = 588*2 + 210`; `1386 ∧ 588 = 42` or `PGCD(1386;588) = 42`; `PPCM(1386;588) = (1386*588)/(42) = 19404`; `(588)/(1386) = (14)/(33)`; `D(42) = {1;2;3;6;7;14;21;42}`; `2^(2026) ≡ 2 [7]` (also `(mod 7)`); `7 ∣ 2^(3n+2) + 3`; `S = {(3+12k;4+17k), k∈ℤ}`; `x ≡ 1 [3] ou x ≡ 2 [3]`. Notation by class: 3ème `gcd` steps with `infix: true` (the pad has ∧), no ≡ before the Bac (only Bac steps `residue`, `residues`, `table` bring the ≡ key).
- **A system or an inverse** as `residues {letter, modulus, zero}`: x ≡ 2 [3] and x ≡ 3 [5] is `zero: '10(x-2)+6(x-3)'` modulo 15; 7x ≡ 1 [11] is `zero: '7x-1'`.
- **The residue table** step `{kind: 'table', expr: 'x^(2)', modulus: 5}` (n ≤ 12) puts ArithBoards in place of the pad; help pictures `{"component": "ArithBoards", "props": {"board": "ladder", "a": 75, "b": 27}}`, `{"board": "residues", "expr": "x^(2)", "modulus": 4}`, `{"board": "cycle", "base": 3, "modulus": 5, "count": 5}`; every number on a board is computed from these props.
- **Slips.** Use `mut.ar_*` as they are; the exercise's own ones go in its misconceptions file. A title or a `why` holds no number but «1».
- **Pick card ids** `k_ok`, `k_w1`, `k_w2`, for `checkBoards(raw, solutions, ['k_ok', 'k_w1', 'k_w2'], { namedSlips: true })`.
- **Reasons** (Gauss, Fermat, «d divise 3», «PGCD ∈ {1 ; 5}» from d ∣ 5) are pick cards, never reason cards; the value they lead to is a line.
- **Words.** Route lines and card headers hold no digit (the loader refuses them); say «le diviseur», «le PGCD» there.
- **Not available:** récurrence, primality tests, divisibility criteria and unknown digits, bases (and hex digits), decimal expansion, the ∤ key, a residue clock, the integer lattice. A question that needs one stays a pick or waits.
