# Redesign « Cahier vivant »: build plan

Status: approved with the defaults (owner, 2026-11-22). Stages 0-8 built (D102-D105); night mode is a profile option (owner).
Mockups (the source of the look): https://claude.ai/artifact/26nMCsfAEACLdNknkwKk6E (11 screens, 3 rows, with notes).
It keeps everything built so far (D97 dock and keys, D98 voice, D99, D100 « Ma copie » in parts, D101 MathClair) and changes only how it looks, except where a stage says "behaviour".

## Rules for every stage
- Look only, unless the stage says otherwise. Every event, testID, a11y label and key keeps working.
- Values go in `src/theme/palette.ts` / `tokens.ts`; components keep reading tokens (no new literals).
- `contrast.test.ts` gets the new pairs; `readingSides.test.js` still passes (no physical left/right in app screens).
- After a shared piece changes (cards, buttons, keys, the dock), re-run the sanity screenshots on the iPhone 17 Pro (by UDID, `-devLlm off`) and compare before/after.
- `npm run check` green at the end of each stage. No commit unless the owner asks.
- Android: no blur, no shadows; measure the home and the lesson on a low-end phone before stage 8.

## Stages
0. **Clean base.** About 200 files are uncommitted (D97, D98, D100, D101, Mes erreurs, Formules, accounts). A restyle on top of them makes every diff unreadable. Commit that work first, by feature (the owner's call).
1. **Tokens.** Radii: card 14 → 22, button 12 → 16, chip 10 → 12, sheet top 28. Cards and quiet buttons lose their 1.5 border and use tinted fills (`penTint` #e6edfd, `paperSunken` #e3e9f5). Control edges stay where a control needs one (fields, keys at rest keep a fill). One `highlighterStroke` style (marker band behind a word). Every screen changes a little; this stage is checked on the sanity set.
2. **Home and tabs.** Bento home (1a): MathClair mark and wordmark, « Reprendre » card with the exercise's own figure and the question road, Mes erreurs / Formule du jour / Le prof tiles, chapters as a horizontal row, the code line. Floating dark tab bar. Files: `src/app/screens/home/`, `src/app/screens/tabs/`.
3. **Lesson frame.** Header with the step road (2a), « La copie / Le chemin / Trouvé » as one segmented control (`board/TabBar.tsx`), the « BUT » strip and the « Je ne sais pas ●○○ » pill. The dock (`src/lesson/worksheet/Dock.tsx`, `Worksheet.tsx`) is restyled only: borderless keys, pen-blue field, mic and « Valider » side by side. Voice panel (2e): the 3-state road above « Tu voulais dire : ».
4. **Help sheet (behaviour).** The 3 levels move from inline cards to a bottom sheet (2b) with the ladder shown at the top. Same content, same counting, same reveal after level 3. Needs the owner's yes on 2b.
5. **End of question.** « Question finie » card (2c): stamp on the last line, a one-shot burst of maths glyphs (Reanimated, about 0.6 s, skipped when "reduce motion" is on), the method as a « Fiche méthode » card, « Question suivante » / « Question semblable ».
6. **Chapters and the exam paper.** Route with stations (1b; « Bientôt » chapters on one line) and the bottom sheet « J'écris seul / Pas à pas » under the paper (1c).
7. **Le prof, Mes erreurs, Formules.** Restyle 3a-3c. The live widget inside the teacher's answer (3a) is behaviour and needs its own plan.
8. **Night mode.** A second token set (navy « tableau »), switched by the system setting and a toggle in the profile; contrast pairs tested for both. Last, because every screen must read tokens only before it can work.

Suggested order: 0, 1, 2, 3, then 5, 4, 6, 7, 8. Lesson and home first, because students spend their time there.

## Questions for the owner (default if no answer)
1. Do French screens read left to right (titles on the left, ← back)? Default: yes for the tab screens (Accueil, Formules, Mes erreurs, Chapitres); the lesson keeps its current sides.
2. Is the tutor called « Le prof » or « MathClair »? Today the lesson says « Le prof » and the Formules rail says « MathClair ». Default: « Le prof » in the lesson, the MathClair mark as its picture.
3. Is the end card called « Question finie » (D100) or « Question terminée » (3ème Card A)? Default: « Question finie ».
4. Commit the pending work before stage 1? Default: yes, feature by feature, before any restyle.
5. Should help be a bottom sheet (2b)? Default: yes.
6. Should the glyph burst play on every finished question, or only when it was written alone? Default: only when written alone.

## Progress
- 2026-11-22: stage 0 done (9 commits by area, local, not pushed). Stage 1 (tokens), stage 2 (home, tab bar) and stage 3 (sheet tabs, step card, «Je ne sais pas» pill, header, keys, dock corners) built, uncommitted, D102. Seen on the iPhone 17 Pro simulator (home; A1 pick step and calculation step with the dock; Mes erreurs, a probability step and the exam paper unchanged in behaviour).
- Left in stage 3: the step road in the lesson header (needs the step count from the road view), the voice panel's state road (2e).
- Next: stage 5 (end card), stage 4 (help sheet: behaviour), 6, 7, 8.
- 2026-11-22 later: stage 3 finished (header step road, voice road); stages 4 (help sheet), 5 (end card), 6 (chapters route, paper-first tiles) and 7 (Mes erreurs, Le prof, Formules) built, uncommitted, D102. Seen on the simulator: the help sheet at levels 1 and 2, the chapters route, the paper-first tiles, Mes erreurs, Formules. Not seen: the end card (the launch acts cannot finish the recipe step), the voice panel (no French on the simulator), Android.
- Stage 8 is bigger than planned: `color.ink` is a text colour and a fill; split the roles (8a), then the dark set chosen at launch (8b).
- 2026-11-22, owner's additions to do with the redesign: (1) the exam paper of any exercise can be opened without a subscription and without starting it; (2) an exercise already started shows « Recommencer » and « Continuer » (where the paper and the exercise are offered). Stage 8a (colour roles) first, then these two.
- 2026-11-22 later: stage 8a done (D103: colour roles apart, light unchanged, guard test). The owner's two additions done (D104: any exercise's paper; «Continuer» and «Recommencer» once started). Next: 8b, the night set chosen at launch, then a screenshot pass in night mode.
- 2026-11-22 later: stage 8b built (D105): the night set, on with `-devNight on`; following the phone's setting waits for the owner's yes on the screenshots.
- 2026-11-22 later: night mode is an option in the profile (owner): the switch saves the choice and restarts the app (our `AppRestart` module); it never follows the phone's setting.
