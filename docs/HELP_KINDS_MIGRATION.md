# Stage 5 of D125: giving one built exercise its three kinds of help

The brief for one session that migrates ONE exercise (`docs/HELP_KINDS_PLAN.md`, stage 5). The finished model is `src/content/help/4s-m-ln-ex1.json` (stage 4, all 53 steps).

## The job

Every step of `src/content/help/<id>.json` (`ladders.<question>.<frame>`) gets `kinds`, placed right after `method`:

```
kinds: {
  idea: {                                   // level 1: SHORT
    picture: { say: [Rich] (exactly 1), figure: ComponentSpec, legend?: [{math, text: Rich}] (≤3) },
    example: { lines: [{ say?: Rich, math: LaTeX }] (1 or 2), after?: Rich }
  },
  example: {                                // level 2: full
    picture: { say: [Rich] (1 or 2), figure: ComponentSpec, legend? },
    rule:    { lines: [{ say?: Rich, math: LaTeX }] (1 to 3), note?: Rich }
  }
}
```

Level 1 «Règle» is the step's existing `idea`, and level 2 «Exemple» is its existing `example`. You write the four other pieces. Each one explains THE SAME idea as `idea` / `example`, seen another way: the picture shows it, the number lines show it on numbers, the rule says it in clean lines. A level 1 piece is a short nudge; a level 2 piece is the full explanation.

Before writing, read:
- `docs/NEW_EXERCISE.md` stage 3 (the table of the four pieces, the picture rules);
- three or four finished steps in `4s-m-ln-ex1.json` (form, voice, length);
- your exercise file `src/content/exercises/<id>.json`, its help file, and its doc in `docs/exercises/`.

Before writing each step, read its own `idea`, `example`, `method` and the step in the exercise file.

## Never show the answer (the two mistakes of stage 4)

1. **No value the student has not found yet**: not the step's answer, not a later answer, not his line, not a similar question's value. Small examples use numbers and functions OF THEIR OWN. **A picture must not draw the answer either.** On the step that asks for the asymptote x = 0, draw a model with its asymptote at x = 2. On the step that asks for a limit at 0⁺ of the exercise's function, don't plot that function near 0.
2. **Name every model you plot** (`"name": "g"` in `FunctionPlot` and `TangentSlope`; `h` when the curve is a difference such as g(x) − 3x), so a title never reads «f(x) = …» when f is the exercise's own function. The sentences must call the model by the same letter.

Never write the line the student must write on this step.

## Text (Rich): the checks refuse anything else

- `{ "ar": [runs], "simple": "French sentence", "math"?: "LaTeX" }`. Runs are `{ "ar": "..." }` (Tunisian derja) or `{ "fr": "..." }` (a French math word). `simple` is the same sentence in simple French. Always write it, **even if the rest of your file has no French twins** (3s-se-denombrement-ex1 and 3s-se-probabilites-ex2 have none: add `simple` to your new pieces only, don't touch the old text).
- Derja voice: copy the voice of the existing ladders in your file and in the ln file. Simple math nouns go in French as their own `fr` run (la courbe, la limite, la dérivée, le signe, le point, la droite, la tangente, l'asymptote, la probabilité, l'événement, l'arbre…). The Arabic around a French word agrees with its gender. «الكسر», «الصفر», «البسط», «المقام», «العدد», «النتيجة» stay Arabic. Never write «المنحنى» or «النقطة».
- A «و» at the end of an ar run right before a fr run keeps a space: `{"ar": "، و "}` then `{"fr": "..."}` (D123).
- No digits or formulas inside `ar` runs. A number or formula goes in the Rich's `math`, or in the line's `math`.
- No question marks. The help gives, it never asks. No «اختبر» or test wording.
- LaTeX: decimal comma written `{,}` (`-2{,}30`). Special spaces and bidi marks never as literal characters.

## Numbers are computed, never guessed

Every number line must be TRUE. `=` lines are checked exactly, and `\approx` lines are checked to the decimals they show. Compute with python before writing.

## Figures

- Analysis: `FunctionPlot` (`fn: "expr:<x expression>"`, `name`, `domain`, `range`, `markers` ≤6: point / hline / vline / asymptote, labels ≤16 chars, no digits, no Arabic), `TangentSlope` (`fn`, `name`, `x0`, `domain`, `range`), `SecantToTangent`, `PointOnCurve`, `LimitExplorer`, `FoldSymmetry`. Props are in `src/components/analysis/schemas.ts`.
- Probability: `ProbabilityTree` (see `bac2022p-sc-ex2.json`), `Urn`, `OutcomeSpace`, `ComplementView`, `LawChart`, `PartWholeBar`, `GroupBoxes`, `SlotsPattern`, `EventAreaModel`… Props are in `src/components/probability*/schemas.ts`. Choose a read-only picture: no `explore`, nothing the student must do inside it.
- Reuse one picture across the steps of the same idea. If no component fits a step (e.g. trigonometry with no circle), use the closest honest picture: a curve, a number line drawn with markers. Say which steps in your report.

## How to work

- **Edit only `src/content/help/<id>.json`**: other sessions work on other exercises in this same folder. Write with a script you keep in your scratchpad (python, `json.dumps(..., ensure_ascii=False, indent=2) + "\n"`), so the file keeps its format. Then check that only `kinds` changed: load the file and the `git show HEAD:` version, remove `kinds` from both, and compare.
- Check often (≈3 s, read-only):
  ```
  npm run -s check:exercise -- <id> --stage 3
  ```
  Every Stage 3 row ✓. The ⚠ «clear words» row must not list a word from YOUR pieces. The kinds row lists the steps still missing.
- When every step has its kinds and stage 3 is green, remove ONLY your id's line from `KINDS_PENDING` in `src/content/help/checks.ts` (one Edit), then run `npm run -s check:exercise -- <id>` (all stages).
- **Do not commit, do not switch branch, do not run the simulator, do not edit any other file.**

## Report

- The steps written.
- The components used.
- Any step where you are unsure the picture or example is right.
- The new words the teacher must read.
- The last check output (Stage 3 rows and the final «Ready» line).
