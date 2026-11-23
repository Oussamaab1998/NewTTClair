# «Des questions ?»: three prepared questions per step (plan)

Status: **plan written 2026-11-23, waiting for the owner's yes.** Nothing is built.

**The owner's choices (2026-11-23):**
- After «Explique autrement» and «Un autre exemple», offer 3 questions a medium student may have in mind on that step. A tap explains more and deeper.
- The questions must be well chosen for each step.
- The answers are **prepared too**: stored with the exercise data like the questions, not written by the AI on tap.

Mockup: canvas «MathClair · Aide du prof», third row, boards H to K, https://claude.ai/artifact/PkQc4vJ5MXeMvWz7QtPYtP#artboard-QuestionsFolded.

Read with: D86 to D88 (the help levels), D93 (new exercises in checked stages), D107 (the help boxes), D110 (`docs/AI_HELP_PLAN.md`), `docs/NEW_EXERCISE.md`, `src/content/help/`.

---

## 1. What the student sees (boards H to J)

- **H, folded.** Under the two AI buttons of the open help level, one line: «Des questions ?» with the count 3 and ▾.
  - It is folded because small phones are already full: keypad, «Je ne sais pas», two buttons.
  - The same 3 questions sit under every level of the step (they belong to the step, not to a level).
- **I, open.** «Les élèves se demandent souvent :» and the 3 questions, each a row he taps.
  - Derja, in his voice, with French maths words as their own runs.
  - No letter, digit or formula inside the Arabic (the RTL rules).
- **J, one tapped.**
  - His question shows as his bubble (at the reading start), and the **prepared answer** appears at once: derja sentences, formulas in their own blocks, an example with its own numbers when it helps.
  - Under it come «Je reprends ma ligne», «Ça t'a aidé ? Oui · Non», and **«Explique autrement»**, which asks the AI for a personal version (the D110 call, with the question and its prepared answer in the request).
  - The other questions stay listed; a question already read shows ✓.
