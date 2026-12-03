/**
 * The rules a help file must follow (schema.ts), as functions that return
 * what is wrong (an empty list: fine). One place for them: the tests
 * (help.test.ts) and the per-exercise check (`npm run check:exercise`) run
 * the same rules, so a rule never passes in one and fails in the other.
 * Each issue names the question and the step (`t1/mt1.c_path`) so it can be
 * fixed where it is, without redoing the rest (docs/NEW_EXERCISE.md).
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { bannedIn } from '../../ai/prompt/lexicon';
import { credit } from '../../ai/session/state';
import { resolveSpec } from '../../components/registry';
import {
  act,
  questionCtx,
  startQuestion,
  type QuestionCtx,
} from '../../hybrid/conductor/conductor';
import { isTouring } from '../../hybrid/tour/tour';
import { parseLatexSubset } from '../../lesson/math/latexSubset';
import { evalChain } from '../../method/lineChain';
import { latexToPlain } from '../../tutor/verify';
import { parseRat, sameRat } from '../../engine/rationalFormat';
import { evaluateReal } from '../../engine/expression/evaluate';
import { parseExpression } from '../../engine/expression/parse';
import type { Fraction } from '../../engine/rational';
import { stepKey, type LoadedExercise, type ResolvedAnswer } from '../loader';
import { findRunIssues } from '../../lesson/rich/runs';
import type { Rich } from '../schema';
import {
  QUESTIONS_PER_STEP,
  type HelpFile,
  type HelpQuestion,
  type Kinds,
  type Ladder,
} from './schema';

/** What the checks read: the exercise as loaded, its JSON, its help file. */
export interface HelpInput {
  loaded: LoadedExercise;
  raw: unknown;
  help: HelpFile;
}

/** The kinds of step that need the three levels. */
const HELPED = new Set(['lines', 'cards', 'proof']);

export function questionsOf(raw: unknown): string[] {
  const parts = (raw as { parts?: { id: string }[] } | undefined)?.parts;
  return (parts ?? []).map(p => p.id);
}

const ctxOf = (input: HelpInput, questionId: string): QuestionCtx =>
  questionCtx(input.loaded, input.raw as never, questionId);

/** The steps of a question that need a ladder, in his route's order. */
export function helpedFrames(ctx: QuestionCtx): string[] {
  return startQuestion(ctx).route.filter(id =>
    HELPED.has(ctx.frames.get(id)?.frame.type ?? ''),
  );
}

const richTexts = (r: Rich): string[] => [
  ...(r.ar ?? []).map(run => ('ar' in run ? run.ar : run.fr)),
  ...(r.fr !== undefined ? [r.fr] : []),
];

/** The texts of the four kind pieces (D125), when the step has them. */
function kindRich(k: Kinds | undefined): Rich[] {
  if (!k) {
    return [];
  }
  const { idea, example } = k;
  return [
    ...idea.picture.say,
    ...(idea.picture.legend ?? []).map(x => x.text),
    ...idea.example.lines.flatMap(x => (x.say ? [x.say] : [])),
    ...(idea.example.after ? [idea.example.after] : []),
    ...example.picture.say,
    ...(example.picture.legend ?? []).map(x => x.text),
    ...example.rule.lines.flatMap(x => (x.say ? [x.say] : [])),
    ...(example.rule.note ? [example.rule.note] : []),
  ];
}

/** The number and rule lines of the kind pieces. */
const kindLines = (k: Kinds | undefined) =>
  k ? [...k.idea.example.lines, ...k.example.rule.lines] : [];

function ladderTexts(l: Ladder): string[] {
  const rich: Rich[] = [
    ...kindRich(l.kinds),
    ...l.idea.text,
    ...(l.idea.legend ?? []).map(x => x.text),
    ...l.example.story,
    ...(l.example.legend ?? []).map(x => x.text),
    ...l.example.lines.flatMap(x => (x.say ? [x.say] : [])),
    l.example.rule,
    l.example.bridge,
    ...l.method.text,
  ];
  return rich.flatMap(richTexts);
}

