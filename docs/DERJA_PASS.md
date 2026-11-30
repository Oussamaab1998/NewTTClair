# The derja pass: clear derja and its simple French (D113, D114)

This is how every tutor sentence of an exercise is rewritten:
- in **clear Tunisian derja**, following the owner's rules from 2026-11-25 (D113);
- with its **simple-French twin**, shown when the student chose «Français simple» (D114).

The tool is `tools/exercise/twins.ts`: `extract` cuts the sentences into chunks, `check` checks a chunk's rewrites, `apply` writes them back. The approved example is the canvas «Question 1.a réécrite» (https://claude.ai/artifact/P4P9pgr5psotmKduspnaZS).

## What you produce

For every item of the chunk, one object:

```json
{ "key": "<the item's key, copied exactly>", "ar": [runs], "simple": "French sentence", "math": "only if it changes" }
```

- `ar`: the new derja sentence, as runs:
  - `{"ar": "…"}` holds Arabic only;
  - `{"fr": "…"}` holds one French class word or phrase;
  - two `fr` runs never touch: an Arabic run with letters goes between them.
  - «و» alone before a French run keeps a space after it: `{"ar": "، و "}`, not `"، و"` (glued, it reads like a «g»: «on factoriseg»; D123).
- `simple`: the same sentence in simple French.
- `math`: leave it out to keep the item's formula as it is. Add it only when the item has none, to show a symbol you took out of the words (`x \to 0^{+}`, `\ln x`). Never put a value or a result in it that the item does not already state.

Write the whole list as one JSON array to your output file. Then run `npx tsx tools/exercise/twins.ts check <chunk> <output>` until it prints ✓.

## The derja (`ar`)

1. **Short, one idea.** About 15 words at most. Two short sentences are better than one long one.
2. **Tunisian, not standard Arabic.**
   - Use: برشا، شوية، توّا، باش، كيفاش، علاش، شنوّة، موش، فما، ما فماش، نجّم، يلزم، زوز، أما.
   - Never use: لكن، هل، بس، مزيان، دوك، هاذا، الاتنين، علمًا، لماذا، اثنين، واش، الدالة، المتغيّر، الأُس.
   - The check knows these lists.
3. **No unclear words.** Each has a replacement:

   | Old | Write instead |
   |---|---|
   | القطع / قطعة | «terme» / «termes» as an `fr` run: «كل » + «terme» + « وين يمشي» |
   | يتعاركو | what it means: «forme indéterminée» (`fr` run), «ما نجّموش نقولو النتيجة دغري» |
   | يربح | «يكبر أسرع» |
   | عامل مشترك | «on factorise par x» (`fr` run) |
   | ما لا نهاية / لا نهاية | «plus l'infini» / «moins l'infini» (`fr` run) |
   | بلا حدّ | «يمشي لـ» + «moins l'infini» (`fr` run) |
   | غامض | «indéterminée» (`fr` run) |
   | كتيبة | «l'écriture» (`fr` run), or «نكتبوها بطريقة أخرى» |
   | «la variable» standing for x | say where x goes in words: «قريب من الصفر من اليمين», «في» + «plus l'infini»; or move `x \to …` into `math` when the item has none |
   | «le logarithme» standing for ln x | «ln» is a symbol: say «اللوغاريتم» only if you must; better, a short sentence and `\ln x` in `math` when the item has none |

4. **French class words stay French**, each as its own `fr` run, as whole words: limite, terme, forme indéterminée, dérivée, tangente, asymptote verticale / horizontale / oblique, courbe, tableau de variation, la fonction, positive / négative, plus l'infini, moins l'infini, on factorise par x, croissante / décroissante, nombre dérivé, encadrement.
5. **No digits, no symbols, no Latin letters in an `ar` run.** Also no digits or formulas inside an `fr` run: a formula goes in `math`.
   - A single letter that names something may be its own `fr` run: the variable «x», a function «f» / «g», a curve «Δ», a point «O». So «كي » + `x` + « أكبر من الصفر», never «المجهول» or «الحرف هذا» for x.
   - Anything longer («−x», «f(x)», «2x», «−∞», «0⁻») is a formula: say it in words («عكس » + `x`, `moins l'infini`, «قريب من الصفر من اليسار») or put it in `math`.
