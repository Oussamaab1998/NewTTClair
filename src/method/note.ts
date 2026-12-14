/**
 * The generated lines of a method lesson, as DATA. The reducer is pure and
 * hardcodes no Arabic: it puts a `MethodNote` on a feedback item and the
 * view composes the sentence with i18n and the cards' own `short` runs
 * (addendum E, 22 and 23). A note holds no number except the student's own
 * credited line, as he typed it.
 */
import type { Rich } from '../content/schema';

export type NeutralCode =
  | 'unfinished'
  | 'mismatch'
  | 'repeat'
  | 'other_step'
  | 'generic'
  | 'ambiguous'
  | 'not_order_word'
  /** The value alone: the statement gives it («Montrer que»), he writes the calculation. */
  | 'given_value'
  /** The value alone on a step whose road matters: he writes the calculation. */
  | 'show_work'
  /** A line with a letter that is not equal to the one before: above the fraction bar, below it, elsewhere. */
  | 'expr_numerator'
  | 'expr_denominator'
  | 'expr_whole'
  /** The fraction bar does not cover a whole sum: brackets. */
  | 'expr_parentheses'
  /** The goal he knew (f(x), the « Montrer que » form) written alone: the calculation comes first. */
  | 'expr_show_start'
  /** The start, then the goal's name: the simplified form is missing between them. */
  | 'expr_show_simplify'
  /** An encadrement that holds but is wider than asked (not credited, not counted). */
  | 'rel_wide'
  /** < and > in one statement: it reads nothing. */
  | 'rel_mixed'
  /** A relation between numbers that is false (a sign read wrong, bounds reversed). */
  | 'rel_false'
  /** Before the engine's x where a relation fails («جرّب بالعدد هذا»), shown as its own line. */
  | 'rel_try_x'
  /**
   * A right limit line naming a forme indéterminée: «سطر مليح:», then
   * «forme indéterminée» (a French run), then «بدّل الكتيبة.»; `line` is the
   * form as he wrote it, its own math line.
   */
  | 'lim_form'
  /** A lim body that is another function with the same limit: not a rewriting. */
  | 'lim_same_limit'
  /** A value given to a forme indéterminée: a form has no value. */
  | 'lim_fi_value'
  /** ∞ with no sign: «+∞ ولا −∞؟». */
  | 'lim_inf_unsigned'
  /**
   * A placement (pack C, `tpl.curve_draw`) that is off: the object is the
   * note's `line`. The abscissa is off, the ordinate, both; a line's point,
   * its direction; an object not placed.
   */
  | 'place_x'
  | 'place_y'
  | 'place_both'
  | 'place_line_point'
  | 'place_line_slope'
  | 'place_missing'
  /** On a plane figure (pack G1): counted from the other end of its object; elsewhere on it. */
  | 'place_other_end'
  | 'place_off'
  /**
   * An area step (pack D, `comp.AreaUnderCurve`) that is off: top and
   * bottom swapped, the top or the bottom not the asked one (the border is
   * the note's `line`), the vertical lines (`line`: his two), a part not
   * closed (no `line`).
   */
  | 'area_swapped'
  | 'area_top'
  | 'area_bottom'
  | 'area_bounds'
  | 'area_open'
  /**
   * A claim about a figure (pack G1, `tpl.geo_claims`): true but not the
   * asked claim; true on some figures only («pas toujours vrai»); false.
   */
  | 'geo_other'
  | 'geo_sometimes'
  | 'geo_false'
  /** Pack V1: a vector link false on the figure, no slip named (the figure draws his arrows). */
  | 'vec_false'
  /**
   * A table (pack B2, `comp.TableBuilder`) with a row off; the row is the
   * note's `line` (`x`, `x-1`): a value of x missing, one too many, out of
   * order; a 0 misplaced, 0 at a forbidden value; a sign, every sign
   * reversed, the rule of signs; an arrow, a value.
   */
  | 'table_x_missing'
  | 'table_x_extra'
  | 'table_x_order'
  | 'table_zero'
  | 'table_bar'
  | 'table_sign'
  | 'table_sign_reversed'
  | 'table_rule'
  | 'table_arrow'
  | 'table_value'
  /**
   * An interval drawn on a graduated line (pack B2-line,
   * `comp.IntervalBuilder`) that is off; his end is the note's `line`: a
   * piece missing or too many (no `line`), an end on the wrong graduation,
   * a bracket the wrong way, ∞ where an end should be (or the reverse).
   */
  | 'interval_count'
  | 'interval_end'
  | 'interval_bracket'
  | 'interval_inf'
  /**
   * Points on the trigonometric circle (pack F2, `comp.TrigCircle`) that
   * are off; the point is the note's `line`: a point missing (or one too
   * many, no `line`), a point on the wrong graduation, a name the question
   * does not have.
   */
  | 'circle_count'
  | 'circle_place'
  | 'circle_name';

export type MethodNote =
  /** After the plan is ordered: "‹card› comes after ‹cards›, because it uses their results". */
  | { kind: 'reason_order'; clauses: { card: Rich; needs: Rich[] }[] }
  /** After a credited plan card: what he found and what is next. */
  | { kind: 'recap'; found: Rich; next: Rich | null; line?: string }
  /** A right line, credited by name (a supporting step is named, not credited as the answer). */
  | {
      kind: 'credit';
      nodeId: string;
      support: boolean;
      derivation: 'exact' | 'other' | 'absent';
      unsimplified: boolean;
      /**
       * What the node is, as the exam writes it (LaTeX), when its name is a
       * formula and not words (a tree: p(A ∩ F)): shown on its own line.
       */
      label?: string;
      /** What the node counts, in the exercise's words (the graph's `names`). */
      name?: Rich;
      /** Else the i18n key (under `method.`) of what it counts: a counting question's words. */
      nameKey?: string;
    }
  /** A card placed before what it uses: the card and what it still needs. */
  | { kind: 'plan_violation'; card: Rich; needs: Rich[] }
  /** His recipe holds sentences that do not belong in it (distractors): they are named, he takes them out. */
  | { kind: 'recipe_wrong'; cards: Rich[] }
  /** One neutral sentence; `line` is the student's own line when it is shown; `check` is the product to compute (multiply back). */
  | { kind: 'neutral'; code: NeutralCode; line?: string; check?: string }
  /** What a claim predicts on the real numbers, against what the engine counts. */
  | {
      kind: 'claim_result';
      rows: {
        label?: string;
        predicted: string;
        actual: string;
        holds: boolean;
      }[];
    }
  /** The help of a list he is building: it never says how many are missing. */
  | { kind: 'list_help'; level: 1 | 2 | 3; ball?: string; group?: string[] }
  /** His recipe beside the clean one (and the method card of the type). */
  | {
      kind: 'recipe';
      mine: Rich[];
      clean: Rich[];
      card?: { type: Rich; steps: Rich[]; checks: Rich[] };
    }
  /**
   * One line of a similar question, after he is done: credited, a slip (by
   * id), a wrong value (his last line computes right but ends on another
   * value than the one asked, `label` naming it) or other.
   */
  | {
      kind: 'review';
      raw: string;
      outcome: 'credit' | 'slip' | 'wrong_value' | 'other';
      nodeId?: string;
      id?: string;
      /** The credited node as the exam writes it (see the credit note). */
      label?: string;
      /** What the credited node counts (see the credit note). */
      name?: Rich;
      nameKey?: string;
    }
  /** The result differs from what the statement gives: his line and the target, side by side. */
  | { kind: 'target'; line: string; target: Rich };