/**
 * The numeric sides of a LaTeX line, side by side (a side with letters,
 * p(A \cap F), is skipped; its numbers are still checked on the others).
 * A line with \neq says two things differ: it is not an equality.
 */
export function numericSides(latex: string): Fraction[] | null {
  if (/\\neq|≠/.test(latex)) {
    return null;
  }
  return latex.split('=').flatMap(side => {
    const plain = latexToPlain(side);
    if (plain === null) {
      return [];
    }
    const r = evalChain(plain.replace(/×/g, '*').replace(/÷/g, '/'));
    return r.kind === 'bare' || r.kind === 'unfinished' ? [r.value] : [];
  });
}

/**
 * Words the owner refused that the shared lexicon does not list yet (its
 * lint also reads older content that uses some of them): refused here as
 * whole words, in the help only.
 */
export const MORE_BANNED = [
  'بس',
  'لكن',
  'هل',
  'مزيان',
  'دوك',
  'هاذا',
  'الاتنين',
  'علمًا',
  'علما',
];
/** Arabic letters and their marks (a shadda: «بسّط» is not «بس»). */
const AR_LETTER = 'ء-ي\\u064B-\\u0652';
export const moreBannedIn = (text: string): string[] =>
  MORE_BANNED.filter(w =>
    new RegExp(`(^|[^${AR_LETTER}])(?:و|ف)?${w}(?![${AR_LETTER}])`).test(text),
  );

const fillLine = (template: string, answer: readonly string[]): string => {
  let i = 0;
  return template.replace(/\{\}/g, () => answer[i++] ?? '');
};

/** The question with the trip passed and every step before `frameId` his. */
function stateAt(ctx: QuestionCtx, frameId: string) {
  let s = startQuestion(ctx);
  if (isTouring(ctx, s)) {
    s = act(ctx, s, { kind: 'continue' }).state;
  }
  const at = s.route.indexOf(frameId);
  for (const id of s.route.slice(0, at)) {
    const f = ctx.frames.get(id)?.frame;
    if (f?.type !== 'lines') {
      continue;
    }
    const answer = ctx.loaded.answers.get(stepKey.main(ctx.questionId, id)) as
      | ResolvedAnswer
      | undefined;
    if (answer?.kind !== 'method' || answer.frame !== 'lines') {
      continue;
    }
    for (const n of answer.graph.nodes) {
      if (n.planCard === f.key) {
        credit(s.session, 'main', n.id);
      }
    }
  }
  s.at = at;
  return s;
}

const ladders = (input: HelpInput) =>
  Object.entries(input.help.ladders).flatMap(([q, byFrame]) =>
    Object.entries(byFrame).map(([id, l]) => ({ q, id, l })),
  );

/** Every line, card and proof step has its ladder; a line step's has a line to fill, the others none. */
export function missingLadders(input: HelpInput): string[] {
  const out: string[] = [];
  for (const q of questionsOf(input.raw)) {
    const ctx = ctxOf(input, q);
    for (const id of helpedFrames(ctx)) {
      const l = input.help.ladders[q]?.[id];
      if (!l) {
        out.push(`${q}/${id}: no ladder yet`);
        continue;
      }
      const lines = ctx.frames.get(id)?.frame.type === 'lines';
      if (lines !== (l.method.fill !== undefined)) {
        out.push(
          lines
            ? `${q}/${id}: a line step needs method.fill`
            : `${q}/${id}: a card step has no method.fill`,
        );
      }
    }
  }
  return out;
}

/** No ladder for a step the exercise does not have (a renamed step, a typo). */
export function extraLadders(input: HelpInput): string[] {
  const questions = questionsOf(input.raw);
  return ladders(input)
    .filter(({ q, id }) =>
      questions.includes(q)
        ? !helpedFrames(ctxOf(input, q)).includes(id)
        : true,
    )
    .map(({ q, id }) => `${q}/${id}: no such step`);
}

