# 2s-par-1

«Droites et plans parallèles dans un cube»: the pilot of pack I2 (docs/content/PACK_I2_PLAN.md), the first exercise built on the space reason cards (`es.*`).

- Chapter: `2s-sc.parallelisme-dans-l-espace` (Parallélisme dans l'espace, year 2s, sciences)
- Subject: analysis (the space templates, as 3s-esp-vec-1)
- Source: our own bank, `docs/exercises/2sc/T2_CH08_PARALLELISME_ESPACE.md`, «Exercice 1». Generator: side-session notes `pack-i2/par1/` (`./run.sh <stage>`).
- Stage: 0, the plan

**Owner's answer:** the pilot and its pieces were approved with pack I2's plan, 2026-12-17 («OK, A and defaults»).

## Stage 0: the plan

The paper. ABCDEFGH est un cube : ABCD et EFGH sont deux faces opposées, et [AE], [BF], [CG], [DH] sont des arêtes. On note I, J et K les milieux respectifs des arêtes [AB], [AD] et [AE].

1. a) (IJ) // (BD) et (IK) // (BE). b) En déduire que (IJK) // (BDE).
2. a) BFHD est un parallélogramme ; en déduire (BD) // (FH). b) De même, BCHE est un parallélogramme et (BE) // (CH). c) En déduire (BDE) // (CFH), puis (IJK) // (CFH).
3. a) (JK) // (CFH). b) Le plan (ABC) coupe le plan (CFH) suivant la droite δ passant par C et parallèle à (BD). c) δ coupe (AB) en X : B est le milieu de [AX] ; le point où (AB) perce (CFH).
4. U centre de la face ADHE, V centre de la face BCGF. a) A, B, G, H sont coplanaires, ainsi que C, D, E, F. b) U et V appartiennent aux plans (ABG) et (CDE). c) L'intersection des plans (ABG) et (CDE), parallèle à (AB).

The solid: `solid: { kind: 'cube' }`, I = mid(A, B), J = mid(A, D), K = mid(A, E), X = A + 2·→AB, U = centre(A, D, H, E), V = centre(B, C, G, F), W = C + →BD (hidden: the second point of δ, never shown or typed). No repère: every step is a claim (`sp_claims`), and every theorem the student picks is a card bound to the cube (`reasons`), checked in the build. Every line below is played through the board's judge in `src/method/packI2.test.ts` («the pilot 2s-par-1»).

| Part | Claims (cards claim, claim2, claim3) | Cards bound (the idea pick names them) | Known wrong |
|---|---|---|---|
| p1Q1a (1.a) | (IJ) // (BD); (IK) // (BE) | gl.droite-milieux in ABD and in ABE (inside a face) | (IJ) // (BC) |
| p1Q1b (1.b) | (IJK) // (BDE) | es.plans-paralleles-secantes | (IJK) // (ABC) |
| p1Q2a (2.a) | (BF) // (DH); BFHD parallélogramme; (BD) // (FH) | es.paralleles-transitivite, es.paralleles-coplanaires, gl.parallelogramme-cotes-egaux, gl.parallelogramme-proprietes | BFDH parallélogramme |
| p1Q2b (2.b) | (BC) // (EH); BCHE parallélogramme; (BE) // (CH) | es.paralleles-transitivite, gl.parallelogramme-cotes-egaux, gl.parallelogramme-proprietes | BCEH parallélogramme |
| p1Q2c (2.c) | (BDE) // (CFH); (IJK) // (CFH) | es.plans-paralleles-secantes, es.plans-paralleles-transitivite | (BDE) // (CGH) |
| p1Q3a (3.a) | (JK) // (CFH) | es.plans-paralleles-droite | (JK) // (FH) |
| p1Q3b (3.b) | (ABC) ∩ (BDE) = (BD) | es.deux-points-communs; es.plan-coupe-paralleles (with W) | (ABC) ∩ (BDE) = (BE) |
| p1Q3c (3.c) | BDCX parallélogramme; B milieu de [AX]; (AB) ∩ (CFH) = {X} | gl.parallelogramme-cotes, es.droite-perce-plan | X milieu de [AB]; (AB) ∩ (CFH) = {B} |
| p1Q4a (4.a) | (AB) // (HG); A, B, G, H coplanaires; C, D, E, F coplanaires | es.paralleles-transitivite, es.paralleles-coplanaires (twice) | A, B, G, E coplanaires |
| p1Q4b (4.b) | U ∈ (ABG); U ∈ (CDE) | es.point-droite-plan, twice | U ∈ (ABC) |
| p1Q4b2 (4.b, suite) | V ∈ (ABG); V ∈ (CDE) | es.point-droite-plan, twice | V ∈ (ABC) |
| p1Q4c (4.c) | (ABG) et (CDE) distincts; (ABG) ∩ (CDE) = (UV); (UV) // (AB) | es.deux-points-communs, es.toit | (UV) // (AE) |

3.b: δ has no two named points in the paper, so the board's line is the step before it, (ABC) ∩ (BDE) = (BD); the conclusion pick says «δ passe par C et est parallèle à (BD)» (the card es.plan-coupe-paralleles, bound with the hidden W, proves it on the cube). The proofs by the absurd of the corrigé («sinon …») are the card «Quatre points non coplanaires» or stay on paper (plan (g) 2).

The figure: SolidViewer, pinned; each part shows the points it needs (I, J, K from 1; X from 3.c; U, V from 4; W never). Shaded polygons: IJK and BDE in 1.b; BFHD in 2.a; BCHE in 2.b; BDE and CFH in 2.c; the faces ADHE and BCGF in 4.

## What is new for the app

Pack I2's pieces, approved with its plan: the space reason cards `es.*` in `src/content/reasons/lowerCards.json` (checked in `lowerSpace.test.ts`), `reasons: [{ card, bind }]` in the space templates with the plane cards accepted inside a face (`FACE_CARDS`), and the claim reader's new forms (∩, ∦, ⊄, distincts, médiateur, …).

## Decisions

- Every pick's cards are `k_ok`, `k_w1`, `k_w2` (the play test runs `checkBoards` with `namedSlips`).
- 4.b is split in two steps (U, then V): a step has at most three claim cards.
- `gl.parallelogramme-proprietes` joins the plane cards accepted inside a face (it was not in the plan's list of 10).

## Open questions

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
