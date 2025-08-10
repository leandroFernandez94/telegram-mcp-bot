import { GoogleGenAI } from "@google/genai";
import { appConfig } from "../config/config.js";
import type { AiResponse } from "../types/index.js";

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
            systemInstruction ||
            `You are a helpful AI assistant integrated with a Telegram bot. 
          You have access to various tools through an MCP (Model Context Protocol) server. 
          Be concise and helpful in your responses. If you need to use tools, explain what you're doing.`,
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
      const prompt = `Analyze this user message and determine the intent:
      Message: "${message}"
      
      Respond with JSON in this format:
      {
        "intent": "action_request" | "general_question" | "greeting" | "help",
        "confidence": 0-1,
        "suggestedAction": "optional action name if intent is action_request"
      }`;

      const response = await this.ai.models.generateContent({
        model: "gemini-2.0-flash-001",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: "object",
            properties: {
              intent: {
                type: "string",
                enum: [
                  "action_request",
                  "general_question",
                  "greeting",
                  "help",
                ],
              },
              confidence: {
                type: "number",
                minimum: 0,
                maximum: 1,
              },
              suggestedAction: {
                type: "string",
              },
            },
            required: ["intent", "confidence"],
          },
        },
      });

      console.log("Intent analysis response:", response);

      return JSON.parse(response.text || "{}");
    } catch (error) {
      console.error("Error analyzing intent:", error);
      return {
        intent: "general_question",
        confidence: 0.5,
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
      const prompt = `Format this MCP tool response for a user in a clear, helpful way.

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
If it's successful, present the data in a digestible format.`;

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
