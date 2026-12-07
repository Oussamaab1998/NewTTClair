# A6, job 2: transcriptions of the bac Sciences expérimentales papers, read against the PDF

Date: 2026-12-07. Folder: `docs/bac/sciences-experimentales/` (13 files).
Method: each paper was downloaded from the source link in its file header (sigmaths.net) and its pages rendered as images (pymupdf, 170 dpi, half pages). The statement, the header (points, pages, annexe) and the figure description were compared line by line with the image: numbers, signs, exponents, indices, interval brackets, letters, question wording and point values. The PDF text layer was not used.

**Summary: 1 file corrected (1 correction), 0 corrections marked ANSWER?.** Every statement matches its paper exactly. The one correction is in a figure description and changes no answer.

As an extra check, the paper's own numeric claims were recomputed in Python: the intervals for α and β in 2022 contrôle, 2022 principale, 2023 principale, 2023 contrôle and 2026 principale. All of them hold, so no paper has a typo to report.

## Per file

| File | Result |
|---|---|
| 2022-controle-ex4.md | no difference |
| 2022-principale-ex3.md | no difference |
| 2022-principale-ex4.md | no difference (the Figure 2 description also matches: α ≈ −1.8, β ≈ 1.2 on the x-axis, Δ, T_A, T_B) |
| 2023-controle-ex4.md | no difference |
| 2023-principale-ex2.md | 1 correction, see below |
| 2023-principale-ex4.md | no difference (the Figure 2 description also matches) |
| 2024-controle-ex3.md | no difference |
| 2024-principale-ex4.md | no difference |
| 2025-principale-ex2.md | no difference |
| 2025-principale-ex4.md | no difference (the Figure 2 description also matches: α ≈ 1.4, minimum (1 ; e), point (2 ; 3.7)) |
| 2026-controle-ex1.md | no difference (both tables, X, P and Y values, are exact; the Figure 1 description also matches) |
| 2026-principale-ex3.md | no difference (the annexe description also matches) |
| 2026-principale-ex4.md | no difference (the sign table also matches) |

### 2023-principale-ex2.md

- Annexe description (Figure 1, page 4/5): on the figure, M sits at about 0.4 units above I (measured: 87 px for a unit of 214 px at 300 dpi), not "environ 0.5". Corrected to "environ $0.4$". The value is not given in the statement, and B/ works with any b ≠ 0, so this changes no answer (not ANSWER?). It matters only if the app draws the annexe figure.

## Notes for the corrigé writers (not corrections; nothing to update)

- 2026-principale-ex4, question A3b: the questions table gives "α ≈ 0,70", while the paper asks to check 0.6 < α < 0.7 (α ≈ 0.697). The value is right, but writing it as 0.70 next to "α < 0.7" may confuse a student. "α ≈ 0.697" would be clearer.
- 2023-controle-ex4, question I1c: the paper's own wording is "la droite Δ : y = x est une direction asymptotique". The transcription copies it faithfully, and the table's reading (a parabolic branch in the direction of Δ) fits it.
