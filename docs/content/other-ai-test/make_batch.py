#!/usr/bin/env python3
"""Build docs/content/other-ai-test/batch1/: one folder per exercise the other AI
builds for real (owner, 2026-12-12: «give me 5 exercises and what to give the
other AI»). Each folder is self-contained: the owner uploads its files to a NEW
chat with 0_PROMPT.txt pasted as the first message.

    python3 -I docs/content/other-ai-test/make_batch.py
    python3 -I docs/content/other-ai-test/make_batch.py --batch 2
    python3 -I docs/content/other-ai-test/make_batch.py --batch 3
    python3 -I docs/content/other-ai-test/make_batch.py --batch 4
    python3 -I docs/content/other-ai-test/make_batch.py --batch 5   # space, Bac + 3ème (pack I)
    python3 -I docs/content/other-ai-test/make_batch.py --batch 6   # space, 3ème (pack I)

Writes only the generated handoff files in the selected batch. Never copies a key or .env
file, .claude/, or a PDF. The last lines it prints are the guard's result and
the sizes.
"""
import argparse
import json
import os
import re
import runpy
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
NOTES = os.path.expanduser(
    '~/Library/Application Support/Claude/side-session-notes/local_4afab80b-d00f-4728-b799-285844bf3e86')

FORBIDDEN = re.compile(r'(llmLocal|\.env|\.claude/|\.pdf$|secret|apikey)', re.IGNORECASE)

ALWAYS_CHECKS = ['src/method/words.ts', 'src/content/clarity.ts', 'src/ai/prompt/lexicon.ts',
                 'src/content/help/checks.ts']
BASE_SCHEMAS = ['src/content/schema.ts', 'src/content/help/schema.ts', 'src/hybrid/tour/schema.ts',
                'src/components/contract.ts', 'src/components/analysis/schemas.ts']

