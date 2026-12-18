/** The push sheet's words: the same keys and simple French in both files (French-first UI). */
import arTN from './push/ar-TN.json';
import fr from './push/fr.json';

it('the push namespace: same words in both files, no Arabic', () => {
  expect(arTN).toEqual(fr);
  expect(JSON.stringify(fr)).not.toMatch(/[؀-ۿ]/);
});
