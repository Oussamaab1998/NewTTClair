# UX test: first-time student on two analysis exercises (2026-11-24)

**Tester persona:** "Yassine", Bac Maths, medium level. He has never seen the app. He makes typical mistakes: he thinks e^(−x) → +∞, he treats ln 0 as 0, he drops the "1 +", he slips on signs, and he copies patterns.

**Setup:**
- Device: iPhone 16e simulator, a fresh install (the old copy was removed), debug build from `probability-v2` at 9f74a15.
- Dev flags: none.
- AI: live, using the bundled key. Total spend for the session was **$0.064**.
- Duration: about 45 minutes in the app, 11:18–11:50.

**What was played:**

| Part | Mode | Time | Result |
|---|---|---|---|
| Onboarding (class → section → 2 demo screens) and the home screen | — | 3 min | done |
| Warm-up, bac2022c-ex4 (5 q.): 1 wrong, 1 "Je ne sais pas" | — | 1 min | "Très bien !" |
| **Ex. 1, bac2022c-ex4 «Étude d'une fonction», Q1 (parité)** | J'écris seul | 3 min | solved, no mistake |
| Ex. 1, Q2 (lim +∞ = 0, interpret) | Pas à pas, many mistakes on purpose | 12 min | solved |
| Warm-up, 4s-m-ln-ex1 (4 q.): 1 wrong | — | 1 min | "Très bien !" |
| **Ex. 2, 4s-m-ln-ex1 «Logarithme, asymptote et tangente», Q1.a (lim 0⁺)** | J'écris seul, many mistakes | 4 min | solved |
| Ex. 2, Q1.a part 2 (lim +∞, forme indéterminée) | Pas à pas, full help ladder down to «solution complète» | 6 min | stopped at the curve step |

Evidence:
- `screens/` holds 22 screenshots, numbered in the order this report cites them.
- `logs/events.jsonl` is the app's own event log.
- `logs/app_store_dump.txt` holds the AI profile, mistakes, per-question records and spend.
- `logs/js_console.jsonl` is the JS console, captured over CDP.
- `logs/tester_notes.md` is the live notes.

---

## 1. Verdict in one paragraph

A motivated student can finish both first questions, and the engine's best feedback is excellent. Examples: "الحساب صحيح، أما هذا في الصفر", "le logarithme موش معرّف في الصفر", and the instant hints on wrong sentence picks. No crash and no JS error happened in 45 minutes.

But a struggling student at launch will hit:
- **3 correctness/feedback problems** that teach the wrong thing (§2, B1–B3);
- **a writing keypad that blocks normal limit notation** (B4–B5);
- **feedback that appears where he isn't looking** (B6).

The warm-up finds his misconceptions, saves them, and then nothing uses them (B7).

The visual components (curves) are almost absent at the moments they would help most (§5).

---

## 2. Blocking / launch-critical (ranked)

