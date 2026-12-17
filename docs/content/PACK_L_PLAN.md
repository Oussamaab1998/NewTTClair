# Pack L, statistics: plan for the owner (D128)

Written 2026-12-17 by the pack-L side session of the coordinator. The mockup of the new screen is `docs/content/mockups/stats-distribution-mockups.html` (open it in a browser: panels A1 to A3 can be tapped). The owner approved the plan and version A on 2026-12-17; the build notes are at the end.

Sources:
- the maps `docs/content/b1/*.json`, read live on 2026-12-17: every row that lists `engine.stats`, `tpl.stats_one`, `tpl.stats_two` or `comp.StatsDistribution` (122 rows in 14 exercises), and `GAPS.json` (`uses`, `order`);
- `src/content/curriculumMap.json` (the 9 statistics slots) and `docs/exercises/index/*.json` (which exercise fills which slot);
- the exercise files `docs/exercises/1s/CH16_EXPLOITATION_INFORMATION.md`, `2sc/T2_CH10_STATISTIQUES.md`, `3se/T2_CH09_STATISTIQUES.md`, `4s/4s-probabilites-statistiques/STATISTIQUES.md` and `BAC_STATISTIQUES_PROBABILITES.md`, and their `check_*.py` scripts (every value there is already computed in exact fractions);
- the séries and devoirs noted in `docs/content/sources/*.md` (§ STA), and 8 public pages read on 2026-12-17 for how copies write these lines (below). Nothing was copied.

Pages read online (2026-12-17): devoir.tn: 1ère devoir de synthèse n°2 corrigé (2017-18); 2ème Sciences série «Statistiques» and a 2ème Sc. exp. cours with worked examples (2015-16); 4ème Sc. exp. cours (2013-14, Sfax) and série n°19 (Monastir 2010-11); the Bac Sc. exp. 2022 contrôle correction. sigmaths.net: the 4ème cours «Série statistique double» with solutions; its 3ème index (no statistics chapter). No 3ème statistics devoir with a correction was found online; for 3ème we keep the devoirs already listed in `docs/content/sources/3s-se.md` and `3s-st.md`.

## In short

- **14 exercises** have a question that needs a statistics piece: 122 of their 129 questions need one; 1ère 2, 2ème 3, 3ème 4, Bac 5. All are in the bank, `reviewed: false`.
- **The 9 statistics slots are empty today and only pack L can fill them**: 1ère exploitation de l'information; 2ème statistiques; 3ème M, SE, ST statistiques; Bac M, SE, ST, SI statistiques. With pack L, **7 slots reach 2 or more and the two «faded» ones (3ème M, Bac M, one exercise asked) reach 1**: 22 places.
- **Pack L makes 12 exercises fully playable** and 2 more playable except one question «Bientôt» (listed in (f)).
- **Size: about 10 points** in two slices (the map said 8.5; the line reader for x̄, V(x), cov, r and the picture modes are added here).
- **The new screen, StatsDistribution**, is drawn with react-native-svg like GeometryCanvas: no chart library. The student draws by taps (version A of the mockup); the engine judges the drawing.

## (a) What the student writes, picks and draws

Counts are questions (rows of the maps) of the 14 exercises, 129 in all.

