import pino from "pino";
import { env } from "../config/env.js";

export const logger = pino({
  level: env.LOG_LEVEL,
  redact: {
    paths: ["DISCORD_TOKEN", "token", "authorization", "headers.authorization"],
    censor: "[REDACTED]"
  },
  base: { application: "velora" }
});
