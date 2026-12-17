# Batch 5: verification (2026-12-17)

Five space exercises (Bac and 4ème) written by the other AI from the pack I hand-off. I checked them on my own, separately from the session that assembled them (its notes are in [PROGRESS.md](PROGRESS.md)).

**Verdict: all five are mathematically right and ready to register**, subject to the small notes below. Nothing is registered yet.

## What was checked

| Check | Result |
| --- | --- |
| Rebuild every exercise from its `replies/` with `assemble.py` into a scratch folder and compare with the workspace | 25 of 25 files identical, byte for byte (4 JSON + plan per exercise) |
| `check.ts <id> --stage 3` on each | 34 ✓, 0 ✗, 0 ⚠ for each of the five |
| Play and help tests (Jest, 2 workers) | 10 suites, 178 tests, all passed |
| Every number, figure point, marked right answer and model write-up, read by hand against the corrigé in the source file | all right (see the table) |

| Exercise | Questions | Mistakes | Maths |
| --- | ---: | ---: | --- |
| 4s-ea-espace-2 | 10 | 21 | right |
| 4s-ea-espace-1 | 8 | 15 | right |
| bac2022p-st-ex1 | 11 | 24 | right |
| bac2026p-st-ex2 | 11 | 22 | right |
| 3s-esp-pv-3 | 11 | 19 | right |

## Small notes (none blocks registration)

1. **Shown numbers are typed by hand.** Every number in the wording and the model answers is a `\val` wrapping a typed constant (`fnAt` of `expr:x` at N). It meets the "computed, never typed" rule only in form. The board goals themselves are checked by the engine against the figure, so a wrong typed number would be caught where the student writes. The pilot `3s-esp-vec-1` simply writes plain numbers.
2. **bac2026p-st-ex2, wrong equation labels.** In 3.a the label is `S` (should be `S′`). In 4.a it is `P` (the plane is `Q`). The label only strips a typed "label =" prefix, so nothing wrong is shown. But a student who types `Q : 3x − 2 = 0` gets "unreadable". Typing `3x − 2 = 0` alone gets "show your step"; `−6x + 4 = 0 ⇔ 3x − 2 = 0` is accepted. Fix: set the labels to `S'` and `Q`.
3. **4s-ea-espace-2 2.a.** The figure draws point I (the answer) at its place before the question is solved. Its coordinates are not shown, so the impact is small.
4. **Pick cards.** The right answers in the "idea" and "conclude" picks are typed by the author, as in the pilot. I checked each pick by hand and all of them mark the right answer.
5. **Practice questions are generic.** Many of the "similar" questions are drills on a nearby skill ("calculer les composantes de →UV", "rayon de la section") rather than true twins of the question. The pilot's twins re-tell the same question on another solid. They are correct but weaker practice.
6. Hidden helper points (`C`, `D`, `W`, `J`, `L`, `U`, `V`) appear only in the engine-checked `cards`, which are never shown. They are harmless.

## Left to do

- Registration (curriculum slot, catalogue, notes, `exercises.ts`) by the coordinator session.
- A simulator pass, then the teacher's reading of the derja (`reviewed: false`).
- PROGRESS.md says `src/mistakes/words.test.ts` failed on "de 0 à e" in the arithmetic library. That line now reads "de l'exposant nul jusqu'à e" (a pack K edit in the workspace, uncommitted), so this claim is out of date.
