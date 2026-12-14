# Batch 1: 5 real exercises built by the other AI

Owner, 2026-12-12: «give me 5 exercises and what to give the other AI». These 5 are fully buildable with today's engine. Nobody has built or started them: they are not in batches D1 to D5, and no session works on them. Each fills a chapter that has 0 or 1 exercise (launch target: 2 per chapter, D128).

| # | Folder | App id | Chapter(s) | Exercises there today → after |
|---|---|---|---|---|
| 1 | `1_2s-t1-ch01-2` | `2s-t1-ch01-2` | 2ème, Calcul dans ℝ | 1 → 2 |
| 2 | `2_2s-t1-ch02-2` | `2s-t1-ch02-2` | 2ème, Premier et second degré | 1 → 2 |
| 3 | `3_3s-complexes-ex2` | `3s-complexes-ex2` | 3ème M, Sc. exp, Tech: Nombres complexes | 0 → 1 |
| 4 | `4_3s-complexes-ex3` | `3s-complexes-ex3` | same three | 1 → 2 |
| 5 | `5_3s-si-systemes-ex3` | `3s-si-systemes-ex3` | 3ème Info, Systèmes linéaires | 0 → 1 |

I checked the maths of all 5 statements and corrigés by hand: no error.

## What you do, for each exercise

1. Open a **new chat** with the other AI (one chat per exercise, so its memory holds only that exercise).
2. Upload the 7 files `1_…` to `7_…` of the folder (about 0.7 to 0.9 MB in all).
3. Paste the whole of `0_PROMPT.txt` as the first message.
4. Paste each reply here. I save it in `<folder>/replies/NN.txt`, run our real checks on it, and give you either «go on» or the fix message to send back.

Its first reply is the plan only. I check it before it writes anything else (stage 0).

You can run two or three chats at once, one per exercise. Paste each reply with the exercise's number (1 to 5) at the top so I file it in the right folder.

## What I do at the end of each exercise

- Put the files together, run stages 1 to 3 until every line is ✓.
- Read it myself: the maths against the check script, the derja, the pictures, the help. I fix what is wrong.
- Then stage 4 (register in its chapters, play test, Tutor notes), which only the coordinator session does in this shared folder, one at a time.

## Files

- `../make_batch.py` rebuilds these folders from the repo (`python3 -I docs/content/other-ai-test/make_batch.py`). Rebuild them before you start an exercise if a day or more has passed, since the engine keeps growing.
- `../check_reply.sh <folder> [--fast]` checks the replies in a scratch copy of the repo, never in this folder.
- `../assemble.py` puts the replies together (`--id <app id>`).
