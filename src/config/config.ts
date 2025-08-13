import { config } from "dotenv";
import { z } from "zod";

// Load environment variables
config();

const configSchema = z.object({
  telegram: z.object({
    botToken: z.string().min(1, "Telegram bot token is required"),
  }),
  gemini: z.object({
    apiKey: z.string().min(1, "Google API key is required"),
  }),
  environment: z.enum(["development", "production"]).default("development"),
});

export type Config = z.infer<typeof configSchema>;

function loadConfig(): Config {
  const rawConfig = {
    telegram: {
      botToken: process.env.TELEGRAM_BOT_TOKEN,
    },
    gemini: {
      apiKey: process.env.GOOGLE_API_KEY,
    },
    environment: process.env.NODE_ENV as "development" | "production",
  };

  try {
    return configSchema.parse(rawConfig);
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error("❌ Configuration validation failed:");
      error.issues.forEach((err) => {
        console.error(`  - ${err.path.join(".")}: ${err.message}`);
      });
      process.exit(1);
    }
    throw error;
  }
}

export const appConfig = loadConfig();
