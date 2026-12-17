"""Batch 2 handoff definitions. Run make_batch.py --batch 2 from the parent."""
import json
import subprocess
import sys
from pathlib import Path

SRC = 'docs/content/other-ai-test/batch2_sources'
FUNCTIONS = 'docs/exercises/4s/4s-analyse-a'
COMPLEX = 'docs/exercises/4s/4s-complexes-transformations'
COMMON = [
    'Keep the target verb out of the reading header, prompt and early hints in both languages. Only the last hint may name it.',
    'Use exactly three to five plan cards on each board. Split long calculations across boards, with explicit references to earlier results.',
    'Every board has two similar questions with new data. Give the complete expected written lines for those practices in the final plan.',
    'Use only the shared curriculum. Omit section. Do not copy the model’s id, question prefix, paper number or values.',
]


def exercises(root):
    routes = json.loads(subprocess.check_output(
        ['node', '--import', 'tsx', f'{SRC}/routes.js'], cwd=root))
    result = []

    def add(app, prefix, number, title, year, chapters, source, check, model,
            templates, schemas, docs, pitfalls, extra=None, index=None):
        result.append(dict(
            folder=f'{len(result)+1}_{app}', app=app, index=index or app,
            prefix=prefix, number=number, title=f'Exercice {number} : {title}',
            chapters=chapters, section=None, year=year, src=source,
            ex=f'Exercice {number}', check=check, b1=f'{SRC}/routes.js',
            routes=routes[app], model=model, notes=[], extra=extra or [],
            templates=[f'src/method/{s}.ts' for s in templates],
            schemas=[f'src/components/{s}.ts' for s in schemas],
            docs=[f'docs/content/{s}.md' for s in docs],
            pitfalls=COMMON+pitfalls))

    add('3s-suites-reservoir', 'sr4', 4, 'un réservoir alimenté chaque jour',
        '3ème année secondaire (Maths, Sc. exp., Sc. techniques, Sc. de l’informatique)',
        ['3s-m.limites-de-suites-reelles', '3s-se.limites-de-suites-reelles',
         '3s-st.suites-reelles', '3s-si.suites-reelles'],
        f'{SRC}/RESERVOIR.md', f'{SRC}/check_reservoir.py', '3s-limites-suites-ex3',
        ['templatesSequence', 'sequenceTerms', 'sequenceLimit'], [], ['E_PACK_PLAN'], [
            'T8 common core. Keep the explanation accessible before induction in Info. Use the geometric formula, with no logarithms.',
            'The tank loses one third BEFORE the addition. Put the choice of recurrence before the two term lines. The fixed point is 12.',
            'This sequence decreases from above. For the sign in 3.b justify uₙ > 12 from 2.b. In 4 count n + 1 terms starting at zero.',
            'For 5 compute u₃ and u₄ exactly. Finish with a choice justified by strict decrease. No decimal rounding or search by logarithms.',
        ])
    add('4s-etude-ex1', 'eu1', 1, 'fonction rationnelle, asymptotes et centre de symétrie',
        'Bac (Sc. exp., Sc. techniques, Sc. de l’informatique)',
        ['4s-se.etude-de-fonctions', '4s-st.etude-de-fonctions', '4s-si.etude-de-fonctions'],
        f'{FUNCTIONS}/ETUDE_FONCTIONS.md', f'{FUNCTIONS}/check_etude_fonctions.py',
        '4s-etude-ex2', ['templatesFunction', 'templatesLimit', 'templatesRelation',
                         'templatesCurve', 'templatesDraw'], ['analysis/gridSchema'], ['C_PACK_PLAN'], [
            'Pin the formula in the opening. Split the four limits and keep the two sides of the pole distinct.',
            '2.a uses two fn_rewrite identities. First split the numerator, then divide by x + 1 and read off a, b, c as a choice. The editor cannot grade a simultaneous three-letter identification.',
            '3.b uses top and top2. Separate both branches at −1 in every drawing. For 4 justify invariance of the domain before simplifying the sum.',
            '6 follows the fn_sketch model. Include both asymptotes and the tangent, with separate branches. For 7 the five counts are 2, 1, 0, 1, 2. Split the cases if adding a look or conclusion card.',
        ], [('4s-limites-ex2', ['lc2Q6b1', 'lc2Q6b2'], 'curve_read with cases for the parameter')],
        index='4s-aa-etu-1')

    def complex_ex(number, title, pitfalls, extra):
        equations = number == 2
        tracks = (['4s-si.nombres-complexes', '4s-se.equations-a-coefficients-complexes',
                   '4s-st.equations-a-coefficients-complexes'] if equations else
                  ['4s-m.nombres-complexes', '4s-se.nombres-complexes', '4s-st.nombres-complexes'])
        year = ('Bac (Sc. de l’informatique, Sc. exp., Sc. techniques)' if equations else
                'Bac (Maths, Sc. exp., Sc. techniques)')
        add(f'4s-ct-cpx-{number}', f'cx{number}', number, title, year, tracks,
            f'{COMPLEX}/COMPLEXES.md', f'{COMPLEX}/check_complexes.py', '4s-ct-cpx-1',
            ['templatesComplex', 'templatesComplexGeo', 'complexLine', 'templatesGeo']
            + ([] if equations else ['templatesTrig', 'trigLine']),
            ['complex/complexPlaneSchema', 'geometry/geometryCanvasSchema']
            + ([] if equations else ['trig/trigCircleSchema']),
            ['PACK_J_PLAN'] + ([] if equations else ['PACK_F_PLAN']),
            ['Use i throughout. Keep the point order in each geometry claim. Help pictures use separate, read-only examples.'] + pitfalls, extra)

    complex_ex(2, 'équation du troisième degré, rectangle et cercle', [
        'B11 includes Info. Use algebraic forms and moduli throughout. Avoid arguments and exponential forms.',
        '1.b starts with the expansion as a choice. Determine a from a − 1 and b from −b on separate cx_lines. Check b − a, then the factorisation as an identity in complex z. The real polynomial template cannot identify complex coefficients.',
        '1.c separates the given square, the quadratic by the formula and the original cubic by the chain road. Include the root 1 in the final set.',
        'Keep D unknown until 2.b. Only show the completed rectangle after its construction. In 3 the circle has diameter AC and radius √10/2. Check both B and D.',
    ], [('3s-complexes-ex2', ['cp2Q5a','cp2Q5b'], 'circle, radius and membership checks')])
    complex_ex(3, 'triangle équilatéral, losange et puissances réelles', [
        'B11 exponential forms are for Maths, Sc. exp. and Tech. Include the modulus and the argument with correct quadrant before each exponential form.',
        '3.c is a guided construction. Choose the radius and direction for A, locate B on the positive imaginary axis, then complete the parallelogram and justify z_C. Use the exact diagram after the choices. A mesh cannot place √3 exactly, so never round it to a grid point.',
        '4.b set x = nπ/6. The realness condition is sin(x) = 0. Use trig_solve in x, then a conclusion card converting x = kπ into n = 6k with k a nonnegative integer. Include zero. The trig solver does not take an integer-set answer in n.',
    ], [('3s-complexes-ex3', ['cp3B1a'], 'modulus and signed direction before a polar form'),
        ('3s-gp-tr-3', ['tr3Q4a'], 'trig_solve structure, here use the full real family')])
    complex_ex(4, 'un carré et les valeurs exactes de cos(π/12) et sin(π/12)', [
        'Use the square in the order OACB. Multiplication by −i is a clockwise quarter turn. The diagonal lies between the rays at −π/6 and π/3.',
        '3.c and 3.d use separate trig_exact calculations. Read the two coordinates of c first. Use the shift by π/2 to check both signs in quadrant II.',
        '4 ends with 512i. For 5 first explain equal distances, then justify why the perpendicular bisector is (OC). The locus cards in the graph are engine-checked.',
    ], [('3s-gp-tr-6', ['tr6A3'], 'exact trigonometric values'),
        ('3s-complexes-ex2', ['cp2Q4b'], 'the perpendicular bisector as a line')])

    # Check the actual sources before touching the handoff folders.
    for path in dict.fromkeys(ex['check'] for ex in result):
        subprocess.run([sys.executable, '-I', path], check=True, cwd=root)
    for ex in result:
        rows = ex['routes']
        print(ex['app'], len(set(r['q'] for r in rows)), 'paper items,',
              len(rows), 'graphs,', sum(len(r.get('examples', [])) for r in rows), 'sample lines')
        if ex['src'].startswith(SRC):
            continue
        unit = Path(ex['src']).parent.name
        mapped = json.loads((Path(root) / 'docs/content/b1' / (unit + '.json')).read_text())
        expected = {str(r['q']) for r in mapped if r['exercise'] == ex['index']}
        if expected != {r['q'] for r in rows}:
            raise ValueError(f"Check the paper mapping of {ex['app']} against {expected}")
    return result