/** The help gives, never asks («؟» "?"), in allowed words. */
export function textIssues(input: HelpInput): string[] {
  const out: string[] = [];
  const texts = [
    ...ladders(input).flatMap(({ q, id, l }) =>
      ladderTexts(l).map(t => ({ where: `${q}/${id}`, t })),
    ),
    ...input.help.glossary.flatMap(e =>
      [...e.meaning, ...(e.use ?? [])]
        .flatMap(richTexts)
        .map(t => ({ where: `glossary ${e.id}`, t })),
    ),
  ];
  for (const { where, t } of texts) {
    if (/[?؟]/.test(t)) {
      out.push(`${where}: asks a question: ${t}`);
    }
    for (const b of bannedIn(t)) {
      out.push(`${where}: banned «${b.phrase}» (say «${b.use}»): ${t}`);
    }
    for (const w of moreBannedIn(t)) {
      out.push(`${where}: banned «${w}»: ${t}`);
    }
  }
  return out;
}

const APPROX = /\\approx|≈/;

/**
 * The real value of a LaTeX expression with numbers only (ln, exp, sqrt
 * and e allowed): \ln 0{,}001 -> -6.907... ; null when it has a letter
 * the engine cannot compute.
 */
export function latexToReal(latex: string): number | null {
  let s = latex
    .replace(/\\left|\\right/g, '')
    .replace(/\\[,;!: ]/g, '')
    .replace(/\{,\}/g, '.')
    .replace(/−/g, '-')
    .replace(/\\times|\\cdot/g, '*')
    .replace(/\\ln/g, 'ln')
    .replace(/\\exp/g, 'exp')
    .replace(/\\sqrt/g, 'sqrt')
    .replace(/\\mathrm\{e\}/g, 'e');
  for (let i = 0; i < 8 && /\\[dt]?frac/.test(s); i += 1) {
    s = s.replace(
      /\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g,
      (_m, a: string, b: string) => `((${a})/(${b}))`,
    );
  }
  s = s
    .replace(/[{}]/g, m => (m === '{' ? '(' : ')'))
    .replace(/,/g, '.')
    .replace(/(ln|exp|sqrt)\s*(\d+(?:\.\d+)?)/g, '$1($2)')
    .trim();
  if (s === '' || /\\/.test(s)) {
    return null;
  }
  const r = parseExpression(s, { variables: [] });
  if (!r.ok) {
    return null;
  }
  const v = evaluateReal(r.ast);
  return Number.isFinite(v) ? v : null;
}

/**
 * A «≈» line is right to the decimals it shows: its first side, computed by
 * the engine, rounds to its last side (\\ln 0{,}1 \\approx -2{,}30;
 * \\frac{1}{1{,}02} \\approx 1 - 0{,}02 = 0{,}98). null when right. A line
 * it cannot check (an approximation with letters, k(x) ≈ 3 + x, or a
 * value the engine cannot name, g(7{,}01)) passes, unless `strict`: the
 * number lines of the kind pieces (D125) must be ones the engine checks.
 */
export function approxIssue(latex: string, strict = false): string | null {
  const parts = latex.split(APPROX);
  const first = (parts[0] ?? '').split('=').pop() ?? '';
  const last = ((parts[parts.length - 1] ?? '').split('=').pop() ?? '')
    .replace(/\{,\}/g, '.')
    .replace(/,/g, '.')
    .replace(/−/g, '-')
    .replace(/\s/g, '');
  if (!/^-?\d+(\.\d+)?$/.test(last)) {
    return strict
      ? `the value after ≈ is not a decimal number: ${latex}`
      : null;
  }
  const value = latexToReal(first);
  if (value === null) {
    return strict
      ? `the engine cannot compute the side before ≈: ${latex}`
      : null;
  }
  const decimals = last.split('.')[1]?.length ?? 0;
  const tolerance = 0.5 * 10 ** -decimals + 1e-9;
  return Math.abs(value - Number(last)) <= tolerance
    ? null
    : `false line (${value.toFixed(decimals + 2)}): ${latex}`;
}

/** Every numeric line of a small example and of the kind pieces is true. */
export function exampleSumIssues(input: HelpInput): string[] {
  const out: string[] = [];
  for (const { q, id, l } of ladders(input)) {
    const strict = new Set(kindLines(l.kinds));
    for (const line of [...l.example.lines, ...strict]) {
      if (APPROX.test(line.math)) {
        const issue = approxIssue(line.math, strict.has(line));
        if (issue) {
          out.push(`${q}/${id}: ${issue}`);
        }
        continue;
      }
      const sides = numericSides(line.math);
      if (sides && sides.some(v => !sameRat(v, sides[0]!))) {
        out.push(`${q}/${id}: false line: ${line.math}`);
      }
    }
  }
  return out;
}

