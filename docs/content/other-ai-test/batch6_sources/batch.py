"""Prepare Batch 6 (space, pack I, 3ème) using make_batch.py --batch 6. No app registration.

Batch 6 = the five 3ème Sc. exp. tome 2 exercises: two «Vecteurs de l'espace»
(T2_CH05, the pilot's own chapter) and three «Équations de droites et de
plans» (T2_CH07). Shared code and rules: ../batch5_sources/space.py.
"""
import runpy
from pathlib import Path

HERE = Path(__file__).resolve().parent
space = runpy.run_path(str(HERE.parent / 'batch5_sources' / 'space.py'))

VEC = 'docs/exercises/3se/T2_CH05_VECTEURS_ESPACE.md'
DP = 'docs/exercises/3se/T2_CH07_DROITES_ET_PLANS.md'
CH05 = 'docs/exercises/3se/check_t2_ch05.py'
CH07 = 'docs/exercises/3se/check_t2_ch07.py'
NO_CROSS = 'Shared with 3ème Sc. exp.: no ∧ (`cross` stays off) and no det(u, v, w) (SHARING.md row T13).'

TODO = [
    dict(index='3s-esp-vec-2', app='3s-esp-vec-2', prefix='ev2', number=1, unit='3s-espace',
         title='coordonnées, base, coplanarité et droite parallèle à un plan',
         ex='Exercice 1', src=VEC, check=CH05,
         pitfalls=[
             NO_CROSS,
             'A repère with points by `at` (no solid). 1.b «non alignés», 2.a «une base», 3.a «coplanaires» and 4.a «Δ parallèle au plan (ABC)» end on a claim line or a «vrai ou faux» pick checked by the engine. 2.a: show that w is not a combination of →AB and →AC (letters he solves for, `known`), never with a determinant.',
             '2.b and 3.a solve for letters (the components in the new base, α and β): `known: {"a": …, "b": …}`, one letter per line as he finds it. 3.b solves for m (`known: {"m": …}`).',
             '4.b «Δ contenue dans le plan (ABC) ?»: the answer is a pick (O ∈ (ABC)? a value line first), its cards checked by the engine.',
         ]),
    dict(index='3s-esp-vec-3', app='3s-esp-vec-3', prefix='ev3', number=2, unit='3s-espace',
         title='un parallélogramme dans un tétraèdre, repère (A, AB, AC, AD)',
         ex='Exercice 2', src=VEC, check=CH05, extra_templates=['src/method/templatesSystem.ts'],
         pitfalls=[
             NO_CROSS,
             'Partie A has no repère: a free tetrahedron `solid: {"kind": "tetra", "at": …, "free": true}` (checked in six positions). Partie B: `frame: {"origin": "A", "axes": [["A", "B"], ["A", "C"], ["A", "D"]]}`.',
             'POSSIBLE BLOCKER, settle it in the plan before any JSON: M, N, P and Q depend on the real t (0 < t < 1), but a built point takes a NUMBER (`along` + `k`). Say for each board how the engine checks a line in t: e.g. a `free: ["t"]` letter in a value whose ref is written with the base vectors, or the board at one value of t only if the paper\'s claim does not depend on t (never check a «pour tout t» at one value). If a board cannot be checked for every t, mark it «Bientôt» and say why; we answer at stage 0.',
             '6.b and 6.c (a and b in terms of t, then t = 2/3): `sys_solve` has a parameter (`param`, templatesSystem.ts in file 7), and `sp_values` has `known` + `free`. Say which one you use; if neither reads the system, these two questions are «Bientôt» (PACK_I_PLAN.md (f) listed them so before the system parameter was built).',
             '2 «MNPQ est un parallélogramme», 3 «(AB) et (CD) parallèles au plan (MNQ)», 4.a «un repère» are claim lines or engine-checked picks.',
         ]),
    dict(index='3s-esp-dp-1', app='3s-esp-dp-1', prefix='dp1', number=3, unit='3s-espace',
         title='une droite et un plan : appartenance, intersection, parallélisme',
         ex='Exercice 3', src=DP, check=CH07,
         pitfalls=[
             NO_CROSS + ' A cartesian (not orthonormal) repère: no distance, no norm, no scalar product.',
             'Parametric lines with `sp_equations` (`line` card, any letter); a point on a line (1.b) solves for the parameter (`known: {"t": …}`), and the «yes / no» is a pick checked by the engine. 2.b «au seul point A» and 3 «strictement parallèle» end on a claim line or a pick. 4 is a plane equation judged as a set (any multiple).',
         ]),
    dict(index='3s-esp-dp-3', app='3s-esp-dp-3', prefix='dp3', number=4, unit='3s-espace',
         title='une famille de plans P_m contenant une même droite',
         ex='Exercice 4', src=DP, check=CH07,
         pitfalls=[
             NO_CROSS,
             'The parameter m: a line true for every m has `free: ["m"]` (the engine checks it at several values of m); a line that finds m has `known: {"m": …}`. The line D uses α and the line Δ uses β, as on the paper.',
             '1 «P_m est un plan» (the three coefficients are never all zero) and 2.c «Q₂ n\'est aucun des P_m» are claim lines or engine-checked picks. 3.b «selon les valeurs de m» is a case split: each case is its own step (a value line, then a pick for the position), never one long sentence.',
             '3.a «D et Δ non coplanaires»: claim line (`… non coplanaires` reads) or a pick; P_m, Q₁, Q₂ are not drawn.',
         ]),
    dict(index='3s-esp-dp-4', app='3s-esp-dp-4', prefix='dp4', number=2, unit='3s-espace',
         title='dans un cube : plan, droite perpendiculaire, projeté orthogonal, orthocentre',
         ex='Exercice 2', src=DP, check=CH07,
         pitfalls=[
             NO_CROSS,
             'The cube has edge 2 and the repère is (A, i, j, k) with →AB = 2i: `solid: {"kind": "cube", "a": 2}` puts B(2 ; 0 ; 0), C(2 ; 2 ; 0)… in the engine\'s own coordinates, which ARE this repère. Do not add a `frame` of edges (it would make AB the unit). I and J are `mid` points; K is a `foot` point (`hidden: true` until he finds it).',
             '1.a «le repère est orthonormé» and 5.b «K est l\'orthocentre» are claim lines or engine-checked picks. 3.b has three steps (a plane, a line, a claim): two boards if it passes 5 cards.',
         ]),
]


def exercises(root):
    return space['make'](root, TODO, 6)