| # | Problem | Where | What I did → what happened | Why it matters |
|---|---|---|---|---|
| **B1** | **A wrong answer gets a green ✓** | Ex. 1 Q2, «Question semblable» h(x)=e^2x/(1+e^2x) (limit **1**) | I copied the previous pattern, `0/(0+1)=0`. I got a green ✓, and «Questions semblables ✓». No error was logged. The AI note after «J'ai fini» talked about my **old** line `1/(1+1)` and said "we haven't finished the similar question", while the UI showed it done. Screens 13, 14. | This breaks hard rule 1: correctness must be computed. The content says `limit: [1,1]`, `limitForms: 1/(0+1)`, but the line was accepted because `0/(0+1)=0` is true arithmetic. The "seul, sans aide" check is the one that should catch copying. |
| **B2** | **Feedback says "the calculation is fine" on a wrong limit** | Ex. 2 Q1.a solo | I wrote `lim_{x→0} φ(x) = 1` (ln 0 = 0). The app replied «**الحساب ماشي**، أما النقطة تحت lim موش متاع السؤال». Only after I fixed 0→0⁺ did it say ln is not defined at 0. Screen 16. | The student reads "calculation OK" and keeps believing lim = 1. The real error should come first. |
| **B3** | **Format-only note on a wrong value** | Ex. 1 Q2, result step | I wrote `1/(1+1)` (e^(−x) replaced by 1). I got a ✗ plus «زيد علامة «يساوي» والنتيجة بعد الحساب». It says nothing about the value. Screen 11. | The student just adds "= 1/2". It did then get an excellent diagnosis (screen 12), but only on the second try. |
| **B4** | **«= +∞» is refused as malformed** | Every limit line | `lim φ(x) = +∞` → «الخانة هذي تبدا بعلامة… اكتب حاجة قبلها ولا امسحها». `= −∞` is accepted. Screen 21. Code: `src/lesson/lines/editor.ts:1376` allows a leading `-` at the start of a side, but `+` only inside a lim subscript. | +∞ is the most common limit result in the bac. A correct student is blocked by the parser and blamed for a "sign" error. |
| **B5** | **The keypad hides what you need** | All writing steps | (a) There is **no `f` key**, so he can't start a line with "f(−x) =" as on paper. (b) After `lim` + `0`, the next chip **goes into the subscript** (`x→0φ(x)`), and the f(x) layer has **no → key**: the arrows are only in «123». Screen 15. (c) 0⁺, +∞ and −∞ are only in a **long-press menu on `lim`**, with no hint anywhere. Screen 17. Its options and position change per step. (d) The **inline calculator** in Ex. 1 Q2 has its last two rows (incl. **«=»**) below the screen edge. Screen 10. (e) The **«Question semblable» keypad has no e, x or power keys**, so the rewrite can't be written at all. (f) **Fast taps are dropped**: «+» right after a digit was lost twice and worked at about 0.6 s per tap. (g) The keypad once **switched to «123» by itself**. | Writing alone is the product's core promise. A first-time student will not discover long-press, layer switching and arrow keys on his own. |
| **B6** | **Feedback and help appear out of view** | Solo sheet and guided board | After «Valider» in solo mode the result card lands **under the keypad**, and nothing visible changes. «Je ne sais pas» inserts the help **1–2 screens above** the button the student pressed. Screen 8. After step 1 of the solo sheet, the next step is hidden under the keypad, with no auto-scroll. Screen 5. | The student thinks nothing happened and taps again, or gives up. |
| **B7** | **Warm-up diagnosis is stored, never used** | Both warm-ups | No right/wrong is shown per answer. The end screen says «Très bien !» even after a wrong answer and a «Je ne sais pas». Screen 4. The profile stores `"means": "thinks e^{-x} grows without bound"` and `exp-limits: weak`. Then Q2's «Pourquoi» states «كل exponentielle اللي l'exposant متاعها سالب تمشي للصفر» as known. The AI «Explique autrement» says it is "Tient compte de : Ton échauffement" but writes "exponentials with a negative exponent, whose limits we know". | He leaves the warm-up still wrong. The first exercise then builds on the exact fact he got wrong. |
| **B8** | **After «Montre-moi la solution complète» there is no next action** | Ex. 2 Q1.a (+∞), guided | The correct line is shown, but the old fill-in boxes stay with my wrong chips and the old «Valider». There is no "copy it / continue" instruction. Screen 20. Tapping a chip **appends** to a filled box ("ln(x)" + "ln(x)/x") instead of replacing it. | It is a dead end at the moment the student is weakest. |

---

## 3. How the app reacts to right and wrong answers (all observed)

| Step | What I entered | App reaction | Rating |
|---|---|---|---|
| Ex1 Q1 domain sentence | right pick | «juste ✓» | good |
| Ex1 Q1 calc | `e^-x/(1+e^-2x)`, then `e^x/(e^2x+1)` | first ○ (neutral), then both ✓ | ok; the ○ is ambiguous |
| Ex1 Q2 rewrite | `e^x/e^2x` (dropped the 1) | ~5 s «Le prof écrit…» (keypad locked), then «السطر هذا موش كيف اللي قبلو: شوف اللي تحت خط الكسر» | good text. The wrong line then stays in «الكتيبة» with the **same ○** as a good line (screen 7) |
| Ex1 Q2 rewrite | empty denominator | instant «فمّا خانة فارغة»; the slot is highlighted | good |
| Ex1 Q2 rewrite | right line | silently moves on: no ✓, no "bien" | weak: no positive feedback |
| Ex1 Q2 result | `1/(1+1)` | ✗ + format note only | **bad** (B3) |
| Ex1 Q2 result | `1/(1+1)=1/2` | ✗ + «الحساب صحيح، أما هذا في الصفر…» + goal-vs-mine card | **excellent** |
| Ex1 Q2 meaning | picked x=0 vertical | instant «la variable تكبر برشا… أفقي ولا عمودي؟», option greyed | excellent |
| Ex1 Q2 similar g | `0/(0+1)=0` | ✓ | right, but no rewrite was needed |
| Ex1 Q2 similar h | `0/(0+1)=0` (should be 1) | **✓** | **wrong** (B1) |
| Ex2 Q1.a | `lim_{x→0} φ = 1` | «الحساب ماشي، أما النقطة…» | **misleading** (B2) |
| Ex2 Q1.a | `lim_{x→0⁺} φ = 1` | «le logarithme موش معرّف في الصفر: قريب منو يهبط بلا حدّ» | excellent, but it practically gives −∞ |
| Ex2 Q1.a | `= −∞` | ✓, «écrit seul ✓» | the badge ignores the 2 failed tries |
| Ex2 Q1.a sentence | "φ est une FI" | «forme indéterminée تجي كي زوز قطع يتعاركو…» | excellent |
| Ex2 Q1.a interpretation | y=1 horizontal | «la variable تقرب للصفر… عمودي ولا أفقي؟» | excellent |
| Ex2 (+∞) fill-in | wrong chips | instant «الطرفين ما يتساواوش» with ≠ | good |
| Ex2 (+∞) result | `= +∞` (sign slip) | refused as **syntax** | **bad** (B4); the sign slip itself was never judged |

