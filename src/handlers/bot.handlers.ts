import type { BotContext } from "../types/index.js";
import { McpService } from "../services/mcp.service.js";
import { GeminiService } from "../services/gemini.service.js";
import {
  formatWelcomeMessage,
  formatHelpMessage,
  formatErrorMessage,
  getSessionState,
  setSessionState,
  setSelectedTool,
  getSelectedTool,
  clearSelectedTool,
  truncateText,
} from "../utils/formatters.js";

export class BotHandlers {
  constructor(
    private mcpService: McpService,
    private geminiService: GeminiService
  ) {}

  async handleStart(ctx: BotContext) {
    try {
      setSessionState(ctx, "main_menu");
      await ctx.reply(formatWelcomeMessage(), { parse_mode: "Markdown" });
    } catch (error) {
      console.error("Error in start handler:", error);
      await ctx.reply(formatErrorMessage(error));
    }
  }

  async handleHelp(ctx: BotContext) {
    try {
      await ctx.reply(formatHelpMessage(), { parse_mode: "Markdown" });
    } catch (error) {
      console.error("Error in help handler:", error);
      await ctx.reply(formatErrorMessage(error));
    }
  }

  async handleStatus(ctx: BotContext) {
    try {
      const isConnected = this.mcpService.isServerConnected();
      const statusMessage = isConnected
        ? "✅ **MCP Server Status:** Connected and ready"
        : "❌ **MCP Server Status:** Disconnected";

      await ctx.reply(statusMessage, { parse_mode: "Markdown" });
    } catch (error) {
      console.error("Error in status handler:", error);
      await ctx.reply(formatErrorMessage(error));
    }
  }

  async handleCancel(ctx: BotContext) {
    try {
      clearSelectedTool(ctx);
      setSessionState(ctx, "main_menu");
      await ctx.reply(
        "❌ **Operation cancelled.** You're back to the main menu. Just send me any message and I'll help you!"
      );
    } catch (error) {
      console.error("Error in cancel handler:", error);
      await ctx.reply(formatErrorMessage(error));
    }
  }

  async handleMessage(ctx: BotContext) {
    try {
      const messageText = (ctx.message as any)?.text;
      if (!messageText) {
        await ctx.reply("I can only process text messages at the moment.");
        return;
      }

      const sessionState = getSessionState(ctx);

      // Check if user is providing parameters for a selected tool
      if (sessionState === "collecting_parameters") {
        await this.handleParameterCollection(ctx, messageText);
        return;
      }

      // Check if user is confirming tool execution
      if (sessionState === "awaiting_confirmation") {
        await this.handleToolConfirmation(ctx, messageText);
        return;
      }

      // Main intelligent flow: analyze message and decide what to do
      await this.handleIntelligentFlow(ctx, messageText);
    } catch (error) {
      console.error("Error in message handler:", error);
      await ctx.reply(formatErrorMessage(error));
    }
  }

  private async handleIntelligentFlow(ctx: BotContext, message: string) {
    try {
      if (!this.mcpService.isServerConnected()) {
        await ctx.reply(
          "⚠️ MCP server is not connected. I can still chat with you, but won't have access to external tools."
        );

        // Fall back to general AI response
        const response = await this.geminiService.generateResponse(message);
        await ctx.reply(truncateText(response.text));
        return;
      }

      // Get available tools
      const tools = await this.mcpService.listTools();

      if (tools.length === 0) {
        // No tools available, just provide AI response
        const response = await this.geminiService.generateResponse(message);
        await ctx.reply(truncateText(response.text));
        return;
      }

      // Analyze what tool (if any) should be used
      const analysis = await this.geminiService.analyzeToolSelection(
        message,
        tools
      );

      console.log("Tool analysis result:", analysis);

      if (analysis.action === "no_tool_needed") {
        // Provide general AI response
        const response = await this.geminiService.generateResponse(message);
        await ctx.reply(truncateText(response.text));
        setSessionState(ctx, "main_menu");
        return;
      }

      if (!analysis.tool_name) {
        await ctx.reply(
          "I understand you want to use a tool, but I couldn't determine which one. Could you be more specific?"
        );
        return;
      }

      const selectedTool = tools.find(
        (tool) => tool.name === analysis.tool_name
      );
      if (!selectedTool) {
        await ctx.reply(
          "I couldn't find the recommended tool. Please try again."
        );
        return;
      }

      // Store the selected tool
      setSelectedTool(ctx, selectedTool);

      if (analysis.action === "execute_automatically") {
        // High confidence - try to execute automatically
        await this.attemptAutomaticExecution(
          ctx,
          message,
          selectedTool,
          analysis.tool_reasoning
        );
      } else if (analysis.action === "ask_confirmation") {
        // Medium confidence - ask for confirmation first
        await this.askForToolConfirmation(ctx, selectedTool, analysis);
      }
    } catch (error) {
      console.error("Error in intelligent flow:", error);
      await ctx.reply(formatErrorMessage(error));
    }
  }

