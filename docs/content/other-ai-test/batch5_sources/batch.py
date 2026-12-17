"""Prepare Batch 5 (space, pack I) using make_batch.py --batch 5. No app registration.

Batch 5 = the four Bac space exercises + 3s-esp-pv-3. All five work in an
orthonormal repère with u ∧ v (`cross: true`), planes, distances, volumes and
spheres: the same pieces (sp_values + sp_equations) and the same checked
lines (packI3.test.ts). The four 3ème Sc. exp. exercises and the second
«vecteurs» one go together in batch 6 (same source files, same chapters).
"""
import runpy
from pathlib import Path

HERE = Path(__file__).resolve().parent
space = runpy.run_path(str(HERE / 'space.py'))

ESPACE = 'docs/exercises/4s/4s-espace-arithmetique/ESPACE.md'
BAC = 'docs/exercises/4s/4s-espace-arithmetique/BAC_ESPACE_ARITHMETIQUE.md'
PV = 'docs/exercises/3s/3s-espace/PRODUIT_VECTORIEL.md'
CROSS = 'This exercise uses u ∧ v: every board that types ∧ has `cross: true` in its args.'
BAC_ID = ('The app id starts with «bac<year><p|c>-st-» like our other Bac Sc. techniques exercises (bac2023c-st-ex3): '
          'the Bac tab reads the session from it. Its bank and gap-map id is {index}. `paper.source` names the paper: '
          '«Bac Sciences techniques {year}, session principale, exercice {n}». The wording of the paper (2_SOURCE.md, '
          'the docs/bac file) is the official statement: keep it word for word in `paper`; your help and tutor sentences are your own.')

TODO = [
    dict(index='4s-ea-espace-2', app='4s-ea-espace-2', prefix='es2', number=2, unit='4s-espace-arithmetique',
         title='droite et plans, positions relatives, sphère et cercle de section',
         ex='Exercice 2', src=ESPACE, check='docs/exercises/4s/4s-espace-arithmetique/check_espace.py',
         pitfalls=[
             'EVERY LINE OF THIS EXERCISE IS ALREADY CHECKED: `src/method/packI3.test.ts` (file 7) builds each of its 10 questions with the template and the args the board will use, and plays the lines the student types through the board\'s judge. Copy its args (the figure `R`: points A, B, I, K and the named vectors u, n, n′) and its lines as they are, one board per `build(…)` there; the test\'s line order is the order of the steps. Your work is the plan, the picks, the cards, the help, the similar questions and the derja.',
             'P and P′ are not drawn (SolidViewer draws no plane or sphere yet): the figure shows A, B, I, K and says the planes in words. 4.c (S ∩ P′) gives the centre K and the radius as values; the «it is a circle» step is a claim line or a pick checked by the engine (d(A, P′) < R).',
             'Shared by 4ème Maths, Sc. exp. and Sc. techniques: no ∧ (it is not needed here) and nothing only one section learns.',
         ]),
    dict(index='4s-ea-espace-1', app='4s-ea-espace-1', prefix='es1', number=1, unit='4s-espace-arithmetique',
         title='produit scalaire, produit vectoriel, aire et volume d\'un tétraèdre',
         ex='Exercice 1', src=ESPACE, check='docs/exercises/4s/4s-espace-arithmetique/check_espace.py',
         pitfalls=[
             CROSS,
             '1.a «rectangle en A ?» and 2.a «(AD) orthogonale au plan (ABC)» end on a claim line or a «vrai ou faux» pick checked by the engine, never a reason card. cos(BAC) is a value (`ref` the quotient, `goal` its exact form).',
             'Areas and volumes: the value lines are typed (½‖AB ∧ AC‖, ⅓ × aire × AD); the formula itself (which base, which height) is a pick whose cards the engine checks (PACK_I_PLAN.md question (g)5). 3.b finds the same area another way: a second board, not a copy of 3.a.',
         ]),
    dict(index='4s-ea-bac-st-2022p-1', app='bac2022p-st-ex1', prefix='bt2', number=1, unit='4s-espace-arithmetique',
         title='plan, projeté orthogonal, volume et deux cercles d\'une sphère',
         ex='Exercice B6', src=BAC, check='docs/exercises/4s/4s-espace-arithmetique/check_bac.py',
         paper='docs/bac/sciences-techniques/2022-principale-ex1.md', section='sciences-techniques',
         pitfalls=[
             BAC_ID.format(index='4s-ea-bac-st-2022p-1', year=2022, n=1),
             CROSS + ' The paper\'s vector N is the named vector n on the board (`named: {"n": [1, 1, 1]}`); the wording keeps →N.',
             '1.c «H projeté orthogonal de E sur P»: two engine-checked facts (H ∈ P as a value line, →HE = 2→N as a value line), then a claim line or a pick for the conclusion. 3.d «(ζ₁) et (ζ₂) se coupent en A et B»: the facts A, B ∈ both circles are value lines; «a line meets a sphere in at most two points» is a pick whose cards the engine checks, not a reason card.',
             'The circles (ζ₁), (ζ₂) and the sphere are not drawn: name them in words; the figure shows the points A, B, C, E, H.',
         ]),
    dict(index='4s-ea-bac-st-2026p-2', app='bac2026p-st-ex2', prefix='bt6', number=2, unit='4s-espace-arithmetique',
         title='plan tangent, sphères tangentes et intersection de deux sphères',
         ex='Exercice B7', src=BAC, check='docs/exercises/4s/4s-espace-arithmetique/check_bac.py',
         paper='docs/bac/sciences-techniques/2026-principale-ex2.md', section='sciences-techniques',
         pitfalls=[
             BAC_ID.format(index='4s-ea-bac-st-2026p-2', year=2026, n=2),
             'Spheres: `sp_equations` takes the forms `sphere`, `sphere_centre` and `sphere_expanded` (templatesSpace.ts): 1.b and 3.a are sphere equations judged as sets. 2.b (plan tangent en B) is a plane equation; «tangent» (3.b) compares d(C, P) with the radius: a value line, then a claim line or a pick checked by the engine.',
             '4.a (the «si et seulement si» system) subtracts the two sphere equations: lines with the free point x, y, z; 4.d «S ∩ S′ = Γ» is the pick that ends the exercise, its cards checked by the engine, with the centre Ω and the radius r of 4.c as values.',
             'Nothing here needs ∧: do not set `cross`.',
         ]),
    dict(index='3s-esp-pv-3', app='3s-esp-pv-3', prefix='pv3', number=3, unit='3s-espace',
         title='équation d\'un plan par AB ∧ AC, projeté, volume et ensemble de points',
         ex='Exercice 3', src=PV, check='docs/exercises/3s/3s-espace/check_produit_vectoriel.py',
         pitfalls=[
             CROSS + ' It is a 3ème exercise (3ème Maths and Sc. techniques): the words and the level are 3ème, even where a Bac board of the model would say more.',
             '4.c: «Γ est une droite» comes from →AB ∧ →M₀M = →0 (→M₀M colinear to →AB): the nature is a pick checked by the engine, then the parametric line is a `line` step of `sp_equations` (any letter). 4.d (substitution gives 4 = 0, strictly parallel) ends on a claim line or a pick, never a reason card.',
             'The paper writes M₀: on the board write it M0 only if the template reads that name; else use another capital the step declares, and keep M₀ in the wording. Say which in the plan.',
         ]),
]


def exercises(root):
    return space['make'](root, TODO, 5)
