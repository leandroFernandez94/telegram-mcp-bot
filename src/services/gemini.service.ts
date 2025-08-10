import { GoogleGenAI } from "@google/genai";
import { appConfig } from "../config/config.js";
import type { AiResponse, McpTool } from "../types/index.js";
import { promptsFromBotToIA, promptSchemas } from "../prompts.js";

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({
      apiKey: appConfig.gemini.apiKey,
    });
  }

  async generateResponse(
    prompt: string,
    systemInstruction?: string
  ): Promise<AiResponse> {
    try {
      const response = await this.ai.models.generateContent({
        model: "gemini-2.0-flash-001",
        contents: prompt,
        config: {
          systemInstruction:
            systemInstruction || promptsFromBotToIA.defaultSystemInstruction,
          temperature: 0.7,
          maxOutputTokens: 2048,
        },
      });

      return {
        text:
          response.text || "I apologize, but I could not generate a response.",
        functionCalls:
          response.functionCalls?.map((call) => ({
            name: call.name || "",
            args: call.args || {},
          })) || [],
      };
    } catch (error) {
      console.error("Error generating response:", error);
      return {
        text: "I apologize, but I encountered an error while processing your request. Please try again.",
      };
    }
  }

  async analyzeUserIntent(message: string): Promise<{
    intent: "action_request" | "general_question" | "greeting" | "help";
    confidence: number;
    suggestedAction?: string;
  }> {
    try {
      const prompt = promptsFromBotToIA.askUserIntentPrompt(message);

      const response = await this.ai.models.generateContent({
        model: "gemini-2.0-flash-001",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: promptSchemas.UserIntentSchema,
          temperature: 0.1, // Lower temperature for more reliable JSON
        },
      });

      console.log("Intent analysis response:", response.text);

      // More robust JSON parsing
      const text = response.text?.trim();
      if (!text) {
        throw new Error("Empty response from Gemini");
      }

      return JSON.parse(text);
    } catch (error) {
      console.error("Error analyzing intent:", error);
      return {
        intent: "general_question",
        confidence: 0.5,
      };
    }
  }

  async analyzeToolSelection(
    userMessage: string,
    availableTools: McpTool[]
  ): Promise<{
    action: "execute_automatically" | "ask_confirmation" | "no_tool_needed";
    confidence: number;
    tool?: {
      name: string;
      reasoning: string;
      parameters: Record<string, any>;
    };
    message: string;
  }> {
    try {
      const prompt = promptsFromBotToIA.analyzeToolSelectionPrompt(
        userMessage,
        availableTools
      );

      const response = await this.ai.models.generateContent({
        model: "gemini-2.0-flash-001",
        contents: prompt,
        config: {
          systemInstruction: promptsFromBotToIA.toolAnalysisSystemInstruction,
          responseMimeType: "application/json",
          responseSchema: promptSchemas.ToolAnalysisSchema,
          temperature: 0.1, // Lower temperature for more reliable JSON
        },
      });

      // More robust JSON parsing
      const text = response.text?.trim();
      if (!text) {
        throw new Error("Empty response from Gemini");
      }

      return JSON.parse(text);
    } catch (error) {
      console.error("Error analyzing tool selection:", error);
      return {
        action: "no_tool_needed",
        confidence: 0.0,
        message:
          "I encountered an error analyzing your request. Please try again.",
      };
    }
  }

  async parseToolParameters(
    userInput: string,
    toolName: string,
    toolSchema: any
  ): Promise<{
    action: "execute" | "ask_more";
    parameters?: Record<string, any>;
    message?: string;
  }> {
    try {
      const prompt = promptsFromBotToIA.parseToolParametersPrompt(
        userInput,
        toolName,
        toolSchema
      );

      const response = await this.ai.models.generateContent({
        model: "gemini-2.0-flash-001",
        contents: prompt,
        config: {
          systemInstruction:
            promptsFromBotToIA.parameterParsingSystemInstruction,
          responseMimeType: "application/json",
          responseSchema: promptSchemas.ParameterParsingSchema,
          temperature: 0.1, // Lower temperature for more reliable JSON
        },
      });

      console.log("Parameter parsing response:", response.text);

      // More robust JSON parsing
      const text = response.text?.trim();
      if (!text) {
        throw new Error("Empty response from Gemini");
      }

      return JSON.parse(text);
    } catch (error) {
      console.error("Error parsing tool parameters:", error);
      return {
        action: "ask_more",
        message:
          "I couldn't understand the parameters. Please provide more details.",
      };
    }
  }

  async formatMcpResponse(
    toolName: string,
    toolDescription: string,
    mcpResponse: any,
    userQuery?: string
  ): Promise<string> {
    try {
      const prompt = promptsFromBotToIA.formatMcpResponsePrompt(
        toolName,
        toolDescription,
        mcpResponse,
        userQuery
      );

      const response = await this.ai.models.generateContent({
        model: "gemini-2.0-flash-001",
        contents: prompt,
        config: {
          systemInstruction: `You are an expert at formatting technical data responses for end users. 
          Make complex API responses readable and user-friendly while preserving important information.
          Always use Telegram Markdown formatting for better readability.
          Be concise but informative.`,
          temperature: 0.3,
          maxOutputTokens: 1500,
        },
      });

      return response.text || "I couldn't format this response properly.";
    } catch (error) {
      console.error("Error formatting MCP response:", error);
      return `**Tool Response:**\n\n\`\`\`\n${JSON.stringify(
        mcpResponse,
        null,
        2
      )}\n\`\`\``;
    }
  }
}