| What he does | Questions | Exercises | Example |
|---|---|---|---|
| **One series: counts, frequencies, cumulative counts** (a table row), percentages, a pie angle | 18 | 5 | 2s-stat-1 2a: ECC 3 ; 9 ; 18 ; 29 ; 36 ; 41 ; 44 ; 45 |
| **One series: position** (mode, classe modale, median, Q1, Q3 by ranks or by interpolation in a class) | 8 | 4 | 2s-stat-2 3c: m = 20 + 10 × (40 − 24)/(56 − 24) = 25 |
| **One series: mean, variance, écart-type** (also by class centres; an affine change y = x + 1) | 13 | 7 | 2s-stat-1 3b: V = (1/45)Σnᵢxᵢ² − 3² = 26/9, σ ≈ 1,70 |
| **Two series: G, G₁, G₂, the marginals of a two-way table** | 12 | 5 | 4s-ps-stat-1 2: G(3,5 ; 58/3) |
| **Two series: covariance, r, its interpretation** | 6 | 4 | 4s-ps-stat-1 3a: r ≈ 0,997 |
| **A fitted line**: least squares y = ax + b (rounded), Mayer (G₁G₂), a line through G with a given slope, G on the line, residuals | 15 | 9 | 4s-ps-stat-1 4: D : y = 3,03x + 8,73 |
| **An estimate** with the fitted line (the rank of a year), and its inverse (already `ok` with `fn_equiv`) | 19 | 9 | 4s-ps-stat-1 5a: 3,03 × 8 + 8,73 = 32,97 |
| **A drawing**: bars, histogram (unequal class), box plot (one or two), cumulative polygon, a chronological series, the cloud with G and D | 18 | 12 | 2s-stat-1 2d: the box from Q1 = 2 to Q3 = 4, Me = 3 |
| Interpretations (mean vs median, which fit is better, «le modèle ne convient plus»), the exponential fit, percentages, the uniform law | 20 | 10 | mostly `ok` already (picks, `fn_rewrite`, `tpl.numbers`, pack M); they need the values above on the board first |

**How copies write these lines** (from the pages above): x̄, ȳ (X̄, Ȳ in 4ème); V(x) or V(X), never σ²; σ(x), σx or σ_X written as √V(X); cov(x, y) or Cov(X, Y); r (never ρ); G(x̄ ; ȳ), sometimes with a comma; G₁, G₂, (G₁G₂); «D : y = ax + b», and in the Bac the paper's own letters (P = 51,38 I + 911,8); decimal comma; «≈»; «à 10⁻² près», «arrondi au centième»; «×». Mean as Σnᵢxᵢ/N with the products written out, then the fraction, then ≈. Variance always by (1/N)Σnᵢxᵢ² − x̄². a = cov/V(x), b = ȳ − a x̄. On Bac copies r and the line are written straight from the calculator, with no working. Median and quartiles of a class series: by interpolation written as a proportion, or read on the polygon.

## (b) How the engine checks it

**Every number comes from `src/engine/stats.ts`, in exact fractions** (the series are short: at most about 12 values or 6 classes, so exact sums never overflow). σ and r are exact reals (√ of a fraction) for `line.exact_real`; ln y for a change z = ln y is computed, or the content gives the paper's rounded z table, which the loader checks against ln y to its decimals (as `check_statistiques.py` does).

**When the exercise loads**, the engine computes every target from the content's table (values and counts, classes and counts, or the pairs (xᵢ ; yᵢ)), checks every claim card and every value printed in the wording, and refuses to load if one disagrees. A value written in the content is never trusted.

**Rounding rules.**
- Inside the lines, values stay exact (fractions, √). A decimal is right when it is the exact value (2,7, 3,5) or a «≈» line rounded as the step asks.
- A rounded answer is a `line.rounded` card: `round: {places, by}` (nearest by default, half-up, as the check scripts do). The engine refuses at build a value too close to a rounding edge.
- The line asked «coefficients arrondis à 10⁻²» is final only with both coefficients rounded as asked; the exact form (y = 106/35 x + 131/15) is right on the way.
- **b computed from the rounded a** (ȳ − 3,03 × 3,5) is accepted too when it rounds to the same b; when it does not, he sees a named slip, not a wrong mark (question 3).
- **Estimates use the rounded line**, as the copy does (3,03 × 8 + 8,73 = 32,97, exact with the rounded coefficients). The exact line's value is also accepted with a note.
- Rounding too early (x̄ ≈ 2,68 then V from 2,68) is a named slip when it changes the final rounding.

**The median and the quartiles.** The engine knows the rules the classes use: the median by ranks ((N + 1)/2, or the mean of N/2 and N/2 + 1); Q1 and Q3 as «the smallest value whose cumulative count reaches 25 % (75 %)» (CNP, 2ème and 3ème); the rank rule E(N/4) + 1; and, for classes, linear interpolation (the same as reading the polygon). The content names its rule. **At load the engine computes all the rules; if they disagree, the wording must state the rule** («On rappelle que…», as our 2ème exercises do), or the exercise does not load.

