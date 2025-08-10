# Telegram AI Chatbot

A sophisticated Telegram bot powered by Google's Gemini 2.5 Flash AI and Model Context Protocol (MCP) server integration. This bot provides two main interaction flows: browsing and using MCP server tools, and free-form AI conversation.

## 🌟 Features

- **Dual Interaction Modes**:
  - **Action Picker**: Browse and select from available MCP server tools
  - **AI Chat**: Natural conversation with Gemini 2.5 Flash AI
- **MCP Server Integration**: Connect to external servers for extended capabilities
- **Session Management**: Stateful conversations with context retention
- **Error Handling**: Robust error handling with user-friendly messages
- **TypeScript**: Full type safety and modern ES modules

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- A Telegram Bot Token (get one from [@BotFather](https://t.me/botfather))
- Google Gemini API Key (free tier available at [Google AI Studio](https://aistudio.google.com/))

### Installation

1. **Clone and setup the project**:

   ```bash
   git clone <your-repo-url>
   cd telegram-ia-chatbot
   npm install
   ```

2. **Configure environment variables**:

   ```bash
   cp .env.example .env
   ```

   Edit `.env` and add your credentials:

   ```env
   TELEGRAM_BOT_TOKEN=your_telegram_bot_token_here
   GOOGLE_API_KEY=your_google_gemini_api_key_here
   ```

3. **Build and run**:

   ```bash
   # Development mode with hot reload
   npm run dev

   # Or build and run in production
   npm run build
   npm start
   ```

## 🛠️ Configuration

### Required Environment Variables

- `TELEGRAM_BOT_TOKEN`: Your Telegram bot token from BotFather
- `GOOGLE_API_KEY`: Your Google Gemini API key

### Optional Environment Variables

For Vertex AI instead of Gemini Developer API:

```env
GOOGLE_GENAI_USE_VERTEXAI=true
GOOGLE_CLOUD_PROJECT=your_project_id
GOOGLE_CLOUD_LOCATION=us-central1
```

## 🤖 Bot Commands

- `/start` - Start the bot and see welcome message
- `/menu` - Show main menu with available MCP actions
- `/tools` - List all available MCP tools
- `/prompts` - List all available MCP prompts
- `/resources` - List all available MCP resources
- `/status` - Check MCP server connection status
- `/help` - Show help message

## 🔧 MCP Server Integration

The bot can connect to various MCP servers to extend its capabilities. To enable MCP integration, uncomment and modify the connection code in `src/index.ts`:

```typescript
// Example: Connect to a weather MCP server
await bot.connectToMcpServer("npx", ["-y", "@philschmid/weather-mcp"]);
```

### Popular MCP Servers

- `@philschmid/weather-mcp` - Weather information
- `@fileservers/fs-mcp` - File system operations
- `@mcp-world/time-mcp` - Time and date queries
- Custom MCP servers for your specific needs

## 📁 Project Structure

```
src/
├── config/           # Configuration and environment setup
├── services/         # Core services (Gemini AI, MCP client)
├── handlers/         # Bot command and message handlers
├── types/           # TypeScript type definitions
├── utils/           # Utility functions and formatters
├── bot.ts           # Main bot class
└── index.ts         # Application entry point
```

## 🎯 Usage Examples

### Action Picker Flow

1. User sends `/menu`
2. Bot displays available MCP tools
3. User selects a tool by number
4. Bot guides user through tool usage

### AI Chat Flow

1. User sends any message
2. Bot analyzes intent using Gemini
3. Bot responds with AI-generated content
4. If relevant tools exist, bot suggests them

## 📝 Development

### Available Scripts

- `npm run dev` - Development mode with hot reload
- `npm run dev:watch` - Development with file watching
- `npm run build` - Build TypeScript to JavaScript
- `npm run start` - Run compiled JavaScript
- `npm run lint` - Type checking with TypeScript
- `npm run clean` - Remove build artifacts

### Code Style

- ES Modules with TypeScript
- Strict type checking enabled
- Async/await for asynchronous operations
- Comprehensive error handling
- Session-based state management

## 🔒 Security

- Environment variables for sensitive configuration
- Input validation using Zod schemas
- Error messages sanitized for user safety
- Graceful shutdown handling

## 🚨 Error Handling

The bot includes comprehensive error handling:

- Network connectivity issues
- API rate limiting
- Invalid user input
- MCP server disconnections
- Malformed responses

## 📚 Resources

- [Telegraf.js Documentation](https://telegraf.js.org/)
- [Google Gemini API Documentation](https://ai.google.dev/)
- [Model Context Protocol](https://modelcontextprotocol.io/)
- [TypeScript Documentation](https://www.typescriptlang.org/)

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙋‍♂️ Support

If you encounter any issues or have questions:

1. Check the [troubleshooting section](#troubleshooting)
2. Search existing issues in the repository
3. Create a new issue with detailed information

### Troubleshooting

**Bot not responding to commands:**

- Verify your Telegram Bot Token is correct
- Check that the bot is started (`npm run dev` or `npm start`)
- Ensure your bot has the necessary permissions

**AI responses not working:**

- Verify your Google API key is valid and has quota
- Check your network connection
- Review the console logs for API errors

**MCP server issues:**

- Verify the MCP server command is correct
- Check that the MCP server package is installed
- Review MCP server logs for connection issues