/**
 * The exercises built before D125, whose steps get their four kind pieces
 * one exercise at a time (docs/HELP_KINDS_PLAN.md, stages 4 and 5). Remove
 * an id once its check is green; any other exercise needs them on every step.
 */
export const KINDS_PENDING: ReadonlySet<string> = new Set<string>([
  '3s-se-asymptotes-ex1',
  '3s-se-asymptotes-ex2',
  '3s-se-continuite-ex1',
  '3s-se-denombrement-ex1',
  '3s-se-denombrement-ex2',
  '3s-se-etude-fonctions-ex1',
  '3s-se-fonction-derivee-ex1',
  '3s-se-fonctions-trigo-ex1',
  '3s-se-generalites-ex1',
  '3s-se-limites-continuite-ex1',
  '3s-se-nombre-derive-ex1',
  '3s-se-nombre-derive-ex2',
  '3s-se-probabilites-ex1',
  '3s-se-probabilites-ex2',
  '4s-m-exp-ex1',
  'bac2022c-ex2',
  'bac2022c-ex4',
  'bac2022c-sc-ex2',
  'bac2022p-sc-ex2',
]);

/** Levels 1 and 2 come in three kinds (D125): every step has the four kind pieces. */
export function kindIssues(input: HelpInput): string[] {
  if (KINDS_PENDING.has(input.help.exerciseId)) {
    return [];
  }
  return ladders(input)
    .filter(({ l }) => l.kinds === undefined)
    .map(
      ({ q, id }) =>
        `${q}/${id}: no kinds (Dessin and Exemple for level 1, Dessin and Règle for level 2)`,
    );
}

/** No small example gives a value of the similar questions after the steps. */
export function similarLeaks(input: HelpInput): string[] {
  const out: string[] = [];
  // Small numbers and a half come up everywhere: they give nothing away.
  const trivial = (v: Fraction) =>
    (v[1] === 1 && Math.abs(v[0]) <= 10) || sameRat(v, [1, 2]);
  const questions = questionsOf(input.raw);
  for (const q of Object.keys(input.help.ladders)) {
    if (!questions.includes(q)) {
      continue;
    }
    const ctx = ctxOf(input, q);
    const similar = startQuestion(ctx).route.flatMap(id => {
      const answer = ctx.loaded.answers.get(stepKey.main(q, id)) as
        | ResolvedAnswer
        | undefined;
      return answer?.kind === 'method' && answer.frame === 'similar'
        ? answer.graph.nodes.map(n => n.value)
        : [];
    });
    for (const [id, l] of Object.entries(input.help.ladders[q] ?? {})) {
      for (const line of l.example.lines) {
        for (const v of numericSides(line.math) ?? []) {
          if (!trivial(v) && similar.some(x => sameRat(x, v))) {
            out.push(
              `${q}/${id}: gives a similar question's value: ${line.math}`,
            );
          }
        }
      }
    }
  }
  return out;
}

