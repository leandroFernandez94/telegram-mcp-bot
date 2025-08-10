#!/usr/bin/env node

import { TelegramBot } from "./bot.js";

async function main() {
  try {
    console.log("🤖 Telegram AI Chatbot");
    console.log("====================");
    console.log("Powered by Gemini 2.5 Flash & Model Context Protocol\n");

    // Create and configure bot
    const bot = new TelegramBot();

    // Optional: Connect to an MCP server
    // Uncomment and modify the following lines to connect to an MCP server
    // Example servers you can try:
    // - File system server: npx -y @fileservers/fs-mcp
    // - Weather server: npx -y @philschmid/weather-mcp
    // - Time server: npx -y @mcp-world/time-mcp

    await bot.connectToMcpServer(
      "npx",
      [
        "-y",
        "tsx",
        "/Users/leandrofernandez/Documents/projects/gmail-mcp-server/src/index.ts",
      ],
      {
        GMAIL_CREDENTIALS_PATH:
          "/Users/leandrofernandez/Documents/projects/gmail-mcp-server/credentials.json",
        GMAIL_TOKEN_PATH:
          "/Users/leandrofernandez/Documents/projects/gmail-mcp-server/token.json",
      }
    );

    // Start the bot
    await bot.start();
  } catch (error) {
    console.error("💥 Failed to start the application:", error);
    process.exit(1);
  }
}

// Handle unhandled promise rejections
process.on("unhandledRejection", (reason, promise) => {
  console.error("Unhandled Rejection at:", promise, "reason:", reason);
  process.exit(1);
});

// Handle uncaught exceptions
process.on("uncaughtException", (error) => {
  console.error("Uncaught Exception:", error);
  process.exit(1);
});

// Start the application
main();
