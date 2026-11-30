#!/usr/bin/env python3
"""
The Bac tab's paper data (C4, D117): src/content/bac/papers.json, made from
the 18 session notes of this folder (20xx-principale.md, 20xx-controle.md).

    python3 -I docs/bac/maths/papers.py          write the file
    python3 -I docs/bac/maths/papers.py --check  exit 1 when it is out of date

Per session: the exam header (year, session, duration, coefficient, annexe)
and its exercises (number, points, main chapter, other chapters, the one-line
summary, the wording as in the note, the app exercise when one is built).
The wording keeps the note's markdown and $…$ math; the figure descriptions
written for us (lines starting with «>») are left out. reviewed: false: the
wording is an agent's transcription, read against the PDFs before release.
No correction text is ever copied (D117).
"""
import json
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[2]
OUT = ROOT / 'src' / 'content' / 'bac' / 'papers.json'
EXERCISES = ROOT / 'src' / 'content' / 'exercises'


def app_exercises():
    """`bac2022c-ex2` → its file, for the Maths section exercises only."""
    out = {}
    for f in EXERCISES.glob('bac*.json'):
        d = json.loads(f.read_text())
        if isinstance(d, dict) and d.get('section') == 'mathematiques':
            out[d['id']] = d
    return out


def cells(line):
    return [c.strip() for c in line.strip().strip('|').split('|')]


def points(s):
    return float(s.replace(',', '.'))


def chapters(s):
    return [c.strip() for c in re.split(r'[,;]', s) if re.match(r'^\s*[1-4]s', c)]


def paper(path, built):
    text = path.read_text()
    lines = text.splitlines()
    m = re.match(r'^(\d{4})-(principale|controle)\.md$', path.name)
    year, session = int(m.group(1)), m.group(2)
    head = '\n'.join(lines[:12])
    dm = re.search(r'Durée\s+(\d+)\s*h,\s*coefficient\s+(\d+)', head)
    annexe = re.search(r'Annexe à rendre\s*:\s*([^\n]*)', head)
    has_annexe = bool(annexe) and not annexe.group(1).strip().lower().startswith('aucune')

    # The overview table: | Ex | Points | Chapitre principal | Autres | En une ligne | Figure |
    rows = []
    start = next(i for i, l in enumerate(lines) if l.startswith("## Vue d'ensemble"))
    for l in lines[start + 1:]:
        if l.startswith('## '):
            break
        c = cells(l) if l.startswith('|') else None
        if c and re.match(r'^\d+$', c[0]):
            rows.append(c)

    exercises = []
    for c in rows:
        n = int(c[0])
        # The wording: «### Énoncé» of «## Exercice n», up to the next «### ».
        sec = re.search(
            rf'^## Exercice {n}\b.*?$(.*?)(?=^## Exercice |\Z)', text, re.S | re.M
        )
        body = sec.group(1) if sec else ''
        st = re.search(r'^### Énoncé\s*$(.*?)(?=^### |\Z)', body, re.S | re.M)
        wording = []
        for l in (st.group(1) if st else '').splitlines():
            if l.strip().startswith('>'):
                continue
            wording.append(l.rstrip())
        while wording and not wording[0].strip():
            wording.pop(0)
        while wording and not wording[-1].strip():
            wording.pop()
        app_id = f"bac{year}{'p' if session == 'principale' else 'c'}-ex{n}"
        main = chapters(c[2])
        exercises.append({
            'n': n,
            'points': points(c[1]),
            'chapter': main[0] if main else c[2],
            'others': chapters(c[3]),
            'line': c[4],
            'appId': app_id if app_id in built else None,
            'wording': wording,
        })
    return {
        'id': f'{year}-{session}',
        'year': year,
        'session': session,
        'section': 'mathematiques',
        'hours': int(dm.group(1)) if dm else 4,
        'coefficient': int(dm.group(2)) if dm else 4,
        'annexe': has_annexe,
        'exercises': exercises,
    }


def build():
    built = app_exercises()
    papers = [
        paper(p, built)
        for p in sorted(HERE.glob('20*-*.md'), key=lambda p: p.name, reverse=True)
    ]
    # Newest first; in a year, the principale before the contrôle.
    papers.sort(key=lambda p: (-p['year'], p['session'] != 'principale'))
    return {'reviewed': False, 'source': 'docs/bac/maths/*.md (papers.py)', 'papers': papers}


def main():
    data = json.dumps(build(), ensure_ascii=False, indent=2) + '\n'
    if '--check' in sys.argv:
        same = OUT.exists() and OUT.read_text() == data
        print('papers.json is up to date' if same else 'papers.json is out of date: run docs/bac/maths/papers.py')
        sys.exit(0 if same else 1)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(data)
    d = json.loads(data)
    print(f"{len(d['papers'])} papers, {sum(len(p['exercises']) for p in d['papers'])} exercises → {OUT.relative_to(ROOT)}")


if __name__ == '__main__':
    main()
