/**
 * The student chose «Français simple» for the explanations (D114,
 * src/i18n/explain.ts): the AI answers in simple French. Appended to the
 * turn's own text, never to the cached rules, so the rules' bytes (and
 * their cache) stay the same in both languages.
 */
export const FRENCH_ANSWER = [
  '# His language',
  'He chose «Français simple» for the explanations: write every sentence as an fr block, in short and simple French with the words of his course (terme, limite, forme indéterminée, on factorise par x, dérivée, probabilité), and no ar block. Formulas stay in math blocks.',
].join('\n');
