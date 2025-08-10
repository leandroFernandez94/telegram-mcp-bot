<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

# Telegram AI Chatbot Project Instructions

This is a TypeScript Node.js project that implements a Telegram bot with AI capabilities using Google's Gemini 2.5 Flash and Model Context Protocol (MCP) server integration.

## Project Architecture

- **Bot Framework**: Telegraf.js for Telegram Bot API integration
- **AI Provider**: Google Gemini 2.5 Flash (free tier available)
- **MCP Integration**: Model Context Protocol TypeScript SDK for external tool access
- **Language**: TypeScript with ES modules
- **Runtime**: Node.js 18+

## Key Features

1. **Dual Flow System**:

   - Action Picker: Users can browse and select from available MCP server tools
   - Custom Prompt: Users can send free-form messages for AI-powered responses

2. **MCP Server Integration**: Connects to external MCP servers to provide additional capabilities like file operations, weather data, time queries, etc.

3. **State Management**: Session-based conversation state tracking

## Code Patterns & Best Practices

- Use ES modules (`import`/`export`) syntax
- Implement proper error handling with try-catch blocks
- Use Zod for configuration validation
- Follow TypeScript strict mode conventions
- Use proper async/await patterns
- Implement graceful shutdown handling

## Configuration

- Environment variables managed through `.env` file
- Configuration validation using Zod schemas
- Support for both Gemini Developer API and Vertex AI

## MCP Server Examples

The bot can connect to various MCP servers like:

- `@philschmid/weather-mcp` - Weather information
- `@fileservers/fs-mcp` - File system operations
- `@mcp-world/time-mcp` - Time and date queries

## Development Notes

- Use `npm run dev` for development with hot reload
- Use `npm run build` to compile TypeScript
- Error handling should be comprehensive and user-friendly
- All user-facing messages should be properly formatted for Telegram
- Implement proper logging for debugging

## MCP Resources

You can find more info and examples at https://modelcontextprotocol.io/llms-full.txt