EXERCISES = [
    dict(
        folder='1_2s-t1-ch01-2', app='2s-t1-ch01-2', index='2s-t1-ch01-2', prefix='c22', number=2,
        title='Exercice 2 : radicaux, conjugué et équations avec valeur absolue',
        chapters=['2s-sc.calcul-dans-r'], section=None, year='2ème année secondaire, Sciences',
        src='docs/exercises/2sc/T1_CH01_CALCUL_DANS_R.md', ex='Exercice 2',
        check='docs/exercises/2sc/check_t1_ch01.py', b1='docs/content/b1/2s-tome1.json',
        model='2s-t1-ch01-1',
        templates=['src/method/templatesNumbers.ts', 'src/method/templatesAbs.ts',
                   'src/method/templatesInterval.ts', 'src/method/templatesFunction.ts',
                   'src/method/templatesValue.ts'],
        schemas=['src/components/algebra/intervalSchema.ts'],
        notes=[('c21/NOTE.md', 'notes of the session that built the model 2s-t1-ch01-1')],
        extra=[],
        pitfalls=[
            '`abs_solve` takes rational coefficients only (an |x − √5| goes through an `fn_equiv` set chain instead).',
            '`IntervalBuilder` ends must be graduations of its line; `num_bounds` refuses a looser encadrement as the end.',
            'The constants u and v are refused in similar questions.',
            'Paper question 3.b has no `abs_solve` row yet: use the `fn_equiv` chain |x + 1| ≤ 2 ⇔ −2 ≤ x + 1 ≤ 2 ⇔ −3 ≤ x ≤ 1, then S as a pick (gap-map note).',
            'In interval answers write ∞ and ∪ (never «inf», «-inf» or «U»).',
        ],
    ),
    dict(
        folder='2_2s-t1-ch02-2', app='2s-t1-ch02-2', index='2s-t1-ch02-2', prefix='en2', number=2,
        title="Exercice 2 : un enclos le long d'un mur",
        chapters=['2s-sc.premier-et-second-degre'], section=None, year='2ème année secondaire, Sciences',
        src='docs/exercises/2sc/T1_CH02_PREMIER_SECOND_DEGRE.md', ex='Exercice 2',
        check='docs/exercises/2sc/check_t1_ch02.py', b1='docs/content/b1/2s-tome1.json',
        model='2s-t1-ch02-1',
        templates=['src/method/templatesPolynomial.ts', 'src/method/templatesFunction.ts',
                   'src/method/templatesRelation.ts', 'src/method/templatesValue.ts',
                   'src/method/templatesNumbers.ts', 'src/method/templatesLetters.ts',
                   'src/method/templatesTable.ts'],
        schemas=['src/components/algebra/tableSchema.ts'],
        notes=[('b2-tables/NOTE.md', 'notes of the session that built polynomials, TableBuilder and the model 2s-t1-ch02-1')],
        extra=[],
        pitfalls=[
            'The letter L of Partie A is a capital: the step must declare it (`line.capital_letters`, capitals X Y Z L M P only). `fn_value` and `fn_rewrite` take only the names f g h k u v, so the area A(x) and the diagonal d are not names the board reads: a line writes the expression itself (for example −2x² + 60x = −2(x − 15)² + 450, as «A = …» is refused), and A and d stay in the paper text and the help.',
            "`poly_sign`'s start must be written «… ≤ 0» (or ≥, <, >), the trinomial on the left.",
            'Decimals in this exercise (7.5, 2.236, 8.29) are written with a point, as on the paper.',
            'A value refused by the domain (x = 30 in 4.b) is a card the student picks, not a line he writes.',
        ],
    ),
    dict(
        folder='3_3s-complexes-ex2', app='3s-complexes-ex2', index='3s-gp-cx-2', prefix='cp2', number=2,
        title='Exercice 2 : un carré dans le plan complexe, ensembles de points',
        chapters=['3s-se.nombres-complexes', '3s-m.nombres-complexes', '3s-st.nombres-complexes'],
        section=None, year='3ème année secondaire (Maths, Sc. exp, Sc. techniques)',
        src='docs/exercises/3se/T2_CH04_NOMBRES_COMPLEXES.md', ex='Exercice 2',
        check='docs/exercises/3se/check_t2_ch04.py', b1='docs/content/b1/3s-geometrie-plan.json',
        model='4s-ct-cpx-1',
        templates=['src/method/templatesComplex.ts', 'src/method/templatesComplexGeo.ts',
                   'src/method/templatesGeo.ts', 'src/method/templatesNumbers.ts'],
        schemas=['src/components/complex/complexPlaneSchema.ts', 'src/proof/schema.ts'],
        notes=[('pack-j-prep/DONE.md', 'notes of the session that built the complex pieces and the model 4s-ct-cpx-1')],
        docs=['docs/content/PACK_J_PLAN.md'],
        extra=[],
        pitfalls=[
            'Placing A, B, C (1.a) is a `ComplexPlane` task step (tap a crossing of the grid). Drawing a half-line by two taps and dragging points are NOT built.',
            'A help picture of a placed point uses `ComplexPlane` read-only (no `place`), with points of its own, never A, B, C, D.',
            'Write the affixes as z_A, z_B… the way the model does; i is written i, never j.',
            'The model is a Bac exercise: keep its structure, but the words and the level are 3ème (no exponential form, no equation with complex coefficients).',
        ],
    ),
    dict(
        folder='4_3s-complexes-ex3', app='3s-complexes-ex3', index='3s-gp-cx-3', prefix='cp3', number=3,
        title='Exercice 3 : vrai ou faux, puis formes trigonométriques',
        chapters=['3s-se.nombres-complexes', '3s-m.nombres-complexes', '3s-st.nombres-complexes'],
        section=None, year='3ème année secondaire (Maths, Sc. exp, Sc. techniques)',
        src='docs/exercises/3se/T2_CH04_NOMBRES_COMPLEXES.md', ex='Exercice 3',
        check='docs/exercises/3se/check_t2_ch04.py', b1='docs/content/b1/3s-geometrie-plan.json',
        model='4s-ct-cpx-1',
        templates=['src/method/templatesComplex.ts', 'src/method/templatesComplexGeo.ts',
                   'src/method/templatesNumbers.ts'],
        schemas=['src/components/complex/complexPlaneSchema.ts', 'src/proof/schema.ts'],
        notes=[('pack-j-prep/DONE.md', 'notes of the session that built the complex pieces and the model 4s-ct-cpx-1')],
        docs=['docs/content/PACK_J_PLAN.md'],
        extra=[('4s-diffeq-ex1', ['dq12a', 'dq12b'],
                'two «vrai ou faux» questions of another finished exercise: the pick, then the justification')],
        pitfalls=[
            'Each «vrai ou faux» (A1 to A5) is its own app question: the student picks vrai or faux, then justifies with a complex line (PACK_J_PLAN.md row 8). The truth is computed by the engine, never written by you.',
            'An argument is written with ≡ … [2π]; the model and templatesComplex.ts show how `cx_equation` and `cx_lines` take it.',
            'A help picture of an argument uses `ComplexPlane` read-only with a point of its own, never a, b, a² or a/b.',
            'The model is a Bac exercise: keep its structure, but the words and the level are 3ème.',
        ],
    ),
    dict(
        folder='5_3s-si-systemes-ex3', app='3s-si-systemes-ex3', index='3s-discret-sys-3', prefix='sy3', number=3,
        title='Exercice 3 : nombre de solutions et billets de cinéma',
        chapters=['3s-si.systemes-lineaires'], section='sciences-informatique',
        year="3ème année secondaire, Sciences de l'informatique",
        src='docs/exercises/3s/3s-discret/INFO_LOGIQUE_NUMERATION_SYSTEMES.md', ex='Exercice 3',
        check='docs/exercises/3s/3s-discret/check_info_logique_numeration_systemes.py',
        b1='docs/content/b1/3s-discret.json',
        model='1s-sys-3',
        templates=['src/method/templatesSystem.ts', 'src/method/templatesSystemChange.ts',
                   'src/method/templatesLetters.ts', 'src/method/templatesValue.ts'],
        schemas=['src/components/analysis/gridSchema.ts'],
        notes=[('sys1/NOTE.md', 'notes of the session that built line.system and its first exercise')],
        docs=['docs/content/PACK_B2_PLAN.md'],
        extra=[],
        pitfalls=[
            '`sys_solve` has `cramer: true` (D, Dx, Dy lines) and the named slips of PACK_B2_PLAN.md «Build log»; use them for question 1.',
            'The unknowns a and e of question 3 are letters the step declares; «a = …, e = …» on ONE line is not read: one unknown per line.',
            'This exercise is for Sciences de l\'informatique only: `"section": "sciences-informatique"` in the exercise JSON.',
            'The model is a 1ère exercise: keep its structure, but the words and the level are 3ème.',
        ],
    ),
]

