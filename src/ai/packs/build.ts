/**
 * The exercise pack: what the tutor knows about an exercise, as one
 * deterministic text (the second cached system block, shared by every
 * question of the exercise) plus the runtime objects the engine checks
 * against (each question's solution graph and slips, the plan cards, the
 * word that says whether order matters, the given numbers).
 * Every value in the text is computed by the engine (loader + templates).
 */
import type { Experiment } from '../../engine/calls';
import { frac } from '../../engine/rational';
import type { LoadedExercise } from '../../content/loader';
import { partIntro } from '../../content/paper';
import type { Rich } from '../../content/schema';
import type { ReadEffect } from '../../method/frame';
import type { Graph, GraphNode } from '../../method/graph';
import { plain, type GraphRuntime } from '../checks/lines';
import { TUTOR_NOTES, type QuestionNotes } from './notes';

/** Plain text of authored rich text (model-facing only). */
export function richText(r: Rich | undefined): string {
  if (!r) {
    return '';
  }
  const parts: string[] = [];
  if (r.ar) {
    parts.push(r.ar.map(run => ('ar' in run ? run.ar : run.fr)).join(''));
  }
  if (r.fr) {
    parts.push(r.fr);
  }
  if (r.math) {
    parts.push(`$${r.math}$`);
  }
  return parts.join(' ');
}

export interface PlanCard {
  id: string;
  needs: string[];
  key: string;
  text: string;
  now: string;
  why: string;
  next: string;
}

/** The kind of a question that is not an urn (the main graph's `domain`). */
export type QuestionDomain = NonNullable<Graph['domain']>;

export interface QuestionPack {
  questionId: string;
  label: string;
  wording: string;
  /**
   * The opening of the question's part, printed above it (« Le joueur joue
   * trois parties… »): what the wording means. Absent when the part has none.
   */
  intro?: string;
  main: GraphRuntime | null;
  /**
   * The main graph's domain; null (or absent, in a pack built by hand) for an
   * urn question. The AI layer switches on it: the move prompt, the tools,
   * the pack text and the reading of fractions in what the student is shown.
   */
  domain?: QuestionDomain | null;
  plan: PlanCard[];
  read: { token: string; effect: ReadEffect }[];
  /** Recipe cards: the clean recipe in order, and every card's kind. */
  recipe: { clean: string[]; kinds: Record<string, string> } | null;
  notes: QuestionNotes | null;
  /**
   * Numbers of the statement, the part's opening and the question wording ("4", "0.5", "1/2");
   * on a tree question also the fractions its figure gives ("5/12").
   */
  given: string[];
}

export interface ExercisePack {
  exerciseId: string;
  text: string;
  experiment: Experiment | null;
  questions: ReadonlyMap<string, QuestionPack>;
}

/** What each urn-template node counts (model-facing). */
const NODE_MEANING: Readonly<Record<string, string>> = {
  ord: 'ordered draws of the k balls (n*(n-1)*... with k factors)',
  orderings: 'orderings of k balls (k!)',
  total: 'all draws of k balls together (ordered draws / orderings)',
  fav_red: 'ways to choose the red part',
  fav_black: 'ways to choose the black part',
  none: 'draws with no red ball',
  fav: 'favourable draws (the parts multiplied)',
  result: 'the probability: favourable / total',
  seq: 'probability of one sequence of successes and failures',
  count: 'number of sequences with exactly k successes (C(n,k))',
  mean1: 'mean of one trial',
  meann: 'mean of n trials',
  var1: 'variance of one trial',
  varn: 'variance of n trials',
  // The two-event tree (src/method/templatesTree.ts).
  a_and_f: 'the path through A to F: p(A ∩ F), its two branches multiplied',
  na_and_f: 'the path through not A to F: p(Ā ∩ F)',
  not_a: 'the first-level branch to not A: p(Ā)',
  f_given_na: 'the branch to F after not A: p(F/Ā), F knowing not A',
  nf_given_a: 'the branch to not F after A (not F knowing A)',
  nf_given_na: 'the branch to not F after not A (not F knowing not A)',
  not_f: 'all of not F, by both paths',
  a_and_nf: 'the path through A to not F',
  na_and_nf: 'the path through not A to not F',
  na_given_nf:
    'not A knowing not F: the tree read backwards (a path over a total)',
};

