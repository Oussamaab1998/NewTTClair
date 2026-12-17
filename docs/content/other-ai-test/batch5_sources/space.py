"""Shared by batch5_sources/batch.py and batch6_sources/batch.py: the space
exercises pack I unlocked (docs/content/PACK_I_PLAN.md, sections (i) and (j)).

No routes.js here (unlike batches 2-4): the other AI gets the gap-map rows,
the whole pilot 3s-esp-vec-1 and the pack's tests (packI.test.ts plays every
line of the pilot, packI3.test.ts every line of 4s-ea-espace-2) as checked
examples. Its stage-0 plan is checked before it writes any JSON.
"""
import json
import subprocess
import sys
from pathlib import Path

MODEL = '3s-esp-vec-1'

# file 7: the space templates, their line judge and readers, the pack's tests,
# the pilot's play test and the pack's named slips
SPACE_FILES = [
    'src/method/templatesSpace.ts',
    'src/method/spaceLine.ts',
    'src/engine/spaceRead.ts',
    'src/engine/spaceClaims.ts',
    'src/method/packI.test.ts',
    'src/method/packI3.test.ts',
    f'src/hybrid/conductor/{MODEL}.play.test.ts',
    'src/content/methodMutations.space.misconceptions.json',
]
SPACE_SCHEMAS = ['src/components/space/solidViewerSchema.ts']
SPACE_DOCS = ['docs/content/PACK_I_PLAN.md']
SPACE_NOTES = [
    ('pack-i/NOTE.md', 'hand-over note of the session that built pack I (space)'),
    ('pack-i/vec1/BUILD_BRIEF.md', 'the brief the builder of the pilot 3s-esp-vec-1 worked from: template args and checked lines'),
    ('pack-i/vec1/HELP_BRIEF.md', 'the brief for the help ladders of the pilot'),
]

# PACK_I_PLAN.md section (j), and the owner's decision of 2026-12-17, said for the other AI
SPACE_RULES = [
    'SPACE PIECES (pack I, PACK_I_PLAN.md section (j), in 3_CAPABILITIES.md). Templates: `sp_values` (up to 3 value steps, then up to 3 claim steps), `sp_equations` (up to 2 equations of a plane or a sphere, a parametric line, then values and claims), `sp_claims` (claims only, no repère). Read the header of `src/method/templatesSpace.ts` (file 7) first. At most 5 plan cards: `idea` and `conclude` are picks, then one line card per value (`coords`, `coords2`, `coords3`), per equation (`equation`, `equation2`), `line`, per claim (`claim`, `claim2`, `claim3`). A board that needs more cards is cut into two app questions.',
    'THE FIGURE (template args). In a repère: `points: [{"id": "A", "at": [1, -2, 0]}]`, `named: {"u": [1, 1, 2], "n": [2, -1, 1], "n\'": [1, 1, -1]}` (small letters, primes allowed: a vector the paper calls N is written n on the board; say it in your plan). On a solid: `solid: {"kind": "cube"}` (A(0;0;0), B(1;0;0), C(1;1;0), D(0;1;0), E(0;0;1)… G(1;1;1)), `pave` (a, b, c), `tetra`, `pyramid`, with `names` for other letters; built points `mid`, `along` + `k`, `centre`, `combo`, `foot`, `meet`; `hidden: true` for a point the engine needs and the student must find; `frame` for a repère made of the solid\'s edges, e.g. (A, →AB, →AD, →AE); `show` = the letters the figure and the pad show.',
    'HIS LINES (what the student types). Vectors `vec(AB)`, points `G(1 ; 1 ; 1)`, components `(0 ; 0 ; 1)` on ONE row (never a column: the editor\'s column has 2 slots), `x_A`, `n.u` or `n·u`, `u^^v` or `u ∧ v` (only with `cross: true` in the args; ∧ is shown to Maths, Sc. techniques and the Bac only), `norm(u)`, `sqrt(…)`, `abs(…)`. A letter he solves for is `known: {"t": "-1"}` (a value or an engine expression, e.g. `"k": "AM/AO"`); a parameter that stays on every line is `free: ["s"]`. A plane or a sphere is judged as a set of points, in any multiple; a parametric line in any letter (t, k, α, λ). A value with `nameless: true` needs a `label`; `given: true` stops a bare copy of a «Montrer que» goal from finishing the step.',
    'SLIPS. Use the pack\'s named slips `mut.sp_order`, `mut.sp_cross_sign`, `mut.sp_cross_order`, `mut.sp_mid_half`, `mut.sp_no_root`, `mut.sp_plane_d` as they are (src/content/methodMutations.space.misconceptions.json, file 7). The exercise\'s own `knownWrong` slips go in its misconceptions file as `mut.<id>`.',
    'PICK CARD IDS. Name the three cards of EVERY pick `k_ok`, `k_w1`, `k_w2` (the right one is `k_ok`), so our play test runs `checkBoards(raw, solutions, ["k_ok", "k_w1", "k_w2"], { namedSlips: true })` as the pilot\'s does (file 7).',
    'THE FIGURE COMPONENT. `{"component": "SolidViewer", "props": {"solid": …, "points": […], "segments": [{"segment": ["A", "G"], "style": "dashed"}], "polygons": [{"polygon": ["A", "C", "G", "E"]}], "frame": …, "pick": true}}` (props in solidViewerSchema.ts, file 6). In a repère with no solid: `points` with `at` only. A plane, a sphere, a section circle or a section polygon is NOT drawn yet: say it in words (and draw the points that matter).',
    '«CAR …» STEPS (owner decision, 2026-12-17). Every reason («car …», «donc …», «on en déduit …») is a CLAIM LINE checked by the engine («A, C, G, E coplanaires», «(IJ) // (BD)», «I milieu de [AB]», «AEJK parallélogramme») or a «vrai ou faux» pick whose cards the engine checks (`cards: [{"text": …, "truth": …}]`), exactly as the pilot 3s-esp-vec-1 does. NEVER a reason card: there are no space reason cards. Some gap-map notes in 2_SOURCE.md were written before this decision and still name reasons: follow this rule, not those notes.',
    'NOT AVAILABLE (do not plan them): reason cards in space, the keys ⊂ and ∉ and «non» (type them as words in a claim, or make the step a pick), a 3-row column for a triple, cones and cylinders, homotheties of space, a drawn plane, sphere, section circle or section polygon. A step that needs one becomes a pick or waits: mark it «Bientôt» in the plan and go on.',
    f'THE WORKED EXAMPLE. The model (4_MODEL_PLAN.md, 5_MODEL.json) is the pilot {MODEL} («Ready», played 24/24): study how a «vrai ou faux» becomes `idea` pick → value lines → claim line → `conclude` pick, its picks `k_ok`/`k_w1`/`k_w2`, its similar questions on another solid (a cube MNPQRSTU, a pavé IJKLMNPQ), its help pictures on SolidViewer. Its play test and `src/method/packI.test.ts` (file 7) list lines the board accepts and the slips it names: the safest syntax is the syntax you see there.',
]


