import zod from "zod";
import { McpTool } from "./types";
import {
  UserIntentSchema,
  UserInitialPromptSchema,
  ToolAnalysisSchema,
  ParameterParsingSchema,
} from "./prompt-schemas";

// Prompts from the bot to the IA client
export const promptsFromBotToIA = {
  askUserIntentPrompt: (
    userMessage: string
  ) => `Analyze this user message and determine the intent:
      Message: "${userMessage}"
      
      You must respond ONLY with a valid JSON object matching this exact schema. Do not include any explanation or extra text.
      Schema: ${JSON.stringify(zod.toJSONSchema(UserIntentSchema), null, 2)}`,

  answerUserInitialPrompt: (
    tools: McpTool[],
    userPrompt: string
  ) => `The user is asking for an action. Here are the available MCP tools: ${JSON.stringify(
    tools
  )}. 
          Suggest which tool might be helpful for their request: "${userPrompt}". 
          If you think a specific tool would help, mention it and ask if they'd like to use it.
          If no tool seems relevant, provide a general helpful response.
          
          You must respond ONLY with a valid JSON object matching this exact schema. Do not include any explanation or extra text.
          Schema: ${JSON.stringify(
            zod.toJSONSchema(UserInitialPromptSchema),
            null,
            2
          )}`,

  analyzeToolSelectionPrompt: (
    userMessage: string,
    availableTools: McpTool[]
  ) => `Analyze this user request and determine the best course of action:

User Request: "${userMessage}"

Available MCP Tools:
${JSON.stringify(availableTools, null, 2)}

Based on the user's request, determine:
1. If a specific tool should be used
2. How confident you are in this recommendation (0-1)
3. Whether to execute automatically (high confidence) or ask for confirmation (medium confidence)
4. If you can extract parameters from the user's message

You must respond ONLY with a valid JSON object matching this exact schema. Do not include any explanation or extra text.
Schema: ${JSON.stringify(zod.toJSONSchema(ToolAnalysisSchema), null, 2)}`,

  parseToolParametersPrompt: (
    userInput: string,
    toolName: string,
    toolSchema: any
  ) => `Parse the user's input to extract parameters for the MCP tool.

User Input: "${userInput}"
Tool Name: ${toolName}
Tool Schema: ${JSON.stringify(toolSchema, null, 2)}

Extract the appropriate parameters from the user input. If you have enough information to execute the tool, provide the parameters. If you need more information, ask specifically for what's missing.

You must respond ONLY with a valid JSON object matching this exact schema. Do not include any explanation or extra text.
Schema: ${JSON.stringify(zod.toJSONSchema(ParameterParsingSchema), null, 2)}`,

  formatMcpResponsePrompt: (
    toolName: string,
    toolDescription: string,
    mcpResponse: any,
    userQuery?: string
  ) => `Format this MCP tool response for a user in a clear, helpful way.

Tool Name: ${toolName}
Tool Description: ${toolDescription}
${userQuery ? `User's Original Request: ${userQuery}` : ""}

Raw MCP Response:
${JSON.stringify(mcpResponse, null, 2)}

Please format this response to be:
1. User-friendly and easy to read
2. Highlight key information
3. Use appropriate emojis and formatting
4. Hide technical details unless important
5. Make it conversational and helpful
6. Use Telegram Markdown formatting (*bold*, _italic_, \`code\`)

If the response contains errors, explain them clearly.
If it's successful, present the data in a digestible format.`,

  defaultSystemInstruction: `You are a helpful AI assistant integrated with a Telegram bot. 
          You have access to various tools through an MCP (Model Context Protocol) server. 
          Be concise and helpful in your responses. If you need to use tools, explain what you're doing.`,

  toolAnalysisSystemInstruction: `You are an expert at analyzing user requests and matching them to appropriate tools.
    
Your job is to:
1. Understand what the user wants to accomplish
2. Evaluate which available tools (if any) can help
3. Determine confidence level (0-1) based on how well the request matches a tool
4. Decide on the action based on confidence:
   - execute_automatically: High confidence (>0.8) - clear match, extract parameters if possible
   - ask_confirmation: Medium confidence (0.4-0.8) - likely match but confirm first
   - no_tool_needed: Low confidence (<0.4) - provide general AI response

Always respond with valid JSON matching the schema. Be specific in your reasoning.`,

  parameterParsingSystemInstruction: `You are helping parse user input for MCP tool execution.
    
Your job is to:
1. Extract parameter values from the user's natural language input
2. Match them to the tool's schema requirements
3. Determine if you have enough information to execute
4. Ask for specific missing information if needed

Always respond with valid JSON. Be specific when asking for missing information and match the exact parameter names from the schema.`,
};

// Schema exports for Gemini structured responses
export const promptSchemas = {
  UserIntentSchema,
  UserInitialPromptSchema,
  ToolAnalysisSchema,
  ParameterParsingSchema,
};
