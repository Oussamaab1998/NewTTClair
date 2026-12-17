# Batch 6 · space, 3ème (pack I)

All five drafts are complete. See the [Batch 6 progress report](PROGRESS.md) for plans, replies and test results. Five 3ème space exercises from our tome-2 bank (`docs/exercises/3se/T2_CH05_VECTEURS_ESPACE.md` and `T2_CH07_DROITES_ET_PLANS.md`). Pack I makes them buildable after the owner's decision of 2026-12-17: every «car …» step is a claim line or a «vrai ou faux» pick checked by the engine, never a reason card. Every row of their gap map is «ok». Nothing is registered.

They are grouped because they come from two chapters of the same book and share the pilot's way of working. The two «Vecteurs de l'espace» exercises take the 3ème Maths and Sc. tech slots from 0 to 2. The pilot `3s-esp-vec-1` is registered for Sc. exp only (its JSON has `"section": "sciences-experimentales"`). The three «Droites et plans» exercises fill that chapter in all three sections.

| # | Folder | App id | Chapter slots (exercises there before → after this batch) |
|---|---|---|---|
| 1 | `1_3s-esp-vec-2` | `3s-esp-vec-2` | «Vecteurs de l'espace»: Maths 0 → 1, Sc. exp 1 → **2**, Sc. tech 0 → 1 |
| 2 | `2_3s-esp-vec-3` | `3s-esp-vec-3` | the same three: Maths 1 → **2**, Sc. exp 2 → 3, Sc. tech 1 → **2** |
| 3 | `3_3s-esp-dp-1` | `3s-esp-dp-1` | Maths «Droites, plans, sphère» 0 → 1 (or 1 → 2 if batch 5's `3s-esp-pv-3` is in first); Sc. exp «Droites et plans» 0 → 1; Sc. tech «Droites et plans» 0 → 1 |
| 4 | `4_3s-esp-dp-3` | `3s-esp-dp-3` | the same three: Maths → **2**, Sc. exp 1 → **2**, Sc. tech 1 → **2** |
| 5 | `5_3s-esp-dp-4` | `3s-esp-dp-4` | Sc. exp «Droites et plans» 2 → 3; Maths «Droites, plans, sphère» → 3 or 4; Sc. tech «Produit scalaire dans l'espace» 0 → 1 |

After this batch: six 3ème slots at 2 (vecteurs ×3, droites et plans ×3). Sc. tech «Produit scalaire» gets 1. The 3ème Maths «Produit scalaire et vectoriel» and Sc. exp «Produit scalaire» slots stay empty: `3s-esp-ps-1/2/3` and `3s-esp-pv-1/2` still need the 3ème space reason cards (and some an area or trig template).

**Exercise 2 and the moving points.** The [plan](../../../exercises/3S-ESP-VEC-3.md) explains how each identity is checked with a free parameter. Boards 6.b and 6.c cover the full system, the compatibility condition and the final midpoint verification. There are no deferred questions.

## What you do (same as batches 1–4)

1. Open a **new chat** with the other AI: one chat per exercise, so its memory holds only that exercise.
2. Upload the 7 files `1_…` to `7_…` of the folder (about 1.06 MB in all).
3. Paste the whole of `0_PROMPT.txt` as the first message.
4. Paste each reply back to the coordinator. Write the batch and the number at the top (for example «B6-1») so it is filed in the right folder (`<folder>/replies/NN.txt`). The coordinator runs our real checks on it and gives you «go on» or the fix to send back.

Its first reply is the plan only (stage 0). The coordinator reads it before the other AI writes anything else.

You can run two or three chats at once, but not more than that, counting batch 5's chats too.

## At the end of each exercise (the coordinator)

- Put the replies together and run stages 1 to 3 until every line is ✓: `docs/content/other-ai-test/check_reply.sh batch6/<folder> [--fast]` (in a scratch copy of the repo).
- Read it: the maths against `check_t2_ch05.py` / `check_t2_ch07.py`, the derja, the pictures, the help.
- Then stage 4 (register in its chapters, play test with `checkBoards(…, ['k_ok', 'k_w1', 'k_w2'], { namedSlips: true })`, tutor notes), one exercise at a time.

## Files

- `../make_batch.py --batch 6` rebuilds these folders (`python3 -I docs/content/other-ai-test/make_batch.py --batch 6`). Its sources are `../batch6_sources/batch.py`, with the shared space rules in `../batch5_sources/space.py`.
- The guard passed on 2026-12-17: no key, no `.env`, no `.claude/`, no PDF, no home-folder path. App ids and prefixes `ev2`, `ev3`, `dp1`, `dp3`, `dp4` are free. Both check scripts pass.
