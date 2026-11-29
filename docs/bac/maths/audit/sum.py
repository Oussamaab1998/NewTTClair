"""Check the 18 audit files against the note tables and the catalogue, then sum them up.
Usage: python3 -I docs/bac/maths/audit/sum.py docs/bac/maths
"""
import collections
import glob
import json
import os
import re
import sys

base = sys.argv[1]
cat = open(os.path.join(base, 'audit', 'CATALOGUE.md')).read()
ids = set(re.findall(r'^\| ([A-Z][A-Za-z0-9]*\.[A-Za-z_]+) \|', cat, re.M))

def note_rows(path):
    rows, ex, inq = [], None, False
    for line in open(path):
        m = re.match(r'## Exercice (\d+)', line)
        if m:
            ex = int(m.group(1))
        if line.startswith('### Questions'):
            inq = True
            continue
        if line.startswith('### ') or line.startswith('## '):
            inq = False
        if inq and line.startswith('|') and not line.startswith('| Q') and not line.startswith('|---'):
            c = [x.strip() for x in line.strip().strip('|').split('|')]
            rows.append((ex, c[0]))
    return rows

problems = []
use = collections.Counter()
use_ex = collections.defaultdict(set)
gaps = []
total = withgap = unsure = 0
per_fam = collections.Counter()
for note in sorted(glob.glob(os.path.join(base, '20*.md'))):
    s = os.path.basename(note)[:-3]
    ap = os.path.join(base, 'audit', s + '.json')
    if not os.path.exists(ap):
        problems.append(f'{s}: no audit file')
        continue
    try:
        a = json.load(open(ap))
    except Exception as e:
        problems.append(f'{s}: bad json {e}')
        continue
    want = collections.Counter(note_rows(note))
    got = collections.Counter((q.get('ex'), str(q.get('q'))) for q in a['questions'])
    if want != got:
        miss = want - got
        extra = got - want
        if miss:
            problems.append(f'{s}: missing {sorted(miss)[:6]}')
        if extra:
            problems.append(f'{s}: extra {sorted(extra)[:6]}')
    for q in a['questions']:
        total += 1
        for c in q.get('caps', []):
            if c not in ids:
                problems.append(f"{s} Ex{q['ex']} {q['q']}: unknown id {c}")
            use[c] += 1
            use_ex[c].add(f"{s}#{q['ex']}")
            per_fam[c.split('.')[0]] += 1
        if q.get('gap'):
            withgap += 1
        if q.get('sure') is False:
            unsure += 1
    for g in a.get('gaps', []):
        gaps.append((s, g))

print('sub-questions', total, 'with gap', withgap, 'unsure', unsure)
print('problems', len(problems))
for p in problems[:60]:
    print('  ', p)
print('--- ids by use (questions, exercises)')
for c, n in use.most_common():
    print(f'{n:4d} {len(use_ex[c]):3d}  {c}')
print('--- unused ids:', sorted(ids - set(use)))
print('--- gaps')
for s, g in gaps:
    print(f"[{s}] ({g.get('kind')}) {g.get('desc')} :: {', '.join(g.get('questions', []))}")
