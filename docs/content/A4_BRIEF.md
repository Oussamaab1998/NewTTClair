# Brief for steps A4 and A5: write the exercise lists

Plan: `docs/CONTENT_PLAN.md`, steps A4 and A5 (decision D128). You are one of 14 writers. Each writer owns a set of chapter slots, listed under its unit name in `docs/content/A4_UNITS.json`. Other writers work in the same folder at the same time.

## Read first

1. `docs/content/SHARING.md`, all of it, including the last section «What the séries and devoirs changed». Where the two disagree, the last section wins.
2. `docs/content/sources/<track>.md` for every track in your slots. This is what real Tunisian devoirs and bac papers ask, chapter by chapter, with a «Proposed 3» for each chapter. Follow it.
3. One existing exercise file and its check script, for the format: `docs/exercises/3se/T1_CH05_NOMBRE_DERIVE.md` and `docs/exercises/3se/check_t1_ch05.py`.
4. For the Bac year: the bac paper notes. Bac Maths papers are in `docs/bac/maths/<year>-<session>.md`. For Sc. exp, Technique and Info, the papers are listed in section 5 of `docs/content/sources/4s-se.md`, `4s-st.md` and `4s-si.md`, with links.
5. The app exercises already built in your slots (`src/content/curriculumMap.json`, the `exercises` list of each of your chapters, and `docs/exercises/<ID>.md` where it exists).

## What to produce, per chapter slot

- **3 exercises:** one «basic», one «devoir» (a normal devoir de contrôle exercise), one «hard» (bac-style below the Bac, or the end of a devoir de synthèse).
- **A faded chapter needs only 1 exercise**, «devoir» level, built last. The faded chapters are:
  - 1ère: quart de tour, sections planes, exploitation de l'information;
  - 3ème: Maths statistiques; Info logique and systèmes de numération;
  - Bac: Maths coniques and statistiques; Sc. exp équations différentielles; Info probabilités and variables aléatoires.

  The list is in `tools/content/coverage.py`, FADED.
- **Bac year (tracks `4s-*`):** the «hard» exercise is **a real bac exercise of that section** (2022–2026 first, else 2018–2021) whose main chapter is that slot.
  - Transcribe its statement exactly from the official paper, then write our own corrigé and check script.
  - If that section never had a bac exercise on that chapter, write a bac-style one yourself and put `"bac_exception": "<why>"` on it.
- **Sharing (owner, D128):**
  - Write an exercise once and tag it for every slot of yours whose section's programme contains all of it, following SHARING.md and its filling rule:
    - the lightest group gets 3 core exercises;
    - each deeper group gets 2 of those + 1 of its own.
  - An exercise uses only notions that every section it is tagged for has already been taught (chapter order differs by section).
  - Tag only **your own** slots.
- **App exercises already built in your slots count.** List each in your index with `"source": "app:<id>"` and the level it plays. For one that is a bac exercise, add `"bac": "<track>:<paper>:<n>"`.

## How the exercises must look (Tunisian pedagogy, D128)

- **Like real devoirs of that class and section.** Use the question types, order, formats, notation and habits in the sources file. In particular:
  - a QCM or vrai/faux opener «avec justification» where that class uses one;
  - graph reading («nombre de solutions de f(x) = m», limits read on a curve);
  - figures and annexes where they are usual.
- **Stories only where real devoirs have them** (systems, statistics, some optimisation). No toboggans or grandes roues in analysis or geometry.
- **Never copy** a série or devoir exercise. You may use the usual function families and question chains, but write your own statement with your own numbers. Only bac exercises are transcribed, and only their statements.
- **French**, as in the exam: statements and corrigés in French. The derja explanations come later.
- **The corrigé** gives every step a student must write, as a teacher would accept it.

## Files (only your own; never edit another writer's files)

- **New exercises:** `docs/exercises/<year folder>/<your unit>/` (year folders: `1s`, `2sc`, `3s`, `4s`). One Markdown file per chapter or per topic, each with:
  - a header: chapter slots, programme pages, the sources it follows (ids from the sources file), tools allowed, notation, `reviewed: false`;
  - then «## Exercice N — title», the statement, «### Corrigé».
- **Check scripts:** next to them, `check_<name>.py`.
  - They recompute every value in the corrigés with exact fractions (or exhaustive counting for probability), with no network.
  - The last line printed is `all N checks passed`.
  - Run them with `python3 -I`.