End-of-question screens:
- The summary «Ce que tu as écrit seul» shows all green (juste / écrit seul / juste) after 2 wrong lines and 2 wrong picks (screen 18).
- The error cards «Une erreur à revoir · Ajoutée à Mes erreurs» are good, but they list only line errors. The wrong picks are in the event log, not in the cards.

---

## 4. Other UX problems by area

### Onboarding
- The French class cards sit in an **RTL grid** (1ère top-right, 2ème top-left). The page dots also run right-to-left, so the first page looks like the last.
- «Continuer» looks active before a choice is made. The error that follows is in derja, while the title is in French.
- «MathClair» appears twice on screens 2–3. The card title breaks to "Exercice / 4" (the number alone on its own line).
- On screen 3, the arabizi bubble «ama fama zouz kour fihom 0 ?» looks like a button but isn't.
- After the auto-scroll, the big Arabic headline slides **under** the header text, and the two overlap (screen 2).

### Home
- «3 exercices ouverts sur 9»: a Bac Maths student sees only 4 exercises in his chapters, so "9" is confusing.
- «Continuité et limites» and «Dérivabilité» are «Bientôt», although the open exercises are all limits.
- The home is LTR, but the chapter page and the exercise are RTL with French titles.
- «Reprends… Question A3.a», while the exercise calls it «3.a».

### Warm-up
- No feedback per answer.
- The total changes from 4 to 5 after a wrong answer.
- Q1's prompt has no question («هاذي la fonction:»).
- «Je ne sais pas» just skips.
- The topic chips look tappable.
- Bidi: «…فاصلتها a:» renders as ":a".

### Exercise screen
- **Reading window:** the sticky BUT card, the 3 tabs and the bottom input bar leave about **330 pt of 844** for the work. Long help needs 3–4 scrolls. On cheap Android phones this will be worse.
- About 1.5 s with no loading cue after «J'écris la solution seul».
- The tabs «Trouvé / Le chemin / L'exercice» and the legend «Le mot que tu as trouvé / Donnée» are never explained.
- Numbering: **two «1.a»** (lim 0⁺ and lim +∞) and **two «1.c»**, and «Question suivante 1.a» after finishing «1.a».
- «Pas à pas» opens straight on a typing task (Ex1 Q2: "rewrite the function"; Ex2: "factor x"). The planning steps that exist in the content are skipped (`instant:tour_done`). For a struggling student that is not "small steps".
- Guided Q2 has 6 stages (rewrite, result, meaning, recipe, 2 similar) and took about 12 min for one printed question.
- Q1 solo never needed "= f(x)", so the copy is a list of bare expressions (no "f(−x) =").

### Help and AI
- «Ça t'a aidé ? Non» does nothing: no follow-up offer.
- The prepared answer explains *why* (forme indéterminée), not *how* to rewrite.
- AI «Explique autrement»:
  - it took **10.8 s** (Sonnet, $0.049, 1 refusal before success);
  - the content is an analogy ("two runners") plus «هكا: 1/e^-x» with no context;
  - it contains no component.
- The first AI board reply took about 5 s with the keypad locked.

