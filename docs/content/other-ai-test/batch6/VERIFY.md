# Batch 6: verification (2026-12-17)

Five 3ème space exercises written by the other AI from the pack I hand-off. I checked them on my own, separately from the session that assembled them (its notes are in [PROGRESS.md](PROGRESS.md)).

**Verdict:**
- Four are mathematically right and ready to register: vec-2, dp-1, dp-3 and dp-4.
- **3s-esp-vec-3 is mathematically right but not ready.** A student who writes correct lines cannot finish most of its boards (see below).

Nothing is registered yet.

## What was checked

| Check | Result |
| --- | --- |
| Rebuild every exercise from its `replies/` with `assemble.py` into a scratch folder and compare with the workspace | 25 of 25 files identical, byte for byte |
| `check.ts <id> --stage 3` on each | 34 ✓, 0 ✗, 0 ⚠ for each of the five |
| Play and help tests (Jest, 2 workers) | 10 suites, 174 tests, all passed |
| Every number, figure point, marked right answer and model write-up, read by hand against the corrigé (`docs/exercises/3se/T2_CH05_…` and `T2_CH07_…`) | all right (see the table) |

| Exercise | Questions | Mistakes | Maths | Ready |
| --- | ---: | ---: | --- | --- |
| 3s-esp-vec-2 | 9 | 12 | right | yes |
| 3s-esp-vec-3 | 14 | 13 | right | **no** |
| 3s-esp-dp-1 | 6 | 11 | right | yes |
| 3s-esp-dp-3 | 9 | 13 | right (case m = −2 handled) | yes |
| 3s-esp-dp-4 | 14 | 17 | right (K(14/9, 4/9, 2/9), BK = 2/3, orthocentre) | yes |

## The problem with 3s-esp-vec-3

The points M, N, P, Q and K move with t. The engine cannot place a point that depends on a letter. This is the blocker the batch 6 prompt warned about. The other AI worked around it: in 9 of the 14 boards, the only line that finishes the step is a "difference = (0;0;0)" chain, for example:

```
-t*vec(AC)+vec(AB)+t*vec(BC)-((1-t)*vec(AB)) = … = (0;0;0)
```

The play tests type exactly these lines, so they pass. A real student writes something else. I tried their lines through the engine:

| Board | Natural line | Engine says |
| --- | --- | --- |
| 1.a | `-t·AC + AB + t·BC = (1−t)·AB` | accepted, but the step never finishes |
| 1.a | `vec(MN) = vec(MA) + vec(AB) + vec(BN)` | unreadable (M is not a point) |
| 4.b (2) | `M(0 ; t ; 0)`, `N(1−t ; t ; 0)` | unreadable |
| 5.b | `vec(IK) = (−t/2 ; t/2 ; t/2) = t·vec(IJ)` | unreadable |
| 6.b | `a(1−t) = 1/3`, `−bt = 1/3 − t`, `bt = 1/3` (the right system) | **marked wrong** (mismatch) |

The 6.b row is the serious one: **a correct answer is marked wrong.**

Two ways out (owner's choice):
- **A, default:** hold vec-3 until the engine can place points that move with a letter.
- **B:** rebuild the moving-point boards as picks or claim lines, and keep the typed boards only for 4.a, 4.b (1), 6.a, 6.c and the t = 2/3 check, which already work.

## Small notes (the other four)

1. **Shown numbers are typed by hand**, wrapped in a `\val` (`fnAt` of `expr:x`), as in batch 5. The board goals are still checked by the engine.
2. **Practice questions are often generic or unrelated.** In vec-3 and dp-3, several are "Pour tout t, réduire 31(1 − t) + 31t − 2 à un nombre", which has nothing to do with space. Others are generic: for example, dp-4 1.a ("le repère est orthonormé") practises "calculer UV". They are correct but weak practice. The pilot's twins re-tell the same question on another solid.
3. **Pick cards.** The right answers are typed by the author, as in the pilot. I checked each pick by hand and all of them mark the right answer.
4. **dp-4 4.b.** Typing `K(14/9 ; 4/9 ; 2/9)` alone is accepted but does not finish the step; the student must show the substitution. That is intended (the board wants the step).

## Left to do

- **Owner decision (2026-12-17): A, hold vec-3.** Do not register it until the engine can place points that move with a letter; then rebuild its boards on that.
- Registration of the four ready exercises by the coordinator session.
- A simulator pass, then the teacher's reading of the derja (`reviewed: false`).
- PROGRESS.md says `src/mistakes/words.test.ts` fails on "de 0 à e" in the arithmetic library. That line now reads "de l'exposant nul jusqu'à e" (a pack K edit in the workspace, uncommitted), so this claim is out of date.