6. **Keep the meaning and the job of the sentence.** Check its `where`:
   - a card `(card false)` stays wrong and `(card true)` stays right, saying the same thing;
   - a feedback still explains the same mistake;
   - a hint gives no more than it did;
   - a question stays a question (ends with «؟»), and a statement stays a statement;
   - a help level never gives the answer the original did not give.
7. **Same sentence, same rewrite.** An item used in several places (`where` has several paths) is one sentence: rewrite it so it fits all of them.
8. Use the Arabic comma «،» and question mark «؟».

## Word choices: the same in every exercise

Decided on 2026-11-28, after the ln helpers chose differently:

| Meaning | In derja | In French |
|---|---|---|
| a term of a sum | «terme» / «termes» (`fr` run) | terme |
| a factor of a product | «facteur» / «facteurs» (`fr` run) | facteur |
| positive, negative (sign) | «positif», «négatif», «positive», «négative», «nul» (`fr` run, agreeing with its noun) | positif, négatif |
| strictly | «strictement positif» (`fr` run) | strictement |
| largest / smallest value | «maximum», «minimum» (`fr` run) | maximum, minimum |
| the curve | «la courbe» (`fr` run) | la courbe |
| numerator, denominator | «البسط», «المقام» (owner, 2026-11-30; «الفوق / التحت» only for above / below: which curve is above, a bound from above) | numérateur, dénominateur |
| increasing, decreasing | «croissante», «décroissante» (`fr` run) | croissante, décroissante |
| the exponential | «l'exponentielle» (`fr` run), the formula `e^{x}` in `math` | l'exponentielle |
| the logarithm | «اللوغاريتم» only where no formula fits, else `\ln x` in `math` | le logarithme |
| an earlier question | «كي قرينا» + the function's letter (`fr` run, e.g. `g`) (owner, 2026-11-30, was «كي درسنا») | « quand on a étudié g » |
| the variable | `x` (`fr` run, one letter) | x |
| the side of a point | «من اليمين», «من اليسار» | à droite, à gauche |
| the position of a curve | «la position» (`fr` run) | la position |
| a bound of an interval | «l'encadrement» (`fr` run) for «الحصر» | l'encadrement |

Never in method text (steps, hints, cards): «partie», «combiner», «جزء», «نجمعو», «تجميع»; no digits in a French run («A.1.d»). Help levels and «Des questions ?» never repeat a card's exact words.

### Probability and counting (2026-11-28)

The exam's words, as in class, each as its own `fr` run; everyday things stay in Tunisian.

| Meaning | In derja | In French |
|---|---|---|
| probability | «la probabilité» / «probabilité» (`fr` run), not «احتمال» | la probabilité |
| event, contrary event | «l'événement», «l'événement contraire» (`fr` run), not «الحدث» / «العكس متاعو» | événement, événement contraire |
| outcome | «issue» / «issues» (`fr` run) | issue |
| a draw | «tirage» (`fr` run), not «تيراج»; «tirage simultané», «avec remise», «sans remise» | tirage |
| ball, box | «كورة» / «كور», «صندوق» (Tunisian, clear) | boule, urne |
| colour of ONE ball | «كورة حمرة», «كورة بيضة», «كورة كحلة» (owner, 2026-11-30); many balls keep «حمر», «كحل» | rouge, blanche, noire |
| tree, branch, node | «l'arbre», «la branche», «le nœud» (`fr` run), not «الشجرة» / «الفرع» / «العقدة» | arbre, branche, nœud |
| expectation of X | «l'espérance» (`fr` run), never «المتوسّط» | l'espérance |
| variance, standard deviation | «la variance», «l'écart-type» (`fr` run), never «التبعثر» | la variance, l'écart-type |
| law of X | «la loi de probabilité» or «la loi de» + `X` (`fr` run), never «قانون الجداء» | la loi |
| random variable | «la variable aléatoire» (`fr` run); «la variable» alone is fine here | variable aléatoire |
| success, failure | «succès», «échec» (`fr` run); in a game «يربح» / «يخسر» stay | succès, échec |
| independent | «indépendants» (`fr` run, agreeing) | indépendants |
| at least, at most, exactly | «au moins un», «au plus», «exactement» (`fr` run) | au moins, au plus, exactement |
| counting words | «combinaison», «arrangement», «factorielle», «permutation», «sous-ensemble», «parties» (`fr` run) | the same |
| multiply, add | «نضربو», «نزيدو» (never «نجمعو») | multiplier, additionner |

