# A6 Job 1: re-solve of unit `4s-analyse-b` (Bac: intégrales, ln, exp, suites)

Index: `docs/exercises/index/4s-analyse-b.json`. Done 2026-12-07. `reviewed: false`.

Re-solved from the statement only, then compared with the corrigé: 21 exercises (11 `own`, 10 `bac:`). The 12 `app:` entries were skipped, as the brief says. For the 10 bac exercises the statement is the transcription in `docs/bac/<section>/` (read as it stood on 2026-12-07; another reader is checking it against the PDFs).

Every number, limit, sign table, tangent, integral, threshold and bracketing was recomputed in `python3 -I` (exact fractions for the sequences, Simpson for the integrals, bisection for the roots), in the scratch folder.

## Counts

| WRONG | GAP | TOOL | STATEMENT | LEVEL |
|---|---|---|---|---|
| 1 | 2 | 11 | 1 | 4 |

**Where the order of chapters comes from (for every TOOL line).** `src/content/curriculumMap.json` (it follows the CNP textbooks) and `docs/content/SHARING.md`:
- **M and SE:** limites, **suites (2nd chapter)**, dérivabilité, réciproques, primitives, **intégrales**, **ln**, **exp**. So M and SE meet integrals **before** ln and exp.
- **ST:** … primitives, ln, exp, **intégrales**, **suites (last)**.
- **SI:** **suites (first)**, limites, continuité, dérivation-primitives, étude, ln, exp, **intégrales**.

`SHARING.md` only says «ST does integrals after exp and sequences last, and SI does sequences first». It does not say that M/SE do integrals before ln and exp, and that is where most TOOL lines come from.

---

## 4sab-ln-1 (basic, own)

