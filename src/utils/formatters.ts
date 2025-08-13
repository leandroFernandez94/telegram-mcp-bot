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
  return `🤖 **Welcome to your AI Assistant!**

I'm here to help you with various tasks using powerful tools and AI capabilities.

**How it works:**
✨ Just tell me what you need in natural language!
🔍 I'll analyze your request and find the best way to help
🛠️ If I can use a tool to assist you, I'll either:
   • Execute it automatically (if I'm confident)
   • Ask for your confirmation first
   • Request more details if needed

**Examples:**
• "Read my latest emails from LinkedIn"
• "What's the weather like today?"
• "Help me analyze this data"
• "Schedule a meeting for tomorrow"

**Commands:**
• \`/help\` - Show help information
• \`/status\` - Check system status
• \`/cancel\` - Cancel current operation

*Just start chatting - I'll understand what you need!* 💬`;
}

export function formatHelpMessage(): string {
  return `🆘 **Help & Instructions**

**How to Use Your AI Assistant:**

🗣️ **Natural Conversation:**
Simply tell me what you want to do in plain English. I'll understand your intent and help accordingly.

🤖 **Intelligent Tool Selection:**
I have access to various tools and will automatically:
• **High Confidence:** Execute tools immediately when I'm sure
• **Medium Confidence:** Ask for confirmation before proceeding  
• **Low Confidence:** Provide general AI assistance

**Available Commands:**
• \`/status\` - Check MCP server connection status
• \`/cancel\` - Cancel current operation and return to main menu
• \`/help\` - Show this help message

**Examples of What I Can Do:**
• "Read my emails from a specific sender"
• "Get the latest news about technology"
• "Help me write a professional email"
• "Analyze some data for me"
• "What can you help me with?"

**Smart Features:**
✅ Automatic parameter extraction from your messages
✅ Confirmation prompts for important actions
✅ Natural language understanding
✅ Context-aware responses

*Tip: Use /cancel anytime to start over or if something goes wrong.*

*Just tell me what you need - I'm here to help!* 🚀`;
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
    | "awaiting_confirmation"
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
