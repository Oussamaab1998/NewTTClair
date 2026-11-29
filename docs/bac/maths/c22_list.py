"""Write C22_REASONS.md (a readable list for the teacher) from C22_REASONS.json.
Usage: python3 -I docs/bac/maths/c22_list.py docs/bac/maths
"""
import json
import os
import sys

base = sys.argv[1]
d = json.load(open(os.path.join(base, 'C22_REASONS.json')))
names = {
    'analysis': 'Analyse', 'sequences': 'Suites', 'integrals': 'Intégrales',
    'probability': 'Probabilités', 'arithmetic': 'Arithmétique',
    'complex': 'Nombres complexes', 'transformations': 'Transformations du plan',
    'geometry': 'Géométrie plane', 'space': "Géométrie dans l'espace",
}
out = [
    '# Bibliothèque des raisons (C22) · liste pour le professeur',
    '',
    f"Générée depuis `C22_REASONS.json` par `c22_list.py` : ne pas modifier à la main. {len(d['cards'])} cartes, `reviewed: {str(d['reviewed']).lower()}`.",
    '',
    "Chaque carte est une raison qu'un élève écrit après « car » sur sa copie. « Utilisée » = nombre de questions des sujets de 2018 à 2026 qui en ont besoin. Une note « à vérifier » signale un énoncé corrigé ou douteux.",
    '',
]
for subj, title in names.items():
    cards = [c for c in d['cards'] if c['subject'] == subj]
    if not cards:
        continue
    out += [f'## {title} ({len(cards)})', '', '| Id | Nom | Énoncé | Utilisée |', '|---|---|---|---|']
    for c in cards:
        card = c['card'].replace('|', '\\|')
        if c.get('check'):
            card += f" *À vérifier : {c['check'].replace('|', '/')}*"
        out.append(f"| `{c['id']}` | {c['short']} | {card} | {c['count']} |")
    out.append('')
out += ['## Méthodes de preuve (formes de C1, pas des cartes)', '']
for s in d['shapes']:
    out.append(f"- {s['name']} : {len(s['used'])} questions")
open(os.path.join(base, 'C22_REASONS.md'), 'w').write('\n'.join(out) + '\n')
print('written', len(d['cards']))
