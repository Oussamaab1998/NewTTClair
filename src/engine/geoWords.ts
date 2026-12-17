/**
 * The claim words of a geometry claim line (pack G1, `tpl.geo_claims`): each
 * one a pad key that writes the word as one token, with its spaces, so that
 * «NMLK parallélogramme», «(MN) médiatrice de [AB]» and «G centre de gravité
 * de ABC» are typed with the keys and read by the claim reader
 * (geoClaims.ts `readGeoClaim`).
 *
 * A step shows the words its own claims use (its targets and its known wrong
 * claims), each with its whole family, so the pad never gives the answer
 * away: «losange» comes with parallélogramme, rectangle, carré and trapèze.
 */

/** The tokens, as the line writes them (leading and trailing spaces included). */
export const GEO_WORDS = [
  ' parallélogramme',
  ' losange',
  ' rectangle',
  ' carré',
  ' trapèze',
  ' isocèle',
  ' équilatéral',
  ' en ',
  ' milieu de ',
  ' médiatrice de ',
  ' bissectrice de ',
  ' centre de gravité de ',
  ' alignés',
  ' cocycliques',
  // Pack I: a claim about a solid («A, C, G et E sont coplanaires»), its own
  // family: only a step whose claims use it shows it.
  ' coplanaires',
  ' non coplanaires',
] as const;
export type GeoWord = (typeof GEO_WORDS)[number];

/** The families: one word of a family brings the others. */
const FAMILIES: readonly (readonly GeoWord[])[] = [
  [' parallélogramme', ' losange', ' rectangle', ' carré', ' trapèze'],
  [' isocèle', ' équilatéral', ' rectangle', ' en '],
  [' milieu de ', ' médiatrice de ', ' bissectrice de ', ' centre de gravité de '],
  [' alignés', ' cocycliques'],
  [' coplanaires', ' non coplanaires'],
];

const plain = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ');

/** Does the claim text use this word (accents and case aside)? */
const uses = (text: string, w: GeoWord) => {
  const word = plain(w).trim();
  return new RegExp(`(^|[^a-z])${word.replace(/ /g, ' +')}($|[^a-z])`).test(plain(text));
};

/** The word keys of a step whose claims are these texts (empty: no word). */
export function claimWords(texts: readonly string[]): GeoWord[] {
  const out = new Set<GeoWord>();
  for (const family of FAMILIES) {
    // « en » alone (rectangle en A) does not open the triangle family.
    const opens = family.filter(w => w !== ' en ');
    if (texts.some(t => opens.some(w => uses(t, w)))) {
      family.forEach(w => out.add(w));
    }
  }
  return GEO_WORDS.filter(w => out.has(w));
}
