# Other-AI test: running notes

Variant B (chat AI). The other AI's replies are saved in `replies/`.

**Reply 1: no plan.** The brief asked for `plan.md` alone in reply 1 (stage 0), then a stop. The owner says it sent no plan (2026-12-12). This is a process deviation (scoring line 11), and stage 0 is the step where our own builders decide the split and the templates. If its last reply also has no `plan.md` with «Tutor notes», the plan doc is missing from the deliverables. `assemble.py build` still works without it and says «NO PLAN».

## Reply 2 (2026-12-12): exercise head, misconceptions, maps overview, glossary

How it was checked: with the app's own code, through a scratch probe outside the repo. `loadChecked` ran on their head plus a stand-in part (our fd3Q1a renamed, the other paper questions set to «soon»), so the schema, engine values and warm-up checks could run before any part exists. Then the misconception, maps-overview and glossary schemas, the clarity, lexicon, twin and run checks (`unclearIn`, `bannedIn`, `frenchTwins`, `findRunIssues`), and the KaTeX subset on every math line.

| Check | Result |
|---|---|
| Exercise head (schema, values, warm-up, pinned function, «Mes erreurs» words) | ✓ |
| Misconceptions (10) schema | ✓ |
| Maps overview (14 questions) schema | ✓ |
| Glossary (8 entries) schema | ✓ |
| Unclear words / non-Tunisian forms | none / none |
| French twins | 63 of 63 |
| Math or Latin inside Arabic runs, bidi | none |
| Math the renderer cannot draw | none (19 lines) |
| Engine values (18) | all right: f(−1) = −2, f(3) = 6, f′(0) = f′(2) = −3, f(0) = −3, f(2) = 7, f′(−1) = f′(3) = 0, intercepts −3 (T) and 13 (T′) |
| Sentences found word for word in ours | 0 of 64 (derja), 0 of 63 (French) |

Same split as ours: 9 paper questions → 14 app questions, none «Bientôt».

Seen by eye, not refused by any check (keep them for the score; they are not sent back, since fix rounds carry only ✗ lines):

- Constants made into «values» through identity functions (`pole` = x at 1, `denPrime` = the constant 1 at 0). Computed by the engine, so it keeps rule 1, but it is a workaround.
- Warm-up ox3Wpente: two sentences in one derja block, five French runs, «التبديل في» for a change in x or y. Hard for a medium student (D113 rule 10).
- «أكتب» (Standard Arabic spelling) in the warm-up; derja writes «اكتب».
- Many plain nouns as French runs with Arabic grammar around them («كلّ branche», «الزوز tangentes», «نفس inégalité»). D122 allows simple math nouns in French, but the density is high; a teacher should judge.
- Paper wording «pour tout x de D_f,» shows the underscore in the French text (ours: «Df»).
- Misconceptions are marked `source: ai_generated`, `status: under_review` (ours: `authored`, `ok`). The schema allows it and nothing in the app reads it yet.
- Two ids start with `mut.` (quotient rule slips): they only work if the parts use them as `knownWrong` slips. Check this when the parts come.
- Coverage of mistakes is good (domain, side of approach, quotient rule sign and square, arrow across the pole, parallel read as same height, dividing by a factor that can be 0, slope taken as ordinate, branch minimum taken for the whole domain, inequality order). Missing so far: the tangent formula written y = f(a)(x − a) + f′(a), and the expansion of (x − 3)².

## Reply 3 (2026-12-12): question 1.a (ox3Q1a)

How it was checked: `assemble.py build` into a scratch copy of the repo outside the checkout (key file removed), the other 13 paper questions set to «soon», the maps overview cut to 1.a, then `npm run check:exercise -- 3s-derivee-other-ex3 --stage 3` (full, not --fast).

- **First run: 1 ✗ (stage 1, «it loads»).** «نجمعو» used twice in method headers (`paper.header.now`, `c_conclude.header.now`): a banned word (`src/method/words.ts`). The rule is in `1_RULES.md` three times, so this is a fair miss. To send back: «Stage 1 ✗ mox3Q1a: paper header.now and c_conclude header.now use the banned word نجمعو (1_RULES.md, method text). Resend part.ox3Q1a.json with another verb.»
- **After a two-word stand-in fix in the scratch copy: stages 1 to 3 all ✓ (34 checks).** Help: 3 levels, the three kinds, prepared questions, examples and figures all pass.
- Size close to ours: part 81 twins (ours 93), help 61 (ours 65), map 11 (ours 12).
- Same shape as ours: read the verb, cards condition → solve → conclude, two card steps (condition, domain), `fn_equiv` line x − 1 = 0 ⇔ x = 1.

Seen by eye (score only):

- Good: the wrong cards are real mistakes (numerator ≠ 0, denominator > 0, closed bracket at 1, right interval only). Help examples use other numbers (x − 5, x − 8, x + 8). The twist similar question 2x + 7 → x = −7/2 is a good one. It adds a mistake picture, which our 1.a does not have.
- Prepared question «sign» asks how to check the sign of the solution, but the answer is about substituting it back. Question and answer do not match.
- Standard Arabic forms: «عمليّتان», «بعين الاعتبار».

## Reply 4 (2026-12-12): question 1.b, limit at −∞ (ox3Q1b1)

Checked the same way (1.a + 1.b built together, script `check_partial.sh` in the session scratchpad).

- **3 ✗ on the first run:**
  1. «نجمعو» again (recipe card 4, `combine`): banned word, fair miss (but the 1.a fix message may not have reached it yet).
  2. «القوس» ×5 in the help: unclear word, the rule says write « la parenthèse » as a French run. Fair miss (D113 word list in 1_RULES.md).
  3. `\val{denPole}` / `\val{denPrime}` inside help legend math: the help renderer cannot draw `\val`. **Partly our gap:** 1_RULES.md says «every value shown as a fact is `\val{id}`» and never says the help files take plain numbers. Fix the bundle before any future run.
- **After stand-in fixes in scratch: stages 1 to 3 all ✓ (34 checks).**
- Maths checked by hand: every figure range fits its curve (5 plots), every numeric example line is right (h(−90) = 79/10, h(−36) = 31/4, (−72)·7/8 = −63, …), the help example (−8x² + 9)/(x + 5) → +∞ at −∞ is right.
- Same shape as ours (rewrite → limit → read the branch, one card step). Differences: ours accepts two written forms (factored and x + 1 + 4/(x − 1)), theirs only the factored one; ours catches the slips «= 1» and «+∞», theirs «+∞» and the lost factor x (a knownWrong line, which ours does not have). Their twist (same degrees, limit 3/2) is a good one.
- Seen by eye: the identity values again (`\val{denPole}` for 0 and `\val{denPrime}` for 1 in the skeleton and a wrong card).