  private async attemptAutomaticExecution(
    ctx: BotContext,
    userMessage: string,
    selectedTool: any,
    reasoning?: string
  ) {
    try {
      // First, try to parse parameters from the user's message
      const parsing = await this.geminiService.parseToolParameters(
        userMessage,
        selectedTool.name,
        selectedTool.inputSchema
      );

      if (parsing.action === "execute" && parsing.parameters) {
        // We have all parameters, execute the tool
        await ctx.reply(
          `🤖 *Executing ${selectedTool.name}${
            reasoning ? `...*\n\n${reasoning}` : ""
          }`
        );

        const result = await this.mcpService.callTool(
          selectedTool.name,
          parsing.parameters
        );

        const formattedResponse = await this.geminiService.formatMcpResponse(
          selectedTool.name,
          selectedTool.description,
          result,
          userMessage
        );

        await ctx.reply(truncateText(formattedResponse), {
          parse_mode: "Markdown",
        });

        clearSelectedTool(ctx);
        setSessionState(ctx, "main_menu");
      } else {
        // We need more parameters
        await ctx.reply(
          `🔧 **I'll help you use: ${selectedTool.name}**\n\n${
            selectedTool.description
          }\n\n${parsing.message || "Please provide the required information."}`
        );
        setSessionState(ctx, "collecting_parameters");
      }
    } catch (error) {
      console.error("Error in automatic execution:", error);
      await ctx.reply(formatErrorMessage(error));
      clearSelectedTool(ctx);
      setSessionState(ctx, "main_menu");
    }
  }

  private async askForToolConfirmation(
    ctx: BotContext,
    selectedTool: any,
    analysis: any
  ) {
    try {
      await ctx.reply(
        `🤔 **I think I can help with: ${selectedTool.name}**\n\n${selectedTool.description}\n\n*Reasoning:* ${analysis.recommendedTool.reasoning}\n\n**Would you like me to proceed?** (yes/no)`,
        { parse_mode: "Markdown" }
      );
      setSessionState(ctx, "awaiting_confirmation");
    } catch (error) {
      console.error("Error asking for confirmation:", error);
      await ctx.reply(formatErrorMessage(error));
    }
  }

  private async handleToolConfirmation(ctx: BotContext, response: string) {
    try {
      const selectedTool = getSelectedTool(ctx);
      if (!selectedTool) {
        await ctx.reply("⚠️ No tool selected. Please start over.");
        setSessionState(ctx, "main_menu");
        return;
      }

      const isConfirming =
        /^(yes|y|ok|okay|sure|proceed|go|do it|execute)$/i.test(
          response.trim()
        );
      const isDeclining = /^(no|n|cancel|stop|abort|nevermind|nope)$/i.test(
        response.trim()
      );

      if (isConfirming) {
        await ctx.reply(
          `✅ **Great! I'll help you use: ${selectedTool.name}**\n\n${selectedTool.description}\n\nPlease provide the required information.`
        );
        setSessionState(ctx, "collecting_parameters");
      } else if (isDeclining) {
        await ctx.reply(
          "❌ **No problem!** Is there anything else I can help you with?"
        );
        clearSelectedTool(ctx);
        setSessionState(ctx, "main_menu");
      } else {
        await ctx.reply(
          "Please respond with 'yes' to proceed or 'no' to cancel."
        );
      }
    } catch (error) {
      console.error("Error in tool confirmation:", error);
      await ctx.reply(formatErrorMessage(error));
    }
  }

  private async handleParameterCollection(ctx: BotContext, userInput: string) {
    try {
      const selectedTool = getSelectedTool(ctx);

      if (!selectedTool) {
        await ctx.reply("⚠️ No tool selected. Please start over.");
        setSessionState(ctx, "main_menu");
        return;
      }

      if (!this.mcpService.isServerConnected()) {
        await ctx.reply("⚠️ MCP server is not connected.");
        clearSelectedTool(ctx);
        setSessionState(ctx, "main_menu");
        return;
      }

      // Parse the user input for tool parameters
      const parsing = await this.geminiService.parseToolParameters(
        userInput,
        selectedTool.name,
        selectedTool.inputSchema
      );

      if (parsing.action === "execute" && parsing.parameters) {
        // Execute the tool
        await ctx.reply("🔄 Executing tool...");

        const result = await this.mcpService.callTool(
          selectedTool.name,
          parsing.parameters
        );

        const formattedResponse = await this.geminiService.formatMcpResponse(
          selectedTool.name,
          selectedTool.description,
          result,
          userInput
        );

        await ctx.reply(truncateText(formattedResponse), {
          parse_mode: "Markdown",
        });

        clearSelectedTool(ctx);
        setSessionState(ctx, "main_menu");
      } else {
        // Ask for more information
        await ctx.reply(parsing.message || "Please provide more information.");
        // Stay in collecting_parameters state
      }
    } catch (error) {
      console.error("Error in parameter collection:", error);
      await ctx.reply(formatErrorMessage(error));
      clearSelectedTool(ctx);
      setSessionState(ctx, "main_menu");
    }
  }
}
