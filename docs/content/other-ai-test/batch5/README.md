# Batch 5 · space, Bac + one 3ème (pack I)

Prepared on 17 December 2026, not started. Five space exercises that pack I (space geometry, `docs/content/PACK_I_PLAN.md`) now makes buildable: every row of their gap map is «ok». Nothing is registered.

All five work in an orthonormal repère with planes, distances, volumes and spheres, and four of them type the cross product u ∧ v. They use the same templates (`sp_values`, `sp_equations`) and the same checked lines (`src/method/packI3.test.ts`). That is why `3s-esp-pv-3` is here and not in batch 6: it is a cross-product exercise like the Bac ones. Batch 6 holds the five 3ème Sc. exp. exercises of tome 2.

| # | Folder | App id | Chapter slots (exercises there before → after this batch) |
|---|---|---|---|
| 1 | `1_4s-ea-espace-2` | `4s-ea-espace-2` | Bac Maths «Géométrie dans l'espace» 0 → 1; Bac Sc. exp «Droites, plans, sphères» 0 → 1; Bac Sc. tech «Droites et plans» 0 → 1 |
| 2 | `2_4s-ea-espace-1` | `4s-ea-espace-1` | Bac Maths «Géométrie dans l'espace» 1 → **2**; Bac Sc. exp «Produit scalaire, produit vectoriel» 0 → 1; Bac Sc. tech «Produit scalaire, vectoriel, mixte» 0 → 1 |
| 3 | `3_bac2022p-st-ex1` | `bac2022p-st-ex1` | Bac Sc. tech «Produit scalaire, vectoriel, mixte» 1 → **2**; «Droites et plans» 1 → **2** |
| 4 | `4_bac2026p-st-ex2` | `bac2026p-st-ex2` | Bac Sc. tech, the same two slots: 2 → 3 each (one spare) |
| 5 | `5_3s-esp-pv-3` | `3s-esp-pv-3` | 3ème Sc. tech «Produit vectoriel» 0 → 1; 3ème Maths «Droites, plans, sphère» 0 → 1 (→ 4 with batch 6) |

After this batch: 3 Bac slots at 2 (Maths, both Sc. tech). The two Bac Sc. exp slots stay at 1: their second exercises (`4s-ea-espace-3`, `4s-ea-bac-se-2024p-4`, `4s-ea-bac-se-2025p-2`) each wait on one question that needs the absolute-value template in space.

Two choices to know about:
- **Bac app ids.** The two Bac Sc. techniques papers get the ids `bac2022p-st-ex1` and `bac2026p-st-ex2`, like our other Bac exercises (`bac2023c-st-ex3`). The Bac tab reads the session from the id. Their bank and gap-map ids stay `4s-ea-bac-st-2022p-1` and `4s-ea-bac-st-2026p-2`. They are for Sc. techniques only (`"section": "sciences-techniques"`).
- **Exercise 1 is the easy start.** Every line of `4s-ea-espace-2` is already checked in `src/method/packI3.test.ts`, and the prompt tells the other AI to copy them. Start with it to test the space prompt on the safest exercise.

## What you do (same as batches 1–4)

1. Open a **new chat** with the other AI: one chat per exercise, so its memory holds only that exercise.
2. Upload the 7 files `1_…` to `7_…` of the folder (about 1.05 MB in all; `5_MODEL.json` is the whole pilot `3s-esp-vec-1`, 477 KB).
3. Paste the whole of `0_PROMPT.txt` as the first message.
4. Paste each reply back to the coordinator. Write the batch and the number at the top (for example «B5-1») so it is filed in the right folder (`<folder>/replies/NN.txt`). The coordinator runs our real checks on it and gives you «go on» or the fix to send back.

Its first reply is the plan only (stage 0). The coordinator reads it before the other AI writes anything else. No script checks a plan: `assemble.py` needs `exercise.head.json`, which comes in reply 2.

You can run two or three chats at once, but not more than that. Batch 6 can run beside this one.

## At the end of each exercise (the coordinator)

- Put the replies together and run stages 1 to 3 until every line is ✓: `docs/content/other-ai-test/check_reply.sh batch5/<folder> [--fast]` (in a scratch copy of the repo, never in this folder).
- Read it: the maths against the check script, the derja, the pictures, the help.
- Then stage 4 (register in its chapters, play test with `checkBoards(…, ['k_ok', 'k_w1', 'k_w2'], { namedSlips: true })`, tutor notes), one exercise at a time.

## Files

- `../make_batch.py --batch 5` rebuilds these folders from the repo (`python3 -I docs/content/other-ai-test/make_batch.py --batch 5`). Its sources are `../batch5_sources/batch.py` (the five exercises and their notes) and `../batch5_sources/space.py` (shared with batch 6: the space rules of PACK_I_PLAN.md section (j) and the owner's decision of 2026-12-17, the files to upload, the slot counts). Rebuild before you start an exercise if a day or more has passed, since the engine keeps growing.
- The guard passed on 2026-12-17: no key, no `.env`, no `.claude/`, no PDF, no home-folder path. App ids and prefixes `es2`, `es1`, `bt2`, `bt6`, `pv3` are free. All three check scripts (`check_espace.py`, `check_bac.py`, `check_produit_vectoriel.py`) pass.
