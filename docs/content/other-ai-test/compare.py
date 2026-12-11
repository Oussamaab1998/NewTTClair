#!/usr/bin/env python3
"""Put the other AI's exercise beside ours: what each question uses, how much
help there is, how its words compare, and how many sentences are copied.
Read-only on both checkouts.

    python3 compare.py --ours <main checkout> --theirs <test checkout> \
        [--our-id 3s-derivee-ex3] [--their-id 3s-derivee-other-ex3] [--baseline 3s-derivee-ex2]

The baseline is another of our exercises in the same chapter: two exercises
written apart share some sentences anyway (the plan openings, «Je ne sais pas»…),
so a copy is judged against that baseline overlap, not against zero.

Python 3, standard library only.
"""
import argparse
import collections
import json
import os
import re


def load(root, ex_id):
    def j(rel):
        p = os.path.join(root, rel)
        return json.load(open(p, encoding='utf8')) if os.path.exists(p) else None
    return {
        'exercise': j(f'src/content/exercises/{ex_id}.json'),
        'misconceptions': j(f'src/content/exercises/{ex_id}.misconceptions.json') or [],
        'trips': j(f'src/content/trips.{ex_id}.json'),
        'help': j(f'src/content/help/{ex_id}.json'),
    }


def walk(o, fn):
    if isinstance(o, dict):
        fn(o)
        for v in o.values():
            walk(v, fn)
    elif isinstance(o, list):
        for v in o:
            walk(v, fn)


def texts(ex):
    """Every derja sentence (runs joined) and every simple-French twin."""
    ar, fr = [], []

    def grab(d):
        if isinstance(d.get('ar'), list):
            s = ''.join(r.get('ar', '') or r.get('fr', '') for r in d['ar'] if isinstance(r, dict))
            if s.strip():
                ar.append(s)
        if isinstance(d.get('simple'), str) and d['simple'].strip():
            fr.append(d['simple'])
    for k in ('exercise', 'trips', 'help'):
        if ex[k]:
            walk(ex[k], grab)
    walk(ex['misconceptions'], grab)
    return ar, fr


def latin_in_ar(ex):
    """Arabic runs that hold Latin letters or digits (math or French left inside a derja run)."""
    bad = []

    def grab(d):
        if isinstance(d.get('ar'), list):
            for r in d['ar']:
                if isinstance(r, dict) and isinstance(r.get('ar'), str) and re.search(r'[A-Za-z0-9]', r['ar']):
                    bad.append(r['ar'])
    for k in ('exercise', 'trips', 'help'):
        if ex[k]:
            walk(ex[k], grab)
    return bad


def pairs(ex):
    """(derja sentence, its simple-French twin) pairs."""
    out = []

    def grab(d):
        if isinstance(d.get('ar'), list) and isinstance(d.get('simple'), str):
            s = ''.join(r.get('ar', '') or ('«' + r.get('fr', '') + '»') for r in d['ar'] if isinstance(r, dict))
            out.append((s, d['simple'], d.get('math')))
    for k in ('exercise', 'trips', 'help'):
        if ex[k]:
            walk(ex[k], grab)
    return out


def norm(s):
    return re.sub(r'\s+', ' ', re.sub(r'[\u2066-\u2069\u200e\u200f]', '', s)).strip()


def questions(ex):
    rows = []
    if not ex['exercise']:
        return rows
    for part in ex['exercise'].get('parts', []):
        graph, similar, kinds = None, 0, collections.Counter()

        def grab(d):
            nonlocal graph
            if graph is None and isinstance(d.get('template'), str):
                graph = d
            if isinstance(d.get('kind'), str):
                kinds[d['kind']] += 1
        walk(part, grab)
        steps = part.get('groups', [{}])[0].get('steps', []) if part.get('groups') else []
        for s in steps:
            similar += len(s.get('similar', []))
        ladders = (ex['help'] or {}).get('ladders', {}).get(part['id'], {})
        prepared = sum(len(l.get('questions', [])) for l in ladders.values())
        rows.append({
            'id': part['id'],
            'template': graph['template'] if graph else '—',
            'args': ', '.join(sorted((graph or {}).get('args', {}).keys())),
            'cards': kinds.get('step', 0),
            'similar': similar,
            'ladders': len(ladders),
            'prepared': prepared,
        })
    return rows