const NUMBER = /\d+(?:[.,]\d+)?(?:\s*\/\s*\d+)?/g;
const WORD_NUMBERS: Readonly<Record<string, string>> = {
  deux: '2',
  trois: '3',
  quatre: '4',
  cinq: '5',
  six: '6',
  sept: '7',
  huit: '8',
  neuf: '9',
  dix: '10',
};

/**
 * A LaTeX decimal comma (`18{,}95`, `0{.}5`) as a plain one: a decimal of a
 * formula is one number, never 18 and 95 (the tiles of 3s-se-asymptotes-ex2
 * 5.a, 2026-11-29).
 */
const latexDecimals = (text: string): string =>
  text.replace(/(\d)\{([.,])\}(?=\d)/g, '$1$2');

function numbersIn(raw: string): string[] {
  const text = latexDecimals(raw);
  const out = (text.match(NUMBER) ?? []).map(n =>
    n.replace(/\s+/g, '').replace(',', '.'),
  );
  for (const [word, digit] of Object.entries(WORD_NUMBERS)) {
    if (new RegExp(`\\b${word}\\b`, 'i').test(text)) {
      out.push(digit);
    }
  }
  // 0.5 is also shown as 1/2.
  if (out.includes('0.5')) {
    out.push('1/2');
  }
  return out;
}

/**
 * Numbers of a tree statement: a fraction (`\frac{5}{12}`, `\dfrac{5}{12}`,
 * `5/12`) is ONE number, in lowest terms as the engine writes it. Its
 * numerator and denominator are never numbers of their own: a given is a
 * tile he may tap and a number a reply may show, and 5 or 12 alone is
 * neither. Number words are left out for the same reason (« deux évènements »
 * is not a 2 to compute with).
 */
function treeNumbersIn(raw: string): string[] {
  const text = latexDecimals(raw);
  const out: string[] = [];
  const whole = (a: string, b: string): string => {
    if (Number(b) !== 0) {
      out.push(plain(frac(Number(a), Number(b))));
    }
    return ' ';
  };
  const rest = text
    .replace(
      /\\[dt]?frac\s*\{\s*(\d+)\s*\}\s*\{\s*(\d+)\s*\}/g,
      (_m, a: string, b: string) => whole(a, b),
    )
    .replace(/(\d+)\s*\/\s*(\d+)/g, (_m, a: string, b: string) => whole(a, b));
  return [
    ...out,
    ...(rest.match(/\d+(?:[.,]\d+)?/g) ?? []).map(n => n.replace(',', '.')),
  ];
}

/**
 * The given numbers of a question. An urn question: the numbers written in
 * the statement and the wording. A tree question: first the fractions its
 * graph says the statement gives (two of the three are printed only on the
 * figure), then the statement's numbers, each fraction whole.
 */
export function givenNumbers(
  main: GraphRuntime | null,
  texts: readonly string[],
): string[] {
  if (main?.graph.domain !== 'tree') {
    return texts.flatMap(numbersIn);
  }
  return [
    ...(main.graph.givens ?? []).map(plain),
    ...texts.flatMap(treeNumbersIn),
  ];
}

/**
 * What each node of the numbered-ball templates counts (model-facing;
 * src/method/templatesLaw.ts): balls carry numbers, not colours.
 */
export const NUM_NODE_MEANING: Readonly<Record<string, string>> = {
  ord: 'ordered draws of the k balls (n*(n-1)*... with k factors)',
  orderings: 'orderings of k balls (k!)',
  total: 'all draws of k balls together, card(Ω)',
  fav: 'favourable draws of the event',
  none: 'draws of the opposite event (no ball carries the number)',
  p_none: 'probability of the opposite event: its draws / all draws',
  result: 'the probability asked',
  sum: 'the probabilities of the law added: 1',
  mean: 'E(X): each value times its probability, added',
  square: 'E(X²): each value squared times its probability, added',
  var: 'V(X) = E(X²) − E(X)²',
};

