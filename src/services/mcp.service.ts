import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import type { McpTool, McpPrompt, McpResource } from "../types/index.js";

export class McpService {
  private client: Client | null = null;
  private transport: StdioClientTransport | null = null;
  private isConnected = false;

  constructor() {
    this.client = new Client({
      name: "telegram-ai-bot",
      version: "1.0.0",
    });
  }

  async connect(
    serverCommand: string,
    serverArgs: string[] = [],
    env: Record<string, string> = {}
  ): Promise<void> {
    try {
      if (this.isConnected) {
        await this.disconnect();
      }

      this.transport = new StdioClientTransport({
        command: serverCommand,
        args: serverArgs,
        env: env,
      });

      if (!this.client) {
        throw new Error("MCP client not initialized");
      }

      await this.client.connect(this.transport);
      this.isConnected = true;
      console.log("Successfully connected to MCP server");
    } catch (error) {
      console.error("Failed to connect to MCP server:", error);
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    try {
      if (this.client && this.isConnected) {
        await this.client.close();
      }
      this.isConnected = false;
      this.transport = null;
      console.log("Disconnected from MCP server");
    } catch (error) {
      console.error("Error disconnecting from MCP server:", error);
    }
  }

  async listTools(): Promise<McpTool[]> {
    if (!this.client || !this.isConnected) {
      throw new Error("MCP client not connected");
    }

    try {
      const response = await this.client.listTools();
      return (
        response.tools?.map((tool) => ({
          name: tool.name,
          description: tool.description || "",
          inputSchema: tool.inputSchema || {},
        })) || []
      );
    } catch (error) {
      console.error("Error listing tools:", error);
      return [];
    }
  }

  async callTool(name: string, arguments_: Record<string, any>): Promise<any> {
    if (!this.client || !this.isConnected) {
      throw new Error("MCP client not connected");
    }

    try {
      const response = await this.client.callTool({
        name,
        arguments: arguments_,
      });

      return response.content;
    } catch (error) {
      console.error(`Error calling tool "${name}":`, error);
      throw error;
    }
  }

  async listPrompts(): Promise<McpPrompt[]> {
    if (!this.client || !this.isConnected) {
      throw new Error("MCP client not connected");
    }

    try {
      const response = await this.client.listPrompts();
      return (
        response.prompts?.map((prompt) => ({
          name: prompt.name,
          description: prompt.description || "",
          arguments:
            prompt.arguments?.map((arg) => ({
              name: arg.name,
              description: arg.description || "",
              required: arg.required || false,
            })) || [],
        })) || []
      );
    } catch (error) {
      console.error("Error listing prompts:", error);
      return [];
    }
  }

  async getPrompt(
    name: string,
    arguments_: Record<string, string> = {}
  ): Promise<any> {
    if (!this.client || !this.isConnected) {
      throw new Error("MCP client not connected");
    }

    try {
      const response = await this.client.getPrompt({
        name,
        arguments: arguments_,
      });

      return response.messages;
    } catch (error) {
      console.error(`Error getting prompt "${name}":`, error);
      throw error;
    }
  }

  async listResources(): Promise<McpResource[]> {
    if (!this.client || !this.isConnected) {
      throw new Error("MCP client not connected");
    }

    try {
      const response = await this.client.listResources();
      return (
        response.resources?.map((resource) => ({
          uri: resource.uri,
          name: resource.name,
          description: resource.description,
          mimeType: resource.mimeType,
        })) || []
      );
    } catch (error) {
      console.error("Error listing resources:", error);
      return [];
    }
  }

  async readResource(uri: string): Promise<any> {
    if (!this.client || !this.isConnected) {
      throw new Error("MCP client not connected");
    }

    try {
      const response = await this.client.readResource({ uri });
      return response.contents;
    } catch (error) {
      console.error(`Error reading resource "${uri}":`, error);
      throw error;
    }
  }

  isServerConnected(): boolean {
    return this.isConnected;
  }
}