| What he does | How it is checked | What stays a card |
|---|---|---|
| A sum or a mean «x̄ = (0×3 + 1×6 + … + 7×1)/45 = 135/45 = 3» | Each side is computed: the products must be the table's (any order), the quotient the engine's mean | — |
| V, σ «V = (1/45)(…) − 3² = 26/9», «σ = √(26/9) ≈ 1,70» | Exact, then `line.rounded`. Slips: −x̄ forgotten, x̄ not squared, σ = V | — |
| A table row (ECC, FCC, fréquences, centres) | One row typed in TableBuilder's row mode, each cell checked against the engine; the first wrong cell is named, never its value | — |
| Mode, étendue, median, Q1, Q3, IQR | The engine's value with the exercise's rule. Slips: rank N/2 for an odd N, a quartile from the wrong rank, the median of the values instead of the series | The modal class: a pick among the classes |
| Interpolation «m = 20 + 10 × (40 − 24)/(56 − 24)» | Each number is the class bound, width or cumulative count it must be; the value is the engine's | — |
| G «G(3,5 ; 58/3)», G₁, G₂, a marginal sum | The engine's means of the right points (the groups of the wording, sorted by x for Mayer) | — |
| cov, r «r ≈ 0,997» | Exact, then rounded as asked. The formula line r = cov/(σ(x)σ(y)) with its numbers is optional: a calculator value straight away is right (question 4) | «L'ajustement affine est justifié»: a card, its truth computed from |r| ≥ √3/2 |
| The line «D : y = 3,03x + 8,73» (or P = −5,5X + 92,2 in the paper's letters) | Judged as a line: the two coefficients, rounded as asked, against the engine's a = cov/V(x) and b = ȳ − a x̄. Slips: a = cov/V(y), b = ȳ + a x̄, the line of x in y | — |
| Mayer «(G₁G₂) : y = 28/9 x + 76/9», «G ∈ (G₁G₂)» | The line through the engine's G₁ and G₂; the check line «28/9 × 3,5 + 76/9 = 58/3» is a value line | — |
| An estimate «3,03 × 8 + 8,73 = 32,97» | The rank is the wording's (2026 → 8, from the table's first year); the value with the rounded line. Slip: the year put in place of the rank | «Environ 33 milliers de dinars»: the closing pick, as in the built bac exercises |
| A residual «eᵢ = yᵢ − (axᵢ + b)», their sum | Each residual computed; the sum's «= 0 because G₂ is on the line» is a claim card | The reason: a card |
| A drawing (bars, histogram, box, polygon, series, cloud, G, D) | StatsDistribution in task mode: each bar, mark or point against the engine's (half a graduation), a line by two taps within half a square of it. The cloud is a set: any order, no names | — |

Typed or picked, at a glance: **typed** = every number, sum, table cell, mean, V, σ, median, quartile, G, cov, r, a, b, the line, an estimate, a residual; **tapped** = every drawing; **picked** = the modal class, «justifié / pas justifié», which fit is better, mean or median, the reason a residual sum is 0, the closing sentence with the unit.

**Never checked:** a drawing he makes on paper only (version C stays a fallback), the words of a written interpretation (sentence cards on «Ma copie», D100), a pie chart's drawing (its angles are typed).

## (c) The pieces and their size

Sizes as in `MISSING_PIECES.md`: S = 1, M = 2.5, L = 5. Inside each slice: the engine, then the lines, then the templates, then the screen.

### L1 «Deux variables»: 6

