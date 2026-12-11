# What to give the other AI

The test exercise is **`3s-derivee-ex3`** (ours, «Ready»), rebuilt by the other AI under the id **`3s-derivee-other-ex3`**. The brief is `PROMPT.md`; how to judge the result is `COMPARE.md`.

## Variant A (an agent with a checkout)

Give it **no upload**: only the brief (PROMPT.md, variant A) and the path of the test worktree made as `COMPARE.md` says («Before the test»), with our built exercise taken out by `hide_target.py`. It reads the repo itself; section 4 of its brief names what to read, in order.

## Variant B (a chat AI): the 7 files of `bundle/`

Upload these 7 files with the brief (PROMPT.md, variant B). Each is several repo files merged, each part starting with «===== FILE: <repo path> =====», so the upload stays at 7 files whatever the chat's limit.

| # | Bundle file | Size | Repo files in it | Why |
|---|---|---:|---|---|
| 1 | `1_RULES.md` | 105 KB | `docs/NEW_EXERCISE.md`, `CLAUDE.md`, `docs/DERJA_PASS.md`, `docs/DECISIONS.md` (D99, D100, D107, D109, D111, D113, D114, D122, D123, D125, D128 only), `docs/content/SHARING.md` (up to «4ème année»), `docs/HELP_KINDS_PLAN.md`, `docs/WARMUP.md` | How an exercise is built, stage by stage, and every rule our builders follow: the RTL rules, the derja words, the help kinds, the warm-up, the sharing between sections. Without it the result cannot pass. |
| 2 | `2_SOURCE.md` | 20 KB | `docs/exercises/3se/T1_CH06_FONCTION_DERIVEE.md` (chapter header + «Exercice 3» with our corrigé), `docs/exercises/3se/check_t1_ch06.py`, its 9 rows of `docs/content/b1/3s-analyse-b.json` (`"exercise": "3sab-fd-3"`) | The exercise itself, its exact values, and which template each question fits: the same starting point our builder had. |
| 3 | `3_CAPABILITIES.md` | 44 KB | `docs/content/B1_CAPABILITIES.md`, Part 1 only («what the app can do today») | The templates and their args, the line kinds, the keys, the components. It cannot read the code that decides this, so this is its map of what is allowed. |
| 4 | `4_MODEL_PLAN.md` | 15 KB | `docs/exercises/4S-LN-EX2.md` | A finished plan doc (stage 0 plan + «Tutor notes») of another exercise: the model for its own plan doc. |
| 5 | `5_MODEL_EXCERPT.json` | 127 KB | from `4s-ln-ex2` (another exercise, «Ready»): the exercise JSON with 3 questions whole (lxB1a a limit, lxB2c a relation, lxB3b a tangent) and only the method graphs of the other 10; its whole misconceptions file; the maps overview and those 3 maps; those 3 help entries and the glossary | The exact shape of every file it must write, on the same templates as the target (a whole exercise is 1.5 MB, too big for a chat). |
| 6 | `6_SCHEMAS.ts.txt` | 83 KB | `src/content/schema.ts`, `src/content/help/schema.ts`, `src/hybrid/tour/schema.ts`, `src/components/contract.ts`, `src/components/analysis/schemas.ts` | The zod schemas the files must pass (strict objects), and the props of the analysis pictures. |
| 7 | `7_TEMPLATES_AND_CHECKS.ts.txt` | 101 KB | `src/method/templatesFunction.ts`, `templatesLimit.ts`, `templatesRelation.ts`, `src/content/clarity.ts`, `src/ai/prompt/lexicon.ts`, `src/content/help/checks.ts` | The six templates the exercise uses, the refused words, and the help rules: what our stage checks apply, so it can check itself before sending. |
| | **total** | **496 KB** | | Roughly 150,000 tokens. |

**If the chat cannot take it all:** files 1, 2, 3 and 5 are the core (about 300 KB): without them it cannot build. Files 6 and 7 are reference it searches; file 4 can go if needed (the brief describes the plan doc). A chat that reads uploads by search rather than whole will miss rules: say so in the comparison.

**Rebuild the bundle** after any of those repo files changes (the batch is still writing docs): `python3 docs/content/other-ai-test/make_bundle.py`. It writes only into `bundle/`, prints the sizes, and fails if a guard finds a target file, a key-shaped string, or a PDF.

## Never give

- **Our built files of the target**: `src/content/exercises/3s-derivee-ex3.json` and `.misconceptions.json`, `src/content/trips.3s-derivee-ex3.json`, `src/content/help/3s-derivee-ex3.json`, `src/hybrid/conductor/3s-derivee-ex3.play.test.ts`, `docs/exercises/3S-DERIVEE-EX3.md` (the plan: it holds the whole question split), `TUTOR_NOTES['3s-derivee-ex3']` in `src/ai/packs/notes.ts`, and the generator folder `fd3/` in the batch's side-session notes. It would copy them, and the test would measure nothing.
- **Keys**: `src/config/llmLocal.generated.ts`, any `.env*` file, anything from `server/` with a secret. (A git worktree does not contain the ignored key file; check before giving any other copy.)
- **`.claude/`** (sessions, settings, memory) and the side-session notes folder.
- **Personal data**: the owner's name or e-mail, student test reports (`docs/ux-test-*`, `docs/content/sim-*`), account or server data.
- **PDFs** and other large files (`docs/bac/**/*.pdf`, scans): not needed, and the disk is nearly full.
- Text from séries or devoirs found online (`docs/content/sources/` notes are about them; not needed here).

## The scripts in this folder

| Script | What it does |
|---|---|
| `make_bundle.py` | Builds `bundle/` from the repo files above (read-only on the repo). |
| `hide_target.py --root <worktree>` | Variant A: removes our built `3s-derivee-ex3` and its registration from the TEST worktree. Refuses the main folder. |
| `assemble.py build <replies> --root <worktree>` | Variant B: turns the saved replies into the exercise's files under `3s-derivee-other-ex3`. Refuses the main folder unless `--shared-ok`. |
| `assemble.py clean --root <checkout>` | Removes exactly the `3s-derivee-other-ex3` files (refuses any id without «other»). |
| `compare.py --ours <main> --theirs <worktree>` | Puts the two side by side: totals, each question's template, cards and help, and the share of sentences copied word for word. Read-only. |

Tested on 2026-12-08: `hide_target.py` on a scratch copy of `src/` (the catalog still loads, `4s-ln-ex2` stages 1 to 3 pass, the target is gone); `assemble.py split` then `build` of our own `3s-derivee-ex3` gives the same four JSON files and plan, and its stages 1 to 3 pass; `compare.py` of `3s-derivee-ex2` against `3s-derivee-ex3` (two of our exercises written apart) gives 7% shared sentences.
