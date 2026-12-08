"""Merges the B1 question maps into the gap list (D128, steps B1 to B3).

Reads docs/content/b1/<unit>.json (one object per question, see docs/content/B1_BRIEF.md),
the capability ids of docs/content/B1_CAPABILITIES.md and the indexes docs/exercises/index/*.json.

    python3 -I tools/content/gaps.py            # check the maps, print the summary
    python3 -I tools/content/gaps.py --write    # also write docs/content/b1/GAPS.json

Prints:
  - map errors (unknown ids, missing fields, exercises of an index not mapped);
  - per missing id (need: / new:): the questions, exercises and chapter slots that use it;
  - a greedy build order: each step adds the missing id that makes the most exercises
    fully buildable, with the exercises and slots unlocked so far.
"""
import glob
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
STATUS = {'ok', 'extend', 'missing'}
FAMILIES = {'algebra', 'analysis', 'sequences', 'integrals', 'geo2d', 'geo3d', 'trig', 'complex', 'arith',
            'counting', 'proba', 'stats', 'matrices', 'proof', 'reading', 'drawing'}


def known_ids():
    text = open(os.path.join(ROOT, 'docs/content/B1_CAPABILITIES.md'), encoding='utf-8').read()
    return set(re.findall(r'`((?:have|need):[A-Za-z0-9_.\-]+)`', text))


def index_entries():
    out = {}
    for p in sorted(glob.glob(os.path.join(ROOT, 'docs/exercises/index/*.json'))):
        unit = os.path.splitext(os.path.basename(p))[0]
        for e in json.load(open(p, encoding='utf-8')):
            out[e['id']] = (unit, e)
    return out


def main():
    write = '--write' in sys.argv
    ids = known_ids()
    entries = index_entries()
    errors = []
    rows = []
    for p in sorted(glob.glob(os.path.join(ROOT, 'docs/content/b1/*.json'))):
        name = os.path.basename(p)
        if name == 'GAPS.json':
            continue
        unit = os.path.splitext(name)[0]
        try:
            data = json.load(open(p, encoding='utf-8'))
        except ValueError as err:
            errors.append(f'{name}: not JSON ({err})')
            continue
        mapped = set()
        seen = set()
        for i, r in enumerate(data):
            where = f'{name}[{i}] {r.get("exercise")} {r.get("q")}'
            for f in ('exercise', 'q', 'type', 'needs', 'status'):
                if f not in r:
                    errors.append(f'{where}: no {f}')
            if r.get('exercise') not in entries:
                errors.append(f'{where}: exercise not in any index')
            key = (r.get('exercise'), r.get('q'))
            if key in seen:
                errors.append(f'{where}: the same (exercise, q) twice')
            seen.add(key)
            if str(r.get('type', '')).split('.')[0] not in FAMILIES:
                errors.append(f'{where}: type family of {r.get("type")!r} is not in the brief')
            if r.get('status') not in STATUS:
                errors.append(f'{where}: status {r.get("status")!r}')
            for n in r.get('needs', []):
                if n.startswith('new:'):
                    continue
                if n not in ids:
                    errors.append(f'{where}: unknown id {n}')
            missing = [n for n in r.get('needs', []) if not n.startswith('have:')]
            if r.get('status') == 'ok' and missing:
                errors.append(f'{where}: status ok but needs {missing}')
            if r.get('status') == 'missing' and not missing:
                errors.append(f'{where}: status missing but every id is have:')
            if r.get('status') == 'extend' and not r.get('note'):
                errors.append(f'{where}: extend without a note')
            mapped.add(r.get('exercise'))
            rows.append({**r, 'unit': unit})
        for ex_id, (u, e) in entries.items():
            if u == unit and not e.get('source', '').startswith('app:') and ex_id not in mapped:
                errors.append(f'{name}: exercise {ex_id} of the index is not mapped')

    # per exercise: the set of missing ids; an `extend` counts as its own piece
    ex_missing = {}
    for r in rows:
        s = ex_missing.setdefault(r['exercise'], set())
        for n in r.get('needs', []):
            if not n.startswith('have:'):
                s.add(n)
        if r.get('status') == 'extend':
            s.add('extend:' + r['exercise'])
    use = {}
    for r in rows:
        for n in r.get('needs', []):
            if n.startswith('have:'):
                continue
            u = use.setdefault(n, {'questions': 0, 'exercises': set(), 'slots': set()})
            u['questions'] += 1
            u['exercises'].add(r['exercise'])
            u['slots'].update(entries.get(r['exercise'], (None, {}))[1].get('slots', []))

    # greedy order: each step picks the id that completes the most exercises (ties: most uses)
    done = set()
    left = {e: set(m) for e, m in ex_missing.items()}
    ready = {e for e, m in left.items() if not {x for x in m if not x.startswith('extend:')}}
    order = []
    pool = set(use)
    while pool:
        def gain(n):
            return sum(1 for e, m in left.items() if e not in ready and
                       {x for x in m if not x.startswith('extend:')} <= done | {n})
        best = max(sorted(pool), key=lambda n: (gain(n), len(use[n]['exercises'])))
        done.add(best)
        pool.discard(best)
        new_ready = {e for e, m in left.items() if e not in ready and
                     {x for x in m if not x.startswith('extend:')} <= done}
        ready |= new_ready
        order.append({'id': best, 'unlocks': sorted(new_ready), 'ready_total': len(ready),
                      'slots_total': len({s for e in ready for s in entries.get(e, (None, {}))[1].get('slots', [])})})

    print(f'{len(rows)} questions in {len(ex_missing)} exercises; {len(errors)} map errors')
    for e in errors[:60]:
        print('  ERROR', e)
    counts = {s: sum(1 for r in rows if r.get('status') == s) for s in sorted(STATUS)}
    print('status:', counts)
    start = sum(1 for e, m in ex_missing.items() if not {x for x in m if not x.startswith('extend:')})
    print(f'buildable today (extends aside): {start} exercises')
    print('\nmissing ids by exercises:')
    for n, u in sorted(use.items(), key=lambda kv: -len(kv[1]['exercises']))[:40]:
        print(f'  {n:40s} {len(u["exercises"]):4d} ex {u["questions"]:5d} q {len(u["slots"]):4d} slots')
    print('\ngreedy order (first 25):')
    for i, o in enumerate(order[:25], 1):
        print(f'  {i:2d}. {o["id"]:40s} +{len(o["unlocks"]):3d} ex -> {o["ready_total"]} ex, {o["slots_total"]} slots')
    if write:
        out = {
            'uses': {n: {'questions': u['questions'], 'exercises': sorted(u['exercises']), 'slots': sorted(u['slots'])}
                     for n, u in use.items()},
            'order': order,
            'exercises': {e: sorted(m) for e, m in ex_missing.items()},
        }
        json.dump(out, open(os.path.join(ROOT, 'docs/content/b1/GAPS.json'), 'w', encoding='utf-8'),
                  ensure_ascii=False, indent=1)
        print('wrote docs/content/b1/GAPS.json')
    return 1 if errors else 0


if __name__ == '__main__':
    sys.exit(main())
