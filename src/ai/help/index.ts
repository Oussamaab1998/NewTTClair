/**
 * «Demande au prof» (D110, docs/AI_HELP_PLAN.md): one more help on a step,
 * from the AI, under the prepared help level he read.
 */
export type {
  HelpAi,
  HelpAnswer,
  HelpBlock,
  HelpFailure,
  HelpKind,
  HelpLevel,
  HelpModel,
  HelpRequest,
  HelpResult,
  MenuEntry,
} from './types';
export { HELP_MODEL, HELP_PRESSES_MAX } from './route';
export {
  createHelp,
  helpBody,
  liveHelp,
  noHelp,
  DEFAULT_HELP_CONFIG,
  HELP_EXPECTED_USD,
  type HelpCallLog,
  type HelpConfig,
} from './help';
export {
  answerText,
  helpRequest,
  ladderText,
  questionSkills,
  triesText,
} from './context';
export { cannedHelp } from './canned';
export { familyOf, helpComponents, helpMenu, helpSchemaOf } from './menu';
export { verifyHelp } from './verify';
export { HELP_RULES, helpSystem, helpUserText, menuText } from './prompt';
