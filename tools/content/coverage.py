"""Coverage of the exercise lists (D128, docs/CONTENT_PLAN.md steps A4 and A5).

Every writer unit lists its exercises in its own file `docs/exercises/index/<unit>.json`:

    [{"id": "3s-lim-1",                      # unique over all units
      "title": "Limites et asymptotes d'une fonction rationnelle",
      "file": "docs/exercises/3s/T2_LIMITES.md",   # where the statement and corrigé are
      "level": "basic" | "devoir" | "hard",
      "slots": ["3s-m.limites-et-asymptotes", "3s-se.limites-et-asymptotes"],  # chapter ids it counts for
      "check": "docs/exercises/3s/check_t2_limites.py",  # null only for an app exercise
      "source": "own" | "bac:<track>:<paper>:<n>" | "app:<appId>",
      "bac": "<track>:<paper>:<n>",          # only for an app exercise that is a bac exercise
      "bac_exception": "why",                 # only on a Bac chapter whose section never had a bac exercise on it (2018-2026)
      "reviewed": false}]

The rule for each chapter slot of src/content/curriculumMap.json:
- 3 exercises, with one «basic», one «devoir» and one «hard»;
- a faded chapter (FADED below, owner 2026-12-06) needs only 1;
- in the Bac year (tracks 4s-*), one of the 3 has source «bac:<that track>:…».

App exercises already in the curriculum map count when a unit lists them with `source: "app:<id>"`; an app exercise in a slot that no unit lists is reported, so the writer classifies it.

    python3 -I tools/content/coverage.py              # every slot
    python3 -I tools/content/coverage.py --prefix 3s- # slots starting with 3s-
    python3 -I tools/content/coverage.py --unit 3s-analysis-1 --run   # one unit, and run its check scripts

Exit code 0 when every selected slot is complete and every check script passes (with --run).
"""
import glob
import json
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
FADED = {
    '1s.quart-de-tour', '1s.sections-planes-d-un-solide', '1s.exploitation-de-l-information',
    '3s-m.statistiques', '3s-si.logique', '3s-si.systemes-de-numeration',
    '4s-m.coniques', '4s-m.statistiques', '4s-se.equations-differentielles',
    '4s-si.probabilites', '4s-si.variables-aleatoires',
}
LEVELS = ('basic', 'devoir', 'hard')


def load():
    cmap = json.load(open(os.path.join(ROOT, 'src/content/curriculumMap.json'), encoding='utf-8'))
    slots, app_in_slot = [], {}
    for t in cmap['tracks']:
        for c in t['chapters']:
            slots.append(c['id'])
            for e in c.get('exercises', []):
                eid = e if isinstance(e, str) else e.get('id')
                app_in_slot.setdefault(c['id'], set()).add(eid)
    units = {}
    for p in sorted(glob.glob(os.path.join(ROOT, 'docs/exercises/index/*.json'))):
        units[os.path.splitext(os.path.basename(p))[0]] = json.load(open(p, encoding='utf-8'))
    return slots, app_in_slot, units


def main(argv):
    prefix = argv[argv.index('--prefix') + 1] if '--prefix' in argv else ''
    unit = argv[argv.index('--unit') + 1] if '--unit' in argv else None
    run = '--run' in argv
    slots, app_in_slot, units = load()
    valid = set(slots)
    errors, by_slot, seen = [], {}, {}
    for u, entries in units.items():
        report = unit is None or u == unit   # with --unit, only that unit's index errors count
        if not report:
            errors_before = len(errors)
        if not isinstance(entries, list):
            errors.append(f'{u}: the index must be a JSON list')
            continue
        for e in entries:
            eid = e.get('id')
            where = f'{u}:{eid}'
            if eid in seen:
                errors.append(f'{where}: id also in {seen[eid]}')
            seen[eid] = u
            if e.get('level') not in LEVELS:
                errors.append(f'{where}: level must be one of {LEVELS}')
            src = e.get('source', '')
            if not (src == 'own' or src.startswith('bac:') or src.startswith('app:')):
                errors.append(f'{where}: source must be own, bac:… or app:…')
            if not src.startswith('app:'):
                if not e.get('check'):
                    errors.append(f'{where}: no check script')
                elif not os.path.exists(os.path.join(ROOT, e['check'])):
                    errors.append(f'{where}: check script {e["check"]} not found')
            f = (e.get('file') or '').split('#')[0]
            if not f or not os.path.exists(os.path.join(ROOT, f)):
                errors.append(f'{where}: file {e.get("file")} not found')
            if e.get('reviewed') is not False:
                errors.append(f'{where}: reviewed must be false')
            for s in e.get('slots', []):
                if s not in valid:
                    errors.append(f'{where}: unknown chapter id {s}')
                else:
                    by_slot.setdefault(s, []).append((u, e))
            if not e.get('slots'):
                errors.append(f'{where}: no slots')
        if not report:
            del errors[errors_before:]

    selected = [s for s in slots if s.startswith(prefix)]
    if unit is not None:
        # The unit's slots come from the split (docs/content/A4_UNITS.json), so a slot
        # the writer forgot to list is still reported.
        split = json.load(open(os.path.join(ROOT, 'docs/content/A4_UNITS.json'), encoding='utf-8'))
        if unit not in split:
            errors.append(f'unit {unit} is not in docs/content/A4_UNITS.json')
        mine = set(split.get(unit, []))
        selected = [s for s in selected if s in mine]
        if unit not in units:
            errors.append(f'no index file docs/exercises/index/{unit}.json')

    complete = 0
    for s in selected:
        got = by_slot.get(s, [])
        need = 1 if s in FADED else 3
        levels = {e['level'] for _, e in got}
        problems = []
        if len(got) < need:
            problems.append(f'{len(got)}/{need} exercises')
        if need == 3 and not set(LEVELS) <= levels:
            problems.append('levels ' + ','.join(sorted(levels)) + ' (needs basic, devoir, hard)')
        track = s.split('.')[0]
        if need == 3 and track.startswith('4s-') and not any(
                e.get('source', '').startswith(f'bac:{track}:') or (e.get('bac') or '').startswith(f'{track}:')
                or e.get('bac_exception') for _, e in got):
            problems.append(f'no bac:{track} exercise')
        listed_apps = {e['source'][4:] for _, e in got if e.get('source', '').startswith('app:')}
        missing_apps = sorted(app_in_slot.get(s, set()) - listed_apps)
        if missing_apps:
            problems.append('app exercises not listed: ' + ', '.join(missing_apps))
        if problems:
            print(f'  {s}: ' + '; '.join(problems))
        else:
            complete += 1

    failed_checks = 0
    if run:
        scripts = sorted({e['check'] for u, es in units.items() if unit in (None, u)
                          for e in es if e.get('check') and os.path.exists(os.path.join(ROOT, e['check']))})
        for c in scripts:
            r = subprocess.run([sys.executable, '-I', os.path.join(ROOT, c)], capture_output=True, text=True, timeout=600)
            last = (r.stdout.strip().splitlines() or [''])[-1]
            if r.returncode != 0 or 'passed' not in last:
                failed_checks += 1
                print(f'  check FAILED: {c}: {(r.stdout + r.stderr).strip().splitlines()[-1:]}')

    for e in errors:
        print('  error: ' + e)
    print(f'{complete}/{len(selected)} chapter slots complete; {len(errors)} index errors'
          + (f'; {failed_checks} check scripts failed' if run else ''))
    return 0 if complete == len(selected) and not errors and not failed_checks else 1


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
