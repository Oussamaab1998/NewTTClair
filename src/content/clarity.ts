/**
 * Words a student did not understand in the explanations (owner, 2026-11-25,
 * after the retest of «Logarithme, asymptote et tangente»,
 * docs/ux-test-2026-11-25-ln/REPORT.md, C4): images (« they fight », « it
 * wins »), standard Arabic, made-up names, and French nouns that stand for a
 * symbol he could simply see. Each comes with what to write instead.
 *
 * Content only (exercises, misconceptions, maps, help): the AI's own list of
 * non-Tunisian forms is `src/ai/prompt/lexicon.ts`, kept apart so the AI
 * prompts do not move. reviewed: false (the owner and a Tunisian teacher
 * extend it).
 */
import type { ExerciseSubject } from './schema';

export interface UnclearWord {
  /** What the check names. */
  word: string;
  /** What to write instead. */
  use: string;
  /** Found in a derja run (`ar`) or in a French run inside a derja sentence (`fr`). */
  in: 'ar' | 'fr';
  re: RegExp;
  /**
   * Only in these subjects: in probability « يربح » is the player who wins
   * a game, « القطع » can be coins, « la variable » the random variable.
   */
  only?: ExerciseSubject;
}

/** و ف ب ل ك ال glued in front of a derja word. */
const PREFIX = '(?:ال|بال|وال|فال|لل|و|ف|ب|ل|ك)?';
const LETTER = 'ء-ي';
const arWord = (stem: string) =>
  new RegExp(`(^|[^${LETTER}])${PREFIX}${stem}(?![${LETTER}])`);

/** Only the noun with its article («المعادلة», «في المعادلة»), not «معادلة» alone. */
const definite = (stem: string) =>
  new RegExp(
    `(^|[^${LETTER}])(?:ال|بال|وال|فال|كال|لل|ولل|وبال)${stem}(?![${LETTER}])`,
  );

/**
 * Math nouns said in French (owner, D122): Arabic stem, its name, the French
 * run. «الخط», «العلامة», «الحدث», «الفرع», «العقدة» are left out: they have
 * other meanings (a fraction bar, a tick, a branch of something).
 */
const FRENCH_NOUNS: readonly (readonly [string, string, string])[] = [
  ['معادل[ةه]', 'المعادلة', "l'équation"],
  ['متراجح[ةه]', 'المتراجحة', "l'inéquation"],
  ['قيم[ةه]?', 'القيمة / القيم', 'la valeur / les valeurs'],
  ['جدول', 'الجدول', 'le tableau'],
  ['جداء', 'الجداء', 'le produit'],
  ['مجال', 'المجال', "l'intervalle"],
  ['ميل', 'الميل', 'le coefficient directeur'],
  ['مربع(?:ات)?', 'المربّع', 'le carré'],
  ['منحنى', 'المنحنى', 'la courbe'],
  ['نقط[ةه]', 'النقطة', 'le point'],
  ['جذر', 'الجذر', 'la racine'],
  ['قوس', 'القوس', 'la parenthèse'],
  ['احتمال', 'الاحتمال', 'la probabilité'],
  ['شجر[ةه]', 'الشجرة', "l'arbre"],
  ['تيراج(?:ات)?', 'التيراج', 'le tirage / les tirages'],
];

