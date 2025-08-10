import type { BotContext } from "../types/index.js";
import { McpService } from "../services/mcp.service.js";
import { GeminiService } from "../services/gemini.service.js";
import {
  formatWelcomeMessage,
  formatHelpMessage,
  formatToolsList,
  formatPromptsList,
  formatResourcesList,
  formatErrorMessage,
  formatSuccessMessage,
  getSessionState,
  setSessionState,
  setSelectedTool,
  getSelectedTool,
  clearSelectedTool,
  truncateText,
  parseMarkdownJson,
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

  async handleMenu(ctx: BotContext) {
    try {
      if (!this.mcpService.isServerConnected()) {
        await ctx.reply(
          "⚠️ MCP server is not connected. Please contact the administrator."
        );
        return;
      }

      const tools = await this.mcpService.listTools();
      const message = formatToolsList(tools);

      setSessionState(ctx, "selecting_action");
      await ctx.reply(truncateText(message), { parse_mode: "Markdown" });
    } catch (error) {
      console.error("Error in menu handler:", error);
      await ctx.reply(formatErrorMessage(error));
    }
  }

  async handleTools(ctx: BotContext) {
    try {
      if (!this.mcpService.isServerConnected()) {
        await ctx.reply(
          "⚠️ MCP server is not connected. Please contact the administrator."
        );
        return;
      }

      const tools = await this.mcpService.listTools();
      const message = formatToolsList(tools);

      await ctx.reply(truncateText(message), { parse_mode: "Markdown" });
    } catch (error) {
      console.error("Error in tools handler:", error);
      await ctx.reply(formatErrorMessage(error));
    }
  }

  async handlePrompts(ctx: BotContext) {
    try {
      if (!this.mcpService.isServerConnected()) {
        await ctx.reply(
          "⚠️ MCP server is not connected. Please contact the administrator."
        );
        return;
      }

      const prompts = await this.mcpService.listPrompts();
      const message = formatPromptsList(prompts);

      await ctx.reply(truncateText(message), { parse_mode: "Markdown" });
    } catch (error) {
      console.error("Error in prompts handler:", error);
      await ctx.reply(formatErrorMessage(error));
    }
  }

  async handleResources(ctx: BotContext) {
    try {
      if (!this.mcpService.isServerConnected()) {
        await ctx.reply(
          "⚠️ MCP server is not connected. Please contact the administrator."
        );
        return;
      }

      const resources = await this.mcpService.listResources();
      const message = formatResourcesList(resources);

      await ctx.reply(truncateText(message), { parse_mode: "Markdown" });
    } catch (error) {
      console.error("Error in resources handler:", error);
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
        "❌ **Operation cancelled.** You're back to the main menu. Use /menu to see available actions."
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

      // Check if user is selecting an action by number
      if (sessionState === "selecting_action") {
        const actionNumber = parseInt(messageText.trim());
        if (!isNaN(actionNumber)) {
          await this.handleActionSelection(ctx, actionNumber);
          return;
        }
      }

      // Check if user is providing parameters for a selected tool
      if (sessionState === "collecting_parameters") {
        await this.handleParameterCollection(ctx, messageText);
        return;
      }

      // Regular AI chat mode
      await this.handleAiChat(ctx, messageText);
    } catch (error) {
      console.error("Error in message handler:", error);
      await ctx.reply(formatErrorMessage(error));
    }
  }

  private async handleActionSelection(ctx: BotContext, actionNumber: number) {
    try {
      if (!this.mcpService.isServerConnected()) {
        await ctx.reply("⚠️ MCP server is not connected.");
        return;
      }

      const tools = await this.mcpService.listTools();

      if (actionNumber < 1 || actionNumber > tools.length) {
        await ctx.reply(
          `Please select a valid action number (1-${tools.length}) or send a message for AI chat.`
        );
        return;
      }

      const selectedTool = tools[actionNumber - 1];

      // Store the selected tool in session
      setSelectedTool(ctx, selectedTool);

      await ctx.reply(
        `🔧 **Selected Tool:** ${selectedTool.name}\n\n${selectedTool.description}\n\nPlease provide the required parameters or I'll help you with that.`
      );

      // Use AI to help with tool parameters
      const helpPrompt = `Help the user use the MCP tool "${
        selectedTool.name
      }". Here's the tool description: ${
        selectedTool.description
      }. Schema: ${JSON.stringify(
        selectedTool.inputSchema
      )}. Ask them for the required parameters in a user-friendly way. Be specific about what information they need to provide.`;

      const response = await this.geminiService.generateResponse(helpPrompt);

      console.log("AI response for tool parameters:", response.text);
      await ctx.reply(truncateText(response.text));

      // Set state to collect parameters
      setSessionState(ctx, "collecting_parameters");
    } catch (error) {
      console.error("Error in action selection:", error);
      await ctx.reply(formatErrorMessage(error));
    }
  }

  private async handleParameterCollection(ctx: BotContext, userInput: string) {
    try {
      const selectedTool = getSelectedTool(ctx);

      if (!selectedTool) {
        await ctx.reply("⚠️ No tool selected. Please use /menu to start over.");
        setSessionState(ctx, "main_menu");
        return;
      }

      if (!this.mcpService.isServerConnected()) {
        await ctx.reply("⚠️ MCP server is not connected.");
        clearSelectedTool(ctx);
        setSessionState(ctx, "main_menu");
        return;
      }

      // Use AI to parse the user input and create parameters for the tool
      const parsePrompt = `The user wants to execute the MCP tool "${
        selectedTool.name
      }" with this input: "${userInput}".

Tool schema: ${JSON.stringify(selectedTool.inputSchema)}

Parse the user input and create the appropriate parameters object for this tool. If the user input doesn't provide enough information, ask for the missing parameters specifically.

Respond with JSON only.`;

      const response = await this.geminiService.generateResponse(
        parsePrompt,
        `
        You are helping parse user input for MCP tool execution. 
        Always respond with valid JSON in this format:
        
        If you have enough information to execute:
        {
          "action": "execute",
          "parameters": { /* the parsed parameters object matching the tool schema */ }
        }
        
        If you need more information:
        {
          "action": "ask_more",
          "message": "Specific question about what's missing"
        }
        
        Be specific when asking for missing information and match the exact parameter names from the schema.
      `
      );

      console.log("Parameter parsing response:", response.text);

      try {
        const parsed = parseMarkdownJson(response.text);

        if (parsed.action === "execute" && parsed.parameters) {
          // Execute the tool
          await ctx.reply("🔄 Executing tool...");

          const result = await this.mcpService.callTool(
            selectedTool.name,
            parsed.parameters
          );

          // Format the response using AI
          const formattedResponse = await this.geminiService.formatMcpResponse(
            selectedTool.name,
            selectedTool.description,
            result,
            userInput
          );

          await ctx.reply(
            `✅ **Tool executed successfully!**\n\n${formattedResponse}`,
            { parse_mode: "Markdown" }
          );

          // Clear selection and return to main menu
          clearSelectedTool(ctx);
          setSessionState(ctx, "main_menu");
        } else if (parsed.action === "ask_more") {
          // Ask for more information
          await ctx.reply(parsed.message || "Please provide more information.");
          // Stay in collecting_parameters state
        } else {
          throw new Error("Invalid response format from AI");
        }
      } catch (parseError) {
        console.error("Error parsing AI response for parameters:", parseError);
        await ctx.reply(
          `I couldn't parse your input properly. ${response.text}`
        );
        // Stay in collecting_parameters state for retry
      }
    } catch (error) {
      console.error("Error in parameter collection:", error);
      await ctx.reply(formatErrorMessage(error));
      clearSelectedTool(ctx);
      setSessionState(ctx, "main_menu");
    }
  }

  private async handleAiChat(ctx: BotContext, message: string) {
    try {
      // Analyze user intent
      const intent = await this.geminiService.analyzeUserIntent(message);

      // For high-confidence action requests, list available tools
      if (
        intent.intent === "action_request" &&
        intent.confidence > 0.7 &&
        this.mcpService.isServerConnected()
      ) {
        const tools = await this.mcpService.listTools();

        if (tools.length > 0) {
          const systemInstruction = `The user is asking for an action. Here are the available MCP tools: ${JSON.stringify(
            tools
          )}. 
          Suggest which tool might be helpful for their request: "${message}". 
          If you think a specific tool would help, mention it and ask if they'd like to use it.
          If no tool seems relevant, provide a general helpful response.`;

          const response = await this.geminiService.generateResponse(
            message,
            systemInstruction
          );

          console.log("AI response for action request:", response.text);
          console.log("AI function calls:", response.functionCalls);
          await ctx.reply(truncateText(response.text));
          return;
        }
      }

      // Regular AI response
      const response = await this.geminiService.generateResponse(message);
      await ctx.reply(truncateText(response.text));

      setSessionState(ctx, "main_menu");
    } catch (error) {
      console.error("Error in AI chat:", error);
      await ctx.reply(formatErrorMessage(error));
    }
  }
}