DECISIONS = ['D99', 'D100', 'D107', 'D109', 'D111', 'D113', 'D114', 'D122', 'D123', 'D125', 'D128']


def read(rel):
    with open(os.path.join(ROOT, rel), encoding='utf8') as f:
        return f.read()


def section(md, start_pat, end_pat):
    out, on = [], False
    for line in md.split('\n'):
        if not on and re.match(start_pat, line):
            on = True
        elif on and re.match(end_pat, line):
            break
        if on:
            out.append(line)
    return '\n'.join(out)


def decisions_excerpt():
    lines = read('docs/DECISIONS.md').split('\n')
    out = ['# DECISIONS.md, excerpt: the decisions an exercise builder follows', '']
    i = 0
    while i < len(lines):
        m = re.match(r'^- \*\*(D\d+)\.', lines[i])
        if m and m.group(1) in DECISIONS:
            block = [lines[i]]
            j = i + 1
            while j < len(lines) and not re.match(r'^(- \*\*D\d+|## |# )', lines[j]):
                block.append(lines[j])
                j += 1
            out.append('\n'.join(block).rstrip())
            out.append('')
            i = j
        else:
            i += 1
    return '\n'.join(out)


def merged(title, parts):
    chunks = [f'# {title}', '',
              'Several repo files merged into one upload. Each starts with a line',
              '«===== FILE: <repo path> =====».', '']
    for path, text in parts:
        chunks.append(f'===== FILE: {path} =====')
        chunks.append(text.rstrip())
        chunks.append('')
    return '\n'.join(chunks) + '\n'