«parties» (the subsets of a set) is a class word, but it is also a refused word in method text: there, say «les sous-ensembles».

## Owner's word review (2026-11-30)

From the doc «Mots en derja à vérifier» and a reviewer's report, decided by the owner:

- **Numerator, denominator:** «البسط», «المقام», never «الفوق / التحت» or «اللوطة» for them.
- **The student's method:** «الطريقة» («طريقتك»), not «الوصفة».
- **A simple French math word goes in French**, as its own `fr` run, with the Arabic around it agreeing with the French gender («la courbe تطلع», «le point هذا»):

| Arabic (do not write) | French run |
|---|---|
| المعادلة, المتراجحة | l'équation, l'inéquation |
| القيمة, القيم, القيمة المطلقة | la valeur, les valeurs, la valeur absolue |
| الجدول, الجداء, المربّع | le tableau, le produit, le carré |
| المجال, الميل | l'intervalle, le coefficient directeur |
| المنحنى, الخطّ (a line on a graph) | la courbe, la droite |
| النقطة, الجذر, القوس | le point, la racine, la parenthèse |
| العلامة (the sign + / −) | le signe |
| موجب, سالب | positif / positive, négatif / négative |
| الحدث, التيراج, الاحتمال | l'événement, le tirage, la probabilité |
| الشجرة, الفرع, العقدة | l'arbre, la branche, le nœud |

- **These stay in Arabic** (natural, every student knows them): الكسر, الصفر, البسط, المقام, العدد, النتيجة.
- **Not banned everywhere:** «قطعة», «جزء», «الحدث», «الفرع», «العقدة» can be right in another meaning (a coin, a part of something). Prefer the French for the math idea; the method-text ban on «جزء» stays (it hands out the decomposition).
- **Avoid** (unchanged): لماذا، هل، لكن، واش، مزيان، دوك، اثنين، الدالة، المتغيّر، الأُس، عامل مشترك (say «facteur commun»)، ما لا نهاية، بلا حدّ، غامض، يتعاركو، المجهول، الحرف هذا، تجميع.

All of it stays `reviewed: false` until a Tunisian maths teacher reads it.

## The simple French (`simple`)

1. **Short and simple**, the French of a lycée student: present tense, «on», short sentences, the class words above.
2. **The same meaning as the derja.** Not a word-for-word translation, but nothing added and nothing removed.
3. **Short symbols may sit inline** (x, ln x, 0, f), since French reads left to right. A longer formula stays in `math`, and the French does not repeat it.
4. **No value that the item does not already state.** No Arabic. A question ends with « ? ». No «!».

## Examples

