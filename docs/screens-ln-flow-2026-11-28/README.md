# ln exercise flow — screenshots for review (2026-11-28)

Exercise: «Logarithme, asymptote et tangente» (4s-m-ln-ex1), question 1.a.
Device: iPhone 16e simulator (iOS 26), debug build, tutor language: Derja (one screen in FR).
Played as a first-time student who makes mistakes on purpose.

The black badge at the top left («instant:… $0.0000») is a debug-only panel. Students never see it.

## What was done on each screen

| # | Screen | What the "student" did |
|---|---|---|
| 01 | Chapter page | Opened «Fonction logarithme népérien» |
| 02 | Warm-up intro | Started the warm-up |
| 03 | Warm-up Q2 | Answered Q1 (ln x / x at +∞) wrong with +∞; the app moved on without feedback |
| 04 | Warm-up Q4 (tangent) | Q2 right, Q3 «Je ne sais pas», then Q4 answered with the swapped formula |
| 05 | Warm-up end | «Très bien !» after 2 wrong answers and 1 «Je ne sais pas» |
| 06 | Exercise board | Question 1.a, choice of «Pas à pas» or «J'écris seul» |
| 07 | 1.a step 1 | Pick: where does each term go |
| 08 | 1.a step 1, wrong pick | Picked «ln 0 = 0» → feedback |
| 09 | Same, in FR | Switched the Derja/FR chip |
| 10 | Help level 1 «L'idée» | Tapped «Je ne sais pas» |
| 11 | «Des questions ?» | Opened a prepared question and its answer |
| 12 | 1.a step 2 | Write the limit line with the keypad |
| 13 | Keypad | φ(x) went *under* «lim» (inside x → 0⁺) |
| 14 | Wrong line typed | lim φ(x) = +∞ (sign wrong) |
| 15 | Wrong-line feedback | «الإشارة مقلوبة…» |
| 16 | Correct line accepted | Step 3: the meaning on the curve |
| 17 | Step 4: «Ma recette» | Choose 3–5 sentences and order them |
| 18 | Recipe | Chose a false sentence first («ln near 0 goes to 0») |
| 19 | Recipe recap | The recipe with the false sentence gets a blue ✓ |
| 20 | Recipe clean version + similar question | «La recette propre» and «A vérifier», then the similar question (g) |
| 21 | Similar question, wrong line | lim g(x) = −3 (forgot ln x) |
| 22 | «J'ai fini» | «Le prof écrit…» waiting |
| 23 | After the wrong similar line | A new similar question (h) appears, with a reply about g |
| 24 | Rest of that reply | AI-written message with its «written by AI» label |
| 25 | Question finie | After answering h correctly |
| 26 | Board, next question | 1.a at +∞ |
| 27 | «J'écris la solution seul» | Empty «Ma copie» |
| 28 | Solo, wrong line | lim φ(x) = +∞ at +∞ → feedback |

## What I noticed while playing (for the reviewer to confirm or not)

Content / wording
- 05: «Très bien !» after 2 wrong answers and a «Je ne sais pas» sounds false.
- 03: in the warm-up, a wrong answer gets no feedback at all (by design, but the student may not know it was wrong).
- 15 and 28: «الإشارة مقلوبة… قاعدة الإشارات في الضرب والقسمة»: the line is a sum or difference (ln x − x + 1), not a product, so the multiplication/division sign rule doesn't fit.
- 19 and 20: a false sentence in «Ma recette» still gets a ✓. It is only marked softly under «A vérifier» (which should be «À vérifier»).
- 26: two different items are both labelled «1.c», and the «0» in «x > 0» is underlined.
- 25: the next-question button says «Question suivante 1.a» even though the student just finished 1.a (it is the +∞ half of 1.a).
- 23: after the wrong similar answer, the reply talks about g(x) and quotes the student's old φ line (+∞), not the −3 line. Meanwhile a third function h appears. This is confusing: three functions (φ, g, h) in a row.

UX
- 13: in the keypad, after «lim» you cannot leave «x → 0⁺» from the f(x) tab: φ(x) lands under the lim. The «→» key that gets out is only in the «123» tab.
- 21: when the keypad is open on the similar question, it covers the question text (g(x) = …).
- 21–22: the student's line is echoed in plain text form «lim(x→0⁺)g(x)=-3» above the nicely rendered line.
- 11: «Je reprends ma ligne» is shown on a pick step, where there is no line to go back to.
- 07–09: in the «Le chemin» box, «termes الـ» / «ال termes» reads badly in Derja (the article is split from the word).
- 08: after a wrong pick, the chosen card shrinks to half width and moves to the left.

Test notes
- One AI call was made by mistake (screens 22–24, $0.0021). The lesson board ignores `-devLlm off`, so I relaunched with `-devMover slow` from screen 25 on. When the board resumed after the relaunch, the AI reply from screen 23 was not in view. I did not scroll up to check whether it was still there.
- Taps sometimes needed a second try on the simulator. That is the automation, not the app.
