#!/usr/bin/env python3
"""Variant A: take our built 3s-derivee-ex3 out of a SEPARATE checkout (a git
worktree made for the test), so the other agent cannot read or copy it.

    python3 hide_target.py --root <the test worktree>

It refuses to run in the main checkout. In <root> it:
  - deletes the exercise's files: JSON, misconceptions, trips, help, play test,
    plan doc (docs/exercises/3S-DERIVEE-EX3.md);
  - unregisters it: src/app/exercises.ts, src/hybrid/tour/tour.ts,
    src/content/help/help.ts, src/ai/packs/notes.ts (TUTOR_NOTES),
    src/content/curriculumMap.json, src/app/catalogIndex.generated.json.
Comments in other files that only name it (for example «Model:
3s-derivee-ex3.play.test.ts») stay; they hold no content.
At the end it lists every file of <root>/src and <root>/docs/exercises that
still holds the id, so you can see what is left.

Python 3, standard library only.
"""
import argparse
import json
import os
import re
import sys

TARGET = '3s-derivee-ex3'
IMPORT = 'ex3sDeriveeEx3'
MAIN_CHECKOUT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))


def edit(path, fn):
    text = open(path, encoding='utf8').read()
    new = fn(text)
    if new == text:
        print(f'  unchanged {path} (nothing of {TARGET} found)')
    else:
        open(path, 'w', encoding='utf8').write(new)
        print(f'  edited {path}')


def drop_block(text, start):
    """Remove from `start` (the beginning of a line) to the matching closing brace, string-aware."""
    i = text.index('{', start)
    depth, quote = 0, None
    while i < len(text):
        ch = text[i]
        if quote:
            if ch == '\\':
                i += 2
                continue
            if ch == quote:
                quote = None
        elif ch in '\'"`':
            quote = ch
        elif ch == '{':
            depth += 1
        elif ch == '}':
            depth -= 1
            if depth == 0:
                end = i + 1
                if text[end:end + 1] == ',':
                    end += 1
                if text[end:end + 1] == '\n':
                    end += 1
                return text[:start] + text[end:]
        i += 1
    sys.exit('unbalanced braces while removing a block')


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--root', required=True)
    root = os.path.abspath(ap.parse_args().root)
    if root == MAIN_CHECKOUT:
        sys.exit('Refusing: this is the main checkout. Run it in the test worktree only.')
    if not os.path.exists(os.path.join(root, 'src', 'app', 'exercises.ts')):
        sys.exit(f'{root} does not look like a MathClair checkout')
    os.chdir(root)

    for f in [f'src/content/exercises/{TARGET}.json', f'src/content/exercises/{TARGET}.misconceptions.json',
              f'src/content/trips.{TARGET}.json', f'src/content/help/{TARGET}.json',
              f'src/content/help/{TARGET}.test.ts', f'src/hybrid/conductor/{TARGET}.play.test.ts',
              f'docs/exercises/{TARGET.upper()}.md']:
        if os.path.exists(f):
            os.remove(f)
            print(f'  removed {f}')

    edit('src/app/exercises.ts', lambda t: re.sub(
        r"  entry\(\n    '" + re.escape(TARGET) + r"',\n.*?\n  \),\n", '', t, count=1, flags=re.S))
    edit('src/hybrid/tour/tour.ts', lambda t: re.sub(
        r'^import ' + IMPORT + r' from [^\n]*\n', '', re.sub(r'^  ' + IMPORT + r',\n', '', t, flags=re.M), flags=re.M))
    edit('src/content/help/help.ts', lambda t: re.sub(
        r'^import ' + IMPORT + r' from [^\n]*\n', '',
        re.sub(r"^  '" + re.escape(TARGET) + r"': " + IMPORT + r',\n', '', t, flags=re.M), flags=re.M))

    def notes(t):
        m = re.search(r"^  '" + re.escape(TARGET) + r"': \{", t, flags=re.M)
        return drop_block(t, m.start()) if m else t
    edit('src/ai/packs/notes.ts', notes)

    def curriculum(t):
        data = json.loads(t)
        n = 0
        for track in data.get('tracks', []):
            for chapter in track.get('chapters', []):
                before = len(chapter.get('exercises', []))
                chapter['exercises'] = [e for e in chapter.get('exercises', []) if e.get('id') != TARGET]
                n += before - len(chapter['exercises'])
        print(f'  {n} chapter links removed')
        return json.dumps(data, ensure_ascii=False, indent=2) + '\n' if n else t
    edit('src/content/curriculumMap.json', curriculum)

    def index(t):
        data = json.loads(t)
        if TARGET not in data:
            return t
        del data[TARGET]
        return json.dumps(data, ensure_ascii=False, indent=2) + '\n'
    edit('src/app/catalogIndex.generated.json', index)

    left = []
    for top in ('src', os.path.join('docs', 'exercises')):
        for d, _, files in os.walk(top):
            for f in files:
                p = os.path.join(d, f)
                try:
                    if TARGET in open(p, encoding='utf8', errors='ignore').read():
                        left.append(p)
                except OSError:
                    pass
    print('files that still name it (comments, other tests):' if left else 'nothing names it any more')
    for p in sorted(left):
        print('  ' + p)


if __name__ == '__main__':
    main()