nothing found.
(Recomputed: S = {2}; [1, 3[; {1/e, e²}; minimum 2 − 2 ln 2 ≈ 0,614 at x = 2; T: y = −x + 2; 0 / 1 / 2 solutions of f(x) = m.)

## 4sab-ln-2 (devoir, own)

nothing found.
(Recomputed: g(1) = 0; f′ = g/x²; minimum f(1) = 0; T: y = x − 1 − 1/e; f(e) = e − 1 − 1/e ≈ 1,350.)

## 4sab-exp-1 (basic, own)

GAP: Q2c, corrigé. It writes «e⁻ˣ → +∞ et 1/x → 0⁻, donc 2e⁻ˣ/x → −∞». That is a product (+∞) × (0⁻), an indeterminate form, so the step as written would lose marks. The justification a teacher expects: put t = −x → +∞, so 2e⁻ˣ/x = −2eᵗ/t, and use lim eᵗ/t = +∞ (also −1/x → 0). The result −∞ is right.

## 4sab-exp-2 (devoir, own)

nothing found.
(Recomputed: f′ = e⁻ˣ g; f″ = (2 − x)e⁻ˣ; I(2 ; 2 − 2e⁻²); T: y = (1 + e⁻²)x − 4e⁻²; f(1,3) ≈ 0,946, f(1,4) ≈ 1,055, f(−0,8) ≈ 0,980, f(−0,9) ≈ 1,314.)

## 4sab-int-1 (basic, own)

TOOL: Q1a, Q1b, Q2a, Q2b, Q3. The integrands use e^{x²+x}, (ln x)/x, x eˣ, x ln x and (1 − x)eˣ. The exercise is tagged `4s-m.integrales` and `4s-se.integrales`, but in the textbook order M and SE do integrals **before** ln and exp. ST and SI are fine (integrals after exp). A4 rule: «only notions every tagged section has been taught».
(Values all agree: e² − 1; 1/2; 5/2; 1; (e² + 1)/4; 4(e − 2) ≈ 2,873 cm².)

## 4sab-int-2 (devoir, own)

TOOL: Part A (I = ∫ eˣ/(eˣ + 1), J, ln(3/2), ln(4/3)) and Part B (f = (ln x)/x², A(λ), lim (ln λ)/λ). Same reason as 4sab-int-1: tagged for M and SE, which have not been taught ln or exp when they do integrals.
(Values agree: ln(3/2), ln 2, ln(4/3) ≈ 0,288, (ln 2)/3 ≤ J ≤ (ln 2)/2, A(λ) = 1 − (1 + ln λ)/λ, A(e) = 1 − 2/e, limit 1.)

## 4sab-int-3 (devoir, own)

TOOL: two reasons.
- Part A uses ln t, and Part B uses I₀ = ln 2. M and SE have not been taught ln when they do integrals.
- Part B (I_n decreasing, bounds, gendarmes, lim I_n, lim n·I_n) needs sequences. The exercise is tagged `4s-st.integrales`, and ST does sequences **last**, after integrals.

LEVEL: tagged devoir, but Part B (Q5: 1/(2(n + 1)) ≤ I_n ≤ 1/(2n), then lim n·I_n) is what the A3 sources call the «hard» integral exercise («recurrence + lim n·I(n)»). The whole exercise is 4 + 12 sub-questions. It fits hard better than devoir.
(Values agree: F′ = 0, I₀ = ln 2, I₁ = 1 − ln 2, I₂ = ln 2 − 1/2, limits 0 and 1/2.)

## 4sab-int-4 (hard, own, ST/SI)

TOOL: Part B (I_n decreasing, bound e²/(n + 1), gendarmes, lim I_n, lim n·I_n) needs sequences. ST does sequences **last**, after integrals. SI is fine (sequences first). The A3 sources also show integral sequences in only 2 of 16 ST devoirs and 0 of 9 ST bac papers.
(Values agree: A(n) = 1 − (n + 1)e⁻ⁿ → 1; I₀ = (e² − 1)/2; I₁ = (e² + 1)/4; I₂ = (e² − 1)/4; n·I_n → e².)

## 4sab-sui-1 (basic, own)

nothing found.
(u₁ = √7, u₂ ≈ 3,455; 0 < u_n < 4; limit 4. For SI, sequences are the first chapter, so «f continue ⇒ ℓ = f(ℓ)» in Q4 has to be the admitted rule of the sequences chapter; that is the B9 core, so it is not a finding.)

## 4sab-sui-2 (devoir, own)

nothing found.
(u₁ = 7/4, u₂ = 23/11, v₀ = 1/5, raison −1/3, S_n = (3/20)(1 − (−1/3)^{n+1}) checked with exact fractions, limit 2 and 3/20, smallest n = 7 since 3⁷ = 2187 > 2000 > 729.)

## 4sab-sui-3 (hard, own, M/SE)

nothing found.
(a₁, a₂, a₃ = 2, 5/2, 8/3; b₁, b₂, b₃ = 3, 11/4, 49/18; b_{n+1} − b_n = −1/(n(n + 1)(n + 1)!) checked for n = 1..7 in exact fractions; a₅ = 163/60, b₅ = 1631/600, amplitude 1/600; with n = 4 the amplitude 1/96 is indeed too large.)

## 4sab-bac-se-int (hard, bac SE 2022 principale, ex. 3, 4 pts)

Solved: K₁ = ½ ln 2, K_{n+2} + K_n = 1/(n + 1), K₃ = 1/2 − ½ ln 2, 0 ≤ K_n ≤ 1/(n + 1), I_n = (ln 2)/(n + 1) − 2K_{n+2}/(n + 1), limits 0 and ln 2. The corrigé agrees.

TOOL: the whole exercise uses ln(1 + x²) and ln 2, and it is tagged `4s-se.integrales`. SE does integrals before ln. (The header lists `suites-reelles` as another chapter, but not `fonction-logarithme`.)

LEVEL: a 4-point exercise whose steps are all inside 4sab-int-3 Part B (labelled devoir), with no encadrement needed for n·I_n (it follows from Q2a and Q1e). It fits devoir, if the owner does not simply label every bac exercise «hard».

## 4sab-bac-se-ln (hard, bac SE 2022 contrôle, ex. 4, 7 pts)

GAP: Q1c, corrigé. It uses «lim (ln x)/√x = 0» with no reason, and it is not one of the usual limits of the chapter. A teacher expects either (ln x)/√x = 2 ln(√x)/√x → 0 (put X = √x and use ln X/X → 0), or X = ln x, so that ln²x/x = X²/e^X → 0.

nothing else found.
(Recomputed with the given table of g: g(3,3) ≈ 0,927 < 1 < g(3,4) ≈ 1,012, α ≈ 3,386; f′ and f″ formulas; T: y = x − 1; ∫₁^e x ln x = (e² + 1)/4; u′ = ln²x; A = (e² − 2e + 5)/4 ≈ 1,738, which is the value the statement itself gives.)

## 4sab-bac-se-exp (hard, bac SE 2023 principale, ex. 4, 7 pts)

WRONG: II Q4b, corrigé. «coupe l'axe des abscisses en α ≈ −0,65». The root is α = −0,6590…: f(−0,65) ≈ +0,020 and f(−0,66) ≈ −0,002, so α ≈ −0,66. This is only a drawing hint; the proved bracketing −0,7 < α < −0,6 is right.

nothing else found.
(f′ = 1 − x e⁻ˣ, f″ = (x − 1)e⁻ˣ, f(1) = 1 + 2/e, T: y = (1 − 1/e)x + 3/e, G(3, 3) ∈ T, ∫₋₁⁰ (x + 1)e⁻ˣ = e − 2, h = f′ − f ≥ 0 on [−1, 0], A = 9/2 − e ≈ 1,782.)

## 4sab-bac-se-sui (hard, bac SE 2024 contrôle, ex. 3, 4.5 pts)

TOOL: the sequence is u_{n+1} = (2 − u_n)e^{−u_n} + u_n, and Q1 to Q2 use eˣ, e⁻² and the monotony of x ↦ e⁻ˣ. It is tagged `4s-se.suites-reelles`, which is the **second** chapter of SE, long before exp. (The header lists `fonction-exponentielle` as another chapter, and `SUITES.md` itself says «Pas de ln ni d'exp, les suites sont vues en début d'année» for SE.)
(Values agree: 1a identity, 0 < u_n < 2, u_{n+1} − u_n = (2 − u_n)e^{−u_n} > 0, 0 < 1 − e^{−u_n} < α, |u_n − 2| ≤ αⁿ, limits 2 and 2.)

## 4sab-bac-st-sui (hard, bac ST 2022 contrôle, ex. 3, 4 pts)

LEVEL: récurrence, a difference of squares, a geometric v_n = u_n² − 4, a sum S_n, lim S_n/n: the same ingredients as 4sab-sui-2 (devoir), with no function study. It fits devoir better than hard (same remark as for bac-se-int).

nothing else found.
(v₀ = −7/4, raison 3/4, S_n formula and lim S_n/n = 4, checked numerically.)

## 4sab-bac-st-ln (hard, bac ST 2022 contrôle, ex. 4, 6.5 pts)

STATEMENT: Q4b. The identity as printed, f(x) − (x + 2/e) = (2/x)(e ln x − x), is false: the right one has 2/(e x). Example: at x = 3 the left side is −0,00335, the printed right side is −0,00911. The transcription header and the corrigé already say so. A student must not be asked to «vérifier» a false identity: the app should show the corrected form, with a visible note that the paper has a misprint.

TOOL: Q6 (aire I(λ) = ∫ …) needs integrals. The exercise is tagged `4s-st.fonction-logarithme`, and ST does integrals after exp. (The header lists `integrales` as another chapter.)

nothing else found.
(g(1) = 3; f′ = g/x²; f(0,7) ≈ −0,319, f(0,8) ≈ 0,242, α ≈ 0,753; T: y = x + 2/e; h(e) = 0; I(λ) = (ln λ)² for λ > 1 and λ < 1; λ = e^{±√2}.)

## 4sab-bac-st-exp (hard, bac ST 2025 contrôle, ex. 4, 6 pts)

TOOL: Q5 (area A_λ by integration) and Q6 (sequence u_{n+1} = u_n + f(u_n), récurrence, limit). The exercise is tagged `4s-st.fonction-exponentielle`, and ST does integrals after exp and sequences last. (The header lists both chapters as «autres».)

nothing else found.
(f′ = (eˣ − 1)(2eˣ + 1), minimum f(0) = 0, A_λ = ½(e^λ − 1)² (checked by Simpson at λ = −3), limit 1/2, u_n ≥ α + n f(α) → +∞.)

## 4sab-bac-si-sui (hard, bac SI 2022 principale, ex. 3, 4 pts)

TOOL: U_{n+1} = e^{−n}U_n, V_n = ln U_n and lim_{−∞} e^X = 0 need ln and exp, but the exercise is tagged `4s-si.suites-reelles`, and SI does sequences **first**, before limits of functions, ln and exp. (The header lists `fonction-logarithme` as another chapter.)

LEVEL: 8 short questions, no function study: easier than 4sab-sui-1 (basic). It fits basic or devoir, not hard (same remark as for bac-se-int).

nothing else found.
(U₁ = 1, U₂ = 1/e; U_n = e^{−n(n − 1)/2}; limit 0.)

## 4sab-bac-si-ln (hard, bac SI 2026 contrôle, ex. 4, 7 pts)

TOOL: Q4 (aire, intégration par parties) needs integrals, and the exercise is tagged `4s-si.fonction-logarithme`; SI does integrals after exp. (The header lists `integrales` as another chapter.)

nothing else found.
(b = 0 and a = 1 from f(0) = 0 and f′(−2) = −2, f(−2) = 0 is consistent with T; α ≈ −1,145 and f(α) = −α²/(α + 3) ≈ −0,707; f″ > 0; ∫₋₂⁰ f = 4 − (9/2) ln 3; A = (9/2) ln 3 − 4 ≈ 0,944, the value the statement gives.)

## 4sab-bac-si-exp (hard, bac SI 2023 principale, ex. 4, 6 pts)

TOOL: Q6 (aire 𝒜 = ∫₀¹ f) needs integrals, and the exercise is tagged `4s-si.fonction-exponentielle`; SI does integrals after exp. (The header lists `integrales` as another chapter.)

nothing else found.
(g(0) = 1 is the minimum of g; f′ = g; α ≈ −0,778 and f(−0,8) ≈ −0,039, f(−0,7) ≈ 0,133; I(0, 1) inflexion; T: y = x + 1; 𝒜 = e²/4 − 1/12 ≈ 1,764.)

---

## Notes for the coordinator (not counted)

1. **The TOOL lines are one pattern.** The three order facts above (M/SE integrals before ln/exp; ST integrals after exp and sequences last; SI sequences first) make a shared integrals exercise very narrow: for M/SE it can use no ln and no exp, for ST/SI it can use both, and an integral sequence also needs ST to have done sequences. Options: give M/SE their own wording of int-1, int-2 and the integrals part of int-3 (polynomial, rational and √ integrands), or tag those exercises for ST/SI only.
2. **The six bac TOOL lines on a «main chapter» slot** (bac-st-ln, bac-st-exp, bac-si-sui, bac-si-ln, bac-si-exp, bac-se-sui) are real papers whose headers already list the other chapters they need. If the app shows a mixed exercise only once the latest chapter it needs is done, they need no change; if it shows it at the main slot, they must be moved or cut by question.
3. `docs/content/SHARING.md`, «Notions taught later», should name the M/SE order (integrals before ln and exp), so the next writers do not repeat the pattern.