export const UNCLEAR_WORDS: readonly UnclearWord[] = [
  {
    word: 'القطع / قطعة',
    use: '« le terme » / « les termes » (fr run), or the terms as math on their own line',
    in: 'ar',
    re: arWord('قطع[ةه]?'),
    only: 'analysis',
  },
  {
    word: 'يتعاركو',
    use: 'what it means: « forme indéterminée » (fr run), we cannot conclude yet',
    in: 'ar',
    re: arWord('[يتن]?تعارك[وا]?'),
  },
  {
    word: 'يربح',
    use: '« croît plus vite » (fr run), or شكون يكبر أسرع',
    in: 'ar',
    re: arWord('[يتن]?ربح[وا]?'),
    only: 'analysis',
  },
  {
    word: 'عامل مشترك',
    use: '« on factorise par x » / « facteur commun » (fr run)',
    in: 'ar',
    re: /عامل\s+مشترك/,
  },
  {
    word: 'ما لا نهاية / لا نهاية',
    use: '« l’infini » (fr run), or +∞ / −∞ as math',
    in: 'ar',
    re: /لا\s*نهاي[ةه]/,
  },
  {
    word: 'بلا حدّ',
    use: 'the limit as math on its own line (→ −∞, → +∞)',
    in: 'ar',
    re: /بلا\s+حد/,
  },
  {
    word: 'غامض',
    use: '« indéterminée » (fr run)',
    in: 'ar',
    re: arWord('غامض[ةه]?'),
  },
  {
    word: 'كتيبة',
    use: '« l’écriture » / « la forme » (fr run), or the expression as math',
    in: 'ar',
    re: arWord('كتيب[ةه]'),
  },
  // Not Tunisian derja (owner, 2026-11-22, D107). `__tests__/derjaWords.test.js`
  // keeps them out of the whole app at `npm run check`; listed here too so
  // `check:exercise` names them while a new exercise is written.
  {
    word: 'الدالة',
    use: '« la fonction » (fr run)',
    in: 'ar',
    re: arWord('دال[ةه]'),
  },
  {
    word: 'الأُس / الأُسّي',
    use: '« l’exposant » / « les exposants », « exponentielle » (fr run)',
    in: 'ar',
    re: arWord('[أا]س(?:س|ات|ي|ين|يين|ية)?'),
  },
  {
    word: 'المتغيّر',
    use: '« la variable » (fr run); in analysis, x itself as math',
    in: 'ar',
    re: arWord('متغير(?:ة|ات|ين)?'),
  },
  // The owner's word review (D122, 2026-11-30, docs/DERJA_PASS.md).
  {
    word: 'الفوق والتحت (a fraction)',
    use: '« البسط والمقام » (« الفوق / التحت » only for above / below)',
    in: 'ar',
    re: /(?<!يقلب\s)الفوق\s+والتحت|التحت\s+والفوق/,
  },
  {
    word: 'اللوطة (a fraction)',
    use: '« المقام »',
    in: 'ar',
    re: definite('لوط[ةه]'),
  },
  {
    word: 'الوصفة',
    use: '« الطريقة » / « طريقتك »',
    in: 'ar',
    re: arWord('وصف(?:ة|ه|تك|تنا|تو|تها)'),
  },
  {
    word: 'حمراء / بيضاء (one ball)',
    use: '« حمرة » / « بيضة »',
    in: 'ar',
    re: arWord('(?:حمراء|بيضاء)'),
  },
  {
    word: 'كي درسنا',
    use: '« كي قرينا »',
    in: 'ar',
    re: arWord('درسنا'),
  },
  ...FRENCH_NOUNS.map(([stem, word, fr]) => ({
    word,
    use: `« ${fr} » (fr run; the Arabic around it agrees with the French gender)`,
    in: 'ar' as const,
    re: definite(stem),
  })),
  {
    word: '« la variable » (for x)',
    use: 'x itself, as math on its own line (« la variable aléatoire » is fine)',
    in: 'fr',
    re: /^\s*la variable\s*$/i,
    only: 'analysis',
  },
  {
    word: '« le logarithme » (for ln x)',
    use: 'ln x itself, as math on its own line',
    in: 'fr',
    re: /^\s*le logarithme\s*$/i,
    only: 'analysis',
  },
];

/** Diacritics (shadda, fatha…) do not change a word. */
const bare = (s: string) => s.replace(/[ً-ْٰ]/g, '');

/**
 * The derja runs and the French runs inside derja sentences of any content
 * JSON: `{"ar": [{"ar": "…"}, {"fr": "…"}]}`. A Rich's own `fr` (the exam's
 * French) is not a run of a derja sentence and is left out.
 */
export function derjaRuns(v: unknown): { ar: string[]; fr: string[] } {
  const out = { ar: [] as string[], fr: [] as string[] };
  const walk = (x: unknown): void => {
    if (Array.isArray(x)) {
      x.forEach(walk);
      return;
    }
    if (!x || typeof x !== 'object') {
      return;
    }
    for (const [k, val] of Object.entries(x)) {
      if (k === 'ar' && Array.isArray(val)) {
        for (const run of val) {
          if (run && typeof run === 'object') {
            const r = run as { ar?: unknown; fr?: unknown };
            if (typeof r.ar === 'string') {
              out.ar.push(r.ar);
            }
            if (typeof r.fr === 'string') {
              out.fr.push(r.fr);
            }
          }
        }
      } else if (k === 'ar' && typeof val === 'string') {
        out.ar.push(val);
      } else {
        walk(val);
      }
    }
  };
  walk(v);
  return out;
}

/** Each unclear word found in these texts, how many times, and what to write instead. */
export function unclearIn(
  runs: { ar: readonly string[]; fr: readonly string[] },
  subject?: string,
): { word: string; use: string; count: number }[] {
  return UNCLEAR_WORDS.filter(
    w => w.only === undefined || w.only === subject,
  ).flatMap(w => {
    const texts = w.in === 'ar' ? runs.ar.map(bare) : runs.fr;
    const count = texts.filter(t => w.re.test(t)).length;
    return count > 0 ? [{ word: w.word, use: w.use, count }] : [];
  });
}

/**
 * The tutor's derja sentences and how many have their simple-French twin
 * (D114): every `{"ar": [runs]}` sentence of a content file (one with the
 * exam's French beside it too), the exercise's own title left out (a
 * finding's or a map step's title counts).
 */
export function frenchTwins(v: unknown): { derja: number; twins: number } {
  let derja = 0;
  let twins = 0;
  const walk = (x: unknown, root = false): void => {
    if (Array.isArray(x)) {
      x.forEach(y => walk(y));
      return;
    }
    if (!x || typeof x !== 'object') {
      return;
    }
    const o = x as Record<string, unknown>;
    if (Array.isArray(o.ar)) {
      derja += 1;
      if (typeof o.simple === 'string') {
        twins += 1;
      }
    }
    for (const [k, val] of Object.entries(o)) {
      // The exercise's own title is a name (D96), not a sentence of the tutor.
      if (k !== 'ar' && !(root && k === 'title')) {
        walk(val);
      }
    }
  };
  walk(v, true);
  return { derja, twins };
}
