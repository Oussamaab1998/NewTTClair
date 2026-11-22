import { fromExpression } from '../lesson/lines/editor';
import {
  cleanHeard,
  hintsFor,
  MAX_CANDIDATES,
  readSpoken,
  speak,
  tokenize,
} from './spokenMath';

/** ex4's function, as its graph prints it. */
const F = 'e^x/(1+e^(2x))';

const top = (said: string, context: string[] = []) =>
  readSpoken([said], context).candidates[0]?.raw;
const all = (said: string, context: string[] = []) =>
  readSpoken([said], context).candidates.map(c => c.raw);

describe('readSpoken: a line said in French', () => {
  it('ex4 A1, line 1: e^{−x} over 1 + e^{−2x}', () => {
    expect(
      top('e puissance moins x sur un plus e puissance moins deux x', [F]),
    ).toBe('e^(-x)/(1+e^(-2x))');
  });
  it('the statement itself, with or without the exercise as context', () => {
    const said = 'e puissance x sur un plus e puissance deux x';
    expect(top(said, [F])).toBe('e^(x)/(1+e^(2x))');
    // Without context too: a denominator «un» alone is unlikely (÷ 1).
    expect(top(said)).toBe('e^(x)/(1+e^(2x))');
  });
  it('recognizer spellings: capitals, digits, symbols', () => {
    expect(top('E puissance moins X sur 1 + E puissance moins 2X', [F])).toBe(
      'e^(-x)/(1+e^(-2x))',
    );
    expect(top('e^x + 1')).toBe('e^(x)+1');
    expect(top('x² - 1')).toBe('x^(2)-1');
  });
  it('an exponent that goes on is the second reading; «fin de la puissance» decides', () => {
    expect(all('e puissance x plus un')).toEqual(['e^(x)+1', 'e^(x+1)']);
    expect(all('e puissance x plus un fin de la puissance plus deux')).toEqual([
      'e^(x+1)+2',
    ]);
    expect(top('e puissance parenthèse x plus un fermez la parenthèse')).toBe(
      'e^(x+1)',
    );
  });
  it('«sur»: the next factor first, the rest second', () => {
    expect(all('un sur deux plus x').slice(0, 2)).toEqual(['1/2+x', '1/(2+x)']);
  });
  it('«sur» after a sum: the term before it first, the whole sum second', () => {
    expect(all('x plus deux sur quatre').slice(0, 2)).toEqual([
      'x+2/4',
      '(x+2)/4',
    ]);
    expect(all('x moins deux sur quatre')).toContain('(x-2)/4');
    // His exercise has (x+2)/4: that reading comes first.
    expect(top('x plus deux sur quatre', ['(x+2)/4'])).toBe('(x+2)/4');
    // Said with brackets, there is only one reading.
    expect(
      all('parenthèse x plus deux fermez la parenthèse sur quatre'),
    ).toEqual(['(x+2)/4']);
  });
  it('«deux x au carré» is 2x², and «puissance deux x» keeps 2x', () => {
    expect(top('deux x au carré moins trois x plus un')).toBe('2x^(2)-3x+1');
    expect(top('e puissance deux x')).toBe('e^(2x)');
  });
  it('functions: their argument is the next factor, or the rest', () => {
    expect(all('racine de x plus un')).toEqual(['sqrt(x)+1', 'sqrt(x+1)']);
    expect(top('ln de x')).toBe('ln(x)');
    expect(top('logarithme népérien de x')).toBe('ln(x)');
    expect(all('valeur absolue de x moins un')).toEqual([
      'abs(x)-1',
      'abs(x-1)',
    ]);
    expect(top('exponentielle de deux x')).toBe('e^(2x)');
  });
  it('«exponentielle de moins x» takes the signed factor (heard on the simulator)', () => {
    expect(
      top('Exponentielle de moins X sur un plus exponentielle de - 2 X', [F]),
    ).toBe('e^(-x)/(1+e^(-2x))');
    expect(top('exponentielle de moins x')).toBe('e^(-x)');
  });
  it('a long argument may stop at «fois» (heard on the simulator)', () => {
    const c = all('racine carrée de x plus un fois x au carré');
    expect(c[0]).toBe('sqrt(x)+1*x^(2)');
    expect(c).toContain('sqrt(x+1)*x^(2)');
    expect(all('e puissance x plus un fois x')).toContain('e^(x+1)*x');
  });
  it('a label and a leading «égale» are not part of the line', () => {
    expect(
      top(
        'f de moins x égale e puissance moins x sur un plus e puissance moins deux x',
        [F],
      ),
    ).toBe('e^(-x)/(1+e^(-2x))');
    expect(top('égale e puissance x plus un')).toBe('e^(x)+1');
  });
  it('two sides joined by «égale» stay one line', () => {
    expect(
      top('e puissance moins x fois e puissance deux x égale e puissance x'),
    ).toBe('e^(-x)*e^(2x)=e^(x)');
  });
  it('at most 3 candidates, each with a different value', () => {
    const c = all('e puissance x sur e puissance deux x plus un');
    expect(c.length).toBeLessThanOrEqual(MAX_CANDIDATES);
    expect(c).toContain('e^(x)/e^(2x)+1');
    expect(c).toContain('e^(x)/(e^(2x)+1)');
  });
  it('words it cannot read lower the reading; nothing to read gives no candidate', () => {
    const r = readSpoken(['e puissance x banane']);
    expect(r.unknown).toEqual(['banane']);
    expect(r.candidates[0]?.raw).toBe('e^(x)');
    expect(readSpoken(['bonjour']).candidates).toEqual([]);
  });
  it('a later transcript of the recognizer counts too', () => {
    expect(readSpoken(['bonjour', 'e puissance x']).candidates[0]?.raw).toBe(
      'e^(x)',
    );
  });
  it('«puissance» with nothing before it: the recognizer dropped the e', () => {
    expect(top('puissance x plus un')).toBe('e^(x)+1');
    expect(
      top('égale puissance moins x sur un plus puissance moins deux x', [F]),
    ).toBe('e^(-x)/(1+e^(-2x))');
  });
  it('«et puissance x»: «et» before a power is the letter e', () => {
    expect(tokenize('et puissance x').toks[0]).toEqual({ t: 'e' });
    expect(tokenize('x et deux').toks).toEqual([
      { t: 'x' },
      { t: 'num', v: 2 },
    ]);
  });
});

