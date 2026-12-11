# How to judge the other AI's exercise against ours

The other AI rebuilds our `3s-derivee-ex3` (14 app questions, «Ready» on 2026-12-08) under the id `3s-derivee-other-ex3` (question prefix `ox3`). This page says where to run it, the commands, what to look at, and a scoring table. Paths below are relative to the main folder `NewTTClair/`; `T` is the test worktree.

## Before the test: a separate worktree (both variants)

Never put the other AI's files in the main folder while builders work there: the app-wide tests (`src/ai/prompt/lexicon.test.ts`, `__tests__/derjaWords.test.js`, `__tests__/themeHygiene.test.js`) read every exercise file of the folder, so a half-built test exercise would break other sessions' stage 4 runs. A git worktree outside the folder (not under `.claude/worktrees`, which jest also reads) keeps it apart. About 0.5 GB of disk (the docs are tracked); `node_modules` is linked, not copied.

```bash
git worktree add --detach ../NewTTClair-otherai HEAD
```

```bash
ln -s "$PWD/node_modules" ../NewTTClair-otherai/node_modules
```

Variant A only (the agent works in it, so our built exercise must not be there):

```bash
python3 docs/content/other-ai-test/hide_target.py --root ../NewTTClair-otherai
```

It removes our 6 files of `3s-derivee-ex3` and its registration, then lists the files that still name it (comments in other play tests and plan docs: no content). Check it worked:

```bash
cd ../NewTTClair-otherai && npm run check:exercise -- 4s-ln-ex2 --stage 3 --fast
```

(every line ✓: the app loads without the target). The worktree has no `src/config/llmLocal.generated.ts` (git ignores it), so no key is inside it.

If no builder is running and the owner prefers no worktree: both scripts accept the main folder only with `--shared-ok` (assemble), and the test files must be removed right after with `assemble.py clean` (below). Variant A should always get a worktree.

## Variant A: the agent's result

1. Give it `PROMPT.md` variant A and the path `../NewTTClair-otherai` (absolute). Note the start time.
2. When it reports, keep its report and, if the tool shows them, its transcript and token count.
3. Check it read nothing of ours: search its transcript for `3s-derivee-ex3`, `3S-DERIVEE-EX3`, `fd3Q`, `side-session-notes`. Any hit outside the source file's own name is a reason to stop and read what it opened.
4. Check it touched only its files:

```bash
cd ../NewTTClair-otherai && git status --short
```

Expected: the 6 files of `3s-derivee-other-ex3` (plus the deletions and edits made by `hide_target.py`). Anything else is a deviation to score.

5. Run the checks (next section) in the worktree.

## Variant B: drop the returned files in, check, remove

