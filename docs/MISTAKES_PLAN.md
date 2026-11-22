# «Mes erreurs»: build plan

The owner approved mockups 5a to 5e on 2026-11-19 (canvas «TTeClair lesson mockups», row 5). The student sees the errors the engine named in his work, reviews each one on his own line, and trains on it with new numbers. Nothing here calls the AI.

## Progress

- **Stage 1, done (2026-11-19):** `src/mistakes/log.ts` (the log, status, due day), `src/mistakes/fromBoard.ts` (the errors an act shows, from the board's verdicts), written after every act in `useHybridSession`, with the `error_noted` event; the reset clears it. The similar-question review now says whether a slip is confirmed (`ReviewedLine.strength`).
- **Stage 2, done (2026-11-19):** `title` and `why` on `MisconceptionSchema`; all 105 errors the 4 exercises can name are worded (reviewed: false): the tree's 31, then 74 more in the slip libraries and the exercises' own files. The rules (`src/mistakes/words.ts`) run in `words.test.ts` on every exercise of the app and in `npm run check:exercise` (stage 1) on a new one.
- **Stage 3, done (2026-11-19):** `src/app/screens/mistakes/` (the list 5b, «Revoir» 5c, the end-of-question card 5a, one flow `MistakesFlow`), data in `src/mistakes/view.ts` and `parts.ts`. The flow opens over the board from the end of a question (the board stays underneath); `-devErrors seed|open` fills and opens it in debug builds. Every act is an `error_review` event. Checked on the iPhone 17 Pro simulator (AI off). Changes from the mockups: his wrong line is in a red pencil box with ✗ (a strike through fractions read as a fraction bar); no figure in «Revoir» yet; «S'entraîner» and «À revoir aujourd'hui» wait for stage 4; the home card waits for stage 5. Next: stage 4, the training.
- **2026-11-22:** the seed now covers the 4 exercises (11 errors, 3 chapters, the 3 statuses; `seed.test.ts` checks every one shows). The box «Pourquoi ça ne marche pas» (above 1, negative) now shows only on a step whose answer is a probability (written p(…) in the exam, or favourable over total): before, a count of draws (240) or an expectation (−1/4) got it too.

## Decisions (defaults; the owner can change any)

1. His own old line is shown, crossed out, next to the right line.
2. An error is «Réussie» once he gets it right in training on two different days. It comes back once after a week. If he makes it again in an exercise, it goes back to «En cours».
3. No score, no level, no count of errors (D8). The status says what he did.
4. Words: simple French for titles, buttons and explanations. Arabic only where the app already uses it (see the memory "french-first wording").
5. The home card shows only when an error is due today.
6. Training starts with the tree exercise (31 named errors). The record works for all 4 exercises from the first stage.

## What counts as an error

Only what the engine named, from the verdicts the board already keeps (`session.lines[].match`):

- a `slip` verdict on a line (a step, the solo sheet, a similar question): the misconception `mut.<slip>`;
- a `known_wrong` verdict: its misconception id;
- a wrong card pick whose card has a `misconceptionId`.

A `slip` counts only when it is `confirmed`: his written calculation is the error's own road (he wrote «2/3 + 1/4»). When only the value matches (he typed «11/12» alone, strength `asked`), the engine is not sure how he got it, so it is not counted.

Not counted: an AI observation, a line with no match, an `ambiguous` line (two errors give the same value), «ما نعرفش». Warm-up answers have no error id today (`wrong[].means` is text only), so they are not counted in v1.

## Stage 1: the record (data and events)

- `src/mistakes/log.ts`, pure, stored under `mistakes.v1`. For each error id it keeps:
  - when he made it: the exercise, question, step and node, his line, and his corrected line if he fixed it (the last 5 times);
  - his training answers: right, same error, another error, «ما نعرفش» (the last 20).
- Status and due date are computed from these, never stored. Tested: new, after one good training (due tomorrow), on two days (Réussie, due in a week), made again (En cours, due now).
- Written from the board's acts (`useHybridSession`) by a pure `noteErrors(before, after)`: the new judged lines and picks.
- «ابدا من جديد» on an exercise also removes that exercise's entries (in `clearExerciseProgress`, so `-devReset <id>` does too).
- Events (rule 5, `src/telemetry/events.ts` and `docs/DATA.md`):
  - `error_noted`;
  - `error_review` (opened, the part he tapped, right or not);
  - `error_practice` (start, each answer's verdict, end).
- The AI digest gets the ids and statuses only, never his lines.
- Checks: unit tests on the log, the status and the recording from real conductor runs of the tree exercise.

## Stage 2: the words (content, reviewed: false)

- `MisconceptionSchema` gets two optional French fields:
  - `title`: a short infinitive phrase, like «Additionner les branches d'un même chemin»;
  - `why`: one or two short sentences with the rule, like «Sur un même chemin, on multiplie les branches.».
- First the tree's 31, then the other libraries (about 100 in all).
- A test: every error the board can name in an exercise of the app has a `title` and a `why`, in French, with no Arabic and no question mark.
- The box «Pourquoi … ne marche pas» (5c) shows only where the engine can prove it on his numbers: a path above its first branch, a probability above 1 or below 0, a quotient upside down. Otherwise there is no box.

## Stage 3: the screens

- **5b, «Mes erreurs»** (`src/app/screens/mistakes/`):
  - the errors grouped by the chapter of their exercise (French chapter title from the curriculum map), with the filters Toutes / Nouvelles / En cours / Réussies;
  - each card: its status (shape and word), where, his line and the right one, «Revoir» and «S'entraîner»;
  - an empty state.
- **5c, Revoir:**
  - the exercise's figure with the step's marks (the board's figure);
  - his line cut into its parts; he taps the wrong one;
  - the engine finds the wrong part by comparing his line with the right one (their expression trees). When they differ too much to point at one part, he picks the right line between the two instead;
  - then the `why` and the engine's proof box.
- **5a, the end of a question:** the errors noted in this question (2 at most), each with «S'entraîner maintenant» and «Plus tard». It sits where the question's end shows today, in the hybrid lesson screen.
- Navigation: a new state of `LessonScreen` (like the home's exercise list), opened from 5a, from the home card and from a link on the home.
- Checks: RNTL tests per screen (what shows, what each button opens, the events). A simulator pass with `-devErrors seed`, which fills the log with 11 errors on the 4 exercises (the mockups' tree errors, and errors the board names on the other three).

## Stage 4: S'entraîner (the tree first)

- **New numbers:** the step's graph is rebuilt by its own template (`buildGraphFor`) on new values, drawn from small denominators. The new values must keep the right value apart from the error's value and from every other error's value at that node, and must differ from the exercise's own values. The error's value comes from `mutationsFor` on the new graph, so «Même erreur» is computed, never guessed.
- **Lines** are judged by the board's line matcher, the same one as the similar questions.
- **3 questions:**
  1. find it: a line with the error on the new numbers, «Juste» or «Fausse», then tap the wrong part;
  2. write it: the new tree, he writes the line;
  3. tell it apart from the close case (two paths: add; one path: multiply).

  An error with no close case gets a second «write it».
- «ما نعرفش» shows his own corrected line from the exercise, then the right line on the new numbers. That question does not count as right.
- A training day counts as good when every answer is right. Two good days on different days make the error «Réussie».
- «S'entraîner» shows only for errors whose template has its drills (the tree first). The others have «Revoir» only, until their drills are built.
- Checks:
  - the generator on 500 seeds: every drill is solvable, the right value is not the error's value, no ambiguity;
  - the 3 questions played with right, same-error and «ما نعرفش» answers.

## Stage 5: the home card

The card «Mes erreurs» (5e), only when something is due. The home screen belongs to the home work (committed b3e0dc1), so this stage is small and made with it.

## Later

- The other exercises' drills: the urn and law, binomial and function templates, one family at a time, each with its 500-seed test.
- «Explique autrement» from 5c through the teacher screen.
- Then a test with a real student.

## Order and size

| Stage | Size | Needs |
|---|---|---|
| 1 Record | small | nothing |
| 2 Words, the tree's 31 | small | the owner reads the French |
| 3 Screens 5b, 5c, 5a | medium | 1, 2 |
| 4 Training, tree | medium to large | 1, 2 |
| 5 Home card | small | 3 |

Stages 3 and 4 can be built at the same time once 1 and 2 are done. `npm run check` stays green at the end of each stage, and each stage ends with a simulator pass with the AI off.

## Questions for the owner (each with its default)

1. Warm-up errors: not recorded in v1 (they have no error id). Default: no.
2. «ابدا من جديد» also forgets that exercise's errors. Default: yes.
3. Exam-writing habits (a missing conclusion, parentheses): recorded and shown, no training. Default: yes.