/** Each line to fill, filled with its answer, earns credit on its step. */
export function fillIssues(input: HelpInput): string[] {
  const out: string[] = [];
  const questions = questionsOf(input.raw);
  for (const { q, id, l } of ladders(input)) {
    const fill = l.method.fill;
    if (!fill || !questions.includes(q)) {
      continue;
    }
    const ctx = ctxOf(input, q);
    if (!ctx.frames.has(id)) {
      continue;
    }
    const slots = fill.template.match(/\{\}/g)?.length ?? 0;
    if (slots !== fill.answer.length) {
      out.push(`${q}/${id}: ${slots} slots, ${fill.answer.length} answers`);
      continue;
    }
    // Every value but the result is on a chip (the result may be typed).
    const offChip = fill.answer
      .slice(0, -1)
      .filter(v => !fill.chips.includes(v));
    if (offChip.length > 0) {
      out.push(`${q}/${id}: not on a chip: ${offChip.join(', ')}`);
    }
    const s = stateAt(ctx, id);
    const before = (s.session.credited.main ?? []).length;
    const a: StudentAct = {
      kind: 'line',
      raw: fillLine(fill.template, fill.answer),
    };
    const r = act(ctx, s, a);
    const after = (r.state.session.credited.main ?? []).length;
    // A step written in several lines (a letter, x or n): a right step on the way counts.
    const verdict = r.state.session.lines.at(-1)?.match?.verdict;
    // A line the board cannot read is refused, whatever the recorder says.
    if (
      r.out.reason === 'unreadable' ||
      (!r.out.advanced &&
        after <= before &&
        verdict !== 'support' &&
        verdict !== 'credit')
    ) {
      out.push(
        `${q}/${id}: the filled line ${a.raw} is not accepted (${r.out.reason})`,
      );
    }
  }
  return out;
}

const mathOf = (r: Rich | undefined): string[] =>
  r?.math !== undefined ? [r.math] : [];

/** Every formula of a ladder (its three levels). */
function ladderMath(l: Ladder): string[] {
  return [
    ...l.idea.text.flatMap(mathOf),
    ...(l.idea.legend ?? []).map(x => x.math),
    ...l.example.story.flatMap(mathOf),
    ...(l.example.legend ?? []).map(x => x.math),
    ...mathOf(l.example.rule),
    ...mathOf(l.example.bridge),
    ...l.example.lines.flatMap(x => [x.math, ...mathOf(x.say)]),
    ...l.method.text.flatMap(mathOf),
    ...kindRich(l.kinds).flatMap(mathOf),
    ...(l.kinds
      ? [l.kinds.idea.picture, l.kinds.example.picture].flatMap(p =>
          (p.legend ?? []).map(x => x.math),
        )
      : []),
    ...kindLines(l.kinds).map(x => x.math),
    ...(l.method.formula !== undefined ? [l.method.formula] : []),
    ...(l.method.fill?.lead !== undefined ? [l.method.fill.lead] : []),
  ];
}

/** Every formula of the help is one the math renderer draws. */
export function renderIssues(input: HelpInput): string[] {
  const all = [
    ...ladders(input).flatMap(({ q, id, l }) =>
      ladderMath(l).map(m => ({ where: `${q}/${id}`, m })),
    ),
    ...input.help.glossary.flatMap(e =>
      [...e.meaning, ...(e.use ?? [])]
        .flatMap(mathOf)
        .map(m => ({ where: `glossary ${e.id}`, m })),
    ),
  ];
  return all.flatMap(({ where, m }) => {
    try {
      parseLatexSubset(m);
      return [];
    } catch {
      return [`${where}: the renderer cannot draw ${m}`];
    }
  });
}

/**
 * A card step's levels never copy its right card's words (the card's
 * formula may show: it names what he reasons on, the words are the claim).
 */
export function giveawayIssues(input: HelpInput): string[] {
  const out: string[] = [];
  const squash = (s: string) => s.replace(/[\s.,:،]/g, '');
  const questions = questionsOf(input.raw);
  for (const { q, id, l } of ladders(input)) {
    if (!questions.includes(q)) {
      continue;
    }
    const f = ctxOf(input, q).frames.get(id)?.frame;
    if (f?.type !== 'cards') {
      continue;
    }
    const right = f.cards.find(c => c.truth === 'true');
    const card = right ? squash(richTexts(right.text).join('')) : '';
    if (card !== '' && ladderTexts(l).some(t => squash(t).includes(card))) {
      out.push(`${q}/${id}: a level copies the right card`);
    }
    // A prepared question or answer never names the right card either (D111).
    if (
      card !== '' &&
      (l.questions ?? [])
        .flatMap(questionTexts)
        .some(t => squash(t).includes(card))
    ) {
      out.push(`${q}/${id}: a prepared question copies the right card`);
    }
  }
  return out;
}