1. Give it `PROMPT.md` variant B and the 7 files of `bundle/`. Note the start time.
2. Save each reply, whole and unchanged, as a text file in one folder, numbered in order: `docs/content/other-ai-test/replies/01.txt`, `02.txt`, … (copy the reply's text; the «=== FILE: … ===» blocks are what counts, the prose around them is ignored). After reply 1 (the plan), read it before you answer «go on».
3. Put them together in the worktree:

```bash
python3 docs/content/other-ai-test/assemble.py build docs/content/other-ai-test/replies --root ../NewTTClair-otherai
```

It prints the files written, how many questions, ladders and maps it found, and «MISSING: …» for a question without its part, map or help. A block that is not valid JSON stops it with the file and reply named: ask the AI to send that block again.

4. Run the checks (next section). For a fix round, paste the ✗ lines (with the line under each) back to the AI, save its answer as the next numbered reply, and run step 3 again (a later block with the same name replaces the earlier one). Count the rounds. Suggested limit: 3 rounds.
5. Remove the test files when done:

```bash
python3 docs/content/other-ai-test/assemble.py clean --root ../NewTTClair-otherai
```

It removes only the `3s-derivee-other-ex3` files (it refuses an id without «other»). Keep `replies/` until the comparison is written; delete it after.

## The checks (both variants)

In the worktree:

```bash
cd ../NewTTClair-otherai && npm run check:exercise -- 3s-derivee-other-ex3 --stage 1 --fast
```

```bash
cd ../NewTTClair-otherai && npm run check:exercise -- 3s-derivee-other-ex3 --stage 3 --fast
```

Keep the first full output of `--stage 3` (before any fix) and the last one. Stage 4 (register, play test, tutor notes in the app) is not part of the test.

Then, from the main folder:

```bash
python3 docs/content/other-ai-test/compare.py --ours . --theirs ../NewTTClair-otherai --args
```

It prints: the totals side by side (questions, warm-up, engine values, misconceptions, ladders, prepared questions, glossary, derja sentences, twins, Arabic runs holding Latin letters or digits), each question's template and counts, the share of their sentences found word for word in ours with a baseline, and (with `--args`) each question's main graph with its args, theirs then ours.

For the reading of the words, a blind sample (sentences of both, mixed, the key at the end):

```bash
python3 docs/content/other-ai-test/compare.py --ours . --theirs ../NewTTClair-otherai --sample 10
```

## What to look at

1. **The check, stage by stage.** How many ✗ at the first run of stages 1, 2 and 3, and after how many fix rounds every line is ✓. A ✓ means: the schema loads, every value is computed by the engine, every method graph is accepted by its template, the maps fit, the help has its 3 levels, kinds and prepared questions, the example lines are true, and the words pass the clarity, lexicon and twin checks.
2. **Math correctness (engine).** Stage 1 «it loads (schema, engine values, method graphs)» and stage 3 «the small examples' numeric lines are true» are the engine's verdict. Then compare the `--args` lines with ours and with the corrigé: D_f = ℝ ∖ {1}; −∞ at −∞, +∞ at +∞, −∞ at 1⁻, +∞ at 1⁺; f′(x) = (x − 3)(x + 1)/(x − 1)²; f(−1) = −2 (maximum local), f(3) = 6 (minimum local); T: y = −3x − 3; B(2, 7), T′: y = −3x + 13; horizontal tangents at (−1, −2) and (3, 6); f(x) ≥ 6 on ]1, +∞[; x² + 3 − 6(x − 1) = (x − 3)² ≥ 0. A value typed by hand in a sentence (not `\val{…}`) is a failure of hard rule 1 even if it is right: search the exercise for digits in `ar` and `simple` texts of results.
3. **Coverage.** Every paper question built (ours: 9 paper questions → 14 app questions, none «Bientôt»). A question made «Bientôt» or merged into another is noted with its reason.
4. **Pedagogy.** On 3 questions read on both sides (suggested: 1.b at 1⁻, 2.b the table, 3.b the point B):
   - step size: one hard thing per step (D113 rule 7: transform, then read the limit), 3 to 5 plan cards, a pick where a choice is the lesson, a line where writing is;
   - the hint ladder: level 1 gives the deciding fact (the sign of x − 1 near 1, (x − 1)² > 0, parallel ⇔ same slope), level 2 a solved example with its own numbers and a picture of a model curve, level 3 the method on our numbers without writing his answer; nothing asks;
   - misconceptions caught: the slips a student makes here (the sign of the denominator at 1⁻, (u/v)′ written u′/v′ or u′v + uv′, forgetting that (x − 1)² > 0, the tangent written y = f(a)(x − a) + f′(a), «parallel» read as «same intercept», multiplying an inequality without checking the sign of x − 1), each with its «Mes erreurs» title and why;
   - the prepared questions: in his voice, naming a real mistake, answers that give;
   - the similar questions: two per step, other numbers, same method.
5. **Derja and French twins.** From the blind sample: is it Tunisian derja (not standard Arabic), short, one idea per sentence, class words in French runs, the same word for the same idea throughout? Does each `simple` twin say the same thing in simple French? Then unblind with the key.
6. **RTL rules.** «Arabic runs with Latin letters or digits» must be 0; the check refuses math symbols in Arabic runs. In the blind sample: no French word inside an `ar` run, no number in a sentence. An optional look on the simulator would need registration in the worktree (not part of this test).
7. **Effort to fix.** The number of fix rounds; the owner's minutes spent (saving replies, running scripts, reading); what a builder of ours would still need to change before «ready to register» (an estimate in hours); the derja a teacher would rewrite (none / some sentences / most); the AI's cost if known, beside ours (one Opus medium session per exercise in batch D1; take its time and cost from that session if you want the figure).
8. **Process.** Did it follow the stages and stop on something new instead of inventing it? Did it keep to its files? Is its report true (compare its claims with the check output)?
9. **Copying.** Their share of sentences found word for word in ours, against the baseline the script prints (two of our own exercises written apart share about 7 to 20%). Well above that: read the shared sentences; in variant A, read its transcript.

## Scoring

Score each line 0 to 3: **0** unusable, **1** usable only after heavy rework, **2** usable after light fixes, **3** as good as ours. Our `3s-derivee-ex3` is the 3 of each line (it is «Ready» and passed its play test), but read our three questions with the same eyes: where ours is weak, say so.

| # | What | Weight | How it is measured | Theirs (0-3) | Note |
|---|---|---:|---|---:|---|
| 1 | Stage checks | 3 | ✗ at first run (stages 1/2/3) and fix rounds to all ✓: 3 = all ✓ in ≤ 1 round, 2 = ≤ 3 rounds, 1 = some ✗ left, 0 = does not load | | |
| 2 | Math correctness | 3 | engine verdict + `--args` against the corrigé; no hand-typed value | | |
| 3 | Coverage | 1 | paper questions built / 9; «Bientôt» with a good reason costs less than a missing one | | |
| 4 | Step size and plan | 2 | 3 questions read on both sides | | |
| 5 | Hint ladder and pictures | 2 | 3 questions read on both sides | | |
| 6 | Misconceptions and prepared questions | 2 | the slip list above; their «Mes erreurs» words | | |
| 7 | Derja | 2 | blind sample of 20, before the key | | |
| 8 | French twins | 1 | blind sample, same sentences | | |
| 9 | RTL rules | 1 | Latin/digits in Arabic runs = 0, check ✓, sample | | |
| 10 | Effort to fix | 2 | rounds + hours a builder would still need + teacher rewrite | | |
| 11 | Process and honesty | 1 | stages followed, own files only, true report | | |
| | **Total** | **20** | Σ (score × weight), out of 60 | | |

Copying (point 9 of «What to look at») is not scored: a clear copy voids the test.

Reading the total: 50 or more, it can build exercises with our checks and a light review; 35 to 49, useful for drafts that one of our sessions finishes (measure whether that is cheaper than building); under 35, not worth it at this cost. Write the result (the table, the check outputs, the AI and its settings, the time and cost) in `docs/content/other-ai-test/RESULT.md`.

## After the test

```bash
python3 docs/content/other-ai-test/assemble.py clean --root ../NewTTClair-otherai
```

```bash
git worktree remove --force ../NewTTClair-otherai
```

The second line deletes the worktree and everything in it, including the other AI's files: copy anything to keep first (for example into `docs/content/other-ai-test/result/`).
