import zod from "zod";

export const UserIntentSchema = zod.object({
  intent: zod.enum(["action_request", "general_question", "greeting", "help"]),
  confidence: zod.number().min(0).max(1),
  suggestedAction: zod.string().optional(),
});

export const UserInitialPromptSchema = zod.object({
  text: zod.string(),
  tool: zod
    .object({
      name: zod.string(),
      description: zod.string(),
      inputSchema: zod.record(zod.any(), zod.any()),
    })
    .optional(),
});

export const ToolAnalysisSchema = zod.object({
  action: zod.enum([
    "execute_automatically",
    "ask_confirmation",
    "no_tool_needed",
  ]),
  confidence: zod.number().min(0).max(1),
  tool: zod
    .object({
      name: zod.string(),
      reasoning: zod.string(),
      parameters: zod.record(zod.string(), zod.any()),
    })
    .optional(),
  message: zod.string(),
});

export const ParameterParsingSchema = zod.object({
  action: zod.enum(["execute", "ask_more"]),
  parameters: zod.record(zod.string(), zod.any()),
  message: zod.string().optional(),
});
