/**
 * The unclear words of the explanations (owner, 2026-11-25): the check finds
 * them in derja runs and in French runs that stand for a symbol, and leaves
 * the other words and the exam's own French alone.
 */
import { derjaRuns, frenchTwins, unclearIn } from './clarity';

const words = (ar: string[], fr: string[] = [], subject = 'analysis') =>
  unclearIn({ ar, fr }, subject).map(w => w.word);

describe('unclear words', () => {
  it('finds the words the owner did not understand, with their glued prefixes', () => {
    expect(words(['اختار الجملة اللي تقول القطع وين يمشيو.'])).toEqual([
      'القطع / قطعة',
    ]);
    expect(words(['كل قطعة وحدها'])).toEqual(['القطع / قطعة']);
    expect(words(['زوز قطع يتعاركو: ما نعرفوش شكون يربح.'])).toEqual([
      'القطع / قطعة',
      'يتعاركو',
      'يربح',
    ]);
    expect(words(['نخرّجو العامل عامل مشترك'])).toEqual(['عامل مشترك']);
    expect(words(['النتيجة ما لا نهاية'])).toEqual(['ما لا نهاية / لا نهاية']);
    expect(words(['يهبط بلا حدّ'])).toEqual(['بلا حدّ']);
    expect(words(['الشكل موش غامض'])).toEqual(['غامض']);
    expect(words(['نبدّلو الكتيبة'])).toEqual(['كتيبة']);
  });

  it('finds the words of the owner’s review (D122), with their article only', () => {
    expect(words(['نضربو الفوق والتحت'])).toEqual([
      'الفوق والتحت (a fraction)',
    ]);
    expect(words(['تكتب الوصفة متاعك'])).toEqual(['الوصفة']);
    expect(words(['نجبدو كورة حمراء'])).toEqual(['حمراء / بيضاء (one ball)']);
    expect(words(['نحلّو المعادلة', 'في النقطة هذي'])).toEqual([
      'المعادلة',
      'النقطة',
    ]);
  });

  it('leaves above / below, and a noun without its article', () => {
    expect(
      words([
        'نقولو شكون الفوق وشكون التحت',
        'يقلب الفوق والتحت مع بعضهم',
        'نلقاو معادلة',
        'تطلع من لوطة لفوق',
        'البسط والمقام',
      ]),
    ).toEqual([]);
  });

  it('leaves words that only look alike', () => {
    expect(
      words(['نقطعو الورقة', 'ربحنا الوقت', 'كتب السطر', 'حدّها واحد']),
    ).toEqual([]);
  });

  it('a French run that stands for a symbol, not « la variable aléatoire »', () => {
    expect(words([], ['la variable', 'le logarithme'])).toEqual([
      '« la variable » (for x)',
      '« le logarithme » (for ln x)',
    ]);
    expect(words([], ['la variable aléatoire', 'forme indéterminée'])).toEqual(
      [],
    );
  });

  it('reads the runs of derja sentences, never the exam’s French', () => {
    const runs = derjaRuns({
      wording: [{ fr: 'Soit la variable aléatoire X', math: 'x' }],
      text: { ar: [{ ar: 'كي ' }, { fr: 'la variable' }, { ar: ' تكبر' }] },
      feedback: { ar: 'قطعة' },
    });
    expect(runs).toEqual({ ar: ['كي ', ' تكبر', 'قطعة'], fr: ['la variable'] });
  });

  it('in probability, the player wins and the random variable is fine', () => {
    expect(
      words(['اللاعب يربح زوز دينارات'], ['la variable'], 'probability'),
    ).toEqual([]);
    expect(words(['نبدّلو الكتيبة'], [], 'probability')).toEqual(['كتيبة']);
  });

  it('counts them', () => {
    expect(
      unclearIn({ ar: ['القطع', 'كل قطعة', 'عادي'], fr: [] }, 'analysis'),
    ).toEqual([{ word: 'القطع / قطعة', use: expect.any(String), count: 2 }]);
  });
});

describe('French twins (D114)', () => {
  it('counts the derja sentences and those with their simple-French twin', () => {
    expect(
      frenchTwins({
        title: { fr: 'Exercice 1', ar: [{ ar: 'تمرين' }] },
        steps: [
          { text: { ar: [{ ar: 'نشوفو' }], simple: 'On regarde' } },
          { hints: [{ ar: [{ ar: 'عوّض' }] }] },
          {
            findings: [
              { title: { ar: [{ ar: 'النتيجة' }], simple: 'Le résultat' } },
            ],
          },
        ],
      }),
    ).toEqual({ derja: 3, twins: 2 });
  });
});
