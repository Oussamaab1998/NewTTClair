"""Prepare Batch 4 using make_batch.py --batch 4. No app registration."""
import json
import subprocess
import sys
from pathlib import Path

SRC = 'docs/content/other-ai-test/batch4_sources'
SECOND = '2ème année secondaire (Sciences et Technologies de l’informatique, programme commun)'
FIRST = '1ère année secondaire (programme commun)'
COMMON = [
    'Keep the target verb out of the reading header, prompt and early hints in both languages. Only the last hint may name it.',
    'Use three to five plan cards per board. In the last block of 2_SOURCE.md each row is one board. Repeated q values split a paper item. Give each board its own question id and link earlier results explicitly.',
    'Copy only graph into the method graph. The plan array lists card keys. The examples pair each written key with an accepted line. Supply meaningful choices for the remaining keys. The incorrect field is a tested wrong first line, never an answer. The wrongExamples array pairs every written card with a checked error. Use these to plan feedback. The focus is a teaching note.',
    'Give each board two independent practices with new data. Include the complete expected written lines for both in the final plan. Check that each practice line targets a distinct step, especially when two lengths or angles are equal.',
    'Omit section. Use only the stated year’s vocabulary and methods. Use the model for structure only. The app id, question prefix, exercise number, data and examples come from this task.',
    'Show a separate worked example in each help picture. Keep unknown points and answers out of the starting figure. Give a reason for each conclusion, in Tunisian Arabic and simple French.',
]
GEO = ['templatesGeo', 'geoLine']
REP = ['templatesRepere', 'repLine'] + GEO


def exercises(root):
    root = Path(root)
    routes = json.loads(subprocess.check_output(
        ['node', '--import', 'tsx', f'{SRC}/routes.js'], cwd=root))
    result = []

    def add(app, prefix, number, title, chapter, model, source, check, unit,
            methods, docs, pitfalls, extra=(), schemas=()):
        files = [f'src/method/{s}.ts' for s in methods]
        component_files = ['src/components/geometry/geometryCanvasSchema.ts',
                           'src/proof/schema.ts']
        component_files.extend(f'src/components/{s}.ts' for s in schemas)
        if 'templatesGeo' in methods:
            files.append('src/content/reasons/lowerCards.json')
        result.append(dict(
            folder=f'{len(result)+1}_{app}', app=app, index=app,
            prefix=prefix, number=number, title=f'Exercice {number} : {title}',
            chapters=[chapter], section=None,
            year=SECOND if chapter.startswith('2s-') else FIRST,
            src=source, ex=f'Exercice {number}', check=check, unit=unit,
            b1=f'{SRC}/routes.js', routes=routes[app], model=model, notes=[],
            extra=list(extra), templates=files, schemas=component_files,
            docs=[f'docs/content/{s}.md' for s in docs], pitfalls=COMMON+pitfalls))

    add('1s-repere-1', 'rp1', 1, 'abscisses, coordonnées, composantes et distances',
        '1s.activites-dans-un-repere', '1s-repere-3',
        'docs/exercises/1s/CH06_ACTIVITES_REPERE.md',
        'docs/exercises/1s/check_ch06.py', '1s-geometrie',
        REP + ['templatesDraw', 'placeLine', 'templatesNumbers', 'templatesValue',
               'templatesRelation', 'relationLine'],
        ['PACK_V_PLAN', 'C_PACK_PLAN', 'PACK_B2_PLAN'], [
            'In A use PointPlacer on the graduated line. B coincides with I. Separate signed displacements from distances and check the segment criterion by addition. In 2.a keep the signed coefficients before taking their ratio. In 2.b explain both directions from K without introducing any later method.',
            'Reset the figure in B. Compare the two component ratios in 3. Use neither a determinant nor a line equation. In 4.a justify the translation from P by QR. State once that H stands for Ω in 4.b.',
            'In 5.a name each side explicitly, then compute the diagonals on a separate board. In 5.b require both the rhombus criterion and the reason the square fails. Give the area in square units. In 6.a obtain the multiplier from the second component before finding x. Verify both midpoint coordinates in 6.b.',
        ], schemas=['analysis/gridSchema', 'geometry/pointPlacerSchema'])

    def polynomial(number, prefix, title, notes):
        add(f'2s-t1-ch03-{number}', prefix, number, title,
            '2s-sc.notion-de-polynomes', '2s-t1-ch02-1',
            'docs/exercises/2sc/T1_CH03_POLYNOMES.md',
            'docs/exercises/2sc/check_t1_ch03.py', '2s-tome1',
            ['templatesPolynomial', 'polyLine', 'templatesRelation', 'relationLine',
             'templatesFunction', 'templatesTable', 'tableLine', 'templatesValue'],
            ['B1_PACK_PLAN', 'PACK_B2_PLAN'], [
                'Keep P on the paper. When a function key is needed, introduce g(x) = P(x) explicitly. Reserve f for the rational function. Use coefficient comparison and the trinomial methods of chapters 1 and 2.',
                'Require a worked substitution and the quotient with its three coefficients. Guide the comparison of terms before giving the product. Check the leading coefficient and the constant term.',
                'Use TableBuilder with typed breakpoints. The encoded table in the examples is a test submission. Students fill in the table on screen. Explain each sign and justify every open or closed endpoint.',
            ] + notes, schemas=['algebra/tableSchema'])

    polynomial(2, 'p32', 'racine évidente, factorisation et signe', [
        'In 1.a connect P(1) to the factor theorem. In 2.a distinguish sum and product of the roots from the coefficients of the two factors. In 2.b restore the first factor before solving, then keep all three roots in 3 because equality is allowed.',
    ])

    def translation(number, prefix, title, notes, extra=()):
        add(f'1s-transl-{number}', prefix, number, title,
            '1s.vecteurs-et-translations', '1s-somvec-2',
            'docs/exercises/1s/CH04_VECTEURS_TRANSLATIONS.md',
            'docs/exercises/1s/check_ch04.py', '1s-geometrie',
            GEO + ['templatesVector', 'vectorLine', 'templatesGeoPlace', 'placeLine'],
            ['PACK_V_PLAN', 'PACK_G_PLAN'], [
                'Stay within chapter 4. No Chasles, vector sums, coordinates or analytic proofs. Coordinates in the graph only guide the drawing. Keep the free points and derive other points from the stated constructions.',
                'Require the justification as well as the shape. Establish non-alignment before concluding a non-flat parallelogram. Distinguish equal lengths from equal directed vectors, preserve cyclic order and check the starting point of each arrow.',
            ] + notes, extra)

    translation(2, 'tl2', 'parallélogramme et translation', [
        'Guide the construction of D on paper from A. Check the shape and the midpoint of the second diagonal. In 3 use the full line through B and C so E can be placed beyond C. Keep the target hidden and within the visible drawing in both practices.',
        'In 3.b select ADEC before reading its opposite sides. In 4.a ask for the images of B, A and C in that order. In 4.b return to the order A, B, C and explain why the length is preserved.',
    ], [('1s-ang-3', ['an3Q0'], 'structure of a hidden point placement on GeometryCanvas')])

    polynomial(1, 'p31', 'racine, factorisation, signe et fonction rationnelle', [
        'Keep a unknown until 1 is solved. In 2 check the factor with leading coefficient 2. In 3 the inequality is strict. In 4.a isolate only terms of degree at least four, explain cancellation and bound the remaining degree. Avoid expanding all of Q. Reuse P(3) in 4.b.',
        'In 5.a distinguish forbidden values from the domain. Keep both −3 and 3 excluded throughout. In 5.b demand the original domain as a choice before cancelling. In 5.c build the reduced table, then intersect with D. The missing point at 3 is already outside the selected intervals. In 5.d explain why 3 cannot be an antecedent.',
    ])

    translation(3, 'tl3', 'deux translations dans un parallélogramme', [
        'Guide both constructions on paper and check their defining vectors. Keep the two translations distinct. In 2.c use opposite sides and reverse both endpoints when necessary. Prove that C is the midpoint of EF.',
        'In 3 distinguish the original circle from its image. Introduce H as the board name of O′. Require both centre and radius and justify membership by translation. Prove the image lies on the segment before concluding that it is the midpoint.',
        'In 4 measure from the vertex in each triangle. Prove the ratio on AC first, then change the reference length to CO. Use AG > AO to locate G on the correct half, and O as midpoint of BD. Avoid assuming the second centroid in order to prove it.',
    ])
    if set(routes) != {ex['app'] for ex in result}:
        raise ValueError('Unexpected exercises in the route tests')
    verify_sources(root, result)
    return result


