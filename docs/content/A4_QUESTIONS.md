# Questions from the 14 writers of A4/A5 (2026-12-07)

Each question has the writer's default. The defaults are in place now. A question marked **★** is one I think needs your own look; the others are small, and the default is safe.

## ★ Questions that set a rule for every chapter

1. **★ A Bac chapter that is never the main chapter of a bac exercise.** Continuité, dérivabilité, réciproques, primitives, étude de fonctions (all sections), intégrales and suites (Technique, Info), and équations à coefficients complexes are always parts of a bigger ln/exp/complex exercise. Two writers did it differently:
   - *Bac analyse A* and *Bac complexes* used, as the «hard» exercise, a real bac exercise in which that chapter is a real part.
   - *Bac analyse B* wrote its own bac-style exercise, marked as an exception.

   **Default: accept both as they are.** Both are real bac level. The first is more authentic; the second trains the chapter more directly.
2. **★ Story exercises that no real devoir has**, from the old lists:
   - *3ème analyse A* kept «voiture–antenne» and «toboggan» as «hard», with devoir-shaped exercises beside them;
   - *1ère numérique* dropped its stories (fête, photo, boîte, véhicules).

   **Default: as they are now.** Revisit the 3ème ones when those exercises are built in the app.
3. **★ Programme notions that real papers never ask:**
   - dénombrement in 2ème: none written;
   - cotangent in 2ème: left out;
   - the circular diagram in 1ère statistics: kept in the basic exercise;
   - the uniform law in Bac Sc. exp: one question in the basic exercise;
   - the binomial formula in the built 3ème Sc. exp exercise: left as it is.

   **Default: as listed.** In short: follow the papers, and keep at most one small programme-only question.
4. **★ App exercises counted in other sections' chapters.** A built Sc. exp exercise is also counted for Maths and Info when the content is identical, and the Maths bac exercises are also listed in the chapters they really use. **Default: yes.** The curriculum map stays as it is until the exercises are built (phase D).

## Smaller questions (default in place)

**1ère / 2ème**
- 1ère CH12 hard uses the sign of a product (ch. 10) before the sign table (ch. 13): acceptable, as the manual teaches signs in ch. 10.
- 2ème: three kept exercises are long and are labelled «hard» rather than shortened.
- 2ème «Un enclos» story kept as hard: 3 of 16 devoirs have the same type.
- 2ème: a telescoping sum at hard level is kept; it is guided.
- 2ème «droites et plans de l'espace» keeps its own 3 exercises, though devoirs only use it inside other chapters.

**3ème**
- Info sequences take «uₙ ≥ 0» as given: Info learns récurrence later.
- Info gets no trig-function study: none in 38 papers.
- Info trigonometry goes one step past cos 2x = c (cos 4x = sin x as the hard one).
- No extra «MA² + MB² + MC² = k» exercise for Maths/Sc. exp.
- The Sc. exp determinant definition was recalled from the textbook (the PDF was unreadable): **to confirm on the paper textbook.**
- Maths statistics (faded) reuses the Sc. exp devoir.
- Info systèmes de numération keeps one manual-style exercise.
- Technique produit vectoriel never names «produit mixte».
- A Maths produit vectoriel exercise is tagged for droites-plans-sphère, because of chapter order.
- New graph-reading exercises should become app exercises first (phase D).

**Bac**
- Technique droites-et-plans counts a bac exercise whose main chapter is the other space chapter: they are taught together.
- The 2019 Maths bac official correction swaps two homothety centres. Our corrigé gives the right ones and says so; there is no warning in the app.
- The only bac exercise on isométries is 2019 contrôle (a 3-point vrai/faux): kept.
- Coniques (faded) has one devoir-level exercise.
- Maths ln and exp keep all their built bac exercises (5 and 4).
- Volumes of revolution are left out everywhere.
- Étude de fonctions has no trig extra for Sc. exp/Technique before launch.

## Still to check (step A6)

- The 34 bac transcriptions were read from page images by the writers. **Someone must read them against the PDFs.**
- The units that did not run an independent re-solve still need one.
- Five did: 1ère géométrie and numérique, 2ème tome 2, 3ème géométrie plane and espace.

## Added by A6

5. **★ 3ème Maths: probabilités before dénombrement in the app's chapter order.** In `curriculumMap.json`, Maths has probabilités as chapter 12 and dénombrement as chapter 18. Real Maths devoirs ask probability questions «after counting questions on the same urn», and the other three sections put dénombrement first. **Default: keep the probability exercises with counting, and move dénombrement before probabilités in the Maths map when those chapters are built (phase D).**

6. **★ Bac exercises that use a later chapter.** A real bac exercise always mixes chapters: an integrals question inside an ln exercise, ln inside a sequences exercise. In the app's chapter order (Maths and Sc. exp do intégrales before ln and exp; Info does suites first), the «hard» bac exercise of a chapter often needs a chapter that comes later. **Default: the «hard» bac exercise may use any chapter of the year (the app marks it «révision», to be played once those chapters are seen); the basic and devoir exercises use only what is taught by then.** The Bac analyse B writer fixes its integrals exercises for Maths and Sc. exp to follow this.
