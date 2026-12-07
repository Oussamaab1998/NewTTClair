# Brief for step A3: what Tunisian teachers really give, per chapter

Plan: `docs/CONTENT_PLAN.md`, step A3 (decision D128). Read `docs/content/SHARING.md` first: it says which chapters each section has and what the official programme (2006) asks.

## Goal

For your classes, find out from real séries and devoirs available online what is actually asked in each chapter:
- the question types;
- their usual order inside an exercise;
- the formats (QCM, vrai/faux, «Montrer que», tables to fill, graphs to read);
- the notation;
- the level.

This decides which 3 exercises each chapter gets (step A4). Exercises must look like what a student meets in class and in the bac.

## Where to look

Prefer recent years (2018 and later); the programme was lightened after 2020.
- **devoir.tn:** séries, devoirs de contrôle and devoirs de synthèse, sorted by year, section and subject. The paths look like `https://www.devoir.tn/secondaire/Doc/3-ème-années/Sciences-Techniques/Mathématiques/Devoirs/...`
- **sigmaths.net:** séries and devoirs, plus the CNP textbooks (`https://www.sigmaths.net/manuels/…`).
- **tadris.tn.**
- **Official lightened programmes** (allègement, 2020–2022), if you find them: note what was dropped for your classes.
- **For the Bac papers:** the official papers of your section, sessions principale and contrôle, 2022 to 2026.

Read whole PDFs, not search snippets.
- **How many:** at least **10 devoirs per class** (contrôle and synthèse, spread over the school year, at least 6 of them from 2018 or later), plus séries for the chapters the devoirs rarely reach.
- **Coverage:** every chapter of your classes must be covered by at least 2 sources. If a chapter has fewer, say so.
- **Scans:** if a PDF is a scan you cannot read, render pages as images and read them. If even that fails, skip it and say so.

## Rules

- **Never copy exercise text** into our files. Write the question types in your own words, short (for example «tableau de variation d'une fonction rationnelle, puis position relative avec une droite»). A formula may be quoted when it is the point (for example «u(n+1) = (2u(n)+1)/(u(n)+2)»).
- **No personal names** of teachers or students in our files. A school or region name may stay inside a link; do not repeat it in the text.
- **Write only your own file(s)** (named below). Do not edit any other file and do not run git. Other sessions work in the same folder.
- **Do not save PDFs** in the project. Keep any download in your own scratch folder.
- **Be honest:** when you are unsure, write «unsure» and why. Never fill a gap with a guess.

## Output: one file per class, `docs/content/sources/<track id>.md`

In English, plain words, with these sections:

1. **Sources read.** A table of every source: title as shown, kind (série / contrôle / synthèse / bac), school year, link, chapters it covers.
2. **Per chapter**, using the chapter ids of `src/content/curriculumMap.json` for your track:
   - **Question types seen**, most frequent first, with how many sources had each one (for example «sign of f′ then tableau de variation: 7/10»);
   - **Typical exercise shape:** how an exercise on this chapter usually starts, goes on and ends, its length and points;
   - **Formats:** QCM, vrai/faux, graph reading, figure, annexe to fill;
   - **Notation and words** used by teachers that differ from the textbook or from other sections;
   - **Level:** what a «basic», a «classic devoir» and a «hard / bac-style» exercise look like in this chapter;
   - **Proposed 3 exercises** for A4: three lines describing the basic, devoir and bac-style exercise. For a chapter that SHARING.md marks as shared, say whether your sources confirm the sharing or show a real difference.
3. **Answers to the «To check» items of SHARING.md** that concern your classes, each with the source that settles it.
4. **Mixed chapters:** which chapters teachers usually combine in one exercise (for example ln + suites + intégrales).
5. **Bac year only:** for your section, a table of the bac papers 2022–2026 (principale and contrôle):
   - for each paper: its link, and for each exercise its points, main chapter id, other chapters, and one line in your own words;
   - write «not found» for a paper you could not find.

   This is an overview only; no full transcription.

Keep each class file under about 2,500 words; tables are fine. At the end of your report to the coordinator, give the 3 most surprising things you found (things the programme does not tell).
