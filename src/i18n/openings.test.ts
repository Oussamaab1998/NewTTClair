/** The openings' tag and card: the same keys and simple French in both files (French-first UI). */
import arTN from './openings/ar-TN.json';
import fr from './openings/fr.json';

it('the openings namespace: same words in both files, no Arabic', () => {
  expect(arTN).toEqual(fr);
  expect(JSON.stringify(fr)).not.toMatch(/[؀-ۿ]/);
});