def compact(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(',', ':'))


def model_files(ex):
    m = ex['model']
    out = {
        'README': (f'The whole finished exercise {m} (check «Ready»), its four files. '
                   'Copy its STRUCTURE (how a question is cut into steps, the cards, the maps, the help ladders), '
                   'never its sentences or numbers.'),
        'exercise': json.loads(read(f'src/content/exercises/{m}.json')),
        'misconceptions': json.loads(read(f'src/content/exercises/{m}.misconceptions.json')),
        'trips': json.loads(read(f'src/content/trips.{m}.json')),
        'help': json.loads(read(f'src/content/help/{m}.json')),
    }
    for other, qs, why in ex['extra']:
        e = json.loads(read(f'src/content/exercises/{other}.json'))
        t = json.loads(read(f'src/content/trips.{other}.json'))
        h = json.loads(read(f'src/content/help/{other}.json'))
        out[f'extra_{other}'] = {
            'README': f'{other}, questions {", ".join(qs)} only: {why}.',
            'values': e.get('values'),
            'parts': [p for p in e['parts'] if p['id'] in qs],
            'trips': {q: t['questions'][q] for q in qs if q in t['questions']},
            'help': {q: h['ladders'][q] for q in qs if q in h['ladders']},
        }
    return out


def gap_rows(ex):
    if 'routes' in ex:
        return json.dumps(ex['routes'], ensure_ascii=False, indent=1)
    rows = json.loads(read(ex['b1']))
    return json.dumps([r for r in rows if r.get('exercise') == ex['index']], ensure_ascii=False, indent=1)


def note(rel):
    p = os.path.join(NOTES, rel)
    if not os.path.exists(p):
        return '(note not found)'
    # no machine paths in a handoff: the notes folder and the checkout become plain names
    text = open(p, encoding='utf8').read()
    return text.replace(NOTES, '<side-session notes>').replace(ROOT + '/', '').replace(ROOT, '<repo>')