- **K, later (not in this plan's build):** after an AI answer, 3 follow-up questions written by the AI about that answer.

**Words** (French labels in both language files, D96):
- `hybrid.questions.fold` «Des questions ?»
- `hybrid.questions.title` «Les élèves se demandent souvent :»
- `hybrid.questions.answerTitle` «Le prof répond»
- `hybrid.questions.prepared` «Réponse préparée · tout de suite»
- `hybrid.questions.others` «Les autres questions :»
- `hybrid.questions.read` (the ✓ label for a screen reader)

## 2. The data: in each step's help ladder

`src/content/help/<exerciseId>.json`, per step (`ladders[question][frame]`), a new optional field:

```jsonc
"questions": [
  {
    "id": "q1",                              // unique in the step
    "misconception": "mut.adds_along_path",  // optional: the known mistake it answers
    "ask": { "ar": [{ "ar": "علاش نضربو الاحتمالات على الطريق، موش نزيدوهم؟" }] },
    "answer": {
      "text": [ /* 1 to 3 Rich paragraphs */ ],
      "lines": [ /* 0 to 4 { say?: Rich, math: LaTeX }, like level 2 */ ],
      "rule": { /* optional Rich, framed «Règle» */ }
    }
  }
  // exactly 3
]
```

- Optional while the rollout is in progress: a step without `questions` shows no «Des questions ?» line.
- The schema lives in `src/content/help/schema.ts` (`QuestionSchema`, `questions: z.array(QuestionSchema).length(3).optional()`). Its parts reuse the level 2 schemas, so the renderer is the same.

## 3. The checks (one place: `src/content/help/checks.ts`)

The tests (`help.test.ts`) and `npm run check:exercise` run the same rules:
- exactly 3 questions on a step that has them, with unique ids;
- a question is one sentence ending with «؟», Tunisian words (`bannedIn`), and no digit, Latin letter or formula inside the Arabic except whole French words;
- an answer never ends with a question; its math blocks parse; every "=" is true (the level 2 rule);
- **no value of the question**: no number of the answer equals a value of the question's graph or of its similar questions (the D93 rule for level 2 examples). A question can't give the step away either: its text holds no such value;
- `misconception`, when given, is a misconception the exercise can name on that step (`namedErrors`);
- length: at most 3 paragraphs and 4 lines, about one phone screen.

## 4. Writing them: here in Claude Code, checked, then read

- **Who writes them:** Claude Code, in the session, exercise by exercise (owner, 2026-11-23: use the subscription, not the API). No drafting tool and no API cost. For each step it reads:
  - the statement and the question;
  - the step's help levels and its right card on a card step;
  - the step's known mistakes (French title and «why» of each misconception);
  - the values of the question and of its similar questions (never to be given);
  - the rules of §3.
- **How the 3 are chosen:**
  - one or two about the step's most common known mistakes («علاش نضربو وما نزيدوش؟»), linked with `misconception`;
  - one about a calculation he meets at this step (multiply or divide fractions, 1 minus a fraction) or about a word or a symbol;
  - one way to check his own result when it fits;
  - never three questions on the same thing.
- **The checks run after each exercise** (`npm run check:exercise -- <id>`); what they refuse is fixed before the next one. Written `reviewed: false`.
- **Reading:** you or a Tunisian teacher read them, exercise by exercise (CLAUDE.md: Arabic is reviewed before release).
- **New exercises:** the questions are part of stage 3 (help) in `docs/NEW_EXERCISE.md`; the check refuses a step without its three.

## 5. The screen and the events

- **The panel:** `QuestionsPanel` in `src/app/screens/hybrid/aihelp/`, under `AiHelpPanel` in `LadderView`; it stays there once the solution is shown (its «Explique autrement» then asks at the solution level).
  - Its state (open, read, the answer shown, «Ça t'a aidé ?») lives in the panel, per step, in memory.
  - It renders with `RichView` and `MathBlock`, like level 2.
- **«Explique autrement» under a prepared answer:** the D110 help call, with the question and its prepared answer added to the request, so the AI starts from them. It counts as one of the 3 presses of that level.
- **Events:** a new `help_question` event (ids only):
  - `action`: `open` (the fold opened), `tap` (a question), `explain` (the AI asked), `feedback` (`helped`);
  - `helpQuestionId` (the prepared question; `questionId` and `stepId` are the exercise's, as on every event).
  - Which questions are tapped, and on which steps, tells us what confuses students.

## 6. Stages

| Stage | Content | Size |
|---|---|---|
| 1 | Schema, checks, the panel, words, events. The tree exercise's 15 steps written (45 questions). Simulator check. | M |
| 2 | The other 8 exercises (297 steps), written here exercise by exercise; checks green after each. | M, no API cost |
| 3 | Reading: you or a teacher, exercise by exercise; fixes. | your time |
| 4 | Later: the AI follow-ups after an AI answer (board K). | M |

## 7. Open questions (each with a default)

1. Show «Des questions ?» only once a help level is open (after «Je ne sais pas»), as in the mockup, or on the step from the start? **Default: once a help level is open.**
2. ~~Pay for the drafts~~: settled, written here in Claude Code with no API cost (owner, 2026-11-23).
3. Does «Explique autrement» under a prepared answer count as one of the 3 presses of the level? **Default: yes.**
4. May an answer show a component (a small tree, a curve) like level 2's figure? **Default: not in v1; text, formulas and the solved lines only.**

## Progress

- 2026-11-23: mockup (boards H to K) and the owner's choice of prepared answers; plan written. Nothing built.
- 2026-11-23: the owner chose to write them here in Claude Code (no API, no drafting tool). Stage 1 built:
  - `HelpQuestionSchema` and `questions` on each ladder (`src/content/help/schema.ts`);
  - the `questions` rule in `src/content/help/checks.ts` (the 8 older exercises listed in `QUESTIONS_PENDING` until theirs are written; every new exercise needs them);
  - `QuestionsPanel` under the help levels, the `help_question` event, the words (`hybrid.questions`, fr and ar-TN), `about` in the help request;
  - the tree exercise (`bac2022p-sc-ex2`): 45 questions on its 15 steps, 25 linked to a known mistake, checks green;
  - tests: `QuestionsPanel.test.tsx` (6), the help checks over every exercise.
- **Seen on the simulator** (own iPhone 17 Pro, `-devHelp canned -devLlm off`, $0.0000 all along; tree question 1, step «Maintenant»). Shots in `docs/screens/questions/`:
  - the folded line «Des questions ? 3» under the two AI buttons;
  - the three questions, right to left;
  - a tap: his bubble, then the prepared answer with its solved lines;
  - «Explique autrement»: the stand-in answer in «Demande au prof»; the question read shows ✓;
  - French words inside a derja sentence («الـnumérateur») in the right order.
  - **Fixed on the way:** «Explique autrement», «Ça t'a aidé ?», «Oui» and «Non» on one row pushed «Non» out of the card on a 402-point phone. «Explique autrement» now has its own line, as in the AI answer card.
- **Not seen:** a card step's questions on the device (the checks cover their texts), Android.
- 2026-11-23, stage 2 started (the owner: "Yes, start them"): the three bac 2022 contrôle exercises, written here, checks green, off `QUESTIONS_PENDING`.
  - `bac2022c-ex2` (urn −1, 0, 0, 1, 2): 24 steps, 72 questions, 27 linked to a known mistake.
  - `bac2022c-sc-ex2` (red and black urn): 18 steps, 54 questions, 25 linked.
  - `bac2022c-ex4` (study of a function): 16 steps, 48 questions, 14 linked. For analysis, the automatic check of "a value of the question" sees almost nothing (the method graphs hold 0 and 1/2), so these answers were kept by hand off the parity verdict, the limit, f(0), the sign and the table; their examples use other functions.
  - `bac2022c-sc-ex2.test.ts` banned any question mark in its help file; it now allows only the one ending a prepared question, and checks the owner's banned words in the prepared questions and answers too.
  - Done so far: 4 of 9 exercises, 73 of 312 steps, 219 questions. Left: the three 3ème exercises (129 steps), then the two 4ème Maths analysis exercises (110 steps).
- 2026-11-23, the three 3ème exercises (the owner: "the next now ?"), written here, checks green, off `QUESTIONS_PENDING`.
  - `3s-se-denombrement-ex2` (reading club): 44 steps, 132 questions, 63 linked to a known mistake.
  - `3s-se-denombrement-ex1` (sets, factorials, binomial): 43 steps, 129 questions, 40 linked. The binomial and (n+2)!/n! steps have no value to check; their answers stay off the expansions themselves.
  - `3s-se-probabilites-ex2` (urn, three ways to draw): 42 steps, 126 questions, 58 linked. Examples use a 4 red / 5 white urn, which matches none of the exercise's values.
  - Done so far: 7 of 9 exercises, 202 of 312 steps, 606 questions. Left: the two 4ème Maths analysis exercises (110 steps).
- 2026-11-23, the two 4ème Maths analysis exercises (the owner: "whats next now ?"), written here, checks green. `QUESTIONS_PENDING` is now empty.
  - `4s-m-exp-ex1` (exponential, oblique asymptotes): 57 steps, 171 questions, 64 linked to a known mistake.
  - `4s-m-ln-ex1` (logarithm, asymptote, tangent): 53 steps, 159 questions, 32 linked.
  - The value check sees nothing in these two (their graphs hold 0 and 1), so the answers were kept by hand off every limit, sign, value, table, parity verdict, position and solution of the exercise; examples use other functions.
  - **Stage 2 done: all 9 exercises, 312 steps, 936 questions** (all `reviewed: false`). Next: stage 3, the reading by you or a Tunisian teacher, exercise by exercise.
