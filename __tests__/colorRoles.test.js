// Plain JS so app code does not get Node typings.
// Colour roles stay apart (docs/REDESIGN_PLAN.md, stage 8a): a token that is
// a text colour is never a fill or an edge, and the card (a surface) is never
// a text colour, so a night set can give each role its own value. Each use is
// judged by the style property it sets (the last `key:` or `key=` before it
// on its line); a colour passed through a variable is not seen here.
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');

/** Property → the tokens it must not take, and the role to use instead. */
const RULES = [
  {
    prop: /^backgroundColor$/,
    banned: {
      ink: 'inkFill',
      textPrimary: 'inkFill',
      pen: 'penFill',
      actionPrimary: 'penFill',
      border: 'track',
      inkDisabled: 'inkDisabledFill',
      'correct.ink': 'correct.fill',
    },
  },
  {
    prop: /^border[A-Za-z]*Color$/,
    banned: {
      ink: 'inkEdge',
      textPrimary: 'inkEdge',
      pen: 'penEdge',
      actionPrimary: 'penEdge',
    },
  },
  { prop: /^color$/, banned: { card: 'textOnAccent' } },
];

const TOKEN = /theme\.color\.([A-Za-z]+(?:\.[A-Za-z]+)*)\b(?!\s*\()/g;
const KEY = /([A-Za-z]+)\s*(?::|=)(?!=)/g;

function sourceFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      return entry.name === 'theme' ? [] : sourceFiles(full);
    }
    return /\.(ts|tsx)$/.test(entry.name) && !/\.test\./.test(entry.name)
      ? [full]
      : [];
  });
}

/** Every mixed use on a line: the token, the property, the role to use. */
function scan(line) {
  const found = [];
  for (const m of line.matchAll(TOKEN)) {
    const keys = [...line.slice(0, m.index).matchAll(KEY)].map(k => k[1]);
    const prop = keys[keys.length - 1] ?? '';
    for (const rule of RULES) {
      const use = rule.prop.test(prop) ? rule.banned[m[1]] : undefined;
      if (use) {
        found.push(`${prop}: theme.color.${m[1]} (use theme.color.${use})`);
      }
    }
  }
  return found;
}

test('the guard catches mixed roles (and leaves the right ones)', () => {
  expect(scan('    backgroundColor: theme.color.ink,')).toHaveLength(1);
  expect(scan('    borderColor: theme.color.pen,')).toHaveLength(1);
  expect(scan('    color: theme.color.card,')).toHaveLength(1);
  expect(scan('  x: { backgroundColor: on ? theme.color.ink : theme.color.card },')).toHaveLength(1);
  expect(scan('    backgroundColor: theme.color.inkFill,')).toHaveLength(0);
  expect(scan('    color: theme.color.ink,')).toHaveLength(0);
  expect(scan('        <Icon color={theme.color.ink} />')).toHaveLength(0);
  expect(scan('    backgroundColor: theme.color.card,')).toHaveLength(0);
});

test('app code keeps text, fill and edge colours apart', () => {
  const offenders = sourceFiles(path.join(ROOT, 'src')).flatMap(file =>
    fs
      .readFileSync(file, 'utf8')
      .split('\n')
      .flatMap((line, i) =>
        scan(line).map(
          what => `${path.relative(ROOT, file)}:${i + 1}  ${what}`,
        ),
      ),
  );
  expect(offenders).toEqual([]);
});