def prompt(ex, files):
    chapters = ', '.join(ex['chapters'])
    shared = len(ex['chapters']) > 1
    if ex['section']:
        section_rule = f'It belongs to one section only: the exercise JSON has `"section": "{ex["section"]}"`.'
    elif shared:
        section_rule = (f'It is shared between the chapters {chapters}: the exercise JSON has NO `"section"` field, '
                        'and it uses only notions every one of these sections has learnt (SHARING.md).')
    else:
        section_rule = 'This class has one programme for all its sections: the exercise JSON has NO `"section"` field.'
    pit = '\n'.join(f'- {p}' for p in ex['pitfalls'])
    if ex.get('paper'):
        # a Bac paper: the statement is in its own file (docs/bac/...), the bank row only points to it
        stmt = section(read(ex['paper']), r'^## Énoncé', r'^## ')
    else:
        stmt = section(read(ex['src']), rf'^## {ex["ex"]}\b', r'^### Corrig')
    stmt = '\n'.join('    ' + l if l.strip() else '' for l in stmt.split('\n')).rstrip()
    flist = '\n'.join(f'- {name}: {why}' for name, why in files)
    route_note = ('The last block of 2_SOURCE.md gives engine-tested graph inputs grouped by paper question. '
                  'Use these in place of older gap-map recommendations. Each examples pair is a card key and a line accepted on that card. '
                  'Add labels, teaching steps, errors, help and two independent practices per board. '
                  'Cover the whole paper with the existing templates. Flag any blocker in the plan before drafting JSON.'
                  if 'routes' in ex else
                  'The gap-map rows (in 2_SOURCE.md) say which template each paper question fits. They are a starting point, not a promise.')
    return f'''===== BEGIN =====
You are building one exercise for MathClair, a mobile app that teaches Tunisian high-school maths. This exercise is NOT built yet: what you write goes into the app after our checks and a teacher's reading. You cannot run commands: you write the files, we run the checks and send you back the lines they refuse.

The uploaded files are repo files merged together. Each starts with «===== FILE: <repo path> =====».
{flist}

## 1. What the app is

- Tunisian students work exam-style exercises step by step. This one is for {ex['year']}.
- The student works on a «board»: for each question he orders a short plan (3 to 5 cards), then writes lines or picks cards. The ENGINE checks every line. Nothing the student sees as a mathematical fact is typed by hand: values come from the exercise's `values` (engine calls) and are shown as \\val{{id}}; each question's steps come from a template whose args the engine checks when the graph is built.
- Each line or card step has help in three levels that give and never ask (1 the idea, 2 a small example with its own numbers, 3 the method on our numbers), each level 1 and 2 in three kinds (Dessin, Exemple, Règle), and three prepared questions with prepared answers. Then similar questions he does alone.
- Languages: the exam paper is in French. The tutor speaks Tunisian Arabic (derja), with French class words kept in French in their own runs. Every derja sentence has a simple-French twin («simple»), shown to students who chose French.

## 2. Hard rules (never break one)

1. Correctness is computed, never generated. Every number shown as a fact in the exercise file is \\val{{id}}, computed by the engine from `values`. You never decide yourself that an answer is right. If the corrigé and the check script disagree, the check script wins: write it down in your plan.
2. No `eval`, no `new Function`, no code that runs student input.
3. Components and templates come from the registry only (3_CAPABILITIES.md, 6_SCHEMAS.ts.txt, 7_TEMPLATES_AND_CHECKS.ts.txt). Something new for the whole app (a template, a template argument, an engine function, a component, a schema field) is NOT yours to build: describe it in your plan, mark that question «Bientôt», and go on with the others.
4. `reviewed: false` everywhere (a Tunisian teacher reads the derja later).
5. Right-to-left rules: math is never inside an Arabic run. It goes in `math`, on its own line. A French word inside a derja sentence is its own `fr` run. Digits and formulas never share a line with Arabic words. Bidi controls and special spaces are written as \\u escapes in the JSON, never as literal characters.
6. Derja, not standard Arabic, and the class words in French. The words follow «Word choices» (DERJA_PASS.md) and «Clear for a medium student» (NEW_EXERCISE.md, D113). The refused words are in words.ts, clarity.ts and lexicon.ts (file 7).
7. Never copy text from a série, a devoir or a book. The statement and corrigé we give you are ours. Write your own explanations; do not copy the corrigé's sentences into the help.
8. No personal data anywhere.

## 3. Your task

Build the exercise in 2_SOURCE.md through stage 3 of NEW_EXERCISE.md.

- App id: `{ex['app']}`; contentVersion `{ex['app']}-0.1.0`; subject `analysis`; number {ex['number']}.
- Chapters: {chapters}. {section_rule}
- Question-id prefix: `{ex['prefix']}` (for example `{ex['prefix']}Q1a`). Every question id starts with it.
- French title: «{ex['title']}».
- {route_note}
- One paper question may become several app questions (one board step each). Decide it in your plan and say why.

The statement:

{stmt}

## 4. How to return files (exactly this, or our script cannot read them)

Each file is one block: a line «=== FILE: <name> ===», then a fenced code block holding only the file's content. JSON may be on one line. The plan, which is Markdown, uses a fence of FOUR backticks (````markdown … ````) so the fences inside it do not end it. Names:

- `plan.md`: the plan doc (the model is 4_MODEL_PLAN.md): the exercise as printed, the questions one line each with their template and what he writes or picks, every number as the engine computes it (the `values` call and the check script's result), what is new for the app, for each question the fact that decides it and its picture; at the end a section «Tutor notes» (English, one note per question, each naming the picture and the registry component that draws it).
- `exercise.head.json`: the exercise JSON WITHOUT its `parts` array (id, contentVersion, reviewed, title, number, subject, warmup, paper, values, results, deepDives, variants…). Its `paper.parts[].questions[]` lists every app question id in order: that order is the order of the parts.
- `misconceptions.json`: the misconceptions file (a JSON array), with every entry the whole exercise shares. Each has a French `title` and `why` for «Mes erreurs».
- `trips.overview.json`: the value of the maps file's `overview`.
- `help.glossary.json`: the help file's `glossary` array (3 or more entries).
- For EACH app question `<q>`:
  - `part.<q>.json`: that question's object of the exercise's `parts` array;
  - `trip.<q>.json`: the value of the maps file's `questions["<q>"]`;
  - `help.<q>.json`: the value of the help file's `ladders["<q>"]` (keys like `m<q>.<card id>`, as in the model);
  - `misconceptions.<q>.json` (only if needed): a JSON array of entries added for that question.

We put them together into the four files ourselves. A later block with the same name replaces an earlier one, so to fix a file, send it again whole.

## 5. The order of your replies

1. Reply 1: `plan.md` (stage 0, without the Tutor notes yet), then STOP and wait. We check the plan and answer «go on» or with changes. Do not send anything else in reply 1.
2. Reply 2: `exercise.head.json`, `misconceptions.json`, `trips.overview.json`, `help.glossary.json`.
3. Then one reply per app question, in order: its `part`, `trip`, `help` (and `misconceptions.<q>` if any). Say at the start of each reply which question it is and how many are left. You may put two short questions in one reply.
4. Last reply: `plan.md` again, whole, now with its «Tutor notes», then your report (section 8).

If a reply would be cut off for length, stop at the end of a whole file block and say «continued»: we answer «go on».

When we send you lines our checks refuse (✗), answer with the corrected blocks only, then go on, and apply the same fix to every later question.

## 6. Check your own work before each reply

You cannot run our checks, so read them in file 7 and apply them yourself:
- the schemas in file 6 (strict objects: no field the schema does not name);
- every value in the exercise file is \\val{{id}} of a `values` entry; every template arg as 3_CAPABILITIES.md and the template code describe;
- no refused word (words.ts, clarity.ts, lexicon.ts), a `simple` twin beside every derja sentence (`ar`), math only in `math`;
- the help rules in checks.ts: 3 levels per line and card step, the kinds, 3 prepared questions, no «؟» except in a prepared question, no level copying a card step's right card, example lines true and with no value of the question or of its similar questions.

## 7. Known pitfalls

From the first test of another AI on our app (each one was refused by our checks):
- The method words of words.ts are refused in every header, card and recipe: never write جزء، اجزاء، جزءين، نجمعو، نجمع، تجميع, nor «partie» or «combiner». Use نكتبو، نستعملو، نضربو، نحسبو.
- «القوس» is an unclear word: write « la parenthèse » (or « les parenthèses ») as a `fr` run.
- The HELP renderer cannot draw \\val{{…}}. In help math (levels, examples, legends), write the plain number. \\val is for the exercise file only.
- Standard Arabic forms are refused by the teacher: write derja (اكتب not أكتب; no «بعين الاعتبار», no dual forms like «عمليّتان»).
- A prepared question must match its prepared answer: the answer answers that exact question.
- Send the plan first and wait (reply 1). The first test skipped it.

From our own builds:
- `=`, `×` or any math symbol inside an Arabic run is refused: say it in words or put it in `math`.
- «؟» only in a prepared question. A help level or answer never asks, not even rhetorically.
- A help example must never use a value of the question or of its similar questions (numbers in sevenths, eighths or ninths rarely clash).
- A level 3 «method» line to fill needs at least 3 characters per template; a card step's level never copies its right card.
- A picture never draws the step's answer: draw a model with other numbers, and name it (`name`).
- `{{1}}` inside a `fr` skeleton is read as a node reference: write a set without braces there.
- KaTeX refuses \\implies, \\varnothing, \\mathcal, \\ell, \\| and \\%: use ⟹ (\\Longrightarrow), ∅ (\\emptyset), and write % in text.
- One idea keeps one word across the whole exercise.

For this exercise:
{pit}

## 8. Your report (in your last reply, plain text)

1. The list of app questions: id, paper number, template, what the student writes or picks at each step.
2. Anything new the app would need, and every «Bientôt» question with its reason.
3. Deviations from NEW_EXERCISE.md and why.
4. Derja words you were unsure of.
5. What in our docs was unclear, wrong or missing.
6. Anything you could not check yourself and expect our check to refuse.
===== END =====
'''


