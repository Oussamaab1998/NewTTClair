# Brief for step B1: what each question needs from the app

Plan: `docs/CONTENT_PLAN.md`, phase B (decision D128). Phase A wrote 3 exercises per chapter for every class (`docs/exercises/index/<unit>.json`, 336 entries). B1 goes through them **question by question** and says what the app needs to play each one. B2 then merges all units into one ranked list of missing pieces.

You map one unit. Its exercises are the entries of `docs/exercises/index/<unit>.json`. Skip the entries whose `source` starts with `app:`: those are already built.

## What to read first

1. `docs/content/B1_CAPABILITIES.md`: the fixed list of capability ids. Read its «How to use» rules 1 to 19 carefully: they settle the usual doubts (figures, engines, «Tracer», letters, non-fraction values, workarounds).
   - `have:…` is what the app does today.
   - `need:…` is what is known to be missing.
   - Use these ids and nothing else, except `new:` (below).
2. One built exercise, to see how a question becomes board steps. Use `src/content/exercises/bac2024p-ex3.json` for analysis, or `src/content/exercises/bac2025c-ex1.json` for probability. Read its `parts` (one per question, then `groups` → `steps`, each step with its `kind`: text, lines, cards, a component). You need the idea, not the details.
3. The exercise files of your unit (paths in the index): the statements and corrigés.

## What to write

Write `docs/content/b1/<unit>.json`, a JSON array with one object per question (sub-question level: «2b», «B.3a»):

```json
{
  "exercise": "4sab-ln-1",
  "q": "2b",
  "type": "analysis.limit_at_infinity",
  "needs": ["have:tpl.fn_limit_lines", "have:line.limit", "have:key.limit", "need:line.exact_real"],
  "status": "missing",
  "note": "the limit is computed, but the value 1 − ln 2 is not a fraction"
}
```

- **`type`**: the question type, written `<family>.<shape>` in English snake case. Families:
  - `algebra`, `analysis`, `sequences`, `integrals`;
  - `geo2d` (plane geometry), `geo3d` (space), `trig`, `complex`;
  - `arith`, `counting`, `proba`, `stats`, `matrices`;
  - `proof` (a «montrer que» whose difficulty is the reasoning, not a computation);
  - `reading` (reading a graph, a table or a figure);
  - `drawing` (draw a curve, place points, build a figure).

  Reuse a shape when the question is the same kind as one you already wrote. Keep shapes general enough that another chapter could reuse them: `analysis.limit_at_infinity`, not `analysis.limit_of_x_ln_x`.
- **`needs`**: every capability the question needs: the line kind, the template, the keypad symbols, the visual, the proof tool. List each one, even when it already exists.
- **`status`**:
  - `ok`: every id is `have:`.
  - `extend`: a `have:` piece needs a small addition. Say which one in `note`.
  - `missing`: at least one `need:` or `new:` id.
- **`new:<short-id>`**: only when nothing in the list fits. Write the description in `note`. Reuse the same `new:` id for the same thing; the coordinator merges them in B2.
- **`note`**: optional, one line. Required for `extend` and `new:`.

Then write `docs/content/b1/<unit>.md`:
- counts by `status`;
- the 10 `need:` / `new:` ids your unit uses most, with how many questions use each;
- the exercises that are buildable today (every question `ok`);
- anything that does not fit the scheme.

## Rules

- **Judge against the board as it is,** not as it could be. When you are not sure a `have:` piece covers a question, open its template in `src/method/` and look. If you still cannot tell, write `extend`.
- **Correctness is computed** (hard rule 1). A question whose answer the engine cannot compute or check is `missing`, even if a card could show the answer.
- **One object per question the student answers.** A question in two parts that the paper numbers once is still one object, unless the parts need different things.
- **Check your map** with `python3 -I tools/content/gaps.py`. It lists unknown ids, missing fields, wrong statuses and exercises of your index that you have not mapped. Fix every error that names your file. Errors in other units' files are not yours.
- **Write only your two files.** No edits to exercises, indexes, code or the capability list; no git, no npm.
- **When done,** reply with:
  - the counts by status;
  - your top 5 `need:` / `new:` ids;
  - any `have:` id that you found does not do what the list says.