def verify_sources(root, result):
    """Check chapter gaps, paper order, source metadata and the exact maths."""
    def load(rel):
        return json.loads((root / rel).read_text(encoding='utf8'))

    chapters = {c['id']: c for t in load('src/content/curriculumMap.json')['tracks']
                for c in t['chapters']}
    catalog = load('src/app/catalogIndex.generated.json')
    targets = {'1s.activites-dans-un-repere': ['1s-repere-3'],
               '2s-sc.notion-de-polynomes': [], '1s.vecteurs-et-translations': []}
    if any(len({ex[key] for ex in result}) != 5 for key in ['app', 'prefix']):
        raise ValueError('Expected five different exercises and prefixes')
    for key, current in targets.items():
        links = [e['id'] for e in chapters[key].get('exercises', [])]
        planned = sum(ex['chapters'] == [key] for ex in result)
        if links != current or len(links) + planned != 2:
            raise ValueError(f'Recheck coverage in {key}')
    checks = set()
    for ex in result:
        app, model, unit = ex['app'], ex['model'], ex['unit']
        if app in catalog or not catalog[model]['ok'] or not catalog[model]['parts']:
            raise ValueError(f'Recheck app ID {app} or model {model}')
        for other, questions, _ in ex['extra']:
            if not catalog[other]['ok'] or not set(questions) <= set(catalog[other]['parts']):
                raise ValueError(f'Missing model questions in {other}')
        entry = next(e for e in load(f'docs/exercises/index/{unit}.json') if e['id'] == app)
        if (entry['slots'] != ex['chapters'] or entry['check'] != ex['check']
                or entry['file'].split('#')[0] != ex['src']):
            raise ValueError(f'Index mismatch for {app}')
        expected = [str(row['q']) for row in load(f'docs/content/b1/{unit}.json')
                    if row['exercise'] == app]
        rows = ex['routes']
        items = [r['q'] for i, r in enumerate(rows) if i == 0 or rows[i-1]['q'] != r['q']]
        if items != expected:
            raise ValueError(f'Check the paper mapping for {app}: {items} vs {expected}')
        if ex['check'] not in checks:
            subprocess.run([sys.executable, '-I', ex['check']], check=True, cwd=root)
            checks.add(ex['check'])
        print(app, len(items), 'paper items,', len(rows), 'graphs,',
              sum(len(r['examples']) for r in rows), 'accepted lines,',
              sum(len(r['wrongExamples']) for r in rows), 'wrong answers rejected')