def build(ex, out):
    src_md = read(ex['src'])
    header = section(src_md, r'^# ', r'^## ')
    body = section(src_md, rf'^## {ex["ex"]}\b', r'^## Exercice')
    m = ex['model']
    mapping = 'engine-tested graph inputs' if 'routes' in ex else 'gap-map rows'
    caps = [('docs/content/B1_CAPABILITIES.md', read('docs/content/B1_CAPABILITIES.md'))]
    for d in ex.get('docs', []):
        caps.append((d, read(d)))
    for rel, why in ex['notes']:
        caps.append((f'session note {rel} ({why})', note(rel)))
    files = {
        '1_RULES.md': merged('1. The rules (read all of it first)', [
            ('docs/NEW_EXERCISE.md', read('docs/NEW_EXERCISE.md')),
            ('CLAUDE.md', read('CLAUDE.md')),
            ('docs/DERJA_PASS.md', read('docs/DERJA_PASS.md')),
            ('docs/DECISIONS.md (excerpt)', decisions_excerpt()),
            ('docs/content/SHARING.md', read('docs/content/SHARING.md')),
            ('docs/HELP_KINDS_PLAN.md', read('docs/HELP_KINDS_PLAN.md')),
            ('docs/WARMUP.md', read('docs/WARMUP.md')),
        ]),
        '2_SOURCE.md': merged(f'2. The exercise to build: its statement, our corrigé, its check script, its {mapping}', [
            (f'{ex["src"]} (chapter header)', header),
            *([(ex['paper'], read(ex['paper']))] if ex.get('paper') else []),
            (f'{ex["src"]}#{ex["ex"]}', body),
            (ex['check'], read(ex['check'])),
            (f'{ex["b1"]} (rows of {ex["index"]})', gap_rows(ex)),
        ]),
        '3_CAPABILITIES.md': merged('3. What the app can do today (templates, line kinds, keys, components) and notes on the pieces this exercise uses', caps),
        '4_MODEL_PLAN.md': merged(f'4. The finished plan doc of {m}, the model for yours', [
            (f'docs/exercises/{m.upper()}.md', read(f'docs/exercises/{m.upper()}.md')),
        ]),
        '5_MODEL.json': compact(model_files(ex)) + '\n',
        '6_SCHEMAS.ts.txt': merged('6. The schemas the files must pass (zod)',
                                   [(p, read(p)) for p in BASE_SCHEMAS + ex['schemas']]),
        '7_TEMPLATES_AND_CHECKS.ts.txt': merged('7. The templates this exercise uses and the rules the stage checks apply',
                                                [(p, read(p)) for p in ex['templates'] + ALWAYS_CHECKS]),
    }
    what = [
        ('1_RULES.md', 'how to build an exercise (NEW_EXERCISE.md, read all of it), the project rules (CLAUDE.md), the word choices (DERJA_PASS.md), the decisions you follow, the sharing rules, the help kinds, the warm-up.'),
        ('2_SOURCE.md', f'the exercise to build, our corrigé, its check script (exact values), its {mapping}.'),
        ('3_CAPABILITIES.md', 'what the app can do today (templates and their args, line kinds, keys, components), then notes on the pieces this exercise uses.'),
        ('4_MODEL_PLAN.md', f'the plan doc of a finished exercise ({m}): the model for your plan doc.'),
        ('5_MODEL.json', f'the four files of that finished exercise, whole' + (', and the extra model questions it names' if ex['extra'] else '') + '. Copy its STRUCTURE, never its sentences or numbers.'),
        ('6_SCHEMAS.ts.txt', 'the zod schemas your files must pass (exercise, help, maps, components).'),
        ('7_TEMPLATES_AND_CHECKS.ts.txt', 'the templates this exercise uses, the refused words (words.ts, clarity.ts, lexicon.ts) and the help rules (checks.ts). Use them to check your own work before you send it.'),
    ]
    files['0_PROMPT.txt'] = prompt(ex, what)
    d = os.path.join(out, ex['folder'])
    os.makedirs(d, exist_ok=True)
    # Reply transcripts and the batch README belong to the author.
    for name, text in files.items():
        with open(os.path.join(d, name), 'w', encoding='utf8') as f:
            f.write(text)
    return d, list(files)


