import "dotenv/config";
import { z } from "zod";

const envSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    DISCORD_TOKEN: z.string().min(1, "DISCORD_TOKEN is required"),
    DISCORD_CLIENT_ID: z.string().min(1, "DISCORD_CLIENT_ID is required"),
    DISCORD_GUILD_ID: z.string().optional(),
    LOG_LEVEL: z
      .enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"])
      .default("info"),
    LAVALINK_HOST: z.string().trim().min(1).optional(),
    LAVALINK_PORT: z.coerce.number().int().min(1).max(65535).default(2333),
    LAVALINK_PASSWORD: z.string().optional(),
    LAVALINK_SECURE: z
      .enum(["true", "false"])
      .default("false")
      .transform((value) => value === "true")
  })
  .superRefine((config, context) => {
    if (config.LAVALINK_HOST && !config.LAVALINK_PASSWORD) {
      context.addIssue({
        code: "custom",
        path: ["LAVALINK_PASSWORD"],
        message: "LAVALINK_PASSWORD is required when LAVALINK_HOST is configured"
      });
    }
  });

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment configuration:");
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