/**
 * A counting question's nodes (« combien de bureaux », graph.countingKeys):
 * numbers of ways, never a probability or draws of balls.
 */
export const COUNT_NODE_MEANING: Readonly<Record<string, string>> = {
  result: 'the number the question asks',
  fav: 'the number the question asks',
  total: 'all the possible choices, with no condition',
  none: 'the choices of the opposite case (not even one of the kind asked)',
  fav_red: 'the ways to choose the members of the first kind (value 1)',
  fav_black: 'the ways to choose the members of the second kind (value 0)',
  first: 'the choices of the places that have a condition, multiplied',
  rest: 'the choices of the places that are left',
  both: 'the choices that hold all the named members together',
  choose: 'the ways to choose who takes the first option',
  fill: 'the ways for the others to fill their places',
  positions: 'where the block can start',
  block_orders: 'the orders inside the block',
  others: 'the orders of the others',
  inside: 'the orders inside the block and of the others, multiplied',
  mult_a: 'the numbers of E that are multiples of the first number',
  mult_b: 'the numbers of E that are multiples of the second number',
  mult_both:
    'the numbers of E that are multiples of both (multiples of their lcm)',
  union:
    'the numbers of E that are multiples of one or the other (inclusion-exclusion)',
  neither:
    'the numbers of E that are multiples of neither (card E minus the union)',
  factorial: 'n!, the product of the whole numbers from 1 to n',
  arrangement: 'A(n, p), the ordered choices of p among n',
  combination: 'C(n, p), the groups of p among n (no order)',
  check: 'a check: the same number computed another way',
  simplify: 'the factorial quotient simplified, written in n',
  formula: 'the formula of C(n, k) written in n',
  left: "the first term of Pascal's rule, C(n-1, p-1)",
  right: "the second term of Pascal's rule, C(n-1, p)",
  pascal: "C(n, p) by Pascal's rule, the sum of the two terms",
  symmetric: 'C(n, p) read as C(n, n-p): choosing p is leaving n-p',
  expand: 'the power expanded with the binomial formula, written in x',
  coef: 'one coefficient of the binomial expansion, C(n, k) a^k b^(n-k), with its sign',
  power: 'the sum by the binomial formula, (1 + b)^n',
  term: 'one term b^k C(n, k) of the sum',
  terms: 'the sum computed term by term',
  parts: 'all the parts of the set, 2^n',
  exactly: 'the parts with exactly the asked number of elements, C(n, k)',
  fewer: 'the parts with fewer elements than asked (the empty part included)',
  at_least:
    'the parts with at least the asked number of elements (all minus the fewer)',
};

/**
 * A tree of two draws from an urn (src/method/templatesDrawTree.ts): every
 * node is a PROBABILITY read on the tree, never a count. R is a ball of value
 * 1, B a ball of value 0 (their colours are the exercise's). The 3ème writes
 * no conditional notation: a second-level branch is "the probability of R
 * when the first ball is R".
 */
export const DRAW_TREE_NODE_MEANING: Readonly<Record<string, string>> = {
  first_r:
    'first-level branch: the probability that the first ball is R (R balls / all balls)',
  first_b:
    'first-level branch: the probability that the first ball is B (B balls / all balls)',
  second_r:
    'second-level branch with replacement: the probability that the second ball is R, the same after R and after B (drawn on two branches)',
  second_b:
    'second-level branch with replacement: the probability that the second ball is B, the same after R and after B (drawn on two branches)',
  r_after_r:
    'second-level branch without replacement: the probability of R when the first ball is R (the urn has one R fewer)',
  b_after_r:
    'second-level branch without replacement: the probability of B when the first ball is R (the urn has one R fewer)',
  r_after_b:
    'second-level branch without replacement: the probability of R when the first ball is B (the urn has one B fewer)',
  b_after_b:
    'second-level branch without replacement: the probability of B when the first ball is B (the urn has one B fewer)',
  rr: 'the probability of the issue RR: its two branches multiplied',
  rb: 'the probability of the issue RB (R first, then B): its two branches multiplied',
  br: 'the probability of the issue BR (B first, then R): its two branches multiplied',
  bb: 'the probability of the issue BB: its two branches multiplied',
  check: 'the check: the four issues added give 1',
  same: 'the probability that both balls have the same colour: p(RR) + p(BB)',
  at_least_one:
    'the probability of at least one ball of the asked colour: 1 minus the issue with none',
  second:
    'the probability that the second ball has the asked colour: the two issues ending with it, added',
};

