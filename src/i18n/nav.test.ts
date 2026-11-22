/** The bottom tabs' words: the same keys and simple French in both files (French-first UI). */
import arTN from './nav/ar-TN.json';
import fr from './nav/fr.json';

it('the nav namespace: same words in both files, no Arabic', () => {
  expect(arTN).toEqual(fr);
  expect(JSON.stringify(fr)).not.toMatch(/[؀-ۿ]/);
});