describe('sound-alikes: numbers the recognizer heard for e and x', () => {
  const heard = 'deux puissance six sur un plus puissance 2 x';
  it('his exercise decides: e^x/(1+e^{2x}) first, the literal reading still offered', () => {
    const c = all(heard, [F]);
    expect(c[0]).toBe('e^(x)/(1+e^(2x))');
    expect(c).toContain('2^(6)/(1+e^(2x))');
  });
  it('without his exercise, the words as said come first', () => {
    expect(top(heard)).toBe('2^(6)/(1+e^(2x))');
    expect(top('deux puissance six')).toBe('2^(6)');
  });
});

describe('repairs for what the recognizer heard (simulator, 2026-11-21)', () => {
  it('«exponentiel» (without «-le», as Android wrote it) is the exponential', () => {
    expect(
      readSpoken(
        [
          'exponentielle de - x sur un plus exponentiel de moins de X',
          'exponentielle de - x sur un plus exponentiel de moins deux X',
        ],
        [F],
      ).candidates[0]?.raw,
    ).toBe('e^(-x)/(1+e^(-2x))');
  });
  it('«moins de x» is «moins deux x» misheard; dropping «de» stays offered', () => {
    expect(all('e puissance moins de x')).toEqual(['e^(-2x)', 'e^(-x)']);
    // Where «de» belongs to a word, it stays a filler.
    expect(top('racine de x')).toBe('sqrt(x)');
    expect(top('exponentielle de x')).toBe('e^(x)');
  });
  it('Android heard «x» as «foie» or «foi»: read like a lone «fois»', () => {
    expect(top('racine carrée de foie plus un')).toBe('sqrt(x)+1');
    expect(top('logarithme népérien de foi plus un')).toBe('ln(x)+1');
  });
  it('a «fois» with nothing to multiply is x', () => {
    expect(top('racine carrée de fois plus un')).toBe('sqrt(x)+1');
    expect(top('2X au carré -3 fois plus un')).toBe('2x^(2)-3x+1');
    expect(top('deux fois trois')).toBe('2*3');
  });
  it('«Rêve de moins X égal …»: a misheard «f de» is still a label', () => {
    expect(
      top('Rêve de moins X égal puissance moins X sur un plus puissance - 2X', [
        F,
      ]),
    ).toBe('e^(-x)/(1+e^(-2x))');
    expect(cleanHeard('f de moins x égale e puissance x')).toBe(
      'f de moins x égale e puissance x',
    );
  });
});

describe('speak and hintsFor: the recognizer hints', () => {
  it('says pieces as a student reads them', () => {
    expect(speak(fromExpression('e^(2x)', ['x'])!)).toBe('e puissance deux x');
    expect(speak(fromExpression('1+e^(2x)', ['x'])!)).toBe(
      'un plus e puissance deux x',
    );
    expect(speak(fromExpression('sqrt(x+1)', ['x'])!)).toBe(
      'racine de x plus un',
    );
  });
  it('the maths words first, then the statement pieces', () => {
    const h = hintsFor([F]);
    expect(h).toContain('puissance');
    expect(h).toContain('fin de la puissance');
    expect(h).toContain('e puissance deux x');
  });
});

describe('cleanHeard: only the words it understood are shown', () => {
  it('maths words stay; any other word becomes «…» (a child never sees a bad guess)', () => {
    expect(cleanHeard('Exponentielle X sur Apple Music porno de 2X')).toBe(
      'exponentielle x sur … de 2 x',
    );
    expect(cleanHeard('Racine carrée de X plus un')).toBe(
      'racine carrée de x plus un',
    );
  });
  it("«dos» (a recognizer's guess for «deux») is 2", () => {
    expect(readSpoken(['exponentielle de dos x']).candidates[0]?.raw).toBe(
      'e^(2x)',
    );
  });
});
