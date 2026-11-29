import {
  LatexSubsetError,
  parseLatexSubset,
  type MathNode,
} from './latexSubset';

const text = (v: string, italic = false): MathNode => ({
  t: 'text',
  v,
  italic,
});

describe('parseLatexSubset', () => {
  it('spaces relations and binary operators, uses a real minus sign', () => {
    expect(parseLatexSubset('1-3=-2')).toEqual(text('1 − 3 = −2'));
  });

  it('marks single letters italic and keeps digits upright', () => {
    expect(parseLatexSubset('2x')).toEqual({
      t: 'row',
      children: [text('2'), text('x', true)],
    });
  });

  it('parses fractions with nested scripts', () => {
    expect(parseLatexSubset('\\frac{e^{x}}{1+e^{2x}}')).toEqual({
      t: 'frac',
      num: { t: 'scripts', base: text('e', true), sup: text('x', true) },
      den: {
        t: 'row',
        children: [
          text('1 + '),
          {
            t: 'scripts',
            base: text('e', true),
            sup: { t: 'row', children: [text('2'), text('x', true)] },
          },
        ],
      },
    });
  });

  it('puts limit subscripts under lim', () => {
    const node = parseLatexSubset('\\lim_{x \\to +\\infty} f(x) = 0');
    expect(node.t).toBe('row');
    const first = node.t === 'row' ? node.children[0] : undefined;
    expect(first).toEqual({
      t: 'limits',
      base: text('lim'),
      under: { t: 'row', children: [text('x', true), text(' → +∞')] },
    });
  });

  it('an integral keeps its bounds below and above (exam paper layout)', () => {
    const n = parseLatexSubset('\\int_{0}^{1} t');
    expect(n).toMatchObject({
      t: 'row',
      children: [
        {
          t: 'limits',
          base: { t: 'text', v: '∫' },
          under: { t: 'text', v: '0' },
          over: { t: 'text', v: '1' },
        },
        { t: 'text', v: 't' },
      ],
    });
  });

  it('a thin space between a function name and its letter argument, none before «(»', () => {
    expect(parseLatexSubset('\\ln x')).toMatchObject({
      t: 'row',
      children: [{ v: 'ln\u2009' }, { v: 'x' }],
    });
    expect(parseLatexSubset('\\ln(x)')).toMatchObject({
      t: 'row',
      children: [{ v: 'ln(' }, { v: 'x' }, { v: ')' }],
    });
  });

  it('supports the notation of exercises 2 and 4', () => {
    const samples = [
      'P(B) = 1 - P(\\bar{B}) = 1 - \\frac{3}{10} = \\frac{7}{10}',
      '\\binom{5}{2} = 10',
      'V(X) = E(X^2) - E(X)^2 = \\frac{89}{100}',
      "f'(x) = \\frac{(1 - e^{2x})e^{x}}{(1 + e^{2x})^2}",
      'F(x) = \\int_0^{\\ln x} f(t)\\,dt',
      '\\left( \\frac{3}{10} \\right)^{n-1}',
      'x \\in \\mathbb{R}',
      'n \\geq \\frac{50}{7} \\approx 7.14',
      'P(X = -2) = \\text{?}',
    ];
    for (const s of samples) {
      expect(() => parseLatexSubset(s)).not.toThrow();
    }
  });

  it('draws a one-side mark as its superscript sign (x → 2⁺, 0⁻)', () => {
    const lim = parseLatexSubset('\\lim_{x \\to 2^{+}} f(x)');
    const head = lim.t === 'row' ? lim.children[0] : undefined;
    expect(head?.t === 'limits' && head.under).toEqual({
      t: 'row',
      children: [text('x', true), text(' \u2192 2\u207A')],
    });
    expect(parseLatexSubset('0^{-}')).toEqual(text('0\u207B'));
    expect(parseLatexSubset('a^-')).toEqual({
      t: 'row',
      children: [text('a', true), text('\u207B')],
    });
    // A real exponent stays a script.
    expect(parseLatexSubset('e^{-x}')).toMatchObject({ t: 'scripts' });
    expect(parseLatexSubset('2^{+1}')).toMatchObject({ t: 'scripts' });
  });

  it('draws a variation’s arrows as text, never as emoji (iOS)', () => {
    const NE = '\u2B08';
    const SE = '\u2B0A';
    // \nearrow, \searrow, the arrows typed as ↗ ↘, and the ⬈ ⬊ workaround.
    expect(parseLatexSubset('\\nearrow')).toEqual(text(NE));
    expect(parseLatexSubset('\\searrow')).toEqual(text(SE));
    expect(parseLatexSubset('0 \u2197 1 \u2198 0')).toEqual(
      text(`0${NE}1${SE}0`),
    );
    expect(parseLatexSubset(`0 ${NE} 1 ${SE} 0`)).toEqual(
      text(`0${NE}1${SE}0`),
    );
  });

  it('rejects unsupported or malformed input with LatexSubsetError', () => {
    for (const bad of [
      '\\begin{matrix}',
      '\\frac{1}',
      '{x',
      'x}',
      'x^^2',
      '^2',
      '\\',
    ]) {
      expect(() => parseLatexSubset(bad)).toThrow(LatexSubsetError);
    }
  });
});