def year_of(slots):
    """The class and sections the slots stand for (curriculumMap track prefixes)."""
    names = {'m': 'Mathématiques', 'se': 'Sciences expérimentales', 'st': 'Sciences techniques'}
    level = {'3s': '3ème année secondaire', '4s': '4ème année (Bac)'}[slots[0][:2]]
    secs = []
    for s in slots:
        sec = s.split('.')[0].split('-', 1)[1]
        if names[sec] not in secs:
            secs.append(names[sec])
    return f'{level}, {", ".join(secs)}'


def make(root, todo, batch):
    """todo: list of dicts (index, app, prefix, number, title, ex, src, check, unit, paper?, section?,
    extra_templates?, pitfalls). Returns the exercises for make_batch.py."""
    root = Path(root)

    def load(rel):
        return json.loads((root / rel).read_text(encoding='utf8'))

    chapters = {c['id']: c for t in load('src/content/curriculumMap.json')['tracks'] for c in t['chapters']}
    result = []
    for n, t in enumerate(todo, 1):
        entry = next(e for e in load(f'docs/exercises/index/{t["unit"]}.json') if e['id'] == t['index'])
        slots = entry['slots']
        if entry['check'] != t['check'] or entry['file'].split('#')[0] != t['src']:
            raise ValueError(f'Index mismatch for {t["index"]}')
        rows = [r for r in load(f'docs/content/b1/{t["unit"]}.json') if r['exercise'] == t['index']]
        if not rows or any(r['status'] != 'ok' for r in rows):
            raise ValueError(f'{t["index"]}: a gap-map row is not «ok»')
        slot_lines = []
        for s in slots:
            c = chapters[s]  # KeyError = a slot the curriculum map does not have
            have = [e['id'] if isinstance(e, dict) else e for e in c.get('exercises', [])]
            slot_lines.append(f'`{s}` «{c["title"]["fr"]}» ({len(have)} exercise{"s" if len(have) != 1 else ""} there today'
                              + (f': {", ".join(have)}' if have else '') + ')')
        shared = len(slots) > 1 and not t.get('section')
        where = ('Shared: it must work for every section of these slots (no `"section"` field), so it uses only what all of them learn (SHARING.md rows T13 to T16 and B12).'
                 if shared else f'For one section only: `"section": "{t["section"]}"` in the exercise JSON.')
        chap = [f'CHAPTER SLOTS (curriculum map): {"; ".join(slot_lines)}. {where}']
        result.append(dict(
            folder=f'{n}_{t["app"]}', app=t['app'], index=t['index'], prefix=t['prefix'], number=t['number'],
            title=f'Exercice {t["number"]} : {t["title"]}', chapters=slots, section=t.get('section'),
            year=year_of(slots), src=t['src'], ex=t['ex'], check=t['check'], unit=t['unit'],
            b1=f'docs/content/b1/{t["unit"]}.json', model=MODEL,
            notes=list(SPACE_NOTES), docs=list(SPACE_DOCS), extra=[],
            templates=SPACE_FILES + t.get('extra_templates', []), schemas=list(SPACE_SCHEMAS),
            pitfalls=chap + SPACE_RULES + t['pitfalls'],
            **({'paper': t['paper']} if t.get('paper') else {}),
        ))
    checks = set()
    for ex in result:
        if ex['check'] not in checks:
            subprocess.run([sys.executable, '-I', ex['check']], check=True, cwd=root,
                           stdout=subprocess.DEVNULL)
            checks.add(ex['check'])
    print(f'batch {batch}: {len(result)} exercises, check scripts green: {", ".join(sorted(checks))}')
    return result


def coverage(root, batches):
    """Chapter slots before -> after, for the READMEs (each slot counts up to 2)."""
    root = Path(root)
    cm = json.loads((root / 'src/content/curriculumMap.json').read_text(encoding='utf8'))
    chapters = {c['id']: c for t in cm['tracks'] for c in t['chapters']}
    added = {}
    for b, exs in batches:
        for ex in exs:
            for s in ex['chapters']:
                added.setdefault(s, []).append((b, ex['app']))
    out = []
    for s in sorted(added):
        before = len(chapters[s].get('exercises', []))
        out.append((s, chapters[s]['title']['fr'], before, before + len(added[s]), added[s]))
    return out
