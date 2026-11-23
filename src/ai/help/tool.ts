/**
 * The help call's tools (D110): `help_answer`, the whole answer as blocks
 * (the teacher's block kinds) and at most one component, and
 * `component_schema`, the props of a component of another chapter (listed
 * by name only, to keep the cached prefix small). Sent without strict mode,
 * like the teacher's (strict decoding looped on quotes in the 2026-10-29
 * spike); inputs are checked here with zod and a bad one goes back as an
 * is_error result.
 */
import { z } from 'zod';

import { zodToJsonSchema } from '../../planner/llm/strictSchema';
import { TeacherBlockSchema } from '../teacher/tool';
import type { ToolDefinition } from '../transport/wire';

export const HELP_TOOL = 'help_answer';
export const SCHEMA_TOOL = 'component_schema';
/**
 * Blocks of one answer at most. Eight refused 106 answers of the live
 * measurement (a solved example needs its lines); the Arabic length cap of
 * the teacher's checks stays the phone's limit.
 */
export const HELP_BLOCKS_MAX = 12;

export const HelpComponentSchema = z.strictObject({
  name: z.string().min(1).describe('A component of the menu, by its name.'),
  props_json: z
    .string()
    .min(2)
    .max(4_000)
    .describe(
      'Its props as one JSON object, exactly as its schema says. The numbers of YOUR example, never the exercise’s.',
    ),
});

export const HelpAnswerSchema = z.strictObject({
  blocks: z.array(TeacherBlockSchema).min(1).max(HELP_BLOCKS_MAX),
  component: HelpComponentSchema.nullable()
    .optional()
    .describe(
      'At most one component he acts on (drag, tap) or reads, shown after the blocks; null when words and formulas are enough.',
    ),
});
export type HelpAnswerIn = z.infer<typeof HelpAnswerSchema>;

export const SchemaRequestSchema = z.strictObject({
  name: z.string().min(1),
});

const DESCRIPTION =
  'Your whole help, shown on his phone under the help level he read: blocks top to bottom, then the component if any. Call it once; nothing outside it is shown. Every block and the component are checked before he sees them.';

const SCHEMA_DESCRIPTION =
  'The props schema of a component listed by name only (another chapter). Then answer with help_answer.';

let definitions: ToolDefinition[] | null = null;

/** Byte-stable (the first part of the cached prefix). */
export function helpToolDefinitions(): ToolDefinition[] {
  if (!definitions) {
    const answer = zodToJsonSchema(HelpAnswerSchema);
    delete answer.$schema;
    const ask = zodToJsonSchema(SchemaRequestSchema);
    delete ask.$schema;
    definitions = [
      { name: HELP_TOOL, description: DESCRIPTION, input_schema: answer },
      {
        name: SCHEMA_TOOL,
        description: SCHEMA_DESCRIPTION,
        input_schema: ask,
      },
    ];
  }
  return definitions;
}