### Rendering
- The fill-in line shows raw notation «lim(x→+∞)(ln(x)−x+1)», which runs off the right edge (screen 19). Filled boxes show plain text «ln(x)», «1/x» and are clipped.
- Student bubbles are cut off («…x(ln»).
- In a collapsed step header, the first «lim» lost its «x».
- The curve is labelled **f(x)** for **φ**. The g review card says «lim f» for g.

### Dev-only (not seen in release)
- The `$` badge and LogBox «Unsupported dashed / dotted border style». This warning repeats 6× in the console. It matters for Android, where dashed one-sided borders may not render.

---

## 5. Visual components that would have helped but weren't used (owner request)

The data confirms this:
- `hybrid.record.v1.bac2022c-ex4.A2` → `"components": []`.
- The only curve in 45 minutes was the read-only φ plot at the very end of Ex2 Q1.a (+∞), shown **after** the meaning had been chosen (screen 22). It has no axis labels, it cuts off the fall near 0, and its "action" is «J'ai lu».

| Moment | What was shown | Component that would help |
|---|---|---|
| Warm-up, lim e^(−x) (I answered +∞) | nothing; «Très bien !» | 2-second curve of e^(−x) flattening to 0 |
| Warm-up, sign of e^(−3) | nothing | e^x curve always above the axis |
| Ex1 Q1 parité (solo and the end card) | text only | curve of f symmetric about (Oy) |
| Ex1 Q2 help «L'idée» (lim e^(−x)=0) | text + formula | e^(−x) curve |
| Ex1 Q2 prepared answer and AI «two runners» | text | e^x vs e^(2x) race plot |
| Ex1 Q2 meaning step (x=0 vs y=0 vs crosses axis) | 3 text options | curve of f with the candidate lines to tap |
| Ex1 Q2 similar h (limit 1) | text | curve showing 1, which would catch the copied answer |
| Ex2 Q1.a: "ln not defined at 0, drops without bound" | text | ln curve near 0⁺ |
| Ex2 Q1.a interpretation (x=0 vs y=1) | 3 text options | φ curve with the vertical asymptote |
| Ex2 Q1.a (+∞) meaning | 3 text options, curve **after** | same curve **before** the pick, interactive (drag x, read φ(x)) |

To investigate later:
- Do these steps simply have no component in the content JSON?
- Does `fn_limit_lines` add its `x_plot` only after `c_interpret`?
- Why does the AI help (which may include components since D110) never pick a graph?

---

## 6. Logs and data: what the app recorded

- **Event log** (`tteclair-events`): only **13 events** for the whole session.
  - Recorded: 4 `help_question`, 2 `ai_help`, 7 `error_noted`.
  - Missing: the warm-up answers, onboarding, every written line (right or wrong), «Je ne sais pas», hint levels, reveal, picks that were right, and time on step.
  - This matches the known gap in DATA.md ("the board keeps no event log yet"), against hard rule 5. Today an analyst cannot reconstruct this session from events.
- **Per-question records** (`hybrid.record.v1.*`) are richer. They hold lines, picks, recipe, and `fixed` before→after. They are not events and are not timestamped per action.
- **Missing error records:**
  - the first wrong rewrite (`e^x/e^2x`, «undiagnosed»);
  - the wrong similar-question h answer.
- **AI profile** (`ai.profile.v1`):
  - The warm-ups are stored with good "means" text.
  - **`year: null, section: null`** even though `student.class.v1 = 4s / mathematiques`. Nothing writes them, so the AI digest always says "Year: unknown; section: unknown" (`src/ai/profile/digest.ts:46`).
  - `diagnosticDone: false`.
- **Spend:** `ai.day.v1` = $0.0642. Board moves were $0.015 (1 light + 1 deep, Ex1 Q2). «Explique autrement» was $0.049, 10 816 ms, Sonnet.
- **JS console:** no errors and no exceptions. One dev warning type (dashed border).

---

## 7. What worked well (keep)

- The engine diagnoses are specific and in good derja: value at 0 vs limit, ln domain, not a forme indéterminée, wrong neighbourhood, unequal sides (≠).
- Instant feedback on sentence picks, with the wrong option greyed.
- The help ladder stays behind the steps. «Montre-moi la solution complète» appears only at the end (rule 6 respected).
- «Des questions ?» prepared answers are instant and free.
- The «x tend vers…» menu is a good design once found.
- The «Une erreur à revoir» cards (Tu as écrit / Correction / why) feed «Mes erreurs».
- The solo sheet structure (Les morceaux / Le calcul / L'interprétation) mirrors a real copy.
- The onboarding demo of "the app reads your line" is clear.
- Stable: no crash.

---

## 8. Questions for the owner (with a default if no answer)

1. **Warm-up feedback.** Show right/wrong plus a one-line correction (and a curve) after each warm-up answer?
   *Default:* yes, for wrong and «Je ne sais pas» answers only; keep it short.
2. **Wrong lines in the copy.** Keep them, marked ✗ and struck through, or remove them once fixed?
   *Default:* keep them, marked ✗ (the student sees his path), never the neutral ○.
3. **The «écrit seul» badge** after the error message practically gave the answer.
   *Default:* show «écrit avec aide» when at least one error card was shown on that step.
4. **«Question semblable» check.** Require the final value to equal the engine's limit, not just a true line?
   *Default:* yes; a true line with the wrong value is ✗ with "this is the limit of the first function, not of h".

---

## 9. Group 1 fixed (same day, uncommitted)

Each fix was checked by a unit test and replayed on the simulator (iPhone 16e, free AI stand-ins `-devMover slow -devHelp canned`). The after-fix screenshots are in `screens/after-fix/`.

| # | Fix | Where | Seen on the simulator |
|---|---|---|---|
| B1 | A similar question's lines no longer borrow the ✓ of the same text written on the question: they stay ○ until «J'ai fini». The review marks his last line ✗ «الحساب صحيح، أما النتيجة هذي موش: lim h» when it computes right but ends on another value than the one asked. The keypad gets the letter keys (x, e, powers) and the similar function's pieces. The labels say lim g / lim h. | `LineEntry.tsx` (`unjudged`), `useHybridSession.ts` (`similarKeys`), `replies.ts` (`reviewSimilar`: `wrong_value`), `templatesFunction.ts` (`name`), content `name: g/h` | `B1a-…`, `B1b-…` |
| B2 | A line with the wrong point under lim is judged again at the asked point. A wrong value there (ln 0 taken as 0) is shown first. «الحساب ماشي، أما النقطة…» is said only when the rest of the line is right. | `limitLine.ts` (`judgeLimitLine`) | `B2-…` |
| B3 | On an analysis step, a line without «=» that is a known slip's own calculation (`1/(1+1)`) gets the slip's message at once. A line on the right road still gets the "add =" note. Probability lines are unchanged. | `mutations.ts` (`matchLine`) | `B3-…` |
| B4 | «= +∞» is accepted like «= −∞» (the + right before ∞). Any other + at the start of a side is still refused. | `editor.ts` (`check`) | `B4-…` (the sign slip is now named instead of a syntax note) |

`npm run check` passes: lint, types, 378 suites / 6264 tests.

Not changed (noted for later):
- The folded step row «Questions semblables» still shows a ✓, as every finished step does. It means "done", not "right".
- `0+1=1` written alone on h is credited as lim h, by the existing rule "without help the value alone counts".
- Fast taps were still dropped once during the replay (B5).

---

## 10. Group 2: B6 and B8 fixed (same day, uncommitted)

| # | Fix | Where | Seen on the simulator |
|---|---|---|---|
| B6 | **Board, «Je ne sais pas»:** the screen scrolls to the help level that opened above his lines. | `StepCard.tsx` (the ladder is measured and joins the reveal) | `B6b-…` |
| B6 | **Solo sheet, «Valider»:** the word on his line comes into view above the keypad. | `SoloSheet.tsx` (`revealOffset`) | `B6a-…` |
| B6 | **Solo sheet, a part finished:** the next part to write comes into view. | `SoloSheet.tsx`, `CopyParts.tsx` (`onPartLayout`) | `B6c-…` |

`npm run check` passes: 379 suites / 6269 tests. `revealOffset` has its own unit test.

**B8, after «Montre-moi la solution complète»** (built from the mockup the owner approved):
- The line to fill leaves the help card and appears again, empty, under the solution, with «Recopie-la dans les cases, puis Valider.».
- «Des questions ?» moves under it, after «Demande au prof».
- A step with no line to fill shows «Recopie-la en bas, puis Valider.».
- «Je ne sais pas» was already hidden after the solution. The «Je ne sais pas» seen in screen 20 was his own press, drawn as a bubble.
- When the copied line counts, the step folds ✓ and the board moves on, as before.
- Files: `LadderView.tsx` (`revealed`), `StepCard.tsx` (`hybrid-copy`), `FillLine.tsx` (`titled`).
- Test: «after the full solution… (UX test B8)» in `HybridLessonScreen.test.tsx`.
- Screens: `B8-copy-under-solution.png`, `B8-copied-line-counts-next-step.png`.

**About "a tapped piece is added to a filled box":** I could not reproduce it. A piece replaces what is in the selected box, whether or not that box was tapped first. What happened in the test: once every box was full, the selected box stayed the last one (marked only by its border), so «ln(x)/x» went into the second box next to «ln(x)». The stored line confirms it: `x(ln(x)-1+1/x)`. Not changed. A clearer selected box would help; that belongs in group 3 (keypad).

`npm run check` passes: 379 suites / 6270 tests.
