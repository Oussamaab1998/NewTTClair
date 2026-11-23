/**
 * Which model answers a press of «Un autre exemple» / «Explique autrement»
 * (docs/AI_HELP_PLAN.md §5). A rule of the app, not the model's choice, so
 * the cost of a press is known before it is made. Pure.
 *
 * Sonnet answers every press, retries included (owner, 2026-11-23, after
 * the live measurement: Haiku's own answer passed the checks about 30% of
 * the time; then "Keep Sonnet past 75% of the month": the budget paces the
 * days instead, src/ai/budget/monthly.ts).
 */

export type HelpKind = 'example' | 'explain';
/** The help level the buttons sit under; `solution` after «ورّيني الحل الكامل». */
export type HelpLevel = 1 | 2 | 3 | 'solution';
/** Haiku stays a name for the logs and the harness; no press runs on it. */
export type HelpModel = 'haiku' | 'sonnet';

/** Presses per level of a step (plan §11.5). */
export const HELP_PRESSES_MAX = 3;

/** The model of every press and of its retries. */
export const HELP_MODEL: HelpModel = 'sonnet';
