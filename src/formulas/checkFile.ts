/**
 * The checks of one «Formules» theme file, as text lines (empty: fine), for
 * `npm run check:formulas` (tools/formulas/check.ts) and its test. A file
 * that does not match the schema gets the schema's own messages, each with
 * its path, before any other check runs.
 */
import { themeIssues } from './checks';
import { ThemeSchema } from './schema';

export function checkThemeJson(raw: unknown): string[] {
  const parsed = ThemeSchema.safeParse(raw);
  if (!parsed.success) {
    return parsed.error.issues.map(i => `schema ${i.path.join('.') || '(file)'}: ${i.message}`);
  }
  return themeIssues(parsed.data);
}
