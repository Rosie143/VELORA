import { REST, Routes } from "discord.js";
import { env } from "../src/config/env.js";
import { commands } from "../src/commands/index.js";
import { logger } from "../src/utils/logger.js";

const rest = new REST({ version: "10" }).setToken(env.DISCORD_TOKEN);
const body = commands.map((command) => command.data.toJSON());

try {
  if (env.DISCORD_GUILD_ID) {
    await rest.put(Routes.applicationGuildCommands(env.DISCORD_CLIENT_ID, env.DISCORD_GUILD_ID), {
      body
    });
    logger.info({ count: body.length, guildId: env.DISCORD_GUILD_ID }, "Guild commands registered");
  } else {
    await rest.put(Routes.applicationCommands(env.DISCORD_CLIENT_ID), { body });
    logger.info({ count: body.length }, "Global commands registered; propagation may take time");
  }
} catch (error) {
  logger.fatal({ err: error }, "Slash-command registration failed");
  process.exitCode = 1;
}
