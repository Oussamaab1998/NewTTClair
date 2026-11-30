// Plain JS so app code does not get Node typings.
// Words that are not Tunisian derja (owner, 2026-11-22): «الدالة», «الأُس»
// and «المتغيّر». The tutor says them in French, each its own `fr` run:
// « la fonction », « l'exposant », « la variable ». This scans the content
// and the Arabic UI texts (fixtures of old versions are left as they were).
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');

const PREFIX = '(?:ال|بال|لل|وال|و|ف|ب|ل|ك)?';
const BANNED = [
  { word: 'الدالة → la fonction', re: new RegExp(`^${PREFIX}دال[ةه]$`) },
  {
    word: 'الأُس → l’exposant (الأُسّي → exponentielle)',
    re: new RegExp(`^${PREFIX}[أا]س(?:س|ات|ي|ين|يين|ية)?$`),
  },
  {
    word: 'المتغيّر → la variable',
    re: new RegExp(`^${PREFIX}متغير(?:ة|ات|ين)?$`),
  },
  // The owner's word review (D122, 2026-11-30).
  {
    word: 'الوصفة → الطريقة',
    re: new RegExp(`^${PREFIX}وصف(?:ة|ه|تك|تنا|تو|تها)$`),
  },
  { word: 'اللوطة → المقام', re: /^(?:ال|بال|لل|وال|فال)لوط[ةه]$/ },
  {
    word: 'حمراء / بيضاء → كورة حمرة / بيضة',
    re: new RegExp(`^${PREFIX}(?:حمراء|بيضاء)$`),
  },
  { word: 'كي درسنا → كي قرينا', re: /^درسنا$/ },
];

/** Diacritics (shadda, damma, …) do not change the word. */
const bare = w => w.replace(/[ً-ٰٟ]/g, '');

function bannedIn(text) {
  return (text.match(/[؀-ۿ]+/g) ?? []).flatMap(token =>
    BANNED.filter(b => b.re.test(bare(token).replace(/[،؛؟]/g, ''))).map(
      b => `«${token}» (${b.word})`,
    ),
  );
}

function jsonFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      return entry.name === 'fixtures' ? [] : jsonFiles(full);
    }
    return entry.name.endsWith('.json') ? [full] : [];
  });
}

test('the guard knows the words (and leaves the others)', () => {
  expect(bannedIn('نحسبو الدالة في عكس المتغيّر')).toHaveLength(2);
  expect(bannedIn('الأُس السالب يطيح، والأُسّي يقعد')).toHaveLength(2);
  expect(bannedIn('للدالة بالأس')).toHaveLength(2);
  expect(bannedIn('الأستاذ يجاوب على الأسئلة، والأسهم والأساس')).toEqual([]);
  expect(bannedIn('الوصفة متاعك، كورة حمراء، اللوطة، كي درسنا')).toHaveLength(
    4,
  );
  expect(bannedIn('الطريقة متاعك، كورة حمرة، المقام، كي قرينا، الوصف')).toEqual(
    [],
  );
});

test('content and Arabic UI texts say them in French', () => {
  const files = [
    ...jsonFiles(path.join(ROOT, 'src', 'content')),
    path.join(ROOT, 'src', 'i18n', 'ar-TN.json'),
  ];
  const found = files.flatMap(file =>
    fs
      .readFileSync(file, 'utf8')
      .split('\n')
      .flatMap((line, i) =>
        bannedIn(line).map(w => `${path.relative(ROOT, file)}:${i + 1}  ${w}`),
      ),
  );
  expect(found).toEqual([]);
});
