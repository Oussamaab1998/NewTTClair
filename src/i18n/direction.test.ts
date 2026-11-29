/**
 * The app's texts take their direction from their first letter (D114,
 * 2026-11-28): a style forces no direction on them, so the same view reads a
 * derja text right to left and its French left to right, its full stop at
 * its end (it was at the start of the line in French).
 *
 * That holds only if every derja text starts with an Arabic letter (a mark,
 * a digit or a placeholder before it is fine: they have no direction). A
 * derja text that starts with a French word would read left to right: start
 * it with a derja word, or with «\u200F» (written as an escape).
 */
import ar from './ar-TN.json';
import fr from './fr.json';

type Tree = { [k: string]: string | Tree };

function strings(tree: Tree, at = ''): [string, string][] {
  return Object.entries(tree).flatMap(([k, v]) =>
    typeof v === 'string' ? [[`${at}${k}`, v]] : strings(v, `${at}${k}.`),
  );
}

const ARABIC_LETTER = /[ء-يٱ-ۓۺ-ۿ]/;
const LATIN_LETTER = /[A-Za-zÀ-ɏ]/;
const RLM = '\u200F';
const ISOLATES = /[\u2066-\u2068][^\u2069]*\u2069/g;

/** The first letter that sets a direction: 'ar', 'latin', or none. */
function firstStrong(s: string): 'ar' | 'latin' | null {
  const text = s.replace(/\{\{[^}]+\}\}/g, '').replace(ISOLATES, '');
  for (const ch of text) {
    if (ch === RLM || ARABIC_LETTER.test(ch)) {
      return 'ar';
    }
    if (LATIN_LETTER.test(ch)) {
      return 'latin';
    }
  }
  return null;
}

describe('the app texts set their own direction', () => {
  it('every derja text starts with an Arabic letter', () => {
    const wrong = strings(ar as Tree)
      .filter(([, v]) => ARABIC_LETTER.test(v))
      .filter(([, v]) => firstStrong(v) !== 'ar')
      .map(([k, v]) => `${k}: ${v}`);
    expect(wrong).toEqual([]);
  });

  it('no French text starts with a right-to-left mark', () => {
    // (A language's own name, « دارجة », is written in its own letters.)
    const wrong = strings(fr as Tree)
      .filter(([, v]) => v.trimStart().startsWith(RLM))
      .map(([k, v]) => `${k}: ${v}`);
    expect(wrong).toEqual([]);
  });

  it('reads the first letter past marks, digits and placeholders', () => {
    expect(firstStrong('{{value}}، لقيتها')).toBe('ar');
    expect(firstStrong('✓ صحيح')).toBe('ar');
    expect(firstStrong('\u2066Valider\u2069 باش')).toBe('ar');
    expect(firstStrong('f(x) هي')).toBe('latin');
    expect(firstStrong('C’est juste.')).toBe('latin');
  });
});
