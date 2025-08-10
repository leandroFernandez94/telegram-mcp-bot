import type { BotContext } from "../types/index.js";

export function formatToolsList(
  tools: Array<{ name: string; description: string }>
): string {
  if (tools.length === 0) {
    return "No tools available from the MCP server.";
  }

  let message = "🛠️ **Available Actions:**\n\n";
  tools.forEach((tool, index) => {
    message += `${index + 1}. **${tool.name}**\n   ${tool.description}\n\n`;
  });

  message +=
    "\n💬 *Reply with the action number or send a custom message for AI assistance.*";
  return message;
}

export function formatResourcesList(
  resources: Array<{ uri: string; name?: string; description?: string }>
): string {
  if (resources.length === 0) {
    return "No resources available from the MCP server.";
  }

  let message = "📁 **Available Resources:**\n\n";
  resources.forEach((resource, index) => {
    const name = resource.name || resource.uri.split("/").pop() || "Unknown";
    message += `${index + 1}. **${name}**\n   ${
      resource.description || resource.uri
    }\n\n`;
  });

  return message;
}

export function formatPromptsList(
  prompts: Array<{ name: string; description: string }>
): string {
  if (prompts.length === 0) {
    return "No prompts available from the MCP server.";
  }

  let message = "📝 **Available Prompts:**\n\n";
  prompts.forEach((prompt, index) => {
    message += `${index + 1}. **${prompt.name}**\n   ${prompt.description}\n\n`;
  });

  return message;
}

/**
 * Parses a Markdown-formatted JSON string (e.g., code block) and returns the JSON object.
 * Strips Markdown code block markers if present.
 * Throws if parsing fails.
 */
export function parseMarkdownJson(markdown: string): any {
  // Remove triple backtick code block markers and optional language
  const cleaned = markdown
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch (err) {
    throw new Error("Invalid JSON format in Markdown string.");
  }
}

export function escapeMarkdown(text: string): string {
  return text
    .replace(/\*/g, "\\*")
    .replace(/_/g, "\\_")
    .replace(/`/g, "\\`")
    .replace(/\[/g, "\\[")
    .replace(/\]/g, "\\]")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)")
    .replace(/~/g, "\\~")
    .replace(/>/g, "\\>")
    .replace(/#/g, "\\#")
    .replace(/\+/g, "\\+")
    .replace(/-/g, "\\-")
    .replace(/=/g, "\\=")
    .replace(/\|/g, "\\|")
    .replace(/\{/g, "\\{")
    .replace(/\}/g, "\\}")
    .replace(/\./g, "\\.")
    .replace(/!/g, "\\!");
}

export function formatErrorMessage(error: any): string {
  if (error instanceof Error) {
    return `❌ **Error:** ${escapeMarkdown(error.message)}`;
  }
  return "❌ **Error:** An unexpected error occurred.";
}

export function formatSuccessMessage(message: string): string {
  return `✅ **Success:** ${escapeMarkdown(message)}`;
}

export function formatWelcomeMessage(): string {
  return `🤖 **Welcome to the AI Assistant Bot!**

I can help you in two ways:

1️⃣ **Browse and use available tools** from the connected MCP server
2️⃣ **Chat with AI** for general questions and assistance

**Getting Started:**
• Type /menu to see available actions
• Type /help for more information
• Just send me a message to start chatting!

*Powered by Gemini 2.5 Flash and Model Context Protocol*`;
}

export function formatHelpMessage(): string {
  return `🆘 **Help & Commands**

**Available Commands:**
• \`/start\` - Start the bot and see welcome message
• \`/menu\` - Show main menu with available actions
• \`/tools\` - List all available MCP tools
• \`/prompts\` - List all available MCP prompts
• \`/resources\` - List all available MCP resources
• \`/status\` - Check MCP server connection status
• \`/cancel\` - Cancel current operation and return to main menu
• \`/help\` - Show this help message

**How to Use:**
1. **Action Picker Mode:** Use /menu to browse and select from available MCP tools
2. **Chat Mode:** Just send any message for AI-powered conversation

**Examples:**
• "What's the weather like today?" (AI will use available weather tools)
• "Help me write an email" (AI assistance)
• Use /menu → select tool → provide parameters → tool executes

*Tip: Use /cancel anytime to exit the current flow and return to the main menu.*

*Need more help? Just ask me anything!*`;
}

export function getSessionState(ctx: BotContext) {
  return ctx.session?.state || "main_menu";
}

export function setSessionState(
  ctx: BotContext,
  state:
    | "main_menu"
    | "awaiting_prompt"
    | "selecting_action"
    | "collecting_parameters"
) {
  if (!ctx.session) {
    ctx.session = {};
  }
  ctx.session.state = state;
}

export function setSelectedTool(ctx: BotContext, tool: any) {
  if (!ctx.session) {
    ctx.session = {};
  }
  ctx.session.selectedTool = tool;
}

export function getSelectedTool(ctx: BotContext) {
  return ctx.session?.selectedTool;
}

export function clearSelectedTool(ctx: BotContext) {
  if (ctx.session) {
    delete ctx.session.selectedTool;
  }
}

export function truncateText(text: string, maxLength: number = 4000): string {
  if (text.length <= maxLength) {
    return text;
  }
  return text.substring(0, maxLength - 3) + "...";
}
