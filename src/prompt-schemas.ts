import zod from "zod";

export type UserIntentSchemaType = zod.infer<typeof UserIntentSchema>;

export const UserIntentSchema = zod.object({
  intent: zod.enum(["action_request", "general_question", "greeting", "help"]),
  confidence: zod.number().min(0).max(1),
  suggestedAction: zod.string().optional(),
});

export type ToolAnalysisSchemaType = zod.infer<typeof ToolAnalysisSchema>;

export const ToolAnalysisSchema = zod.object({
  action: zod
    .enum(["execute_automatically", "ask_confirmation", "no_tool_needed"])
    .describe(
      "The action the bot should take based on the user's request and confidence level."
    ),
  confidence: zod
    .number()
    .min(0)
    .max(1)
    .describe(
      "A number between 0 and 1 indicating the confidence in the tool selection."
    ),
  tool_name: zod
    .string()
    .optional()
    .describe("The name of the recommended tool, if any."),
  tool_description: zod
    .string()
    .optional()
    .describe("A short description of the recommended tool, if any."),
  tool_reasoning: zod
    .string()
    .optional()
    .describe("Reasoning for why this tool was selected."),
  tool_parameters: zod
    .record(zod.string(), zod.any())
    .optional()
    .describe(
      "Parameters extracted from the user's message for the tool, if any."
    ),
  message: zod
    .string()
    .describe("A user-facing message explaining the decision or next step."),
});

export type ParameterParsingSchemaType = zod.infer<
  typeof ParameterParsingSchema
>;

export const ParameterParsingSchema = zod.object({
  action: zod
    .enum(["execute", "ask_more"])
    .describe(
      "Indicates whether to execute the tool with the parsed parameters or ask the user for more information."
    ),
  parameters: zod
    .record(zod.string(), zod.any())
    .describe(
      "A key-value map of parameters extracted from the user's input for the tool."
    ),
  message: zod
    .string()
    .optional()
    .describe(
      "An optional user-facing message providing clarification or requesting additional information."
    ),
});