/** n independent games on a tree of n levels (src/method/templatesBinomial.ts `binomial_extreme`): probabilities. */
export const GAME_NODE_MEANING: Readonly<Record<string, string>> = {
  win: 'the probability of winning one game (carried from an earlier question)',
  lose: 'the probability of losing one game: 1 minus the probability of winning',
  branch:
    'the branch where every game is won: the probability of one win multiplied once per game',
  none: 'the branch where every game is lost: the probability of one loss multiplied once per game',
  result: 'at least one game won: 1 minus the branch where every game is lost',
};

/** The templates whose nodes have their own meanings (the move pack asks `nodeMeaning` for them). */
export const hasOwnMeanings = (g: Graph): boolean =>
  g.template === 'draw_tree' ||
  g.template === 'binomial_extreme' ||
  (g.template?.startsWith('num_') ?? false);

/** A node's meaning for the model: numbered balls and counting questions have their own table. */
export function nodeMeaning(g: Graph, n: GraphNode): string {
  if (g.template === 'draw_tree') {
    const m = DRAW_TREE_NODE_MEANING[n.id];
    if (m) {
      return m;
    }
  }
  if (g.template === 'binomial_extreme') {
    const m = GAME_NODE_MEANING[n.id];
    if (m) {
      return m;
    }
  }
  if (g.countingKeys) {
    const m = COUNT_NODE_MEANING[n.id];
    if (m) {
      return m;
    }
  }
  if (g.template?.startsWith('num_')) {
    const m = NUM_NODE_MEANING[n.id];
    if (m) {
      return m;
    }
    if (n.label?.startsWith('p(X')) {
      return `${n.label}: draws giving this value / all draws`;
    }
  }
  return NODE_MEANING[n.id] ?? `${n.role} (${n.unit})`;
}

/**
 * The urn line of a pack: red and black balls as before; with white balls,
 * every colour it holds (R, N, B); balls that carry numbers and no colour
 * are listed by their numbers.
 */
export function urnLine(e: Experiment, style: 'exercise' | 'question'): string {
  const numbered = e.urn.every(b => b.color === undefined);
  if (numbered) {
    const values = e.urn.map(b => b.value).join(', ');
    return style === 'exercise'
      ? `Urn: ${e.urn.length} balls carrying the numbers ${values} (no colours), ${e.k} drawn, draw: ${e.draw}. "main" lists and engine_call "exercise" use these balls.`
      : `Urn: ${e.urn.length} balls numbered ${values}, ${e.k} drawn, draw ${e.draw}.`;
  }
  const reds = e.urn.filter(b => b.color === 'red').length;
  const whites = e.urn.filter(b => b.color === 'white').length;
  if (whites > 0) {
    // White balls (letter B, «blanche»): every colour the urn holds, in this order.
    const colours = (
      [
        ['red', 'R'],
        ['black', 'N'],
        ['white', 'B'],
      ] as const
    ).flatMap(([colour, letter]) => {
      const n = e.urn.filter(b => b.color === colour).length;
      return n === 0 ? [] : [{ colour, letter, n }];
    });
    return style === 'exercise'
      ? `Urn: ${colours
          .map(c => `${c.n} ${c.colour} (${c.letter}1..${c.letter}${c.n})`)
          .join(', ')}, ${e.k} drawn, draw: ${
          e.draw
        }. "main" lists and engine_call "exercise" use these balls.`
      : `Urn: ${colours.map(c => `${c.n} ${c.colour}`).join(', ')}, ${
          e.k
        } drawn, draw ${e.draw}.`;
  }
  const blacks = e.urn.length - reds;
  return style === 'exercise'
    ? `Urn: ${reds} red (R1..R${reds}), ${blacks} black (N1..N${blacks}), ${e.k} drawn, draw: ${e.draw}. "main" lists and engine_call "exercise" use these balls.`
    : `Urn: ${reds} red, ${blacks} black, ${e.k} drawn, draw ${e.draw}.`;
}

