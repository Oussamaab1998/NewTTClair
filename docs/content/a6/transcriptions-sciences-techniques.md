# A6, job 2: bac transcriptions read against the papers, Sciences techniques

Read on 2026-12-07. Each paper was downloaded from the sigmaths link in the file header and the exercise pages (and annexes) were rendered as images at 130 dpi, with 300 dpi zooms on dense formulas. The PDF text layer was not used.

Every number, sign, exponent, index, interval bracket, letter, question wording, point value and figure description was compared.

**Totals: 12 files read, 1 file corrected, 0 corrections marked ANSWER?.**

## Per file

| File | Paper, pages | Result |
|---|---|---|
| 2022-controle-ex3.md | t_c_2022, p. 2 | no difference |
| 2022-controle-ex4.md | t_c_2022, p. 3 + annexe p. 5 | no difference (see note 1) |
| 2022-principale-ex1.md | t_p_2022, p. 1 | no difference |
| 2023-controle-ex3.md | t_c_2023, p. 2 | no difference |
| 2023-principale-ex1.md | t_p_2023, p. 1 | no difference |
| 2023-principale-ex4.md | t_p_2023, p. 3 + annexe p. 4 | no difference |
| 2025-controle-ex1.md | t_c_2025, p. 1 + annexe p. 4 | no difference (see note 3) |
| 2025-controle-ex2.md | t_c_2025, p. 1-2 | no difference |
| 2025-controle-ex4.md | t_c_2025, p. 3 | no difference |
| 2026-controle-ex3.md | t_c_2026, p. 2-3 | no difference |
| 2026-principale-ex2.md | t_p_2026, p. 2 | 1 correction (header only, see below) |
| 2026-principale-ex4.md | t_p_2026, p. 3-4 + annexe p. 6 | no difference (see note 2) |

## Corrections

### 2026-principale-ex2.md
- Header: the paper says the pages 5/6 and 6/6 are « à compléter et à rendre avec la copie ». The file said « à rendre avec la copie ». Fixed. This cannot change an answer.

## Notes for the corrigé writers (no edit needed in the transcriptions)

1. **2022-controle-ex4, question 4b.** The paper really prints $f(x)-\left(x+\frac2e\right)=\frac2x(e\ln x-x)$. The correct identity is $\frac{2}{e\,x}(e\ln x-x)$, so the factor $e$ is missing from the printed denominator. The transcription keeps the printed form and already has a remark on it. The corrigé (`docs/exercises/4s/4s-analyse-b/BAC_ST.md`) must keep treating it as a misprint. The conclusion of 4d does not change.
2. **2026-principale-ex4.** The misprints that the header says were kept as printed (« la Tangente », « Par intégration par partie ») are really on the paper. I also checked the values: $J=\frac12\lambda^2-\lambda^2\ln\lambda-\frac12$ and the identity of 8a both hold, and $\lim_{\lambda\to0^+}A(\lambda)=\frac34$.
3. **2025-controle-ex1, annexe.** On the vertical axis only 6 to 10 are numbered. The bottom of the axis is unnumbered and sits at $T=5$, measured from the grid spacing. The file's description (graduated from 5 to 10, origin at (5 ; 5)) is therefore correct.
