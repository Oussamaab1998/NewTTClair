# UX test — first-time student, 2 analysis exercises (2026-11-24)

Persona: «Yassine», 4ème Maths (bac), medium level. Knows ln/exp limits roughly, makes sign slips, never saw the app.
Device: iPhone 16e simulator (7B5AAEAC), fresh install, debug build, live AI (real key), no dev flags.

## Timeline (time · screen · what I did · what I felt)
- 11:05 fresh install, debug bundle load (dev only).
- Onboarding 1 (class): RTL grid of French cards (1ère top-right, 2ème top-left...) ; page dots RTL (active dot right). Continuer active with nothing picked -> derja error "اختار القسم والشعبة" (OK). Picking Bac reveals section cards. OK.
- Onboarding 2: "MathClair" shown twice (logo + blue label). Card title "Exercice\n4" orphan number. Animated timeline; no action needed (read + Continuer).
- Onboarding 3: shows a written line ✗ -> hint -> arabizi question pill "ama fama zouz kour fihom 0 ?" (looks like a tappable button; isn't). After auto-scroll the big Arabic headline slides UNDER the header ("Passer / MathClair") -> overlapping text.
- Home: French LTR (after RTL onboarding). Hero "Étude d'une fonction" (bac2022c ex4) + warm-up promise. "3 exercices ouverts sur 9" (Bac Maths sees only 4 exercises in its chapters -> 9 is confusing). Chapters: ln (1), exp (2), proba (1); 14 "Bientôt" chapters incl. Continuité et limites, Dérivabilité.
- Warm-up (5 q): no right/wrong feedback per answer; total grew 4 -> 5 after my wrong answer (lim e^-x -> I chose +∞) ; "Je ne sais pas" just skips. End: "Très bien !" even after 1 wrong + 1 don't-know; never tells me e^-x -> 0 or e^-3 > 0. Misconception left uncorrected.
- Prompt of warm-up Q1 "هاذي la fonction:" has no question verb.
- Ex4 Q1 (parité) — J'écris seul: ~1.5 s with no feedback after tapping the card (pressed state only). Solo sheet: sticky BUT card + tabs + keypad leave ~1/3 screen for work. After step 1 (sentence) the next step (Le calcul) is hidden under the keypad, no auto-scroll.
- No `f` key: cannot write "f(−x) = …" as on paper; lines are bare expressions. Accepted.
- Line 1 e^-x/(1+e^-2x) -> neutral ○ (no ✓) until line 2; then both ✓. Line 2 e^x/(e^2x+1) ✓. Conclusion picker (3 sentences) ✓. "Question finie". Never had to write "= f(x)".
- Ex4 Q2 (lim +∞) — Pas à pas: opens straight on a typing task "اكتب la fonction بكتيبة أخرى" with a "0" chip in the pieces row (the answer itself offered as a piece).
- WRONG line e^x/e^2x: "Le prof écrit…" ~5 s (keypad locked), then red card "السطر هذا موش كيف اللي قبلو: شوف اللي تحت خط الكسر" (good, specific). Dev badge deep:undiagnosed $0.0000.
- The wrong line then stays in "الكتيبة" with the SAME neutral ○ as a good intermediate line (no ✗) -> confusing.
- "Je ne sais pas" -> help level 1 inserted ABOVE my old line/error, out of view; must scroll up. Help 1 = text + 2 rules (e^a/e^b, 1/e^a). No visual.
- Debug-only LogBox toast "Open debugger to view warnings" = "Unsupported dashed / dotted border style".
- Des questions ? (3 prepared) -> "علاش ما نعوّضوش بزائد ما لا نهاية طول؟" answer is instant, explains FI but not HOW to rewrite. "Ça t'a aidé ? Non" -> nothing happens.
- Explique autrement (AI, live): ~15–20 s, skeleton "Le prof prépare une autre explication · Avec ton échauffement et tes erreurs". Answer: runners analogy + "هكا: 1/e^-x" (no context) + e^x/e^x = 1 + "exponentials with negative exponent whose limits we know" — but my warm-up showed I do NOT know lim e^-x. Claims "Tient compte de : Ton échauffement" yet relies on the exact thing I got wrong. No curve/visual.
- Reading window between sticky BUT card (≈ top 300 pt) and bottom bar (≈ 150 pt) is ≈ 330 pt of 844 -> long answers need 3–4 scrolls.

## Visual components that would have helped but were not used (owner request 2026-11-24)
- Warm-up lim e^-x (I answered +∞): a 2-second curve of e^-x going to 0 would correct it; nothing shown.
- Warm-up sign of e^-3: the e^x curve always above the axis.
- Ex4 Q1 parity: the curve of f symmetric about (Oy) — never shown, solo or after "Question finie".
- Ex4 Q2 lim +∞: help 1, prepared answer and AI "Explique autrement" are all text; a curve of f flattening to 0, or e^x vs e^2x race plot (the AI's own "two runners" analogy begs for it).

## Ex4 Q2 continued (guided, 11:30–11:39)
- Empty-slot line -> instant local note "فمّا خانة فارغة (معلّمة)" with slot highlighted. Good.
- Correct rewrite e^-x/(1+e^-2x) -> silently moves on (no ✓ / praise), collapses into "الكتيبة ✓" header.
- Next step "Pourquoi: كل exponentielle اللي l'exposant متاعها سالب تمشي للصفر" asserted as known — the exact fact my warm-up got wrong.
- New keypad for the value step: inline calculator INSIDE the card (different from bottom keypad). Its last 2 rows (0 , = / e □ⁿ ln) are below the fold; "=" not visible until scroll. No ∞ key, so a student who believes e^-x -> +∞ cannot even express it.
- Fast taps drop keys: "+" right after a digit lost twice; worked when tapping slowly (~0.6 s).
- WRONG 1/(1+1) (no "="): ✗ + format-only note "زيد علامة «يساوي» والنتيجة بعد الحساب" — doesn't name the real error.
- WRONG 1/(1+1)=1/2: ✗ + very good local diagnosis "الحساب صحيح، أما هذا في الصفر…" + yellow card comparing goal lim f = 0 with my 1/(1+1)=1/2. Wrong lines now marked ✗ here (but ○ in the rewrite step — inconsistent).
- Je ne sais pas -> "L'idée · Pour démarrer" (lim e^-x = 0) inserted far ABOVE (2 screens up) — student taps at bottom, sees nothing change at bottom.
- Correct 0/(0+1)=0 -> moves on. Meaning step: 3 text choices (x=0 / y=0 asymptote / crosses axis). Wrong pick -> instant good hint "la variable تكبر برشا، موش تقرب للصفر: الخطّ أفقي ولا عمودي؟", wrong option greyed. Correct pick moves on.
- Recipe step (choose 3–5 sentences & order) — includes distractor "l'exponentielle اللي l'exposant متاعها سالب تكبر بلا حدّ" (= my misconception). OK.
- Questions semblables "seul, sans aide": g(x)=e^2x/(1+e^4x) — keypad has NO e / x / power, only digits -> can only write 0/(0+1)=0 -> ✓ accepted (no rewrite or interpretation needed).
- Second similar h(x)=e^2x/(1+e^2x) (limit 1): I wrote 0/(0+1)=0 -> GREEN ✓ again. "J'ai fini" -> AI (light, $0.0017) note talks about my OLD line 1/(1+1) and says "we haven't finished the similar question", while UI shows "Questions semblables ✓". The wrong h answer is never flagged. Review card for g says "هذا السطر يحسب: lim f" (should be lim g).
- End: "Une erreur à revoir" cards (Tu as écrit / Correction / Revoir / Toutes mes erreurs), "Ajoutée à Mes erreurs" (2 errors). Good.
- Guided Q2 = 6 stages (rewrite, result, meaning, recipe, 2 similar) ≈ 9 min for one printed question.

## More visual-component gaps
- Q2 meaning step (asymptote y=0 vs x=0): the ideal place for the curve; 3 text options only.
- Q2 "L'idée" (lim e^-x = 0): text + formula only.
- Similar question h (limit 1): a curve would show 1 vs 0 at a glance and catch the copy-paste answer.