/** A step written with a letter, for the model: where his lines start and end. */
export function exprNodeLine(n: GraphNode): string {
  if (n.relation) {
    return relationNodeLine(n);
  }
  if (n.limit) {
    return limitNodeLine(n);
  }
  if (n.system) {
    // Pack B2: what his lines show, never the solution.
    const sy = n.system;
    return `- ${n.id}: a linear system in ${sy.unknowns.join(', ')}: ${sy.equations.join(' ; ')}. One equation per line, each must follow from the system (the engine checks it exactly); ${
      sy.equivalentTo ? `finished when he reaches ${sy.equivalentTo.join(' ; ')}` : 'finished by the solution set S = {(…)}, S = ∅ or a family'
    }. Plan card: ${n.planCard}.`;
  }
  if (n.poly) {
    // Pack B2: what his lines show, never the values.
    const names = n.poly.quantities.filter(q => q.goal).map(q => q.labels.filter(l => l !== '*')[0] ?? 'a calculation').join(', ');
    return `- ${n.id}: named lines (${names} = …) with their calculation; a, b, c and Δ may be used in a side. The engine checks every side by value and names the known slips (Δ = b² + 4ac, Δ in place of √Δ, b in place of −b, 2 in place of 2a). Plan card: ${n.planCard}.`;
  }
  if (n.table) {
    // Pack B2: the table screen, never its cells.
    const m = n.table.board.model;
    return `- ${n.id}: a ${m.kind} table built row by row on TableBuilder (${n.table.board.typedX ? 'he types the values of x first, in order' : 'the row of x is printed'}; then ${m.kind === 'sign' ? `the rows ${m.rows.map(r => r.label).join(', ')}, + / − in each interval, 0 or ‖ under each value` : 'the arrows and the values'}). The engine checks each row. Plan card: ${n.planCard}.`;
  }
  if (n.complex) {
    // Pack J: what his lines show, never the answer.
    const c = n.complex;
    const form = c.form && c.form !== 'any' ? `, ending in ${c.form} form` : '';
    return `- ${n.id}: complex lines (i, |z|, conj, arg) from ${c.ref} as a chain of =${
      c.angle ? ' and ≡ … [2π], compared modulo 2π' : ''
    }${c.solutions ? ', ending on the solution set S = {…}' : form}. Plan card: ${n.planCard}. The engine checks every link.`;
  }
  if (n.vector) {
    // Pack V1: what his lines show, never the answer.
    const v = n.vector;
    return `- ${n.id}: vector lines (→ key, written vec(AB)) from ${v.ref} as a chain of =, each link checked on the figure in every position; ${
      v.basis ? `ending on a combination of ${v.basis.join(', ')}` : 'ending on its final form'
    }. Plan card: ${n.planCard}. The engine names →BA for →AB, Chasles turned round, the midpoint without its 2, Chasles with letters that do not meet.`;
  }
  if (n.trig) {
    // Pack F: what his lines show, never the answer.
    const t = n.trig;
    return t.kind === 'angle'
      ? `- ${n.id}: a measure of the angle ${t.target} with π, as a chain of = and ≡ … [2π]${
          t.principal ? ', ending on its principal measure (in ]−π, π])' : ''
        }. Plan card: ${n.planCard}. The engine checks every link.`
      : `- ${n.id}: the equation ${t.equation} solved as a chain of ⇔${
          t.on ? ', ending on its solutions in the interval of the question' : ', ending on its solution families x = … + 2kπ (or kπ)'
        }. Plan card: ${n.planCard}. The engine checks every statement's solution set.`;
  }
  const e = n.expr!;
  return `- ${n.id}: lines in ${e.variable}, from ${
    e.ref
  } (the question's quantity) to ${
    e.goals.length > 0
      ? e.goals.join(' or ')
      : e.finalWithout && e.finalWithout.length > 0
      ? `an equal formula with no ${e.finalWithout.join(' ')}`
      : 'any equal formula'
  }. Plan card: ${n.planCard}. Each line must equal the one before it.`;
}

