# Brief for step A6: an independent check of the exercise lists

Plan: `docs/CONTENT_PLAN.md`, step A6 (decision D128). Steps A4/A5 wrote 332 exercises (indexes in `docs/exercises/index/<unit>.json`). Every value is already recomputed by a check script; A6 looks for what a script cannot see.

## Job 1: re-solve a unit (re-solvers)

For every exercise of your unit whose `source` is `own` or `bac:…` (skip `app:` entries), in the file the index entry points to:

1. **Read only the statement**, not the corrigé, and solve it fully, as a good student of that class and section would. Use only the tools that class has been taught by then: the header of each file lists the slots and «Outils autorisés»; `docs/content/SHARING.md` says what each section's programme holds.
2. **Then compare** with the corrigé and note:
   - **WRONG:** a value, a sign, a set or a conclusion differs. Say which one is right, and why.
   - **GAP:** a step the corrigé takes without the justification a teacher would ask for.
   - **TOOL:** the statement or corrigé needs a notion that a section it is tagged for has not been taught yet (look at the slots), or that is not in that section's programme.
   - **STATEMENT:** the question is ambiguous, unsolvable as written, gives away its answer, or misses data.
   - **LEVEL:** the `level` (basic / devoir / hard) clearly does not fit.
3. **Do not edit any exercise, corrigé or check script.** Write your findings to `docs/content/a6/<unit>.md`:
   - one section per exercise id;
   - each finding as a line `WRONG|GAP|TOOL|STATEMENT|LEVEL: …`, with the question number;
   - «nothing found» when there is nothing;
   - at the top, the counts per kind.

Be strict but fair: a different correct method is not a finding. When you are not sure a WRONG is real, recompute it (exact fractions in Python, `python3 -I`, in your scratch folder) before writing it.

## Job 2: read the bac transcriptions against the papers (transcription readers)

For every file in your `docs/bac/<section>/` folder:

1. **Get the official paper.** Its source link is in the file header.
   - Download it into your scratch folder (`curl -sSL -o x.pdf <link>`).
   - Render the pages of the exercise as images (`import pymupdf; doc[n].get_pixmap(dpi=130).save(...)`), and read the images.
   - The PDF's text layer is OCR noise: never use it as the reference.
2. **Compare the transcription with the page, line by line:** every number, sign, exponent, index, interval bracket, letter, word of the question, the point values, and any figure description.
3. **Correct the transcription file in place** where it differs. Keep its format; add a line at the end: «Relu contre le PDF le 2026-12-07 : <n> corrections» (or «aucune différence»). Change only the statement and the header; leave the questions table, unless a correction changes it.
4. **Report every correction that could change an answer** (a number, a sign, a domain, a function), with the file and question. The corrigé lives elsewhere (its path is in the header), and its writer must update it. Do not edit corrigés.

Write your report to `docs/content/a6/transcriptions-<section>.md`: per file, «no difference» or the list of corrections, with a mark **ANSWER?** on those that could change an answer.

## Rules (both jobs)

- Write only your own report file (and, for Job 2, the transcription files of your section). No git, no app code, no npm, no simulator.
- No teacher or student names.
- Keep downloads in your scratch folder, never in the project.
- When done, reply to the coordinator with:
  - the counts (WRONG / GAP / TOOL / STATEMENT / LEVEL, or the number of transcriptions corrected and how many are marked ANSWER?);
  - the 3 most important findings.
