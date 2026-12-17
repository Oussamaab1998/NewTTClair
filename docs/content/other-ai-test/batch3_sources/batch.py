"""Prepare Batch 3 using make_batch.py --batch 3. No app registration."""
import json
import subprocess
import sys
from pathlib import Path

SRC = 'docs/content/other-ai-test/batch3_sources'
SECOND = '2ème année secondaire (Sciences et Technologies de l’informatique, programme commun)'
FIRST = '1ère année secondaire (programme commun)'
COMMON = [
    'Keep the target verb out of the reading header, prompt and early hints in both languages. Only the last hint may name it.',
    'Use three to five plan cards per board. In the last block of 2_SOURCE.md each row is one board. Repeated q values split a paper item. Give each board its own question id and link earlier results explicitly.',
    'Copy only graph into the method graph. The plan array lists card keys. The examples pair each written key with an accepted line. Supply meaningful choices for the remaining keys. The incorrect field is a tested wrong first line, never an answer. Use it to plan feedback. The focus is a teaching note.',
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

    add('2s-gen-2', 'ge2', 2, 'un carré dans un carré et une aire minimale',
        '2s-sc.generalites-sur-les-fonctions', '2s-gen-1',
        'docs/exercises/2sc/T2_CH03_GENERALITES_FONCTIONS.md',
        'docs/exercises/2sc/check_t2_ch03.py', '2s-tome2',
        ['templatesFunction', 'templatesFunctions2', 'templatesLetters',
         'templatesRelation', 'templatesValue'], ['B1_PACK_PLAN', 'PACK_B2_PLAN'], [
            'Keep S and T on the printed paper. Explicitly introduce f(x) = S(x) for the board in 2 and 3. Use the expressions directly for the other area lines. The keypad reserves S for sets.',
            'For 1.a use a GeometryCanvas example with the four equal offsets measured in the same direction around the square. At x = 0 and x = 6 the inner square coincides with the outer one. Use the area identity there without assuming a nondegenerate triangle.',
            'In 1.b separate the four corner areas from the partition check. In 2 use the factorised difference for a ≤ b on each closed interval. No derivatives. Require the complete variation table, including endpoint heights, as a choice.',
            'In 3.a justify both the lower bound and equality at x = 3. Name all four midpoints, distinguish cm from cm² and finish with the exact fraction of the total area.',
        ], [('2s-t1-ch02-2', ['en2B1b'], 'area as a raw expression on the board')],
        ['algebra/tableSchema'])

    add('2s-t1-ch05-3', 'c53', 3, 'une base, un parallélogramme et deux vecteurs à paramètre',
        '2s-sc.calcul-vectoriel', '2s-t1-ch05-1',
        'docs/exercises/2sc/T1_CH05_CALCUL_VECTORIEL.md',
        'docs/exercises/2sc/check_t1_ch05.py', '2s-tome1',
        REP + ['templatesSystem', 'systemLine', 'templatesRelation', 'lineLetters'],
        ['PACK_V_PLAN', 'PACK_B2_PLAN'], [
            'Use the orthonormal frame of the paper. A nonzero determinant gives both a basis and non-alignment. Keep the order ABDC. The unknown D is the translate of C by AB.',
            'In 2 first choose the correct pair of equations. Have the student solve them before writing the solution set. Explain why (1, 2) in the new basis and (5, 7) in the original one describe the same vector.',
            'In 3.b use five cards, including the three coordinate lines and the perpendicularity claim. Check the coordinate criterion with the sum of products. No scalar product vocabulary or Cartesian line equations in this chapter.',
            'In 4 the parameter m is the declared unknown. Use the determinant for collinearity and the sum of coordinate products for orthogonality. Keep both roots in 4.a, including the negative one. Use the exact fraction in 4.b.',
        ], [('1s-sys-3', ['s3Q1'], 'two-equation system, solve and check'),
            ('2s-t1-ch02-1', ['t1c2Q4a'], 'solution set on a declared variable, here lowercase m')],
        ['analysis/gridSchema', 'algebra/tableSchema'])

    add('2s-gan-4', 'gan4', 4, 'un diamètre, une médiatrice et une tangente',
        '2s-sc.geometrie-analytique', '2s-gan-1',
        f'{SRC}/CERCLE.md', f'{SRC}/check_cercle.py', None,
        REP, ['PACK_V_PLAN', 'PACK_G_PLAN'], [
            'Start with A and B. Draw the circle after the centre and radius have been found, then reveal C in 2 and E in 3.b. Keep equal scale on both axes and include E at height 8 in the final drawing.',
            'In 1.b request the centre form and expanded form separately. The right side in centre form is the square of the radius. For 2.a justify the right angle by the diameter theorem.',
            'In 2.c use the coordinate criterion for perpendicularity and the midpoint from 1.a. Only then conclude CA = CB. Do not introduce the 3ème scalar product.',
            'In 3.a use IC as a normal to the tangent. Check passage through C. In 3.b distinguish membership of E on T from its position relative to Γ. In 3.c establish the right angle and the equal lengths separately.',
        ])

    add('1s-somvec-2', 'sv2', 2, 'simplifier des sommes de vecteurs et construire deux parallélogrammes',
        '1s.somme-de-vecteurs', '1s-somvec-1',
        'docs/exercises/1s/CH05_SOMME_VECTEURS_COLINEAIRES.md',
        'docs/exercises/1s/check_ch05.py', '1s-geometrie',
        ['templatesVector', 'vectorLine'] + GEO, ['PACK_V_PLAN', 'PACK_G_PLAN'], [
            'In 1 the five points are arbitrary. Reset the figure in 2. Use free points and the two translations of the graph. Do not give pupils fixed coordinates or use a determinant.',
            'Keep the intermediate Chasles equalities in the sample lines. When given is true the engine can flag a direct jump as skipped. Use vec(0) for the zero vector. Reverse an arrow before chaining a subtraction.',
            'ABDC and AEBC have different vertex orders. Distinguish BD from DB and BE from EB. In 2.c explain that B = D*E means B is the midpoint of [DE].',
            'In 3 pass through B. Use ED and AC first as vectors and only then as lengths. Justify parallelism with the nonzero factor two. Keep all five plan cards.',
        ])

    add('1s-ang-1', 'an1', 1, 'bissectrice, droites parallèles et losange',
        '1s.angles', '1s-ang-3',
        'docs/exercises/1s/CH01_ANGLES.md', 'docs/exercises/1s/check_ch01.py',
        '1s-geometrie', GEO, ['PACK_G_PLAN'], [
            'In 1.i order the construction with choices and check the base-angle sum. Draw the two rays on the same side of BC. In 1.ii find the third angle. Use degrees throughout. No trigonometry or Thales.',
            'U, V, W and X are hidden construction helpers. Use GeometryCanvas and reveal D, E and F only when introduced. F comes from the 80 degree ray meeting [BC]. Do not construct F by assuming the parallelism to be proved.',
            'In 2.b verify the supplement by a second triangle sum. In 3.a distinguish the equal base angles from the apex E. In 3.b identify each transversal. In 4.a use the converse for corresponding angles.',
            'In 4.b prove both pairs of sides parallel before using EB = ED. In 5.a give four named angles on two boards and check their sum. In 5.b prove the bisector using both halves, then use equal distances from E and F to B and D.',
            'The reasons in each graph are bound to these particular points. Keep the appropriate binding for each proof and rebind every role for independent practice figures.',
        ])

    verify_sources(root, result)
    return result


def verify_sources(root, result):
    """Reject stale topics, partial papers and unregistered models before export."""
    def load(rel):
        return json.loads((root / rel).read_text(encoding='utf8'))

    chapters = {c['id']: c for t in load('src/content/curriculumMap.json')['tracks']
                for c in t['chapters']}
    catalog = load('src/app/catalogIndex.generated.json')
    if len({ex['chapters'][0] for ex in result}) != 5:
        raise ValueError('Batch 3 must cover five distinct chapters')
    for ex in result:
        app, model = ex['app'], ex['model']
        chapter = chapters[ex['chapters'][0]]
        links = chapter.get('exercises', [])
        if [e['id'] for e in links] != [model] or not catalog[model]['ok']:
            raise ValueError(f"Recheck the one-exercise gap in {chapter['id']}")
        for other, questions, _ in ex['extra']:
            if not set(questions) <= set(catalog[other]['parts']):
                raise ValueError(f'Missing model questions in {other}')
        if ex['unit']:
            unit = ex['unit']
            entry = next(e for e in load(f'docs/exercises/index/{unit}.json') if e['id'] == app)
            if (entry['slots'] != ex['chapters'] or entry['check'] != ex['check']
                    or entry['file'].split('#')[0] != ex['src']):
                raise ValueError(f'Index mismatch for {app}')
            expected = [str(row['q']) for row in load(f'docs/content/b1/{unit}.json')
                        if row['exercise'] == app]
        else:
            expected = '1a 1b 2a 2b 2c 3a 3b 3c'.split()
        rows = ex['routes']
        items = list(dict.fromkeys(r['q'] for r in rows))
        if items != expected:
            raise ValueError(f'Check the paper mapping for {app}: {items} vs {expected}')
        subprocess.run([sys.executable, '-I', ex['check']], check=True, cwd=root)
        print(app, len(items), 'paper items,', len(rows), 'graphs,',
              sum(len(r['examples']) for r in rows), 'accepted lines,',
              len(rows), 'wrong answers rejected')