/** An interval as the exam writes it (]0, +∞[). */
const intervalText = (I: {
  from: number;
  to: number;
  fromOpen: boolean;
  toOpen: boolean;
}): string => {
  const end = (v: number) =>
    v === Infinity ? '+∞' : v === -Infinity ? '−∞' : String(v);
  return `${I.fromOpen ? ']' : '['}${end(I.from)}, ${end(I.to)}${
    I.toOpen ? '[' : ']'
  }`;
};

/** A step written with relations, for the model: what his lines show (no value of the answer). */
function relationNodeLine(n: GraphNode): string {
  const r = n.relation!;
  const what =
    r.kind === 'claim'
      ? `a claim for every x of ${intervalText(r.on)}: ${r.lhs} ${r.rel} ${
          r.rhs
        }; a chain of sides from the left side to the right side, each link checked on the interval`
      : r.kind === 'equiv'
      ? `a chain of ⇔ on ${intervalText(r.on)} from ${r.start} to ${r.goals.join(
          ' or ',
        )}; each ⇔ must keep the same solutions`
      : r.kind === 'signs'
      ? `the sign of the function at the bounds of the encadrement, relations on numbers`
      : r.kind === 'numbers'
      ? `a claim between numbers (${r.claim}): chains of numbers joined by = < ≤ > ≥, each link checked`
      : r.kind === 'region'
      ? `a claim in ${r.pair.join(' and ')} with ${r.pair.join(' ≤ ')} both in ${intervalText(
          r.on,
        )}; each link of his lines is checked on that region (no value of the answer)`
      : r.kind === 'image'
      ? `the image of a curve: M(x ; y) and its image M'(X ; Y) (x', y' read as X, Y); equations of the first curve, of the map and of the image joined by ⇔, each checked`
      : `the encadrement of ${r.constant ?? 'α'} between two numbers, amplitude ${r.amplitude[0]}/${r.amplitude[1]}`;
  return `- ${n.id}: relation lines, ${what}. Plan card: ${n.planCard}. The engine checks every relation.`;
}

/**
 * A limit step, for the model: the point, the function, whether a forme
 * indéterminée needs a rewriting first. The value only when the statement
 * prints it (no value of the answer otherwise).
 */
function limitNodeLine(n: GraphNode): string {
  const l = n.limit!;
  const point =
    l.point === '+inf'
      ? '+∞'
      : l.point === '-inf'
      ? '−∞'
      : `${l.point}${l.side === 'right' ? '⁺' : l.side === 'left' ? '⁻' : ''}`;
  const what =
    l.stage === 'rewrite'
      ? 'rewrite it under lim until no forme indéterminée is left'
      : `its value${l.given ? ` (printed: ${l.value})` : ''}, after the work${
          l.needsWork || l.given ? '' : ' (no forme indéterminée: one line may do)'
        }`;
  return `- ${n.id}: limit lines, lim as x → ${point} of ${l.body}${
    l.needsWork ? ' (a forme indéterminée there)' : ''
  }: ${what}. Plan card: ${n.planCard}. The engine checks every rewriting, form and value.`;
}

function nodeLine(n: GraphNode, g: Graph): string {
  if (n.expr || n.relation || n.limit || n.system || n.trig || n.poly || n.table || n.complex || n.vector) {
    return exprNodeLine(n);
  }
  const meaning = nodeMeaning(g, n);
  const forms = n.forms.slice(0, 3).join('  |  ');
  return `- ${n.id} = ${plain(n.value)}: ${meaning}. Plan card: ${n.planCard}${
    n.main ? '' : ' (supporting step)'
  }. Accepted forms: ${forms}`;
}