def guard(d, files):
    bad = []
    for name in files:
        if name.lower().endswith('.pdf'):
            bad.append(f'{name}: a PDF')
        text = open(os.path.join(d, name), encoding='utf8').read()
        for path in re.findall(r'===== FILE: (\S+)', text):
            if FORBIDDEN.search(path):
                bad.append(f'{name}: includes {path}')
        if re.search(r'sk-ant-[A-Za-z0-9_-]{10,}', text):
            bad.append(f'{name}: something shaped like an API key')
        if re.search(r'/Users/[A-Za-z]', text):
            bad.append(f'{name}: a home-folder path')
    return bad


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--batch', choices=['1', '2', '3', '4', '5', '6'], default='1')
    batch = parser.parse_args().batch
    out = os.path.join(HERE, 'batch' + batch)
    exercises = EXERCISES
    if batch != '1':
        prepare = runpy.run_path(os.path.join(HERE, f'batch{batch}_sources', 'batch.py'))
        exercises = prepare['exercises'](ROOT)
    # the app ids and prefixes must be free
    taken = []
    for ex in exercises:
        if os.path.exists(os.path.join(ROOT, f'src/content/exercises/{ex["app"]}.json')):
            taken.append(f'{ex["app"]}: app id already built')
    exdir = os.path.join(ROOT, 'src/content/exercises')
    for name in os.listdir(exdir):
        if name.endswith('.json'):
            text = open(os.path.join(exdir, name), encoding='utf8').read()
            for ex in exercises:
                if f'"{ex["prefix"]}Q' in text:
                    taken.append(f'{ex["prefix"]}: prefix used in {name}')
    if taken:
        print('NOT FREE:\n  ' + '\n  '.join(taken))
        sys.exit(1)
    bad = []
    for ex in exercises:
        d, files = build(ex, out)
        bad += guard(d, files)
        total = 0
        print(f'== {ex["folder"]}')
        for name in sorted(files):
            size = os.path.getsize(os.path.join(d, name))
            total += size
            print(f'{size / 1024:8.1f} KB  {name}')
        print(f'{total / 1024:8.1f} KB  total')
    if bad:
        print('GUARD FAILED:\n  ' + '\n  '.join(bad))
        sys.exit(1)
    print('guard: no key, no PDF, no .env; app ids and prefixes free')


if __name__ == '__main__':
    main()
