/**
 * Prints docs/formulas/LIST.md, the readable version of the names-only list
 * (src/content/formulas/list.json, stage F2 of docs/FORMULAS_FEED_PLAN.md),
 * grouped by track, then chapter in textbook order:
 *
 *   npx tsx tools/formulas/listMd.ts > docs/formulas/LIST.md
 */
import { CURRICULUM, type Track } from '../../src/content/curriculum';
import {
  FORMULA_LIST,
  LIST_KINDS,
  itemsOfChapter,
  itemsOfTrack,
  themeOf,
  type ListItem,
  type ListKind,
} from '../../src/formulas/list';

const KIND_FR: Record<ListKind, string> = {
  derivative: 'dérivée',
  identity: 'égalité',
  limit: 'limite',
  theorem: 'théorème',
};
const KIND_HELP: Record<ListKind, string> = {
  derivative:
    'une règle de dérivée (ou de primitive, lue à l’envers), vérifiée sur des fonctions',
  identity: 'une égalité que le moteur vérifie sur des nombres',
  limit: 'une limite connue (indice numérique, et relecture par un professeur)',
  theorem:
    'un théorème, une propriété avec des conditions ou un critère (relecture seulement)',
};

/** Tracks that have items: Bac first, then the years before, in map order. */
const tracks: Track[] = CURRICULUM.tracks
  .filter(t => itemsOfTrack(t).length > 0)
  .sort((a, b) => b.year.localeCompare(a.year));

const trackOfChapter = new Map(
  CURRICULUM.tracks.flatMap(t => t.chapters.map(c => [c.id, t] as const)),
);
/** Short section codes of an item's tracks, like "m se st si". */
const sectionsOf = (item: ListItem): string =>
  item.chapters
    .map(c => trackOfChapter.get(c)?.id.split('-')[1] ?? '?')
    .join(' ');
const yearLabel = (t: Track) =>
  CURRICULUM.years.find(y => y.id === t.year)?.fr ?? t.year;
const sectionLabel = (t: Track) =>
  t.sections
    .map(s => CURRICULUM.sections.find(x => x.id === s)?.fr ?? s)
    .join(', ');
const cell = (s: string) => s.replace(/\|/g, '\\|');
const countKinds = (xs: readonly ListItem[]) =>
  LIST_KINDS.map(k => xs.filter(i => i.kind === k).length);

const out: string[] = [];
const say = (line = '') => out.push(line);

const { items, themes } = FORMULA_LIST;
const doubts = items.filter(i => i.doubt !== undefined);

say('# Formules et règles à connaître : la liste des noms');
say();
say(
  'Fichier généré par `tools/formulas/listMd.ts` à partir de `src/content/formulas/list.json` : ne pas le modifier à la main.',
);
say();
say(
  '- **Ce que c’est.** Pour chaque année et chaque section, chapitre par chapitre (ordre du manuel), les formules et les règles qu’un élève doit connaître pour faire les exercices. Seulement les noms : les fiches complètes (formule, conditions, exemple, pièges) viendront après (étape F3 de `docs/FORMULAS_FEED_PLAN.md`). Rien n’est encore montré aux élèves.',
);
say(
  `- **reviewed: ${String(
    FORMULA_LIST.reviewed,
  )}.** Un professeur de mathématiques tunisien doit relire la liste : ajouter, enlever ou déplacer un nom coûte peu ici, beaucoup plus tard.`,
);
say(
  '- **Portée de cette version :** 3ème et 4ème (Bac), sections Mathématiques, Sciences expérimentales, Sciences techniques et Sciences de l’informatique (programmes 2006, manuels CNP). La 1ère et la 2ème viendront ensuite.',
);
say(
  '- **Une règle appartient à l’année qui l’enseigne en premier.** Les années suivantes la revoient comme rappel. Quand des sections la voient pour la première fois à des années différentes, la règle garde un seul id et cite le chapitre de chaque section : chaque élève la voit dans son année, ou comme rappel de l’année d’avant.',
);
say(
  '- **Doute :** quand on n’est pas sûr que le programme ou le manuel de cette section l’enseigne là, la ligne dit quoi vérifier.',
);
say(
  '- **Pour regénérer :** `npx tsx tools/formulas/listMd.ts > docs/formulas/LIST.md`. Les tests : `npx jest src/formulas/list`.',
);
say();
say('## Thèmes (préfixe de l’id)');
say();
say('| Préfixe | Thème | Règles |');
say('|---|---|---|');
for (const [prefix, label] of Object.entries(themes)) {
  const n = items.filter(i => themeOf(i.id) === prefix).length;
  say(`| \`${prefix}\` | ${label} | ${n} |`);
}
say();
say('## Types');
say();
for (const k of LIST_KINDS) {
  say(`- **${KIND_FR[k]}** (\`${k}\`) : ${KIND_HELP[k]}.`);
}
say();
say('## Combien');
say();
say(
  `| Parcours | Total | ${LIST_KINDS.map(k => KIND_FR[k]).join(
    ' | ',
  )} | Doutes |`,
);
say(`|---|---|${LIST_KINDS.map(() => '---').join('|')}|---|`);
for (const t of tracks) {
  const xs = itemsOfTrack(t);
  const d = xs.filter(i => i.doubt !== undefined).length;
  say(`| ${t.id} | ${xs.length} | ${countKinds(xs).join(' | ')} | ${d} |`);
}
say(
  `| **Toutes (sans doublon)** | **${items.length}** | ${countKinds(items)
    .map(n => `**${n}**`)
    .join(' | ')} | **${doubts.length}** |`,
);
say();
say(
  'Une règle partagée par plusieurs sections compte dans chacune. La colonne « Sections » des tableaux dit qui la partage (m, se, st, si).',
);

for (const t of tracks) {
  say();
  say(
    `## ${t.id} : ${yearLabel(t)}, ${sectionLabel(t)} (${
      itemsOfTrack(t).length
    } règles)`,
  );
  for (const c of t.chapters) {
    const xs = itemsOfChapter(c.id);
    if (xs.length === 0) {
      continue;
    }
    say();
    say(`### ${c.title.fr} (\`${c.id}\`)`);
    say();
    say('| Règle | Type | Id | Sections |');
    say('|---|---|---|---|');
    for (const i of xs) {
      say(
        `| ${cell(i.name)} | ${KIND_FR[i.kind]} | \`${i.id}\` | ${sectionsOf(
          i,
        )} |`,
      );
    }
    const ds = xs.filter(i => i.doubt !== undefined);
    if (ds.length > 0) {
      say();
      for (const i of ds) {
        say(`- Doute, \`${i.id}\` : ${i.doubt ?? ''}`);
      }
    }
  }
}

process.stdout.write(`${out.join('\n')}\n`);
