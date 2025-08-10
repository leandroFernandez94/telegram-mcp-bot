# Telegram AI Chatbot with Gemini 2.5 Flash & MCP Integration

## Overview

This is an intelligent Telegram bot powered by Google's Gemini 2.5 Flash AI and integrated with the Model Context Protocol (MCP) for tool execution. The bot features a single, intelligent interface that analyzes user intent and automatically selects and executes appropriate tools.

## Key Features

### 🤖 Intelligent Assistant

- **Single Menu Interface**: No complex navigation - just chat naturally
- **Intent Analysis**: AI analyzes your messages to understand what you need
- **Smart Tool Selection**: Automatically chooses the best MCP tool for your request
- **Confidence-Based Execution**:
  - High confidence → Executes automatically
  - Medium confidence → Asks for confirmation
  - Low confidence → Provides general AI assistance

### 🛠️ Technical Features

- **TypeScript**: Full type safety and modern development experience
- **Zod Validation**: Schema-driven configuration and AI response validation
- **Session Management**: Robust state tracking for multi-step interactions
- **Error Handling**: Comprehensive error catching and user-friendly messages
- **Modular Architecture**: Clean separation of concerns for easy maintenance

## Architecture

```
src/
├── config/           # Environment configuration with Zod validation
├── services/         # Core services (Gemini AI, MCP client)
├── handlers/         # Bot message and interaction handlers
├── types/           # TypeScript type definitions
├── utils/           # Utility functions and formatters
├── prompts.ts       # AI prompt construction functions
└── prompt-schemas.ts # Zod schemas for AI responses
```

## How It Works

1. **User sends a message** - Natural language, no commands needed
2. **Intent Analysis** - Gemini analyzes what the user wants to accomplish
3. **Tool Selection** - AI chooses the most appropriate MCP tool
4. **Parameter Extraction** - Extracts required parameters from the message
5. **Smart Execution**:
   - If confidence is high: Execute immediately
   - If confidence is medium: Ask for confirmation
   - If no suitable tool: Provide general AI assistance

## Setup Instructions

1. **Clone and Install**:

   ```bash
   npm install
   ```

2. **Environment Variables**:
   Create a `.env` file with:

   ```env
   TELEGRAM_BOT_TOKEN=your_telegram_bot_token
   GOOGLE_API_KEY=your_google_api_key
   NODE_ENV=development
   ```

3. **Build and Run**:
   ```bash
   npm run build
   npm start
   ```

## Usage Examples

The bot understands natural language requests like:

- "Read my latest emails from LinkedIn"
- "What's the weather like today?"
- "Help me analyze this data"
- "Schedule a meeting for tomorrow"
- "What can you help me with?"

## Commands

- `/help` - Show help and instructions
- `/status` - Check MCP server connection status
- `/cancel` - Cancel current operation

## Development

### Available Scripts

- `npm run build` - Compile TypeScript
- `npm run dev` - Development mode with auto-restart
- `npm start` - Start the production bot
- `npm run clean` - Clean build artifacts

### Key Components

#### Services

- **GeminiService**: Handles all AI interactions with proper prompt abstraction
- **MCPService**: Manages MCP server connections and tool execution

#### Prompt System

- **prompts.ts**: Functions for constructing AI prompts
- **prompt-schemas.ts**: Zod schemas for validating AI responses

#### Session Management

- Tracks conversation state (main_menu, collecting_parameters, awaiting_confirmation)
- Stores selected tools and collected parameters
- Handles cancellation and reset operations

## Extension Points

The bot is designed to be easily extensible:

1. **Add new MCP tools**: Simply connect new MCP servers
2. **Customize prompts**: Modify functions in `prompts.ts`
3. **Add new AI capabilities**: Extend the GeminiService
4. **Custom handlers**: Add new message handlers for specific use cases

## Security & Best Practices

- Environment variables for sensitive data
- Type-safe configuration with Zod validation
- Comprehensive error handling
- Input sanitization and validation
- Graceful fallbacks for AI failures

## Next Steps

- Add more sophisticated confidence scoring
- Implement conversation memory
- Add support for file uploads and multimedia
- Create admin interface for tool management
- Add analytics and usage tracking

---

Built with ❤️ using TypeScript, Telegraf, Gemini AI, and MCP
