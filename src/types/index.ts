import type { Context as TelegrafContext } from "telegraf";

export interface BotContext extends TelegrafContext {
  session?: {
    state?:
      | "main_menu"
      | "awaiting_prompt"
      | "selecting_action"
      | "collecting_parameters"
      | "awaiting_confirmation";
    lastAction?: string;
    selectedTool?: McpTool;
  };
}

export interface McpTool {
  name: string;
  description: string;
  inputSchema: Record<string, any>;
}

export interface McpPrompt {
  name: string;
  description: string;
  arguments?: Array<{
    name: string;
    description: string;
    required: boolean;
  }>;
}

export interface McpResource {
  uri: string;
  name?: string;
  description?: string;
  mimeType?: string;
}

export interface AiResponse {
  text: string;
  functionCalls?: Array<{
    name: string;
    args: Record<string, any>;
  }>;
}

export interface BotFlow {
  type: "action_picker" | "custom_prompt";
  data?: any;
}
