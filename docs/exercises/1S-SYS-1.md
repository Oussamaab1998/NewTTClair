# 1s-sys-1

- Chapter: `1s.systemes` (Systèmes de deux équations à deux inconnues, year 1s)
- Subject: analysis (the template `sys_solve` has domain analysis; there is no «algebra» subject yet)
- Source: our own exercise, `docs/exercises/1s/CH15_SYSTEMES.md#exercice-1` (values checked by `docs/exercises/1s/check_ch15.py`)
- Pilot of pack B2.1 (`line.system`, `docs/content/PACK_B2_PLAN.md`)
- Model in the app: `1s-num2-3` (1ère, G0 pilot) for the shape; `bac2022p-sc-ex4` B5a for a `curve_draw` question
- Question ids: prefix `s1` (`s1Q1` … `s1Q5b`)
- Stage: 4, «Ready» for this exercise (registered, play test 20, tutor notes); the app-wide lexicon test fails on another exercise (bac2023p-st-ex4), not on this one

## Stage 0: the plan

The owner said yes to pack B2 (2026-12-11, «yes start with defaults», mockup A, questions 1 to 10 with their defaults). This pilot needs nothing new beyond B2.1's `line.system`, which is built: **parallel batch: nothing new, defaults used.**

### The exercise, as printed

No common statement: the paper starts with «1.». Five parts, one per system:

1. Résoudre par substitution le système (Σ1) : 3x − y = 7 ; 5x + 2y = 8.
2. Résoudre par élimination le système (Σ2) : 4x + 3y = 1 ; 6x − 5y = 30.
3. On considère le système (Σ3) : x/2 + y/3 = 2 ; (x + 1)/3 − (y − 1)/2 = 0.
   a) Montrer que (Σ3) équivaut au système 3x + 2y = 12 ; 2x − 3y = −5.
   b) Résoudre (Σ3).
4. a) Montrer que le système (Σ4) : 2x − y = 3 ; −4x + 2y = 1 n'a pas de solution. Interpréter graphiquement ce résultat.
   b) Montrer que le système (Σ5) : x + 2y = 4 ; 3x + 6y = 12 a une infinité de solutions (on pourra comparer la seconde équation au triple de la première). Donner trois solutions et décrire l'ensemble des solutions à l'aide d'une droite.
5. Le plan est muni d'un repère (O, I, J). D1 : y = −x + 4, D2 : y = 0,5x + 1.
   a) Tracer D1 et D2, et lire les coordonnées de leur point d'intersection K.
   b) Écrire un système dont le couple des coordonnées de K est la solution. Le résoudre pour vérifier la lecture graphique.

### The numbers (engine)

Every claim is checked when the graph is built (`sys_solve` `expect`, `src/engine/linearSystem.ts`, exact fractions) and by `check_ch15.py`:

| Question | Engine | Result |
|---|---|---|
| 1 | `systemSolution(3x−y=7, 5x+2y=8)` | unique (2 ; −1) |
| 2 | `systemSolution(4x+3y=1, 6x−5y=30)` | unique (5/2 ; −3) |
| 3a | rank of (Σ3) = rank of the printed system = rank of both together = 2 | equivalent |
| 3b | `systemSolution(3x+2y=12, 2x−3y=−5)` | unique (2 ; 3) |
| 4a | rank 1, augmented rank 2 | none; 2 × (1) + (2) gives 0 = 7 |
| 4b | rank 1 = augmented rank 1 | infinite; S = {(x ; −x/2 + 2), x ∈ ℝ} |
| 5a | `curve_draw`: D1 through (0 ; 4) slope −1, D2 through (0 ; 1) slope 1/2, K = (2 ; 2) on both | K(2 ; 2) |
| 5b | `systemSolution(y=−x+4, y=0,5x+1)` | unique (2 ; 2) |

The official correction (`CH15_SYSTEMES.md`) writes (2, −1), (2.5, −3), (2, 3), ∅, (x, −0.5x + 2), K(2, 2): all agree with the engine. The app writes couples with «;» (B2 default 8).