function graphSection(rt: GraphRuntime): string[] {
  const lines = [
    `Private solution graph "main" (never show a value he has not earned):`,
    ...rt.graph.nodes.map(n => nodeLine(n, rt.graph)),
  ];
  const byNode = new Map<string, string[]>();
  for (const c of rt.table.kept) {
    const list = byNode.get(c.nodeId) ?? [];
    list.push(`${c.id}: ${c.exprs[0] ?? '?'} = ${plain(c.value)}`);
    byNode.set(c.nodeId, list);
  }
  if (byNode.size > 0) {
    lines.push(
      'Known slips (engine values; a line matching one is labelled with its id):',
    );
    for (const [node, list] of byNode) {
      lines.push(`- at ${node}: ${list.join('; ')}`);
    }
  }
  const coincident = rt.table.dropped.filter(
    d => d.why === 'equals_right_value',
  );
  if (coincident.length > 0) {
    lines.push(
      `Slips that give the right number by coincidence here (a right value may hide them): ${coincident
        .map(d => `${d.id} at ${d.nodeId}`)
        .join(', ')}`,
    );
  }
  return lines;
}

interface MethodStepLike {
  id: string;
  kind: string;
  /** Values this question takes from an earlier one: name -> {from: "1/m1", node}. */
  inputs?: Record<string, { from: string; node: string }>;
  plan?: { cards: PlanCardJson[] };
  read?: { targets: { token: string; effect: ReadEffect }[] };
  target?: Rich;
  methodCard?: { type: Rich; steps: Rich[]; checks: Rich[] };
  recipe?: {
    pool: { id: string; kind: string; text: Rich }[];
    clean: string[];
  };
  skeleton?: { id: string; fr: string }[];
  similar?: { id: string; kind: string; statement: Rich }[];
}

interface PlanCardJson {
  id: string;
  needs: string[];
  key: string;
  text: Rich;
  header?: { now: Rich; why: Rich; next: Rich };
}

interface RawPart {
  id: string;
  groups: { steps: MethodStepLike[] }[];
}

/**
 * Builds the pack of an exercise whose questions are method steps
 * (bac2022c-sc-ex2). The loader expands a method step into frames, so the
 * authored fields (plan, read, recipe, similar...) come from the raw JSON.
 */
