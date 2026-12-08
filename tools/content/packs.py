"""Packs of missing pieces and their build order (D128, steps B2 and B3).

Reads docs/content/b1/GAPS.json (written by `python3 -I tools/content/gaps.py --write`), the sizes in
docs/content/B1_CAPABILITIES.md and the indexes docs/exercises/index/*.json.

    python3 -I tools/content/packs.py            # the order in ORDER below
    python3 -I tools/content/packs.py --greedy   # the order that unlocks the most exercises per size

For each pack, in order: its pieces, its size (S = 1, M = 2.5, L = 5 build sessions, a rough guess), the
exercises it makes fully buildable (every question's missing pieces done; small `extend` fixes aside), how
many of them are Bac year, and how many chapter slots then have at least 1 and at least 3 playable
exercises (the 37 already built included).
"""
import glob
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PACKS = {
    'A exact values': ['line.exact_real', 'tpl.fn_value', 'line.rounded', 'tpl.numbers', 'key.floor',
                       'key.more_functions', 'tpl.affine_approx'],
    'B1 letters and sets': ['line.letters', 'line.solution_set', 'line.param', 'line.relation_const'],
    'B2 algebra templates': ['line.system', 'tpl.polynomial', 'tpl.absolute_value', 'comp.TableBuilder',
                             'comp.IntervalBuilder', 'tpl.affine_function', 'tpl.variation_no_derivative',
                             'tpl.ref_curves', 'num.long_division'],
    'C analysis completion': ['tpl.analysis_small', 'tpl.curve_read', 'tpl.curve_draw', 'tpl.reciprocal',
                              'tpl.primitive', 'tpl.diffeq'],
    'D integrals': ['line.integral', 'tpl.ipp', 'tpl.integral_bounds', 'tpl.integral_function',
                    'comp.AreaUnderCurve'],
    'E sequences': ['engine.sequences', 'line.sequence', 'tpl.sequence_basic', 'tpl.sequence_study',
                    'line.limit_n', 'comp.SequenceExplorer'],
    'F trigonometry': ['tpl.trig', 'comp.TrigCircle', 'line.angle'],
    'G plane geometry': ['engine.geo2d', 'comp.GeometryCanvas', 'tpl.geo_values', 'tpl.geo_claims',
                         'proof.reasons_lower', 'line.vector', 'tpl.areas', 'comp.PointPlacer',
                         'tpl.analytic_geometry', 'tpl.barycentre'],
    'H transformations': ['tpl.transformations', 'comp.LocusTracer', 'tpl.conics'],
    'I space': ['engine.space', 'tpl.space', 'comp.SolidViewer'],
    'J complex': ['engine.complex', 'line.complex', 'tpl.complex_geometry', 'tpl.complex_equation',
                  'comp.ComplexPlane'],
    'K arithmetic': ['engine.arith', 'line.congruence', 'tpl.integers_basic', 'tpl.residues',
                     'tpl.euclid_bezout', 'comp.ArithBoards'],
    'L statistics': ['engine.stats', 'tpl.stats_one', 'tpl.stats_two', 'comp.StatsDistribution'],
    'M probability additions': ['tpl.law_general', 'tpl.prob_continuous', 'tpl.count_two_urns',
                                'tpl.urn_two_attributes'],
    'N matrices and logic': ['tpl.matrix', 'tpl.logic'],
}
ORDER = ['A exact values', 'B1 letters and sets', 'C analysis completion', 'M probability additions',
         'E sequences', 'D integrals', 'B2 algebra templates', 'F trigonometry', 'G plane geometry',
         'H transformations', 'J complex', 'K arithmetic', 'I space', 'L statistics', 'N matrices and logic']
SZ = {'S': 1, 'M': 2.5, 'L': 5}


def main():
    cap = open(os.path.join(ROOT, 'docs/content/B1_CAPABILITIES.md'), encoding='utf-8').read()
    size = {}
    for line in cap.split('\n'):
        m = re.match(r"\| `need:([^`]+)` \|.*\| (S|M|L) \|", line)
        if m:
            size[m.group(1)] = m.group(2)
    size.setdefault('comp.GeometryCanvas', 'L')
    gaps = json.load(open(os.path.join(ROOT, 'docs/content/b1/GAPS.json'), encoding='utf-8'))
    idx = {e['id']: e for p in glob.glob(os.path.join(ROOT, 'docs/exercises/index/*.json'))
           for e in json.load(open(p, encoding='utf-8'))}
    app = {e for e, x in idx.items() if x['source'].startswith('app:')}
    pack_of = {'need:' + i: p for p, ids in PACKS.items() for i in ids}
    used = {n for m in gaps['exercises'].values() for n in m if n.startswith('need:')}
    if used - set(pack_of):
        print('pieces in no pack:', sorted(used - set(pack_of)))
        return 1
    needs = {e: {pack_of[n] for n in m if n.startswith('need:')} for e, m in gaps['exercises'].items()}
    cost = {p: sum(SZ[size.get(i, 'M')] for i in ids) for p, ids in PACKS.items()}
    slots = {s for x in idx.values() for s in x['slots']}

    def ready(done):
        return {e for e, ps in needs.items() if ps <= done}

    order = list(ORDER)
    if '--greedy' in sys.argv:
        order, done = [], set()
        while len(done) < len(PACKS):
            r0 = ready(done)
            best = max((p for p in PACKS if p not in done),
                       key=lambda p: (len(ready(done | {p}) - r0) / cost[p], -cost[p]))
            done.add(best)
            order.append(best)
    done, total = set(), 0.0
    print('| Pack | Pieces | Size | Size so far | New exercises | Exercises ready | of them Bac year | Slots with ≥ 1 | Slots with ≥ 3 |')
    print('|---|---|---|---|---|---|---|---|---|')
    for p in order:
        r0 = ready(done)
        done.add(p)
        r = ready(done)
        total += cost[p]
        allr = r | app
        bac = sum(1 for e in r if any(s.startswith('4s') for s in idx[e]['slots']))
        one = {s for e in allr for s in idx[e]['slots']}
        three = {s for s in slots if sum(1 for e in allr if s in idx[e]['slots']) >= 3}
        print(f'| {p} | {", ".join(PACKS[p])} | {cost[p]:g} | {total:g} | {len(r - r0)} | {len(r)} | {bac} | {len(one)} | {len(three)} |')
    return 0


if __name__ == '__main__':
    sys.exit(main())
