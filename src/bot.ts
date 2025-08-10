import { Telegraf, session } from "telegraf";
import { message } from "telegraf/filters";
import { appConfig } from "./config/config.js";
import { McpService } from "./services/mcp.service.js";
import { GeminiService } from "./services/gemini.service.js";
import { BotHandlers } from "./handlers/bot.handlers.js";
import type { BotContext } from "./types/index.js";

export class TelegramBot {
  private bot: Telegraf<BotContext>;
  private mcpService: McpService;
  private geminiService: GeminiService;
  private handlers: BotHandlers;

  constructor() {
    // Validate configuration
    console.log("🔧 Initializing bot with configuration...");
    console.log(
      `📱 Bot token: ${appConfig.telegram.botToken.substring(0, 10)}...`
    );
    console.log(
      `🤖 Gemini API key: ${appConfig.gemini.apiKey.substring(0, 10)}...`
    );

    // Initialize services
    this.mcpService = new McpService();
    this.geminiService = new GeminiService();
    this.handlers = new BotHandlers(this.mcpService, this.geminiService);

    // Initialize bot
    this.bot = new Telegraf<BotContext>(appConfig.telegram.botToken);

    // Setup middleware
    this.setupMiddleware();

    // Setup handlers
    this.setupHandlers();
  }

  private setupMiddleware() {
    // Session middleware for state management
    this.bot.use(
      session({
        defaultSession: () => ({
          state: "main_menu" as const,
          lastAction: undefined,
        }),
      })
    );

    // Logging middleware
    this.bot.use(async (ctx, next) => {
      const start = Date.now();
      const user = ctx.from;
      console.log(
        `[${new Date().toISOString()}] User ${user?.id} (${
          user?.username || user?.first_name || "unknown"
        }) sent: ${(ctx.message as any)?.text || "non-text message"}`
      );

      await next();

      const responseTime = Date.now() - start;
      console.log(
        `[${new Date().toISOString()}] Response time: ${responseTime}ms`
      );
    });

    // Error handling middleware
    this.bot.catch(async (err, ctx) => {
      console.error(
        `[${new Date().toISOString()}] Error for ${ctx.updateType}:`,
        err
      );
      try {
        await ctx.reply(
          "An error occurred while processing your request. Please try again."
        );
      } catch (replyError) {
        console.error("Failed to send error message:", replyError);
      }
    });
  }

  private setupHandlers() {
    // Command handlers
    this.bot.start(this.handlers.handleStart.bind(this.handlers));
    this.bot.help(this.handlers.handleHelp.bind(this.handlers));
    this.bot.command("menu", this.handlers.handleMenu.bind(this.handlers));
    this.bot.command("tools", this.handlers.handleTools.bind(this.handlers));
    this.bot.command(
      "prompts",
      this.handlers.handlePrompts.bind(this.handlers)
    );
    this.bot.command(
      "resources",
      this.handlers.handleResources.bind(this.handlers)
    );
    this.bot.command("status", this.handlers.handleStatus.bind(this.handlers));
    this.bot.command("cancel", this.handlers.handleCancel.bind(this.handlers));

    // Message handler
    this.bot.on(
      message("text"),
      this.handlers.handleMessage.bind(this.handlers)
    );

    // Handle other message types
    this.bot.on(message("sticker"), (ctx) => {
      ctx.reply(
        "Nice sticker! 😄 But I can only understand text messages right now."
      );
    });

    this.bot.on(message("photo"), (ctx) => {
      ctx.reply(
        "I see you sent a photo! 📸 Text analysis is coming soon, but for now I only process text messages."
      );
    });

    this.bot.on(message("voice"), (ctx) => {
      ctx.reply(
        "I heard your voice message! 🎙️ Voice recognition is planned for future updates. Please send text for now."
      );
    });

    this.bot.on(message("document"), (ctx) => {
      ctx.reply(
        "Thanks for the document! 📄 Document processing capabilities are coming soon. Please describe what you need help with in text."
      );
    });
  }

  async connectToMcpServer(
    command: string,
    args: string[] = [],
    env: Record<string, string> = {}
  ) {
    try {
      await this.mcpService.connect(command, args, env);
      console.log("✅ Successfully connected to MCP server");
    } catch (error) {
      console.error("❌ Failed to connect to MCP server:", error);
      console.log(
        "⚠️ Bot will continue running but MCP features will be unavailable"
      );
    }
  }

  async start() {
    try {
      // Launch bot
      console.log("🚀 Starting Telegram AI Bot...");
      console.log("📡 Connecting to Telegram API...");

      // Launch bot (this runs indefinitely)
      this.bot.launch();
      console.log("✅ Bot is running and ready to receive messages");

      // Graceful shutdown
      process.once("SIGINT", () => this.stop("SIGINT"));
      process.once("SIGTERM", () => this.stop("SIGTERM"));
    } catch (error) {
      console.error("❌ Failed to start bot:", error);
      console.error("🔍 Check your TELEGRAM_BOT_TOKEN in .env file");
      console.error("💡 Make sure your bot token is valid and active");
      process.exit(1);
    }
  }

  async stop(reason: string) {
    console.log(`\n🛑 Stopping bot due to ${reason}...`);

    try {
      // Disconnect from MCP server
      await this.mcpService.disconnect();

      // Stop bot
      this.bot.stop(reason);

      console.log("✅ Bot stopped gracefully");
      process.exit(0);
    } catch (error) {
      console.error("❌ Error during shutdown:", error);
      process.exit(1);
    }
  }

  getBot() {
    return this.bot;
  }

  getMcpService() {
    return this.mcpService;
  }

  getGeminiService() {
    return this.geminiService;
  }
}