- **Bac transcriptions** (Sc. exp, Technique, Info): one file per exercise, `docs/bac/<section>/<year>-<session>-ex<n>.md`. Sections: `sciences-experimentales`, `sciences-techniques`, `sciences-informatique`. Follow the format of `docs/bac/maths/2024-principale.md`: the source link, the exact statement, a questions table. Bac Maths exercises are already in `docs/bac/maths/`: point to them, and put your corrigé and check in your own folder.
- **Your index:** `docs/exercises/index/<your unit>.json`, a JSON list with one entry per exercise. The format is at the top of `tools/content/coverage.py`.
- **A5 units** (`1s-geometrie`, `1s-numerique`, `2s-tome1`, `2s-tome2`, and the 3ème units for the Sc. exp files in `docs/exercises/3se/`): you own the existing exercise files of your chapters.
  - Keep an existing exercise when the sources file says it matches real devoirs (list it in your index).
  - A story exercise may stay as the «basic» one if it fits; otherwise rewrite it or replace it.
  - Edit the existing files and their check scripts in place.
  - The 3ème Sc. exp files are owned by chapter:
    - T1 ch1–5 → `3s-analyse-a`;
    - T1 ch6–10 → `3s-analyse-b`;
    - T2 ch1–4 → `3s-geometrie-plan`;
    - T2 ch5–7 → `3s-espace`;
    - T2 ch8–10 → `3s-discret`.
  - Do not edit any README; the coordinator rebuilds them from the indexes.

## Tips from the two pilots (2026-12-07)

- **Write the check script before you trust a corrigé.** A pilot's check caught a wrong hand sum (Σxy) in a corrigé.
- **Bac PDFs:**
  - download them with `curl -sSL -o x.pdf https://www.sigmaths.net/sujetsbac/<file>.pdf` (file names in section 5 of `docs/content/sources/4s-*.md`);
  - their text layer is OCR noise, so **never transcribe from it**;
  - render each page as an image (`import pymupdf; doc[n].get_pixmap(dpi=110).save(...)`) and read the image;
  - use the text layer only to find which page an exercise is on;
  - keep downloads in your scratch folder.
- **The `bac` field and a `bac:` source** use `<track>:<year>-<principale|controle>:<n>`, for example `bac:4s-st:2025-controle:1`, the way `docs/bac/maths/` names its files.
- **The `file` of a bac exercise** points to our corrigé (a file in your folder that links the transcription in `docs/bac/<section>/`).
- **Layout that worked:** one Markdown per topic + one `BAC_<…>.md` holding only our corrigés of the transcribed bac exercises; one `check_*.py` per Markdown.
- **Tagging an exercise for a slot it truly belongs to is fine,** even beyond the 3 needed. For example, Maths teaches random variables inside its `probabilites` chapter.
- **Programme notions that real papers never ask** (for example the uniform law in Sc. exp): keep at most one question on them in a basic exercise; build the devoir and hard exercises from what the papers really ask.
- zsh prints `_encode`/`_decode` lines on every shell call: harmless.
- **A5 units:** put new exercises in the existing chapter files (as «Exercice 3», or in place of a replaced one), not in a new folder.
- **A story is «basic» only if its questions are basic.** A story at devoir or hard level that no real devoir has: shorten it to a basic one, or replace it.
- **The `file` field** is the plain file path; add `#exercice-N` when the file holds several exercises.
- **A faded chapter** may keep 2 exercises when both are already written and checked; do not write new ones for it.
- **Notation:** use the class habits (for example «I = B*C» in 1ère) in new exercises; leave kept exercises as they are.

## Done when

```
python3 -I tools/content/coverage.py --unit <your unit> --run
```

The command exits 0: every slot of yours is complete and every check script passes. Run it after every chapter, not only at the end.

## Rules

- Write only your own files (above). No git, no app code, no `npm`, no simulator.
- `reviewed: false` on everything.
- No teacher or student names anywhere.
- If something is unclear or a decision is the owner's, write it in your final report; do not guess silently.

## Final report (to the coordinator)

- slots done;
- exercises written, kept, rewritten;
- bac exercises transcribed;
- every `bac_exception`;
- anything you could not do;
- up to 3 questions for the owner, each with your default.