| Before | `ar` after | `simple` |
|---|---|---|
| «اختار الجملة اللي تقول القطع وين يمشيو.» | «اختار الجملة اللي تقول كل » + `terme` + « وين يمشي.» | «Choisis la phrase qui dit où va chaque terme.» |
| `le logarithme` + « يهبط بلا حدّ، والباقي يقرب لعدد: هذا موش » + `forme indéterminée` + «.» (math: ln x → −∞, −x + 1 → 1) | «الـ » + `terme` + « الأول يمشي لـ » + `moins l'infini` + «، والثاني يقرب لعدد: هذي موش » + `forme indéterminée` + «.» | «Le premier terme va vers moins l'infini, le second vers un nombre : ce n'est pas une forme indéterminée.» |
| «كي » + `la variable` + « تكبر برشا، قطعة تكبر وقطعة تهبط: نبدّلو الكتيبة قبل ما نقراو » + `la limite` + «.» | «في » + `plus l'infini` + «، » + `terme` + « يكبر والآخر يهبط: هذي » + `forme indéterminée` + «. نكتبوها بطريقة أخرى قبل ما نقراو » + `la limite` + «.» | «En plus l'infini, un terme grandit et l'autre descend : c'est une forme indéterminée. On l'écrit autrement avant de lire la limite.» |
| «اكتب » + `la limite` + « وبدّل الكتيبة: خرّج » + `la variable` + « عامل مشترك.» | «اكتب » + `la limite` + « و » + `on factorise par x` + «.» | «Écris la limite et factorise par x.» |
| «زوز قطع يتعاركو: ما نعرفوش شكون يربح.» | «زوز » + `termes` + « يمشيو في اتجاه عكس بعضهم: هذي » + `forme indéterminée` + «.» | «Deux termes vont dans des sens opposés : c'est une forme indéterminée.» |

## What the checks after `apply` caught on ln (2026-11-27)

`apply`, then `npm run check:exercise -- <id>` until «Ready». These rules come from other checks than the chunk check:
- **Method text** (steps, hints, cards): never «partie», «combiner», «جزء», «نجمعو» or «تجميع» (`src/method/words.ts`; in probability they hand out the decomposition). Refer back to an earlier question by what was studied («كي درسنا» + `φ`), not «Partie A».
- **Help levels and «Des questions ?»** never repeat a card's exact words, not even words shared by all the cards («القاعدة متاع الكسر» → «قاعدة الكسر»).
- **A help rule with the exam's French beside it** («نكتبو في الورقة:» + `fr`) is a sentence too: it gets its `simple`.
- **Consistency across chunks:** helpers chose differently for positif / موجب and for maximum / أكبر قيمة. Pick one per exercise before the teacher reads it.

## On exp (2026-11-28)

- **Titles are sentences too:** a finding's title and a map step's title («النتيجة», «الكتيبة») need their twin. Only the exercise's own name is skipped. Before 2026-11-28 the tool skipped every `title`, so they were done by hand.
- **What is left:** `extract <id> <out> --missing` lists only the sentences with no twin yet, after the big pass.
- **Compare the chunks before `apply`:** list the short `fr` runs and a few Arabic words per chunk. On exp, one helper wrote x as «المجهول», another as «الحرف هذا», a third as `x`.
- **A rewrite equal to another sentence** takes that sentence's twin when it is applied after it (same words, same French). Check the few that change.

## Done

- **4s-m-ln-ex1** (2026-11-27): 1,566 unique sentences in 6 chunks. Clear words ✓, French twins 1,595 / 247 / 732 (exercise, maps with their titles, help). Plus the 1.a changes from the canvas «Question 1.a réécrite».
- **4s-m-exp-ex1** (2026-11-28): 1,857 unique sentences in 6 chunks, then 37 titles by hand. Clear words ✓, French twins 1,857 / 271 / 851.
- **bac2022c-ex4** (2026-11-28): 762 unique sentences in 4 chunks, «Ready» on the first `apply` (titles included). Clear words ✓ (97 before, among them «la variable» for x ×53), French twins 538 / 73 / 384.
- **Left (2026-11-28):** the six probability exercises (bac2022c-ex2, bac2022c-sc-ex2, bac2022p-sc-ex2, the three 3ème), about 9,900 sentence uses.

