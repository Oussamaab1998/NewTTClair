/**
 * Every exercise subject (C2) has its labels in both languages and its
 * colours: a new subject cannot reach a screen without them.
 */
import fr from '../i18n/fr.json';
import ar from '../i18n/ar-TN.json';
import { theme } from '../theme';
import { EXERCISE_SUBJECTS } from './schema';

const LOCALES = { fr, 'ar-TN': ar } as const;

describe('exercise subjects', () => {
  it.each(Object.entries(LOCALES))('%s: a picker tag and a home name for each', (_, l) => {
    for (const s of EXERCISE_SUBJECTS) {
      expect((l.picker.subject as Record<string, string>)[s]).toBeTruthy();
      expect(
        (l.home.domain as Record<string, { name: string }>)[s]?.name,
      ).toBeTruthy();
    }
  });

  it('a tag colour and an icon tint for each', () => {
    for (const s of EXERCISE_SUBJECTS) {
      expect(theme.color.subject[s]).toBeTruthy();
      expect(theme.color.subjectTint[s]).toBeTruthy();
    }
  });
});