export function buildExercisePack(
  loaded: LoadedExercise,
  raw: { parts: RawPart[] },
): ExercisePack {
  const ex = loaded.exercise;
  const notesOf = TUTOR_NOTES[ex.id] ?? {};
  // \\val{id} in authored text -> the engine value.
  const vals = (t: string): string =>
    t.replace(/\\val\{([A-Za-z0-9_.-]+)\}/g, (m, id: string) => {
      const v = loaded.values.get(id);
      return v ? plain(v) : m;
    });
  const statement = richText(ex.statement as Rich | undefined);
  const questions = new Map<string, QuestionPack>();
  const sections: string[] = [
    `# Exercise ${ex.id}`,
    statement
      ? `Statement (French, exam wording): ${statement}`
      : 'Statement: none (the paper starts with question 1; each part has its own opening).',
  ];
  const experiment =
    'experiment' in ex && ex.experiment ? (ex.experiment as Experiment) : null;
  if (experiment) {
    sections.push(urnLine(experiment, 'exercise'));
  }
  const paperQuestions = ex.paper?.parts.flatMap(p => p.questions) ?? [];
  for (const part of ex.parts) {
    const step = raw.parts
      .find(p => p.id === part.id)
      ?.groups.flatMap(g => g.steps)
      .find(st => st.kind === 'method');
    const pq = paperQuestions.find(q => q.id === part.id);
    const wording = (pq?.wording ?? []).map(w => richText(w as Rich)).join(' ');
    const intro = partIntro(ex, part.id)
      .map(w => richText(w))
      .join(' ');
    const notes = notesOf[part.id] ?? null;
    let main: GraphRuntime | null = null;
    for (const [key, a] of loaded.answers) {
      if (
        key.startsWith(`${part.id}/`) &&
        a.kind === 'method' &&
        a.frame === 'lines'
      ) {
        main = { id: 'main', graph: a.graph, table: a.table, extra: a.extra };
        break;
      }
    }
    const plan: PlanCard[] = (step?.plan?.cards ?? []).map(c => ({
      id: c.id,
      needs: c.needs,
      key: c.key,
      text: richText(c.text),
      now: richText(c.header?.now),
      why: richText(c.header?.why),
      next: richText(c.header?.next),
    }));
    const read = step?.read?.targets ?? [];
    // Results of earlier questions this one builds on (Q2 reuses the total,
    // Q3 takes p = P(A)): the student has them, so the tutor may show them.
    const carried = Object.values(step?.inputs ?? {}).flatMap(ref => {
      const earlier = questions.get(ref.from.split('/')[0] ?? '');
      const node = earlier?.main?.graph.nodes.find(n => n.id === ref.node);
      return node ? [plain(node.value)] : [];
    });
    const given = [
      ...givenNumbers(main, [statement, intro, wording]),
      ...(experiment ? [String(experiment.urn.length)] : []),
      ...carried,
    ];
    questions.set(part.id, {
      questionId: part.id,
      label: pq?.label ?? part.id,
      wording,
      ...(intro && { intro }),
      main,
      domain: main?.graph.domain ?? null,
      plan,
      read,
      recipe: step?.recipe
        ? {
            clean: step.recipe.clean,
            kinds: Object.fromEntries(
              step.recipe.pool.map(p => [p.id, p.kind]),
            ),
          }
        : null,
      notes,
      given: [...new Set(given)],
    });
    const sec: string[] = [
      '',
      `## Question ${pq?.label ?? part.id} (id "${part.id}")`,
      ...(intro
        ? [`Its part's opening (French, printed above it): ${intro}`]
        : []),
      `Exam wording (French): ${wording}`,
    ];
    if (step?.target) {
      sec.push(`Result the exam gives: ${vals(richText(step.target))}`);
    }
    if (plan.length > 0) {
      sec.push(
        'Plan cards (show them shuffled with input "order", card ids as option ids; a card must come after the cards it needs):',
        ...plan.map(
          c =>
            `- ${c.id} «${c.text}» needs [${c.needs.join(
              ', ',
            )}]. Roadmap lines: now «${c.now}», why «${c.why}», next «${
              c.next
            }»`,
        ),
      );
    }
    if (read.length > 0) {
      sec.push(
        `The word of the statement that says whether order matters (input "tap_word" on the French statement): ${read
          .map(t => `«${t.token}» -> ${JSON.stringify(t.effect)}`)
          .join('; ')}`,
      );
    }
    if (main) {
      sec.push(...graphSection(main));
    }
    if (notes) {
      sec.push(
        'Route (how this question usually goes):',
        ...notes.route.map(r => `- ${r}`),
        notes.notationAfter
          ? `Exam notation (C(n,k)) only after he computed node "${notes.notationAfter}" himself.`
          : 'No exam notation gate.',
        `Skills: ${notes.skills.join(
          ', ',
        )}. Older prerequisites to probe if he stalls: ${notes.prerequisites.join(
          ', ',
        )}.`,
        'Components that fit (input "component"; after his own try or «ما نعرفش», never before):',
        ...notes.components.map(c => `- ${c.name}: ${c.when}`),
      );
    }
    if (step?.methodCard) {
      sec.push(
        `Method card (${richText(
          step.methodCard.type,
        )}): steps ${step.methodCard.steps
          .map(s => `«${richText(s)}»`)
          .join(' ')}; checks ${step.methodCard.checks
          .map(s => `«${richText(s)}»`)
          .join(' ')}`,
      );
    }
    if (step?.recipe) {
      sec.push(
        `Recipe cards (input "order"; clean recipe = ${step.recipe.clean.join(
          ', ',
        )}; the others are distractors):`,
        ...step.recipe.pool.map(
          p => `- ${p.id} (${p.kind}) «${richText(p.text)}»`,
        ),
      );
    }
    if (step?.skeleton) {
      sec.push(
        `Paper skeleton (fill with his own credited lines): ${step.skeleton
          .map(k => k.fr)
          .join(' / ')}`,
      );
    }
    if (step?.similar) {
      sec.push(
        'Similar questions without help (create them with make_case using these numbers):',
        ...step.similar.map(
          s => `- ${s.id} (${s.kind}): ${richText(s.statement)}`,
        ),
      );
    }
    sections.push(...sec);
  }
  return {
    exerciseId: ex.id,
    text: sections.join('\n'),
    experiment,
    questions,
  };
}