1. **`engine.stats`, core (2):** `src/engine/stats.ts`. A series from values and counts, from classes (bounds and counts, centres) or from pairs; N, sums, mean, variance, σ (exact), mode, étendue; G, G₁ and G₂ of named groups, cov, r, the least-squares line of y in x (and of x in y), Mayer, a line through G with a given slope, an estimate at a rank, residuals; a two-way table with its marginals and conditional frequencies; a change z = ln y; the rank of a year. Tests in `stats.test.ts` against every value of the four `check_*.py` scripts.
2. **The statistics line reader (1):** `src/method/statsLine.ts`, through one dispatch line in `exprLine.ts` (as V2 and pack I did): x̄ ȳ z̄, V(x), σ(x) and σx, cov(x, y) and Cov(X, Y), r, Σ written out as its terms, G(… ; …), «D : y = …» in the step's letters (capital letters from `line.capital_letters`), «≈». Pad: a statistics row «x̄ ȳ V( σ( cov( r Σ ≈» plus the calculator, shown only on statistics steps.
3. **Template `st_two` (1.5) = `tpl.stats_two`:** up to 3 value steps (a mean point, cov, r, a, b, a residual, an estimate), a line step (least squares, Mayer, through G), then claim cards (G on the line, fit justified, which fit is better). Named slips `mut.st_*` (about 14, derja + French twin, `reviewed: false`): the mean without the counts, −x̄² forgotten, x̄ not squared, σ = V, the product x̄ȳ forgotten in cov, the root forgotten in r, a = cov/V(y), b = ȳ + a x̄, the year for the rank, Mayer groups not sorted, rounding too early, the lower bound for the class centre, the median rank, the quartile rank. Also the one-series value kinds (mean, V, σ) that 3ème needs.
4. **StatsDistribution, the cloud (1.5):** `src/components/stats/`: mode `scatter` (an axis may start at 1800, as the paper's annexe), the task «place the cloud» (unnamed points, any order), «place G», «draw D» by two taps; pictures G₁ and G₂ with different marks, the residuals, the line after a right step. The subject tag `statistics` in `EXERCISE_SUBJECTS` (picker colour, home domain).

Pilot: **4s-ps-stat-1** «Chiffre d'affaires» (11 questions: the cloud, G, r, the least-squares line, D drawn, an estimate, the year threshold, Mayer, G on (G₁G₂), the two estimates compared). It is the pilot `MISSING_PIECES.md` named.

### L2 «Une variable»: 4

1. **`engine.stats`, one series (1):** cumulative counts and frequencies (increasing, decreasing), median and quartiles by each rule and the check that they agree, interpolation in a class, histogram heights for unequal classes, the band [x̄ − kσ ; x̄ + kσ] and its count, an affine change of the values, index base 100, pie angles.
2. **Template `st_one` (1.5) = `tpl.stats_one`:** a table row step (TableBuilder's row, judged by the engine), position steps (median, quartiles, IQR, by ranks or by interpolation), the value kinds of L1, claim cards (unimodale, the mean moved and not the median). Its slips are in the list above.
3. **StatsDistribution, the one-series modes (1.5):** `bars`, `histogram`, `box` (one or two boxes on one axis), `cumulative` (the polygon, then its reading at 0.25, 0.5, 0.75), `series` (a chronological series, points joined); pictures P1 (the σ band) and P2 (the reading of the polygon).

Pilot: **2s-stat-1** «Livres empruntés» (13 questions: vocabulary, bars, mode and étendue, the cumulative table, the median, the quartiles, the box, the mean, V and σ, the band, the new mean and median).

### Order

1. **L1 first:** 7 of the 9 slots, the Bac (four sections) and 3ème, and its engine and reader serve L2.
2. **Then L2:** 1ère and 2ème.

| Slice | Size | Slots 0 → target | Places | Pilot | Exercises it makes playable |
|---|---|---|---|---|---|
| **L1 Deux variables** | 6 | 7 (5 to 2+, 2 faded to 1) | 17 | 4s-ps-stat-1 | 9 |
| **L2 Une variable** | 4 | 2 | 5 | 2s-stat-1 | 5 |
| **Pack L** | **10** | **9** | **22** | | **14** (12 whole, 2 but one question) |

## (d) StatsDistribution, and what it costs

Mockup: `docs/content/mockups/stats-distribution-mockups.html`.

**What the student sees.** The same pinned strip as GeometryCanvas and SolidViewer: the chart on squared paper with its axes, graduations and units as the paper gives them (an axis may start at 1800, «1 cm pour 2 milliers»). A tap opens it full size.

**How he draws: version A «Je tape sur la grille»** (recommended).
- Bars and histogram: a tap in a column sets that bar's top at the graduation tapped; a lower tap shortens it.
- Box plot: the five marks are chips (min, Q₁, Me, Q₃, max); the one to place is framed; a tap on the axis places it, and the box draws itself.
- Cumulative polygon, chronological series, cloud: a tap places a point at the nearest crossing (a second tap removes it); the cloud has no names and any order. G is a cross, G₁ and G₂ crosses with their names, points of two groups dots and squares: never colour alone.
- A line D: two taps; right when both are within half a square of D.
- «Vérifier» names the bar, the mark or the point that is wrong and the cell of the table to read again, never its value.

**Version B «Je tape les nombres, le dessin suit»:** a slot under each value; the bars grow as he types. Easy, but the drawing is then a copy of the table: he never chooses a height or a scale.

**Version C «Le dessin reste sur papier»:** he draws on paper, then picks which of three drawings looks like his (one right, two with a known slip). Cheapest; it cannot see any other mistake. It stays as the fallback for a drawing A cannot judge.

**After «Vérifier»** (pictures, read-only, also in the help levels and «Explique autrement», always on a model series there): the σ band over the bars (P1), the dashed reading of the polygon at 0.25, 0.5, 0.75 (P2), G₁, G₂ and the residuals (P3).

**What it never does:** show a value the question asks (no bar heights, no quartiles, no G before he has found them), or draw the line D before his line is right.

**What it costs.**
- No new dependency: react-native-svg. About 700 lines in six modes; a few kB in the bundle.
- A chart has at most 40 squares across (the grid's `MAX_SQUARES`), 12 bars or 12 points: under 120 SVG elements. A tap redraws only the strip, never the feed; there is no dragging, so no per-frame work; events are logged once per tap and once per «Vérifier».
- To measure on the cheap Android phone once built: the time of one tap's redraw (target under 16 ms).
- PointPlacer (pack G0) stays for named points in a repère; statistics needs unnamed sets of up to 12 points, an offset axis, G as its own mark and D by two taps, which is why the cloud is a mode of StatsDistribution and not PointPlacer.

## (e) The pilots

| Slice | Pilot | Why |
|---|---|---|
| L1 | **4s-ps-stat-1** (11 q) | the cloud, G, r, least squares, D drawn, an estimate and its threshold, Mayer, G on (G₁G₂): every two-variable kind but the two-way table; fills Bac SE, ST, SI |
| L2 | **2s-stat-1** (13 q) | bars, the cumulative table, the median and quartiles by rule, the box, V and σ, the σ band, a change of the series: every one-variable kind but classes; fills 2ème |

Each pilot goes through `npm run new-exercise` and `npm run check:exercise` to «Ready», play test included (`checkBoards(raw, solutions, ['k_ok', 'k_w1', 'k_w2'], { namedSlips: true })`). The subject is `statistics` (question 9).

## (f) The exercises unlocked

**L1 (9):** 4s-ps-stat-1, 4s-ps-bac-si-2026c-3, 4s-ps-bac-st-2025c-1 (its 4a to 4c are `ok` already), 3s-discret-sta-1, 3s-discret-sta-2, 3s-discret-sta-2b, 3s-discret-sta-3; and, but one question «Bientôt»:
- 4s-ps-stat-2 B3: «y = k e^(0,41x)» needs `fn_rewrite` then k ≈ 2,41 as a second board step (`extend` today, pack A leftover);
- 4s-ps-bac-se-2026c-1 II.2: the same rewrite in the capital letters X and Y (`fn_rewrite` has no letter but x yet).

**L2 (5):** 1s-info-1, 1s-info-2, 2s-stat-1, 2s-stat-2, 2s-stat-3.

**Map rows to change with the build:** the 8 rows that still say `need:comp.PointPlacer` for a cloud or a line (3s-discret-sta-1 1, sta-2 B1.i, sta-2b 1.i, sta-3 1a, 4s-ps-stat-1 1, 2, 4.ii, 4s-ps-bac-se-2026c-1 I.2a.i, 4s-ps-bac-st-2025c-1 1a) become `have:comp.StatsDistribution`.

**The 9 slots:** 1s exploitation de l'information (1s-info-1, 1s-info-2); 2s-sc statistiques (2s-stat-1/2/3); 3s-se statistiques (sta-1, sta-2, sta-3); 3s-st statistiques (sta-1, sta-2b, sta-3); 3s-m statistiques, faded (sta-2b); 4s-m statistiques, faded (4s-ps-stat-2); 4s-se (4s-ps-stat-1, 4s-ps-stat-2, bac-se-2026c-1); 4s-st (4s-ps-stat-1, 4s-ps-stat-2, bac-st-2025c-1); 4s-si (4s-ps-stat-1, 4s-ps-stat-2, bac-si-2026c-3).

After each slice the other AI can write more exercises for these slots; the list for its batch prompt is added here as (i) and (j) when the slice is built.

## (g) Questions for you

**Answered 2026-12-17 (owner «OK, A and defaults»):** version A «Je tape sur la grille», and every default below.

Each one has a default. «OK» keeps them all.

1. **How he draws a chart.** Version A (he taps the grid: bar heights, the five marks of a box, the points of a cloud, G, two points of D; the engine judges the drawing), B (he types the numbers and the chart follows) or C (he draws on paper and picks the drawing like his)? *Default: A, with C kept for a drawing A cannot judge.*
2. **Two slices, two pilots:** L1 «Deux variables» (pilot 4s-ps-stat-1, Bac and 3ème) first, then L2 «Une variable» (pilot 2s-stat-1, 1ère and 2ème). *Default: yes.*
3. **Rounding.** Values stay exact inside the lines; the final answer is rounded as the paper asks; estimates use the rounded line, as on the copy. A b computed from the rounded a is accepted when it rounds the same, else a named slip. *Default: yes.*
4. **Calculator values.** r, a and b may be typed straight from the calculator («r ≈ 0,997»), as Bac copies do; a formula line before them is optional, and checked if he writes it. *Default: yes.* (The 3ème and 2ème means and variances still ask for the sum line, as their copies show it.)
5. **Median and quartiles.** The rule of the class (CNP: the smallest value whose cumulative count reaches 25 %, 50 %, 75 %; interpolation for classes). When the rules give different values, the exercise must say which one in its wording, or it does not load. *Default: yes.*
6. **«Forte corrélation»** means |r| ≥ √3/2 ≈ 0,87, as our exercises and sigmaths say (one course uses three bands instead). *Default: √3/2.*
7. **Letters.** The paper's letters in the line (P = −5,5X + 92,2, T = −0,44V + 13,62, y in t); «cov» or «Cov», «σ(x)» or «σx». *Default: yes.*
8. **Tables** (cumulative counts, frequencies, centres, a two-way table's margins) are typed one row at a time in TableBuilder's row, each cell checked. *Default: yes.*
9. **A new subject `statistics`** for the picker colour and the home domain (today the bank files them under probability). *Default: yes.*
10. **The pie chart** (one question, 1s-info-1 2b): the angles are typed; it is not drawn. *Default: yes.*

The new slips and every derja sentence are `reviewed: false` until the teacher reads them.

## (h) Build notes (2026-12-17)

Slice L1 «Deux variables» is built; slice L2 «Une variable» is not (its engine part is).

**Pilot `4s-ps-stat-1` is «Ready»** (stages 1-4, `npm run check:exercise -- 4s-ps-stat-1`): 11 parts, 40 help ladders, play test `src/hybrid/conductor/4s-ps-stat-1.play.test.ts` (27 tests, `checkBoards(…, { namedSlips: true })`), tutor notes. Registered in 4s-se.statistiques; its index slots also name 4s-st and 4s-si (not added to the map here). Not yet tried on the simulator (stage 5).

- **Engine** `src/engine/stats.ts` (`engine.stats`, both slices): exact fractions on one series with counts, classes and pairs; quantities by name (`mean(x)`, `var(y)`, `sd(x)`, `cov`, `r`, `a`, `b`, `fit(8)`, `fitexact(8)`, `mean(y,G1)`, `slope(G1,G2)`, `intercept(G1,G2)`, `through(4)`, `residual(3)`, `median`, `q1`, `q3`, `interp(1/2)`, `count(4,6)` …); the fit estimates use is the data's (`ls` rounded, `mayer`, `through` G with a slope); half-up rounding refused near a half; `judgeCloud` for a drawn cloud. Tests `src/engine/stats.test.ts` replay every value of `check_statistiques.py`, `3se/check_t2_ch09.py` and `2sc/check_t2_ch10.py`.
- **Templates** `src/method/templatesStats.ts`: `st_two` (value steps with their rounded cards, `calc`, `year`; a mean point; a fitted line; drawings; `facts`; `idea: false` / `conclude: false`), and `st_one` (the same value steps on one series; no drawing yet). Judge `src/method/statsLine.ts` for a point «G(3,5 ; 58/3)» and a line «y = 3,03x + 8,73» (`ExprSpec.stats`, a branch in `exprLine.ts` and in `graph.ts notationOf`); value lines are the plain exact lines (`ExprSpec.statsSlips` only marks their slips as named). Drawings: `PlaceBoard.stats` and `PlaceSpec.stats` in `placeLine.ts` (a cloud judged as a set; G and D by the existing point and line judges). Tests `src/method/packL.test.ts` (every line of the pilot's 11 parts).
- **Slips** `src/content/methodMutations.stats.misconceptions.json` (14 `mut.st_*`, derja + French twin, `reviewed: false`); the template adds the value slips from the data when their value differs.
- **Component** `src/components/stats/StatsDistribution.tsx`, scatter mode only (the cloud by taps, G, the line by two taps; readonly and replay; events in `docs/DATA.md`; demo in the analysis demo screen); lesson-only for the AI catalogue.
- **Subject** `statistics`: schema, labels in both languages, ochre colours (contrast checked), `npm run new-exercise -- … --subject statistics`. The home screen still tints statistics chapters with the probability colour (`HomeScreen.tsx subjectOf`), as before: the owner's home design, not changed here.
- **No new pad key**: he types numbers; the step's label names the quantity (x̄, V(x), cov, r).
- **Grid of the pilot**: x from 0 to 8 by 0,5, y from 8 to 34 by 1 (the paper's units do not fit a phone).
- **Defaults not built yet** (they belong to L2): the quartile-rule check (5: an exercise whose rules disagree must name its rule), tables typed row by row in TableBuilder (8), the pie chart angles (10).
- **Known limit of the shared reader**: a plain exact line that starts with «=» («= 7/2» under «21/6») is not read; he writes «21/6 = 7/2». Not changed (shared line reader).
- **Maps**: 101 rows changed; `need:engine.stats` and `need:tpl.stats_two` are `have:`; the drawing rows of the two-variable exercises are `have:comp.StatsDistribution`; the one-variable drawings are the new id `need:comp.StatsDistribution_one`; `need:tpl.stats_one` stays a need (its value steps exist but no pilot played them); 3s-discret-sta-2 A3b (sums of joint cells of a two-way table) is `extend`. GAPS.json rewritten.

## (i) What the other AI can build now

Fully «ok» in the gap map (every question):

| Index id | Chapter slots | Source |
|---|---|---|
| 3s-discret-sta-1 | 3s-se.statistiques, 3s-st.statistiques | docs/exercises/3se/T2_CH09_STATISTIQUES.md#exercice-1 |
| 3s-discret-sta-2b | 3s-st.statistiques, 3s-m.statistiques | docs/exercises/3se/T2_CH09_STATISTIQUES.md#exercice-2-partie-b |
| 3s-discret-sta-3 | 3s-se.statistiques, 3s-st.statistiques | docs/exercises/3se/T2_CH09_STATISTIQUES.md#exercice-3 |
| 4s-ps-bac-st-2025c-1 | 4s-st.statistiques | docs/exercises/4s/4s-probabilites-statistiques/BAC_STATISTIQUES_PROBABILITES.md#exercice-b2 |
| 4s-ps-bac-si-2026c-3 | 4s-si.statistiques | docs/exercises/4s/4s-probabilites-statistiques/BAC_STATISTIQUES_PROBABILITES.md#exercice-b3 |

All but one question: 4s-ps-stat-2 (B3: the exponential model in two board steps, `extend`), 4s-ps-bac-se-2026c-1 (II.2: `fn_rewrite` with capital letters, `new:line.capital_letters`). Not yet: the one-variable exercises (1s-info-1, 1s-info-2, 2s-stat-1/2/3, 3s-discret-sta-2 part A): slice L2.

## (j) What the other AI must know about these pieces (for its batch prompt)

- **Template.** `st_two` (read the header of `src/method/templatesStats.ts`). At most 5 plan cards: `idea` and `conclude` are picks (drop one with `idea: false` / `conclude: false`), then the line cards in this order: `value`, `approx`, `value2`, `approx2`, `value3`, `approx3`, `point`, `line`, `place1`, `place2`, `place3`.
- **The data.** `data: {x: [...], y: [...], groups: {G1: [ranks], G2: [ranks]}, fit: {...}}`; ranks are 1-based in the table's order (sort the table by x first when the paper's is not sorted: Mayer groups are halves of the sorted cloud); decimals as `'2,4'` strings or numbers. `fit` is the line estimates use: `{kind: 'ls', round: 2}` (the paper's rounded least-squares line), `{kind: 'mayer', groups: ['G1', 'G2']}`, `{kind: 'through', slope: 4}` (3ème: the line of a given slope through G).
- **Value steps.** `values: [{q, label, round: {places}, calc, year, goals, knownWrong}]`, ≤ 3. `q` is an engine quantity, never a number: `mean(x)`, `mean(y)`, `var(x)`, `sd(x)`, `cov`, `r`, `a`, `b`, `fit(8)` (with the rounded fit), `fitexact(8)`, `mean(y,G1)`, `slope(G1,G2)`, `intercept(G1,G2)`, `through(4)`, `residual(3)`, `sumxy`, `sumsq(y)`. `round` adds the rounded card; `calc: true` keeps only it (a calculator value: r, and a or b on Bac copies); `year: 2026` names the slip «the year for the rank» on an estimate. Exponential models (y = k e^(ax)) are not stats quantities: use the generic value lines.
- **Point and line.** `point: {name: 'G', x: 'mean(x)', y: 'mean(y)', round: 2}`; `line: {name: 'D', kind: 'ls' | 'mayer' | 'through', round: 2, groups, slope, letters: {x: 'X', y: 'P'}}`. His lines: `G(3,5 ; 58/3)`, `y = 3,03x + 8,73`, `D : y = 3,03x + 8,73`, `P = -5,5X + 92,2`. A rounded line is final; the exact line is a step on the way.
- **Drawings.** `grid: {x: [from, to], y: [from, to], stepX, stepY}` (≤ 40 squares each way; every point inside; the axes may start above 0), `place: [{draw: 'cloud' | 'G' | 'G1' | 'G2' | 'D', shown: ['cloud', 'G', 'D']}]`. The cloud is judged as a set (any order), each point within half a square: choose steps that put the table's values on crossings. A figure picture is `{"component": "StatsDistribution", "props": {"mode": "scatter", "grid": …, "cloud": [{x, y}…], "marks": [{label, x, y}], "lines": [{label, a, b}]}}`.
- **Facts.** A pick that says «la corrélation est forte» or «G est sur (G₁G₂)» lists the fact (`{kind: 'strong'}`, `{kind: 'weak'}`, `{kind: 'on_line', point: 'G', groups: ['G1','G2']}`, `{kind: 'closer', other: {x, y}}`): a false one refuses the exercise. Strong means |r| ≥ √3/2.
- **Slips.** Use the pack's `mut.st_*` as they are (their words are in the library); the template finds the value slips itself. The content's own `knownWrong` go in the exercise's misconceptions file as `mut.<id>`.
- **Pick card ids.** `k_ok`, `k_w1`, `k_w2` in every pick, so the play test runs `checkBoards(raw, solutions, ['k_ok', 'k_w1', 'k_w2'], { namedSlips: true })`.
- **Subject.** `subject: "statistics"` (`npm run new-exercise -- <id> --chapter <slot> --subject statistics`).
- **Lines.** He writes «21/6 = 7/2», not a line starting with «=». Decimal comma. No key for x̄ or cov: the step's label names it.
- **Not available:** a two-way table with counts (covariance of a table, sums of joint cells), bars, histograms, box plots and cumulative polygons (slice L2), the quartile-rule check, a residual drawn on the cloud.
