#!/usr/bin/env python3
"""Variant B: turn the other AI's replies into the exercise's files, or remove them.

The other AI returns its work as blocks, each a line «=== FILE: <name> ===»
followed by a fenced code block (PROMPT.md, variant B, «How to return files»).
Save every reply, as it is, in one folder (replies/01.txt, 02.txt, ...); a later
block with the same name replaces an earlier one.

    python3 assemble.py build  <replies folder> --root <checkout> [--id <app id>]
    python3 assemble.py clean  --root <checkout> [--id <app id>]
    python3 assemble.py split  <exercise id> --root <checkout> --out <folder>   (self-test)

build  writes, under <checkout>: src/content/exercises/<id>.json and
       <id>.misconceptions.json, src/content/trips.<id>.json,
       src/content/help/<id>.json, docs/exercises/<ID>.md. It refuses to
       overwrite a file of another id, and refuses the main checkout unless
       --shared-ok is given (other sessions' tests read every exercise file).
clean  removes exactly those files of <id> (and the skeleton's play test and
       help test of <id>), nothing else.
split  cuts a finished exercise into reply blocks, to test build.

Python 3, standard library only.
"""
import argparse
import json
import os
import re
import sys

DEFAULT_ID = '3s-derivee-other-ex3'
MAIN_CHECKOUT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))

# Bidi controls and special spaces are written as \\u escapes in the repo (a test enforces it).
SPECIAL = re.compile('[\u00a0\u061c\u200b-\u200f\u2028\u2029\u202a-\u202f\u2066-\u2069\u2009\u2007\ufeff]')


def paths(root, ex_id):
    return {
        'exercise': os.path.join(root, 'src', 'content', 'exercises', f'{ex_id}.json'),
        'misconceptions': os.path.join(root, 'src', 'content', 'exercises', f'{ex_id}.misconceptions.json'),
        'trips': os.path.join(root, 'src', 'content', f'trips.{ex_id}.json'),
        'help': os.path.join(root, 'src', 'content', 'help', f'{ex_id}.json'),
        'plan': os.path.join(root, 'docs', 'exercises', f'{ex_id.upper()}.md'),
        # Made by `npm run new-exercise` (variant A), removed by clean.
        'play': os.path.join(root, 'src', 'hybrid', 'conductor', f'{ex_id}.play.test.ts'),
        'helptest': os.path.join(root, 'src', 'content', 'help', f'{ex_id}.test.ts'),
    }


def dump(value):
    text = json.dumps(value, ensure_ascii=False, indent=2) + '\n'
    return SPECIAL.sub(lambda m: '\\u%04x' % ord(m.group(0)), text)


# A fence of 3+ backticks or tildes (blank lines allowed after the header); the plan (Markdown) uses a longer fence than any inside it.
BLOCK = re.compile(r'^=== FILE: (\S+) ===[ \t]*\n(?:[ \t]*\n)*(`{3,}|~{3,})[^\n]*\n(.*?)\n\2[ \t]*$', re.S | re.M)


def read_blocks(folder):
    blocks = {}
    for name in sorted(os.listdir(folder)):
        p = os.path.join(folder, name)
        if not os.path.isfile(p):
            continue
        text = open(p, encoding='utf8').read().replace('\r\n', '\n')
        for m in BLOCK.finditer(text):
            blocks[m.group(1)] = (m.group(3), name)
    return blocks


def load(blocks, name, required=True):
    if name not in blocks:
        if required:
            sys.exit(f'missing block «{name}» in the replies')
        return None
    text, where = blocks[name]
    if name.endswith('.md'):
        return text
    try:
        return json.loads(text)
    except json.JSONDecodeError as e:
        sys.exit(f'block «{name}» (in {where}) is not valid JSON: {e}')


def question_order(head):
    ids = []
    for part in head.get('paper', {}).get('parts', []):
        for q in part.get('questions', []):
            ids.append(q['id'])
    return ids