/** Every example figure is a picture the component registry draws. */
export function figureIssues(input: HelpInput): string[] {
  return ladders(input).flatMap(({ q, id, l }) => {
    const figures = [
      { where: 'example', fig: l.example.figure },
      { where: 'level 1 Dessin', fig: l.kinds?.idea.picture.figure },
      { where: 'level 2 Dessin', fig: l.kinds?.example.picture.figure },
    ];
    return figures.flatMap(({ where, fig }) => {
      const r = fig ? resolveSpec(fig) : null;
      return r && !r.ok
        ? [`${q}/${id}: ${where} figure refused: ${r.detail.slice(0, 160)}`]
        : [];
    });
  });
}

/** A glossary of at least three entries, ids unique. */
export function glossaryIssues(input: HelpInput): string[] {
  const ids = input.help.glossary.map(e => e.id);
  const out: string[] = [];
  if (ids.length < 3) {
    out.push(`glossary: ${ids.length} entries, at least 3 needed`);
  }
  const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dup.length > 0) {
    out.push(`glossary: repeated ids ${[...new Set(dup)].join(', ')}`);
  }
  return out;
}

/**
 * Exercises allowed to miss some of their three prepared questions (D111).
 * Empty since 2026-11-23: all nine exercises have them. Every exercise, the
 * new ones included, needs them on every step; list one here only while its
 * questions are being written.
 */
export const QUESTIONS_PENDING: ReadonlySet<string> = new Set<string>();

/** Every text of a prepared question and its answer. */
function questionTexts(x: HelpQuestion): string[] {
  return [
    ...richTexts(x.ask),
    ...x.answer.text.flatMap(richTexts),
    ...(x.answer.lines ?? []).flatMap(l => (l.say ? richTexts(l.say) : [])),
    ...(x.answer.after ? richTexts(x.answer.after) : []),
  ];
}

/** The Arabic runs of a prepared question and its answer (the RTL rules). */
function questionRuns(x: HelpQuestion) {
  return [
    x.ask,
    ...x.answer.text,
    ...(x.answer.lines ?? []).flatMap(l => (l.say ? [l.say] : [])),
    ...(x.answer.after ? [x.answer.after] : []),
  ].flatMap(r => (r.ar ? [r.ar] : []));
}

/** Every formula of a prepared answer. */
function answerMath(x: HelpQuestion): string[] {
  return [
    ...mathOf(x.ask),
    ...x.answer.text.flatMap(mathOf),
    ...(x.answer.lines ?? []).flatMap(l => [l.math, ...mathOf(l.say)]),
    ...mathOf(x.answer.after),
  ];
}

/** The values a prepared answer must never give: the question's own and its similar questions', not the printed ones. */
function hiddenValues(input: HelpInput, q: string): Fraction[] {
  const ctx = ctxOf(input, q);
  const given = ctx.pack.given.flatMap(g => {
    const v = parseRat(g);
    return v ? [v] : [];
  });
  const values = startQuestion(ctx).route.flatMap(id => {
    const answer = ctx.loaded.answers.get(stepKey.main(q, id)) as
      | ResolvedAnswer
      | undefined;
    return answer?.kind === 'method' && 'graph' in answer
      ? answer.graph.nodes.map(n => n.value)
      : [];
  });
  return values.filter(v => !given.some(g => sameRat(g, v)));
}

/**
 * «Des questions ?» (D111): three prepared questions on every step (unless
 * the exercise is still pending); unique ids; a question is one sentence
 * ending with «؟»; an answer gives and never asks; Tunisian words; no
 * letter, digit or symbol inside Arabic; every formula drawn; every
 * numeric "=" true; no value of the question nor of its similar questions
 * (small numbers and a half give nothing away); a named mistake exists.
 */