Probed on the board before writing (`sys1/c1.json` in the notes folder): every line of the correction is a step on the way (`support`), the set line credits, `y = −3x + 7` and `12x + 9y = 1` are named slips, `S = {(−1 ; 2)}` is the swapped couple; in 3a a printed equation copied first is `skipped`, after work it finishes.

### Questions, cards and what he does

| Id | Template | Cards (plan) | He does |
|---|---|---|---|
| s1Q1 | `sys_solve` | method (pick: which letter to isolate) → solve (lines) → conclude (pick: the check of the couple) | y = 3x − 7, 5x + 2(3x − 7) = 8, …, S = {(2 ; −1)} |
| s1Q2 | `sys_solve` | method (pick: the multipliers that remove x) → solve → conclude (check) | 12x + 9y = 3, −12x + 10y = −60, 19y = −57, …, S = {(2,5 ; −3)} |
| s1Q3a | `sys_solve` `equivalentTo` | method (pick: multiply by 6) → solve → conclude (pick: why it is equivalent: 6 ≠ 0) | 6(x/2 + y/3) = 12, 3x + 2y = 12, 2(x + 1) − 3(y − 1) = 0, 2x − 3y = −5 |
| s1Q3b | `sys_solve` (the equivalent system) | method (pick) → solve → conclude (pick: the check in (Σ3) itself) | 9x + 6y = 36, 4x − 6y = −10, 13x = 26, …, S = {(2 ; 3)} |
| s1Q4a | `sys_solve` expect none | method (pick: 2 × (1) + (2)) → solve → conclude (pick: two parallel distinct lines) | 4x − 2y = 6, 0 = 7, S = ∅ |
| s1Q4b | `sys_solve` expect infinite | method (pick: (2) = 3 × (1)) → solve → conclude (pick: the same line) | (0 ; 2), (2 ; 1), (4 ; 0), S = {(x ; −0,5x + 2), x ∈ ℝ} |
| s1Q5a | `curve_draw` | look (pick: slope and ordonnée à l'origine of D1) → place1 (D1 and D2 on the grid) → place2 (K) → conclude (pick: K(2 ; 2)) | taps two points of each line, then K |
| s1Q5b | `sys_solve` | method (pick: y is isolated, so −x + 4 = 0,5x + 1) → solve → conclude (pick: the reading is confirmed) | −x + 4 = 0,5x + 1, 3 = 1,5x, x = 2, …, S = {(2 ; 2)} |

Nothing is «Bientôt»: every question plays on the board. What the board cannot check: «Donner trois solutions» (4b) — any couple of the line is a step on the way, but three are not required before the family line finishes; the skeleton of the copy shows three. The brace «{» of a system is never written (B2 default 8).

### Clear for a medium student

- The system is always on screen: each part's `intro` prints its system as a `math` line (rule 1), and `sys_solve`'s node label pins it on the step.
- The fact that decides, first: 1 «a coefficient −1 lets you isolate y with no fraction»; 2 «opposite coefficients disappear when you add»; 3a «multiplying by a non-zero number keeps the solutions»; 4a «0 = 7 is false whatever x and y»; 4b «the second equation is 3 × the first»; 5 «a point on both lines satisfies both equations».
- The picture: two lines on a grid (`GridPlacer`/`FunctionPlot` read-only) at level 1 Dessin; crossing (Q1–3, 5), parallel (4a), on top of each other (4b). Examples use their own systems (other numbers, other solutions).
- One hard thing per step: the method is chosen on a card, the lines are written one equation at a time, the check is a card.

### Skills and slips

Skills: `linear-systems` (B2.1), `distributivity`, `fractions-operations` (3a), `writing-interpretation` (4a, 4b, 5a), `writing-conclusion`.
Line slips from the shared library: `mut.sys_sign_moved`, `mut.sys_rhs_not_multiplied`, `mut.sys_combination_sign`, `mut.sys_couple_swapped`. Card slips are the exercise's own (`s1_*`, in `1s-sys-1.misconceptions.json`).

### The owner's answer

2026-12-11: yes to pack B2 with all defaults (recorded in `PACK_B2_PLAN.md` (e)). Parallel batch: nothing new, defaults used.

## Séries and devoirs read before writing (2026-12-11)

Read online, nothing saved, no text copied (a research pass; devoir.tn stopped resolving partway, so two more of its PDFs, a course and a 2010-11 synthèse, were not opened):

1. devoir.tn, «Banque d'exercices, 1ère, Équations et problèmes» (no year): sets of systems «dans IR×IR», one «par deux méthodes»; two lines built in one repère, their intersection «déterminé graphiquement» then found again by the calcul; seven word problems.
2. devoir.tn, «Fiche professeur 1ère, Systèmes d'équations du premier degré à deux inconnues»: the order of the course (one equation in two letters → a line → the graphic method → substitution → addition / élimination); the couple written ( ; ).
3. devoir.tn, Devoir de synthèse n°3, 1ère, 2011-2012: «Résoudre le système», then a change of variable in 1/(a − 1), 1/(b − 3).
4. devoir.tn, Devoir de synthèse n°3, 1ère, 2012-2013: «dans IR² par le graphique et le calcul», then «En déduire» systems in a², |b|.
5. devoir.tn, Devoir de synthèse n°3, 1ère, 2014-2015: a QCM on the couple of a system; the line of the solutions of one equation drawn in a repère, a second line, «En déduire une résolution graphique».
6. devoir.tn, Devoir de synthèse n°1, 1ère, 2009-2010: vrai/faux «le couple … est solution»; «Résoudre dans IR²» then the version in |x|, |y|.
7. sigmaths.net, 1ère, chapter «Système de deux équations» (55 online exercises, 12 pages sampled): «Résoudre graphiquement puis vérifier par le calcul», «par la méthode d'élimination», word problems, two drawn lines matched to their equations, changes of variable 1/(1 − x), (y − 1)², |y|.
8. tadris.tn: nothing on systems found.

What this exercise takes from them: a method imposed per question (substitution, élimination), the graphic chain «tracer, lire K, vérifier par le calcul» (5a, 5b), «Résoudre» with the solution set written S = {( ; )}. What it does not cover and the sheets often ask: the change of variable (1/(a − 1), |x|, x²) and word problems; they are in exercises 2 and 3 of the chapter. «Pas de solution» and «une infinité» were not seen in the sheets read; they are in the official programme and in the chapter's exercise 1 as written. Couples are written with «,» in most devoirs and «;» in teacher sheets: the app writes «;» (B2 default 8) and the board also accepts «,».

## Decisions

- Each system is printed on one line, «3x − y = 7 et 5x + 2y = 8» (`\quad \text{et} \quad`): the app's math renderer has no `\begin{cases}`.
- Couples are written «(2 ; −1)»; the board also accepts «,» (B2 default 8).
- 5a has no similar question, as every other `curve_draw` question (bac2022p-sc-ex4 B5a, bac2025p-si-ex4 5a): a drawing is not reviewed in a similar.
- 4b: «Donner trois solutions» is not enforced; any couple of the line is a step on the way and the family line finishes.
- Help pictures are read-only `GridPlacer` figures (two lines, one crossing point), on our own numbers.
- Two shared fixes found by this pilot (pack B2.1 files): «show me» of a family gives the set line that finishes (`systemLine.ts`); a right working line of a system in a similar question counts, with no step (`frame.ts` `reviewLine`), instead of «other».

## Tutor notes

In `src/ai/packs/notes.ts` (`TUTOR_NOTES['1s-sys-1']`), one per question, each naming its `GridPlacer` picture (5a: the step itself).

## Open questions

1. Couples with «;» or «,»: the devoirs read mostly use «,». Default: keep «;» in what we print, accept both.
2. Systems printed on one line with «et» instead of the brace. Default: keep it until the renderer has a multi-line brace.
3. 4b «trois solutions» not required by the board. Default: keep it (the copy's skeleton shows three).
4. A right working line in a similar question shows «Cette ligne compte» with no step name. Default: keep it.
5. No similar question for the drawing 5a. Default: keep it, as the other drawings.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