def build(args):
    root = os.path.abspath(args.root)
    if root == MAIN_CHECKOUT and not args.shared_ok:
        sys.exit('This is the main checkout, where other sessions run tests that read every exercise file.\n'
                 'Use a separate worktree (COMPARE.md), or add --shared-ok when no builder is running.')
    blocks = read_blocks(args.replies)
    head = load(blocks, 'exercise.head.json')
    ex_id = head.get('id')
    if ex_id != args.id:
        sys.exit(f'exercise.head.json has id «{ex_id}», expected «{args.id}»')
    order = question_order(head)
    if not order:
        sys.exit('exercise.head.json: paper.parts[].questions[] lists no question id')
    parts, ladders, trip_qs, mis = [], {}, {}, list(load(blocks, 'misconceptions.json'))
    missing = []
    for q in order:
        part = load(blocks, f'part.{q}.json', required=False)
        if part is None:
            missing.append(f'part.{q}.json')
            continue
        parts.append(part)
        trip = load(blocks, f'trip.{q}.json', required=False)
        if trip is None:
            missing.append(f'trip.{q}.json')
        else:
            trip_qs[q] = trip
        ladder = load(blocks, f'help.{q}.json', required=False)
        if ladder is None:
            missing.append(f'help.{q}.json')
        else:
            ladders[q] = ladder
        extra = load(blocks, f'misconceptions.{q}.json', required=False)
        if extra:
            mis.extend(extra)
    exercise = dict(head)
    exercise['parts'] = parts
    overview = load(blocks, 'trips.overview.json')
    glossary = load(blocks, 'help.glossary.json')
    version = head.get('contentVersion', f'{ex_id}-0.1.0')
    trips = {'exerciseId': ex_id, 'contentVersion': version, 'reviewed': False,
             'overview': overview, 'questions': trip_qs}
    helpf = {'exerciseId': ex_id, 'contentVersion': version, 'reviewed': False,
             'ladders': ladders, 'glossary': glossary}
    plan = load(blocks, 'plan.md', required=False)
    p = paths(root, ex_id)
    out = {p['exercise']: dump(exercise), p['misconceptions']: dump(mis),
           p['trips']: dump(trips), p['help']: dump(helpf)}
    if plan is not None:
        out[p['plan']] = plan.rstrip() + '\n'
    for f, text in out.items():
        os.makedirs(os.path.dirname(f), exist_ok=True)
        with open(f, 'w', encoding='utf8') as fh:
            fh.write(text)
        print(f'  wrote {os.path.relpath(f, root)}')
    print(f'{len(parts)} of {len(order)} questions; {len(mis)} misconceptions; '
          f'{len(ladders)} help entries; {len(trip_qs)} maps')
    unused = sorted(set(blocks) - {'exercise.head.json', 'misconceptions.json', 'trips.overview.json',
                                   'help.glossary.json', 'plan.md'}
                    - {f'{k}.{q}.json' for q in order for k in ('part', 'trip', 'help', 'misconceptions')})
    if unused:
        print('blocks not used (their question id is not in paper.parts): ' + ', '.join(unused))
    if plan is None:
        print('NO PLAN: the replies hold no plan.md (the plan doc with its Tutor notes is not written)')
    if missing:
        print('MISSING: ' + ', '.join(missing))
        sys.exit(2)


def clean(args):
    root = os.path.abspath(args.root)
    if not re.fullmatch(r'[a-z0-9]+(-[a-z0-9]+)*', args.id) or 'other' not in args.id:
        sys.exit(f'refusing to clean «{args.id}»: only an id with «other» in it (the test exercise)')
    for f in paths(root, args.id).values():
        if os.path.exists(f):
            os.remove(f)
            print(f'  removed {os.path.relpath(f, root)}')


def split(args):
    """Cut a finished exercise into the reply blocks the other AI would send (a self-test of build)."""
    root = os.path.abspath(args.root)
    p = paths(root, args.exercise)
    ex = json.load(open(p['exercise'], encoding='utf8'))
    trips = json.load(open(p['trips'], encoding='utf8'))
    helpf = json.load(open(p['help'], encoding='utf8'))
    mis = json.load(open(p['misconceptions'], encoding='utf8'))
    plan = open(p['plan'], encoding='utf8').read() if os.path.exists(p['plan']) else '# plan\n'
    head = {k: v for k, v in ex.items() if k != 'parts'}
    os.makedirs(args.out, exist_ok=True)

    def block(name, value):
        body = value if isinstance(value, str) else json.dumps(value, ensure_ascii=False)
        fence = '````markdown' if name.endswith('.md') else '```json'
        close = fence.rstrip('markdownjson')
        return f'=== FILE: {name} ===\n{fence}\n{body}\n{close}\n\n'

    with open(os.path.join(args.out, '01.txt'), 'w', encoding='utf8') as f:
        f.write('Some prose the AI wrote.\n\n')
        f.write(block('plan.md', plan) + block('exercise.head.json', head) + block('misconceptions.json', mis)
                + block('trips.overview.json', trips['overview']) + block('help.glossary.json', helpf['glossary']))
    for n, part in enumerate(ex['parts'], start=2):
        q = part['id']
        with open(os.path.join(args.out, f'{n:02d}.txt'), 'w', encoding='utf8') as f:
            f.write(block(f'part.{q}.json', part) + block(f'trip.{q}.json', trips['questions'][q])
                    + block(f'help.{q}.json', helpf['ladders'][q]))
    print(f'split {args.exercise} into {len(ex["parts"]) + 1} replies in {args.out}')


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest='cmd', required=True)
    b = sub.add_parser('build')
    b.add_argument('replies')
    b.add_argument('--root', required=True)
    b.add_argument('--id', default=DEFAULT_ID)
    b.add_argument('--shared-ok', action='store_true')
    c = sub.add_parser('clean')
    c.add_argument('--root', required=True)
    c.add_argument('--id', default=DEFAULT_ID)
    s = sub.add_parser('split')
    s.add_argument('exercise')
    s.add_argument('--root', required=True)
    s.add_argument('--out', required=True)
    args = ap.parse_args()
    {'build': build, 'clean': clean, 'split': split}[args.cmd](args)


if __name__ == '__main__':
    main()