export function questionIssues(input: HelpInput): string[] {
  const out: string[] = [];
  const pending = QUESTIONS_PENDING.has(input.help.exerciseId);
  const questions = questionsOf(input.raw);
  const trivial = (v: Fraction) =>
    (v[1] === 1 && Math.abs(v[0]) <= 10) || sameRat(v, [1, 2]);
  const hidden = new Map<string, Fraction[]>();
  for (const { q, id, l } of ladders(input)) {
    const where = `${q}/${id}`;
    const qs = l.questions;
    if (!qs) {
      if (!pending) {
        out.push(
          `${where}: no prepared questions (${QUESTIONS_PER_STEP} needed, D111)`,
        );
      }
      continue;
    }
    const ids = qs.map(x => x.id);
    if (new Set(ids).size !== ids.length) {
      out.push(`${where}: question ids repeat`);
    }
    if (!hidden.has(q) && questions.includes(q)) {
      hidden.set(q, hiddenValues(input, q));
    }
    for (const x of qs) {
      const at = `${where} ${x.id}`;
      const ask = richTexts(x.ask).join(' ').trim();
      if (!/[؟?]$/.test(ask)) {
        out.push(`${at}: the question does not end with «؟»: ${ask}`);
      }
      const answerTexts = [
        ...x.answer.text.flatMap(richTexts),
        ...(x.answer.lines ?? []).flatMap(l2 =>
          l2.say ? richTexts(l2.say) : [],
        ),
        ...(x.answer.after ? richTexts(x.answer.after) : []),
      ];
      for (const t of answerTexts) {
        if (/[?؟]/.test(t)) {
          out.push(`${at}: the answer asks a question: ${t}`);
        }
      }
      for (const t of questionTexts(x)) {
        for (const b of bannedIn(t)) {
          out.push(`${at}: banned «${b.phrase}» (say «${b.use}»): ${t}`);
        }
        for (const w of moreBannedIn(t)) {
          out.push(`${at}: banned «${w}»: ${t}`);
        }
      }
      for (const runs of questionRuns(x)) {
        for (const issue of findRunIssues(runs)) {
          out.push(
            `${at}: ${issue.problem} in «${JSON.stringify(runs[issue.index])}»`,
          );
        }
      }
      for (const m of answerMath(x)) {
        try {
          parseLatexSubset(m);
        } catch {
          out.push(`${at}: the renderer cannot draw ${m}`);
        }
        const sides = numericSides(m);
        if (sides && sides.some(v => !sameRat(v, sides[0]!))) {
          out.push(`${at}: false line: ${m}`);
        }
        for (const v of sides ?? []) {
          if (!trivial(v) && (hidden.get(q) ?? []).some(h => sameRat(h, v))) {
            out.push(`${at}: gives a value of the question: ${m}`);
          }
        }
      }
      if (
        x.misconception !== undefined &&
        !input.loaded.misconceptions.has(x.misconception)
      ) {
        out.push(`${at}: unknown misconception ${x.misconception}`);
      }
    }
  }
  return out;
}

/** Every rule, in the order an author meets them (coverage first). */
export const HELP_CHECKS: readonly {
  id: string;
  title: string;
  run: (input: HelpInput) => string[];
}[] = [
  {
    id: 'ladders',
    title: 'every line and card step has its 3 levels',
    run: missingLadders,
  },
  {
    id: 'kinds',
    title: 'levels 1 and 2 come in three kinds: Dessin, Exemple, Règle (D125)',
    run: kindIssues,
  },
  {
    id: 'extra',
    title: 'no ladder for a step that does not exist',
    run: extraLadders,
  },
  {
    id: 'texts',
    title: 'the help gives, never asks, in allowed words',
    run: textIssues,
  },
  {
    id: 'render',
    title: 'every formula is drawn by the math renderer',
    run: renderIssues,
  },
  {
    id: 'giveaway',
    title: "no level copies a card step's right card",
    run: giveawayIssues,
  },
  {
    id: 'sums',
    title: "the small examples' numeric lines are true",
    run: exampleSumIssues,
  },
  {
    id: 'similar',
    title: "no example gives a similar question's value",
    run: similarLeaks,
  },
  {
    id: 'fills',
    title: 'each line to fill earns credit on its step',
    run: fillIssues,
  },
  {
    id: 'figures',
    title: 'every example figure is drawable',
    run: figureIssues,
  },
  {
    id: 'glossary',
    title: 'a glossary of 3+ entries, unique ids',
    run: glossaryIssues,
  },
  {
    id: 'questions',
    title: 'every step has its 3 prepared questions (D111), well written',
    run: questionIssues,
  },
];