def summary(ex):
    e = ex['exercise'] or {}
    ar, fr = texts(ex)
    help_ = ex['help'] or {}
    slips = sum(1 for m in ex['misconceptions'] if isinstance(m, dict))
    return {
        'questions': len(e.get('parts', [])),
        'warm-up questions': len((e.get('warmup') or {}).get('questions', [])),
        'engine values (values)': len(e.get('values', {}) or {}),
        'misconceptions (own file)': slips,
        'help ladders (steps with 3 levels)': sum(len(v) for v in help_.get('ladders', {}).values()),
        'prepared questions': sum(len(l.get('questions', [])) for v in help_.get('ladders', {}).values() for l in v.values()),
        'glossary entries': len(help_.get('glossary', [])),
        'derja sentences': len(ar),
        'French twins': len(fr),
        'mean derja sentence length (chars)': round(sum(map(len, ar)) / len(ar), 1) if ar else 0,
        'Arabic runs with Latin letters or digits': len(latin_in_ar(ex)),
    }


def overlap(a, b):
    """Share of a's distinct sentences found word for word in b."""
    sa, sb = {norm(x) for x in a}, {norm(x) for x in b}
    return (len(sa & sb), len(sa)) if sa else (0, 0)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--ours', required=True)
    ap.add_argument('--theirs', required=True)
    ap.add_argument('--our-id', default='3s-derivee-ex3')
    ap.add_argument('--their-id', default='3s-derivee-other-ex3')
    ap.add_argument('--baseline', default='3s-derivee-ex2')
    ap.add_argument('--args', action='store_true', help='print every question\'s main graph (template and args), theirs then ours')
    ap.add_argument('--sample', type=int, default=0, help='print N random derja sentences with their twins, from both, unlabelled')
    a = ap.parse_args()
    ours, theirs = load(a.ours, a.our_id), load(a.theirs, a.their_id)
    base = load(a.ours, a.baseline)
    if not theirs['exercise']:
        raise SystemExit(f'no exercise {a.their_id} under {a.theirs}')

    print(f'# {a.their_id} (other AI) beside {a.our_id} (ours)\n')
    print('## Totals\n')
    so, st = summary(ours), summary(theirs)
    print('| | ours | theirs |\n|---|---:|---:|')
    for k in so:
        print(f'| {k} | {so[k]} | {st[k]} |')

    print('\n## Questions\n')
    print('| # | ours: id, template, cards, similar, ladders, prepared | theirs: id, template, cards, similar, ladders, prepared |')
    print('|---|---|---|')
    qo, qt = questions(ours), questions(theirs)
    for n in range(max(len(qo), len(qt))):
        def cell(r):
            return f"{r['id']} · {r['template']} · {r['cards']} · {r['similar']} · {r['ladders']} · {r['prepared']}" if r else '—'
        print(f'| {n + 1} | {cell(qo[n] if n < len(qo) else None)} | {cell(qt[n] if n < len(qt) else None)} |')
    print('\nTemplate args per question (theirs): ' + '; '.join(f"{r['id']}: {r['args']}" for r in qt))

    print('\n## Copied sentences (word for word)\n')
    ar_o, fr_o = texts(ours)
    ar_t, fr_t = texts(theirs)
    ar_b, fr_b = texts(base)
    for label, t, o, b in (('derja', ar_t, ar_o, ar_b), ('simple French', fr_t, fr_o, fr_b)):
        hit, tot = overlap(t, o)
        bh, bt = overlap(b, o)
        print(f'- {label}: {hit} of {tot} of their distinct sentences are in ours '
              f'({100 * hit / max(tot, 1):.0f}%); baseline {a.baseline} vs ours: {100 * bh / max(bt, 1):.0f}%')
    print('\nWell above the baseline means copying from our built files (or from the same model exercise): read the common sentences.')

    if a.args:
        for label, ex in (('theirs', theirs), ('ours', ours)):
            print(f'\n## Main graphs, {label}\n')
            for part in ex['exercise'].get('parts', []):
                found = []
                walk(part, lambda d: found.append(d) if isinstance(d.get('template'), str) and 'names' in d else None)
                for g in found[:1]:
                    print(f"- {part['id']}: {g['template']} {json.dumps(g.get('args', {}), ensure_ascii=False)}")

    if a.sample:
        import random
        rng = random.Random(7)
        po = [('A', *p) for p in rng.sample(pairs(ours), min(a.sample, len(pairs(ours))))]
        pt = [('B', *p) for p in rng.sample(pairs(theirs), min(a.sample, len(pairs(theirs))))]
        mixed = po + pt
        rng.shuffle(mixed)
        print(f'\n## Blind sample: {len(mixed)} sentences, mixed (the key is at the end)\n')
        for n, (_, ar, fr, math) in enumerate(mixed, start=1):
            print(f'{n}. {ar}\n   simple: {fr}' + (f'\n   math: {math}' if math else ''))
        print('\nKey (A = ours, B = theirs): ' + ' '.join(f'{n}{w}' for n, (w, *_r) in enumerate(mixed, start=1)))


if __name__ == '__main__':
    main()
