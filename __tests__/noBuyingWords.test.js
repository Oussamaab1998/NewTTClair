// Plain JS so app code does not get Node typings.
// The app never talks about buying (docs/ACCOUNTS_PLAN.md section 5, owner
// 2026-11-19): no price, no shop, no «acheter», no link to get a code. The
// activation code is only «un code d'activation» that he has. This test scans
// every string of the app's words (fr and ar-TN) for words about buying,
// whole words, any case.
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const FILES = ['src/i18n/fr.json', 'src/i18n/ar-TN.json'];

const FRENCH = [
  'acheter',
  'achat',
  'achète',
  'achetez',
  'payer',
  'paiement',
  'payant',
  'prix',
  'tarif',
  'tarifs',
  'abonnement',
  'abonner',
  'librairie',
  'bibliothèque',
  'boutique',
  'magasin',
  'dinar',
  'dinars',
  'gratuit',
  'gratuite',
  'gratuits',
  'vendre',
  'vente',
  'offre',
  'promo',
];
const ARABIC = [
  'اشري',
  'شري',
  'شراء',
  'الشراء',
  'الدفع',
  'دفع',
  'مجاني',
  'مجانا',
  'مكتبة',
  'دينار',
  'فلوس',
];

// A whole word: no letter (or Arabic mark) just before or after it.
const LETTER = '\\p{L}\\p{M}';
const BUYING = new RegExp(
  `(?<![${LETTER}])(?:${[...FRENCH, ...ARABIC].join('|')})(?![${LETTER}])`,
  'iu',
);

/** Every string value of a JSON tree, with its key path. */
function strings(node, at, out) {
  if (typeof node === 'string') {
    out.push({ key: at, text: node });
  } else if (node && typeof node === 'object') {
    for (const [k, v] of Object.entries(node)) {
      strings(v, at ? `${at}.${k}` : k, out);
    }
  }
  return out;
}

test('the pattern catches buying words, whole words only', () => {
  expect(BUYING.test('Achète ton code')).toBe(true);
  expect(BUYING.test('ACHETER')).toBe(true);
  expect(BUYING.test('le prix du code')).toBe(true);
  expect(BUYING.test('الدفع')).toBe(true);
  expect(BUYING.test('ما فماش فلوس')).toBe(true);
  // Other meanings, and words that only contain a banned one.
  expect(BUYING.test('paire')).toBe(false);
  expect(BUYING.test('prise')).toBe(false);
  expect(BUYING.test('offrent')).toBe(false);
  expect(BUYING.test('repayer')).toBe(false);
});

test('no word of the app talks about buying', () => {
  const offenders = FILES.flatMap(file =>
    strings(JSON.parse(fs.readFileSync(path.join(ROOT, file), 'utf8')), '', [])
      .filter(s => BUYING.test(s.text))
      .map(s => `${file} ${s.key}: ${s.text}`),
  );
  expect(offenders).toEqual([]);
});
