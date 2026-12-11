#!/usr/bin/env python3
"""Build docs/content/other-ai-test/bundle/: the files the owner uploads to the
other AI (variant B), merged into a few text files so a chat upload limit is
not a problem. Read-only on the repo; writes only into bundle/.

    python3 docs/content/other-ai-test/make_bundle.py

It never copies the target exercise's built files (3s-derivee-ex3: its JSON,
misconceptions, trips, help, tests, plan doc), any key or .env file, .claude/,
or a PDF. The last lines it prints are the guard's result and the sizes.
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
OUT = os.path.join(HERE, 'bundle')
TARGET = '3s-derivee-ex3'
MODEL = '4s-ln-ex2'
# Questions of the model given whole (a limit, a relation, a tangent); every
# other question of the model gives only its method graphs.
MODEL_FULL = ['lxB1a', 'lxB2c', 'lxB3b']

FORBIDDEN = re.compile(
    r'(3s-derivee-ex3|3S-DERIVEE-EX3|llmLocal|\.env|\.claude/|\.pdf$|key)',
    re.IGNORECASE,
)


def read(rel, lines=None):
    with open(os.path.join(ROOT, rel), encoding='utf8') as f:
        text = f.read()
    if lines:
        a, b = lines
        text = '\n'.join(text.split('\n')[a - 1 : b])
    return text


def section(md, start_pat, end_pat):
    """The lines of md from the first line matching start_pat to the line before end_pat."""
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
    md = read('docs/DECISIONS.md')
    wanted = ['D99', 'D100', 'D107', 'D109', 'D111', 'D113', 'D114',
              'D122', 'D123', 'D125', 'D128']
    lines = md.split('\n')
    out = ['# DECISIONS.md, excerpt: the decisions an exercise builder follows', '']
    i = 0
    while i < len(lines):
        m = re.match(r'^- \*\*(D\d+)\.', lines[i])
        if m and m.group(1) in wanted:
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


def gap_rows():
    rows = json.loads(read('docs/content/b1/3s-analyse-b.json'))
    return json.dumps([r for r in rows if r.get('exercise') == '3sab-fd-3'],
                      ensure_ascii=False, indent=1)


def model_excerpt():
    ex = json.loads(read(f'src/content/exercises/{MODEL}.json'))
    mis = json.loads(read(f'src/content/exercises/{MODEL}.misconceptions.json'))
    trips = json.loads(read(f'src/content/trips.{MODEL}.json'))
    helpf = json.loads(read(f'src/content/help/{MODEL}.json'))

    def graphs_only(part):
        found = []

        def walk(o, path):
            if isinstance(o, dict):
                if 'template' in o:
                    found.append({'at': path, 'graph': o})
                    return
                for k, v in o.items():
                    walk(v, f'{path}.{k}')
            elif isinstance(o, list):
                for n, v in enumerate(o):
                    walk(v, f'{path}[{n}]')

        walk(part, '')
        return {'id': part['id'], 'goal': part.get('goal'),
                'NOTE': 'excerpt: only the method graphs of this question',
                'graphs': found}

    head = {k: v for k, v in ex.items() if k != 'parts'}
    head['parts'] = [p if p['id'] in MODEL_FULL else graphs_only(p) for p in ex['parts']]
    return {
        'README': (
            f'Excerpt of the finished exercise {MODEL} (pack A pilot, check «Ready»). '
            f'Questions {", ".join(MODEL_FULL)} are given whole in every file; the others '
            'give only their method graphs. Copy its STRUCTURE, never its sentences or numbers.'),
        'exercise': head,
        'misconceptions': mis,
        'trips': {**{k: v for k, v in trips.items() if k != 'questions'},
                  'questions': {k: v for k, v in trips['questions'].items() if k in MODEL_FULL}},
        'help': {**{k: v for k, v in helpf.items() if k != 'ladders'},
                 'ladders': {k: v for k, v in helpf['ladders'].items() if k in MODEL_FULL}},
    }


def merged(title, parts):
    chunks = [f'# {title}', '',
              'Several repo files merged into one upload. Each starts with a line',
              '«===== FILE: <repo path> =====».', '']
    for path, text in parts:
        chunks.append(f'===== FILE: {path} =====')
        chunks.append(text.rstrip())
        chunks.append('')
    return '\n'.join(chunks) + '\n'


def main():
    src_md = read('docs/exercises/3se/T1_CH06_FONCTION_DERIVEE.md')
    header = section(src_md, r'^# 3ème', r'^---')
    ex3 = section(src_md, r'^## Exercice 3', r'^## Exercice 4')
    files = {
        '1_RULES.md': merged('1. The rules (read all of it first)', [
            ('docs/NEW_EXERCISE.md', read('docs/NEW_EXERCISE.md')),
            ('CLAUDE.md', read('CLAUDE.md')),
            ('docs/DERJA_PASS.md', read('docs/DERJA_PASS.md')),
            ('docs/DECISIONS.md (excerpt)', decisions_excerpt()),
            ('docs/content/SHARING.md (up to «4ème année»)',
             section(read('docs/content/SHARING.md'), r'^# Which', r'^## 4ème année')),
            ('docs/HELP_KINDS_PLAN.md', read('docs/HELP_KINDS_PLAN.md')),
            ('docs/WARMUP.md', read('docs/WARMUP.md')),
        ]),
        '2_SOURCE.md': merged('2. The exercise to build: its statement, our corrigé, its check script, its gap-map rows', [
            ('docs/exercises/3se/T1_CH06_FONCTION_DERIVEE.md (chapter header)', header),
            ('docs/exercises/3se/T1_CH06_FONCTION_DERIVEE.md#exercice-3', ex3),
            ('docs/exercises/3se/check_t1_ch06.py', read('docs/exercises/3se/check_t1_ch06.py')),
            ('docs/content/b1/3s-analyse-b.json (rows of 3sab-fd-3)', gap_rows()),
        ]),
        '3_CAPABILITIES.md': merged('3. What the app can do today (templates, line kinds, keys, components)', [
            ('docs/content/B1_CAPABILITIES.md (Part 1 only)',
             section(read('docs/content/B1_CAPABILITIES.md'), r'^# B1 capabilities', r'^# Part 2')),
        ]),
        '4_MODEL_PLAN.md': merged(f'4. A finished plan doc of another exercise ({MODEL}), as a model for yours', [
            (f'docs/exercises/{MODEL.upper()}.md', read(f'docs/exercises/{MODEL.upper()}.md')),
        ]),
        '5_MODEL_EXCERPT.json': None,
        '6_SCHEMAS.ts.txt': merged('6. The schemas the files must pass (zod)', [
            ('src/content/schema.ts', read('src/content/schema.ts')),
            ('src/content/help/schema.ts', read('src/content/help/schema.ts')),
            ('src/hybrid/tour/schema.ts', read('src/hybrid/tour/schema.ts')),
            ('src/components/contract.ts', read('src/components/contract.ts')),
            ('src/components/analysis/schemas.ts', read('src/components/analysis/schemas.ts')),
        ]),
        '7_TEMPLATES_AND_CHECKS.ts.txt': merged('7. The analysis templates and the rules the stage checks apply', [
            ('src/method/templatesFunction.ts', read('src/method/templatesFunction.ts')),
            ('src/method/templatesLimit.ts', read('src/method/templatesLimit.ts')),
            ('src/method/templatesRelation.ts', read('src/method/templatesRelation.ts')),
            ('src/content/clarity.ts', read('src/content/clarity.ts')),
            ('src/ai/prompt/lexicon.ts', read('src/ai/prompt/lexicon.ts')),
            ('src/content/help/checks.ts', read('src/content/help/checks.ts')),
        ]),
    }
    os.makedirs(OUT, exist_ok=True)
    for name in os.listdir(OUT):
        os.remove(os.path.join(OUT, name))
    for name, text in files.items():
        if text is None:
            text = json.dumps(model_excerpt(), ensure_ascii=False, separators=(',', ':')) + '\n'
        with open(os.path.join(OUT, name), 'w', encoding='utf8') as f:
            f.write(text)

    # Guard: no target file, no key, no PDF. The target's id may appear only in
    # the source and gap rows (as «3sab-fd-3» or in prose), never as built content.
    bad = []
    for name in os.listdir(OUT):
        if name.lower().endswith('.pdf'):
            bad.append(f'{name}: a PDF')
        text = open(os.path.join(OUT, name), encoding='utf8').read()
        for path in re.findall(r'===== FILE: (\S+)', text):
            if FORBIDDEN.search(path):
                bad.append(f'{name}: includes {path}')
        if re.search(r'sk-ant-[A-Za-z0-9_-]{10,}', text):
            bad.append(f'{name}: something shaped like an API key')
        if re.search(r'"blockId":\s*"fd3-', text) or '"fd3Q' in text:
            bad.append(f'{name}: content of the built target')
    total = 0
    for name in sorted(os.listdir(OUT)):
        size = os.path.getsize(os.path.join(OUT, name))
        total += size
        print(f'{size / 1024:8.1f} KB  {name}')
    print(f'{total / 1024:8.1f} KB  total')
    if bad:
        print('GUARD FAILED:\n  ' + '\n  '.join(bad))
        sys.exit(1)
    print('guard: no target file, no key, no PDF')


if __name__ == '__main__':
    main()
